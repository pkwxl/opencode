import { chmod, rm } from "node:fs/promises"
import { join } from "node:path"
import { advanceChannel, surfaceOf } from "./shell"
import { reprotect } from "./protect"

// The opencode-auto block of AGENTS.md: one marker block, content = the
// pointer + the test-execution principle (the testByDriver switch) + the
// commit principle + the summary principle (the coordinator reads artifacts,
// never chat) + the reference conventions, merged into one English text.
// Paragraphs are assembled with array filter/join
// (\n\n separated), not through template.ts's {{#if}} engine — the semantic
// where a tag alone on its line swallows the whole line's newline would
// glue adjacent paragraphs together when a switch is off, losing the
// separating blank line; array joining does not depend on that semantic and
// always separates with exactly one blank line.
// AGENTS.md holds only this block (plus whatever a human wrote around it):
// sessions do not maintain it (plans/0054 D2). The file is gitignored
// (local-only), so session edits would escape the commit and the unit
// rollback; durable knowledge lives in committed docs/ documents instead,
// and the landing fence refuses every AGENTS.md path to a grant holder
// (plans/0282 — the read-only arm protect.ts carried for the push run has
// no caller since the session layer died, plans/0317). It is system context
// reread on every provider turn. Under pull (plans/0279; the wording
// re-authored by plans/0320) its readers are the person's interactive
// coding agent at a preparation stop and the coding agents holding
// same-tree grants — a code worktree is a separate checkout and carries no
// copy (the grant's prompt carries the rules there); init/amend/fix keep
// the block in sync with the config.
export const AGENTS_BLOCK_START = "<!-- opencode-auto:start -->"
export const AGENTS_BLOCK_END = "<!-- opencode-auto:end -->"

// The one canonical block (no name segment).
const CANONICAL_BLOCK = /<!--\s*opencode-auto:start\s*-->[\s\S]*?<!--\s*opencode-auto:end\s*-->/

// Any opencode-auto block with a `:<name>:` segment — the legacy six-block
// format (verify/test/commit/maint/refs) or any future stray marker block;
// does not match the bare start/end canonical block above.
const LEGACY_BLOCK = /<!--\s*opencode-auto:([\w-]+):start\s*-->[\s\S]*?<!--\s*opencode-auto:\1:end\s*-->\n*/g

const POINTER = `This directory is driven by opencode-auto. When you work under a grant, its prompt already inlines the task for that turn, so you normally don't need to read state files separately. A task's own documents hold its full content and progress — \`docs/T-NNN/todo.md\` (goal, scope, acceptance) and \`docs/T-NNN/subtasks.md\` (the subtask checklist): reread them if context has been compacted, or whenever you are unsure about the current task or its progress, rather than relying on session memory. The \`todo.md\` → \`done.md\` renames of phases, tasks and subtasks and the ticks in their indexes are made by DRIVER alone. AGENTS.md is not a place for notes: do not edit it — anything worth keeping belongs in \`docs/\` documents.`

// Narrowed by plans/0083 D10/D11: the protocol covers compilation and test
// runs only (build, typecheck, test suites) — formatting or style validation
// is not a test script and is not routed through tmp/test.sh — and a
// driver-run script is an observation that never changes git-managed
// content. The block is rendered per config (testByDriver), so it scopes
// itself in wording instead of per phase; since plans/0142 D3 the wording
// names the phase-type boundary itself ("code-work phases", the per-phase
// derivation's own vocabulary — the T-058 incident measured a planner
// reading the old task-kind words "in implementation and testing tasks" as
// task descriptions and formulating a design-phase task whose step named
// the protocol) and states the other side's rule: no channel, in-session
// run, never tmp/test.sh. The honest caveat is part of the charter: the
// driver runs whatever script path lands in tmp/test.sh and cannot
// mechanically tell a lint script — a task document that itself demands a
// formatting check makes that check acceptance for that task, which the
// last-but-one sentence states.
const TEST_PRINCIPLE = `Test principle: in code-work phases (the implement and test types, or a custom phase type declaring \`Code-work: yes\`), compilation and test runs — build, typecheck, test suites — which can be slow or produce large amounts of output, are always run by DRIVER outside the session; no session should run them directly. In any other phase no driver-run channel exists: a task there that needs such a run has its session do it in-session (within the task's own rules), never through \`tmp/test.sh\`. When needed, write the command as a script under \`test/\`, then write that script's path into \`tmp/test.sh\` to tell DRIVER to run it. After running it, DRIVER reports the exit code and the output file path (stdout and stderr merged into one file) back to the session, which reads the file directly to judge the result. A driver-run script is an observation: it must not modify, create or delete tracked files and must not run git state commands (commit, checkout, rebase, …); scratch output goes to \`tmp/\` or other gitignored paths, and a check that inherently rewrites tracked content (snapshot updates, codegen) does not go through the protocol at all. A session the DRIVER runs as a documentation lane (beside sibling lanes writing in this tree) does not use the channel mid-session: record the need in your notes and continue — the wrap-up's test lanes cover the unit's verification. Formatting or style validation is not a test script and is not routed through \`tmp/test.sh\`; a task document that itself demands a formatting or style check makes that check part of that task's acceptance — run it as the task says. Task descriptions and project conventions must not contain instructions that contradict this.`

