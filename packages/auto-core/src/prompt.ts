// Prompt context assembly layer: all copy lives in templates/prompts/*.md
// (shared partials in _partials.md, rendered through src/template.ts; the
// target directory's .opencode/auto/prompts/ can override it); this layer
// only assembles plan/task/run info into template variables. The render*
// signatures stay stable, so runner/loop call sites are unaware of the
// template mechanism.
// Off the driver (E2, plans/0061 §6.3): this module imports the intent
// domain alone (the mode/template halves and the intent pack's loader).
// Everything it used to read from driver modules reaches it as data — one
// PromptFacts value per render call (the prompt globals, the switch-derived
// options, the implement-entry fallback; src/prompt-facts.ts is the
// composition helper), the view types below (which the driver's own types
// satisfy structurally, built by tasks.ts's promptViews), and the task's
// document-path view (docpaths' taskDocPaths). No module state remains here.
import type { ModeSpec } from "./mode"
import { dutiesForPhase, packSubsection } from "./intent/load"
import { guaranteeViolation, parseGuaranteeAsserts, PromptGuaranteeError } from "./intent/guarantees"
import { parseTestLanes } from "./intent/test-lanes"
import type { IntentPack, IntentSection, ParallelLevel } from "./intent/types"
import { renderTemplate, renderText, type Ctx } from "./template"

// —— The render layer's views of driver data (E2) ——

// The prompt facts: what the render layer reads beyond each template's own
// inputs — the prompt globals (module state before E2: the active intent
// pack, the humanQuestions flag), the template library handle, the
// switch-derived ask tier, and the phase registry's implement entry (the
// fallback of phase-less renders). One value per render call, built by the
// caller (src/prompt-facts.ts); an ask given explicitly in a render ctx
// still wins (the override the tests use).
export type PromptFacts = {
  // The active intent pack (the project overlay resolved): the (b)-class
  // content of the decompose family and the closing self-check sentences
  // lives in it, not in the core templates; preflight validated the load.
  pack: IntentPack
  // plan's attended-human mode (stopBefore === "execute"): the
  // question-rule partial renders its human-answer branch — the session
  // asks, the driver waits for the human's answer with no timeout, and no
  // AUTO-RESOLVE proxy answer or labeling applies.
  humanQuestions: boolean
  // The template library handle: the template names currently in effect
  // (built-ins + shell registrations + the project overlay), read once per
  // facts build; the decompose template choice consults it.
  templateNames: string[]
  // The ask tier (OPENCODE_AUTO_ASK, see src/switches.ts): question-rule's
  // attended branch.
  ask: boolean
  // The phase registry's implement entry: the phase view phase-less renders
  // fall back to (the single-phase flow's default).
  implementPhase: PhaseEntry
}

// A phase type as the render layer sees it (the phases registry's
// PhaseTypeEntry satisfies it structurally): the preset letter or type id
// (the {{phase}} var), the display name, the decompose-side fields plus
// a custom type's own plan duties (the planDutyText tier, plans/0080 §4).
export type PhaseEntry = {
  type: string
  name: string
  letter?: string
  dutiesRef: string
  planDuties?: string
  decomposeTemplate: string
  decomposeDuties?: string
  // The type produces code work (plans/0083 D9): the test-protocol's
  // derived scope — `testByDriver && codeWork(phase)`. Structural mirror of
  // the registry's flag; absent = not code work, except that a phase-less
  // render falls back to the facts' implement entry (implement by
  // definition), which carries it.
  codeWork?: boolean
}

// One checklist item as the render layer sees it: the full line text (the
// session's own item is matched by it), the display title (tasks.ts
// checklistTitle) and the effective done flag.
type ChecklistView = { text: string; title: string; done: boolean }

// The task view (tasks.ts promptViews builds it): the task fields the
// templates read plus the plan-derived fields the render layer no longer
// computes — the effective prerequisites (the closed-prerequisite notes read
// them) and the checklist's display titles.
export type TaskView = {
  id: string
  title: string
  status: "pending" | "in_progress" | "blocked" | "done"
  closed?: string
  body: string
  prerequisites: string[]
  checklist?: readonly ChecklistView[]
}

// The plan view: what the done list, the closed map and the tick snapshot
// read. The whole plan enters as this view (its every task a TaskView).
export type PlanView = {
  tasks: readonly TaskView[]
  closed: ReadonlyMap<string, string>
}

