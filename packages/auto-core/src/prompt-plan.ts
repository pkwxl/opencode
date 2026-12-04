// Planning-side prompts: the formulation task's single-input todo
// (renderFormulationTodo, plans/0095 — phased and m-mode planning unified as
// the phase's first task unit). The former planning
// templates (phase-plan.md / implement-plan.md) retired with their renderers:
// the composed block stack became the formulation todo's Scope, assembled
// here as data — the assembly's protocol prose is driver document-grammar
// teaching, consciously renderer-owned under P15's named boundary
// (plans/0095 D4; plans/0221 D2), while the policy content it joins flows
// from the packs and partials as always.
// Off the driver with E2 (plans/0061 §6.3): the phase entry and the duty
// paragraph arrive as data (the caller renders the registry's duty text),
// and every render takes the PromptFacts value the caller built.
import type { ModeSpec } from "./mode"
import { dutiesForPhase } from "./intent/load"
import { guaranteeViolation, parseGuaranteeAsserts, PromptGuaranteeError } from "./intent/guarantees"
import type { ParallelLevel } from "./intent/types"
import { docConcurrencyVars, intentText, modeText, parallelismVars, phaseTag, type PhaseEntry, type PromptFacts } from "./prompt"
import { renderText, type Ctx } from "./template"

// The phase-plan duty paragraph's resolution (plans/0080 §4): the custom
// type's own `## plan duties` first, then — the new tier — the active pack's
// `### <dutiesRef>` subsection under `## phase duties`, then the core shared
// partial `plan-duties-<dutiesRef>` (the partial name is the registry's
// planDutiesPartial rule, `plan-duties-` + dutiesRef; built inline so this
// layer keeps taking the structural entry instead of importing the phases
// domain). Only builtin types ever reach the pack tier — a custom type file
// always carries its own plan duties — so this is what lets a bundle re-voice
// the builtin design/implement/test duties without touching core partials.
// The ctx (plans/0095 D4): the planning renders used to pass an empty one,
// which rendered a pack's `{{phaseName}}` as empty parens and silently
// dropped its delta-keyed lines; callers now thread the facts the pack texts
// reference, and the empty default keeps older callers whole.
export function planDutyText(facts: PromptFacts, entry: PhaseEntry, ctx: Ctx = {}): string {
  const own = entry.planDuties ?? dutiesForPhase(facts.pack, entry.dutiesRef)
  return renderText(own ?? `{{> plan-duties-${entry.dutiesRef}}}`, ctx).trimEnd()
}

type ExistingTask = { id: string; title: string; status: string; closed?: string }

// Render existing task rows in index order for formulation. Closed tasks
// carry the reason they were closed without delivery.
export function existingTaskList(tasks: readonly ExistingTask[]): string {
  return tasks
    .map((task) =>
      task.closed !== undefined
        ? `- [closed] ${task.id}: ${task.title} (closed without completing: ${task.closed})`
        : `- [${task.status}] ${task.id}: ${task.title}`,
    )
    .join("\n")
}

