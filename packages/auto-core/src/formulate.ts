// The formulation task (plans/0095 D1): every task-bearing phase the driver
// plans gets its planning as its first ordinary task unit. This module is the
// driver-side construction — allocate the number, write the formulation
// task's todo.md (the single synthesized prompt input, rendered by
// prompt-plan's renderFormulationTodo) and the index's first line, land the
// `PLAN formulate` commit — plus the recognition helpers the executor steps,
// transfer's advance and the read-outs share. Modeled on addTask (plans/0058):
// no session starts here, the write path is beginUnit-gated, and the landing
// is idempotent (a re-entry that would rewrite the same body writes nothing).
// It never imports the session-driving layer.
import { mkdir } from "node:fs/promises"
import { join } from "node:path"
import { beginUnit, commitTree } from "./git"
import { taskNumber, taskNumberFloor } from "./numbering"
import { phaseLabel, phaseName, type PhaseUnit } from "./phases"
import type { PhaseTypeEntry } from "./phases/registry"
import { comparePolicy, policyFieldRecord, type PolicyRecord } from "./policy-identity"
import type { PromptFacts } from "./prompt"
import { promptSlots } from "./prompt-slots"
import { loadPlan, qualifiedPhase, renderTaskIndex, renderTaskTodo, taskIndexPath, taskStatePaths, unitSynthDigest, type PlanPhase, type Task } from "./tasks"
import { parseIndex, parseUnitDoc } from "./document/unit"
import type { IdentityLayer } from "./provenance"

// The formulation marker (plans/0095 D1): the task document's `Formulate:`
// field, driver-written, carrying the owning phase's qualified id. It parses
// like any field-block line (document/unit keeps every key), loads onto
// Task.formulate, and is honored only where the value equals the owning
// index's phase — a hand-written look-alike on a task of another phase
// matches nothing and behaves as a normal task.
export const formulateTitle = (phase: PhaseUnit): string => `Formulate the ${phaseName(phase)} tasks`

const phaseText = (phase: PhaseUnit): string => `${phaseLabel(phase)} ${phaseName(phase)}`

// Whether one loaded task is the formulation unit of the phase it belongs to.
export const isFormulation = (task: Pick<Task, "formulate">, phase: PlanPhase): boolean => task.formulate === qualifiedPhase(phase)

// The phase's awaiting formulation task (plans/0101 D3/D4): constructed and
// not yet run — pending or blocked, never in flight — wherever it sits in the
// index (beside hand-added tasks too, the review-seam state --new-task
// creates). The one predicate of the dispatch seam: plan's dispatch route,
// transfer's advance (its pre-check and its digest-keep), the executor's
// grants and the read-outs all ask this same question, so a hand-added task
// beside the todo never hides the awaiting review.
export function awaitingFormulation<T extends Pick<Task, "id" | "formulate" | "status">>(tasks: readonly T[], phase: PlanPhase): T | undefined {
  return tasks.find((task) => isFormulation(task, phase) && task.status !== "done" && task.status !== "in_progress")
}

// The awaiting formulation read from disk (the loaded plan's tasks); a broken
// index has none — the caller's own routing surfaces the loader's error.
export async function standingFormulation(dir: string, phase: PlanPhase): Promise<Task | undefined> {
  const plan = await loadPlan(dir, phase).catch(() => undefined)
  return plan === undefined ? undefined : awaitingFormulation(plan.tasks, phase)
}

// The phase's formulation state on disk (plans/0095 D4, the pending arm
// re-keyed by plans/0205 D1 onto the awaiting predicate): `none` = the index
// is absent, empty or lists no formulation unit (the fresh-construction
// path); `pending` = a formulation task of this phase stands in the index,
// not done (the re-entry path — rewrite-on-diff when the session has not
// started), WHEREVER it sits — beside hand-added tasks too, the review-seam
// state `--new-task` creates: plans/0101 stage C widened every dispatch
// predicate to that state, and the constructor's recognition now shares it
// (the todo is rewritten alone; the index's other rows are never touched);
// `foreign` = the index lists work and no formulation task of this phase
// stands in it, the formulation writer has no business here.
type FormulationState = { type: "none" } | { type: "pending"; id: string; inProgress: boolean } | { type: "foreign" }