// The task's document-path view (docpaths' taskDocPaths builds it — the
// render layer constructs no paths): the task-level paths the templates
// reference, and the S<nn>-scoped paths of checklist item k (its test
// handover document, state file and output file).
export type TaskDocs = {
  handoff: string
  subtasks: string
  report: string
  gaps: string
  testHandoff: string
  subtask(k: number): { testHandoff: string; todo: string; output: string }
}

// The wrap-up's proxy-answer entries (the resolve ledger's items satisfy it
// structurally): only the source flag, the driver-source pairing flag and
// the question text reach the render; the agent-source extras ride along
// with ledger items and are ignored.
type ResolveEntry = {
  source: string
  question: string
  matched?: boolean
  option?: string
  reason?: string
  file?: string
  malformed?: boolean
}

// Pack-section injection helper: address a `### <key>` subsection of the
// facts' intent pack and pre-render it with the session context (pack text
// may use the template syntax, same license as mode files); absent
// section/key yields undefined and the template guard drops the block
// cleanly. Exported for src/prompt-plan.ts, like renderPrompt, phaseTag and
// modeText.
export function intentText(facts: PromptFacts, section: IntentSection, key: string, ctx: Ctx): string | undefined {
  const text = packSubsection(facts.pack, section, key)
  return text && renderText(text, ctx)
}

// testByDriver/handoverTest: the --test-by-driver test execution protocol (a
// run-level switch); when true the execution templates (subtask/whole)
// inject the protocol section.
// phase/contextLimit/fine: the phased flow's current phase ({ id, entry }:
// the qualified id plus the type entry), the context budget baseline
// (tokens) and the fine-grained decompose switch (OPENCODE_AUTO_DECOMPOSE_FINE,
// retired: its reader left with the push pipeline, the name a tombstone) —
// the entry's decompose template is chosen and rendered from these
// (phaseName = the display name;
// contextBudget = the half-budget granularity ceiling, an item's own work
// counted above the context its session starts with — plans/0059 T3: a fresh
// subtask session's harness and prompt alone can reach the whole half
// budget; fine injects the fine-grained criteria).
type Opts = {
  mode?: ModeSpec
  testByDriver?: boolean
  handoverTest?: boolean
  phase?: { id: string; entry: PhaseEntry }
  contextLimit?: number
  fine?: boolean
  // The parallel level in effect for this execution surface (plans/0068
  // D18/S5; never an activation input since plans/0125 D1): the decompose
  // family and the whole-task split clause inject the `## parallelism`
  // subsection of the configured level; absent (none, or a serial run's
  // options that never carried it) renders nothing — the byte-identical
  // floor.
  parallel?: ParallelLevel
  // The doc-lane render fact (plans/0099 D11): true exactly for a doc lane's
  // units, where the whole-task and wrap-up prompts carry their concurrency
  // clause (sibling doc units run beside you; write only inside your
  // declared Touches). A per-unit fact, not a run-level one — the caller
  // threads it from the unit's dispatch (under the executor, the same-tree
  // scoped route over a documentation-scoped unit, src/executor-steps.ts);
  // every serial or solo unit leaves it undefined and renders
  // byte-identically.
  docLane?: boolean
}

// The single render exit, also for src/prompt-plan.ts's planning renderers.
// This layer's only render exit (every render* calls renderTemplate through
// it): uniformly injects the question-policy var ask (OPENCODE_AUTO_ASK,
// design doc plans/0020-auto-resolve-design.md §E). That var serves the
// question-rule partial of _partials.md, and that partial is referenced by
// 23 templates — threading opts through the render functions one by one
// would silently leave a newly added template uncovered, hence the uniform
// injection at the exit instead of copying fine's per-function threading
// (fine serves only the decompose-<phase> family, a controllable threading
// surface). An ask given explicitly in ctx wins, so unit tests can drive
// both tiers directly (mirroring the `opts.x ?? autoSwitches().x`
// convention at src/step.ts:41).
//
// The same exit feeds question-rule's governance hooks (M2.1, plans/0043): the
// "who should have owned this call" catalog and the recording discipline live
// in the active pack (`## governance` / `### decisions-unattended` and
// `### decisions-ask`), pre-rendered here for the branch ask selects. The
// marker line formats stay core-owned (the driver scans for them, src/resolve.ts)
// and reach the pack text as the resolveFormat/decisionFormat variables; the
// partial keeps a literal zero-intent fallback so its tier-1 anchors hold.
export const RESOLVE_FORMAT = "`AUTO-RESOLVE: <original question> -> <chosen option> (<reason>)`"
export const DECISION_FORMAT = "`AUTO-DECISION: <decision> (<reason>)`"

