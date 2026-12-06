// Prompt content slots and layer contexts (plans/0319 D1 and D3). The
// consumer names are the template and key or the document block.
import { resolvedVerifyPlan, verifyPlanCharterText } from "./intent/guarantees"
import { dutiesForPhase, packSubsection } from "./intent/load"
import { parseTestLanes } from "./intent/test-lanes"
import type { IntentPack, IntentSection, ParallelLevel } from "./intent/types"
import type { ModeSpec } from "./mode"
import { BUILTIN_PHASE_TYPES, planDutiesPartial, type PhaseTypeEntry } from "./phases/registry"
import { renderText, type Ctx } from "./template"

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

export function renderPackText(pack: IntentPack, section: IntentSection, key: string, ctx: Ctx = emptyContext()): string | undefined {
  const text = packSubsection(pack, section, key)
  return text && renderText(text, ctx)
}

export function modeText(text: string): string {
  return renderText(text, emptyContext())
}

type DutyEntry = { name: string; dutiesRef: string; planDuties?: string; decomposeDuties?: string }

const phaseDecomposeTemplates = BUILTIN_PHASE_TYPES.map((phase) => phase.decomposeTemplate)
const decomposeConsumers = (key: string) => ["decompose", ...phaseDecomposeTemplates].map((name) => `${name}.${key}`)

export const promptSlots = {
  planDuties: slot(
    ["formulation todo / Phase duties and artifact conventions", "formulate-synthesize.duties"],
    (pack: IntentPack, entry: DutyEntry, delta?: boolean) => {
      const text = entry.planDuties ?? dutiesForPhase(pack, entry.dutiesRef) ?? `{{> ${planDutiesPartial(entry)}}}`
      return renderText(text, phaseDutyContext(entry, delta)).trimEnd()
    },
  ),
  // The optional pack text projects LAYER_ORDER onto the sources the
  // charter governs. The shipped projections are pinned by plans/0359.
  precedence: slot(
    ["whole.precedence", "wrapup.precedence", "fix.precedence", "formulation todo / Authority order"],
    (pack: IntentPack) => renderPackText(pack, "guarantees", "precedence"),
  ),
  // The task-specific pack text renders under the task's base context.
  selfCheck: slot(["whole.selfCheck"], (pack: IntentPack, ctx: TaskPromptContext) => renderPackText(pack, "quality", "self-check-whole", ctx)),
  processRefs: slot(["whole.processRefs"], (pack: IntentPack, ctx: TaskPromptContext) => renderPackText(pack, "governance", "process-references", ctx)),
  repairDuties: slot(["fix.repairDuties"], (pack: IntentPack, ctx: TaskPromptContext) => renderPackText(pack, "governance", "repair", ctx)),
  reportForm: slot(
    ["wrapup.reportForm"],
    (pack: IntentPack, solo: boolean, ctx: TaskPromptContext) => renderPackText(pack, "artifactSpec", solo ? "report-solo" : "report-indexed", ctx),
  ),
  auditScope: slot(["wrapup.auditScope"], (pack: IntentPack, ctx: TaskPromptContext) => renderPackText(pack, "governance", "wrapup-audit", ctx)),
  resultRule: slot(["wrapup.resultRule"], (pack: IntentPack, ctx: TaskPromptContext) => renderPackText(pack, "acceptance", "result-line", ctx)),
  // The context here includes the question-policy defaults and overrides.
  // The partial owns its literal fallback when the selected pack text is absent.
  decisionsAsk: slot(
    ["partial/question-rule.decisionsAsk"],
    (pack: IntentPack, ctx: Ctx) => renderPackText(pack, "governance", "decisions-ask", ctx),
  ),
  decisionsUnattended: slot(
    ["partial/question-rule.decisionsUnattended"],
    (pack: IntentPack, ctx: Ctx) => renderPackText(pack, "governance", "decisions-unattended", ctx),
  ),
  acceptanceRules: slot(
    ["phase-handover.acceptanceRules"],
    (pack: IntentPack, acceptance: string) => renderPackText(pack, "acceptance", "phase-acceptance-draft", { acceptance }),
  ),
  roundBriefRules: slot(
    ["formulation todo / Input: round brief"],
    (pack: IntentPack) => renderPackText(pack, "acceptance", "round-brief"),
  ),
  parallelRules: slot(
    ["whole.parallelRules", ...decomposeConsumers("parallelRules"), "formulation todo / Parallelism"],
    (pack: IntentPack, level: ParallelLevel) => renderPackText(pack, "parallelism", level),
  ),
  docConcurrency: slot(
    ["formulation todo / Doc concurrency"],
    (pack: IntentPack) => (pack.docParallelism === undefined ? undefined : renderText(pack.docParallelism, emptyContext())),
  ),
  // The generic decompose template has no duty paragraph. Its context
  // still supplies the slot for registered or overlaid templates.
  phaseDuties: slot(
    phaseDecomposeTemplates.map((name) => `${name}.phaseDuties`),
    (pack: IntentPack, entry: DutyEntry, taskContext: TaskPromptContext) => {
      const text = entry.decomposeDuties ?? dutiesForPhase(pack, entry.dutiesRef)
      return text && renderText(text, taskContext)
    },
  ),
  decomposeRule: slot(
    decomposeConsumers("decomposeRule"),
    (pack: IntentPack, taskContext: TaskPromptContext) => renderPackText(pack, "quality", "decompose", taskContext),
  ),
  contextDigest: slot(
    decomposeConsumers("contextDigest"),
    (pack: IntentPack, taskContext: TaskPromptContext) => renderPackText(pack, "artifactSpec", "context-digest", taskContext),
  ),
  // Task contexts also supply modeInit to registered templates and
  // overlays. Only the formulation todo reads it in the built-in library.
  modeInit: slot(["formulation todo / Input: scenario-mode preamble"], (mode: ModeSpec) => modeText(mode.init)),
  modeExec: slot(["whole.modeExec", "wrapup.modeExec", "fix.modeExec", ...decomposeConsumers("modeExec")], (mode: ModeSpec) => modeText(mode.exec)),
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
    (pack: IntentPack, entry?: PhaseTypeEntry) => verifyPlanCharterText(resolvedVerifyPlan(pack, entry)),
  ),
  taskBlock: slot(
    ["whole.taskBlock", "wrapup.taskBlock", "fix.taskBlock", ...decomposeConsumers("taskBlock")],
    (task: { id: string; title: string; body: string }, notes: string) => `# ${task.id}: ${task.title}\n\n${task.body}${notes ? `\n\n${notes}` : ""}`,
  ),
  // Round sources arrive in the order established by synthesisSources.
  sources: slot(["formulate-synthesize.sources"], (sources: readonly { name: string; text: string }[]) =>
    sources.map((source) => `### ${source.name}\n\n${source.text}`).join("\n\n"),
  ),
  taskDepends: slot(["formulation todo / What this task writes"], () => renderText("{{> task-depends}}", emptyContext())),
  taskDecompose: slot(["formulation todo / What this task writes"], () => renderText("{{> task-decompose}}", emptyContext())),
  docLayout: slot(["formulation todo / Constraints"], () => renderText("{{> doc-layout}}", emptyContext())),
}
