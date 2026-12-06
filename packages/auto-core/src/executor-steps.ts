// Read-only executor previews (0246 D10 slice 1, 0249 D4). The coordinator
// must re-evaluate under its run lock before admitting work.
import { dirname, join } from "node:path"
import { roundDeltaBlock } from "./assurance"
import { BRIEF_FILE, projectBriefText } from "./brief"
import { CONFIG_FILE, loadProjectConfig, type ProjectConfig } from "./config"
import { closeAuditFindingsDoc } from "./close-audit"
import { ANALYSIS_DOC, roundBriefPath, taskDir, taskDocPaths } from "./docpaths"
import { parseUnitDoc } from "./document/unit"
import { handoffStatus, validHandover } from "./document/roles"
import { parkReleaseNote } from "./task-handoff"
import { awaitingFormulation, constructFormulation, formulationAcceptance, formulationNumber, isFormulation } from "./formulate"
import { priorRoundBlock, readFormulationSources } from "./formulate-parts"
import {
  PRIOR_ROUND_SOURCE,
  checkSynthesisReply, floorDigest, ledgerOf, ledgerSection, protocolFrameText, renderLedger, seededLedgerRows,
  synthesisSources, synthesizePromptText, type LedgerRow, type LedgerSource,
} from "./formulate-synthesis"
import { previewFormulationDocument } from "./formulate-parts"
import { repoRoots, statusEntriesRead, withinScopes, workdirEntry, workTree } from "./git"
import { guaranteesProblem, PromptGuaranteeError } from "./intent/guarantees"
import { testLanesProblem } from "./intent/test-lanes"
import { docEligible } from "./lane-scope"
import { resolveRoundMode, type ModeSpec } from "./mode"
import { DEFAULT_CONTEXT_LIMIT } from "./opts"
import { comparePolicy, frameTextsOf, policyDriftText, policyFieldRecord, policyRecord, readRoundTexts, registryTexts, type BoundText, type PolicyRecord, type RoundSource } from "./policy-identity"
import { taskNumber, taskNumberFloor } from "./numbering"
import { currentPhase, currentRound, phaseGateProblems, phaseGates, phaseHandoverDoc, phaseState, phaseSurveyDoc, phaseTitle, readPhases, type PhaseState, type PhaseUnit } from "./phases"
import { loadPhaseTypes } from "./phases/custom"
import { resolvePhases, type PhaseTypeEntry } from "./phases/registry"
import { planInputPath, readPlanInput } from "./plan-input"
import { existingTaskList, planDutyText, renderFormulationTodo } from "./prompt-plan"
import { phaseTag, renderFix, renderPhaseHandover, renderWhole, renderWrapup, type PromptFacts } from "./prompt"
import { promptFacts } from "./prompt-facts"
import { promptSlots } from "./prompt-slots"
import { peekProgress } from "./resume"
import { releasedRoadmapRound, roadmapLineProblem } from "./roadmap"
import { autoSwitches } from "./switches"
import { TemplateError, collectRenders, promptTemplateNames, type RenderEvent } from "./template"
import { declinePlanLoad, loadPlan, next, PlanLoadError, promptViews, readyTasks, strandedParks, taskIndexPath, taskStatePaths, unmetDepends, type Plan, type PlanRefusal, type Task } from "./tasks"

// 0308: the stop vocabulary's addressing — every wait/blocked answer names
// the role whose move clears it (the person's liveness ruling: a role
// playing properly can only play a move the wire names). `workflow` is the
// null addressee — ordinary progress clears the wait, no one must act;
// `executor` addresses the lease's own holder (the artifact it may correct
// and re-report); `person` the project's authority (documents, config, the
// deterministic ops); `operator` the daemon's human (runs, restarts, the
// tool tree). The map below is the family DEFAULT (the doc's pinned
// table); splitting sites — settlement refusals the holder corrects, claim
// guards, person-act not-readies — carry the authoritative literal at
// construction, the field always winning over the family.
export type Actor = "workflow" | "executor" | "person" | "operator"
export const ACTORS = ["workflow", "executor", "person", "operator"] as const
// The wire-wide reason vocabularies (WAIT_REASONS including the two words
// other constructors own — the coordinator's `lease-held`, the worker's
// gate rendering — so the doc's pinned table is one home, P5). The ratchet
// pins both directions against docs/protocol.md's fenced block.
export const WAIT_REASONS = ["lease-held", "in-flight", "gate", "not-ready"] as const
export const BLOCK_REASONS = ["isolation", "commitFailed", "attemptsExhausted", "fixBudget", "config", "unreadable", "cleanTree", "mutualPark"] as const
export type WaitReason = (typeof WAIT_REASONS)[number]
export type BlockReason = (typeof BLOCK_REASONS)[number]
export const ACTOR_OF_REASON: Record<WaitReason | BlockReason, Actor> = {
  "lease-held": "workflow",
  "in-flight": "workflow",
  gate: "person",
  "not-ready": "workflow",
  isolation: "person",
  commitFailed: "person",
  attemptsExhausted: "person",
  fixBudget: "person",
  config: "person",
  unreadable: "person",
  cleanTree: "person",
  mutualPark: "person",
}

type Blocked = { kind: "blocked"; reason: BlockReason; actor: Actor; detail: string }
type Wait = Extract<ExecutorPreview, { kind: "wait" }>

// The round's mode refused (plans/0321 A2): a snapshot whose index records a
// mode the project cannot load answers the reader's problem — the person's
// `blocked` `config`, the policy read's own class — at every step that
// renders under the mode, and only there.
const modeRefusal = (current: { modeProblem?: string }): Blocked | undefined =>
  current.modeProblem !== undefined ? { kind: "blocked", reason: "config", actor: "person", detail: current.modeProblem } : undefined

// The record of the composition a grant's prompt was rendered under (plans/
// 0319 Stage C2, plans/0352): the per-layer identities one home resolved
// (src/policy-identity.ts `grantPolicy` below) at the derivation, attached to
// every grant kind whichever route derived it. It rides the grant into the
// ledger entry at the claim and is read from the persisted entry by every
// commit the coordinator makes over the grant — the `Auto-Policy-<Layer>`
// trailer lines — never re-derived at a settlement. Absent when no layer
// resolved (P12: never a record of nothing) and on every entry the ledger
// holds from before the ruling. On the wire since plans/0353 (Stage C3): the
// coordinator's menu rows and the daemon's serializer pass the grant's own
// record through untouched, the key absent when none rides.
type PolicyStamp = { policy?: PolicyRecord }

export type ExecutorPreview =
  | Blocked
  | { kind: "human"; gate: "project-start" | "survey-release"; document: string; detail?: string }
  | { kind: "wait"; reason: "not-ready" | "in-flight"; actor: Actor; detail: string }
  | ({ kind: "execute"; unit: string; title: string; touches?: readonly string[]; landed?: { id: string; commit: string }; prompt: string } & PolicyStamp)
  | ({ kind: "formulate"; unit: string; title: string; phase: string; index: string; prompt: string } & PolicyStamp)
  | ({ kind: "synthesize"; unit: string; title: string; phase: string; index: string; prompt: string } & PolicyStamp)
  | ({ kind: "distill"; unit: string; title: string; handover: string; prompt: string } & PolicyStamp)
  | ({ kind: "audit"; unit: string; title: string; findings: string; round: number; prompt: string } & PolicyStamp)
  | { kind: "phase-boundary"; phase: string; problems: readonly string[] }
  | { kind: "done" }

// The step kinds a claim turns into a lease — the grants. The record's
// derivation (`grantPolicy` below) is keyed by them.
type GrantStep = Extract<ExecutorPreview, { kind: "execute" | "formulate" | "synthesize" | "distill" | "audit" }> | VerificationPreview | FixPreview
type GrantKind = GrantStep["kind"]

export type ExecutorSnapshot = {
  // The project's loaded config; a stored retired value never reaches the
  // snapshot — the strict load's refusal is the `config` answer below (the
  // executor's own refusal of the refused opt-ins retired with the keys,
  // plans/0321 B3).
  config: ProjectConfig
  tree: "clean" | "dirty" | "unreadable"
  activeProgress: boolean
  legacyHandover?: string
  continuationUnit?: string
  continuationHandoff?: boolean
  // The route a derivation is asked over: the unit it targets, whether that
  // unit holds a scoped lease, and the follow-up flag. A follow-up names the
  // lane kind too (`worktree`): a unit holding a worktree reservation keeps
  // it whatever its declaration becomes.
  route?: { task: string; scoped?: boolean; worktree?: boolean; followUp?: true }
  // plans/0346 D5: the released roadmap line the next advance reads and
  // cannot establish — the problem's sentence (`readRoadmapLineProblem`),
  // present exactly when it stands. The admission block answers it as the
  // person's `blocked` `config` before any gate or grant; undefined is the
  // floor.
  roadmapProblem?: string
  round?: {
    complete: boolean
    open: boolean
    current?: {
      phase: PhaseUnit
      plan: Plan
      indexPresent: boolean
      surveyPresent: boolean
      gateProblems: readonly string[]
      facts: PromptFacts
      // The round's mode (plans/0321 A2), and — exactly when the index's
      // record names a mode the project cannot load — the reader's problem in
      // its place: every step that renders under the mode answers it as the
      // person's `blocked` `config` (modeRefusal), and the steps that render
      // no mode text — the distill step, the boundary, the waits — proceed.
      mode?: ModeSpec
      modeProblem?: string
      // 0277 (0256 stage 2's second convergence kind, the transfer advance's
      // session work): the boundary derivation's durable inputs — the phase
      // after the current one (the distillation brief's `next`) and whether
      // the phase's handover document already passes validHandover (the push
      // dispatch's idempotent skip predicate, read once here so the pure
      // derivation below never touches disk).
      following?: PhaseUnit
      handoverValid: boolean
    }
  }
  // 0281 (0279's first convergence beyond the docket's stage-2 kinds): the
  // construction's re-voicing — the synthesize grant's derivation inputs,
  // read once when the current phase's awaiting formulation stands over a
  // floor todo under a resolved charter with the switch not off (undefined
  // otherwise: the formulate step derives unchanged, the byte-identical
  // floor, P10). The settlement re-derives the same assembly from disk
  // (composeSynthesizedTodo below — one derivation, two call sites, P6).
  synthesis?: SynthesisAssembly
}