// The exit's context completion, exported so tests that render the shared
// partials directly (renderText/renderTemplate) see what every session sees.
export function promptCtx(facts: PromptFacts, ctx: Ctx): Ctx {
  const full: Ctx = { ask: facts.ask, humanQuestions: facts.humanQuestions, resolveFormat: RESOLVE_FORMAT, decisionFormat: DECISION_FORMAT, ...ctx }
  const key = full.ask ? "decisionsAsk" : "decisionsUnattended"
  return { ...full, [key]: intentText(facts, "governance", full.ask ? "decisions-ask" : "decisions-unattended", full) }
}

// The project's test-lane table (plans/0096 D3/D4): the active pack's
// `### test-lanes` rows joined into one line per suite — the template syntax
// has no loops, so the join is the caller-side one (the resolveList
// convention). undefined without the section: the byte-identical zero-intent
// floor, nothing renders anywhere. The whole template frames it with the
// `test-lanes` shared partial's protocol, and the wrap-up gates its receipts
// clause on the same value (the subtask/fanout arms retired with their
// templates, plans/0317).
function laneTableText(facts: PromptFacts): string | undefined {
  const lanes = parseTestLanes(facts.pack)
  return lanes?.map((lane) => `- ${lane.name} (${lane.cost}${lane.exclusive ? ", exclusive" : ""}): \`${lane.command}\` — surfaces: ${lane.surfaces.join(", ")}`).join("\n")
}

// Parallelism guidance (MP.1, plans/0046 D10/D11; the decompose side since
// plans/0068 D18/S5): the level's `## parallelism` intent subsection. At
// none — or when the pack lacks the subsection — both keys are undefined and
// every template's block renders nothing. Shared by the planning renderers
// (src/prompt-plan.ts) and, since S5, by the decompose family and the
// whole-task split clause; the level's own text speaks of tasks, and the
// decompose/split blocks frame it onto subtasks and streams.
export function parallelismVars(facts: PromptFacts, level: ParallelLevel | undefined): { parallel?: string; parallelRules?: string } {
  const rules = level ? intentText(facts, "parallelism", level, {}) : undefined
  return rules ? { parallel: level, parallelRules: rules } : {}
}

// Doc-concurrency guidance (plans/0126 D1): the pack's `## doc-parallelism`
// section body — level-free, not subsectioned — the same-tree declaration
// teaching for doc phases. The push run keyed it on its width (--max-sessions
// ≥ 2 admitted doc lanes); the executor admits a doc lane on the unit's
// declaration — a documentation-scoped unit whose scope is disjoint from
// the live reservations, the lane tiers standing (scopeCandidates,
// src/executor-coordinator.ts) — and names no width, so the fact is the
// admission itself and the planning renderer (which owns the phase entry)
// decides by phase kind alone (plans/0319 Stage A2). When the pack lacks
// the section the key is undefined and the block renders nothing — the
// byte-identical floor.
export function docConcurrencyVars(facts: PromptFacts): { docConcurrency?: string } {
  if (facts.pack.docParallelism === undefined) return {}
  return { docConcurrency: renderText(facts.pack.docParallelism, {}) }
}

// The single render exit, now also the guarantees gate (plans/0080 §3): when
// the active pack declares `### asserts`, every composed prompt is checked
// against them before it leaves the render layer — a violation throws
// PromptGuaranteeError, which the executor's synthesize step reports as the
// grant's problems. The gate sees this function's output only;
// driver-authored feedback
// appended at call sites and non-template sends (steer placeholder fills,
// probes) are outside its claim by design. A pack without the subsection
// renders byte-identically (the zero-intent floor).
export function renderPrompt(facts: PromptFacts, name: string, ctx: Ctx): string {
  const output = renderTemplate(name, promptCtx(facts, ctx))
  const asserts = parseGuaranteeAsserts(facts.pack)
  if (asserts !== undefined) {
    const phase = typeof ctx.phase === "string" ? ctx.phase : undefined
    const violation = guaranteeViolation(facts.pack, asserts, name, phase, output)
    if (violation !== undefined) throw new PromptGuaranteeError(violation)
  }
  return output
}

