// Prompt content slots and layer contexts (plans/0319 Stage D). The
// consumer names are the template and key or the document block.
import { resolvedVerifyPlan, verifyPlanCharterText } from "./intent/guarantees"
import { dutiesForPhase, packSubsection, planningInputScaffold } from "./intent/load"
import { parseTestLanes } from "./intent/test-lanes"
import type { IntentPack, IntentSection, ParallelLevel } from "./intent/types"
import type { ModeSpec } from "./mode"
import { BUILTIN_PHASE_TYPES, planDutiesPartial, type PhaseTypeEntry } from "./phases/registry"
import { CONSTITUTION, FORMULATION_CHARTER, PREPARATION_GUIDANCE, preparationState } from "./prompt-frame"
import { renderText, type Ctx, type PromptLibrary } from "./template"

function slot<Args extends unknown[], Result>(consumers: readonly string[], bind: (...args: Args) => Result) {
  return { consumers, bind }
}

// Render observers receive the context by reference, so each render gets
// its own object even when a slot has no variables.
const emptyContext = (): Ctx => ({})

export type ModeContext = {
  modeName: string | undefined
  modeInit: string | undefined
  modeExec: string | undefined
}

// Intent's task hooks share these facts with the frame and the legacy
// decomposition duty slot. Assemble them once per task before binding.
export type TaskPromptContext = ModeContext & {
  precedence: string | undefined
  taskId: string
  taskBlock: string
  doneList: string
  phase: string
  phaseName: string
  contextBudget: string
  fine: boolean
  contextLines: string
}

export const RESOLVE_FORMAT = "`AUTO-RESOLVE: <original question> -> <chosen option> (<reason>)`"
export const DECISION_FORMAT = "`AUTO-DECISION: <decision> (<reason>)`"

// Question rules are intent's session hooks. They see the frame's supplied
// variables, including registered template inputs and explicit overrides.
export function questionContext(defaults: { ask: boolean; humanQuestions: boolean }, frame: Ctx): Ctx {
  return {
    ask: defaults.ask,
    humanQuestions: defaults.humanQuestions,
    resolveFormat: RESOLVE_FORMAT,
    decisionFormat: DECISION_FORMAT,
    ...frame,
  }
}

// The phase name is shared across duty consumers. Delta is present only
// when the composition renders the measured-delta block beside the duties.
export function phaseDutyContext(entry: { name: string }, delta = false): { phaseName: string; delta?: true } {
  return delta ? { phaseName: entry.name, delta: true } : { phaseName: entry.name }
}

type PackRenderFacts = { pack: IntentPack; library: PromptLibrary }

export function renderPackText({ pack, library }: PackRenderFacts, section: IntentSection, key: string, ctx: Ctx = emptyContext()): string | undefined {
  const text = packSubsection(pack, section, key)
  return text && renderText(text, ctx, library)
}

export function modeText(text: string, library?: PromptLibrary): string {
  return renderText(text, emptyContext(), library)
}

type DutyEntry = { name: string; dutiesRef: string; planDuties?: string; decomposeDuties?: string }

const phaseDecomposeTemplates = BUILTIN_PHASE_TYPES.map((phase) => phase.decomposeTemplate)
const decomposeConsumers = (key: string) => ["decompose", ...phaseDecomposeTemplates].map((name) => `${name}.${key}`)

const charterText = (pack: IntentPack, entry?: PhaseTypeEntry) => verifyPlanCharterText(resolvedVerifyPlan(pack, entry))
const nonBlankText = (text?: string) => text?.trim() || undefined