// The doc-lane render fact (plans/0099 D11; fed on the executor path by
// plans/0319 Stage A2): true exactly for a doc lane's unit — a
// documentation-scoped unit holding a same-tree lease. The coordinator
// admits a doc-eligible task only as a same-tree lease (scopeCandidates'
// doc-eligible arm, never the worktree tier, src/executor-coordinator.ts).
// A unit already holding a worktree reservation keeps it whatever its
// declaration becomes: the verify follow-up's route says so (`worktree`) —
// the fact is the lane's, not the declaration's. A claim route carries no
// such state: a declaration changes only in the main tree, and a worktree
// lane's claim refuses a main tree that moved or is dirty (scopedDecision).
// The execute and the verify prompts carry their concurrency clause under
// the fact — the write fence is the declared Touches; the fix prompt
// carries none, as the push path fed it. Every serial or worktree unit
// leaves it false and renders byte-identically.
function docLaneOf(state: ExecutorSnapshot, task: Task | undefined): boolean {
  return state.route?.scoped === true && state.route.worktree !== true && task !== undefined && docEligible(task)
}

// The released roadmap line the next advance reads and cannot establish
// (plans/0346 D5), judged as the establishment judges it —
// `resolvePhases(phases, types) === null`, establishRoundSetup's own strict
// check (plans/0101 D5). The estate's measured shape (2026-12-04): a round's
// line edited past its release AND past its establishment — the letterless
// custom types spelled as letters — was validated nowhere; the wire kept
// granting the round's units (`claimable: [T-001:execute]`, `pending: []`)
// while every advance's tail re-derivation threw, and the cause sat in a
// console nobody read for 46 hours. The line judged is the one the NEXT
// advance reads, and no other — each state's own reader (src/transfer.ts):
// an established round not yet complete reads its own (rederiveTail, the
// measured shape); a complete round reads the next round's (roundOpen →
// establishStop); a directory with no index reads the round `currentRound`
// names (projectStart); an open round's next advance is its close, which
// reads none. A later round's line and a spent one are answered at their own
// advance: a finding blocks at the moment of the act that reads it (P8),
// never a round's in-flight grants (P20) — the wider scope the brief worded
// is declined with its trigger (plans/0346, Residuals). m mode never
// consults the roadmap (resolveRoundPhases' own short-circuit) and neither
// does this; a custom-type table that does not load is its readers' failure
// (readPhases, the policy read), as it is the establishment's.
async function readRoadmapLineProblem(dir: string, config: ProjectConfig, round: PhaseState | undefined): Promise<string | undefined> {
  if (config.phases === "m") return undefined
  const next = round === undefined
    ? await currentRound(dir)
    : round.done.size === round.phases.length
      ? round.round + 1
      : round.open
        ? undefined
        : round.round
  if (next === undefined) return undefined
  const line = await releasedRoadmapRound(dir, next)
  if (line === undefined) return undefined
  let types: PhaseTypeEntry[]
  try {
    types = loadPhaseTypes(dir)
  } catch {
    return undefined
  }
  if (resolvePhases(line.phases, types) !== null) return undefined
  // The establishment's own problem sentence (src/roadmap.ts, its one home);
  // the remedy names the repair and its commit — the advance reads a clean
  // tree.
  return `${roadmapLineProblem(next, line.phases, types)} — repair the line under ## Roadmap and commit`
}

function admissionBlock(state: ExecutorSnapshot): Extract<ExecutorPreview, { kind: "blocked" | "human" }> | undefined {
  if (state.tree === "unreadable") {
    return { kind: "blocked", reason: "unreadable", actor: "person", detail: "Git cannot read the workspace. Inspect the repository before resuming." }
  }
  // plans/0346 D5: before the project-start gate — a released document is no
  // gate to fill, and the advance the gate would defer to refuses on the
  // line. The person's `config` answer: the class every declared surface the
  // person repairs answers here (the policy read, the render gate, the mode
  // record); `unreadable` names a repository git cannot read. The menu's
  // held row and a claim carry it through the derivation; a live lease is
  // answered ahead of this read by the coordinator (P20).
  if (state.roadmapProblem !== undefined) return { kind: "blocked", reason: "config", actor: "person", detail: state.roadmapProblem }
  if (!state.round) return { kind: "human", gate: "project-start", document: ANALYSIS_DOC }

  const current = state.round.current
  if (current?.indexPresent && current.surveyPresent && current.plan.tasks.every((task) => task.status === "done")) {
    const problems = current.gateProblems.filter((problem) => problem.startsWith("clarification:"))
    if (problems.length) {
      return { kind: "human", gate: "survey-release", document: phaseSurveyDoc(current.phase), detail: problems.join("\n") }
    }
  }
}