// Run info of a driver-executed script, relayed to the session: out is the
// absolute path of the merged stdout+stderr file, read by the session directly
// (never truncated by tool output). timeoutReason: idle = killed by the
// no-output watchdog; max = killed after the absolute run-time cap.
// violation is the side-effect guard's finding (plans/0083 D11) — the
// structural mirror of git.ts's ScriptGuardViolation, taken as data (the
// render layer is off the driver): tracked = the script modified or deleted
// tracked files, already restored from the pre-run snapshot (restored names
// the paths, target-directory-relative); head = the script moved a
// repository's HEAD — the caller blocks instead of steering.
type ScriptViolation =
  | { kind: "tracked"; restored: string[]; unrestorable?: { path: string; error: string }[] }
  | { kind: "head"; moved: { root: string; from: string; to: string }[] }

export type ScriptRun = {
  script: string
  code: number
  ms: number
  timedOut: boolean
  timeoutReason?: "idle" | "max"
  out: string
  violation?: ScriptViolation
}

// One test execution of --test-by-driver (ScriptRun + the sequence number
// for in-order archiving): after the driver runs an AI-designated test/
// script it is steered into the executing session; the AI reads the merged
// output file directly to judge.
export type TestRunInfo = ScriptRun & { seq: number }

// Template chosen per phase: decompose-<phase> (default m; the granularity
// criteria take the task description as their baseline, fine turns on the
// fine-grained tier), falling back to the generic decompose when the
// library has no such name.
// Intent injection (M1.2/M1.3): the granularity criteria and per-phase duties
// come from the active pack (`### decompose` under `## quality`, and the
// `### <letter>` subsection under `## phase duties`), pre-rendered with this
// ctx (fine/contextBudget/phaseName resolve inside the pack text, same
// license as mode sections) and injected as data; when the pack lacks the
// subsection the block disappears entirely (zero-intent baseline) and the
// core template keeps only role boundaries, format protocols, and eof.
export function renderDecompose(facts: PromptFacts, plan: PlanView, task: TaskView, docs: TaskDocs, opts: Opts = {}): string {
  const ctx = baseCtx(facts, plan, task, docs, opts)
  const entry = phaseEntry(facts, opts.phase)
  // A custom type's own `## decompose duties` wins; otherwise the active
  // pack's `### <dutiesRef>` subsection.
  const duties = entry.decomposeDuties ?? dutiesForPhase(facts.pack, entry.dutiesRef)
  return renderPrompt(facts, decomposeTemplateName(entry, facts.templateNames), {
    ...ctx,
    decomposeRule: intentText(facts, "quality", "decompose", ctx),
    phaseDuties: duties && renderText(duties, ctx),
    // context.md section layout (M2.1): `## artifact spec` / `### context-digest`.
    contextDigest: intentText(facts, "artifactSpec", "context-digest", ctx),
    // D18 (plans/0068 S5): the level's parallelism guidance, so decomposition
    // arranges subtask independence the way planning arranges task
    // independence — injected only where the caller's options carry a level
    // (real width; the byte-identical floor at one session).
    ...parallelismVars(facts, opts.parallel),
  })
}

// decompose template-name resolution (a pure function, easy to unit-test):
// phase type entry → decomposeTemplate; names is the currently active
// template-name list (the facts' templateNames); an absent name falls back
// to the generic decompose. The caller resolves the phase-less fallback
// (the facts' implement entry) before calling.
export function decomposeTemplateName(entry: PhaseEntry, names: string[]): string {
  const candidate = entry.decomposeTemplate
  return names.includes(candidate) ? candidate : "decompose"
}

// The current phase's type entry; outside the phase loop, the implement
// entry the facts carry.
function phaseEntry(facts: PromptFacts, phase: { id: string; entry: PhaseEntry } | undefined): PhaseEntry {
  return phase?.entry ?? facts.implementPhase
}

// The `{{phase}}` prompt var: the preset letter of a builtin type, the type id
// of a custom one.
export const phaseTag = (entry: PhaseEntry): string => entry.letter ?? entry.type