export async function formulationState(dir: string, phase: PlanPhase): Promise<FormulationState> {
  const text = await Bun.file(join(dir, taskIndexPath(phase))).text().catch(() => undefined)
  if (text === undefined) return { type: "none" }
  const entries = parseIndex(text, "task").entries
  if (!entries.length) return { type: "none" }
  // An index the loader rejects (broken state files, a bad graph) is not the
  // constructor's to diagnose: entries exist, so the phase is not empty —
  // file routing surfaces the loader's error itself.
  const plan = await loadPlan(dir, phase).catch(() => undefined)
  if (plan === undefined) return { type: "foreign" }
  const standing = plan.tasks.find((task) => isFormulation(task, phase) && task.status !== "done")
  if (standing === undefined) return { type: "foreign" }
  return { type: "pending", id: standing.id, inProgress: standing.status === "in_progress" }
}

// The formulation number without landing (the compose-and-verify loop's
// preview needs it before construction commits): a standing formulation keeps
// its id's number — wherever it sits in the index (plans/0101 D4's awaiting
// predicate, the same widening the digest-keep made); a fresh construction
// takes the deterministic floor — the same allocation constructFormulation
// makes, over the same unchanged state (nothing runs between the two).
export async function formulationNumber(dir: string, phase: PlanPhase): Promise<number> {
  const standing = await standingFormulation(dir, phase)
  if (standing) return taskNumber(standing.id) ?? (await taskNumberFloor(dir))
  return taskNumberFloor(dir)
}

// The construction (plans/0095 D1): write the formulation task's todo.md plus
// the index's first line, one `PLAN formulate` commit (stage phase-formulate).
// `body` is the rendered single input (renderFormulationTodo's goal / scope /
// acceptance). Idempotent: when a pending formulation task stands in the
// index — beside hand-added rows too (plans/0205 D1) — the body is re-rendered
// and the todo alone rewritten (its own commit of the same grammar — the
// changed-input restart path) only when it differs, and a formulation task
// already in_progress is never rewritten (the session may have read it).
// `record` (plans/0205 D2/D3) threads the construction's committed
// records into the todo's field block: the floor-assembly digest the
// digest-keep compares (`Floor-Digest:`) and the pre-existing rows the todo
// was constructed beside (`Prefix:`) — both omitted when absent, so a
// construction without them renders the pre-0205 document byte-identically.
// `policy` (plans/0351) is the third: the per-layer identities of the
// content that produced the todo (`Policy-<Layer>:`, one per resolved layer
// — src/policy-identity.ts), written only as the document is: a landed todo
// the digest-keep preserves keeps the stamps it was written with, and the
// floor digest excludes them (the preview document renders none), so the
// idempotence key never circles through its own record. `commitPolicy`
// (plans/0352) is the commit's own record, a different composition's: the
// trailer lines the construction commit carries after its stage — the
// coordinator's synthesize settlement hands the synthesize GRANT's record
// (the composition the holder's brief was rendered under) beside the
// document's stamps (the settlement's derivation). The transfer operation's
// floor construction passes none (no grant): its message is byte-identical
// to before.
// numberStart of the result is the formulation number + 1 — the first number
// the formulation session's own tasks may take. The record's optional
// `stage` (plans/0281) names the commit's stage word — the floor default
// `phase-formulate`, the synthesize settlement's `phase-synthesize` (the
// landed synthesis stays distinguishable from a plain floor construction).
type ConstructedFormulation =
  | { type: "constructed"; id: string; numberStart: number }
  | { type: "current"; id: string; numberStart: number; changedLayers?: readonly IdentityLayer[] }
  | { type: "dirty"; files: string[] }
  | { type: "unreadable"; files: string[] }
  | { type: "failed"; question: string }