export function deriveExecutorPreview(state: ExecutorSnapshot): ExecutorPreview {
  const refused = admissionBlock(state)
  if (refused) return refused

  const current = state.round?.current
  if (state.legacyHandover !== undefined) {
    return { kind: "wait", reason: "in-flight", actor: "person", detail: `An interrupted handover record for ${state.legacyHandover} needs recovery. Run the transfer operation to review and clear it before claiming work.` }
  }
  if (state.activeProgress) {
    return { kind: "wait", reason: "in-flight", actor: "workflow", detail: "An active progress record requires continuation or settlement." }
  }
  const task = current && (state.route
    ? readyTasks(current.plan).find(({ id }) => id === state.route?.task)
    : next(current.plan))
  const continuation = task !== undefined && task.id === state.continuationUnit
  // 0277: the boundary's own continuation — a failed, expired or released
  // distill lease routes the phase's qualified id like the execute
  // continuation routes its task, so the retained edit (the partial handover
  // document, the family's own write) rides the next attempt instead of
  // meeting the clean-tree block a fresh reader cannot remedy.
  const boundaryContinuation = state.route?.task === current?.plan.phase && state.continuationUnit === current?.plan.phase
  if (state.tree === "dirty" && !continuation && !boundaryContinuation && !state.route?.scoped) {
    return { kind: "blocked", reason: "cleanTree", actor: "person", detail: "Inspect and resolve uncommitted changes before starting work." }
  }
  if (!current) {
    return state.round?.complete
      ? { kind: "done" }
      : { kind: "wait", reason: "not-ready", actor: "workflow", detail: "No phase is ready." }
  }

  const { phase, plan } = current
  if (!current.indexPresent && phase.entry.hasTasks) {
    return { kind: "wait", reason: "not-ready", actor: "workflow", detail: "The phase needs a task plan or formulation dispatch." }
  }
  // 0276 (0256 stage 2's first convergence kind): the phase's formulation
  // unit standing in the index is claimable coordinator work — the planning
  // session that writes every task document rides the protocol beside its
  // push twin, additive (P10 — the push path unchanged). The claimable keys
  // on exactly the predicate the push dispatch keys on (awaitingFormulation:
  // pending or blocked, never in flight — an in_progress unit belongs to a
  // push session or its recovery ladder, conservatively waited, P12), the
  // brief is the same derivation the push session reads (renderWhole over
  // the formulation task, its todo the single input), and the phase's
  // identity rides the grant as data (the qualified id and the index path —
  // the landing fence's per-kind arm and the settlement's collect read
  // them, never a second lookup). A follow-up route — the landed share's
  // verification or fix round — passes the branch: the unit's wrap-up and
  // fix sessions claim it while its todo still stands pending.
  const awaiting = state.route?.followUp ? undefined : awaitingFormulation(plan.tasks, phase)
  if (awaiting) {
    // 0281 (0279's construction-determinized letter): the formulation
    // construction's re-voicing session rides the protocol as the
    // synthesize grant, AHEAD of the formulate session — the identical
    // formulate-synthesize prompt over the same evidential sources the
    // push compose renders, claimed by the construction unit's own id with
    // the phase identity riding the grant (0276's two-field discipline).
    // The claimable keys on the push compose's own predicate family: a
    // pending formulation unit standing over the FLOOR todo (its Scope
    // carries no obligations ledger), a resolved charter, and the switch
    // not off — with any of them absent the formulate step below derives
    // unchanged (the byte-identical floor, P10; the enhancement declined,
    // never forced). The landed share is terminal (no verify follows a
    // synthesis — the push one-shot had no wrap-up session either); the
    // unit continues as formulate work over the synthesized todo.
    if (state.synthesis) {
      return {
        kind: "synthesize",
        unit: awaiting.id,
        title: awaiting.title,
        phase: plan.phase,
        index: plan.index,
        // plans/0347 D1: the brief names the reply path — the grant's one
        // write surface, derived for the granted unit exactly as the fence's
        // synthesize arm derives it (src/executor-coordinator.ts `permitted`),
        // so no holder is left to derive where its reply goes.
        prompt: synthesizePromptText(state.synthesis.facts, {
          charters: state.synthesis.chartersText,
          duties: state.synthesis.duties,
          sources: state.synthesis.sources,
          missing: state.synthesis.missing,
          entry: state.synthesis.entry,
          replyPath: taskStatePaths(awaiting.id).pending,
        }),
      }
    }
    // (No assembly stands when the round's mode does not load — the synthesize
    // step is never reached past an unloadable record; the formulate step
    // below answers the refusal.)
    const refused = modeRefusal(current)
    if (refused) return refused
    const views = promptViews(plan, awaiting)
    return {
      kind: "formulate",
      unit: awaiting.id,
      title: awaiting.title,
      phase: plan.phase,
      index: plan.index,
      prompt: renderWhole(current.facts, views.plan, views.task, taskDocPaths(awaiting.id), {
        phase,
        mode: current.mode,
        continuation: continuation && state.continuationHandoff,
      }),
    }
  }
  if (task) {
    // 0278 (0256 stage 2's third and final convergence kind): the round's
    // standing close-audit unit — the audit session work (the adjudication
    // `run` dispatches through the ordinary pipeline push-side) rides the
    // protocol beside its push twin, additive (P10 — the construction stays
    // the close arms' write at the person's close attempt, so with no unit
    // standing the surface is byte-identical). The claimable keys on the
    // marker field the constructor wrote (the same `Close-audit:` line
    // standingCloseAudit reads), never in progress (an in_progress unit
    // belongs to a push session or its recovery ladder, conservatively
    // waited, P12 — the standing specialized-routing wait's own bytes), and
    // a marker that does not parse falls to the same wait (the honest
    // conservative read). The brief is the same derivation the push-side
    // audit session reads: renderWhole over the unit, its todo the single
    // input (the registered close-audit template's own rendering); the
    // write surface and the round's identity ride the grant as data
    // (findings, closeAuditFindingsDoc's own construction; round, the
    // marker field's own number), read by the fence and the collect, never
    // looked up twice. The follow-up route (the landed share's
    // verification or fix round) bypasses the branch through the standing
    // followUp flag — the wrap-up and fix sessions claim the unit while its
    // todo still stands pending.
    if (task.closeAudit !== undefined && !state.route?.followUp) {
      const round = /^R-(\d+)$/.exec(task.closeAudit)?.[1]
      if (task.status !== "in_progress" && round !== undefined) {
        const refused = modeRefusal(current)
        if (refused) return refused
        const views = promptViews(plan, task)
        return {
          kind: "audit",
          unit: task.id,
          title: task.title,
          findings: closeAuditFindingsDoc(task.id),
          round: Number(round),
          prompt: renderWhole(current.facts, views.plan, views.task, taskDocPaths(task.id), {
            phase,
            mode: current.mode,
            continuation: continuation && state.continuationHandoff,
          }),
        }
      }
      return { kind: "wait", reason: "not-ready", actor: "workflow", detail: `${task.id} requires specialized routing before a whole-task brief can be rendered.` }
    }
    // The follow-up derivation (a landed share's verification or fix round)
    // renders below even over the formulation unit: the bypass is the
    // follow-up route's alone, and an in_progress unit never carries one
    // (a landed executor share leaves its unit pending — the driver, never
    // the session, writes the in_progress state).
    if ((task.status === "in_progress" || task.formulate) && !state.route?.followUp) {
      return { kind: "wait", reason: "not-ready", actor: "workflow", detail: `${task.id} requires specialized routing before a whole-task brief can be rendered.` }
    }
    const refused = modeRefusal(current)
    if (refused) return refused
    const views = promptViews(plan, task)
    const prompt = renderWhole(current.facts, views.plan, views.task, taskDocPaths(task.id), {
      phase,
      mode: current.mode,
      continuation: continuation && state.continuationHandoff,
      docLane: docLaneOf(state, task),
    })
    return { kind: "execute", unit: task.id, title: task.title, touches: task.touches, prompt }
  }
  // The boundary work's own address (0277): a targeted claim or continuation
  // route naming the current phase's qualified id passes to the boundary
  // derivation below — every other target keeps the standing not-ready wait.
  // 0294 (0290 F4c): the not-ready detail names its cause class, never the
  // bare unit name — the held row and the targeted answer diagnosable apart
  // (the ledger's pin against the plan's edge, the field's measured
  // indistinguishability). Four mechanical classes, each reading a state
  // the derivation already holds.
  if (state.route && state.route.task !== plan.phase) {
    const target = state.route.task
    if (target === state.continuationUnit) {
      // The ledger's own routing reached here (preview's continuation arm):
      // the unit's non-terminal tail — a landed share's flag, or a booked
      // non-landing tail (0292's class) — pins the lane. The letter teaches
      // the family's releases: the person's document channels (0289), the
      // sweep's own record-completion arm, and the takeover share (0287's
      // designed recovery).
      return { kind: "wait", reason: "not-ready", actor: "person", detail: `${target} is held by the ledger's continuation claim — the person's handoff Status amendment or the unit's completion releases it, or a takeover share lands over the unit.` }
    }
    const routed = plan.tasks.find(({ id }) => id === target)
    if (!routed) {
      return { kind: "wait", reason: "not-ready", actor: "person", detail: `${target} is not a task in this phase's index.` }
    }
    const waiting = unmetDepends(plan, routed)
    if (waiting.length) {
      return { kind: "wait", reason: "not-ready", actor: "workflow", detail: `${routed.id} is not ready — waiting on ${waiting.join(", ")}.` }
    }
    return { kind: "wait", reason: "not-ready", actor: "workflow", detail: `${routed.id} is not ready (its status in this phase's index: ${routed.status}).` }
  }
  const parks = strandedParks(plan)
  if (parks.length) {
    return { kind: "blocked", reason: "mutualPark", actor: "person", detail: parks.map((task) => `${task.id} parks on ${task.parked}`).join(", ") }
  }
  if (state.round?.open) {
    return { kind: "wait", reason: "not-ready", actor: "person", detail: "The open round has no pending tasks. Add work or close the round." }
  }
  // A taskless phase reaches the boundary without a formulation or task index.
  const boundaryReady = current.plan.tasks.length > 0 ? current.indexPresent : !phase.entry.hasTasks
  if (boundaryReady && current.plan.tasks.every((entry) => entry.status === "done") &&
      !current.handoverValid && !current.gateProblems.some((problem) => problem.startsWith("clarification:"))) {
    const handover = phaseHandoverDoc(phase)
    return {
      kind: "distill",
      unit: plan.phase,
      title: phaseTitle(phase),
      handover,
      prompt: renderPhaseHandover(current.facts, {
        phase: phase.entry,
        handover,
        next: current.following ? phaseTitle(current.following) : undefined,
        closedTasks: current.plan.tasks.flatMap((entry) =>
          entry.closed === undefined ? [] : [{ id: entry.id, title: entry.title, reason: entry.closed }]),
      }),
    }
  }
  return { kind: "phase-boundary", phase: plan.phase, problems: current.gateProblems }
}

async function readExecutorTree(dir: string): Promise<ExecutorSnapshot["tree"]> {
  if (!(await workTree(dir)).inside) return "unreadable"
  let dirty = false
  for (const root of await repoRoots(dir)) {
    const entries = await statusEntriesRead(dir, root)
    if (!entries) return "unreadable"
    dirty ||= entries.some(({ rel, status }) => status !== "??" || !workdirEntry(rel))
  }
  return dirty ? "dirty" : "clean"
}

// The policy read (plans/0319 Stage A2): the render facts of the active
// pack, the pack's own grammars judged at the read. The file grammar is
// answered twice over — the config read's where the config names a pack
// (validateProjectConfig loads the packs only then, src/config.ts) and the
// facts build's own throw otherwise — and what no read judged is the nested
// grammar: the asserts lines, their template targets and phase qualifiers,
// the verify-plan keys (guaranteesProblem) and the test-lane table
// (testLanesProblem). The bundle parse judges both for a shipped bundle
// (src/bundle.ts); this read judges them for the pack a project authors or
// edits itself. A problem here is the person's to repair — the `blocked`
// `config` answer, the grammars' own message its remedy — and so is every
// other throw of the facts build (a malformed experiment switch in the
// worker's environment among them). A clean pack answers nothing new (the
// P10 floor). The template half is judged against the project's library
// plus the formulation assembly's key, the vocabulary every render the
// executor makes draws from.
function policyFacts(dir: string, config: ProjectConfig): PromptFacts | Blocked {
  let facts: PromptFacts
  try {
    facts = promptFacts({ dir, intent: config.intent })
  } catch (error) {
    return { kind: "blocked", reason: "config", actor: "person", detail: String(error) }
  }
  const custom = loadPhaseTypes(dir).filter((entry) => entry.origin === "project").map((entry) => entry.type)
  const problem = guaranteesProblem(facts.pack, custom, ["phase-plan", ...promptTemplateNames(facts.library)]) ?? testLanesProblem(facts.pack)
  return problem === undefined ? facts : { kind: "blocked", reason: "config", actor: "person", detail: problem }
}