// The commit principle under pull (plans/0320): the push wording keyed the
// driver's commit to a session's end and forbade every session the commit
// commands. Under pull the coordinator stages and commits a grant's work
// when its report is accepted (prompts/executor.md: "The coordinator owns
// staging, commits, and driver state"), root by root and nested first
// (executor-coordinator.ts's landing), and a grant holder never stages or
// commits — while the person's preparation documents are the person's own
// commits, by hand or through the operation that installs them (the brief's
// 0107 D2 bullet). The two rules are stated apart so the block's reader at a
// preparation stop — the person's agent — is not told the person's own
// commit is forbidden.
const COMMIT_PRINCIPLE = `Commit principle: the driver alone commits work — the coordinator, the driver's per-project worker, stages and commits a grant's work when its report is accepted, root by root (nested sub-repositories first, then this repository), every commit carrying its stage trailer. A session working under a grant never runs Git staging or commit-type commands — \`git commit\`/\`amend\`/\`rebase\` — nor alters commit history. The person's own documents are the person's own commits: a preparation document — the analysis, a round brief, a planning input, a release mark — is committed by the person, by hand or through the operation that installs it. Background worth preserving belongs in \`docs/\` documents, which the coordinator commits with the work. Task descriptions and project conventions must not contain instructions that contradict this.`

// The summary principle under pull (plans/0320): 0072's wording banned every
// closing summary because the push run's reader was a non-interactive driver
// and "many unattended agent sessions back-to-back" had no reader for one.
// Under pull two readers exist — prompts/executor.md tells a grant holder
// "Show the summary and end at `done`" for its operator, and the person's
// interactive coding agent (the block's reader at a preparation stop) has
// the person at its side — so the blanket ban contradicted the manual floor
// and the block's own reader. What holds under pull is the principle's
// substance: the coordinator judges artifacts and the report, never chat,
// and nothing may exist only in chat.
const SUMMARY_PRINCIPLE = `Summary principle: DRIVER is non-interactive and never reads chat text — the coordinator judges a grant's work by its artifacts and its report, never by a closing summary or wrap-up narration, so nothing may exist only in chat. Anything worth keeping belongs in \`docs/\` files (or the task's report, where applicable) — write them before you report or end the turn; a closing narration has no reader but the person at your side, if any. Task descriptions and project conventions must not contain instructions that contradict this.`

const REFS_SPEC = `Reference and storage conventions (stable references; see the stable-refs design document for the full rationale):
1. Storage: task documents live only under \`docs/T-NNN/\` (the task's own \`todo.md\`/\`done.md\`, \`context\`/\`subtasks\`/\`report\`/\`gaps\`/\`handoff\`/\`testhandoff.md\`/\`testplan.md\`, and the test-lane receipts \`testhands/<lane id>.md\`); subtask artifacts live only under \`docs/T-NNN/S<2-digit-seq>/\` (\`index.md\`, \`testhandoff.md\`); each round has one round directory \`docs/R-NN/\` (created at the start of the round, never moved afterward): the phase index \`phases.md\`, one phase directory \`P<nn>-<type>/\` per phase (its \`todo.md\`/\`done.md\` state file, task index \`tasks.md\`, handover \`handover.md\`, phase-level artifacts and standard artifacts such as the migration knowledge \`kb.md\`), and prior knowledge \`prior-kb.md\` all live inside the round directory. Once created, these paths are permanent — never move them, never rename them.
2. References: references between documents, and references into code, are always written as paths relative to the target directory root (for example \`docs/T-003/S04/index.md\`, \`src/runner.ts:120\`, in backticks or as links), optionally with a \`:line\` anchor; the anchor may further carry an \`@<sha>\` version marker (for example \`src/runner.ts:120@abc1234\`, meaning that range is valid only for that historical revision). Do not reference state files inside round directories (the \`phases.md\` and \`tasks.md\` indexes, or phase \`todo.md\`/\`done.md\`); differences across rounds are expressed through separate \`docs/R-NN/\` directories, not by moving or renaming directories.
3. Checking: DRIVER neither checks nor rewrites references. Confirm that a path exists before you write it, and keep the references your task touches valid — that is part of the task's own work and of its acceptance.`