export async function constructFormulation(
  dir: string,
  phase: PhaseUnit,
  body: { goal: string; scope: string; acceptance: string },
  record?: { digest?: string; prefix?: string[]; stage?: string; keepMatchingFloor?: boolean; policy?: PolicyRecord; commitPolicy?: readonly string[] },
): Promise<ConstructedFormulation> {
  const state = await formulationState(dir, phase)
  if (state.type === "foreign") {
    return { type: "failed", question: `${taskIndexPath(phase)} lists work and no formulation task of this phase stands in it; the formulation constructor only writes an empty phase` }
  }
  if (state.type === "pending" && state.inProgress) {
    return {
      type: "failed",
      question: `the formulation task ${state.id} is already in progress — its todo is the session's single input and is not rewritten mid-run; let the run finish it, or close the phase (${qualifiedPhase(phase)}) to plan anew`,
    }
  }
  const task = { id: "PLAN", title: `phase formulate (${phaseText(phase)})` }
  const gate = await beginUnit(dir, {}, task)
  if (gate.type === "dirty" || gate.type === "unreadable") return { type: gate.type, files: gate.files }
  // The number: a re-entry keeps the formulation task's own id (the index
  // line and any audit trail already name it); a fresh construction takes
  // the deterministic floor (plans/0150: the surviving files are the whole
  // numbering evidence — a fork worktree continues its own lineage's
  // numbers, and nothing persisted can push past them).
  const floor = await taskNumberFloor(dir)
  const n = state.type === "pending" ? taskNumber(state.id) ?? floor : floor
  const id = `T-${String(n).padStart(3, "0")}`
  const title = formulateTitle(phase)
  const pending = taskStatePaths(id).pending
  const document = renderTaskTodo({
    id,
    title,
    phase: qualifiedPhase(phase),
    formulate: qualifiedPhase(phase),
    decompose: "whole",
    depends: "none",
    ...(record?.prefix?.length ? { prefix: record.prefix } : {}),
    ...(record?.digest !== undefined ? { floorDigest: record.digest } : {}),
    ...(record?.policy !== undefined ? { policy: record.policy } : {}),
    goal: body.goal,
    scope: body.scope,
    acceptance: body.acceptance,
  })
  const previous = await Bun.file(join(dir, pending)).text().catch(() => undefined)
  const fresh = state.type === "none"
  if (previous === document && !fresh) {
    return { type: "current", id, numberStart: n + 1 }
  }
  // The rendered floor can differ from a synthesized todo. Compare its
  // digest and the bound policy layers independently (0319 E1). Frame
  // identity alone leaves frozen bytes in place. Unstamped todos still
  // have their original digest as evidence.
  let changedLayers: readonly IdentityLayer[] = []
  if (!fresh && previous !== undefined && record?.digest !== undefined && record.keepMatchingFloor !== undefined) {
    const fields = parseUnitDoc(previous).fields
    const drift = comparePolicy(policyFieldRecord(fields), record.policy)
    if (drift && "layers" in drift) changedLayers = drift.layers
    if (record.keepMatchingFloor && changedLayers.every((layer) => layer === "frame")) {
      const previousFloor = fields["floor-digest"] || await unitSynthDigest(dir, id)
      if (previousFloor === record.digest) return { type: "current", id, numberStart: n + 1 }
    }
  }
  await mkdir(join(dir, "docs", id), { recursive: true })
  await Bun.write(join(dir, pending), document)
  const index = taskIndexPath(phase)
  const indexFile = join(dir, index)
  if (fresh) {
    await Bun.write(indexFile, renderTaskIndex(qualifiedPhase(phase), [{ id, title }]))
  }
  const settled = await commitTree(dir, task, { stage: record?.stage ?? "phase-formulate", subject: `PLAN formulate ${phaseText(phase)}`, ...(record?.commitPolicy !== undefined ? { policy: record.commitPolicy } : {}) })
  if (!settled.ok) {
    return {
      type: "failed",
      question: `formulation commit failed: ${settled.failures.map((failure) => `${failure.rel}: ${failure.error}`).join("; ")}. The task is left in the worktree; commit manually — a re-run writes the same content and does not duplicate it`,
    }
  }
  if (fresh) return { type: "constructed", id, numberStart: n + 1 }
  return { type: "current", id, numberStart: n + 1, ...(changedLayers.length ? { changedLayers } : {}) }
}

// The formulation and synthesis surfaces use the same resolved intent charter.
export function formulationAcceptance(facts: PromptFacts, entry?: PhaseTypeEntry): string {
  return promptSlots.formulationAcceptance.bind(facts.pack, entry)
}