// The render gate's answer on the executor path (plans/0319 Stage A2): a
// composed prompt the active pack's asserts refuse — a grant's own, or one
// a derivation renders ahead of it and discards (the follow-up route's
// execute step, the floor the synthesize assembly renders at the snapshot
// read) — is a composition the project's policy does not hold together.
// The person's problem, not a retry: the `blocked` `config` step carries
// the violation and its remedy, where a thrown PromptGuaranteeError would
// reach the worker as a 500 nobody can act on. The gate itself stays the
// render exit's (src/prompt.ts) — a throw there is the synthesize
// settlement's holder remedy, and here the person's answer. A
// TemplateError — a tag the engine cannot read, in the project's own text
// (src/template.ts) — is answered the same way; so is the loader's refusal
// of the current phase's plan (PlanLoadError — the plan-load answer below,
// plans/0345); any other throw still flies (P12: a fault of the tool is not
// a configuration).
async function composed<T>(dir: string, derive: () => T | Promise<T>): Promise<T | Blocked | Wait> {
  try {
    return await derive()
  } catch (error) {
    if (error instanceof PromptGuaranteeError) {
      return {
        kind: "blocked", reason: "config", actor: "person",
        detail: `${error.message} — the prompt is assembled from the pack's, the selected mode's and the phase type's text and the unit's own documents: a "must" literal is text the composition lacks, a "must-not" literal text it carries (a task body, a done list or a handoff can carry it). Restore or move the text the assert anchors on, or correct the assert.`,
      }
    }
    if (error instanceof TemplateError) {
      return {
        kind: "blocked", reason: "config", actor: "person",
        detail: `${error.message} — the fault is in text the project declares: an intent pack body, a mode file, a project phase type's duties or a prompt overlay. Correct the tag or the partial name the message names.`,
      }
    }
    if (error instanceof PlanLoadError) return planLoadAnswer(dir, error)
    throw error
  }
}

// The plan-load answer (plans/0345 D1; the field's measurement, 2026-12-04).
// Every wire act reads the snapshot at its head, and the snapshot's loadPlan
// threw for a listed row whose docs/T-NNN/ held neither state document — a
// formulate share's own write window, the holder listing its task rows
// before their documents. The plain Error flew to the worker as a 500
// nobody could act on (no run id, no message); the hub read the 500s as
// coordinator corruption, its renewal loop died with the writer child, and
// the operator reloaded the coordinator over a state a completed write
// cleared by itself. The refusal is an answer instead, addressed by what
// git reads of it (P6: derived from the working tree at the answer, nothing
// persisted): in flight — the workflow's `wait`, clearing when the writer
// finishes (P20: in-flight work is waited out, never killed); committed —
// the person's `blocked`, because HEAD itself holds the invalid state and
// no reload clears it (the field's persistent flavor: a person-class commit
// landing a row before its document). The loader's message rides verbatim
// (one wording of the refusal); the clause beside it names the class — the
// measured one is a listed row's state documents, the loader's other
// refusals (an index line, the orphan formulation unit, a unit field) are
// the plan's.
async function planLoadAnswer(dir: string, error: PlanLoadError): Promise<Blocked | Wait> {
  const message = error.message
  if (!(await planLoadInFlight(dir, error.refusal))) {
    return {
      kind: "blocked", reason: "unreadable", actor: "person",
      detail: error.refusal.state
        ? `${message} — the index as committed is the person's edit: restore the row's document or remove the row, commit, and re-run`
        : `${message} — the plan as committed is the person's edit: correct what the message names, commit, and re-run`,
    }
  }
  return {
    kind: "wait", reason: "in-flight", actor: "workflow",
    detail: error.refusal.state
      ? `the phase's task index is being written (${message}): a formulation share lists its task rows before their documents — the answer clears when the holder finishes; nothing to reload`
      : `the phase's plan is being edited (${message}) — the answer clears when the writer finishes; nothing to reload`,
  }
}

// Whether a refusal's invalid state is uncommitted (plans/0345 D1): the
// paths the refusal read — the index file and the task directories it
// names — against HEAD through the git seam. Any uncommitted change among
// them (a modified or untracked index, a row's document written or deleted
// but not committed) reads in flight; all clean reads committed — the
// invalid state is HEAD's own. An unreadable status reads committed too,
// the conservative direction (P12): the person's remedy is never lost to a
// reading git could not make.
async function planLoadInFlight(dir: string, refusal: PlanRefusal): Promise<boolean> {
  const entries = await statusEntriesRead(dir, dir)
  if (!entries) return false
  const scopes = [refusal.index, ...refusal.rows.map(taskDir)]
  return entries.some(({ rel }) => withinScopes(rel, scopes))
}

// The snapshot read, composed like the two derivations that read it: it
// renders too — the synthesize assembly derives the floor todo at every
// read that finds a formulation unit standing (readSynthesisAssembly →
// readFormulationBaseInput), a composition the pack's asserts may refuse.
// The answer lands wherever a wire act reads the snapshot — the menu, a
// claim, a heartbeat — and the coordinator's lease arm lets a live lease
// stand over it (P20).
// Synthesis uses its todo as the reply channel. Re-reading the brief uses
// the original floor at the lease base while that channel contains a reply.
type FloorInput = { unit: string; text: string }

async function readExecutorSnapshot(dir: string, continuationUnit?: string, checkout = dir, floor?: FloorInput): Promise<ExecutorSnapshot | Blocked | Wait> {
  return composed(dir, () => snapshotStep(dir, continuationUnit, checkout, floor))
}

async function snapshotStep(dir: string, continuationUnit?: string, checkout = dir, floor?: FloorInput): Promise<ExecutorSnapshot | Blocked> {
  if (!(await Bun.file(join(dir, CONFIG_FILE)).exists())) {
    return { kind: "blocked", reason: "config", actor: "person", detail: `Initialize the project to create ${CONFIG_FILE}.` }
  }
  let config: ProjectConfig
  try {
    config = await loadProjectConfig(dir)
  } catch (error) {
    return { kind: "blocked", reason: "config", actor: "person", detail: String(error) }
  }

  const tree = await readExecutorTree(dir)
  const state: ExecutorSnapshot = { config, tree, activeProgress: false, continuationUnit }
  if (tree === "unreadable") return state

  const round = await readPhases(dir)
  // plans/0346 D5: the line the next advance reads, judged before the
  // round-less early return — an unestablished project's is read too.
  state.roadmapProblem = await readRoadmapLineProblem(dir, config, round)
  if (!round) return state
  const phase = currentPhase(round)
  if (continuationUnit) {
    const handoff = await Bun.file(join(checkout, taskDocPaths(continuationUnit).handoff)).text().catch(() => "")
    state.continuationHandoff = handoffStatus(handoff) === "continue"
  }
  const progress = await peekProgress(dir)
  state.activeProgress = progress?.active === true
  if (progress?.active && progress.phase?.kind === "step" && progress.phase.step === "phase-handover") {
    state.legacyHandover = progress.phase.unit
  }
  state.round = { complete: round.done.size === round.phases.length, open: round.open }
  if (phase) {
    const plan = await loadPlan(dir, phase, floor)
    const gates = phaseGates(phase)
    const [indexPresent, surveyPresent, gateProblems] = await Promise.all([
      Bun.file(join(dir, taskIndexPath(phase))).exists(),
      Bun.file(join(dir, phaseSurveyDoc(phase))).exists(),
      plan.tasks.every((task) => task.status === "done") ? phaseGateProblems(dir, phase, gates) : [],
    ])
    // 0277: the boundary derivation's inputs read once beside the standing
    // ones — the phase after the current (readPhases' own order) and the
    // handover document's validity (validHandover, the push skip predicate's
    // own function).
    const phases = round.phases
    const following = phases[phases.findIndex((unit) => unit.id === phase.id) + 1]
    const handoverValid = validHandover(await Bun.file(join(dir, phaseHandoverDoc(phase))).text().catch(() => ""))
    const facts = policyFacts(dir, config)
    if ("kind" in facts) return facts
    // The round's mode (plans/0321 A2): the index's record, else the standing
    // mode — resolved once here, the one read every grant of the snapshot
    // renders under (the whole-task, fix and wrap-up prompts) and a
    // pre-derived input of the synthesize assembly below, so one snapshot
    // never resolves it twice. A record naming a mode the registry does not
    // hold is the person's problem: it rides the snapshot as `modeProblem`
    // and each step that renders under the mode answers it like the policy
    // read's — the `blocked` `config` step carries the remedy — while the
    // steps that render no mode text proceed (P8: the render is what is
    // blocked, nothing wider). No mode, no synthesize assembly: its floor
    // renders under the mode too.
    const mode = resolveRoundMode(dir, round.mode, config.mode, round.index)
    state.round.current = {
      phase, plan, indexPresent, surveyPresent, gateProblems,
      facts,
      ...(mode.ok ? { mode: mode.spec } : { modeProblem: mode.problem }),
      ...(following ? { following } : {}),
      handoverValid,
    }
    // 0281: the synthesize grant's derivation inputs, read once when the
    // gate family holds (the assembly's own checks decline fast otherwise —
    // undefined leaves the formulate floor byte-identical, P10).
    if (mode.ok) state.synthesis = await readSynthesisAssembly(dir, { phase, plan, config, facts, mode: mode.spec, floor })
  }
  return state
}