// The constitution's paragraphs in block order (TEST_PRINCIPLE present only
// under the switch). One source, two renderings (plans/0072 §2 U-B): the
// AGENTS.md marker block below and the standalone preamble next to it —
// both assemble exactly these paragraphs, so the two can never drift apart.
function constitutionParagraphs(opts: { testByDriver?: boolean } = {}): string[] {
  return [
    POINTER,
    opts.testByDriver ? TEST_PRINCIPLE : undefined,
    COMMIT_PRINCIPLE,
    SUMMARY_PRINCIPLE,
    REFS_SPEC,
  ].filter((p): p is string => Boolean(p))
}

// The five constitution constants as one exported record: the single source
// every other surface must not restate. The drift ratchet
// (test/constitution-ratchet.test.ts) reads its probes from here, and any
// future consumer of the wordings (error texts, docs generators) reads them
// from here too — never a hand copy.
export const CONSTITUTION = {
  POINTER,
  TEST_PRINCIPLE,
  COMMIT_PRINCIPLE,
  SUMMARY_PRINCIPLE,
  REFS_SPEC,
} as const

// —— Preparation guidance (plans/0084; the next-lines re-keyed to the
// boundary grammar by plans/0101 D7, to the pull model by plans/0320) ——
//
// The block is also the delivery surface for preparation states: between
// the person's acts — while a round setup, a phase's planning input or the
// first-run project analysis awaits the person — the block carries, beside
// the constitution, the guidance that turns whatever agent reads AGENTS.md
// (the person's interactive coding agent first; under pull a coding agent
// holding a same-tree grant just the same) into an assistant for that
// preparation step. One primer (how the tool works, so a plan written
// against it is well-formed), one assist rule (how to help a person
// determine what is missing without deciding for them), one state text
// naming the document of the moment and its spec. Without a guidance the
// block is the constitution alone (the ratchet's floor); the states flip
// only at operation boundaries — a preparation stop of the daemon's plan or
// transfer operation sets one. AGENTS.md is local-only, so the flips leave
// no git noise. Since plans/0101 the states carry the mode their stop
// renders under: phased projects advance through the transfer operation's
// construct → review → `formulate` grant → execute grants rhythm, and the
// state's next-lines name that channel through the seam; m mode keeps the
// plan operation alone (D8 — no boundary vocabulary applies) — the `manual`
// flag on each Guidance variant picks the branch, the callers being
// mode-fixed by construction (plan's analysis rows and single-phase
// establishment are m-mode-only since D4; transfer refuses m mode outright).
// plans/0320's measured residual: nothing on the pull path renders a
// guidance away — under push `run`'s preflight did — so a state stands from
// its stop until the next preparation stop sets another.

// The primer: the tool's working model in one paragraph, distilled for
// preparation work — the unit hierarchy, the lifecycle, the phase vocabulary,
// the gates' marks, and where a round's phase list comes from. An agent that
// understands this proposes roadmaps and round briefs the machinery can
// actually execute (plans/0084 D4: the analysis must deeply understand
// opencode-auto's mechanisms to formulate a long-term plan that fits). The
// rhythm is the boundary grammar (plans/0101 D7): the person brackets every
// boundary — under pull their acts are document writes and the driver's
// deterministic operations — and the work between boundaries is claimed as
// grants (plans/0320; one primer for both modes, the manual single-phase
// exception carried as a parenthetical). Narration names the operations
// ("the transfer operation", plans/0318's form); the state texts below
// render the channel the reader is to act on through the seam.