// The L1 authoritative grounded-state block (session-boundary-hardening design
// §4.1): a subtask session is injected with the authoritative state the driver
// derives from the unit state (task status / fully qualified id / tick snapshot
// / declaration that prior tasks are independent), so a previous task's
// completion narrative cannot be read as this task's state — the data is
// assembled here, the wording lives in the ground-state partial of
// _partials.md. The display layer (subtasks.md) keeps the short S01 numbering;
// the fully qualified id only ever reaches the prompt (L3).
// Task status wording (while the driver runs a subtask session the task is always
// in progress; the other states are rendered faithfully for completeness).
const STATUS_TEXT: Record<TaskView["status"], string> = { pending: "not started", in_progress: "in progress", blocked: "blocked", done: "done" }

// Tick snapshot: S01☑ S02☐ …, done k/n (effective done flags — the state files
// win — which is exactly the authoritative information the session cannot read).
function subtaskSnapshot(items: readonly { done: boolean }[]): string | undefined {
  if (!items.length) return undefined
  const ticks = items.map((item, i) => `S${String(i + 1).padStart(2, "0")}${item.done ? "☑" : "☐"}`).join(" ")
  return `${ticks}, done ${items.filter((item) => item.done).length}/${items.length}`
}

// Inline list of previously completed task ids (same source as head's doneList;
// the grounded-state declaration line inlines ids only and does not restate the
// title list, avoiding duplication with head's completed list).
function doneIds(plan: PlanView): string | undefined {
  const ids = plan.tasks.filter((item) => item.status === "done").map((item) => item.id)
  return ids.length ? ids.join(", ") : undefined
}

// Wrap-up session — the verification session since plans/0083 (D1/D2): every
// subtask is already ticked by the driver; this one fresh session judges the
// task's acceptance by inspection and writes the evidence-form report (or,
// on FAIL, no report at all and the gap list instead — the wrapup template's
// verification charter carries the whole ruling, rendered only under the
// pack's result-line subsection so the zero-intent floor stays byte-identical).
// commitRange is the unit's commit range (the SHA baseline at unit start
// through HEAD); undefined words the inspection
// without one (outside git / the no-commit double).
// resolves (wrap-up closed loop H7, plans/0020-auto-resolve-design.md §I):
// the proxy-answer list the driver observed for this task; once injected,
// report.md is required to carry a dedicated "Proxy-answered questions"
// section — the persistent audit trail thus no longer depends on the
// session labeling them on its own, and the part the driver saw is forced
// into git. This layer is a synchronous pure function (prompt.ts only
// assembles data); the list is read from the ledger via resolvesOf by the
// call site (the two wrap-up points in runner) and passed in.
// Intent injection (M2.1, plans/0043): the report's content form comes from
// `## artifact spec` (`### report-indexed` for the subtask form, `### report-solo`
// for the single-session form), and the audit's scope beyond the driver-listed
// items (which session-identified proxy calls also belong in the section) from
// `## governance` / `### wrapup-audit`. The driver-listed items and their
// "every one must appear" demand stay core: they are the persistent audit trail.
// ledger (plans/0097 D8): the obligations-ledger section text of a
// ledger-bearing formulation task — present, the wrap-up judges the plan row
// by row (the per-row framing) and every gap entry names its row; absent, the
// holistic judgment word-for-word.
export function renderWrapup(facts: PromptFacts, plan: PlanView, task: TaskView, docs: TaskDocs, opts: Opts & { solo?: boolean; resolves?: ResolveEntry[]; commitRange?: string; ledger?: string } = {}): string {
  const ctx = baseCtx(facts, plan, task, docs, opts)
  return renderPrompt(facts, "wrapup", {
    ...ctx,
    solo: Boolean(opts.solo),
    // The doc-lane concurrency clause (plans/0099 D11): a verification
    // session under doc-lane concurrency learns the write fence — it writes
    // this task's documents only; serial and solo wrap-ups render
    // byte-identically without it.
    docLane: Boolean(opts.docLane),
    resolveList: resolveList(opts.resolves),
    ledger: opts.ledger,
    reportForm: intentText(facts, "artifactSpec", opts.solo ? "report-solo" : "report-indexed", ctx),
    auditScope: intentText(facts, "governance", "wrapup-audit", ctx),
    // Result-line discipline (plans/0044 §3.1): when to write the line and what
    // counts as FAIL is intent (`## acceptance` / `### result-line`); the literal
    // and its placement stay core. A pack without the subsection drops the
    // whole instruction — no result line, no verdict, no fix loop (the
    // zero-intent floor of plans/0083 D6).
    resultRule: intentText(facts, "acceptance", "result-line", ctx),
    // The verification charter's inspection range (0083 D1); undefined outside
    // git — the charter's {{#if commitRange}} clause drops out cleanly.
    commitRange: opts.commitRange,
    // The receipts clause's gate (plans/0096 D4): with a lane table in play
    // the charter accepts a green lane receipt as an executable check's
    // evidence — inspected, never re-run; without it the clause drops out
    // (the byte-identical floor).
    laneTable: laneTableText(facts),
  })
}