export async function readExecutorAdmissionBlock(dir: string) {
  const state = await readExecutorSnapshot(dir)
  return "kind" in state ? state : admissionBlock(state)
}

// —— the grant's record (plans/0319 Stage C2, plans/0352) ——
//
// A grant's composition is its prompt, and the record of it — the per-layer
// identities of the content the prompt was rendered under — is derived
// here, once, at the derivation a claim is granted from, through the one
// identity home (no call site resolves a layer for itself: `frameTextsOf`,
// `registryTexts` and `readRoundTexts` do the work). It rides the grant into
// the ledger entry at the claim; every commit the coordinator makes over the
// grant (the share, the park, the close-out, the lane landing, the
// synthesize construction) carries it as `Auto-Policy-<Layer>` trailer lines
// recomputed from the persisted entry — never re-derived at a settlement:
// the tree may move under a live lease, and the commit names the composition
// the holder was actually briefed under. The frame is the library texts the
// prompt's own render read — the engine events, collected where the render
// happens (`collectRenders` brackets the synchronous call alone); for the
// follow-up kinds that is the wrap-up's or the fix render alone, the execute
// step they render ahead of their own being the flag's refusal carrier,
// discarded; for a parked unit's execute grant the park-release note's
// render joins it (the note is part of the prompt the holder receives); for
// the synthesize grant the assembly's renders ahead of the template join it
// (the duty paragraph's, the capped digest's index form — collected where
// they happen, as the floor's own does).
//
// What each kind binds beside the frame, measured on the committed tree
// (plans/0352's table): every kind renders under the pack and under the
// phase type's entry; the whole-task, wrap-up and fix renders read the
// round's mode (their context carries the mode's init and exec sections —
// the synthesize and the phase-handover renders carry no mode text); the
// task kinds hand the prompt the unit's document (the body its task block
// is); the synthesize brief binds the round's source documents and carries
// neither the unit's document nor the mode; the distill brief binds neither
// (its unit is the phase, phase-shaped — no task document exists). The
// table is pinned against the prompts themselves by test/policy-trailer.
// test.ts: the record names a layer exactly when the prompt carries its
// text.
const GRANT_BINDS: Record<GrantKind, { mode?: true; unit?: true; round?: true }> = {
  execute: { mode: true, unit: true },
  verify: { mode: true, unit: true },
  fix: { mode: true, unit: true },
  formulate: { mode: true, unit: true },
  audit: { mode: true, unit: true },
  synthesize: { round: true },
  distill: {},
}

// The record of one grant step's composition. The registry layers resolve
// under the names the snapshot already resolved through (the facts' pack
// name, the round mode's name, the current phase's entry — the same
// resolution the renders read), read back through the loaders' own order
// from `dir`, the tree the snapshot read: a worktree grant's prompt is
// rendered from the target directory, never from the lane's checkout. The
// unit is the body the plan loaded, as the render handed it — never a second
// read of the document. The round layer is the synthesize brief's sources,
// named as the brief names them (the ids the floor's round stamp takes —
// plans/0351): a file-backed document read back by path, the digest block
// the derived text the assembly holds; absent whole when one cannot be read
// back (the home's rule). Undefined when nothing resolved.
function grantPolicy(dir: string, state: ExecutorSnapshot, step: GrantStep, events: readonly RenderEvent[]): PolicyRecord | undefined {
  const current = state.round?.current
  if (current === undefined) return undefined
  const binds = GRANT_BINDS[step.kind]
  const unit = binds.unit === true ? current.plan.tasks.find(({ id }) => id === step.unit)?.body : undefined
  const round: RoundSource[] = binds.round === true && state.synthesis !== undefined
    ? state.synthesis.sources.map(({ name, text }) => (name === PRIOR_ROUND_SOURCE ? { id: name, text } : { id: name, path: name }))
    : []
  return policyRecord({
    frame: [...(step.kind === "synthesize" ? state.synthesis?.frame ?? [] : []), ...frameTextsOf(events)],
    ...registryTexts({ dir, pack: current.facts.pack.name, mode: binds.mode === true ? current.mode?.name : undefined, entry: current.phase.entry }),
    ...(unit !== undefined ? { unit } : {}),
    ...(round.length ? { round: readRoundTexts(dir, round) } : {}),
  })
}

// A grant step with its record attached — the step itself when no layer
// resolved (an absent record, never a record of nothing).
function withGrantPolicy<T extends GrantStep>(dir: string, state: ExecutorSnapshot, step: T, events: readonly RenderEvent[]): T {
  const policy = grantPolicy(dir, state, step, events)
  return policy === undefined ? step : { ...step, policy }
}

export async function readExecutorPreview(dir: string, continuationUnit?: string, route?: ExecutorSnapshot["route"], checkout?: string): Promise<ExecutorPreview> {
  const state = await readExecutorSnapshot(dir, continuationUnit, checkout)
  if ("kind" in state) return state
  return renderExecutorPreview(dir, state, route)
}

function renderExecutorPreview(dir: string, state: ExecutorSnapshot, route: ExecutorSnapshot["route"]) {
  state.route = route
  return composed(dir, async () => {
    // The pure derivation brackets whole (plans/0352): it is synchronous and
    // a grant step's renders are its prompt's alone — the snapshot's own
    // renders (the synthesize assembly's floor) happened before it.
    const { out: step, events } = collectRenders(() => deriveExecutorPreview(state))
    const current = state.round?.current
    if (step.kind !== "execute" && step.kind !== "formulate" && step.kind !== "synthesize" && step.kind !== "distill" && step.kind !== "audit") return step
    if (current === undefined) return step
    if (step.kind === "execute") {
      const task = current.plan.tasks.find(({ id }) => id === step.unit)
      if (task?.parked !== undefined) {
        step.prompt += await parkReleaseNote(current.facts, dir, current.plan, task, taskDocPaths(task.id), events)
      }
    }
    return withGrantPolicy(dir, state, step, events)
  })
}

// Compare the same kind and unit while the lease owns the worktree. Dirt
// and a completed handover are expected outputs of the holder's work.
export async function readLiveGrantPolicy(
  dir: string,
  grant: GrantStep,
  opts: { continuation?: boolean; scoped?: boolean; worktree?: boolean; checkout: string; floor?: FloorInput },
): Promise<PolicyRecord | undefined> {
  const state = await readExecutorSnapshot(dir, opts.continuation ? grant.unit : undefined, opts.checkout, opts.floor)
  if ("kind" in state || state.tree === "unreadable") return undefined
  state.tree = "clean"
  if (grant.kind === "distill" && state.round?.current) state.round.current.handoverValid = false
  if (grant.kind === "verify" || grant.kind === "fix") {
    const step = await composed(dir, () => followUpStep(state, grant, !!opts.scoped, !!opts.worktree))
    return "events" in step ? grantPolicy(dir, state, step.step, step.events) : undefined
  }
  const step = await renderExecutorPreview(dir, state, { task: grant.unit, scoped: opts.scoped })
  return step.kind === grant.kind && step.unit === grant.unit ? step.policy : undefined
}

// The park read — the menu's parked waits, the scope candidates', the claim
// route's, and the settlement's park-directive check. A plan that refuses
// to load declines to undefined (plans/0345 D1): the same act's admission
// read carries the answer before every menu-side caller (the admission's
// step, the menu's held row), so the read never fails the act a second
// time; the settlement's caller keeps its standing refusal over the
// missing plan (plans/0345 Residuals). Any other throw still flies.
export async function readExecutorParkPlan(dir: string) {
  const round = await readPhases(dir)
  const phase = round && currentPhase(round)
  return phase ? loadPlan(dir, phase).catch(declinePlanLoad) : undefined
}

// The PlanPhase of a qualified phase id plus its task-index path (0276):
// the two strings carry the phase's whole identity, and the runner's own
// reconstruction (plan.phase split beside dirname(plan.index)) lives here —
// the one home the coordinator's formulation gate and the formulate
// settlement's collect both read.
export function planPhaseOf(phase: string, index: string): { round: string; id: string; dir: string } {
  const [round, id] = phase.split(".")
  return { round: round!, id: id!, dir: dirname(index) }
}

// —— the synthesize grant's derivation and settlement composition (0281) ——
//
// The formulation construction's re-voicing session (0097's constructor
// one-shot) converged onto the protocol: a `synthesize` grant carries the
// IDENTICAL formulate-synthesize prompt over the same evidential sources
// the push compose renders (one assembly, one render — formulate-synthesis
// owns both halves), the holder writes its reply at the formulation unit's
// todo path (the one write surface the fence admits — the reply channel),
// and the settlement validates the reply through the same mechanical
// checks the push loop ran (checkSynthesisReply: the strict delimiters,
// the ledger grammar, the seeded sequence, the quote anchoring), composes
// the synthesized todo through renderFormulationTodo's synthesis shape
// (the guarantee gate's throw a blocked problem — the push's retry cause
// is the holder's remedy here), and lands through the standing
// constructFormulation path under the `phase-synthesize` stage word. The
// fidelity classifier one-shot is not rebuilt (P21, 0279's ruling).