const DRIVER_PRIMER = `How opencode-auto works — the model a preparation plan must fit: work runs in rounds, one permanent \`docs/R-NN/\` directory per round. A round holds phases (\`docs/R-NN/P<nn>-<type>/\`, from the round's phases value — builtin types a analysis, d design, m implement, t test, v acceptance, k knowledge, plus custom types in \`.opencode/auto/phases/\`), each phase holds tasks (\`docs/T-NNN/\`, planned by the phase's plan task — the formulation unit the transfer operation constructs from the round brief and the phase's \`plan-input.md\` and stops for your review), and a task may decompose into subtasks (\`docs/T-NNN/S<nn>/\`). Progress is the \`todo.md\` → \`done.md\` rename, made by DRIVER alone; \`phases.md\` and \`tasks.md\` are membership indexes DRIVER ticks. The person brackets the boundaries, and the driver does nothing by push — it starts no session itself: the person's acts are document writes and the driver's deterministic operations, and the work between boundaries is done by coding agents claiming grants from the project's coordinator — the driver's per-project worker — over the executor protocol (\`prompts/executor.md\` in this directory is the runbook, when the suite is installed): \`formulate\` plans a phase over its reviewed plan task, \`execute\` does a task's work (code work in a separate worktree the coordinator lands), \`verify\` judges a landed share from a different token and a fresh agent context, \`fix\` repairs a FAIL, \`distill\` writes the handover at a phase's end, \`synthesize\` re-voices a formulation the project's charter declares, \`audit\` adjudicates the round's close. The coordinator stages and commits each share its report settles — a grant holder never commits. The transfer operation advances one boundary step — it establishes the round from the released roadmap (or closes the finished phase and constructs the next one's plan task), always stopping for the person's review; the clarify operation is the person's release of a held gate. (The manual single-phase mode carries no boundary vocabulary: the plan operation alone drives it.) A phase ends with a distilled \`handover.md\` for the next; gates hold for the person's mark where the phase type declares one (\`Clarified: yes\` on a survey, \`Accepted: yes\` on acceptance, a \`Result: PASS|FAIL\` verdict), and a round closes only with its \`round.md\` \`## Close\` section in place. An open round — the roadmap line's \`open\` kind — carries no formulation and no handover: tasks enter one by one through the task-add operation, execute grants do them with the round staying open, and the person closes the round by filling \`## Close\` and calling the transfer operation. The phase list of every round comes from the released \`## Roadmap\` line of \`docs/analysis.md\` when one covers the round, else the config phases value; a round reshapes by moving or adding its line in \`docs/analysis.md\` (the config value is init-stamped machinery, never the reshape channel) — the boundary change reshapes the round's unstarted tail, and the next transfer operation re-derives it before constructing (started phases are immutable). The round brief travels the same document: a released \`### R-NN\` proposal under \`## Round briefs\` of \`docs/analysis.md\` installs verbatim when its round opens, and a round without one keeps the hand-written \`round.md\` of the round-start gate. Tasks may carry \`Depends:\`/\`Touches:\` fields to shape their order; everything under \`docs/T-*\`, \`docs/R-*\` and \`.auto/\` is process record the deliverable never references (P1).`

// The assist rule: the interactive-determination discipline every preparation
// state shares — enumerate the missing information, ask, propose, record the
// open decisions as Fork: lines, and put each settled result into the document
// it belongs to. The Fork: line is the non-interactive agent's outlet too, so
// the same text is safe for both kinds of reader.
const ASSIST_RULE = `Assisted preparation rule: in this state your job is to help the person determine what the next step needs, never to decide it for them. When information is missing, first enumerate what is unknown and which document each piece belongs to; then work it out with the person — targeted questions, options with consequences, a recommendation. What the person has not decided stays open as a \`Fork:\` line with its options and its \`Recommend:\` default on the line itself — one physical line, the one the release prints as the person's review; never invent the person's answer. Every settled result goes into the named document, in the section it belongs to — chat text and session memory are not storage. A session with no person present follows the same rule with the \`Fork:\` line as its only outlet.`