// The formulation task's single-input todo (plans/0095 D1): the deterministic
// assembly of exactly the blocks the retired phase-plan / implement-plan
// templates stacked, as the task document's three sections. The Scope is the
// whole composed planning brief — project brief, round brief + round rules,
// approved analysis (human-gated phases), planning input, mode preamble,
// precedence, prior-phase handovers, prior-round conclusions, phase duties +
// artifact conventions + report duty, parallelism — followed by the
// task-writing protocol skeleton moved verbatim from phase-plan.md; the
// formulation session (an ordinary whole-task session) reads this document
// as its only planning input, the wrapper adds the execution protocol.
// m mode (no phase entry) renders the slimmer framing: no
// round/analysis/handover/prevRound blocks, the input presented as the plan
// file, and the report duty always (the implicit round's single phase is
// final — plans/0053 D12's rule carried over). numberStart is the first
// number the session's own tasks may take (the formulation number + 1).
// charter is the Acceptance text (formulate.ts formulationAcceptance): the
// generic plan-quality core plus the resolved charters when declared — the
// wrap-up session judges it by inspection of the unit's commit range.
//
// The synthesis shape (plans/0097 D3): when `synthesis` is present — the
// constructor session ran under a declared charter and passed the mechanical
// validation — the evidential source blocks (project brief, round brief,
// analysis, handovers, prevRound) are replaced by the session's Sources
// brief and the obligation ledger (seeded rows + session rows, pre-rendered
// by formulate-synthesis), while every protocol-bearing block (planning
// input, mode preamble, authority order, duties + report duty + protocol
// line, parallelism, the format skeleton, the Constraints) stays
// driver-owned and verbatim — which is also where the assert literals live,
// so the guarantee gate keeps holding by construction. The caller catches
// the gate's throw for this shape and treats it as a retry cause (D4.3),
// never exit 2.
export function renderFormulationTodo(facts: PromptFacts, input: {
  // Absent in m mode (the implicit P01-implement still formulates, without
  // the phased-flow blocks).
  phase?: PhaseEntry
  phaseId: string
  taskIndex: string
  numberStart: number
  // The review-seam fixed prefix (plans/0205 D2): the pre-joined
  // existingTaskList lines of the phase's rows that already stand beside the
  // formulation task (hand-added through `plan --new-task` or a person's
  // commit) — rendered as a fixed-prefix block the session plans around,
  // never rewrites. Absent or blank = no prefix (the common floor, nothing
  // rendered, the document byte-identical).
  existingTasks?: string
  brief?: string
  round?: string
  analysis?: string
  input?: string
  inputPath?: string
  handovers?: string
  prevRound?: string
  mode?: ModeSpec
  trimmedPhases?: boolean
  parallel?: ParallelLevel
  // The round's measured delta (plans/0244 D1): the pre-rendered block
  // (assurance.renderDeltaBlock) spliced verbatim after the mode preamble —
  // the driver-measured commit range / grouped stat / changed names every
  // shape of this document renders (floor and synthesis alike: measurement,
  // not an evidential source). Absent or blank = nothing measured (or a
  // quiet round) and the document renders byte-identically (the P10 floor).
  delta?: string
  charter: string
  // The synthesis payload (plans/0097 D3): brief = the constructor's
  // re-voiced sources, ledger = the pre-rendered rows (seeded + session),
  // missing = the expected-but-absent source names (the source-health note),
  // protocol = the pre-rendered protocol line (formulate-synthesis
  // protocolFrameText — the seeded rows' quotes locate in it; the caller
  // holds the registry entry this layer does not).
  synthesis?: { brief: string; ledger: string; missing?: string[]; protocol?: string }
}): { goal: string; scope: string; acceptance: string } {
  const manual = input.phase === undefined
  const synth = input.synthesis
  // The input blocks' blank-normalization (the retired renderer's caller-side
  // trims, folded in): a blank text renders nothing.
  const briefText = input.brief?.trim() || undefined
  const analysisText = input.analysis?.trim() || undefined
  const inputText = input.input?.trim() || undefined
  const parts: string[] = []
  parts.push(
    synth
      ? [
          "This document is the single input of this formulation task: the DRIVER assembled the frame below from the project's committed",
          "sources, and the constructor session — run under the project's intent charter — re-voiced the evidential sources into the Sources",
          "brief and the obligations ledger that follow. Plan from the brief, the ledger, the planning input and the repository; the sources",
          "stay the authority beneath the brief. Where two of them disagree, the authority order (when present below) says which wins, and a",
          "conflict row of the ledger records what the plan must carry — never a silent resolution.",
        ].join("\n")
      : "This document is the single input of this formulation task: the DRIVER assembled everything below from the project's committed sources when it created the task, and nothing else is injected into your session. Plan from these sources — the repository and the project's artifacts, never invention; where two of them disagree, the authority order (when present below) says which wins.",
  )
  if (synth === undefined) {
    if (briefText !== undefined) {
      parts.push(["## Input: project brief (.opencode/auto/brief.md)", "", briefText, ""].join("\n"))
    } else if (!manual) {
      parts.push(
        [
          "## Input: project brief",
          "",
          "Not provided (no project brief yet; .opencode/auto/brief.md is missing or empty). The project analysis's",
          "approved `## Project brief` proposal installs it (the survey phase of a re-work round proposes the revision)",
          "— or name the reference in this round's planning input.",
          "",
        ].join("\n"),
      )
    }
    if (input.round) {
      const rules = intentText(facts, "acceptance", "round-brief", {})
      parts.push(
        ["## Input: round brief (this round's round.md)", "", "The human's statement of what this round is for. Plan this phase's tasks toward its goal and criteria.", "", input.round.trim(), ...(rules ? ["", rules.trim()] : []), ""].join("\n"),
      )
    }
    if (analysisText !== undefined) {
      parts.push(
        [
          "## Input: approved project analysis (docs/analysis.md)",
          "",
          "The person's approved pre-round decisions — the goals, the constraints, the roadmap of rounds. What this analysis",
          "settles is settled: carry its decisions forward, never re-raise them as open questions; a decision its goals,",
          "constraints or roadmap implies is decided the same way, with the derivation recorded.",
          "",
          analysisText,
          "",
        ].join("\n"),
      )
    }
  }
  if (inputText !== undefined) {
    parts.push(
      manual
        ? ["## Input: plan file (" + (input.inputPath ?? "plan-input.md") + ")", "", inputText, ""].join("\n")
        : [
            `## Input: planning input (${input.inputPath ?? "plan-input.md"})`,
            "",
            "The person who started this planning step asked for the following. Plan this phase's tasks to cover it, within",
            "the phase duties below.",
            "",
            inputText,
            "",
          ].join("\n"),
    )
  }
  if (input.mode) {
    parts.push(["## Input: scenario-mode preamble (" + input.mode.name + ")", "", modeText(input.mode.init).trim(), ""].join("\n"))
  }
  // The measured-delta block (plans/0244 D1): spliced verbatim — its copy is
  // assurance.renderDeltaBlock's own (renderer-owned measured-run-state
  // feedback under 0221's named class), one home serving both planning
  // surfaces. Both document shapes render it: it is driver measurement,
  // never an evidential source the synthesis re-voices.
  if (input.delta?.trim()) {
    parts.push(input.delta.trim() + "\n")
  }
  const precedence = intentText(facts, "guarantees", "precedence", {})
  if (precedence) {
    parts.push(
      [
        "## Authority order (intent guarantees)",
        "",
        "Where any part of this document — the planning input, the sources brief, the ledger, the phase duties — conflicts with the intent charter (the pack's `### verify-plan`, restated as this document's Acceptance), the charter wins. A conflict is never resolved by silently following the lower-order text.",
        "",
        precedence.trim(),
        "",
      ].join("\n"),
    )
  }
  if (synth !== undefined) {
    parts.push(
      [
        "## Sources brief (constructor session, under the charter)",
        "",
        ...(synth.missing?.length
          ? [`Source health: the following expected sources are absent — ${synth.missing.join(", ")} — plan for their absence, never inventing their content.`, ""]
          : []),
        "The constructor session re-voiced the evidential sources (project brief, round brief, analysis, prior-phase handovers,",
        "prior-round conclusions — whichever this formulation had) organized as the charter directs, quoting load-bearing lines.",
        "",
        synth.brief.trim(),
        "",
        "## Obligations ledger",
        "",
        "The enumerated, quoted list of what the sources demand of this plan. Every row is an obligation a planned task covers or",
        "explicitly defers (reason recorded in that task's document), or a conflict the plan records per the authority order — the",
        "wrap-up verification judges this plan row by row, and the coverage map maps every row to its task.",
        "",
        synth.ledger.trim(),
        "",
        "Boundaries: the ledger enumerates what the sources name — it cannot invent requirements, and nothing here widens the",
        "project's charter. The repository survey remains this session's own first duty (protocol item 1 below). The seeded",
        "protocol rows (source `phase duties`) are the DRIVER's own; this round's obligations are the ledger's, the standing bar",
        "is the charter's.",
        "",
      ].join("\n"),
    )
  } else {
    if (input.handovers) {
      parts.push(
        [
          "## Input: prior-phase handovers",
          "",
          "The handover-distillation documents of each prior phase (at this round's phase directories'",
          "P<nn>-<type>/handover.md, a permanent path) — the sole channel of cross-phase memory, replacing the prior",
          "phases' raw docs/ (do not read those when planning; pull detail via each handover's artifact index):",
          "",
          input.handovers.trim(),
          "",
        ].join("\n"),
      )
    }
    if (input.prevRound) {
      parts.push(
        [
          "## Input: prior-round conclusions (continuation round)",
          "",
          "This project has already run a full phased round of work, and this is a continuation round: build on the existing",
          "results to bring them into fuller agreement with what the project is for — prioritise gaps and misses left over",
          "from the prior round, do not redo finished work. An excerpt of the prior round's conclusions follows",
          "(each prior phase's task index tasks.md lives inside its own phase directory under the prior round's docs/R-NN/,",
          "a permanent path; pull detail via the index as needed):",
          "",
          input.prevRound.trim(),
          "",
        ].join("\n"),
      )
    }
  }
  if (!manual) {
    // The duty render's delta fact (plans/0244 D7): the measured-delta block
    // above keys the t/v duty copy's verification teaching — the pack tiers
    // and the plan-duties-<key> partials carry `{{#if delta}}` clauses that
    // render only beside a measured block, so every state without one keeps
    // the duty paragraph's pre-0244 bytes exactly (the P10 floor; the fact
    // is a boolean presence, the block's own copy renders at its splice).
    const duties = planDutyText(facts, input.phase!, {
      phaseName: input.phase!.name,
      ...(input.delta?.trim() ? { delta: true } : {}),
    })
    parts.push(
      [
        "## Phase duties and artifact conventions",
        "",
        "Document placement is anchored to tasks: each task's document artifacts go into its task directory docs/T-NNN/",
        "(subtask artifacts included, at docs/T-NNN/S<two-digit index>/index.md); once a path is created it is permanent and",
        "does not move with the phase/round.",
        "",
        duties,
        ...(synth?.protocol ? ["", `Protocol obligations this plan carries regardless (the DRIVER seeds these ledger rows itself): ${synth.protocol}.`] : []),
        "",
        ...(input.trimmedPhases && input.phase?.type === "implement"
          ? [
              "Pipeline-trimming note: this round's pipeline was trimmed via --phases with no separate analysis/design phase — fold",
              "the necessary survey and design points into this phase's first batch of tasks. The baseline-safety-net items (the",
              "before baseline, the guard/flip/exclude/per-batch-update checklist, AUTO-TODO reconciliation, tallies, etc.) must not",
              "be dropped because of pipeline trimming.",
              "",
            ]
          : []),
      ].join("\n"),
    )
  }
  // m mode carries no duties section; the synthesis shape's protocol line
  // (the implicit implement entry's seeded rows) renders on its own.
  if (manual && synth?.protocol) {
    parts.push(`Protocol obligations this plan carries regardless (the DRIVER seeds these ledger rows itself): ${synth.protocol}.\n`)
  }
  // The two planning-guidance blocks split by phase kind (plans/0126 D1/D2):
  // the level's depth guidance renders for code-work phases and m mode alone
  // (the level is the code-phase depth key, `--tree-lanes` its execution
  // tier); doc phases read the level-free doc-concurrency teaching instead —
  // same-tree doc lanes, which the executor admits by declaration alone
  // (the width that once keyed the block went with the push run; plans/0319
  // Stage A2 feeds the fact the executor has). A pack without the section
  // renders neither block (the byte-identical floor).
  const codePhase = manual || input.phase?.codeWork === true
  const { parallel, parallelRules } = codePhase ? parallelismVars(facts, input.parallel) : {}
  if (parallelRules) {
    parts.push(
      [
        `## Parallelism (${parallel})`,
        "",
        "A task whose dependencies are done runs side by side with any other task whose `Touches:` paths it does not",
        "overlap — plan for that as follows:",
        "",
        parallelRules.trim(),
        "",
      ].join("\n"),
    )
  }
  const { docConcurrency } = codePhase ? {} : docConcurrencyVars(facts)
  if (docConcurrency) {
    parts.push(
      [
        "## Doc concurrency",
        "",
        "Documentation-scoped tasks whose declared `Depends:`/`Touches:` allow it run side by side in this tree —",
        "plan for that as follows:",
        "",
        docConcurrency.trim(),
        "",
      ].join("\n"),
    )
  }
  // The review-seam fixed prefix (plans/0205 D2): the rows that already
  // stand beside the formulation task are not the session's to plan — their
  // lines and documents are fixed, the planned tasks come after them, and
  // the numbering start already passes their numbers. The block renders only
  // when a prefix stands, so every state without one renders the document
  // byte-identically (the floor).
  if (input.existingTasks?.trim()) {
    parts.push(
      [
        "## Input: pre-existing tasks of this phase (fixed prefix)",
        "",
        "This phase's task index already lists the task(s) below beside this task's own row — hand-added",
        "(the task-add operation or a person's commit), never this session's output. Their index lines and documents",
        "are fixed: keep every line unchanged and in place, plan this phase's tasks after the last of them, and",
        "never replace, renumber, or rewrite one — their numbers are taken, and the numbering start below",
        "already sits past them:",
        "",
        input.existingTasks.trim(),
        "",
      ].join("\n"),
    )
  }
  const numberStart = String(input.numberStart).padStart(3, "0")
  parts.push(
    [
      "## What this task writes (the DRIVER's format protocol)",
      "",
      "1. Do a read-only survey of the target directory's current state, the relevant source code and existing docs/ content;",
      "2. Write all of this phase's tasks as task units in execution order — one task document per task, plus one line in",
      "   this phase's task index:",
      "   - Task document docs/T-NNN/todo.md (one directory per task), format:",
      "",
      "# T-NNN: <task title>",
      `Phase: ${input.phaseId}`,
      "",
      "## Goal",
      "<goal: what this task delivers>",
      "",
      "## Scope",
      "<scope: modules/files involved, key constraints and necessary context — self-contained, executable from this and docs/ alone>",
      "",
      "## Acceptance",
      "<acceptance: what counts as done>",
      "",
      "<!-- auto: eof -->",
      "",
      `   - Task index ${input.taskIndex}, one line per task in execution order:`,
      "",
      "- [ ] T-NNN <task title>",
      "",
      "   This task's own row stays in the index unchanged: the session adds the planned tasks' lines beside it, never",
      "   removes or rewrites the formulation task's own line — the driver ticks and closes this unit through that row;",
      // plans/0345 D4 (the field's write-window measurement): the order is
      // the coordinator's own reading of the plan — every wire act loads it,
      // and a listed row without its document refuses the load (the
      // in-flight answer of src/executor-steps.ts `planLoadAnswer` stands
      // over the window; this line closes the window at its source).
      "   Write order: every planned task document (docs/T-NNN/todo.md) is written first; the task index's rows are appended",
      `   last, in one write;${synth !== undefined ? " then the coverage map and the handoff" : " then the handoff"} — the coordinator reads this plan at every wire act, and a listed`,
      "   row without its document makes the phase unreadable to it until the document exists (unlisted task documents are",
      "   tolerated, a listed row without one never is);",
      "   The title line, the `Phase:` field line, the three section headings, the index line and the closing terminator are",
      "   parsed by the DRIVER — write them verbatim as above, do not translate or rephrase them;",
      "   Every task document ends with the closing terminator — its last line of body text is exactly <!-- auto: eof -->;",
      "   a document that ends in anything else is invalid and the DRIVER blocks this task on it; verify every written",
      "   document for this before ending the session;",
      `   ${renderText("{{> task-depends}}", {}).trim().replaceAll("\n", "\n   ")}`,
      `   ${renderText("{{> task-decompose}}", {}).trim().replaceAll("\n", "\n   ")}`,
      ...(synth !== undefined
        ? [
            `3. Write the coverage map docs/<this task's own id>/coverage.md (the formulation task's directory), one line per ledger row above, mapping every row exactly once — \`- <row id> -> T-NNN (<note>)\` for a row a planned task covers, \`- <row id> -> deferred(<the reason, recorded in the named task's document>)\` for an explicit deferral, \`- <row id> -> conflict-recorded(<where the plan records the deviation>)\` for a conflict row; the DRIVER checks the map's totality against the ledger and blocks the unit on any row left unmapped;`,
            `4. Task numbers increment continuously from T-${numberStart} (auto-numbering: numbers never repeat within the target directory; earlier numbers are already taken by historical tasks and must not be reused);`,
            "   each task is one independently deliverable outcome; do not hand-write subtask checklist items",
            "   (whether and how a task is split is decided at execution time);",
            "5. End the session immediately once planning is done, the task index, the task documents and the coverage map are written, and every task document's closing terminator is verified.",
          ]
        : [
            `3. Task numbers increment continuously from T-${numberStart} (auto-numbering: numbers never repeat within the target directory; earlier numbers are already taken by historical tasks and must not be reused);`,
            "   each task is one independently deliverable outcome; do not hand-write subtask checklist items",
            "   (whether and how a task is split is decided at execution time);",
            "4. End the session immediately once planning is done, the task index and all task documents are written, and every task document's closing terminator is verified.",
          ]),
      "",
      "## Constraints",
      "",
      `1. This session writes only the task index ${input.taskIndex}${synth !== undefined ? ", each task's docs/T-NNN/todo.md, and this task's own docs/T-NNN/coverage.md" : " and each task's docs/T-NNN/todo.md"} — never done.md;`,
      "   every other file, and every state file, is outside this session's write scope.",
      "2. The task index must have at least one task: even if you conclude this phase has nothing to do, write one",
      "   explanatory task and state the reason in its task document; producing no valid task causes a blocked shutdown.",
      "",
      renderText("{{> doc-layout}}", {}).trim(),
    ].join("\n"),
  )
  const scope = parts.join("\n").replaceAll(/\n{3,}/g, "\n\n").trim()
  // The guarantees gate, renderPrompt's contract carried onto the todo
  // assembly (plans/0095 D4): the retired phase-plan template's asserts keep
  // their meaning — the assembled Scope is the planning prompt now — keyed
  // by the same template name and phase tag, so a pack's pinned literals
  // hold exactly as before.
  const asserts = parseGuaranteeAsserts(facts.pack)
  if (asserts !== undefined) {
    const violation = guaranteeViolation(facts.pack, asserts, "phase-plan", input.phase ? phaseTag(input.phase) : undefined, scope)
    if (violation !== undefined) throw new PromptGuaranteeError(violation)
  }
  const goal = manual
    ? `Formulate the implementation work's complete task plan — the task index ${input.taskIndex} plus every task's document docs/T-NNN/todo.md — as a verifiable path to what it must deliver; the Acceptance below states the bar the plan must meet.`
    : `Formulate the "${input.phase!.name}" phase's complete task plan — the task index ${input.taskIndex} plus every task's document docs/T-NNN/todo.md — as a verifiable path to what this phase must deliver; the Acceptance below states the bar the plan must meet.`
  return { goal, scope, acceptance: input.charter }
}