export type SynthesisAssembly = {
  phase: PhaseUnit
  unit: string
  facts: PromptFacts
  entry: PhaseTypeEntry
  // The Acceptance text (formulationAcceptance) and the prompt's charters
  // body (verifyPlanCharterText) — two renderings of the resolved charter.
  charter: string
  chartersText: string
  duties: string
  sources: LedgerSource[]
  missing: string[]
  seeded: LedgerRow[]
  // The standing floor todo's own committed records (plans/0205 D2/D3),
  // carried through the landing unchanged: the floor-assembly digest the
  // digest-keep compares and the prefix ids the todo was constructed
  // beside. Never recomputed here — the floor assembly itself has not
  // moved; only its Scope is being re-voiced.
  floorFields: { digest?: string; prefix?: string[] }
  // The record of the content that produced the composition (plans/0351):
  // the settlement's own derivation, beside the floor's records above — the
  // synthesized todo is a new document, rendered at the settlement under the
  // layers the settlement reads, so its stamps are those (the digest stays
  // the floor's: the idempotence key names the floor this todo stands on).
  policy: PolicyRecord | undefined
  // The frame texts of the assembly's renders that reach the synthesize
  // prompt ahead of its template (plans/0352), in render order: the capped
  // prior-round digest's index form, then the duty paragraph's (the pack's
  // duty text or the core partial it falls back to) — collected where each
  // render happens, the grant's record joins them to the template render's
  // own. The floor's render is not among them: the brief keeps only its
  // input.
  frame?: readonly BoundText[]
  baseInput: Omit<Parameters<typeof renderFormulationTodo>[1], "synthesis">
}

// One derivation, two call sites (the snapshot's read for the grant's
// brief, the settlement's re-read for the composition — P6: derived from
// disk, never persisted). The pre-derived inputs let the snapshot pass
// what it already read; the settlement passes nothing and the function
// re-reads. Returns undefined whenever the synthesize grant does not
// derive — the byte-identical formulate floor (P10). `mode` (plans/0321 A2)
// is the snapshot's resolved round mode: passed, the assembly renders its
// floor under the same resolution the snapshot's grants do; absent, the
// base input resolves the round's record itself.
export async function readSynthesisAssembly(
  dir: string,
  pre: { phase?: PhaseUnit; plan?: Plan; config?: ProjectConfig; facts?: PromptFacts; mode?: ModeSpec; floor?: FloorInput } = {},
): Promise<SynthesisAssembly | undefined> {
  // The switch (the push compose's own gate): off forces the floor.
  if (!autoSwitches().synthesis) return undefined
  const phase = pre.phase ?? currentPhase(await phaseState(dir))
  if (phase === undefined) return undefined
  const plan = pre.plan ?? await loadPlan(dir, phase).catch(() => undefined)
  if (plan === undefined) return undefined
  const awaiting = awaitingFormulation(plan.tasks, phase)
  if (awaiting === undefined) return undefined
  let config: ProjectConfig
  try {
    config = pre.config ?? await loadProjectConfig(dir)
  } catch {
    return undefined
  }
  const facts = pre.facts ?? promptFacts({ dir, intent: config.intent })
  const entry = phase.entry
  const chartersText = promptSlots.charters.bind(facts.pack, entry)
  if (chartersText === undefined) return undefined
  // The floor gate: the standing todo carries no obligations ledger — a
  // synthesized todo's Scope carries one, so a completed synthesis (or a
  // person's hand-written ledger) derives the formulate step instead. (The
  // settlement restores the booked floor before composing — the working
  // todo during a report is the reply channel, never the document.)
  const todoText = pre.floor?.unit === awaiting.id ? pre.floor.text : await Bun.file(join(dir, taskStatePaths(awaiting.id).pending)).text().catch(() => undefined)
  if (todoText === undefined) return undefined
  if (ledgerOf(todoText) !== undefined) return undefined
    // The sources: the evidential assembly's source read
    // (readFormulationSources — the push compose's gathering that booked the
    // stats beside it retired with plans/0314).
  const state = await phaseState(dir)
  const parts = await readFormulationSources(dir, phase, state)
  const brief = (await projectBriefText(dir)) || undefined
  const input = (await readPlanInput(dir, phase))?.trim() || undefined
  const block = await priorRoundBlock(dir, state, DEFAULT_CONTEXT_LIMIT, phaseTag(entry), facts.pack, facts.library)
  const assembled = synthesisSources({
    ...(brief ? { brief } : {}),
    roundPath: roundBriefPath(state.round),
    ...(parts.round ? { round: parts.round } : {}),
    ...(parts.analysis !== undefined ? { analysis: parts.analysis } : {}),
    humanGated: entry.gates.includes("human"),
    ...(input ? { planInput: { path: planInputPath(phase), text: input } } : {}),
    handoverDocs: parts.handoverDocs,
    missingHandovers: parts.missingHandovers,
    ...(block.prevRound ? { prevRound: block.prevRound } : block.prevRoundExpected ? { prevRoundExpected: true } : {}),
  })
  // The fixed-prefix and numbering derivation (compose's own arms over the
  // same disk state): a pending formulation renders the review prefix from
  // the index's other rows; a blocked one reads the landed todo's own
  // `Prefix:` field back.
  const fields = parseUnitDoc(todoText).fields
  const review = awaiting.status === "pending"
  const prefixIds = review
    ? plan.tasks.filter((task) => task.id !== awaiting.id).map((task) => task.id)
    : (fields.prefix ?? "").split(/[\s,]+/).filter(Boolean)
  const existingTasks = prefixIds.length
    ? existingTaskList(plan.tasks
        .filter((task) => prefixIds.includes(task.id))
        .map((task) => ({ id: task.id, title: task.title, status: task.status })))
    : undefined
  const numberStart = review
    ? await taskNumberFloor(dir)
    : prefixIds.length
      ? Math.max(taskNumber(awaiting.id) ?? 0, ...prefixIds.map((id) => taskNumber(id) ?? 0)) + 1
      : (await formulationNumber(dir, phase)) + 1
  const charter = formulationAcceptance(facts, entry)
  const base = await readFormulationBaseInput(dir, { phase, plan, config, facts, standing: awaiting, standingDoc: todoText, ...(pre.mode !== undefined ? { mode: pre.mode } : {}) })
  // The duty paragraph's render, collected where it happens (plans/0352):
  // the paragraph reaches the synthesize prompt, so the library text it
  // read (a pack's duty section's partial, or the core's fallback) belongs
  // to the grant's frame — beside the capped digest's index form the block
  // above already collected. The list joins them in the assembly's RENDER
  // order, the block before the duty paragraph: 0351's read order and the
  // floor's own composition order in readFormulationBaseInput. It is not
  // the order the brief displays them in — the template shows the duties
  // before the sources, the digest block the last source — the frame names
  // what the composition read, in the order it rendered it.
  const duties = collectRenders(() => planDutyText(facts, entry))
  const frame = [...(block.frame ?? []), ...frameTextsOf(duties.events)]
  return {
    phase,
    unit: awaiting.id,
    facts,
    entry,
    charter,
    chartersText,
    duties: duties.out,
    sources: assembled.sources,
    missing: assembled.missing,
    seeded: seededLedgerRows(entry),
    floorFields: {
      ...(fields["floor-digest"] !== undefined ? { digest: fields["floor-digest"] } : {}),
      ...(prefixIds.length ? { prefix: prefixIds } : {}),
    },
    policy: base.policy,
    ...(frame.length ? { frame } : {}),
    baseInput: base.input,
  }
}

// The floor composition's shared derivation (0282's split of the 0281
// assembly): the renderFormulationTodo base input plus the standing prefix
// and digest records, derived from disk alone — one derivation the synthesize
// assembly, the deterministic transfer's floor construction and the
// settlement's composition all read (P5/P6; loop-plan's compose built the
// same input inline for the push pipeline until plans/0314 retired it).
export type FormulationBase = {
  input: Omit<Parameters<typeof renderFormulationTodo>[1], "synthesis">
  prefixIds: string[]
  digest: string
  // The floor render itself (undefined only when the render facts cannot
  // load — the caller's own refusal) and the facts it rendered under.
  todo: { goal: string; scope: string; acceptance: string } | undefined
  facts: PromptFacts | undefined
  // The record of the content that produced the floor (plans/0319 Stage C1,
  // plans/0351) — one derivation beside the render it describes, the home
  // src/policy-identity.ts. Undefined when nothing resolved (no floor).
  policy: PolicyRecord | undefined
}

// A render outside the snapshot that cannot name the round's mode (plans/
// 0321 A2): the record names a mode the project cannot load, and a floor
// composed without its mode — or under another — would be the silent drop
// P12 refuses. Thrown by the base input, caught by each caller into its own
// answer (the construction's failed question, the settlement's person-owned
// refusal); a caller that forgets fails loud, never mode-less.
export class RoundModeProblem extends Error {}

// The round's mode for a render the snapshot did not resolve (plans/0321 A2):
// the same one resolution, over the index the base input already read.
// `state` is the lenient phaseState — an index that does not read carries no
// record, and the caller's own strict read names that problem — so a valid
// index yields its record and the floor yields the standing mode, exactly as
// every render did before the record existed.
function formulationMode(dir: string, state: PhaseState, config: ProjectConfig): ModeSpec {
  const mode = resolveRoundMode(dir, state.mode, config.mode, state.index)
  if (mode.ok) return mode.spec
  throw new RoundModeProblem(mode.problem)
}