// The analysis state: the first-run step, before round R-01 exists. Names the
// document, its sections, the reading order (the tool's own surfaces first),
// and the release mark. The roadmap line is taught as a machine grammar, not
// just named: a decorated bullet (`- **R-01 (import) — goal**`) reads like the
// format but never parses, and a session given only the shape's name has no
// standard to fix by. The next-lines carry the mode's channel through the
// seam (plans/0101 D7; plans/0318): phased advances through the transfer
// operation (the stub's writer, the grammar's reporter, the release's
// installer), m mode keeps the plan operation. The scaffold is not a print
// away under pull (`plan --scaffold` left with its command, plans/0283; the
// daemon's plan operation takes `input` alone), so the state names where the
// scaffold rides instead (plans/0320).
function analysisState(manual: boolean): string {
  const advance = advanceChannel(manual ? "m" : "am")
  return `Current state — project analysis (before round R-01 exists): the goals of the engagement are not fixed yet, so no round is open; the document to produce is \`docs/analysis.md\` (a stub with section hints is in place, written by ${advance}). Read the tool's own surfaces first — \`.opencode/auto/config.json\` (the phases value and switches as they stand), the active intent pack's planning-input scaffold (it rides the phase-preparation state of this block; a materialized pack's is its file's \`## planning-input\` section), \`.opencode/auto/phases/\` for the project's custom types — and the project's own material (README, docs/, the source tree; an existing codebase gets a real inventory). Then help the person fill the sections: \`## Analysis\` (the thorough, evidence-based analysis of the project), \`## Goals\` (the overall goals in the project's own terms), one \`Fork:\` line per open decision (its \`Recommend:\` default on the line itself — one physical line, the one the release prints as the person's review), \`## Project brief\` (the project's constants — goal, inputs, deliverable target, binding constraints; installed verbatim into \`.opencode/auto/brief.md\` on release as the provisional word: the round's survey phase completes and revises them, and each approved proposal replaces the whole brief — the latest approval is the entire file; no brief exists before this release, and any brief on disk today is a hand write this section replaces whole, so carry its content here), and \`## Roadmap\` — the long-term plan for the next few rounds, one machine-parsed line per round: \`- R-NN <phases> — <goal>\`, the round id, the phases value and an em dash (or \`--\`) in exactly that order with nothing else between them — decoration before the dash (\`- **R-01 (import) — goal**\`) does not parse, and a line that does not parse, or whose phases value does not resolve, is a problem ${advance} reports and the release waits on. \`<phases>\` is the round's phases value: a letter preset (a subsequence of \`admtvk\` containing \`m\`) or a comma-separated list of phase type ids — the builtins plus the project's custom types in \`.opencode/auto/phases/\` — or the single word \`open\`, the open-round kind (\`- R-05 open — <goal>\`, nothing beside it): a light maintenance round — one implicit implement phase, no formulation and no handover, tasks entering one by one through the task-add operation and the round closing at the person's \`## Close\` through the transfer operation; the word is never a phase type, and it establishes the round's single implement phase itself. Each round's key work at task granularity, its acceptance posture, its dependencies and the risks it resolves go under the line as ordinary prose, never inside it. \`## Round briefs\` is optional: one \`### R-NN\` subsection per round, its body that round's brief (the goal, acceptance and release criteria that become \`docs/R-NN/round.md\` — sub-headings inside a proposal, like \`#### Acceptance criteria\`, are its body; a \`##\` heading ends the section, so keep every proposal above any later \`##\` heading); the release covers it — the driver installs the round's proposal verbatim when the round opens, and a subsection drafted into the living document between rounds installs at that round's open the same way. A round without a proposal keeps the hand-written round brief of the round-start gate. The bar: done thoroughly, this analysis determines the key work of the rounds that follow — later rounds should need little new deciding. The person releases it — ${surfaceOf().clarify()} writes the whole line \`Clarified: yes\` and commits it (or the person adds the line and commits by hand); the next advance — ${advance} — installs the approved brief and opens round R-01${manual ? "" : ", stopping at the round-start gate for the setup's review and commit"}.`
}

// The m-mode wording is the historical constant (the pinning surface's name
// kept); the phased variant rides beside it in GUIDANCE.
const ANALYSIS_STATE = analysisState(true)