// The verification loop's fix session (plans/0083 D4, run-fix.md as driver
// machinery): one fresh session that reads the gap list and the task
// document, closes exactly the listed gaps and nothing else — the pack's
// repair discipline (`## governance` / `### repair`, plans/0080 §6) renders
// into the prompt as the anti-re-architecting boundary — and re-runs the
// checks covering its own changes. The coordinator commits the fix grant's
// output on its landing with the protocol's `fix` stage word; the template
// carries no terminator of
// its own (a prompt, not a document). Since plans/0130 D2 the round runs
// under the standing context-budget protocol: budget is set while the steer
// is built (OPENCODE_AUTO_STEER=off renders no protocol and ignores handover
// documents — 0056's floor), and continuation means the round's previous
// session handed its context over and this one must read the handover
// document first.
export function renderFix(facts: PromptFacts, plan: PlanView, task: TaskView, docs: TaskDocs, opts: Opts & { continuation?: boolean; budget?: boolean } = {}): string {
  const ctx = baseCtx(facts, plan, task, docs, opts)
  return renderPrompt(facts, "fix", {
    ...ctx,
    gapsFile: docs.gaps,
    handoffFile: docs.handoff,
    continuation: Boolean(opts.continuation),
    budget: Boolean(opts.budget),
    // The pack's repair discipline (plans/0080 §6): the boundary that keeps a
    // fix from re-architecting; absent subsection drops the block cleanly.
    repairDuties: intentText(facts, "governance", "repair", ctx),
  })
}

// Pre-joining of the proxy-answer list (the template syntax deliberately
// has no loops; list-type data is joined into a string by the caller, see
// the src/template.ts header comment). Only driver-source items are
// listed: agent-source items are already labeled by the session itself,
// and reporting them again is pure noise. Items whose agent marker found
// no pair come first (§I's "prefer listing the ones that found no pair")
// — they are exactly the ones most likely to be missing from the report.
// Neither entry count nor body is truncated — the prompt demands "every
// one above must appear", and dropping entries would contradict that
// demand; only the newlines of the original question are squeezed into a
// single line, otherwise multi-line questions would break the list
// structure.
function resolveList(items: ResolveEntry[] | undefined): string | undefined {
  const driver = (items ?? []).filter((item) => item.source === "driver")
  const lines = [...driver.filter((item) => !item.matched), ...driver.filter((item) => item.matched)]
    .map((item) => item.question.replace(/\s+/g, " ").trim())
    .filter((question) => question.length > 0)
    .map((question) => `   - ${question}`)
  return lines.length ? lines.join("\n") : undefined
}

// Phase handover distillation session (design doc plans/0006-phases-design.md
// F.1 step 1): a one-shot bypass session that reads through this phase's
// task index and docs/ artifacts and distills the permanent-path handover
// document (the four required-sections protocol is inlined in the
// template). handover = phaseHandoverDoc(unit) (src/phases.ts, the
// docs/R-NN/P<nn>-<type>/handover.md inside the phase directory); next is
// the next phase's "P<nn>-<type> Chinese name" or undefined (the last
// phase has no next phase and still writes the handover for later
// reference).
// acceptance = the phase's acceptance.md when its acceptance gate is on
// (plans/0049 G7): the session also drafts it; what the draft holds is intent
// (`## acceptance` / `### phase-acceptance-draft`).
// closedTasks = the phase's tasks closed without completing (plans/0053 D16):
// an optional block tells the distillation to record them as not delivered;
// absent or empty renders nothing, so the output without closures is unchanged.
export function renderPhaseHandover(facts: PromptFacts, input: {
  phase: PhaseEntry
  handover: string
  next?: string
  acceptance?: string
  closedTasks?: { id: string; title: string; reason: string }[]
}): string {
  const closed = input.closedTasks ?? []
  return renderPrompt(facts, "phase-handover", {
    phase: phaseTag(input.phase),
    phaseName: input.phase.name,
    handover: input.handover,
    next: input.next,
    acceptance: input.acceptance,
    acceptanceRules: input.acceptance ? intentText(facts, "acceptance", "phase-acceptance-draft", { acceptance: input.acceptance }) : undefined,
    closedTasks: closed.length
      ? closed.map((task) => `- ${task.id}: ${task.title} (closed without completing: ${task.reason})`).join("\n")
      : undefined,
  })
}