export async function readFormulationBaseInput(
  dir: string,
  pre: { phase: PhaseUnit; plan?: Plan; config?: ProjectConfig; facts?: PromptFacts; standing?: Plan["tasks"][number]; standingDoc?: string; mode?: ModeSpec },
): Promise<FormulationBase> {
  const phase = pre.phase
  const plan = pre.plan ?? await loadPlan(dir, phase).catch(() => undefined)
  const config = pre.config ?? await loadProjectConfig(dir).catch(() => undefined)
  const facts = pre.facts ?? (config === undefined ? undefined : promptFacts({ dir, intent: config.intent }))
  const entry = phase.entry
  const state = await phaseState(dir)
  const parts = await readFormulationSources(dir, phase, state)
  const brief = (await projectBriefText(dir)) || undefined
  const input = (await readPlanInput(dir, phase))?.trim() || undefined
  const block = await priorRoundBlock(dir, state, DEFAULT_CONTEXT_LIMIT, phaseTag(entry), facts?.pack, facts?.library)
  // The round layer's texts (plans/0351): exactly the source documents this
  // floor binds, named as the synthesize brief names its sources, in the
  // order the document binds them (the brief, the round brief, the approved
  // analysis, the planning input, the earlier phases' handovers in index
  // order, the prior-round digest block). The fixed prefix's rows and the
  // measured delta are no source document — the rows are other units', the
  // delta measurement the floor drops. Read here, beside the reads that fed
  // the render; undefined when the floor binds none or cannot render, and
  // when a bound document cannot be read back — the tree changed under the
  // operation (this derivation runs at every wire act): the round layer is
  // absent and the other stamps land, the home's one rule for every layer,
  // never a failed act (P12, P20).
  const roundSources: RoundSource[] = [
    ...(brief ? [{ id: BRIEF_FILE, path: BRIEF_FILE }] : []),
    ...(parts.round ? [{ id: roundBriefPath(state.round), path: roundBriefPath(state.round) }] : []),
    ...(parts.analysis !== undefined ? [{ id: ANALYSIS_DOC, path: ANALYSIS_DOC }] : []),
    ...(input ? [{ id: planInputPath(phase), path: planInputPath(phase) }] : []),
    ...parts.handoverDocs.map(({ path }) => ({ id: path, path })),
    ...(block.prevRound ? [{ id: PRIOR_ROUND_SOURCE, text: block.prevRound }] : []),
  ]
  const round = facts === undefined || !roundSources.length ? undefined : readRoundTexts(dir, roundSources)
  const standing = pre.standing ?? (plan === undefined ? undefined : awaitingFormulation(plan.tasks, phase))
  const todoText = pre.standingDoc ?? (standing === undefined ? undefined : await Bun.file(join(dir, taskStatePaths(standing.id).pending)).text().catch(() => undefined))
  const fields = todoText === undefined ? {} : parseUnitDoc(todoText).fields
  const review = standing?.status === "pending"
  const prefixIds = review
    ? (plan?.tasks.filter((task) => task.id !== standing?.id).map((task) => task.id) ?? [])
    : (fields.prefix ?? "").split(/[\s,]+/).filter(Boolean)
  const existingTasks = prefixIds.length && plan !== undefined
    ? existingTaskList(plan.tasks
        .filter((task) => prefixIds.includes(task.id))
        .map((task) => ({ id: task.id, title: task.title, status: task.status })))
    : undefined
  const numberStart = review
    ? await taskNumberFloor(dir)
    : prefixIds.length
      ? Math.max(taskNumber(standing?.id ?? "") ?? 0, ...prefixIds.map((id) => taskNumber(id) ?? 0)) + 1
      : (await formulationNumber(dir, phase)) + 1
  const delta = await roundDeltaBlock(dir, state.round)
  const charter = facts === undefined ? "" : formulationAcceptance(facts, entry)
  // The round's mode (plans/0321 A2): the snapshot's resolution when it
  // passed one, else the index's record, else the standing mode.
  const mode = config === undefined ? undefined : pre.mode ?? formulationMode(dir, state, config)
  const input1 = {
    phase: entry,
    phaseId: plan?.phase ?? "",
    taskIndex: plan?.index ?? taskIndexPath(phase),
    numberStart,
    ...(existingTasks ? { existingTasks } : {}),
    ...(brief ? { brief } : {}),
    ...(parts.round ? { round: parts.round } : {}),
    ...(parts.analysis !== undefined ? { analysis: parts.analysis } : {}),
    ...(input ? { input, inputPath: planInputPath(phase) } : {}),
    handovers: parts.handovers,
    ...(block.prevRound ? { prevRound: block.prevRound } : {}),
    ...(config === undefined ? {} : { mode }),
    trimmedPhases: !state.phases.some((unit) => (unit.type === "analysis" || unit.type === "design") && !state.closed.has(unit.id)),
    ...(delta ? { delta } : {}),
    charter,
  }
  // The floor render, collected (plans/0351): the frame layer's texts are
  // the library texts THIS render read, and the engine alone knows which —
  // the bracket wraps the synchronous render alone, its bytes the walk's own.
  const floor = facts === undefined ? undefined : collectRenders(() => renderFormulationTodo(facts, { ...input1, delta: undefined }))
  // The record of the content that produced the todo (plans/0319 Stage C1,
  // plans/0351): every layer resolved through the identity home — the frame
  // over the texts the render and the capped index form read, the three
  // registry layers under the names this derivation already resolved, the
  // round over the documents bound above; a layer that resolved nothing is
  // absent from it. The stamps are no input to the digest below.
  const policy = facts === undefined || floor === undefined
    ? undefined
    : policyRecord({
        frame: [...(block.frame ?? []), ...frameTextsOf(floor.events)],
        ...registryTexts({ dir, pack: facts.pack.name, mode: mode?.name, entry }),
        ...(round !== undefined ? { round } : {}),
      })
  return {
    input: input1,
    prefixIds,
    digest: floor === undefined ? "" : floorDigest(previewFormulationDocument(floor.out, plan?.phase ?? "", prefixIds.length ? prefixIds : undefined)),
    todo: floor?.out,
    facts,
    policy,
  }
}

// Read the current phase's open formulation floor with the same inputs
// its writer uses. Completed floors remain historical evidence.
export async function formulationPolicyFindings(dir: string, phase: PhaseUnit): Promise<{ path: string; problem: string }[]> {
  const plan = await loadPlan(dir, phase).catch(declinePlanLoad)
  if (plan === undefined) return []
  const standing = plan.tasks.find((task) => task.status !== "done" && isFormulation(task, phase))
  if (standing === undefined) return []
  const path = taskStatePaths(standing.id).pending
  const text = await Bun.file(join(dir, path)).text().catch(() => undefined)
  if (text === undefined) return []
  const recorded = policyFieldRecord(parseUnitDoc(text).fields)
  if (recorded === undefined) return []
  let live: PolicyRecord | undefined
  try {
    live = (await readFormulationBaseInput(dir, { phase, plan, standing, standingDoc: text })).policy
  } catch {
    // A diagnostic can fail while the person edits its sources. Surface
    // the unavailable comparison without changing the command's outcome.
  }
  const drift = comparePolicy(recorded, live)
  return drift === undefined ? [] : [{
    path,
    problem: `${policyDriftText(drift)} for the recorded formulation floor. Review the current policy sources before claiming formulation, or restore the intended sources.`,
  }]
}

// The deterministic floor construction (plans/0282, the pull-only transfer's
// apply): compose the phase's formulation todo through the shared derivation
// and land it through the standing construction path — git and document
// writes only, the synthesis enhancement riding the executor protocol as the
// synthesize grant (0281), the charter verifier's session refused (the
// person's review at the stop, the executor's verify share over the
// formulation unit). Returns constructFormulation's own shapes.
export async function constructPhaseFloor(dir: string, phase: PhaseUnit, opts: { resynthesize?: boolean } = {}) {
  let base: FormulationBase
  try {
    base = await readFormulationBaseInput(dir, { phase })
  } catch (error) {
    // The advance surfaces a mode, guarantee or template refusal before writing the floor.
    if (error instanceof RoundModeProblem || error instanceof PromptGuaranteeError || error instanceof TemplateError) return { type: "failed" as const, question: error.message }
    throw error
  }
  if (base.todo === undefined) {
    return { type: "failed" as const, question: "the formulation render facts could not load — inspect the project configuration" }
  }
  return constructFormulation(dir, phase, base.todo, {
    ...(base.digest ? { digest: base.digest, keepMatchingFloor: !opts.resynthesize } : {}),
    ...(base.prefixIds.length ? { prefix: base.prefixIds } : {}),
    ...(base.policy !== undefined ? { policy: base.policy } : {}),
  })
}

// The settlement's composition: one holder reply validated and composed
// into the construction's body — the same mechanical checks the push loop
// ran (checkSynthesisReply) and the same synthesis-shape render (the
// guarantee gate's throw a problem, the holder's remedy). The landing
// itself stays the coordinator's (constructFormulation under the
// phase-synthesize stage word); this function is pure over disk plus the
// reply text, so a settlement replay re-derives it unchanged.
export type SynthesizedConstruction = {
  phase: PhaseUnit
  unit: string
  todo: { goal: string; scope: string; acceptance: string }
  // The floor's two records carried unchanged, the stage word, and the
  // settlement's own policy record (plans/0351 — SynthesisAssembly.policy).
  record: { digest?: string; prefix?: string[]; stage: "phase-synthesize"; policy?: PolicyRecord }
}