// The round-preparation state: the round-start gate's document and where its
// content comes from. The closing line carries the mode's channel through the
// seam (plans/0101 D7; plans/0320): phased continues with the transfer
// operation (the construct and its review stop, then the `formulate` grant);
// m mode with the plan operation, which stops where the phase's tasks enter —
// the mode constructs no formulation unit, so no grant plans it (plans/0282's
// standing seam, kept by plans/0319). The m-mode caveat stays in the m branch
// alone — a phased establishment stubs the brief. An open round (plans/0243
// B) teaches its own rhythm: the pre-seeded Goal, the open channels, the same
// ## Close gate.
function roundState(round: string, manual: boolean, open = false): string {
  if (open) {
    return `Current state — round ${round} preparation (the round-start gate, an open round): the round's setup is on disk and \`docs/${round}/round.md\` is pre-seeded — its \`## Goal\` carries the released roadmap line's goal verbatim; review it with the person and revise freely (every planning session reads the file as it stands), and fill \`## Acceptance criteria\` and \`## Release criteria\` from the project brief (\`.opencode/auto/brief.md\`) and the line's key work under \`## Roadmap\` of \`docs/analysis.md\`. \`## Close\` stays empty until the round ends — the round-close gate requires it then. An open round carries no formulation and no handover: tasks enter one by one through the task-add operation, execute grants do them, the round staying open and absorbing work until the person fills \`## Close\` and the transfer operation closes it. When the sections hold the person's real intent, review together, commit — the open channels are then the round's rhythm.`
  }
  return `Current state — round ${round} preparation (the round-start gate): the round's setup is on disk; the document to fill is \`docs/${round}/round.md\`, whose sections are \`## Goal\` (what this round must achieve, in the project's own terms), \`## Acceptance criteria\` (how a reviewer tells it was met) and \`## Release criteria\` (what must hold before the round closes); \`## Close\` stays empty until the round ends — the round-close gate requires it then. Derive the content from the project brief (\`.opencode/auto/brief.md\`), this round's line and key work in \`docs/analysis.md\`, and the previous round's \`## Close\` listing (its \`report-for-user.md\` too, when one was written); settle anything still open with the person before it lands. ${
    manual ? "" : " The drafting can travel the released analysis instead: an `### " + round + "` proposal under `## Round briefs` of `docs/analysis.md`, committed, installs verbatim at the round's open — this hand-written file is the round's own when no proposal covers it."
  } ${
    manual
      ? `When the sections hold the person's real intent, review together, commit, and call ${surfaceOf().plan()} again — it stops where the phase's tasks enter: listed by hand in its \`tasks.md\` (\`docs/T-NNN/todo.md\` per task), or added one at a time with ${surfaceOf().tasks()}. (The round brief is not stubbed at establishment in this mode; create the file before the round closes — its \`## Close\` is required there too.)`
      : `When the sections hold the person's real intent, review together, commit, and call ${surfaceOf().transfer()} again — it constructs the first phase's plan task and stops for your review (a coding agent then plans the phase under the \`formulate\` grant; execute grants do the planned work).`
  }`
}

// The phase-preparation state: the next phase's planning input, its scaffold
// (the active intent pack's own `## planning-input` section, pre-rendered by
// the caller), and its anchors. The consumption line carries the mode's channel
// through the seam (plans/0101 D7; plans/0320): phased constructs through
// the transfer operation (the review stop between the construction and the
// `formulate` grant); m mode names what the plan operation answers — the
// pull-only claim surface — and the mode's own standing seam. The input is
// the person's file and the person's commit under pull: nothing on the pull
// path commits it for them (`savePlanInput`'s only caller is the remediation
// executor).
function phaseState(phase: string, inputPath: string, scaffold: string, manual: boolean): string {
  return [
    manual
      ? `Current state — phase ${phase} preparation: the phase's planning reads the person's planning input. The document to fill is \`${inputPath}\` — commit it once it holds the person's intent; free-form markdown, completed per the active intent pack's scaffold:`
      : `Current state — phase ${phase} preparation: the next step is this phase's plan task — the formulation unit the transfer operation constructs for your review, planned under a \`formulate\` grant once you approve it — and it reads the person's planning input. The document to fill is \`${inputPath}\` — commit it before the construction runs; free-form markdown, completed per the active intent pack's scaffold:`,
    scaffold,
    `Anchor it in the round brief (\`docs/R-NN/round.md\`), this round's roadmap line in \`docs/analysis.md\`, and the previous phase's \`handover.md\`; settle open points with the person — a \`Fork:\` line in the input is legitimate when a decision must stay open. ${
      manual
        ? `When the file holds the person's intent, commit it. Planning is pull-only work: ${surfaceOf().plan()} names the claim surface (the \`formulate\` grant over the executor protocol) — and this mode constructs no formulation unit, so no grant plans the phase: list its tasks by hand in its \`tasks.md\` (\`docs/T-NNN/todo.md\` per task), or add them one at a time with ${surfaceOf().tasks()}.`
        : `When the file holds the person's intent, commit it and call ${surfaceOf().transfer()} — it reads the input as written into the phase's plan task and stops for your review (a coding agent then plans the phase under the \`formulate\` grant; execute grants do the planned work).`
    }`,
  ].join("\n\n")
}

// The guidance a preparation stop renders: which state, plus the data only
// the caller knows (the round name; the target phase, its input path and the
// pack's scaffold) and the mode the stop renders under (plans/0101 D7 — the
// next-lines' channels: phased the transfer operation and the grants, m mode
// the plan operation alone).
export type Guidance =
  | { kind: "analysis"; manual: boolean }
  | { kind: "round"; round: string; manual: boolean; open?: boolean }
  | { kind: "phase"; phase: string; inputPath: string; scaffold: string; manual: boolean }

// The static guidance texts as one exported record — the pinning surface for
// the tests, in CONSTITUTION's shape (the state texts with data are reached
// through renderAgentsBlock). The analysis state's two mode variants both
// ride here (the m-mode one under its historical name).
export const GUIDANCE = {
  DRIVER_PRIMER,
  ASSIST_RULE,
  ANALYSIS_STATE,
  ANALYSIS_STATE_PHASED: analysisState(false),
} as const

// The guidance's paragraphs, in block order: the primer, the assist rule,
// then the state's own text.
function guidanceParagraphs(guidance: Guidance): string[] {
  const state =
    guidance.kind === "analysis"
      ? analysisState(guidance.manual)
      : guidance.kind === "round"
        ? roundState(guidance.round, guidance.manual, guidance.open === true)
        : phaseState(guidance.phase, guidance.inputPath, guidance.scaffold, guidance.manual)
  return [DRIVER_PRIMER, ASSIST_RULE, state]
}

// The constitution preamble (plans/0076's standalone work orders, T-137): the
// same five paragraphs as the block, rendered without the AGENTS.md markers —
// a standalone session may run in an agent that reads no AGENTS.md and never
// sees the auto.md contract, so its work order carries the constitution
// itself. The full constitution, never a trimmed selection. This export is
// the seam T-131 lands: until T-137 wires the work-order export it has no
// caller (a stub by design, named here so the consumer is discoverable).
export function renderConstitutionPreamble(opts: { testByDriver?: boolean } = {}): string {
  return constitutionParagraphs(opts).join("\n\n")
}

// The block: the constitution, plus the preparation guidance when a
// preparation stop asked for it (plans/0084). Without `guidance` the bytes
// are exactly the constitution block — the run-time floor the ratchet freezes.
export function renderAgentsBlock(opts: { testByDriver?: boolean; guidance?: Guidance } = {}): string {
  const paragraphs = [...constitutionParagraphs(opts), ...(opts.guidance ? guidanceParagraphs(opts.guidance) : [])]
  return `${AGENTS_BLOCK_START}\n${paragraphs.join("\n\n")}\n${AGENTS_BLOCK_END}`
}

// Idempotently syncs AGENTS.md's opencode-auto block: renders the template
// from the current config and compares it with the canonical block already
// in the file (bare opencode-auto:start/end) — identical content is left
// alone, differing content replaces the whole block, a missing one is
// appended; every other opencode-auto block with a name segment in the file
// (legacy six-block format or any stray marker block) is deleted. The
// legacy bare-pointer block itself matches the canonical-block regex, so it
// goes through the replace branch and is superseded by the new merged
// content, while the other five named blocks are cleaned up by the delete
// branch — that is the migration path from the old format to the new one.
// dryRun computes the result without writing, so `fix` can print its plan first.
// `guidance` (plans/0084) renders a preparation state beside the
// constitution: a preparation stop (the analysis stub, a round establishment,
// a phase's planning input) passes it so the person's agent reads the step's
// instructions; init, amend and fix call without it, rendering the block
// back to the constitution alone.
export async function ensurePointer(
  directory: string,
  opts: { testByDriver?: boolean; dryRun?: boolean; guidance?: Guidance } = {},
): Promise<{ block: "inserted" | "replaced" | "unchanged"; legacyRemoved: number }> {
  const agentsFile = join(directory, "AGENTS.md")
  const existing = await Bun.file(agentsFile).text().catch(() => "")
  let text = existing

  let legacyRemoved = 0
  text = text.replace(LEGACY_BLOCK, () => {
    legacyRemoved++
    return ""
  })
  // The collapse is a removal cleanup, never a normalization pass: gated on
  // the legacy blocks actually removed, the person's own prose is never
  // touched when the driver block is unchanged (plans/0158 D2 — deliberate
  // 3+ blank lines in the person's prose are theirs to keep, and rewriting
  // them would be a write outside the driver's block reported "unchanged").
  if (legacyRemoved) {
    text = text.replace(/\n{3,}/g, "\n\n")
    text = text.replace(/\n{2,}$/, "\n")
  }

  const rendered = renderAgentsBlock(opts)
  const match = CANONICAL_BLOCK.exec(text)
  let block: "inserted" | "replaced" | "unchanged"
  if (!match) {
    text = text ? `${text.trimEnd()}\n\n${rendered}\n` : `# AGENTS.md\n\n${rendered}\n`
    block = "inserted"
  } else if (match[0] === rendered) {
    block = "unchanged"
  } else {
    text = text.slice(0, match.index) + rendered + text.slice(match.index + match[0].length)
    block = "replaced"
  }

  if (!opts.dryRun && text !== existing) {
    // A killed run can leave the file read-only (protect.ts): unlock before
    // writing, then reprotect — a no-op unless a run is protecting it.
    await chmod(agentsFile, 0o644).catch(() => {})
    await Bun.write(agentsFile, text)
    await reprotect(agentsFile)
  }
  return { block, legacyRemoved }
}