// --subtask off/auto: a single session completes the whole task (no subtask
// decomposition), under the standing context-budget protocol (usage notices +
// self-directed handover, plans/0056; standing for every whole-task session
// since plans/0130 D1) when budget is set — the caller passes it only while
// the steer is built, so OPENCODE_AUTO_STEER=off renders no protocol and
// ignores handover documents;
// continuation means the previous session handed its context over and this
// one must read the handover document before continuing. adaptive is auto's
// lead with its split clause (plans/0059 D2–D3): the option to end by writing
// the remaining streams into subtasks.md instead of finishing; the caller
// passes it only with the protocol (the clause's criterion (c) is the first
// usage notice), and drops it after a rejected split.
export function renderWhole(
  facts: PromptFacts,
  plan: PlanView,
  task: TaskView,
  docs: TaskDocs,
  opts: Opts & { continuation?: boolean; budget?: boolean; adaptive?: boolean } = {},
): string {
  const ctx = baseCtx(facts, plan, task, docs, opts)
  return renderPrompt(facts, "whole", {
    ...ctx,
    continuation: Boolean(opts.continuation),
    budget: Boolean(opts.budget),
    adaptive: Boolean(opts.adaptive),
    // The doc-lane concurrency clause (plans/0099 D11): sibling doc units
    // run beside this session; the write fence is the declared Touches.
    docLane: Boolean(opts.docLane),
    handoffFile: docs.handoff,
    subtasksFile: docs.subtasks,
    // Closing self-check sentence (M1.3, keyed to
    // the whole-task scope): `## quality` / `### self-check-whole`.
    selfCheck: intentText(facts, "quality", "self-check-whole", ctx),
    // P1 discipline (M2.3): `## governance` / `### process-references`.
    processRefs: intentText(facts, "governance", "process-references", ctx),
    // D18 (plans/0068 S5): the level's parallelism guidance inside the split
    // clause, so the lead's streams are arranged for the width they will
    // actually get (lane streams under the scheduler).
    ...parallelismVars(facts, opts.parallel),
    // The project's test-lane table (plans/0096 D4): renders into the
    // `test-lanes` protocol block at the template's tail; absent without the
    // pack section (the byte-identical floor).
    laneTable: laneTableText(facts),
  })
}


// The dependency park's release note (plans/0096 D7): the resumed task's
// first dispatch carries it after the blocker closed — the blocker's id, how
// it ended (a `Closed:` record names its reason; anything else completed)
// and the re-merge surface (the blocker's changed paths ∩ the task's
// `Touches:`), the files the successor must re-read first. A template,
// not an inline string: session-facing copy the prompt library may override.
export function renderParkRelease(
  facts: PromptFacts,
  input: { blocker: string; ended: string; files: readonly string[]; handoffFile: string; more: number },
): string {
  return renderPrompt(facts, "park-release", {
    blocker: input.blocker,
    ended: input.ended,
    handoffFile: input.handoffFile,
    ...(input.files.length ? { files: `\n${input.files.map((file) => `- ${file}`).join("\n")}` } : {}),
    more: input.more > 0 ? String(input.more) : undefined,
  })
}

// --dryrun: the permission-preflight session; its report goes to
// .auto/dryrun.md.
export function renderDryrun(facts: PromptFacts): string {
  return renderPrompt(facts, "dryrun", {})
}

// Mode-note context (the mode part of baseCtx, exported separately): the
// one-shot bypass sessions (knowledge etc.) and the shell's hand-written
// render* functions share one convention for mode-var assembly, so the
// shell need not modify prompt.ts. Mode text is rendered through the
// template engine first, then injected as a variable; with no mode all
// three vars are undefined (the template's conditional block disappears
// entirely).
export function modeCtx(mode?: ModeSpec): Ctx {
  return {
    modeName: mode?.name,
    modeInit: mode && modeText(mode.init),
    modeExec: mode && modeText(mode.exec),
  }
}