export const promptSlots = {
  constitution: slot(["AGENTS.md / Constitution", "work order / Constitution"], () => Object.values(CONSTITUTION).join("\n\n")),
  driverPrimer: slot(["AGENTS.md / Driver primer", "driver-helper / Primer"], () => PREPARATION_GUIDANCE.DRIVER_PRIMER),
  assistedPreparation: slot(["AGENTS.md / Assisted preparation", "driver-helper / Mandate"], () => PREPARATION_GUIDANCE.ASSIST_RULE),
  preparationState: slot(["AGENTS.md / Current state"], preparationState),
  planningInputScaffold: slot(
    ["AGENTS.md / Phase preparation scaffold"],
    (packs: Record<string, IntentPack>, active: string) =>
      planningInputScaffold(packs, active) ?? "(the active intent pack carries no planning-input scaffold — free-form markdown)",
  ),
  // Round documents are carried as data. A blank-normalized source keeps
  // the formulation's existing omission behavior.
  projectBrief: slot(["formulation todo / Input: project brief"], nonBlankText),
  roundBrief: slot(["formulation todo / Input: round brief"], (text: string) => text.trim()),
  approvedAnalysis: slot(["formulation todo / Input: approved project analysis"], nonBlankText),
  planningInput: slot(["formulation todo / Input: planning input", "formulation todo / Input: plan file"], nonBlankText),
  handovers: slot(["formulation todo / Input: prior-phase handovers"], (text: string) => text.trim()),
  priorRound: slot(["formulation todo / Input: prior-round conclusions"], (text: string) => text.trim()),
  measuredDelta: slot(["formulation todo / Measured delta"], nonBlankText),
  existingTasks: slot(["formulation todo / Input: pre-existing tasks of this phase"], nonBlankText),
  synthesisEvidence: slot(
    ["formulation todo / Sources brief", "formulation todo / Obligations ledger"],
    (evidence: { brief: string; ledger: string; missing?: string[] }) => ({
      brief: evidence.brief.trim(),
      ledger: evidence.ledger.trim(),
      missing: evidence.missing?.join(", "),
    }),
  ),
  formulationAcceptance: slot(["formulation todo / Acceptance"], (pack: IntentPack, entry?: PhaseTypeEntry) => {
    const charter = charterText(pack, entry)
    return charter ? `${FORMULATION_CHARTER}\n\nThe project's intent charter binds this plan in addition:\n\n${charter}` : FORMULATION_CHARTER
  }),
  planDuties: slot(
    ["formulation todo / Phase duties and artifact conventions", "formulate-synthesize.duties"],
    ({ pack, library }: PackRenderFacts, entry: DutyEntry, delta?: boolean) => {
      const text = entry.planDuties ?? dutiesForPhase(pack, entry.dutiesRef) ?? `{{> ${planDutiesPartial(entry)}}}`
      return renderText(text, phaseDutyContext(entry, delta), library).trimEnd()
    },
  ),
  // The optional pack text projects LAYER_ORDER onto the sources the
  // charter governs. The shipped projections are pinned by plans/0359.
  precedence: slot(
    ["whole.precedence", "wrapup.precedence", "fix.precedence", "formulation todo / Authority order"],
    (facts: PackRenderFacts) => renderPackText(facts, "guarantees", "precedence"),
  ),
  // The task-specific pack text renders under the task's base context.
  selfCheck: slot(["whole.selfCheck"], (facts: PackRenderFacts, ctx: TaskPromptContext) => renderPackText(facts, "quality", "self-check-whole", ctx)),
  processRefs: slot(["whole.processRefs"], (facts: PackRenderFacts, ctx: TaskPromptContext) => renderPackText(facts, "governance", "process-references", ctx)),
  repairDuties: slot(["fix.repairDuties"], (facts: PackRenderFacts, ctx: TaskPromptContext) => renderPackText(facts, "governance", "repair", ctx)),
  reportForm: slot(
    ["wrapup.reportForm"],
    (facts: PackRenderFacts, solo: boolean, ctx: TaskPromptContext) => renderPackText(facts, "artifactSpec", solo ? "report-solo" : "report-indexed", ctx),
  ),
  auditScope: slot(["wrapup.auditScope"], (facts: PackRenderFacts, ctx: TaskPromptContext) => renderPackText(facts, "governance", "wrapup-audit", ctx)),
  resultRule: slot(["wrapup.resultRule"], (facts: PackRenderFacts, ctx: TaskPromptContext) => renderPackText(facts, "acceptance", "result-line", ctx)),
  // The context here includes the question-policy defaults and overrides.
  // The partial owns its literal fallback when the selected pack text is absent.
  decisionsAsk: slot(
    ["partial/question-rule.decisionsAsk"],
    (facts: PackRenderFacts, ctx: Ctx) => renderPackText(facts, "governance", "decisions-ask", ctx),
  ),
  decisionsUnattended: slot(
    ["partial/question-rule.decisionsUnattended"],
    (facts: PackRenderFacts, ctx: Ctx) => renderPackText(facts, "governance", "decisions-unattended", ctx),
  ),
  acceptanceRules: slot(
    ["phase-handover.acceptanceRules"],
    (facts: PackRenderFacts, acceptance: string) => renderPackText(facts, "acceptance", "phase-acceptance-draft", { acceptance }),
  ),
  roundBriefRules: slot(
    ["formulation todo / Input: round brief"],
    (facts: PackRenderFacts) => renderPackText(facts, "acceptance", "round-brief"),
  ),
  parallelRules: slot(
    ["whole.parallelRules", ...decomposeConsumers("parallelRules"), "formulation todo / Parallelism"],
    (facts: PackRenderFacts, level: ParallelLevel) => renderPackText(facts, "parallelism", level),
  ),
  docConcurrency: slot(
    ["formulation todo / Doc concurrency"],
    ({ pack, library }: PackRenderFacts) => (pack.docParallelism === undefined ? undefined : renderText(pack.docParallelism, emptyContext(), library)),
  ),
  // The generic decompose template has no duty paragraph. Its context
  // still supplies the slot for registered or overlaid templates.
  phaseDuties: slot(
    phaseDecomposeTemplates.map((name) => `${name}.phaseDuties`),
    ({ pack, library }: PackRenderFacts, entry: DutyEntry, taskContext: TaskPromptContext) => {
      const text = entry.decomposeDuties ?? dutiesForPhase(pack, entry.dutiesRef)
      return text && renderText(text, taskContext, library)
    },
  ),
  decomposeRule: slot(
    decomposeConsumers("decomposeRule"),
    (facts: PackRenderFacts, taskContext: TaskPromptContext) => renderPackText(facts, "quality", "decompose", taskContext),
  ),
  contextDigest: slot(
    decomposeConsumers("contextDigest"),
    (facts: PackRenderFacts, taskContext: TaskPromptContext) => renderPackText(facts, "artifactSpec", "context-digest", taskContext),
  ),
  // Task contexts also supply modeInit to registered templates and
  // overlays. Only the formulation todo reads it in the built-in library.
  modeInit: slot(["formulation todo / Input: scenario-mode preamble"], (mode: ModeSpec, library?: PromptLibrary) => modeText(mode.init, library)),
  modeExec: slot(["whole.modeExec", "wrapup.modeExec", "fix.modeExec", ...decomposeConsumers("modeExec")], (mode: ModeSpec, library?: PromptLibrary) => modeText(mode.exec, library)),
  // The whole prompt gates its shared test-lanes partial on the table.
  // Wrap-up uses the same table as the receipt clause's guard (0096 D4).
  laneTable: slot(["whole.laneTable", "partial/test-lanes.laneTable", "wrapup.laneTable"], (pack: IntentPack) => {
    const lanes = parseTestLanes(pack)
    return lanes
      ?.map((lane) => `- ${lane.name} (${lane.cost}${lane.exclusive ? ", exclusive" : ""}): \`${lane.command}\` — surfaces: ${lane.surfaces.join(", ")}`)
      .join("\n")
  }),
  // The pack's global charter and the phase charter, by type id then
  // preset letter, are composed as text and carried without a template pass.
  charters: slot(
    ["formulate-synthesize.charters", "formulation todo / Acceptance"],
    charterText,
  ),
  taskBlock: slot(
    ["whole.taskBlock", "wrapup.taskBlock", "fix.taskBlock", ...decomposeConsumers("taskBlock")],
    (task: { id: string; title: string; body: string }, notes: string) => `# ${task.id}: ${task.title}\n\n${task.body}${notes ? `\n\n${notes}` : ""}`,
  ),
  // Round sources arrive in the order established by synthesisSources.
  sources: slot(["formulate-synthesize.sources"], (sources: readonly { name: string; text: string }[]) =>
    sources.map((source) => `### ${source.name}\n\n${source.text}`).join("\n\n"),
  ),
  taskDepends: slot(["formulation todo / What this task writes"], (library: PromptLibrary) => renderText("{{> task-depends}}", emptyContext(), library)),
  taskDecompose: slot(["formulation todo / What this task writes"], (library: PromptLibrary) => renderText("{{> task-decompose}}", emptyContext(), library)),
  docLayout: slot(["formulation todo / Constraints"], (library: PromptLibrary) => renderText("{{> doc-layout}}", emptyContext(), library)),
}