// The inverse of ensurePointer (used by reset): removes the canonical block
// and any legacy named blocks, keeping the rest of the file (the user's own
// prose) verbatim. Each removal cleans only the seam it creates: the
// blank-line run where the block stood collapses to at most one blank line,
// and a seam ending the file normalizes the tail to one newline
// (ensurePointer's own gated tail rule) — the person's bytes elsewhere
// (leading whitespace, deliberate blank-line runs away from every seam,
// trailing blank lines no seam touched) keep their bytes: the cleanup is a
// removal act, never a normalization pass over their prose (plans/0158 D2's
// law, extended to the removal path, plans/0239 D2a). If after removal the
// prose is down to the bare `# AGENTS.md` heading shell — i.e. the file was
// created by ensurePointer in the first place — it reports emptied and the
// caller deletes the whole file. dryRun only computes the result without
// writing, so reset can print the list first and confirm.
export async function removePointer(
  directory: string,
  opts: { dryRun?: boolean } = {},
): Promise<{ removed: boolean; emptied: boolean }> {
  const agentsFile = join(directory, "AGENTS.md")
  const existing = await Bun.file(agentsFile).text().catch(() => undefined)
  if (existing === undefined) return { removed: false, emptied: false }

  // Collect the spans to cut (the legacy replace keeps its matches in place
  // so both patterns' offsets stay valid against the same text), then splice
  // right-to-left.
  let removed = false
  const spans: Array<[number, number]> = []
  let text = existing.replace(LEGACY_BLOCK, (match, _name, offset: number) => {
    spans.push([offset, offset + match.length])
    removed = true
    return match
  })
  const match = CANONICAL_BLOCK.exec(text)
  if (match) {
    spans.push([match.index, match.index + match[0].length])
    removed = true
  }
  let tailSeam = false
  for (const [start, end] of spans.sort((a, b) => b[0] - a[0])) {
    const before = text.slice(0, start)
    const after = text.slice(end)
    const open = before.match(/\n*$/)?.[0].length ?? 0
    const close = after.match(/^\n*/)?.[0].length ?? 0
    if (/^\n*$/.test(after)) tailSeam = true
    const kept = Math.min(open + close, 2)
    text = before.slice(0, before.length - open) + "\n".repeat(kept) + after.slice(close)
  }
  if (tailSeam) text = text.replace(/\n+$/, "\n")

  const trimmed = text.trim()
  const emptied = removed && (trimmed === "" || trimmed === "# AGENTS.md")
  if (!opts.dryRun && removed) {
    if (emptied) await rm(agentsFile, { force: true })
    else {
      await chmod(agentsFile, 0o644).catch(() => {})
      await Bun.write(agentsFile, text)
    }
  }
  return { removed, emptied }
}