// The coordinator routes assembly refusals to the person. A mode load
// failure, guarantee violation or template error prevents the reply from being judged.
export async function composeSynthesizedTodo(
  dir: string,
  replyText: string,
): Promise<{ kind: "ok"; construction: SynthesizedConstruction } | { kind: "problems"; problems: string[] } | { kind: "unavailable"; problem: string }> {
  let assembly: SynthesisAssembly | undefined
  try {
    assembly = await readSynthesisAssembly(dir)
  } catch (error) {
    if (error instanceof RoundModeProblem || error instanceof PromptGuaranteeError || error instanceof TemplateError) return { kind: "unavailable", problem: error.message }
    throw error
  }
  if (assembly === undefined) {
    return { kind: "problems", problems: ["no synthesizable formulation stands for the current phase (the formulation unit, its floor todo, the resolved charter, or the OPENCODE_AUTO_SYNTHESIS switch)"] }
  }
  const checked = checkSynthesisReply(replyText, assembly.seeded, assembly.sources)
  if ("problems" in checked) return { kind: "problems", problems: checked.problems }
  try {
    const todo = renderFormulationTodo(assembly.facts, {
      ...assembly.baseInput,
      synthesis: {
        brief: checked.brief,
        ledger: renderLedger([...assembly.seeded, ...checked.own]),
        ...(assembly.missing.length ? { missing: assembly.missing } : {}),
        protocol: protocolFrameText(assembly.entry),
      },
    })
    return {
      kind: "ok",
      construction: {
        phase: assembly.phase,
        unit: assembly.unit,
        todo,
        record: {
          ...(assembly.floorFields.digest !== undefined ? { digest: assembly.floorFields.digest } : {}),
          ...(assembly.floorFields.prefix !== undefined && assembly.floorFields.prefix.length ? { prefix: assembly.floorFields.prefix } : {}),
          ...(assembly.policy !== undefined ? { policy: assembly.policy } : {}),
          stage: "phase-synthesize",
        },
      },
    }
  } catch (error) {
    if (error instanceof PromptGuaranteeError) return { kind: "problems", problems: [error.message] }
    if (error instanceof TemplateError) return { kind: "unavailable", problem: error.message }
    throw error
  }
}

export type VerificationPreview = PolicyStamp & {
  kind: "verify"
  unit: string
  title: string
  index: string
  baseline: string
  head: string
  prompt: string
}

export type FixPreview = PolicyStamp & {
  kind: "fix"
  unit: string
  title: string
  head: string
  round: number
  touches?: readonly string[]
  // 0276: a fix round over the phase's formulation unit repairs the plan
  // its session wrote — the formulation context (the qualified phase id and
  // its index path) rides the grant so the landing fence's per-kind arm
  // admits the same family the formulate share writes (per-unit context on
  // the grant, 0261's letter). Absent on every other fix grant. 0278: a fix
  // round over the standing close-audit unit carries the audit context —
  // the findings document path — so the fence admits the same document the
  // audit share writes (the repair fixes the document's acceptance, never
  // the invariant).
  phase?: string
  index?: string
  findings?: string
  prompt: string
}

type FollowUp = { kind: "verify"; unit: string; baseline: string; head: string } |
  { kind: "fix"; unit: string; round: number; head: string }

// The follow-up blocks (0276: the formulate step excluded with execute — a
// follow-up derivation never answers with the fresh-claim formulate step,
// its route bypasses the awaiting branch by construction; 0277 adds the
// distill step — a follow-up route always targets a task unit, so the
// phase-addressed boundary step never answers one either; 0278 adds the
// audit step — the followUp flag bypasses the marker-field branch the same
// way, the wrap-up and fix renders owning the route; 0281 adds the
// synthesize step — the awaiting branch is the fresh-claim route's alone).
type FollowUpBlock = Exclude<ExecutorPreview, { kind: "execute" } | { kind: "formulate" } | { kind: "synthesize" } | { kind: "distill" } | { kind: "audit" }>

export function readExecutorFollowUp(
  dir: string,
  share: Extract<FollowUp, { kind: "verify" }>,
  continuation?: false,
  scoped?: boolean,
  checkout?: string,
  worktree?: boolean,
): Promise<VerificationPreview | FollowUpBlock>
export function readExecutorFollowUp(
  dir: string,
  share: Extract<FollowUp, { kind: "fix" }>,
  continuation: boolean,
  scoped?: boolean,
  checkout?: string,
  worktree?: boolean,
): Promise<FixPreview | FollowUpBlock>
export async function readExecutorFollowUp(
  dir: string,
  share: FollowUp,
  continuation = false,
  scoped = false,
  checkout?: string,
  worktree = false,
): Promise<VerificationPreview | FixPreview | FollowUpBlock> {
  const state = await readExecutorSnapshot(dir, continuation ? share.unit : undefined, checkout)
  if ("kind" in state) return state
  return composed(dir, () => {
    const followed = followUpStep(state, share, scoped, worktree)
    // A grant's answer rides with its own render's events (plans/0352): the
    // record is derived here, where the directory is, off the events the
    // pure derivation collected at its render.
    return "events" in followed ? withGrantPolicy(dir, state, followed.step, followed.events) : followed
  })
}

// The follow-up derivation proper: pure over the snapshot and the route it
// sets. A grant's answer rides beside the engine events of its own render
// (plans/0352) — the execute step the follow-up renders ahead of its prompt
// is the flag's refusal carrier and is discarded, so the events of the
// wrap-up's or the fix render alone are the grant's frame, collected where
// that render happens.
function followUpStep(state: ExecutorSnapshot, share: FollowUp, scoped: boolean, worktree: boolean):
  FollowUpBlock | { step: VerificationPreview | FixPreview; events: RenderEvent[] } {
  // The follow-up flag (0276): the landed share's verification or fix round
  // claims the unit through deriveExecutorPreview's ordinary task render —
  // over the phase's formulation unit too, whose standing todo would
  // otherwise answer the follow-up with the formulate step (the awaiting
  // branch is the fresh-claim route's alone).
  state.route = { task: share.unit, scoped, worktree, followUp: true }
  const step = deriveExecutorPreview(state)
  // The follow-up flag above bypasses the awaiting branch, so the formulate
  // step never answers a follow-up; the unreachable arm reads as off-route
  // (the fresh-claim route alone owns the formulate step). The distill step
  // joins it by the route wait (0277): a follow-up targets a task id, which
  // never equals the current phase's — the boundary step is the fresh-claim
  // and continuation routes' alone. The audit step joins by the flag (0278):
  // the marker-field branch is the fresh-claim route's alone, the wrap-up
  // and fix renders owning the follow-up. The synthesize step joins by the
  // flag's own bypass (0281): the awaiting branch is the fresh-claim route's
  // alone.
  if (step.kind === "formulate" || step.kind === "distill" || step.kind === "audit" || step.kind === "synthesize") {
    return { kind: "wait", reason: "not-ready", actor: "workflow", detail: `${share.unit} is outside the current phase route.` }
  }
  if (step.kind !== "execute") return step
  const current = state.round?.current
  const task = current?.plan.tasks.find(({ id }) => id === share.unit)
  if (!current || !task || step.unit !== share.unit) {
    return { kind: "wait", reason: "not-ready", actor: "workflow", detail: `${share.unit} is outside the current phase route.` }
  }
  const views = promptViews(current.plan, task)
  // The follow-up's own render — the grant's prompt — collected alone: the
  // bracket wraps this synchronous call and no other (collectRenders' rule).
  const rendered = collectRenders(() => share.kind === "fix"
    ? {
        ...share,
        title: task.title,
        touches: task.touches,
        ...(task.formulate === current.plan.phase ? { phase: current.plan.phase, index: current.plan.index } : {}),
        // 0278: the audit context rides the fix grant over the standing
        // close-audit unit — the fence's family arm admits the findings
        // document for the repair (the marker field the derivation reads).
        ...(task.closeAudit !== undefined ? { findings: closeAuditFindingsDoc(task.id) } : {}),
        prompt: renderFix(current.facts, views.plan, views.task, taskDocPaths(task.id), {
          mode: current.mode,
          phase: current.phase,
          continuation: state.continuationHandoff,
        }),
      }
    : {
        ...share,
        title: task.title,
        index: current.plan.index,
        prompt: renderWrapup(current.facts, views.plan, views.task, taskDocPaths(task.id), {
          mode: current.mode,
          phase: current.phase,
          commitRange: `${share.baseline}..${share.head}`,
          docLane: docLaneOf(state, task),
          // The per-row framing's input (plans/0097 D8; fed under the executor
          // by plans/0319 Stage A2, as the push wrap-up fed it): a formulation
          // unit whose todo carries an obligations ledger — the synthesized todo
          // a landed synthesis composed — is judged row by row; a floor
          // formulation and every other unit keep the holistic judgment
          // word-for-word (the P10 floor). The proxy-answer list the push
          // wrap-up fed beside it has no producer here — the driver that
          // observed a session's questions spawns none.
          ...(task.formulate !== undefined ? { ledger: ledgerSection(task.body) } : {}),
        }),
      })
  return { step: rendered.out, events: rendered.events }
}