// A closed task (plans/0053 D16) is done for scheduling but not delivered: it
// stays in the "already done" list, labelled `[closed]` with its reason. The
// label is session-facing prose, not a protocol string.
function doneList(plan: PlanView): string {
  return plan.tasks
    .filter((t) => t.status === "done")
    .map((t) =>
      t.closed !== undefined
        ? `- [closed] ${t.id}: ${t.title} (closed without completing: ${t.closed})`
        : `- [done] ${t.id}: ${t.title}`,
    )
    .join("\n")
}

// Shared context: the vars needed by the head (done list) / blocked
// (blocked Q&A) / mode-section (mode note) shared partials and by the task
// block; phase/phaseName default to m (the single-phase flow); contextBudget
// and fine serve the decompose granularity-criteria block (decompose-rule).
// The context-budget baseline default matches src/opts.ts's
// DEFAULT_CONTEXT_LIMIT (64k tokens); the local declaration keeps the prompt
// layer free of the dependency. formatTokens matches the run log convention.
const DEFAULT_CONTEXT_LIMIT = 64_000

function formatTokens(n: number): string {
  if (n >= 10_000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}

// Driver notes appended to the task block (plans/0053 D16): one line per
// effective prerequisite (explicit or implicit) that was closed, so the
// session does not build on deliverables that never landed. Empty without
// closures, keeping the task block byte-identical. The prerequisite ids are
// the task view's (tasks.ts resolves them when it builds the view). Dynamic
// driver feedback — the renderer-owned class P15's named boundary covers
// (plans/0221 D2).
function closedPrerequisiteNotes(plan: PlanView, task: TaskView): string {
  return task.prerequisites
    .filter((id) => plan.closed.has(id))
    .map(
      (id) =>
        `[DRIVER] Prerequisite ${id} was closed without completing (${plan.closed.get(id)}); do not assume its deliverables exist.`,
    )
    .join("\n")
}

function baseCtx(facts: PromptFacts, plan: PlanView, task: TaskView, docs: TaskDocs, opts: Opts & { index?: number } = {}): Ctx {
  const entry = phaseEntry(facts, opts.phase)
  const notes = closedPrerequisiteNotes(plan, task)
  return {
    ...modeCtx(opts.mode),
    // The intent's declared authority order (plans/0080 §2, `## guarantees` /
    // `### precedence`): injected into every execution-surface prompt so a
    // contradictory input block cannot silently outrank the intent charter —
    // the composition states which side wins. Absent section ⇒ undefined and
    // the template's block disappears (zero-intent floor).
    precedence: intentText(facts, "guarantees", "precedence", {}),
    taskId: task.id,
    taskBlock: `# ${task.id}: ${task.title}\n\n${task.body}${notes ? `\n\n${notes}` : ""}`,
    doneList: doneList(plan),
    // The test channel's derived condition (plans/0083 D9): the config flag
    // AND the phase type's codeWork — the entry already fell back to the
    // implement entry for phase-less renders (the no-phase mode is implement
    // by definition), so the AND keeps every phase-less render byte-identical
    // while a survey/design/analysis phase drops the protocol block.
    testByDriver: Boolean(opts.testByDriver) && entry.codeWork === true,
    handoverTest: Boolean(opts.handoverTest),
    // The test handover document is named per execution scope: when index
    // (the subtask ordinal) exists it lands
    // in the subtask-level directory (docs/<id>/S<kk>/testhandoff.md); the
    // whole task gets task-level naming.
    testHandoffFile: opts.testByDriver ? (opts.index !== undefined ? docs.subtask(opts.index).testHandoff : docs.testHandoff) : undefined,
    phase: phaseTag(entry),
    phaseName: entry.name,
    contextBudget: formatTokens((opts.contextLimit ?? DEFAULT_CONTEXT_LIMIT) / 2),
    fine: Boolean(opts.fine),
    // The digest's suggested line count, fixed at 200 (the wording knob was
    // retired, ruling P-2 of plans/0070): suggested wording only —
    // ensureDecomposed checks that context.md is non-empty, never truncates
    // by or rejects on line count.
    contextLines: "200",
  }
}

export function modeText(text: string): string {
  return renderText(text, {})
}
