// The executor share coordinator. The shell supplies the authenticated stable
// token identity and channel. This surface is internal until the routes land.
import { randomUUID } from "node:crypto"
import { readFile, realpath, rename, rm, stat, writeFile } from "node:fs/promises"
import { join, relative } from "node:path"
import { auditDueRows } from "./close-audit"
import { loadProjectConfig } from "./config"
import { docShapeProblems } from "./doccheck"
import { taskDir, taskDoc, taskDocPaths, DEMANDS_DOC } from "./docpaths"
import { readDemandTable, type DemandMalformed, type DemandRow } from "./demands"
import { namesRowId } from "./assurance"
import { constraintPitfallResolves, handoffStatus, parkDirective, parseResult, roleOf, validHandover, HANDOVER_SECTIONS } from "./document/roles"
import { taskArtifactSpecs } from "./document/spec"
import { parseIndex, parseUnitDoc, tickedIndex } from "./document/unit"
import { parkCheck, STEER_CHAIN_BOUND } from "./task-handoff"
import { ACTOR_OF_REASON, composeSynthesizedTodo, readExecutorAdmissionBlock, readExecutorParkPlan, readExecutorPreview, readExecutorFollowUp, readLiveGrantPolicy, planPhaseOf, type Actor, type ExecutorPreview, type FixPreview, type VerificationPreview } from "./executor-steps"
import {
  ensureExecutorWorkspace, executorWorkspacePath, ExecutorWorktreeError, landExecutorWorkspace,
  prepareExecutorLanding, removeExecutorWorkspace, validExecutorLanding, validExecutorWorkspace,
  type ExecutorLanding, type ExecutorWorkspace,
} from "./executor-worktree"
import { awaitingFormulation, constructFormulation } from "./formulate"
import { ledgerOf, coverageProblems } from "./formulate-synthesis"
import { contentAtBase, EMPTY_TREE, git, identityArgs, message, repoRoots, statusEntriesRead, WORKDIR_ROOTS, withinScopes, workdirEntry, driverStage } from "./git"
import { log } from "./log"
import { docEligible, docScope, scopesDisjoint } from "./lane-scope"
import { acquireRunLock, liveRunLock } from "./lock"
import { comparePolicy, policyTrailerLines, type PolicyDriftNotice, type PolicyRecord } from "./policy-identity"
import { currentPhase, parseQualifiedPhase, readPhases, type PhaseState, type PhaseUnit } from "./phases"
import { taskNumber } from "./numbering"
import { declinePlanLoad, loadPlan, markDone, parkedWaiting, plannedTaskProblems, readyTasks, runtimeParked, setParked, takenTaskIds, taskStatePaths, type Task } from "./tasks"

export class ExecutorRequestError extends Error {}

// The executor wire's version literal (plans/0279's version ruling, enacted
// by 0280): `0.1`, PREVIEW — adding and removing routes, kinds, scopes and
// stage words stay open while it carries, and the exit criterion is
// sustained field testing, never a freeze claim. The `1` this replaces was
// recorded as premature (the tombstone note in docs/protocol.md, the
// spec's compatibility record); old clients fail loudly at the handshake.
// One home for the literal both packages stamp: the reply envelope's
// `protocol` field (executor-worker's 200 body) and the response-size
// measures below, which simulate that envelope's shape.
export const EXECUTOR_PROTOCOL = 0.1

export type ExecutorHolder = { token: string; channel: string }
type Holder = ExecutorHolder
type Execute = Extract<ExecutorPreview, { kind: "execute" }>
// 0276 (0256 stage 2's first convergence kind): the formulate step — the
// phase's planning session as claimable work. The claim address is the
// formulation unit's own task-shaped id (the durable record — the index
// row, the todo, the done rename, the tick — is task-shaped, and one
// formulation per phase makes the unit↔phase mapping functional both
// ways); the phase's identity rides the grant as data (`phase`, the
// qualified id; `index`, the phase's task-index path — the fence's
// per-kind arm and the settlement's collect read them, never a second
// lookup). The lease shape is serial: the formulation task declares no
// Touches, so no lane tier admits it (0095 D5's own rule — a phase's only
// ready unit, ahead of everything it plans).
type Formulate = Extract<ExecutorPreview, { kind: "formulate" }>
// 0277 (0256 stage 2's second convergence kind, the transfer advance's
// session work): the distill step — the phase-boundary distillation session
// as claimable work. The claim address is the phase's own qualified id (the
// durable record is phase-shaped here — the state files, the phases.md row
// and tick, the handover document itself; phases are units in the
// document/unit machinery, so no second address space is invented — 0276
// declined the phase id for formulation because THAT record was task-shaped,
// the grounds met by their opposite here); the write surface rides the grant
// as data (`handover`, the document path — the fence's per-kind arm and
// the settlement's collect read it, never a second lookup). The lease shape is
// serial: the boundary declares no Touches, no lane tier admits it.
type Distill = Extract<ExecutorPreview, { kind: "distill" }>
// 0278 (0256 stage 2's third and final convergence kind): the audit step —
// the round's standing close-audit unit's session work (the adjudication
// the close arms constructed the unit for) as claimable work beside its
// push twin. The claim address is the standing unit's own task-shaped id
// (the durable record is task-shaped — the constructor's whole design one
// delta-scoped task unit: the index row, the todo, the done rename, the
// findings document; 0276's grounds apply, the round-id declined — R-NN is
// the round's own name, not a unit address); the write surface and the
// round's identity ride the grant as data (`findings`, the document path,
// `round`, the marker field's own number — the fence's per-kind arm and
// the settlement's collect read them, never a second lookup). The lease
// shape is serial: the audit unit declares no Touches, no lane tier admits
// it, and the terminal phase's every other task is done — the standing
// emptiness the gate.
type Audit = Extract<ExecutorPreview, { kind: "audit" }>
// 0281 (0279's construction-determinized letter): the synthesize step — the
// formulation construction's re-voicing session (0097's constructor
// one-shot) as claimable work. The claim address is the construction
// unit's own task-shaped id (0276's grounds); the phase's identity rides
// the grant as data (`phase`, `index` — the same two fields the formulate
// grant carries). The lease shape is serial on the main tree (the
// formulation unit declares no Touches, the awaiting gate already stands
// the tiers down). The holder's write surface is the unit's todo path —
// the REPLY CHANNEL (the fence admits exactly it); the settlement parses,
// validates through the push pipeline's own checks, composes the
// synthesized todo and lands through constructFormulation under the
// phase-synthesize stage — never a session share commit. A landed
// synthesize receipt is terminal (no verify follows: the push one-shot had
// no wrap-up session), the unit continuing as formulate work over the
// synthesized todo.
type Synthesize = Extract<ExecutorPreview, { kind: "synthesize" }>
type Candidate = Execute | Formulate | Synthesize | Distill | Audit | FixPreview | VerificationPreview
type Grant = (Omit<Execute, "touches"> | Formulate | Synthesize | Distill | Audit | Omit<FixPreview, "touches"> | VerificationPreview) & { id: string; lease: string; attempt: number; workspace: string; deadline: number; budget: number; answerCursor?: string | null }
type BlockedReport = { kind: "blocked"; reason: "isolation" | "commitFailed"; actor: Actor; detail: string }
// The blocked-cause classification (0272, 0262-03's fix): `escalated` marks
// the settlement causes whose remedy would require a write the holder's
// grant kind cannot make — Git ground truth (history, HEAD, the index), the
// never-set (driver state and driver-exclusive documents), the worktree's
// own machinery — the person's bracket, not a replay. The marker is
// coordinator-internal: settle()'s wrapper strips it and renders the
// ladder-named wire answer, so the frozen response vocabulary and shape are
// unchanged (P13; the ladder named inside `detail`, rendering) and the
// replay arm stays byte-identical (P10).
type SettlementBlocked = BlockedReport & { escalated?: true }
type VerifyVerdict = "pass" | "fail"
// The reconciled receipt (0285's fix ruling, plans/0287): the dead-letter
// booking — a lease that died without a report (expired or released, never
// booked) over a unit the durable record already closed. The receipt asserts
// nothing about the share itself: never landed, never verified, its commit —
// whatever the holder left in history — outside settledChain's known table
// (the walk's own classes judge it, 0248 D6 untouched). What it asserts is
// the ledger's claim ENDED: every receipt-keyed derivation (continuation,
// reservation, settlement wait) reads the entry closed through its existing
// home (P5 — the receipt is the one fact). `by` names the trigger's
// provenance: the automatic sweep reading the unit's completion in the
// record (the person's amendment, 0274), or the person's reconcile
// operation naming the unit.
type ReconciledReceipt = { kind: "reconciled"; by: "person-completion" | "person-reconcile" }
// `closed: "person"` (0289): the additive facet a landed receipt carries when
// the person's completion ended the unit's chain over a booked continuation —
// or over a plain landing (0338) — the share's landing stands in history
// (unlike the reconciled receipt, which asserts no share); the facet releases
// the reservation, closes the claim (no verify share over a person-closed
// unit, P3's parenthetical), and is the sweep's one write (P6 — the minimum
// the record's reading requires).
type Receipt = { kind: "landed"; commit: string; verdict?: VerifyVerdict; gapCount?: number; continuation?: true; parked?: string; closeCommit?: string; landingCommit?: string; closed?: "person" } | { kind: "without-landing"; reason: "failed" | "zero-write" } | BlockedReport | ReconciledReceipt
type CloseIntent = { share: string; sourceShare?: string; tree?: string }
// A nested repository's booked share evidence (0258): the root's checkout-
// relative path, its HEAD at booking, and its staged tree — the per-root
// witness a multi-root settlement replays against, beside the top
// repository's own booked tree.
type NestedEvidence = { root: string; base: string; tree: string }
// plans/0350 D1 — `retireReport` is the verify FAIL arm's own driver effect,
// the fix arm's `retireGaps` symmetrical: a `report.md` an earlier verdict
// landed (or a person-class commit adopted) and git tracks at the booked base
// is removed beside the gap list's landing, booked before the mutation —
// one verdict artifact stands after the landing (the spec's verify rule,
// docs/protocol.md). Read by the settlement's
// verify arm and its post-staging proof alone; the fence needs no facet (the
// report is the kind's own artifact path). A vocabulary item of the record
// (P18) — docs/protocol.md names it in the same change.
type EndedBooking = { parent?: string; outcome: "ended"; note?: string; retireGaps?: true; retireReport?: true; intent?: { tree: string; verdict?: VerifyVerdict; gapCount?: number; continuation?: true; park?: { blocker: string; previous?: string }; nested?: NestedEvidence[] }; landing?: ExecutorLanding; close?: CloseIntent; receipt?: Receipt }
type Booking =
  | EndedBooking
  | { outcome: "failed"; note?: string; receipt: Receipt }
type Entry = {
  grant: Grant
  holder: Holder
  base: string
  issued: number
  touches?: readonly string[]
  scope?: readonly string[]
  worktree?: ExecutorWorkspace
  predecessor?: string
  released?: true
  // plans/0349 D2 — the person's hand-back (the reconcile operation naming
  // the unit whose step id stands at the attempt cap): the entry stays in
  // the record, history never rewritten, and stops counting against the
  // cap. The holder's own `released` above is another act entirely — a
  // release while live spends no attempt — and is never overloaded (P13:
  // one field, one meaning). The facet is the hand-back's whole persisted
  // state (P6 — no counter beside the entries it marks); written by the
  // forced arm alone, read by `attempts` alone.
  handedBack?: true
  booking?: Booking
}
type LeaseWait = { kind: "wait"; reason: "lease-held"; actor: Actor; detail: string; deadline: number }
type BudgetBlock = { kind: "blocked"; reason: "attemptsExhausted" | "fixBudget"; actor: Actor; detail: string }
// The settled-holder terminal (0273, 0264-05's fix): the additive step kind
// answering a same-token verify claim over an already booked report — the
// share's own producer (or its same-token successor) reading back its
// settled share. Names the booked evidence (`commit`, the settlement's own
// record) and states the ended claim. Distinct from `done` by ruling (P13's
// single meanings: `done` is the round's completion, this the holder's —
// verification by a different token is still pending work); terminal for
// the client, which reconciles against the commit and ends.
type SettledStep = { kind: "settled"; unit: string; commit: string; detail: string }
type DerivedStep = Exclude<ExecutorPreview, Execute | Formulate | Synthesize | Distill | Audit> | BlockedReport | LeaseWait | BudgetBlock | SettledStep
type Decision = DerivedStep | (Candidate & { scope?: readonly string[]; worktree?: true })
type Claim = (DerivedStep | Grant) & PolicyDriftNotice
type LeaseKey = { step: string; lease: string }
// The pending person items on the read surface (0271, re-keyed by 0282 onto
// the document-derived gates alone): the ask channel is gone — no question
// rows, no answer or release arms — and the gate rows derive from the
// admission block's own reading of the documents (P6: no store, no replay),
// naming the gate and the document the person attends. The person's acts are
// the document writes and the deterministic operations (the clarify op, the
// transfer op), never a wire channel. 0287 adds the held rows: when the
// claimable set is empty, the derivation's own wait/blocked answer rides the
// menu as a row — an empty `claimable` beside a silent cause was 0285's
// honesty gap (P12: uncertainty never swallowed into a clean-looking
// verdict), the step vocabulary's own shapes reused, never a second meaning.
// 0308: every wait/blocked row carries the addressing `actor` beside its
// reason (the liveness ruling — a held row the reading agent cannot act on
// is the silent cause again, named for a role that cannot clear it).
// 0324 D2: the `demand` rows beside the gates — the project's demands on a
// home it does not own, read from the demand table at every menu (both arms
// alike). The gates' own shape (`kind`, `document`) around the table's own
// cells, never a projection (one grammar, P5); a row that failed its grammar
// rides as `malformed` with the parser's message, listed rather than hidden
// (P12). They record and surface and hold nothing: no claim is refused for
// them (P8) — what a demand routes is the person's, never the coordinator's.
type MenuPending =
  | { kind: "gate"; gate: "project-start" | "survey-release"; document: string }
  | ({ kind: "demand"; document: string } & (DemandRow | DemandMalformed))
  | { kind: "wait"; reason: "lease-held" | "in-flight" | "not-ready"; actor: Actor; detail: string }
  | { kind: "blocked"; reason: "isolation" | "commitFailed" | "attemptsExhausted" | "fixBudget" | "config" | "unreadable" | "cleanTree" | "mutualPark"; actor: Actor; detail: string }
// plans/0353 (0319 Stage C3): both rows carry the grant's policy record —
// the per-layer identities of the composition a grant's prompt renders under,
// the same object the grant carries (src/executor-steps.ts PolicyStamp) and
// the ledger entry persists. The execution-time composition exists nowhere
// else (0319 "The record carries it"), so the menu passes it through: a
// claimable row the record of the step a claim of that row would grant (the
// decision's own — plans/0352 derived it at every menu and dropped it), a
// lease row the record claimed at its issuance, read from the ledger and
// never re-derived. An own property present exactly when the grant carries
// one; no record, no key (never a null) — an entry the ledger holds from
// before plans/0352 rides the row with the pre-ruling keys alone. The
// separate policyDrift notice describes the live comparison when it differs.
type Menu = {
  claimable: { unit: string; title: string; kinds: [Grant["kind"]]; touches?: readonly string[]; policy?: PolicyRecord }[]
  leases: (LeaseKey & Pick<Grant, "kind" | "deadline" | "attempt"> & { policy?: PolicyRecord } & PolicyDriftNotice)[]
  // 0308: the parked units as additive menu rows — the dependency waits the
  // workflow itself clears (the blocker's completion, ordinary claimable
  // work), named with their blocker so a reading agent sees a non-claimable
  // unit as waiting rather than absent. Workflow-addressed by definition:
  // the person-visible exception (a mutual park stranding the lane) is the
  // blocked held row's own answer, never this list. A reader that ignores
  // it behaves byte-identically (P10).
  waiting: { unit: string; title: string; blocker: string }[]
  // 0261 D2's additive `types` block (enacted by 0269, under the
  // `protocol` wire version — P13): the restriction catalog rides the menu, the single
  // dispatch-time payload (0246 D4 b's "hub-as-scheduler's menu" letter); a
  // client that ignores it behaves byte-identically (P10).
  types: ExecutorTypes
  // 0271's additive `pending` list: the pending person items as dispatch-
  // time data on the same menu (0269's carrier letter — never an envelope
  // sibling, 0270's letter reserving those for handshake identity); derived
  // from the durable records personStep and offerGate already read (P6), a
  // reader that ignores it behaves byte-identically (P10).
  pending: MenuPending[]
}
type ScopedTask = { task: Task; worktree: boolean }
type Checkpoint = "booked" | "committed" | "park-recorded" | "close-index-written" | "closed-files" | "closed-commit" |
  "workspace-booked" | "workspace-created" | "landing-booked" | "lane-landed" | "nested-committed"
// The lease clock (0260, discharging 0246 §C's deferral): the budget is
// configured per project (config key executorLease, P16 — never hardcoded),
// this 60 the absent-key default (0246 D4 c's advisory figure); the window
// and the hard cap stay the lease grammar's fixed relations of whichever
// budget a grant carries (0246 D4 l: budget + grace, the cap twice the
// window). Both clock sites below derive them from the grant's own budget,
// so a lease keeps the clock it was issued under across a mid-lease config
// edit — the next grant carries the new value (P20: clock changes land at
// the issuance boundary, never under a live lease).
const DEFAULT_LEASE_BUDGET_MINUTES = 60
const LEASE_GRACE_MINUTES = 5
function leaseWindowMs(budget: number): number {
  return (budget + LEASE_GRACE_MINUTES) * 60_000
}
const MAX_ATTEMPTS = 3
const MAX_RESPONSE_BYTES = 256 * 1024
const STATE = join(".auto", "executor-progress.json")

function sameHolder(a: Holder, b: Holder): boolean {
  return a.token === b.token && a.channel === b.channel
}

// The share commit's message (plans/0352: every root of a share lands under
// the one message, and it carries the grant's record — the per-layer
// identities of the composition the grant's prompt was rendered under — as
// `Auto-Policy-<Layer>` trailer lines). The lines are rendered from the
// record the claim persisted on the grant, so every recomposition (the
// booking's witnesses, the verification's, the nested roots') reproduces the
// same bytes after a daemon restart, and never from the tree: a composition
// can move under a live lease, and the commit names the one the holder was
// briefed under. A grant without a record — an entry the ledger holds from
// before the ruling (a lease in flight across a daemon upgrade), a
// composition that resolved no layer — renders no line and its message is
// byte-identical to the one before.
function shareMessage(grant: Grant, parked = false): string {
  const policy = policyTrailerLines(grant.policy)
  if (parked) return message(`${grant.unit} park ${grant.title}`, { id: grant.unit }, "park", [], `Executor lease ${grant.lease}`, policy)
  // 0278: the audit share's stage word `close-audit` is the push family's
  // own — the construction commits' and the baselines commit's own word
  // (close-audit.ts's three commit sites), the only close-audit-specific
  // stage the push vocabulary carries (the session's own work lands
  // push-side under the ordinary task execute stage). The family's stamped
  // word is the one reused so the landed share's provenance stays
  // distinguishable from an ordinary execute share's — the FAIL finding's
  // reader reads the audit's commits by their stage.
  return message(grant.id, { id: grant.unit }, executorStageOf(grant.kind), [], `Executor lease ${grant.lease}`, policy)
}

// The share stage word per grant kind (0280's ratchet table): one exported
// home the doc's stage-word enumeration pins against — each kind's word the
// push family's own (0278's close-audit letter states the reuse rule), never
// a protocol-invented word. The park, done and clarify stages are
// shape-specific (shareMessage's park arm, closeVerified's done commit,
// settleGate's clarify commit), enumerated beside the table in the spec.
export const SHARE_STAGE_OF_KIND: Record<Grant["kind"], string> = {
  execute: "exec",
  verify: "wrapup",
  fix: "fix",
  formulate: "phase-formulate",
  // 0281: the synthesize share's landing IS the construction commit — the
  // push construction's own family word with its own stage so a landed
  // synthesis stays distinguishable from a plain floor construction (the
  // new-word ruling: plans/0279's docket names `phase-synthesize`).
  synthesize: "phase-synthesize",
  distill: "phase-handover",
  audit: "close-audit",
}

// The protocol's whole stage-word vocabulary, one derivation (0280's ratchet
// table): the per-kind share words plus the three shape-specific commits —
// `park` (shareMessage's park arm), `done` (closeVerified's close-out) and
// `clarify` (settleGate's release). The literals at those sites move in the
// same conscious change as this derivation; the spec's enumeration
// (docs/protocol.md) pins against it, both directions.
export const SHARE_STAGE_WORDS = [...Object.values(SHARE_STAGE_OF_KIND), "park", "done", "clarify"] as const

function executorStageOf(kind: Grant["kind"]): string {
  return SHARE_STAGE_OF_KIND[kind]
}

// 0246 D4 i's never-list stated as path grammar for the fence's own input
// (0259, completing the widening below): with the role test yielding inside a
// declared scope, the driver-exclusive docs surfaces need their own arms —
// the unit state files todo.md/done.md (task, stream and phase-planning
// shapes), the index family (docs/R-NN/phases.md and the phase's tasks.md)
// and docs/T-NNN/subtasks.md (.opencode/ refused on the first line, .auto/
// by workdirEntry, git metadata never riding a status row). A person-owned
// root file such as the host's opencode.json needs no named arm (plans/0296:
// the tool takes no posture on it) — it sits outside every grant's write
// scopes, refused as out-of-scope like any other person file. Every shape
// here is non-freeform, so the undeclared floor below refuses them
// identically (P10).
const UNIT_STATE_DOC = /^docs\/(?:T-\d+(?:\/S\d+)?|R-\d+\/P\d{2,}-[a-z][a-z0-9-]*)\/(?:todo|done)\.md$/
const INDEX_DOC = /^docs\/R-\d+\/(?:phases|P\d{2,}-[a-z][a-z0-9-]*\/tasks)\.md$/
const SUBTASKS_DOC = /^docs\/T-\d+\/subtasks\.md$/
const CONFIG_DIR = ".opencode"
const AGENTS_NAME = "AGENTS.md"
export function driverExclusive(path: string): boolean {
  return UNIT_STATE_DOC.test(path) || INDEX_DOC.test(path) || SUBTASKS_DOC.test(path)
}

// The standing refusal set (0246 D4 i's never-list, stated as the one table
// both renderings read): the driver workdir roots (WORKDIR_ROOTS through
// workdirEntry), the root config directory and every AGENTS.md segment, plus
// driverExclusive's documents. The fence (permitted below, the settlement
// rendering) and the catalog (executorTypeCatalog, the dispatch rendering)
// are the two renderings of exactly this table — one source, P5/P7.
function standingRefusal(path: string): boolean {
  return workdirEntry(path) || path === CONFIG_DIR || path.startsWith(`${CONFIG_DIR}/`) ||
    path.split("/").includes(AGENTS_NAME) || driverExclusive(path)
}

// The formulation family (0276, the formulate kind's per-kind permitted
// arm): the phase's planning surfaces the formulation session writes — the
// phase's task index (the grant's own `index` anchor), the planned tasks'
// pending documents (the todo.md grammar MINUS the formulation unit's own
// todo — the session's single input, never its write), and the unit's
// coverage map (taskDoc's own construction). The arm rides grants carrying
// the formulation context — formulate grants and fix rounds over the
// formulation unit (the plan's repair) — and precedes the standing refusal
// for exactly this family: the fence admits the write SURFACE, the
// settlement judges the GRAMMAR (rows appended, nothing ticked, removed or
// reordered — the fixed-prefix discipline; the new documents valid —
// plannedTaskProblems; P7's letter). Everything the never-set refuses for
// every kind stays refused here: done.md (the todo→done rename is the
// close-out's alone), subtasks.md, phases.md, another phase's index, the
// workdir, config, AGENTS.md — and the formulate kind takes no freeform
// floor: the planning session's deliverables are documents, the fence
// admits exactly them beside the standing handoff arm.
const PENDING_PLAN_DOC = /^docs\/T-\d+\/todo\.md$/
function formulationFamily(entry: { grant: { kind: Grant["kind"]; unit: string; index?: string } }, path: string): boolean {
  return entry.grant.index !== undefined && (
    path === entry.grant.index || path === taskDoc(entry.grant.unit, "coverage") ||
    (PENDING_PLAN_DOC.test(path) && path !== taskStatePaths(entry.grant.unit).pending)
  )
}

export function permitted(entry: {
  grant: { kind: Grant["kind"]; unit: string; index?: string; handover?: string; findings?: string }
  scope?: readonly string[]
  touches?: readonly string[]
}, path: string): boolean {
  if ((entry.grant.kind === "formulate" || entry.grant.kind === "fix") && formulationFamily(entry, path)) return true
  // The synthesize kind's per-kind arm (0281): exactly the granted unit's
  // pending todo — the REPLY CHANNEL, the session's one write surface (the
  // settlement parses the reply there, composes the real document and lands
  // it through the construction — the channel is never the landed
  // document). The arm precedes the standing refusal because the todo path
  // is driver-exclusive grammar; everything else stays refused: every other
  // unit's todo, the done half, the index family, the workdir, config,
  // AGENTS.md. No freeform floor, no handoff arm — the constructor session
  // is tool-less push-side, its protocol twin exactly as narrow.
  if (entry.grant.kind === "synthesize") return path === taskStatePaths(entry.grant.unit).pending
  if (standingRefusal(path)) return false
  // The distill kind's per-kind arm (0277): exactly the granted handover
  // document, nothing else — the deliverable is a document, the task-doc
  // arms below are task-unit-shaped and never apply (the early return keeps
  // the phase-unit id out of taskDocPaths entirely). The never-set above
  // keeps everything else refused: phases.md (the tick is the apply's), the
  // phase's own todo.md/done.md (the completion rename is the apply's — the
  // person's transfer through completePhase), another phase's handover
  // document, subtasks.md, the workdir, config, AGENTS.md. No freeform
  // floor, no handoff arm — the push distillation is a one-shot bypass
  // session with no Status-line channel.
  if (entry.grant.kind === "distill") return path === entry.grant.handover
  const docs = taskDocPaths(entry.grant.unit)
  // The audit kind's per-kind arm (0278): the granted findings document —
  // the adjudication's one deliverable, the template's own law "an
  // adjudication judges and documents, it never repairs in-round: modify
  // nothing outside your own task directory" — beside the standing handoff
  // arm (the audit session is an ordinary whole-task session, the push
  // channel's own: an audit share hands over and continues like an execute
  // share). No freeform floor. The never-set above keeps everything else
  // refused: the unit's own todo.md/done.md (the close-out's), subtasks.md,
  // phases.md, the task indexes, the workdir, config, AGENTS.md.
  if (entry.grant.kind === "audit") return path === entry.grant.findings || path === docs.handoff
  // The fix context arm (0278): a fix round over the standing close-audit
  // unit carries the findings path — the repair rewrites the same document
  // the audit share wrote (the verify share's FAIL funnel repairing the
  // document's acceptance, never the invariant), the per-unit context
  // riding the grant (0276's fix-context discipline).
  if (entry.grant.kind === "fix" && entry.grant.findings !== undefined && path === entry.grant.findings) return true
  if (entry.grant.kind === "verify") return path === docs.report || path === docs.gaps
  if (entry.grant.kind === "formulate" || entry.grant.index !== undefined) return path === docs.handoff
  if (path === docs.handoff) return true
  // The unit's effective scope (plans/0343): the reservation the scoped
  // tiers persisted at the claim, else — a unit that declared `Touches:` and
  // runs on the serial floor — the same set derived here from the entry's
  // claim-time declaration through docScope, the rule's one home (plans/0099
  // D1's own-directory rule): the declared paths plus the unit's own
  // docs/T-NNN/ directory. Measured on the igb lane (twelve recoveries): the
  // declaration named the unit's code seats, the lane protocol's own records
  // (testplan.md, test-log.md, testhands/) sat under the unit's directory in
  // neither key, and the fence refused them at landing after the work was
  // done — the person stashing them out for the share to settle and
  // restoring them after. The scoped tiers never met it (their reservation
  // is docScope's already); the serial floor's declared unit did, its entry
  // carrying the raw declaration. The declaration stays the claim-time one
  // (re-derived never from the plan mid-lease, 0339's standing decline);
  // nothing new persists (the entry's `touches` and `scope` as before, P6);
  // the never-set above still refuses the driver's documents inside the own
  // directory, and an undeclared unit keeps the freeform-only floor below
  // byte-identical (0259's ruled posture, P10).
  const scope = entry.scope ?? (entry.touches === undefined ? undefined : docScope({ id: entry.grant.unit, touches: entry.touches }))
  // The role test yields inside a declared scope (0259): the ruled permitted
  // set is the unit's effective scope plus the per-kind artifact paths
  // (0248 D5), so an in-scope artifact-role document — a unit whose `Touches:`
  // declares its register, receipts or evidence under docs/ — is task work,
  // never an out-of-contract write. With no declaration the freeform-only
  // serial floor stands unchanged (P10).
  if (scope !== undefined) return withinScopes(path, scope)
  return roleOf(path) === "freeform"
}

// The path-shaped causes' arm, derived through the never-set (0272): when
// every offending path is refused for every grant kind — standingRefusal's
// own table, the one source the fence and the catalog already read (P5/P7)
// — the remedy is necessarily a person or driver act (0248 D5's own letter:
// the out-of-contract writes are the person's to inspect, keep or remove),
// never a write the holder can make. A mixed set, or one merely outside
// this grant's scope, stays replay-side: the holder's own uncommitted edit
// remains its remedy and the boundary reads conservative (P12).
function neverSetRows(rows: readonly { rel: string }[]): boolean {
  return rows.length > 0 && rows.every(({ rel }) => standingRefusal(rel))
}

// Marking a settlement block person-necessary at its cause site (0272): the
// classification lives with the site that knows the cause; settle()'s
// wrapper is the one reader (one home, P5).
function outsidePerimeter(report: BlockedReport): SettlementBlocked {
  return { ...report, escalated: true }
}

// The executor restriction catalog (0261 D2, enacted by 0269): the
// machine-readable statement of each work type's restrictions on `ready`'s
// menu — the tool's whole duty toward a coding-agent consumer being
// information provision. Every letter is derived from the tables above, the
// same tables the landing fence reads: the `never` path grammar from the
// standing refusal set's own members (WORKDIR_ROOTS, the config and AGENTS
// arms, driverExclusive's documents — rendered as regex sources), the
// `writes` artifact paths from taskDocPaths itself over the placeholder unit,
// the `undeclared` floor's word from roleOf's own "freeform" role, and the
// person entries' authority vocabulary from the questionAuthority and
// releaseAuthority checks — never a second hand-maintained list (P5,
// P7). The one letter no path table carries is the Git prohibition: its home
// is the standing write contract's authority posture (0246 D4 i — the
// coordinator alone stages and commits, P4; executor.md teaches it), cited
// here as the frozen literal `git: "coordinator-only"`. Ids are frozen
// additive under the wire's `protocol` version (P13) and never exceed what
// the coordinator can grant: the work ids satisfy Grant["kind"], the person ids the step
// kinds personStep and offerGate deliver. The type-level letter only —
// per-unit scope stays where it rides (the menu's `touches`, the grant's
// `workspace`). No enforcement claim is made (P12): violations surface at
// the standing boundary checks, which fail loud.
const GIT_LETTER = "coordinator-only" as const
const CATALOG_UNIT = "T-NNN"
// Exported for the protocol-doc ratchet (0280): the doc's grant-kind
// enumeration pins against this table — the one home the catalog, the wire
// and the spec share (P5).
export const WORK_TYPE_IDS = ["execute", "verify", "fix", "formulate", "synthesize", "distill", "audit"] as const satisfies readonly Grant["kind"][]

function escapeRe(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function neverPaths(): string[] {
  return [
    `^(?:${WORKDIR_ROOTS.map(escapeRe).join("|")})(?:/|$)`,
    `^${escapeRe(CONFIG_DIR)}(?:/|$)`,
    `(?:^|/)${escapeRe(AGENTS_NAME)}(?:/|$)`,
    UNIT_STATE_DOC.source,
    INDEX_DOC.source,
    SUBTASKS_DOC.source,
  ]
}

// The formulate entry's never letter (0276): the standing refusal MINUS the
// family its per-kind arm admits — the pending documents' grammar (the done
// half stays refused: the todo→done rename is the driver's close-out alone)
// and the owning phase's index (another phase's index stays refused through
// the anchor's per-unit letter). Rendered from UNIT_STATE_DOC's and
// INDEX_DOC's own sources by dropping the admitted alternative — one table,
// never a second (P5) — and the catalog test's corpus holds the rendering
// and the fence equal, both directions.
const DONE_STATE_DOC_SOURCE = UNIT_STATE_DOC.source.replace("(?:todo|done)", "done")
const PHASES_DOC_SOURCE = INDEX_DOC.source.replace("(?:phases|P\\d{2,}-[a-z][a-z0-9-]*\\/tasks)", "phases")

// The formulate letter's per-unit anchors: the placeholder forms of the
// phase's task index (the granted `index` names the real one) and the
// planned tasks' pending documents (the grammar's placeholder unit), beside
// the coverage map's taskDoc construction — the same convention verify's
// report/gaps paths carry (0269).
const CATALOG_PHASE_INDEX = "docs/R-NN/P<nn>-<type>/tasks.md"
// The distill letter's per-unit anchor (0277): the placeholder form of the
// phase's handover document (the granted `handover` names the real one).
const CATALOG_PHASE_HANDOVER = "docs/R-NN/P<nn>-<type>/handover.md"
// The audit letter's per-unit anchor (0278): the placeholder form of the
// standing close-audit unit's findings document (the granted `findings`
// names the real one), beside the standing handoff placeholder — the two
// paths the fence's per-kind arm admits.
const CATALOG_TASK_FINDINGS = "docs/T-NNN/findings.md"

function formulateNeverPaths(): string[] {
  return [
    `^(?:${WORKDIR_ROOTS.map(escapeRe).join("|")})(?:/|$)`,
    `^${escapeRe(CONFIG_DIR)}(?:/|$)`,
    `(?:^|/)${escapeRe(AGENTS_NAME)}(?:/|$)`,
    DONE_STATE_DOC_SOURCE,
    PHASES_DOC_SOURCE,
    SUBTASKS_DOC.source,
  ]
}

function workTypeLetter(id: Grant["kind"]): ExecutorWorkTypeLetter {
  if (id === "verify") {
    const docs = taskDocPaths(CATALOG_UNIT)
    return { id, never: { git: GIT_LETTER, paths: neverPaths() }, writes: { scope: "none", paths: [docs.report, docs.gaps] } }
  }
  if (id === "formulate") {
    return {
      id,
      never: { git: GIT_LETTER, paths: formulateNeverPaths() },
      writes: { scope: "none", paths: [CATALOG_PHASE_INDEX, taskStatePaths(CATALOG_UNIT).pending, taskDoc(CATALOG_UNIT, "coverage")] },
    }
  }
  // The synthesize entry (0281): the never letter renders the standing set
  // minus the pending-todo grammar (the formulate entry's own rendering —
  // DONE_STATE_DOC_SOURCE keeps the done half refused, the index arms
  // unchanged), the writes letter carrying the granted todo's placeholder
  // alone. The honest limit, stated once beside 0276/0277/0278's own:
  // another unit's todo matches neither the never grammar nor the writes
  // anchor — the per-unit anchor names the one admitted, the fence refuses
  // the rest, the coordinator's boundary checks the authority per 0261 D3.
  if (id === "synthesize") {
    return { id, never: { git: GIT_LETTER, paths: formulateNeverPaths() }, writes: { scope: "none", paths: [taskStatePaths(CATALOG_UNIT).pending] } }
  }
  // The distill entry (0277): the standing never paths whole — nothing the
  // never-set refuses is admitted for the distill kind (the handover
  // document is not in the never-set) — and the writes letter carrying the
  // handover document's placeholder alone. The honest limit, stated once
  // (0276's own): another phase's handover document matches neither the
  // never grammar nor the writes anchor — the per-unit anchor names the one
  // admitted, the fence refuses the rest, and the coordinator's boundary
  // checks are the authority either way (0261 D3's posture).
  if (id === "distill") {
    return { id, never: { git: GIT_LETTER, paths: neverPaths() }, writes: { scope: "none", paths: [CATALOG_PHASE_HANDOVER] } }
  }
  // The audit entry (0278): the standing never paths whole (the findings
  // document is not in the never-set) and the writes letter carrying the
  // findings document's placeholder beside the standing handoff's — the
  // two paths the fence's per-kind arm admits. The honest limit, stated
  // once beside 0276/0277's own: another unit's findings document matches
  // neither the never grammar nor the writes anchor — the per-unit anchor
  // names the one admitted, the fence refuses the rest, and the
  // coordinator's boundary checks are the authority either way (0261 D3's
  // posture).
  if (id === "audit") {
    return { id, never: { git: GIT_LETTER, paths: neverPaths() }, writes: { scope: "none", paths: [CATALOG_TASK_FINDINGS, taskDocPaths(CATALOG_UNIT).handoff] } }
  }
  return { id, never: { git: GIT_LETTER, paths: neverPaths() }, writes: { scope: "unit-effective", undeclared: "freeform", paths: [taskDocPaths(CATALOG_UNIT).handoff] } }
}

export type ExecutorNeverLetter = { readonly git: typeof GIT_LETTER; readonly paths: readonly string[] }
export type ExecutorWriteLetter = {
  readonly scope: "unit-effective" | "none"
  readonly paths: readonly string[]
  readonly undeclared?: "freeform"
}
export type ExecutorWorkTypeLetter = {
  readonly id: (typeof WORK_TYPE_IDS)[number]
  readonly never: ExecutorNeverLetter
  readonly writes: ExecutorWriteLetter
}
export type ExecutorTypes = {
  readonly execute: ExecutorWorkTypeLetter
  readonly verify: ExecutorWorkTypeLetter
  readonly fix: ExecutorWorkTypeLetter
  readonly formulate: ExecutorWorkTypeLetter
  readonly synthesize: ExecutorWorkTypeLetter
  readonly distill: ExecutorWorkTypeLetter
  readonly audit: ExecutorWorkTypeLetter
}

// The rendering beside menu(): one object computed from the tables at module
// init, every menu carrying the same reference. Exported for the wire — the
// coordinator is its one home (0269's ruling records the measured size).
const CATALOG: ExecutorTypes = {
  execute: workTypeLetter("execute"),
  verify: workTypeLetter("verify"),
  fix: workTypeLetter("fix"),
  formulate: workTypeLetter("formulate"),
  synthesize: workTypeLetter("synthesize"),
  distill: workTypeLetter("distill"),
  audit: workTypeLetter("audit"),
}
export function executorTypeCatalog(): ExecutorTypes {
  return CATALOG
}

function sameDocument(left: string | undefined, right: string): boolean {
  return left !== undefined && left.replaceAll("\r\n", "\n") === right.replaceAll("\r\n", "\n")
}

// plans/0350 D1 — the stale report's letter beside a FAIL share the
// retirement did not take (the settlement's verify arm, both refusal sites
// that can still reach one): an untracked report has no history to return
// to, so its removal is the holder's own — never the driver's deletion
// (P20); a tracked one the share MODIFIED is the holder's uncommitted work,
// restored by its author, and the settlement then retires it with the gap
// list's landing.
function staleReportLetter(report: string, tracked: boolean): string {
  return tracked
    ? `${report} is tracked here from an earlier verdict and this share changed it — a FAIL share leaves the report to the settlement: restore it (git checkout -- ${report}) and write the gap list alone, then retry; the settlement retires the stale report beside the gap list's landing`
    : `${report} is present beside the gap list and git tracks none of it — a FAIL share writes the gap list alone: remove the untracked report yourself (rm ${report}) before retrying; the settlement never deletes a file it holds no history for`
}

async function gitRead(dir: string, ...args: string[]): Promise<string> {
  const result = await git(dir, args)
  if (result.code !== 0) throw new Error(result.err.trim() || `git ${args[0]} failed`)
  return result.out.trim()
}

// A root's HEAD, "" when the repository has no commits yet (a session-created
// nested root the settlement gives its first commit, 0258).
async function headOf(root: string): Promise<string> {
  const got = await git(root, ["rev-parse", "HEAD"])
  return got.code === 0 ? got.out.trim() : ""
}

// The workspace's dirt across every repository root, rows checkout-relative
// (0258): the nested-first posture the push path's unified commit already
// carries (0073) — each root read through statusEntriesRead, which remaps
// nested output to checkout-relative paths. undefined = any root unreadable
// (P12: never a silent clean verdict).
async function workspaceStatus(checkout: string, roots?: readonly string[]): Promise<{ rel: string; status: string }[] | undefined> {
  const rows: { rel: string; status: string }[] = []
  for (const root of roots ?? await repoRoots(checkout)) {
    const read = await statusEntriesRead(checkout, root)
    if (!read) return undefined
    rows.push(...read)
  }
  return rows
}

// The settlement observes the grant's own per-kind artifact paths
// ignore-aware (0263, 0262-01's fix): 0249's perimeter letters keep porcelain
// blind to ignored paths — those surfaces stay forbidden, the fence unchanged
// — but the per-kind artifacts (report/gaps on verify, the handoff else) are
// the protocol's own landed evidence (0248 D5), and 0245's ignore set holds
// exactly that path grammar ignored in targets the manual suite has run. The
// concession is confined to the artifact paths absent from the plain rows:
// every other ignored path stays invisible exactly as 0249 words it, and an
// unreadable confined read adds nothing — the plain rows stand, and a
// shadowed artifact of bad grammar then blocks visibly at the verdict check,
// never a wrong verdict (P12). The "!!" rows ride `changes` into the fence
// (which permits the artifact paths per kind) and the staging force-adds
// them: git refuses an ignored pathspec without -f, and the evidence must
// land. Once landed the artifact is tracked and the ignore rule is inert for
// it — the manual suite's transient posture governs untracked instances only,
// so the two lifecycles compose on the one path grammar (0263's letter).
async function ignoredArtifactRows(checkout: string, grant: Grant, plain: readonly { rel: string }[]): Promise<{ rel: string; status: string }[]> {
  const docs = taskDocPaths(grant.unit)
  // The distill kind's artifact is the granted handover document itself
  // (0277) — the phase-unit id never reaches taskDocPaths' arms. The audit
  // kind's artifact is the granted findings document (0278).
  const artifacts = grant.kind === "verify" ? [docs.report, docs.gaps] : grant.kind === "distill" ? [grant.handover] : grant.kind === "audit" ? [grant.findings] : grant.kind === "synthesize" ? [taskStatePaths(grant.unit).pending] : [docs.handoff]
  const seen = new Set(plain.map(({ rel }) => rel))
  const ask = artifacts.filter((path) => !seen.has(path))
  if (!ask.length) return []
  const read = await git(checkout, ["status", "--porcelain", "-z", "--no-renames", "-uall", "--ignored", "--", ...ask.map((path) => `:(literal)${path}`)])
  if (read.code !== 0) return []
  return read.out.split("\0")
    .filter((entry) => entry.startsWith("!! "))
    .map((entry) => ({ rel: entry.slice(3), status: "!!" }))
}

// Every booked nested root's commit still sits witnessed at its HEAD (0258):
// the replay of a landed multi-root share proves each root, never the top
// repository alone. gitRead trims its output, so a session-created root's
// parentless first commit compares without the leading blank line.
async function nestedWitnesses(checkout: string, grant: Grant, intent: NonNullable<EndedBooking["intent"]>): Promise<boolean> {
  const messageText = shareMessage(grant, !!intent.park)
  for (const record of intent.nested ?? []) {
    const root = join(checkout, record.root)
    const head = await headOf(root)
    const witness = head ? await gitRead(root, "show", "-s", "--format=%P%n%T%n%B", head) : ""
    const expected = record.base ? `${record.base}\n${record.tree}\n${messageText}` : `${record.tree}\n${messageText}`
    if (witness !== expected) return false
  }
  return true
}

// The planned declarations read against the fence (plans/0343 — the
// record-seat class's complement): a planned task's `Artifacts:` names the
// consumables it will land (plans/0096 D6), every one a path the unit's own
// execute or fix share must carry past the landing fence. A path the fence
// refuses there is refused after the work is done, and the holder has no
// move inside its grant — the unit's todo is never-set, so the declaration
// is the planner's or the person's to change (the field's twelve recoveries
// stashed the records out by hand). Answered here instead, at the moment
// the planning session holds the remedy (P20), through the fence's own
// predicate (P5 — one path table): every `Artifacts:` path of a task this
// session planned gets the answer its share's landing would give. A
// mechanical path fact over the declarations of one field block (P7), in
// the collect's standing voice — the plain blocked answer, replayable, the
// remedy a write inside the formulation family (0276 D5). The unit's own
// directory needs no declaration (docScope's rule, 0343's primary ruling),
// so the lane protocol's records pass by construction; what refuses is a
// path outside both the declaration and the own directory, a driver-exclusive
// document no declaration admits, and any process-tree path of a unit that
// declares nothing (the freeform-only floor, 0259). The declaration's parser
// is the park's own (taskArtifactSpecs — one home); the reads are one
// document per planned task, on the refused path and the clean alike.
async function artifactScopeProblems(dir: string, ids: readonly string[]): Promise<string[]> {
  const problems: string[] = []
  for (const id of ids) {
    const pending = taskStatePaths(id).pending
    const doc = await Bun.file(join(dir, pending)).text().catch(() => undefined)
    if (doc === undefined) continue
    const { touches } = parseUnitDoc(doc)
    for (const { path } of taskArtifactSpecs(doc)) {
      if (permitted({ grant: { kind: "execute", unit: id }, touches }, path)) continue
      const own = `${taskDir(id)}/`
      problems.push(
        standingRefusal(path)
          ? `${pending} declares \`${path}\` in \`Artifacts:\` — a driver-exclusive document no task's share writes; drop it from \`Artifacts:\``
          : touches === undefined
            ? `${pending} declares \`${path}\` in \`Artifacts:\` outside the unit's write surface — the landing fence would refuse the share carrying it. A task that declares no \`Touches:\` writes freeform paths and its handoff alone: declare \`${own}\` in \`Touches:\` (a declared unit's own directory is inside its write surface, whatever it lists), or drop the path from \`Artifacts:\``
            : `${pending} declares \`${path}\` in \`Artifacts:\` outside the unit's write surface — the landing fence would refuse the share carrying it. Add it to \`Touches:\` (a declared unit's write surface is its \`Touches:\` plus its own \`${own}\` directory), or drop it from \`Artifacts:\``,
      )
    }
  }
  return problems
}

// The formulate settlement's mechanical collect (0276): every grammar the
// push path's collect carries (runner's formulation arm) judged here — the
// unit's own row staying in the index, the first attempt's fixed prefix
// (pre-existing rows and their state files byte-identical to the claim-time
// base), plannedTaskProblems over the index the session wrote, and the
// coverage map against the landed ledger. Read-only, so a settlement
// replay re-derives it unchanged. Two push checks have no window on the
// protocol and are deliberately not rebuilt (P21): the landed-todo digest
// (the fence excludes the unit's own todo, so an edit is an out-of-scope
// never-set row that 0272's classification escalates to the person — the
// push digest guarded a commit window the lease's live tree does not
// have) and the driver's own-row restore (the holder is live: the blocked
// voice teaches restoring its own row, a write inside the family). Content
// quality stays the verify share's judgment (P3); this collect is
// grammars alone (P7), its problems the holder's own remedy — replayable,
// never escalated (every remedy a write inside the formulation family).
async function formulationProblems(dir: string, grant: Extract<Grant, { kind: "formulate" }>, base: string): Promise<string[]> {
  const phase = planPhaseOf(grant.phase, grant.index)
  const indexText = await Bun.file(join(dir, grant.index)).text().catch(() => undefined)
  if (indexText === undefined) return [`${grant.index} is missing`]
  const entries = parseIndex(indexText, "task").entries
  if (!entries.some(({ id }) => id === grant.unit)) {
    return [
      `${grant.index} no longer lists the formulation task ${grant.unit} — its own row must stay in the index (the driver ticks and closes the unit through it); restore the row, then re-run`,
    ]
  }
  const problems: string[] = []
  const skip = new Set([grant.unit])
  const baseline = [{ root: dir, sha: base }]
  if (grant.attempt === 1) {
    // The fixed prefix (0205 D2): the pre-existing rows are the person's and
    // the driver's — every row beside the formulation arrived through
    // `plan --new-task` or a person's commit — fixed in place and content,
    // judged against the claim-time base exactly as the push collect judges
    // its unit-start baseline (a failed read degrades to the unchecked
    // floor, never a block; a retry replans over its own prior output).
    const indexed = await contentAtBase(dir, baseline, grant.index)
    if (indexed.ok && indexed.text !== undefined) {
      const expected = parseIndex(indexed.text, "task").entries
      if (entries.length < expected.length) {
        problems.push(
          `${grant.index} lists ${entries.length} task(s) but held ${expected.length} before the session; the pre-existing lines are fixed — plan beside them, never remove one`,
        )
      } else {
        for (let i = 0; i < expected.length; i++) {
          const was = expected[i]!
          const now = entries[i]!
          if (now.id !== was.id) {
            problems.push(`${grant.index} line ${now.line}: ${now.id} sits where ${was.id} sat; the pre-existing lines are fixed — plan after them, never reorder or replace`)
            break
          }
          if (now.title !== was.title || now.ticked !== was.ticked) {
            problems.push(`${grant.index} line ${now.line}: the existing line of ${was.id} was edited; pre-existing lines are fixed`)
            break
          }
        }
      }
      for (const row of expected.filter((entry) => entry.id !== grant.unit)) {
        skip.add(row.id)
        const paths = taskStatePaths(row.id)
        for (const key of ["pending", "complete"] as const) {
          const was = await contentAtBase(dir, baseline, paths[key])
          if (!was.ok) continue
          const now = await Bun.file(join(dir, paths[key])).text().catch(() => undefined)
          if (was.text === undefined && now !== undefined) {
            problems.push(`${paths[key]} of the pre-existing task ${row.id} is new; a formulation session never touches a pre-existing task's state files`)
          } else if (was.text !== undefined && now !== was.text) {
            problems.push(`${paths[key]} of the pre-existing task ${row.id} was changed or removed; a formulation session never edits a pre-existing task's document`)
          }
        }
      }
    }
  }
  const checked = await plannedTaskProblems(dir, phase, { before: await takenTaskIds(dir, phase), numberStart: (taskNumber(grant.unit) ?? 1) + 1, skip })
  // plans/0343: the tasks this session planned (never the formulation unit
  // or the fixed prefix's pre-existing rows — the person's and the driver's).
  const artifacts = await artifactScopeProblems(dir, checked.ids.filter((id) => !skip.has(id)))
  const ledger = ledgerOf(await Bun.file(join(dir, taskStatePaths(grant.unit).pending)).text().catch(() => ""))
  const coverage = ledger !== undefined
    ? coverageProblems(ledger, await Bun.file(join(dir, taskDoc(grant.unit, "coverage"))).text().catch(() => ""), checked.ids)
    : []
  return [...problems, ...checked.problems, ...artifacts, ...coverage]
}

// The distill settlement's mechanical collect (0277): the push collect's own
// grammars judged here — validHandover (the four mandatory sections,
// HANDOVER_SECTIONS' own function) and the OPEN-status lint
// (constraintPitfallResolves, an AUTO-RESOLVE marker under "Constraints and
// pitfalls" is status laundering). The acceptance-draft half of the push
// collect never applies on the protocol (the distill render supplies no
// acceptance document — the prompt's acceptance arms stay unbound, the
// composition census's unbound list; the gate itself is a phase type's own
// `Gate:` declaration since plans/0321 B3); the write-time charter check is
// a default-off experiment-switch session the grant does not carry (0276's
// own precedent for push-side session concerns). Content quality stays the person's boundary review (the
// advance's stop and the phase gates) exactly as push-side — this collect is
// grammars alone (P7), its problems the holder's own remedy (rewrite the
// document, a write inside its family) — replayable, never escalated. The
// push reset (rm of a partly written handover) is deliberately not rebuilt
// (P21, 0276's two-checks precedent: the holder is live, the next attempt
// rewrites the document wholesale).
async function distillationProblems(checkout: string, grant: Extract<Grant, { kind: "distill" }>): Promise<string[]> {
  const text = await Bun.file(join(checkout, grant.handover)).text().catch(() => undefined)
  if (text === undefined) return [`${grant.handover} is missing`]
  const problems: string[] = []
  if (!validHandover(text)) {
    problems.push(`${grant.handover} must carry the four mandatory sections as standalone headings exactly: ${HANDOVER_SECTIONS.map((section) => `\`${section}\``).join(" / ")}`)
  }
  const lint = constraintPitfallResolves(text)
  if (lint) problems.push(lint)
  return problems
}

// The audit settlement's mechanical collect (0278): the push path's own
// grammars over the findings document, judged through their own functions —
// parseResult (the one `Result:` grammar home: the document must end with
// its adjudication's receipt line, PASS or FAIL, the line the driver reads
// as the cover evidence) and the due-row linkage (namesRowId, the
// adjudication gather's own naming rule: every row the round owes at the
// closing tree — auditDueRows reading the cover set with the unit's own
// findings document excluded, so the claim-time set the constructor keyed
// the unit on stands — named in the document). The verdict itself is never
// judged here (P7 — the FAIL finding is the person's decision surface, the
// no-fix rule: the share lands whatever the verdict); a table that does
// not parse stands the naming check down (the constructor's own posture —
// it keys nothing on an unjudgeable set, the close gate holding the named
// problem at the person's moment). Replayable by classification (every
// remedy a rewrite of the holder's own document), so the plain blocked
// answer — 0272's ladder, the details themselves teaching the holder's
// remedy. The push halves with no window on the protocol deliberately not
// rebuilt (P21): the close arms' construction, the baseline citation
// (`updateAssuranceBaselines`, the close arms' own commit) and the
// person's remediation itself.
async function auditProblems(dir: string, grant: Extract<Grant, { kind: "audit" }>): Promise<string[]> {
  const text = await Bun.file(join(dir, grant.findings)).text().catch(() => undefined)
  if (text === undefined) return [`${grant.findings} is missing`]
  const problems: string[] = []
  if (parseResult(text) === undefined) {
    problems.push(`${grant.findings} must end with its adjudication's result line as the last line of body text: \`Result: PASS\`, or \`Result: FAIL <one-sentence reason>\` — the driver reads it as the receipt`)
  }
  const due = await auditDueRows(dir, grant.round, grant.findings)
  if (due !== undefined) {
    const missing = due.filter(({ due: entry }) => !namesRowId(text, entry.row.id)).map(({ due: entry }) => `${entry.row.id} (${entry.row.invariant})`)
    if (missing.length) {
      problems.push(`${grant.findings} must carry one section per due row, the row's id in the section's heading — missing: ${missing.join(", ")}`)
    }
  }
  return problems
}

export async function openExecutorCoordinator(
  directory: string,
  options: { checkpoint?: (point: Checkpoint) => void; now?: () => number } = {},
): Promise<{
  claim(holder: Holder, task?: string, kind?: Grant["kind"]): Promise<Claim>
  ready(holder: Holder): Promise<Menu>
  brief(holder: Holder, task: string, kind?: Grant["kind"]): Promise<Claim>
  verification(holder: Holder): Promise<DerivedStep | VerificationPreview>
  heartbeat(holder: Holder, leases: readonly LeaseKey[]): Promise<Menu>
  release(holder: Holder, step: string, lease: string): Promise<DerivedStep & PolicyDriftNotice>
  report(holder: Holder, step: string, lease: string, outcome: "ended" | "failed", note?: string): Promise<(Receipt | DerivedStep) & PolicyDriftNotice>
  next(holder: Holder): Promise<DerivedStep>
  reconcile(unit?: string): Promise<{ lines: string[] }>
  busy(): Promise<boolean>
  close(): Promise<void>
}> {
  const dir = await realpath(directory)
  const now = options.now ?? Date.now
  const { checkpoint } = options
  // The shared run lock is reentrant within one process. A coordinator needs
  // exclusive ownership even when two callers share that process.
  if (liveRunLock(dir)) throw new Error("The project already has an active driver.")
  const lock = acquireRunLock(dir, "executor")
  if (!lock.ok) throw new Error("The project already has an active driver.")
  const file = join(dir, STATE)
  let entries: Entry[]
  try {
    const readState = (path: string) => readFile(path, "utf8").catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error
      return "[]"
    })
    entries = JSON.parse(await readState(file)) as Entry[]
    if (!Array.isArray(entries) || entries.some((entry) =>
      !entry?.grant || !entry.holder || typeof entry.base !== "string" ||
      !Number.isFinite(entry.issued) || !Number.isFinite(entry.grant.deadline) ||
      (entry.worktree !== undefined && (!validExecutorWorkspace(entry.worktree) || !entry.scope ||
        entry.grant.workspace !== executorWorkspacePath(dir, entry.worktree))) ||
      (entry.booking?.outcome === "ended" && entry.booking.landing !== undefined &&
        (!entry.worktree || !entry.booking.intent || !validExecutorLanding(entry.booking.landing)))
    )) throw new Error("Invalid executor progress record.")
  } catch (error) {
    lock.release()
    throw error
  }

  let tail: Promise<unknown> = Promise.resolve()
  let closed = false
  function serialize<T>(act: () => Promise<T>): Promise<T> {
    if (closed) return Promise.reject(new Error("The executor coordinator is closed."))
    // The dead-letter sweep rides every serialized operation's head (0287),
    // the continuation re-derivation beside it (0289), and the completed
    // unit's booked report (plans/0350): one home, serialized against every
    // derivation — the pin self-clears at the next wire act of any kind (a
    // claim, a menu read, a heartbeat), so no derivation sees a reconcileable
    // dead letter, a correctable continuation or a report the person's
    // completion already ended. Idempotent and free when none stands (every
    // entry booked or live, no flag whose evidence flipped, no receiptless
    // booking over a completed unit — a healthy history's loops skip whole,
    // the byte-identical floor, P10).
    const run = tail.then(async () => {
      await reconcileDeadLetters(now())
      await reconcileContinuations()
      await reconcileCompletedReports()
      return act()
    })
    tail = run.catch(() => undefined)
    return run
  }

  async function replaceFile(path: string, text: string, mode: number, tempBase = path, beforeRename?: () => void): Promise<void> {
    const temp = `${tempBase}.${randomUUID()}.tmp`
    try {
      await writeFile(temp, text, { mode, flag: "wx" })
      beforeRename?.()
      await rename(temp, path)
    } catch (error) {
      await rm(temp, { force: true }).catch(() => undefined)
      throw error
    }
  }

  async function persist(next: Entry[]): Promise<void> {
    await replaceFile(file, JSON.stringify(next), 0o600)
    entries = next
  }

  // The brief's response-size bound (0282: the ask channel's answers are
  // gone, the size measure stays — the wire envelope's shape governs).
  function withAnswers(holder: Holder, grant: Grant): Grant | Extract<ExecutorPreview, { kind: "blocked" }> {
    void holder
    if (Buffer.byteLength(JSON.stringify({ protocol: EXECUTOR_PROTOCOL, step: grant })) > MAX_RESPONSE_BYTES) {
      return { kind: "blocked", reason: "config", actor: "person", detail: "The rendered brief exceeds the 256 KiB executor response limit. Shorten the project or task inputs." }
    }
    return grant
  }


  async function book(entry: Entry, booking: Booking): Promise<Entry> {
    const next = { ...entry, booking }
    await persist(entries.map((item) => item === entry ? next : item))
    return next
  }

  function workspaceBlock(error: unknown): BlockedReport {
    if (!(error instanceof ExecutorWorktreeError)) throw error
    return { kind: "blocked", reason: "isolation", actor: "operator", detail: error.message }
  }

  async function openCheckout(entry: Entry): Promise<string | BlockedReport> {
    if (!entry.worktree?.established) return dir
    try {
      return await ensureExecutorWorkspace(dir, entry.worktree)
    } catch (error) {
      return workspaceBlock(error)
    }
  }

  async function leasePolicyNotice(entry: Entry): Promise<PolicyDriftNotice> {
    const { grant } = entry
    if (grant.policy === undefined) return {}
    let livePolicy: PolicyRecord | undefined
    try {
      const checkout = grant.workspace
      const floor = grant.kind === "synthesize"
        ? await contentAtBase(dir, [{ root: dir, sha: entry.base }], taskStatePaths(grant.unit).pending)
        : undefined
      const landed = lastLanded(grant.unit)?.booking?.receipt
      const text = floor?.ok ? floor.text : undefined
      if (floor === undefined || text !== undefined) {
        livePolicy = await readLiveGrantPolicy(dir, grant, {
          checkout,
          scoped: !!entry.scope,
          worktree: !!entry.worktree,
          continuation: entry.predecessor !== undefined || (landed?.kind === "landed" && landed.continuation === true),
          ...(text !== undefined ? { floor: { unit: grant.unit, text } } : {}),
        })
      }
    } catch {
      // The original grant remains usable when the live sources cannot
      // be read. The advisory reply still distinguishes that from equality.
    }
    const policyDrift = comparePolicy(grant.policy, livePolicy)
    return policyDrift === undefined ? {} : { policyDrift }
  }

  async function grantCheckout(holder: Holder, entry: Entry): Promise<Claim> {
    const reply = withAnswers(holder, entry.grant)
    if (reply.kind === "blocked" || !entry.worktree) return reply
    try {
      await ensureExecutorWorkspace(dir, entry.worktree)
    } catch (error) {
      return workspaceBlock(error)
    }
    if (!entry.worktree.established) {
      checkpoint?.("workspace-created")
      const established = { ...entry, worktree: { ...entry.worktree, established: true as const } }
      await persist(entries.map((item) => item === entry ? established : item))
    }
    return reply
  }

  function latest(unit: string): Entry | undefined {
    return entries.findLast(({ grant }) => grant.unit === unit)
  }

  // The unit's latest *landed* entry — the position the continuation flag
  // actually routes from (the priorHandoff read below walks landed entries
  // with findLast, position-independent of later dead or non-landing
  // entries). 0290 F1's fix 0291 keyed the correction sweep to this same
  // read: a flag shadows only behind a later landed entry, never behind a
  // dead tail.
  function lastLanded(unit: string): Entry | undefined {
    return entries.findLast(({ grant, booking }) => grant.unit === unit && booking?.receipt?.kind === "landed")
  }

  function reserved(): Entry[] {
    const units = new Map(entries.map((entry) => [entry.grant.unit, entry]))
    return [...units.values()].filter((entry) => {
      const receipt = entry.booking?.receipt
      // A reconciled receipt releases the reservation (0287): the ledger's
      // claim on the unit ended — the scope it fenced is free.
      return entry.scope !== undefined && !(receipt?.kind === "landed" && (receipt.closeCommit || receipt.parked || receipt.closed === "person")) && receipt?.kind !== "reconciled"
    })
  }

  // The completion derivation (0287; 0338 widened its reach to the plain
  // landing; 0341 moved its reading): does the durable record already read
  // this lease's unit closed? Task-shaped units (execute, verify, fix,
  // formulate, synthesize, audit — and their fix rounds) key on the unit's
  // plan, the row's done.md (the driver's close-out or the person's
  // amendment, 0274 — P3's own parenthetical: a unit a person closed is
  // done). The boundary's unit is phase-shaped (0277, distill) and keys on
  // the phases index instead: the person advanced the boundary.
  // The record is read where the unit lives, never at the current boundary
  // (plans/0341, 0338's named cross-phase residual): the boundary advance
  // reads documents and never this ledger, so a phase's last unit completed
  // by hand over its plain landing and then advanced past stays closed in
  // the phase that planned it while the current phase's plan no longer
  // lists it. Read at the boundary, the completion never booked — the
  // landed share held the serial reservation and the scope fence, the next
  // phase's planning included; a dead lease of the earlier phase held the
  // lane under a letter naming a completion already made; and every wire
  // act paid the plan read. A task unit's phase is the one its own state
  // document names (owningPhase below); a document naming none reads the
  // current phase's plan, as before. The same reads as before, in the same
  // order over the current phase — its plan refusing to load declines the
  // reading since plans/0345 (the act's snapshot answers the refusal; the
  // strict throw reached the wire as a 500 nobody could act on, the field's
  // dead lease over a half-written index), any other throw still failing the
  // wire — a phase the boundary has left is history: its index unreadable
  // declines the reading (the distill arm's own posture), never failing the
  // wire or the person's forced arm on it. Re-derived from disk every sweep,
  // nothing persisted beside the booking itself (P6).
  async function unitCompleted(unit: string, kind: Grant["kind"]): Promise<boolean> {
    if (kind === "distill") {
      // The boundary's own round: the bare P<nn> id resolves only there.
      const state = await readPhases(dir, parseQualifiedPhase(unit)?.round).catch(() => undefined)
      return state?.done.has(unit.split(".")[1] ?? unit) === true
    }
    const round = await readPhases(dir)
    const current = round && currentPhase(round)
    const own = await owningPhase(unit, round ?? undefined)
    const phase = own ?? current
    if (!phase) return false
    // The loader's refusal declines conservatively — nothing books over a
    // record that cannot be read (P12) — and the same act's snapshot answers
    // it (plans/0345 D1, src/executor-steps.ts `planLoadAnswer`).
    const plan = own === undefined || own === current ? await loadPlan(dir, phase).catch(declinePlanLoad) : await loadPlan(dir, phase).catch(() => undefined)
    return plan?.tasks.some((task) => task.id === unit && task.status === "done") === true
  }

  // The unit's own phase (plans/0341): the phase its state document names —
  // `Phase: R-NN.P<nn>`, the back-reference every planned task's todo must
  // carry (newTaskProblems refuses one without it) and every
  // driver-constructed one does (renderTaskTodo: the formulation floor, the
  // close-audit unit, task-add), kept through the todo→done rename — resolved
  // against that round's phase index (readPhases, the standing reader; the
  // directory's type is the index's alone to say; the current round's index
  // is passed in, read once). A task id belongs to exactly one phase's index
  // in a corpus (takenTaskIds refuses a planned id another phase's index
  // lists or whose done.md stands; taskNumberFloor counts every index and
  // task directory), so the lookup meets the unit's own row or none.
  // undefined when the document names no phase, or none the round's index
  // holds — a hand-written document, a row moved by hand, an unreadable
  // earlier index: the current phase's plan then reads, exactly as before
  // the ruling (P12: the reading declines conservative, never a false done).
  async function owningPhase(unit: string, current: PhaseState | undefined): Promise<PhaseUnit | undefined> {
    const paths = taskStatePaths(unit)
    const doc = await Bun.file(join(dir, paths.complete)).text().catch(() => undefined) ??
      await Bun.file(join(dir, paths.pending)).text().catch(() => undefined)
    const named = parseQualifiedPhase(doc === undefined ? undefined : parseUnitDoc(doc).fields.phase)
    if (named === undefined) return undefined
    const round = current?.round === named.round ? current : await readPhases(dir, named.round).catch(() => undefined)
    return round?.phases.find(({ id }) => id === named.id)
  }

  // The dead-letter sweep (0287, 0285's measured deadlock): a lease that
  // died without a report — expired or released, never booked — over a unit
  // the record closed strands the lane: no holder identity exists to report
  // or release it, every route trusts the ledger over the index, and the
  // reservation fences the scope until a settlement that can never come. The
  // sweep reconciles the ledger DOWNWARD to the record (P6): it books the
  // entry with the reconciled receipt, one idempotent write every
  // receipt-keyed derivation then reads closed. Live leases are untouched
  // (P12 — their own machinery owns them), and a dead lease whose unit
  // still stands open is the takeover's, not the sweep's — the continuation
  // routing a successor at it is the designed recovery. The person's forced
  // arm (the reconcile operation naming the unit) books a dead lease
  // regardless of completion — the person's terminal act for the states the
  // record cannot evidence (P2: every wedge terminates at a person-reachable
  // act). Each booking logs its finding and provenance (P8), the isolation
  // walk's amendment line its precedent.
  // 0290 F2's fix 0292 — the booked non-landing receipt joins the class: a
  // booked `without-landing` (a settled report that landed nothing — the
  // field's zero-write replays) over a unit the record completes holds the
  // same pin (neither landed nor reconciled, the continuation arm routes at
  // it, the reservation fences on), and 0287's channels enumerated only the
  // unbooked dead letter — the recorded residual, its field record standing.
  // The same two arms reach it: the record's completion books it
  // `person-completion` at the head of every wire act (the prior booking's
  // outcome and reason preserved in the re-booking's note — the ledger's
  // claim reconciled downward, never history rewritten), and the forced arm
  // books it by name for the record-blind shapes. Every other booked
  // receipt is another mechanism's (P12 — a landed share is history, a
  // pending report the settlement's; a refused settlement books no receipt at
  // all, the booking standing receiptless — 0342's measurement of 0287's
  // recorded residual, which named a blocked receipt no site writes), and a
  // pending settlement is never the sweep's — the one exception beside it
  // since plans/0350: a never-staged booked report over a unit the record
  // reads done (`reconcileCompletedReports`), whose landing the guard
  // refuses.
  // The sweep's bookings this coordinator session, in order — the reconcile
  // operation drains the buffer so its answer carries every line the sweep
  // booked during the call (the serialize head's included), never a stale
  // repeat.
  let reconciliationLines: string[] = []

  async function reconcileDeadLetters(at: number, forced?: string): Promise<string[]> {
    const lines: string[] = []
    const completed = new Map<string, boolean>()
    const recordCloses = async (unit: string, kind: Grant["kind"]) => {
      if (!completed.has(unit)) completed.set(unit, await unitCompleted(unit, kind))
      return completed.get(unit)
    }
    for (const entry of entries) {
      const booking = entry.booking
      const reason = booking?.receipt?.kind === "without-landing" ? booking.receipt.reason : undefined
      const dead = !booking && !live(entry, at)
      // The sweep's two classes — 0287's unbooked dead letter and 0292's
      // booked without-landing receipt; live leases (no booking, deadline
      // standing) and every other booked receipt stay outside. Both arms
      // below reach both classes: the forced arm by name, the automatic
      // arm through the record's completion.
      if (!dead && reason === undefined) continue
      const named = forced !== undefined && entry.grant.unit === forced
      if (!named && !(await recordCloses(entry.grant.unit, entry.grant.kind))) continue
      const by: ReconciledReceipt["by"] = named ? "person-reconcile" : "person-completion"
      const note = named ? "reconciled: the person's reconcile operation named the unit" : "reconciled: the unit reads done in the durable record"
      await book(entry, reason !== undefined
        ? { ...booking!, note: `${note} (over a without-landing share: ${reason})`, receipt: { kind: "reconciled", by } }
        : { outcome: "ended", note, receipt: { kind: "reconciled", by } })
      const line = reason !== undefined
        ? `ℹ reconciled the booked share ${entry.grant.id} on ${entry.grant.unit} — ${named ? "the person's reconcile operation named the unit" : "the unit reads done in the durable record (the person's completion)"}; the never-landed receipt (${reason}) stays noted`
        : `ℹ reconciled the dead lease ${entry.grant.id} on ${entry.grant.unit} — ${named ? "the person's reconcile operation named the unit" : "the unit reads done in the durable record (the person's completion)"}; the never-reported share stays unbooked`
      lines.push(line)
      reconciliationLines.push(line)
      log(line)
    }
    return lines
  }

  // The continuation re-derivation (0289, 0286 F2's re-measured fix): a
  // landed receipt carrying the continuation flag — the holder's own
  // `Status: continue` handoff statement — routes every follow-up arm as
  // "more work remains": the verify arm declines (the producer walk excludes
  // continuations), the menu letters execute, and a fresh claim re-grants the
  // next exec ordinal (the field's `T-064 exec 2` — the commissioning
  // session's flag on a unit whose work stood whole, the record's own bytes
  // the discriminator: a plain landed share routes its verify in both tiers,
  // the flag alone strands it). The flag is derived state over the handoff's
  // committed bytes (P6), and the person's two document channels correct it:
  // amending the handoff's Status line — the flag strips, the plain-landed
  // routing takes over, the verify share follows — or completing the unit
  // (0274's marks): the re-booking adds the additive `closed: "person"`
  // facet, the fence releases, the claim ends, no verify over a person-closed
  // unit (P3). Only the unit's latest landed entry's flag routes (the
  // priorHandoff read's own findLast position — 0290 F1's shadow: dead or
  // booked non-landing tails shadow nothing, a later landed entry still
  // shields the older flag as routing-dead); a handoff that still reads
  // continue over an open unit holds the designed continuation (the floor,
  // pinned by the standing suite); live leases are never touched (P12);
  // each re-booking logs its finding and provenance (P8).
  // 0338 (the estate's field record 0337, remedy family 1): arm one's
  // completion reaches a PLAIN landed share too — no flag, no close commit,
  // no park — because the person's completion is evidence about the unit,
  // never about the flag. Measured on igb R-02.P01: a serial unit closed by
  // hand over its landed execute share held every claim behind preview's
  // settlement-or-verification wait (the receipt was neither sweep's class —
  // booked, landed, unflagged) while the done unit served no verify share to
  // any token: a wait no act could satisfy. The same facet ends that chain
  // over the landing. The unit's done.md is the completion's own file
  // (0274's marks; the plan's `done` reads it, `scanUnitStates`), so its
  // absence declines at no cost — a healthy lane's awaiting shares never
  // reach the plan read (the byte-identical floor, P10); `unitCompleted`
  // stays the one predicate that decides, as for both sibling arms.
  async function reconcileContinuations(): Promise<string[]> {
    const lines: string[] = []
    for (const entry of entries) {
      const booking = entry.booking
      const receipt = booking?.receipt
      if (receipt?.kind !== "landed" || booking?.outcome !== "ended") continue
      if (lastLanded(entry.grant.unit) !== entry) continue
      const plain = receipt.continuation === undefined && receipt.closeCommit === undefined && receipt.closed === undefined &&
        receipt.parked === undefined && entry.grant.kind !== "distill" && entry.grant.kind !== "synthesize"
      if (!receipt.continuation && !plain) continue
      if (plain && !(await Bun.file(join(dir, taskStatePaths(entry.grant.unit).complete)).exists())) continue
      if (await unitCompleted(entry.grant.unit, entry.grant.kind)) {
        await book(entry, { ...booking, receipt: { ...receipt, continuation: undefined, closed: "person" } })
        const line = `ℹ re-derived ${entry.grant.id} on ${entry.grant.unit} — the unit reads done in the durable record (the person's completion); the ${receipt.continuation ? "continuation claim" : "landed share's claim"} ended, the unit closed without a verify share`
        lines.push(line)
        reconciliationLines.push(line)
        log(line)
        continue
      }
      if (!receipt.continuation) continue
      const { handoff } = taskDocPaths(entry.grant.unit)
      const text = await gitRead(dir, "show", `HEAD:${handoff}`).catch(() => "")
      if (handoffStatus(text) === "continue") continue
      await book(entry, { ...booking, receipt: { ...receipt, continuation: undefined } })
      const line = `ℹ re-derived ${entry.grant.id} on ${entry.grant.unit} — the amended handoff no longer reads a continue status (the person's act); the share's work stands whole and the verification follows`
      lines.push(line)
      reconciliationLines.push(line)
      log(line)
    }
    return lines
  }

  // The completed unit's booked report (plans/0350 D2): the person's
  // completion is a real exit for a refused report. Measured on the estate
  // (one lane's unit, sitting 33) and on the committed tree: a report
  // booked `ended` and refused at the landing guard — HEAD moved by the
  // person's own commit inside the window, a non-execute kind — left the
  // booking receiptless, and after the person completed the unit every
  // wire act answered the same refusal or the settlement wait, the lane's
  // next units behind it; the person's forced arm named a retry that
  // could not succeed. The class is
  // the one shape of which "nothing of this share is in history" holds by
  // construction, no walk and no guess (P12): a booking that never staged —
  // no `intent`, and so no `landing` or `close`, both of which book beside
  // one. A staged booking may have landed behind the person's commit and is
  // never this sweep's (0339's and 0342's standing residuals: the head
  // witness books a landed share whose commit is HEAD; the crashed landing
  // above a person commit keeps the order). Landing-checked twice over: the
  // gate itself, and the guard — a sweep writes the ledger alone, never the
  // tree or history, so it books only what the settlement provably cannot
  // land (`landingGuard`, the settlement's own question), and leaves a
  // booking the guard admits to the settlement (a claim, the pair's retry,
  // the reconcile operation): nothing is pre-empted that could still land
  // (P20 — 0339's execute class, the doc tier's landing, the zero-write
  // floor). The record's read is the completion arm's own (`unitCompleted`,
  // 0287's predicate) behind its completion file's existence (the no-cost
  // decline `reconcileContinuations` uses — a healthy pending report never
  // reaches the plan read); the boundary's unit reads its phases index
  // alone. The booking is the reconciled receipt (0287's kind — the ledger's
  // claim ended; it asserts no share, and here that is the truth), the
  // provenance the person's completion; the holder's first accepted note
  // stands (0249 D1), the cause appended as the without-landing re-booking
  // appends its reason (0292). Each booking logs its finding (P8), and the
  // line names the leftover: the share's uncommitted edits are the person's
  // now — the cleanTree gate names them at the next claim.
  function neverStagedPending(entry: Entry): EndedBooking | undefined {
    const booking = entry.booking
    if (booking?.outcome !== "ended" || booking.receipt || booking.intent !== undefined) return undefined
    return booking
  }

  async function recordReadsDone(entry: Entry): Promise<boolean> {
    if (entry.grant.kind !== "distill" && !await Bun.file(join(dir, taskStatePaths(entry.grant.unit).complete)).exists()) return false
    return unitCompleted(entry.grant.unit, entry.grant.kind)
  }

  async function completedOnRecord(entry: Entry | undefined): Promise<{ entry: Entry; booking: EndedBooking } | undefined> {
    if (entry === undefined) return undefined
    const booking = neverStagedPending(entry)
    if (booking === undefined || !await recordReadsDone(entry)) return undefined
    return { entry, booking }
  }

  // The booking's one writer: `settle`'s refusal (the cause the refusal's
  // own), this sweep (the guard's), the reconcile operation (through the
  // settlement it runs).
  async function completeBookedReport(entry: Entry, booking: EndedBooking, cause: string): Promise<{ receipt: ReconciledReceipt; line: string }> {
    const receipt: ReconciledReceipt = { kind: "reconciled", by: "person-completion" }
    const reason = `reconciled: the unit reads done in the durable record (the person's completion); the report never landed — nothing of it was staged or committed; the settlement refused: ${cause}`
    await book(entry, { outcome: "ended", note: booking.note ? `${booking.note} (${reason})` : reason, receipt })
    const line = `ℹ reconciled the booked report ${entry.grant.id} on ${entry.grant.unit} — the unit reads done in the durable record (the person's completion); the report never landed and books without landing. The share's uncommitted edits, if any stand in the tree, are the person's to commit, restore or discard — the next claim names them`
    reconciliationLines.push(line)
    log(line)
    return { receipt, line }
  }

  // The guard's question asked without the settlement: the refusal the
  // settlement would meet at HEAD, or undefined where it may proceed. The
  // lane checkout is read where it stands (never opened or repaired here —
  // a checkout git cannot read declines to the settlement's own answer).
  async function guardRefusal(entry: Entry, booking: EndedBooking): Promise<string | undefined> {
    const checkout = entry.worktree?.established ? executorWorkspacePath(dir, entry.worktree) : dir
    const read = await git(checkout, ["rev-parse", "HEAD"])
    if (read.code !== 0) return undefined
    const head = read.out.trim()
    const base = booking.parent ?? (entry.scope && !entry.worktree ? head : entry.base)
    const guard = await landingGuard(entry, booking, checkout, head, base)
    if ("base" in guard) return undefined
    return guard.cause === OUTSIDE_SETTLED_SHARES ? guard.cause : `HEAD moved outside the booked share since its booked base ${base.slice(0, 7)}. ${guard.cause}`
  }

  async function reconcileCompletedReports(): Promise<string[]> {
    const lines: string[] = []
    for (const entry of entries) {
      const booking = await completedOnRecord(entry)
      if (booking === undefined) continue
      const refusal = await guardRefusal(entry, booking.booking)
      if (refusal === undefined) continue
      lines.push((await completeBookedReport(entry, booking.booking, refusal)).line)
    }
    return lines
  }

  // The isolation walk's one home (0274, 0264-03's fix — 0132 D2's
  // sealedChannelCheck person-amendment class mirrored into the isolation
  // walk 0253 ruled): every commit on the walked first-parent chain since
  // the booked base must be a settled coordinator write — a booked share,
  // close or landing, exactly as the `known` table records it — or a
  // **person amendment**: a plain (non-merge) commit whose message's trailer
  // block carries no driver stage (`driverStage` — the wall's own
  // classifier; every road the coordinator commits through stamps
  // `Auto-Stage`, the person's direct commits never do). An amendment is
  // logged (the line at the exit, P8 — a finding that teaches what it saw,
  // never a block) and the walk continues past it — the anchor re-based
  // over the person's commit, the lane unwedged (P2: the person's acts are
  // legitimate; P20: in-flight work kept). Everything else still blocks
  // conservatively (P12): a commit in the driver's grammar the walk did not
  // book (a share outside this ledger, a forged trailer) is terminal
  // divergence, a merge is structure the walk cannot read (a booked landing
  // alone passes as one), and an unreadable history fails the walk. Returns
  // the amendments passed (full shas — the log line and the review command
  // shorten them, the landing-base class below reads their paths; [] over
  // the exactly-booked chain), undefined on divergence — the callers'
  // blocked answers byte-identical to the pre-class walk.
  async function settledChain(at: string, base: string, head: string): Promise<string[] | undefined> {
    if (base === head) return []
    const known = new Map<string, boolean>()
    for (const { booking, worktree } of entries) {
      const receipt = booking?.receipt
      if (receipt?.kind === "landed") {
        if (!worktree) known.set(receipt.commit, false)
        if (receipt.closeCommit) known.set(receipt.closeCommit, false)
        if (receipt.landingCommit) known.set(receipt.landingCommit, true)
      }
    }
    const read = await git(at, ["rev-list", "--first-parent", "--parents", `${base}..${head}`])
    if (read.code !== 0) return undefined
    const links = read.out.trim().split("\n")
    const amendments: string[] = []
    let current = head
    for (const link of links) {
      const [commit, parent, merge, extra] = link.split(" ")
      if (commit !== current || !parent || extra) return undefined
      if (known.get(commit) !== Boolean(merge)) {
        // The class's bound: the person's own plain commits only. A merge
        // rides a second parent's whole history — unreadable structure; and
        // a commit carrying the driver's stage grammar outside the ledger
        // is driver-family divergence, never the person's act.
        const body = merge ? undefined : await git(at, ["show", "-s", "--format=%B", commit])
        if (body === undefined || body.code !== 0 || driverStage(body.out) !== undefined) return undefined
        amendments.push(commit)
      }
      current = parent
    }
    if (current !== base) return undefined
    if (amendments.length) {
      log(
        `ℹ the isolation walk passed ${amendments.length} person amendment(s) since ${base.slice(0, 7)} (${amendments.map((sha) => sha.slice(0, 7)).join(", ")}) — ` +
          `commit(s) with no driver stage trailer, the person's direct acts; review them: git log --oneline ${base.slice(0, 7)}..${head.slice(0, 7)}`,
      )
    }
    return amendments
  }

  // Every intervening commit must be a settled coordinator write or a
  // bounded person amendment (0274). A ref rewrite, merge, a driver-grammar
  // commit outside the ledger, or a neighbor with an unsettled result may
  // not be used to move a lease's landing baseline.
  async function knownHead(base: string, head: string): Promise<boolean> {
    return (await settledChain(dir, base, head)) !== undefined
  }

  // The landing base over person amendments (0339, the estate's field record
  // 0337 finding 2): a booked report whose checkout HEAD moved off the
  // grant-time base by the person's direct commits alone. Measured on igb
  // T-068 — the fence refused a share's first replay, the person's lawful
  // scope amendment then committed inside the booked window, and from that
  // instant every act that ran the settlement answered the HEAD guard
  // (`actor:person`, "retrying cannot fix it") while no sweep and neither
  // reconcile arm reached the entry: only an estate-side history move
  // released the lane. 0274 declined this re-basing for "the booking's
  // commit identity" — a premise true of the STAGED booking alone (tree and
  // parent booked ahead of the hooked commit): a booking that never staged
  // holds no commit identity to rewrite. The class the walk passes between
  // shares already lands inside a same-tree scoped share's window (the doc
  // tier's base is HEAD, its check the walk — measured on the pre-fix
  // tree); the exact-base tiers — the worktree lane and the serial floor —
  // stood off it for a structural reason, never a ruled one.
  // The class is the measured one, bounded four ways (P12, P21): the
  // never-staged booking (no `intent`); the execute kind alone (its landing
  // is judged afterward by the token-distinct verify over the range from
  // the claim-time base, the person's commits inside it — P3; a kind whose
  // share IS the judgment, or that is terminal, keeps the refusal); the
  // walk's class alone (`settledChain`, the one home — a merge, a forged
  // trailer and a rewritten history stay divergence); and every path the
  // amendments changed outside the grant's write surface (`permitted`, the
  // fence's one predicate — the share's commit and the person's commits
  // touch disjoint paths by construction). Admitted, the base re-derives to
  // HEAD and the settlement proceeds exactly as over an unmoved HEAD: the
  // fence judges the holder's own dirt, the share commits onto the person's
  // commits, and `parent` — booked where it always was, at the staging —
  // records the truth (P6: nothing persisted at the recognition; P20:
  // nothing reset, the person's commits and the holder's share both kept).
  // The entry's own `base` stays the claim-time one: the charter's range.
  // Refused, the cause returns to the caller's letter, which names the
  // order the field's recovery measured (the walk's own line already
  // logged the amendments it passed; a surface refusal logs its finding).
  async function landingBase(entry: Entry, booking: EndedBooking, checkout: string, head: string, base: string): Promise<{ base: string } | { cause: string }> {
    if (booking.intent !== undefined) return { cause: "The share's staged tree is booked against that base." }
    if (entry.grant.kind !== "execute") return { cause: "Only an execute share lands over person amendments." }
    const amendments = await settledChain(checkout, base, head)
    if (amendments === undefined) {
      return { cause: "The commits since that base are not all person amendments (a merge, a commit carrying a driver stage trailer the ledger did not book, or a history that does not reach the base)." }
    }
    const surface = new Set<string>()
    for (const commit of amendments) {
      const read = await git(checkout, ["diff-tree", "--no-commit-id", "--name-only", "--no-renames", "-r", "-z", commit])
      if (read.code !== 0) return { cause: "The commits since that base cannot be read." }
      for (const path of read.out.split("\0").filter(Boolean)) if (permitted(entry, path)) surface.add(path)
    }
    if (surface.size) {
      log(
        `⚠ the booked share ${entry.grant.id} on ${entry.grant.unit} declined to land over ${amendments.length} person amendment(s) since ${base.slice(0, 7)} — ` +
          `they touch the share's own write surface (${[...surface].join(", ")}); the refusal names the order`,
      )
      return { cause: `The person amendment(s) since that base touch this share's own write surface: ${[...surface].join(", ")}.` }
    }
    return { base: head }
  }

  // The landing guard's one home (plans/0350): what a booked report meets at
  // HEAD before its tree is judged — the never-staged re-derivation and its
  // refusals above, then the same-tree scoped tiers' walk. `settleShare`
  // asks it first and renders the refusal's letter; the head sweep's
  // completed-report class (`reconcileCompletedReports` below) asks the same
  // question to learn whether a settlement can land at all — one home, two
  // readers, never a second table (P5). The cause is the refusal's own; the
  // two letters differ in shape and stay the callers' to render.
  const OUTSIDE_SETTLED_SHARES = "HEAD moved outside the executor's settled shares."
  async function landingGuard(entry: Entry, booking: EndedBooking, checkout: string, head: string, base: string): Promise<{ base: string } | { cause: string }> {
    if (head !== base) {
      const landing = await landingBase(entry, booking, checkout, head, base)
      if ("cause" in landing) return landing
      base = landing.base
    }
    if (entry.scope && !entry.worktree && !await knownHead(entry.base, base)) return { cause: OUTSIDE_SETTLED_SHARES }
    return { base }
  }

  function siblingDirt(unit: string, path: string, status: string): boolean {
    return (status === "??" || status[0] === " ") &&
      reserved().some((sibling) => !sibling.worktree && sibling.grant.unit !== unit && permitted(sibling, path))
  }

  function reportedChanges(entry: Entry, rows: NonNullable<Awaited<ReturnType<typeof statusEntriesRead>>>) {
    return rows.filter(({ rel, status }) =>
      !(status === "??" && workdirEntry(rel)) && !(entry.scope && !entry.worktree && siblingDirt(entry.grant.unit, rel, status)))
  }

  // A shell word as the refusals render one (plans/0342): bare while it is
  // plain, single-quoted otherwise.
  function shellWord(word: string): string {
    return /^[A-Za-z0-9_.\/-]+$/.test(word) ? word : `'${word.replaceAll("'", "'\\''")}'`
  }

  // The booked tree's restoration (plans/0342, 0287's blocked-booked residual
  // measured): a booking that staged wrote its tree (`git write-tree`) and
  // booked it as `intent` BEFORE the hooked commit, so the tree object outlives
  // whatever the checkout later loses — the holder's work discarded, a crashed
  // landing dropped by the taught order. Measured on the committed tree: the
  // object stands unreachable and whole, and `git restore` over the share's
  // paths reproduces the share byte-exactly, the retry landing it. The staged
  // booking's replay refusals said "Restore them before replaying" and named
  // no move any role could make — the one flavor of the receiptless booking
  // (a refused settlement books no receipt; it holds its scope and the serial
  // reservation) with no person-reachable release the wire taught. Each
  // refusal now renders this clause (P8): the booked tree, the share's paths
  // (the diff from the booked base to the booked tree, read where the tree
  // lives — the top repository, or a nested root at its checkout-relative
  // address `at`) and the command, a literal pathspec per path so nothing
  // beside the share's own rows is touched (P20). The tree's existence is
  // read before it is taught (P12): an object the repository no longer holds
  // is named as lost, never taught; an unreadable base degrades to the tree
  // alone. One git read on the taught path (the diff succeeds only where
  // both the base and the tree read — the existence probe rides its failure
  // alone), none on the healthy path (P10); nothing persisted (P6 — the
  // booked tree is the evidence the staging already wrote); no arm widens
  // and no receipt unreserves (the operation's letter over a booked report
  // is 0339's, unchanged).
  async function bookedTreeTeaching(checkout: string, at: string, base: string | undefined, tree: string): Promise<string> {
    const root = at ? join(checkout, at) : checkout
    const paths = await git(root, ["diff-tree", "--no-commit-id", "--name-only", "--no-renames", "-r", "-z", base || EMPTY_TREE, tree])
    if (paths.code !== 0) {
      const kind = await git(root, ["cat-file", "-t", tree])
      return kind.code === 0 && kind.out.trim() === "tree"
        ? ` — the booked tree ${tree} holds the share`
        : ` — the booked tree ${tree.slice(0, 7)} no longer reads in ${at || "this repository"}, so the share cannot be reproduced from it`
    }
    const pathspecs = paths.out.split("\0").filter(Boolean).map((path) => `':(literal)${path.replaceAll("'", "'\\''")}'`).join(" ")
    return ` — the booked tree ${tree} holds the share: git${at ? ` -C ${shellWord(at)}` : ""} restore --source=${tree} --staged --worktree -- ${pathspecs}`
  }

  // The report settlement's own body (0272 renames it settleShare): the
  // blocked causes are classified at their sites — outsidePerimeter where
  // the remedy is a write no grant kind can make, the plain blocked()
  // where the holder's own remedy stands — and the settle() wrapper below
  // is the one wire boundary that reads the classification.
  async function settleShare(entry: Entry, booking: EndedBooking): Promise<Receipt | SettlementBlocked> {
    if (booking.close) return closeVerified(entry, booking, booking.close)
    const finishShare = async (commit: string, evidence: NonNullable<EndedBooking["intent"]>) => {
      let landingCommit: string | undefined
      const { worktree, grant } = entry
      if (worktree && (evidence.park || evidence.verdict === "pass")) {
        if (!booking.landing) {
          let landing: ExecutorLanding
          try {
            landing = await prepareExecutorLanding(dir, commit)
          } catch (error) {
            return outsidePerimeter(workspaceBlock(error))
          }
          if (!await knownHead(worktree.start, landing.parent)) {
            return outsidePerimeter(blocked("Main HEAD moved outside the executor's settled shares. Inspect the retained lane before retrying."))
          }
          booking = { ...booking, landing }
          entry = await book(entry, booking)
          checkpoint?.("landing-booked")
        }
        try {
          // The merge carries the grant's record too (plans/0352): the
          // landing is a commit the coordinator makes over the grant, and
          // its proof below compares the whole message against the one this
          // call renders from the persisted grant.
          landingCommit = await landExecutorWorkspace(dir, worktree, { id: grant.unit, title: grant.title, policy: policyTrailerLines(grant.policy) }, booking.landing!)
        } catch (error) {
          return outsidePerimeter(workspaceBlock(error))
        }
        checkpoint?.("lane-landed")
      }
      if (evidence.park) {
        const { blocker, previous } = evidence.park
        const recorded = await runtimeParked(dir, entry.grant.unit)
        if (recorded !== blocker) {
          if (recorded !== previous) return outsidePerimeter(blocked("The dependency park record changed outside the booked share."))
          await setParked(dir, entry.grant.unit, blocker)
          checkpoint?.("park-recorded")
        }
        if (worktree) {
          try {
            await removeExecutorWorkspace(dir, worktree, commit)
          } catch (error) {
            return outsidePerimeter(workspaceBlock(error))
          }
        }
        return finish({ kind: "landed", commit, parked: blocker, ...(landingCommit && { landingCommit }) })
      }
      if (evidence.verdict !== "pass") {
        const { verdict, gapCount, continuation } = evidence
        return finish({
          kind: "landed", commit, ...(verdict && { verdict }), ...(gapCount && { gapCount }), ...(continuation && { continuation }),
        })
      }
      const close = landingCommit ? { share: landingCommit, sourceShare: commit } : { share: commit }
      const closing = { ...booking, close }
      return closeVerified(await book(entry, closing), closing, close)
    }
    const finish = async (receipt: Receipt) => {
      await book(entry, { ...booking, receipt })
      return receipt
    }
    // 0308: the actor defaults to the family's table entry (isolation →
    // person — the escalated perimeter arm every outsidePerimeter call
    // carries); the holder-replayable sites (a workspace the holder can
    // restore, a share it can re-land) pass their literal explicitly.
    const blocked = (detail: string, actor: Actor = ACTOR_OF_REASON.isolation): BlockedReport => ({ kind: "blocked", reason: "isolation", actor, detail })
    if (booking.landing && booking.intent) {
      const { share } = booking.landing
      const witness = await gitRead(dir, "show", "-s", "--format=%P%n%T%n%B", share)
      if (witness !== `${booking.parent ?? entry.base}\n${booking.intent.tree}\n${shareMessage(entry.grant, !!booking.intent.park)}`) {
        return outsidePerimeter(blocked("The lane share no longer matches the booked landing."))
      }
      return finishShare(share, booking.intent)
    }
    const checkout = await openCheckout(entry)
    if (typeof checkout !== "string") return outsidePerimeter(checkout)
    const { grant } = entry
    const head = await gitRead(checkout, "rev-parse", "HEAD")
    let base = booking.parent ?? (entry.scope && !entry.worktree ? head : entry.base)
    // The synthesize settlement (0281): the holder's deliverable is its
    // REPLY at the unit's todo path (the one write surface the fence
    // admits), never a session share — the landing is the construction
    // commit itself. The branch precedes the generic head-mismatch check
    // because the construction commit IS the legitimate head move.
    if (grant.kind === "synthesize") return settleSynthesis(entry, booking, checkout, head, base)
    if (head !== base) {
      const witness = await gitRead(checkout, "show", "-s", "--format=%P%n%T%n%B", head)
      if (booking.intent && witness === `${base}\n${booking.intent.tree}\n${shareMessage(grant, !!booking.intent.park)}` &&
          await nestedWitnesses(checkout, grant, booking.intent)) {
        return finishShare(head, booking.intent)
      }
    }
    // 0339: a never-staged execute booking re-derives its base over the
    // person's amendments; everything else keeps the refusal, the letter
    // naming the cause and the order — the pre-fix letter ("Inspect the
    // commit and executor progress before resuming") named no move, and the
    // field had none short of surgery. plans/0350: the guard itself is one
    // home (`landingGuard`) — this settlement and the head sweep's
    // completed-report class read it alike.
    const guard = await landingGuard(entry, booking, checkout, head, base)
    if ("cause" in guard) {
      const short = base.slice(0, 7)
      // plans/0350 D3 — a booking that never staged carries the person's
      // second exit beside the order: the estate's operators read the order
      // as the only move, and following it led back to the fence (the
      // measured wedge). The completion books that class without landing at
      // the next wire act; a staged booking keeps the order as its release.
      return outsidePerimeter(guard.cause === OUTSIDE_SETTLED_SHARES
        ? blocked(guard.cause)
        : blocked(
          `HEAD moved outside the booked share since its booked base ${short}. ${guard.cause} ` +
            `The share commits only onto that base: set the commit(s) since aside without losing them (a branch or stash of your own), ` +
            `return this branch to ${short} with the share's own uncommitted edits left in place, then retry this report, ` +
            `and bring the set-aside commits back after the share settles — person commits belong between shares, never inside a report window.` +
            (booking.intent === undefined ? completionRemedy(entry.grant.unit, entry.grant.kind) : ""),
        ))
    }
    base = guard.base

    const roots = await repoRoots(checkout)
    // A lane worktree lands as one commit on the main tree, so a repository
    // created inside the lane cannot ride its landing (0258 — the one root
    // check the findings adjudicate legitimate). The main tree settles root
    // by root instead, nested first — the posture the push path's unified
    // commit already carries (0073).
    if (entry.worktree?.established && (roots.length !== 1 || roots[0] !== checkout)) {
      return blocked("The executor requires a single repository inside a lane checkout.")
    }
    let status = await workspaceStatus(checkout, roots)
    if (!status) return outsidePerimeter({ kind: "blocked", reason: "commitFailed", actor: "person", detail: "Git status is unreadable. Inspect the index before replaying." })
    const { gaps, handoff } = taskDocPaths(grant.unit)
    let changes = [...reportedChanges(entry, status), ...await ignoredArtifactRows(checkout, grant, status)]
    const rejected = changes.filter(({ rel, status }) =>
      !permitted(entry, rel) && !(booking.retireGaps && rel === gaps && /^[ D]{2}$/.test(status))
    )
    if (rejected.length) {
      const detail = `Resolve out-of-scope edits before replaying: ${rejected.map(({ rel }) => rel).join(", ")}.`
      return neverSetRows(rejected) ? outsidePerimeter(blocked(detail)) : blocked(detail, "executor")
    }
    const handoffOnly = changes.length === 1 && changes[0]!.rel === handoff
    let continuation: true | undefined
    let park: NonNullable<EndedBooking["intent"]>["park"]
    let artifact: { path: string; text: string } | undefined
    // The handoff-status arm is the task kinds' channel (0277: a distill
    // share's deliverable is the handover document alone — the push
    // distillation is a one-shot bypass session with no Status-line
    // semantics, so the kind never reads a task handoff).
    if (grant.kind !== "verify" && grant.kind !== "distill" && changes.some(({ rel }) => rel === handoff)) {
      const text = await Bun.file(join(checkout, handoff)).text().catch(() => "")
      const blocker = parkDirective(text)
      if (blocker && grant.kind === "execute") {
        const plan = await readExecutorParkPlan(dir)
        const task = plan?.tasks.find(({ id }) => id === grant.unit)
        if (!plan || !task) return blocked("The parked task is outside the current phase.")
        const check = await parkCheck(checkout, plan, task, blocker)
        if (check.type !== "ok") return {
          kind: "blocked", reason: "commitFailed", actor: "executor",
          detail: check.type === "foreign" ? `${blocker} is outside this phase's index.` : check.problems.join("; "),
        }
        park = { blocker, previous: task.parked }
        artifact = { path: handoff, text }
      } else {
        const status = handoffStatus(text)
        if (text && (!status || blocker)) {
          return { kind: "blocked", reason: "commitFailed", actor: "executor", detail: "The handoff needs a recognized Status line for this step." }
        }
        if (status === "continue") {
          continuation = true
          if (grant.kind === "formulate" && handoffOnly) artifact = { path: handoff, text }
        }
      }
    }
    // A formulation interrupted before writing plan output can land its
    // handoff alone. Any change beside it, or a terminal handoff, still
    // submits the plan to the full collect before staging.
    if (grant.kind === "formulate" && !(continuation && handoffOnly)) {
      const problems = await formulationProblems(dir, grant, base)
      if (problems.length) {
        return { kind: "blocked", reason: "commitFailed", actor: "executor", detail: `the formulation output is invalid: ${problems.join("; ")}` }
      }
    }
    if (grant.kind === "fix" && !continuation && changes.some(({ rel }) => rel !== gaps)) {
      // The old gap list is already durable in the verification commit. Its
      // removal is a driver effect, booked before mutation, so the reverify
      // turn can write identical FAIL evidence as a genuinely new artifact.
      if (!booking.retireGaps) {
        const original = await git(checkout, ["ls-tree", base, "--", gaps])
        if (original.code !== 0 || !original.out) return outsidePerimeter(blocked("The landed fix input is missing from Git."))
        booking = { ...booking, retireGaps: true }
        entry = await book(entry, booking)
      }
      await rm(join(checkout, gaps), { force: true })
      status = await workspaceStatus(checkout, roots)
      if (!status) return outsidePerimeter({ kind: "blocked", reason: "commitFailed", actor: "person", detail: "Git status is unreadable after retiring the gap list." })
      changes = [...reportedChanges(entry, status), ...await ignoredArtifactRows(checkout, grant, status)]
    }
    // plans/0350 D1 — the stale report's retirement, the verify FAIL arm's
    // own driver effect and the fix arm's symmetry above: a `report.md` an
    // earlier verdict landed (a hand-reopened unit's second verification)
    // or a person-class commit adopted between sittings (the estate's
    // record) stays tracked in the unit directory, and the FAIL arm
    // demanding it absent made the share unsettleable — the verifier's own
    // two moves both refused (the gap list beside the report, then the
    // report's deletion inside the share). Measured on the committed tree
    // and on the estate. The report is git's to return (P18 — history holds
    // it), so its removal is the coordinator's effect, booked before the
    // mutation (`retireReport`, the `retireGaps` shape) and staged with
    // the gap list: one verdict artifact stands after the landing (the
    // spec's verify rule, docs/protocol.md). Admitted rows: the report
    // unmodified, or a pure deletion — the holder's own removal is the
    // retirement already done, the smaller rule. A report the share
    // MODIFIED is the holder's uncommitted work on a tracked path, never
    // the driver's to discard (P20): refused below with the letter naming
    // the restore. An untracked report has no history to return to and is
    // never deleted here — the letter names the holder's own removal. A
    // FAIL share without any report enters none of this (the existence
    // probe gates the ls-tree).
    const verifyDocs = taskDocPaths(grant.unit)
    let staleTracked: boolean | undefined
    if (grant.kind === "verify" && changes.some(({ rel }) => rel === verifyDocs.gaps)) {
      const reportRow = changes.find(({ rel }) => rel === verifyDocs.report)?.status
      if (reportRow !== undefined || await Bun.file(join(checkout, verifyDocs.report)).exists()) {
        const tracked = await git(checkout, ["ls-tree", base, "--", verifyDocs.report])
        staleTracked = tracked.code === 0 && !!tracked.out
      }
      if (staleTracked && (reportRow === undefined || reportRow.trim() === "D")) {
        if (!booking.retireReport) {
          booking = { ...booking, retireReport: true }
          entry = await book(entry, booking)
        }
        await rm(join(checkout, verifyDocs.report), { force: true })
        status = await workspaceStatus(checkout, roots)
        if (!status) return outsidePerimeter({ kind: "blocked", reason: "commitFailed", actor: "person", detail: "Git status is unreadable after retiring the stale report." })
        changes = [...reportedChanges(entry, status), ...await ignoredArtifactRows(checkout, grant, status)]
      }
    }
    const paths = changes.map(({ rel }) => rel)
    if (booking.retireGaps && !paths.some((path) => path !== gaps)) {
      return blocked(`The booked fix's changes are missing. Restore them before replaying${booking.intent ? await bookedTreeTeaching(checkout, "", booking.parent, booking.intent.tree) : ""}.`, "executor")
    }
    let verdict: VerifyVerdict | undefined
    let gapCount: number | undefined
    if (grant.kind === "verify") {
      const { report, gaps } = taskDocPaths(grant.unit)
      const [reportText, gapText] = await Promise.all([
        Bun.file(join(checkout, report)).text().catch(() => ""),
        Bun.file(join(checkout, gaps)).text().catch(() => ""),
      ])
      // plans/0350 D1 — the retired report's own deletion row rides beside
      // the gap list and is judged as none of the share's artifacts: the
      // settlement still lands exactly one verdict artifact.
      const reportRow = changes.find(({ rel }) => rel === report)?.status
      const retired = booking.retireReport === true && (reportRow === undefined || reportRow.trim() === "D")
      const settled = retired ? paths.filter((path) => path !== report) : paths
      if (settled.length === 1 && settled[0] === report &&
          parseResult(reportText)?.type === "pass" && docShapeProblems(reportText, report).length === 0) {
        verdict = "pass"
        artifact = { path: report, text: reportText }
      } else if (settled.length === 1 && settled[0] === gaps && !reportText.trim() &&
          parseResult(gapText)?.type === "fail" && /^### Gap\b/m.test(gapText)) {
        verdict = "fail"
        artifact = { path: gaps, text: gapText }
        gapCount = gapText.split("\n").filter((line) => /^### Gap\b/.test(line)).length
      } else {
        // 0298 (0297's remedy family 2): the refusal names its failing arm —
        // the formulate collect's naming standard, every detail the holder's
        // own remedy. The judgment itself is unchanged.
        // plans/0350 D1/D3 — a stale report the retirement did not take
        // (untracked, or tracked and modified by the share) is named with
        // its move: never "writes the gap list alone" alone.
        const stale = paths.includes(report) && paths.includes(gaps) ? staleReportLetter(report, staleTracked === true) : undefined
        const problems: string[] = []
        const single = settled.length === 1 ? settled[0]! : undefined
        if (!settled.length) {
          problems.push("the share changed nothing — write the report (PASS) or the gap list (FAIL)")
        } else if (single !== report && single !== gaps) {
          problems.push(`the share changed ${paths.join(", ")} — exactly one artifact settles, the report (PASS) or the gap list (FAIL), never both`)
          if (stale !== undefined) problems.push(stale)
        } else if (single === report) {
          if (parseResult(reportText)?.type !== "pass") {
            problems.push(`${report} carries no \`Result: PASS\` line — the machine-read verdict is a line \`Result: PASS\`, the last \`Result:\` line governing`)
          }
          problems.push(...docShapeProblems(reportText, report))
        } else {
          if (reportText.trim()) problems.push(staleReportLetter(report, staleTracked === true))
          if (parseResult(gapText)?.type !== "fail") {
            problems.push(`${gaps} carries no \`Result: FAIL\` line — the machine-read verdict is a line \`Result: FAIL <one-sentence reason>\``)
          }
          if (!/^### Gap\b/m.test(gapText)) {
            problems.push(`${gaps} carries no \`### Gap\` heading — each countable gap is one \`### Gap\` heading`)
          }
        }
        return { kind: "blocked", reason: "commitFailed", actor: "executor", detail: `the verification output is invalid: ${problems.join("; ")}` }
      }
    }
    if (!paths.length) {
      if (booking.intent) return blocked(`The booked share's changes are missing. Restore them before replaying${await bookedTreeTeaching(checkout, "", booking.parent, booking.intent.tree)}.`, "executor")
      return finish({ kind: "without-landing", reason: "zero-write" })
    }
    // The distillation output's collect (0277): grammars alone, ahead of any
    // staging and past the zero-write answer (a share that wrote nothing has
    // no output to judge — the formulate precedent's zero-write floor). The
    // share lands only over a handover document that passes the same
    // mechanical checks the push collect enforces; replayable by
    // classification (the holder's remedy is rewriting its own document),
    // the plain blocked answer — 0272's ladder.
    if (grant.kind === "distill") {
      const problems = await distillationProblems(checkout, grant)
      if (problems.length) {
        return { kind: "blocked", reason: "commitFailed", actor: "executor", detail: `the handover distillation is invalid: ${problems.join("; ")}` }
      }
    }
    // The audit output's collect (0278): grammars alone, in the distill
    // placement — past the zero-write answer (a share that wrote nothing
    // has no adjudication to judge) and ahead of any staging. The share
    // lands whatever the verdict (the no-fix rule: a FAIL finding is the
    // person's, routed at the round's close, never a repair input here);
    // replayable by classification (the holder's remedy is rewriting its
    // own document), the plain blocked answer — 0272's ladder.
    if (grant.kind === "audit") {
      const problems = await auditProblems(checkout, grant)
      if (problems.length) {
        return { kind: "blocked", reason: "commitFailed", actor: "executor", detail: `the close-audit findings are invalid: ${problems.join("; ")}` }
      }
    }

    // Stage and prove every repository root that carries observed changes
    // (0258): each root stages its own rows and the staged set must name
    // exactly the rows observed there — the single-root settlement's
    // complete-staged-set proof, per root. Nested roots commit deepest-first
    // beneath the top repository's share (repoRoots' order, the unified
    // commit's own — 0073), which alone the booking's tree witnesses.
    const bookedRoots = booking.intent?.nested ?? []
    const claimedRows = new Set(changes.map(({ rel }) => rel))
    const shares: { root: string; prefix: string; base: string; tree: string; staged: string[] }[] = []
    for (const root of roots) {
      const prefix = relative(checkout, root).replaceAll("\\", "/")
      const rows = changes.filter(({ rel }) => claimedRows.has(rel) && (prefix === "" || rel.startsWith(`${prefix}/`)))
      for (const { rel } of rows) claimedRows.delete(rel)
      if (!rows.length) continue
      const rootBase = root === checkout ? base : await headOf(root)
      const literal = ({ rel }: { rel: string }) => `:(literal)${prefix ? rel.slice(prefix.length + 1) : rel}`
      const stage = rows.filter(({ status }) => status[1] !== " " && status !== "!!").map(literal)
      const shadowed = rows.filter(({ status }) => status === "!!").map(literal)
      if (stage.length) await gitRead(root, "add", "-A", "--", ...stage)
      if (shadowed.length) await gitRead(root, "add", "-f", "--", ...shadowed)
      const rootTree = await gitRead(root, "write-tree")
      const diff = await git(root, ["diff-tree", "--no-commit-id", "--name-only", "--no-renames", "-r", "-z", rootBase || EMPTY_TREE, rootTree])
      const staged = diff.out.split("\0").filter(Boolean)
      const observed = new Set(rows.map(({ rel }) => (prefix ? rel.slice(prefix.length + 1) : rel)))
      if (diff.code !== 0 || staged.some((path) => !observed.has(path) ||
          (!permitted(entry, prefix ? `${prefix}/${path}` : path) && !(booking.retireGaps && prefix === "" && path === gaps)))) {
        return outsidePerimeter(blocked("The staged tree contains an unverified path. Inspect the index before replaying."))
      }
      if (root !== checkout) {
        const record = bookedRoots.find((item) => item.root === prefix)
        if (booking.intent && (!record || record.base !== rootBase || record.tree !== rootTree)) {
          return blocked(`The workspace no longer matches the booked share. Restore its contents before replaying${record ? await bookedTreeTeaching(checkout, record.root, record.base, record.tree) : ""}.`, "executor")
        }
      }
      shares.push({ root, prefix, base: rootBase, tree: rootTree, staged })
    }
    const top = shares.find((share) => share.root === checkout)
    if (!top) {
      if (booking.intent) return blocked(`The booked share's changes are missing. Restore them before replaying${await bookedTreeTeaching(checkout, "", booking.parent, booking.intent.tree)}.`, "executor")
      return blocked("The share's landing anchors the target repository's own commit; a settlement that changes only nested repositories cannot witness one. Include a top-repository path such as the unit's handoff.", "executor")
    }
    const tree = top.tree
    for (const record of bookedRoots) {
      if (shares.some((share) => share.prefix === record.root)) continue
      // A booked nested root with no observed rows at replay: its commit
      // must already sit witnessed at the root's HEAD, else its booked
      // changes vanished (0258).
      const root = join(checkout, record.root)
      const head = await headOf(root)
      const witness = head ? await gitRead(root, "show", "-s", "--format=%P%n%T%n%B", head) : ""
      const messageText = shareMessage(grant, !!booking.intent?.park)
      const expected = record.base ? `${record.base}\n${record.tree}\n${messageText}` : `${record.tree}\n${messageText}`
      if (head === record.base || witness !== expected) {
        return blocked(`The booked share's changes are missing. Restore them before replaying${await bookedTreeTeaching(checkout, record.root, record.base, record.tree)}.`, "executor")
      }
    }
    if (booking.intent && (tree !== booking.intent.tree || verdict !== booking.intent.verdict || gapCount !== booking.intent.gapCount || continuation !== booking.intent.continuation || park?.blocker !== booking.intent.park?.blocker || park?.previous !== booking.intent.park?.previous)) {
      return blocked(`The workspace no longer matches the booked share. Restore its contents before replaying${await bookedTreeTeaching(checkout, "", booking.parent, booking.intent.tree)}.`, "executor")
    }
    if (booking.retireGaps) {
      const retired = await git(checkout, ["ls-tree", tree, "--", gaps])
      const work = shares.some((share) => share.staged.some((path) => share.root !== checkout || path !== gaps))
      if (retired.code !== 0 || retired.out || !work) {
        return blocked("The staged fix must include work and retire the previous gap list.", "executor")
      }
    }
    // plans/0350 D1 — the retirement proved the way the fix proves its own:
    // the staged tree carries no report once the FAIL verdict retires it (the
    // facet's reader beside the arm; the gap list is the unit's one standing
    // verdict artifact after the landing).
    if (booking.retireReport && verdict === "fail") {
      const retired = await git(checkout, ["ls-tree", tree, "--", verifyDocs.report])
      if (retired.code !== 0 || retired.out) {
        return blocked("The staged verification must retire the stale report beside the gap list.", "executor")
      }
    }
    if (artifact) {
      const stagedArtifact = await git(checkout, ["show", `${tree}:${artifact.path}`])
      if (stagedArtifact.code !== 0 || !sameDocument(stagedArtifact.out, artifact.text)) {
        return blocked("The staged verdict or handoff differs from the evidence read on disk.", "executor")
      }
    }
    if (!top.staged.length) return finish({ kind: "without-landing", reason: "zero-write" })
    const nestedEvidence = shares.filter((share) => share.root !== checkout).map(({ prefix, base, tree }) => ({ root: prefix, base, tree }))
    const evidence: NonNullable<EndedBooking["intent"]> = { tree, verdict, gapCount, continuation, park, ...(nestedEvidence.length ? { nested: nestedEvidence } : {}) }
    if (!booking.intent) {
      booking = { ...booking, parent: base, intent: evidence }
      entry = await book(entry, booking)
    }
    // Verify the complete staged set before the hooked commit, then prove the
    // resulting parent, tree, and operation identity before recording success.
    const commitMessage = shareMessage(grant, !!park)
    for (const share of shares) {
      const specs = share.staged.map((path) => `:(literal)${path}`)
      const committed = await git(share.root, [...await identityArgs(share.root), "commit", "-m", commitMessage, "--", ...specs])
      if (committed.code !== 0) {
        return { kind: "blocked", reason: "commitFailed", actor: "person", detail: committed.err.trim() || committed.out.trim() }
      }
      if (share.root !== checkout) checkpoint?.("nested-committed")
    }
    checkpoint?.("committed")
    let landed = ""
    for (const share of shares) {
      const head = await headOf(share.root)
      // gitRead trims its output, so a session-created root's parentless
      // first commit compares without the leading blank line (0258).
      const witness = head ? await gitRead(share.root, "show", "-s", "--format=%P%n%T%n%B", head) : ""
      const expected = share.base ? `${share.base}\n${share.tree}\n${commitMessage}` : `${share.tree}\n${commitMessage}`
      if (!head || witness !== expected) {
        return outsidePerimeter(blocked("The new commit differs from the booked share. Inspect Git history before resuming."))
      }
      if (share.root === checkout) landed = head
    }
    return finishShare(landed, evidence)
  }

  // The synthesize share's settlement (0281): the push constructor
  // one-shot's mechanical ladder, judged here over the reply channel —
  // parse (the strict delimiters), validate (checkSynthesisReply: the
  // ledger grammar, the seeded sequence, the quote anchoring — the same
  // checks the push loop ran, one home), compose (renderFormulationTodo's
  // synthesis shape, the guarantee gate's throw a blocked problem — the
  // push's retry cause is the holder's remedy), land (the driver restores
  // the channel to the booked floor, then constructFormulation writes and
  // commits the composed todo under the phase-synthesize stage). Every
  // problem is replayable (the holder rewrites its reply, a write inside
  // its own one admitted path), so the plain blocked answer — 0272's
  // ladder, the details teaching the remedy. The crash windows: a
  // construction already landed books the same commit (the witness below);
  // a crash between the restore and the commit voids the attempt honestly
  // (the zero-write floor, the floor standing again for a fresh claim).
  async function settleSynthesis(entry: Entry, booking: EndedBooking, checkout: string, head: string, base: string): Promise<Receipt | SettlementBlocked> {
    const { grant } = entry
    const finish = async (receipt: Receipt) => {
      await book(entry, { ...booking, receipt })
      return receipt
    }
    // 0308: commitFailed's family default is person (the git-mechanical
    // arm); the reply-channel refusals the holder corrects pass executor.
    const blocked = (detail: string, actor: Actor = ACTOR_OF_REASON.commitFailed): BlockedReport => ({ kind: "blocked", reason: "commitFailed", actor, detail })
    const todo = taskStatePaths(grant.unit).pending
    // A prior settlement's construction already landed: the witness is the
    // commit's own shape — the booked parent beside the construction's
    // subject and stage (nothing else commits between the report and the
    // replay; the coordinator holds the lock).
    if (head !== base) {
      const witness = await gitRead(checkout, "show", "-s", "--format=%P%n%B", head)
      // The witness shape: the parent line first (`%P`), the body (`%B`)
      // opening with the construction's own subject.
      const subject = witness.split("\n")[1] ?? ""
      if (!witness.startsWith(`${base}\n`) || driverStage(witness) !== "phase-synthesize" || !subject.startsWith("PLAN formulate")) {
        return outsidePerimeter(blocked("HEAD moved outside the booked synthesis construction."))
      }
      return finish({ kind: "landed", commit: head })
    }
    // Out-of-scope edits beside the reply channel refuse exactly as the
    // standing settlement does (the fence admits only the todo path).
    const status = await workspaceStatus(checkout)
    if (!status) return outsidePerimeter({ kind: "blocked", reason: "commitFailed", actor: "person", detail: "Git status is unreadable. Inspect the index before replaying." })
    const dirt = status.filter(({ rel, status: row }) => !(row === "??" && workdirEntry(rel)))
    const rejected = dirt.filter(({ rel }) => rel !== todo)
    if (rejected.length) {
      const detail = `Resolve out-of-scope edits before replaying: ${rejected.map(({ rel }) => rel).join(", ")}.`
      // 0308: the arms split their addressee — the holder can revert its own
      // out-of-scope edits and re-report; a never-set row is the person's.
      return neverSetRows(rejected)
        ? outsidePerimeter({ kind: "blocked", reason: "isolation", actor: "person", detail })
        : { kind: "blocked", reason: "isolation", actor: "executor", detail }
    }
    if (!dirt.some(({ rel }) => rel === todo)) return finish({ kind: "without-landing", reason: "zero-write" })
    // The reply, read off the channel before anything touches it.
    const replyText = await Bun.file(join(checkout, todo)).text().catch(() => undefined)
    if (replyText === undefined) return blocked(`The reply is missing: rewrite ${todo} with the prescribed reply shape, then re-report.`, "executor")
    // The landing's first act restores the channel to the booked floor —
    // the session's write is the channel, never the document, and every
    // derivation below (the assembly, the plan loads) reads the clean
    // tree — then the reply is parsed, validated through the shared
    // derivation and composed; the standing construction path commits the
    // composed todo under the phase-synthesize stage. A crash between the
    // restore and the commit voids the attempt honestly (the zero-write
    // floor; the floor stands again for a fresh claim).
    const restore = await git(checkout, ["restore", "--source", base, "--", `:(literal)${todo}`])
    if (restore.code !== 0) return blocked(restore.err.trim() || "The reply channel could not be restored to the booked floor.", "operator")
    const composed = await composeSynthesizedTodo(checkout, replyText)
    if (composed.kind === "unavailable") {
      // plans/0321 A2: the composition cannot render — the round's index
      // records a mode the project cannot load. The person's cause, never the
      // holder's (the reply is not judged): the report boundary's own
      // person-necessary arm, the escalated family default, so the wrapper
      // names that retrying cannot fix it. The reply was consumed like any
      // other: the holder rewrites it once the mode loads again.
      return outsidePerimeter(
        blocked(
          `the round's mode does not load, so the reply cannot be composed: ${composed.problem}. ` +
            `The submitted reply was consumed and ${todo} was restored; once the mode loads again, write the reply at ${todo}, then retry the original report.`,
        ),
      )
    }
    if (composed.kind === "problems") {
      return blocked(`the synthesis reply is invalid: ${composed.problems.join("; ")}. The submitted reply was consumed and ${todo} was restored. Write the complete corrected reply at ${todo}, then retry the original report.`, "executor")
    }
    const construction = composed.construction
    // The construction commit carries the synthesize grant's record
    // (plans/0352) — the composition the holder's brief was rendered under,
    // beside the document's own `Policy-<Layer>` stamps the construction
    // writes: two compositions, two records, one commit (the stamps are the
    // settlement's derivation — plans/0351; the trailer is the grant's).
    const landedDoc = await constructFormulation(checkout, construction.phase, construction.todo, {
      ...construction.record,
      ...(grant.policy !== undefined ? { commitPolicy: policyTrailerLines(grant.policy) } : {}),
    })
    if (landedDoc.type === "dirty" || landedDoc.type === "unreadable") {
      return blocked(`the construction's entry gate refused: ${landedDoc.files.join(", ")}`)
    }
    if (landedDoc.type === "failed") {
      // The construction left its write in the worktree; restore the floor
      // so the next attempt starts clean (the reply is consumed either
      // way — a fresh claim re-runs the session over the standing floor).
      await git(checkout, ["restore", "--source", base, "--", `:(literal)${todo}`]).catch(() => undefined)
      return blocked(landedDoc.question, "executor")
    }
    const commit = await gitRead(checkout, "rev-parse", "HEAD")
    return finish({ kind: "landed", commit })
  }

  async function closeVerified(entry: Entry, booking: EndedBooking, intent: CloseIntent): Promise<Receipt | SettlementBlocked> {
    const grant = entry.grant
    const block = (detail: string, actor: Actor = ACTOR_OF_REASON.isolation): BlockedReport => ({ kind: "blocked", reason: "isolation", actor, detail })
    if (grant.kind !== "verify") return outsidePerimeter(block("A close-out has no verification grant."))
    const { unit, index } = grant
    const { pending, complete } = taskStatePaths(unit)
    const { gaps } = taskDocPaths(unit)
    const paths = new Set([pending, complete, index])
    // The close-out's message carries the verify grant's record (plans/0352)
    // — recomputed from the persisted entry for both witnesses below.
    const commitMessage = message(`${unit} done`, { id: unit }, "done", [], `Executor close ${grant.lease}`, policyTrailerLines(grant.policy))
    const finish = async (closeCommit: string): Promise<Receipt> => {
      if (entry.worktree && intent.sourceShare) {
        try {
          await removeExecutorWorkspace(dir, entry.worktree, intent.sourceShare)
        } catch (error) {
          return outsidePerimeter(workspaceBlock(error))
        }
      }
      const receipt = {
        kind: "landed", commit: intent.sourceShare ?? intent.share, verdict: "pass", closeCommit,
        ...(intent.sourceShare && { landingCommit: intent.share }),
      } as const
      await book(entry, { ...booking, receipt })
      return receipt
    }
    const head = await gitRead(dir, "rev-parse", "HEAD")
    if (head !== intent.share) {
      const witness = await gitRead(dir, "show", "-s", "--format=%P%n%T%n%B", head)
      if (intent.tree && witness === `${intent.share}\n${intent.tree}\n${commitMessage}`) return finish(head)
      return outsidePerimeter(block("HEAD moved outside the booked task close-out."))
    }
    const [todo, oldIndex, oldGaps, status] = await Promise.all([
      git(dir, ["show", `${intent.share}:${pending}`]),
      git(dir, ["show", `${intent.share}:${index}`]),
      git(dir, ["show", `${intent.share}:${gaps}`]),
      workspaceStatus(dir),
    ])
    if (oldGaps.code === 0) paths.add(gaps)
    const unexpected = status ? reportedChanges(entry, status).filter(({ rel }) => !paths.has(rel)) : []
    if (todo.code !== 0 || oldIndex.code !== 0 || !status || unexpected.length) {
      const detail = "Inspect unexpected workspace changes before replaying task close-out."
      return neverSetRows(unexpected) ? outsidePerimeter(block(detail)) : block(detail, "executor")
    }

    const [pendingText, doneText, indexText, gapText] = await Promise.all(
      [pending, complete, index, gaps].map((path) => readFile(join(dir, path), "utf8").catch((error: NodeJS.ErrnoException) => {
        if (error.code !== "ENOENT") throw error
        return undefined
      })),
    )
    const nextIndex = tickedIndex(oldIndex.out, unit)
    const validUnit = (sameDocument(pendingText, todo.out) && doneText === undefined) ||
      (pendingText === undefined && sameDocument(doneText, todo.out))
    if ((gapText !== undefined && (oldGaps.code !== 0 || !sameDocument(gapText, oldGaps.out))) || !validUnit || nextIndex === oldIndex.out || (!sameDocument(indexText, oldIndex.out) && !sameDocument(indexText, nextIndex))) {
      return outsidePerimeter(block("The task documents no longer match the close-out's before or after state."))
    }

    // Post the tick atomically before markDone's idempotent rename and
    // runtime cleanup. Both the original and ticked index are replayable.
    if (indexText !== undefined && !sameDocument(indexText, nextIndex)) {
      const indexFile = join(dir, index)
      await replaceFile(indexFile, tickedIndex(indexText, unit), (await stat(indexFile)).mode & 0o777, file,
        () => checkpoint?.("close-index-written"))
    }
    await markDone({ dir, index }, unit)
    if (oldGaps.code === 0) await rm(join(dir, gaps), { force: true })
    checkpoint?.("closed-files")
    const changed = await workspaceStatus(dir)
    const appeared = changed ? reportedChanges(entry, changed).filter(({ rel }) => !paths.has(rel)) : []
    if (!changed || appeared.length) {
      const detail = "Unexpected workspace changes appeared during task close-out."
      return neverSetRows(appeared) ? outsidePerimeter(block(detail)) : block(detail, "executor")
    }
    const prepare = changed.filter(({ rel, status }) => paths.has(rel) && status[1] !== " ").map(({ rel }) => `:(literal)${rel}`)
    if (prepare.length) await gitRead(dir, "add", "-A", "--", ...prepare)
    const tree = await gitRead(dir, "write-tree")
    const diff = await git(dir, ["diff-tree", "--no-commit-id", "--name-only", "--no-renames", "-r", "-z", head, tree])
    const staged = diff.out.split("\0").filter(Boolean)
    if (diff.code !== 0 || staged.length !== paths.size || staged.some((path) => !paths.has(path)) ||
        (intent.tree && intent.tree !== tree)) {
      return outsidePerimeter(block("The staged task close-out differs from the expected rename and tick."))
    }
    const [stagedDoc, stagedIndex, stagedGaps] = await Promise.all([
      git(dir, ["show", `${tree}:${complete}`]),
      git(dir, ["show", `${tree}:${index}`]),
      git(dir, ["ls-tree", `${tree}`, "--", gaps]),
    ])
    if (stagedGaps.code !== 0 || stagedGaps.out || stagedDoc.code !== 0 || !sameDocument(stagedDoc.out, todo.out) || stagedIndex.code !== 0 || !sameDocument(stagedIndex.out, nextIndex)) {
      return outsidePerimeter(block("The staged task documents differ from the expected rename and tick."))
    }
    if (!intent.tree) {
      booking = { ...booking, close: { ...intent, tree } }
      entry = await book(entry, booking)
    }
    const commit = await git(dir, [...await identityArgs(dir), "commit", "-m", commitMessage, "--", ...staged.map((path) => `:(literal)${path}`)])
    if (commit.code !== 0) return { kind: "blocked", reason: "commitFailed", actor: "person", detail: commit.err.trim() || commit.out.trim() }
    checkpoint?.("closed-commit")
    const landed = await gitRead(dir, "rev-parse", "HEAD")
    const witness = await gitRead(dir, "show", "-s", "--format=%P%n%T%n%B", landed)
    if (witness !== `${intent.share}\n${tree}\n${commitMessage}`) return outsidePerimeter(block("The task close-out commit differs from its booked changes."))
    return finish(landed)
  }

  // The pending-question dedup key's one home (0250's letter; 0272 names
  // it): an unanswered question of the same asker, task and exact text —
  // the holder's own `question` route and the settlement's raise both read
  // this predicate, so a retrying holder's repeated blocked reports and a
  // re-raised settlement answer ride one item while it is pending.
  // The settlement's one wire boundary (0272, amended by 0282's no-ask-channel
  // ruling): both the report route and a successor claim's settlement replay
  // pass through here. The escalation question is gone — the plain `blocked`
  // answer with its remedy is the whole surface, the round waiting until a
  // person looks at the state (the honest cost the order accepts, P2 keeping
  // the person's bracket on documents and ops). The classification's marker
  // still names the person-necessary causes in the detail — the teaching
  // stays, the channel does not.
  async function settle(entry: Entry, booking: EndedBooking): Promise<Receipt> {
    const receipt = await settleShare(entry, booking)
    if (receipt.kind !== "blocked") return receipt
    // plans/0350 D2 — the person's completion is a real exit for a refused
    // report (`reconcileCompletedReports`'s class, at the seat that holds the
    // refusal's own words): the settlement ran first — a share that landed
    // booked its landed receipt through the witness arms above, and a staged
    // booking is never this arm's — and a refusal over a unit the record
    // reads done books the never-staged report without landing. The entry is
    // re-read from the ledger: the settlement may have re-booked it on the
    // way (a retirement facet), and the caller's object is the stale one.
    const current = entries.find((item) => item.grant.lease === entry.grant.lease)
    const completed = await completedOnRecord(current)
    if (completed !== undefined) return (await completeBookedReport(completed.entry, completed.booking, receipt.detail)).receipt
    if (!("escalated" in receipt && receipt.escalated === true)) return receipt
    const { escalated: _, ...report } = receipt
    return { ...report, detail: `${report.detail} The cause is outside this lease's permitted writes — a person must inspect the state; retrying cannot fix it.` }
  }


  function live(entry: Entry, at: number): boolean {
    return !entry.booking && !entry.released && entry.grant.deadline > at
  }

  function leaseWait(entry: Entry): LeaseWait {
    return { kind: "wait", reason: "lease-held", actor: "workflow", deadline: entry.grant.deadline, detail: `Lease held by channel ${entry.holder.channel || "default"} until ${new Date(entry.grant.deadline).toISOString()}.` }
  }

  // The holder mismatch's answer (plans/0344, the estate's holder-mismatch
  // record): a report, release or brief sent under another token or channel
  // over a LIVE lease. The family default above reads "held by channel <the
  // sender's own channel>" addressed `workflow` — true of a lane another
  // channel holds, false of this cause. Measured on the estate: a hub
  // claimed four verify grants under its verifier token and reported under
  // its default token; every report read the hub's own channel named as the
  // holder, waited and retried until the leases lapsed, and the hub
  // concluded the route was broken — 7.52M child tokens unreported, each
  // lapsed lease a spent verification attempt. The grant's holder is the
  // token and channel pair that claimed it (sameHolder), so the move is the
  // sender's — resend under the claiming pair — and the cause splits per
  // site, 0308's own doctrine (the field authoritative per answer):
  // addressed `executor`, no retryAfter (the worker stamps it on
  // workflow-addressed waits alone), the half that differs named — a
  // different token, or this token on another channel — and the token never
  // (the security family's letter). A lease dead at the request keeps the
  // lane-selection answer: the stale-pair arm is the successor's routing.
  function holderMismatchWait(entry: Entry, sender: Holder): LeaseWait {
    const who = sender.token === entry.holder.token ? "this token" : "a different token"
    return {
      kind: "wait", reason: "lease-held", actor: "executor", deadline: entry.grant.deadline,
      detail: `Step ${entry.grant.id} is held by ${who} on channel ${entry.holder.channel || "default"} until ${new Date(entry.grant.deadline).toISOString()}. ` +
        `A grant's holder is the token and channel that claimed it: send this act with that token and channel (ready's menu.leases lists the pairs your token holds).`,
    }
  }

  // A refused renewal's menu row (plans/0344, the same record's heartbeat
  // half): the renewal below skips a pair the sender does not hold, or that
  // is no longer live, in silence — the row names the refusal, the cause its
  // own ledger fact (P7): a live lease under another holder answers the
  // mismatch's move, a dead one the state that ended it. Addressed
  // `executor` — the sender's resend or stop; no retryAfter rides a menu
  // row. The token is never named.
  function renewRefusal(sender: Holder, entry: Entry, at: number): MenuPending[] {
    if (live(entry, at) && sameHolder(entry.holder, sender)) return []
    const channel = entry.holder.channel || "default"
    const end = new Date(entry.grant.deadline).toISOString()
    const detail = !live(entry, at)
      ? `Lease ${entry.grant.id} was not renewed: it is no longer live (${entry.released ? "released" : entry.booking ? "its report is booked" : `it expired at ${end}`}). Stop writing under it; ready's menu.leases lists the pairs this token holds.`
      : `Lease ${entry.grant.id} was not renewed: it is held by ${sender.token === entry.holder.token ? "this token" : "a different token"} on channel ${channel} until ${end}. Send the heartbeat with that token and channel; ready's menu.leases lists the pairs this token holds.`
    return [{ kind: "wait", reason: "not-ready", actor: "executor", detail }]
  }

  function lookup(step: string, lease: string): Entry {
    const entry = entries.find(({ grant }) => grant.id === step && grant.lease === lease)
    if (!entry) throw new ExecutorRequestError("The step and lease pair was never issued.")
    return entry
  }

  // The step id's spent entries: every entry carrying the id its holder did
  // not release while live (0246 D-f — every takeover books an attempt; a
  // release spends none). Two readings of the one list (plans/0349 D2), no
  // counter beside it: the cap counts the entries the person has not handed
  // back, and the grant's `attempt` is the ordinal under its id — history,
  // never reset (a handed-back step's next grant reads the fourth attempt
  // over three entries the record keeps).
  function spentEntries(id: string): Entry[] {
    return entries.filter((entry) => entry.grant.id === id && !entry.released)
  }

  function attempts(id: string): number {
    return spentEntries(id).filter((entry) => entry.handedBack !== true).length
  }

  // plans/0349 D1 — the attempt cap's remedy, one clause for every cap arm
  // (execute, formulate, synthesize, distill and audit at preview's, verify
  // at verification's, fix at fixing's): the stop is the person's, and the
  // line names the person's two moves — the completion, which closes the
  // unit without the share (P3's parenthetical: a unit a person closed is
  // done), or the forced arm's hand-back (D2 below). The boundary's unit
  // (distill) completes by the person's boundary advance, not a done.md.
  function capRemedy(unit: string, kind: Grant["kind"]): string {
    const complete = kind === "distill"
      ? "complete the boundary by hand (the handover written and committed, then the transfer operation)"
      : "complete the unit (its done.md, committed — the unit closes without this share)"
    return `The person's move: ${complete}, or hand the step back with the reconcile operation naming ${unit} — the step is then claimable again.`
  }

  // plans/0350 D3 — the completion clause of the landing guard's letter, for
  // a booking that never staged alone: the person's completion books that
  // class without landing (D2), so the order is one of two moves, never the
  // only one the field read it to be. A staged booking keeps the order as its
  // release — the completion is not its exit (0339's standing residual).
  function completionRemedy(unit: string, kind: Grant["kind"]): string {
    const complete = kind === "distill"
      ? "completes the boundary by hand (the handover written and committed, then the transfer operation)"
      : `completes the unit (${unit}'s done.md, committed)`
    return ` Or the person ${complete} — a booked report over a completed unit books without landing at the next wire act.`
  }

  // plans/0349 D1 — the handover-chain bounds' remedy (0168 D1's terminal,
  // the execute chain at preview's and the fix chain at fixing's): another
  // class from the cap, restored by nothing — the chain is the holder's own
  // `Status: continue` escalation, and the person's channels are the two it
  // already had (0289): the unit's completion, or the handoff's Status line
  // amended to done, which strips the flag at the next wire act and lets the
  // verification follow.
  function chainRemedy(): string {
    return `The person's move: complete the unit (its done.md, committed), or end the continuation — amend the handoff's Status line to done and commit — and the verification follows.`
  }

  function verifyID(unit: string): string {
    const completed = entries.filter(({ grant, booking }) =>
      grant.unit === unit && grant.kind === "verify" && booking?.receipt?.kind === "landed"
    ).length
    return `${unit} verify ${completed + 1}`
  }

  function stepID(step: Candidate): string {
    if (step.kind === "verify") return verifyID(step.unit)
    if (step.kind === "formulate") return `${step.unit} formulate ${entries.filter(({ grant, booking }) => grant.kind === "formulate" && grant.unit === step.unit && booking?.receipt?.kind === "landed").length + 1}`
    if (step.kind === "synthesize") return `${step.unit} synthesize ${entries.filter(({ grant, booking }) => grant.kind === "synthesize" && grant.unit === step.unit && booking?.receipt?.kind === "landed").length + 1}`
    if (step.kind === "distill") return `${step.unit} distill ${entries.filter(({ grant, booking }) => grant.kind === "distill" && grant.unit === step.unit && booking?.receipt?.kind === "landed").length + 1}`
    if (step.kind === "audit") return `${step.unit} audit ${entries.filter(({ grant, booking }) => grant.kind === "audit" && grant.unit === step.unit && booking?.receipt?.kind === "landed").length + 1}`
    const prefix = step.kind === "fix" ? `${step.unit} fix ${step.round}.` : `${step.unit} exec `
    const completed = entries.filter(({ grant, booking }) => grant.id.startsWith(prefix) && booking?.receipt?.kind === "landed").length
    return `${prefix}${completed + 1}`
  }

  async function preview(at: number, last: Entry | null | undefined = entries.at(-1), task?: string, scoped = false): Promise<Decision> {
    if (last && live(last, at)) return leaseWait(last)
    const previous = last?.booking?.receipt
    // A landed distill receipt is terminal for its unit (0277): no verify
    // share follows the distillation (the boundary's content judgment is the
    // person's — the advance's stop and the phase gates), and no close-out
    // rides the coordinator (the completion rename and tick are the apply,
    // the person's transfer). The unit's claim chain ends at the landing.
    // A person-closed landed receipt (0289) joins the closed unit: the sweep
    // booked the person's completion over the share's continuation — or over
    // its plain landing (0338) — the chain ended at the landing, nothing
    // pends and no verify follows (P3's parenthetical: a unit a person closed
    // is done). The wait below therefore stands only over a share whose unit
    // stands open: a closed one is booked closed by the head sweep first.
    const closedUnit = previous?.kind === "landed" && (previous.closeCommit !== undefined || previous.closed === "person" || last?.grant.kind === "distill" || last?.grant.kind === "synthesize")
    // A reconciled receipt is neither settlement-pending nor verifiable
    // (0287): the landed arm below already refuses it — its booking asserts
    // no share — so the wait never fires over a reconciliation.
    if (last?.booking && (!previous || (previous.kind === "landed" && !closedUnit && !previous.continuation && !previous.parked))) {
      return { kind: "wait", reason: "in-flight", actor: "workflow", detail: "The previous share requires settlement or verification." }
    }

    // A failed, expired, or released lease can leave a continuation. Its
    // captured base and scope still govern every retained edit. A formulate
    // share continues like an execute share (0276): its handed-over
    // continuation resumes as the next formulate attempt on the same unit.
    // A distill entry continues the same way (0277): its retained edit — the
    // partial handover document, the family's own write — rides the next
    // attempt on the same phase unit. An audit entry joins them (0278): the
    // audit session is an ordinary whole-task session, its handed-over
    // continuation resuming as the next audit attempt on the same unit.
    // plans/0350 D2 — a follow-up lease the record's completion reconciled
    // (0287's sweep, this ruling's booking over a refused report — the
    // `person-completion` provenance) is the chain's end, not its middle:
    // over a unit the record reads done the wait below named no unit and
    // no move while nothing cleared it (measured on the committed tree for
    // both producers of the state — menus empty, every untargeted claim
    // the wait, the next unit reachable by name alone). The provenance is
    // `pendingFollowUp`'s own key: one predicate at both seats. The forced
    // arm's `person-reconcile` keeps its follow-up standing as ruled
    // (plans/0349).
    if (last && last.grant.kind !== "execute" && last.grant.kind !== "formulate" && last.grant.kind !== "synthesize" && last.grant.kind !== "distill" && last.grant.kind !== "audit" && !closedUnit &&
        !(previous?.kind === "reconciled" && previous.by === "person-completion")) {
      return { kind: "wait", reason: "in-flight", actor: "workflow", detail: "The execute share has advanced to verification." }
    }
    // A reconciled entry is never a continuation (0287): its claim ended —
    // the unbooked-expired-released shapes alone continue (the takeover's
    // designed routing, a successor attempt on the same unit).
    const continuation = last && last.booking?.receipt?.kind !== "landed" && last.booking?.receipt?.kind !== "reconciled" ? last : undefined
    const handedOver = previous?.kind === "landed" && previous.continuation ? last : undefined
    const priorLanded = last && (last.grant.kind === "execute" || last.grant.kind === "formulate" || last.grant.kind === "audit")
      ? entries.findLast(({ grant, booking }) =>
          (grant.kind === "execute" || grant.kind === "formulate" || grant.kind === "audit") && grant.unit === last.grant.unit &&
          booking?.receipt?.kind === "landed"
        )
      : undefined
    const priorHandoff = priorLanded?.booking?.receipt?.kind === "landed" && priorLanded.booking.receipt.continuation ? priorLanded : undefined
    const resumeUnit = (continuation ?? handedOver ?? priorHandoff)?.grant.unit
    const route = task ?? resumeUnit
    const checkout = last && !terminal(last) ? await openCheckout(last) : dir
    if (typeof checkout !== "string") return checkout
    const step = await readExecutorPreview(dir, resumeUnit, route ? { task: route, scoped } : undefined, checkout)
    if (step.kind !== "execute" && step.kind !== "formulate" && step.kind !== "synthesize" && step.kind !== "distill" && step.kind !== "audit") return step
    if (attempts(stepID(step)) >= MAX_ATTEMPTS) {
      return { kind: "blocked", reason: "attemptsExhausted", actor: "person", detail: `${step.unit} has reached the ${MAX_ATTEMPTS}-attempt limit. ${capRemedy(step.unit, step.kind)}` }
    }
    // The admission shape (0258): the target directory must itself be a Git
    // work-tree root — the git-anchored settlement posture (P4). Repositories
    // nested under it are workspace surface inherited from the push path
    // (0073's nested-first unified commit), fenced and settled root by root,
    // never an admission criterion.
    const top = await gitRead(dir, "rev-parse", "--show-toplevel")
    if (top !== dir) {
      return { kind: "blocked", reason: "isolation", actor: "person", detail: "The executor requires the target directory to be its own Git work-tree root." }
    }
    const handoff = handedOver ?? priorHandoff
    if (handoff?.grant.unit === step.unit) {
      const status = await workspaceStatus(checkout)
      const head = await gitRead(checkout, "rev-parse", "HEAD")
      const receipt = handoff.booking?.receipt
      if (!status || receipt?.kind !== "landed" || !(scoped && !handoff.worktree ? await knownHead(receipt.commit, head) : (await settledChain(checkout, receipt.commit, head)) !== undefined) ||
          (!continuation && reportedChanges(handoff, status).length > 0)) {
        return { kind: "blocked", reason: "isolation", actor: "person", detail: "The handed-over workspace must still match the landed share." }
      }
      if (entries.filter(({ grant, booking }) => grant.unit === step.unit &&
          booking?.receipt?.kind === "landed" && booking.receipt.continuation).length >= STEER_CHAIN_BOUND) {
        return { kind: "blocked", reason: "attemptsExhausted", actor: "person", detail: `The execution handover chain reached its bound. ${chainRemedy()}` }
      }
    }
    if (continuation?.grant.unit === step.unit && (!continuation.worktree || continuation.worktree.established)) {
      const status = await workspaceStatus(checkout)
      const head = await gitRead(checkout, "rev-parse", "HEAD")
      if (!status || !(scoped && !continuation.worktree ? await knownHead(continuation.base, head) : (await settledChain(checkout, continuation.base, head)) !== undefined) ||
          reportedChanges(continuation, status).some(({ rel }) => !permitted(continuation, rel))) {
        return { kind: "blocked", reason: "isolation", actor: "person", detail: "The previous attempt's workspace needs inspection before continuation." }
      }
    }
    return step
  }

  // The refused renewals (plans/0344) ride ahead of the person items: the
  // heartbeat request's own answer, read first — every other row the standing
  // derivation's, unchanged (no rows passed: the byte-identical menu).
  async function menu(holder: Holder, at: number, refused: readonly MenuPending[] = []): Promise<Menu> {
    const types = executorTypeCatalog()
    // The pending person items (0282's document-derived re-keying): the
    // admission block's own reading of the documents — a human gate names
    // its gate and document; no store, no replay (P6).
    const admission = await readExecutorAdmissionBlock(dir)
    const pending: MenuPending[] = admission?.kind === "human"
      ? [{ kind: "gate", gate: admission.gate, document: admission.document }]
      : []
    pending.unshift(...refused)
    // The demand rows (0324 D2) follow the gate rows on both arms — read
    // beside the admission, never through it: the admission's first-block
    // order would hold the rows behind a standing gate. One row per open or
    // chartered demand in table order (first-declared first), every malformed
    // row as itself; no table, no rows — the byte-identical floor (P10).
    for (const entry of (await readDemandTable(dir)) ?? []) {
      if ("malformed" in entry) pending.push({ kind: "demand", document: DEMANDS_DOC, ...entry })
      else if (entry.state === "open" || entry.state === "chartered") pending.push({ kind: "demand", document: DEMANDS_DOC, ...entry })
    }
    // 0308: the parked waits ride both menu arms — a holder with live
    // leases reads the same lane state a fresh claimant does.
    const parkPlan = await readExecutorParkPlan(dir)
    const waiting: Menu["waiting"] = parkPlan
      ? parkedWaiting(parkPlan).map(({ id, title, parked }) => ({ unit: id, title, blocker: parked! }))
      : []
    // The lease arm: the caller's live leases, each row the claimed grant's
    // own facts and claimed record. Any live comparison belongs to the
    // reply alone, and never replaces the grant's policy in the ledger.
    const leases: Menu["leases"] = []
    for (const entry of entries) {
      if (!live(entry, at) || !sameHolder(entry.holder, holder)) continue
      const { id: step, lease, kind, deadline, attempt, policy } = entry.grant
      leases.push({ step, lease, kind, deadline, attempt, ...(policy !== undefined ? { policy } : {}), ...await leasePolicyNotice(entry) })
    }
    if (leases.length) return { claimable: [], leases, types, waiting, pending }
    const claimable: Menu["claimable"] = []
    let held: MenuPending | undefined
    const tasks = await scopeCandidates()
    const decisions = tasks.length
      ? await Promise.all(tasks.map(({ task }) => select(holder, at, undefined, task.id, tasks)))
      : [await select(holder, at)]
    for (const step of decisions) {
      if (step.kind === "execute" || step.kind === "verify" || step.kind === "fix" || step.kind === "formulate" || step.kind === "synthesize" || step.kind === "distill" || step.kind === "audit") {
        claimable.push({
          unit: step.unit,
          title: step.title,
          kinds: [step.kind],
          ...(step.kind !== "verify" && step.kind !== "formulate" && step.kind !== "synthesize" && step.kind !== "distill" && step.kind !== "audit" ? { touches: step.touches } : {}),
          // The record the claim of this row would grant: the decision's
          // own, carried as it is (plans/0353).
          ...(step.policy !== undefined ? { policy: step.policy } : {}),
        })
      } else if (step.kind === "wait" || step.kind === "blocked") {
        // The held row (0287): the first non-grantable derivation rides the
        // menu when nothing is claimable — the lane's own answer, never a
        // silent empty list.
        const row: MenuPending = step.kind === "wait"
          ? { kind: "wait", reason: step.reason, actor: step.actor, detail: step.detail }
          : { kind: "blocked", reason: step.reason, actor: step.actor, detail: step.detail }
        held ??= row
      } else if (step.kind === "settled") {
        // The settled-holder derivation rides the same rule (plans/0344): a
        // producer token's menu over its landed share read empty — no grant,
        // no held row — while a different token's verification stood
        // outstanding; the menu was silent on why. The row is the settled
        // terminal's own facts (the unit, the booked commit) as a workflow
        // wait: nothing is the reader's to do, the verification clears it.
        held ??= {
          kind: "wait", reason: "not-ready", actor: "workflow",
          detail: `${step.unit} awaits verification by a different token — this token's share ended, its evidence booked at ${step.commit}; menu.leases lists the pairs this token holds`,
        }
      }
    }
    return { claimable, leases, types, waiting, pending: held && !claimable.length ? [...pending, held] : pending }
  }

  function withoutGrant(step: Decision): DerivedStep {
    return step.kind === "execute" || step.kind === "verify" || step.kind === "fix" || step.kind === "formulate" || step.kind === "synthesize" || step.kind === "distill" || step.kind === "audit"
      ? { kind: "wait", reason: "not-ready", actor: "workflow", detail: `${step.unit} is available for a new claim.` }
      : step
  }

  async function nextWithoutGrant(at: number): Promise<DerivedStep> {
    return withoutGrant(await preview(at))
  }

  function waitForSuccessor(entry: Entry, at: number): LeaseWait | undefined {
    const last = latest(entry.grant.unit)
    if (last && last !== entry && last.grant.id === entry.grant.id && live(last, at)) return leaseWait(last)
  }

  // plans/0349 D3a: the follow-up derivations take the answer they give when
  // the unit's own state is not theirs to judge ("the honest answer is the
  // fresh-claim step") as a parameter — the lane's by default (the standing
  // `nextWithoutGrant`, byte-identical for every standing caller), the
  // asking arm's own answer where select reaches a unit the ledger knows
  // with no candidate to route it (the no-candidate arm below): there the
  // lane's step would answer about other units, and the flat line pretended
  // the unit had nothing to say while it stood at the attempt cap.
  async function verification(
    holder: Holder, at: number, last: Entry | null | undefined = entries.at(-1),
    fallback: () => Promise<DerivedStep> = () => nextWithoutGrant(at),
  ): Promise<DerivedStep | VerificationPreview> {
    if (!last) return fallback()
    if (live(last, at)) return leaseWait(last)
    if (last.booking && !last.booking.receipt) return fallback()
    if (last.grant.kind === "verify" && last.booking?.receipt?.kind === "landed") {
      return last.booking.receipt.closeCommit
        ? fallback()
        : { kind: "wait", reason: "in-flight", actor: "workflow", detail: "The verification verdict awaits fix routing." }
    }
    if (last.grant.kind !== "verify" && last.booking?.receipt?.kind !== "landed") return fallback()
    const producer = entries.findLast((entry) => entry.grant.unit === last.grant.unit && entry.grant.kind !== "verify" && entry.booking?.receipt?.kind === "landed")
    const booking = producer?.booking
    const receipt = booking?.receipt
    // A person-closed producer never verifies (0289): the completion ended the
    // chain — the honest answer is the fresh-claim step, exactly as the
    // distill/synthesize terminal below.
    if (!producer || receipt?.kind !== "landed" || (receipt.continuation || receipt.parked || receipt.closed === "person")) return fallback()
    // No verify share over a distillation (0277): the distill producer's
    // landed receipt is terminal — the boundary's content judgment is the
    // person's (the advance's stop and the phase gates), the wrap-up brief
    // the verify kind renders is task-shaped and does not exist for the
    // phase unit. The honest answer is the fresh-claim step (the boundary
    // step naming the person's transfer).
    if (producer.grant.kind === "distill" || producer.grant.kind === "synthesize") return fallback()
    if (booking?.outcome !== "ended" || !booking.intent || !producer.holder.token) {
      return { kind: "blocked", reason: "isolation", actor: "person", detail: "The landed share lacks durable producer provenance." }
    }
    const checkout = await openCheckout(producer)
    if (typeof checkout !== "string") return checkout
    const head = await gitRead(checkout, "rev-parse", "HEAD")
    const witness = await gitRead(checkout, "show", "-s", "--format=%P%n%T%n%B", receipt.commit)
    if (!(producer.scope && !producer.worktree ? await knownHead(receipt.commit, head) : (await settledChain(checkout, receipt.commit, head)) !== undefined) || witness !== `${booking.parent ?? producer.base}\n${booking.intent.tree}\n${shareMessage(producer.grant)}`) {
      return { kind: "blocked", reason: "isolation", actor: "person", detail: "The recorded execute share no longer matches Git history." }
    }
    // plans/0349 D3 — the cap stands before the same-token terminal: at the
    // cap no different token performs the verification, so the `settled`
    // detail below promised what the ledger contradicted, and the producer
    // token's menu (0344's row over this step) read "awaits verification by
    // a different token" over a unit no token could verify. One derivation
    // for every token now: the cap's stop, addressed to the person, its
    // remedy D1's. Below the cap the terminal and the row are byte-identical.
    if (attempts(verifyID(producer.grant.unit)) >= MAX_ATTEMPTS) {
      return { kind: "blocked", reason: "attemptsExhausted", actor: "person", detail: `${producer.grant.unit} has reached the ${MAX_ATTEMPTS}-attempt verification limit. ${capRemedy(producer.grant.unit, "verify")}` }
    }
    if (producer.holder.token === holder.token) {
      // The settled-holder terminal (0273, 0264-05's fix). The producer this
      // walk reached is by construction a landed share (the findLast filter
      // pins the booking state — outcome ended, the evidence booked at
      // receipt.commit), so a same-token claim here is the rotated successor
      // or the holder that lost its report response reading back its own
      // settled share: terminal for this token (the producer is pinned in
      // history, 0248 D6's token-distinct rule), yet answered with a wait
      // that can never clear for it — the finding's ambiguity. The terminal
      // names the booked evidence (the settlement's own record, P6 — no new
      // state) and the ended claim. Every neighboring answer is untouched
      // (P10): a live share answers the lease-held wait above, a pending
      // report the settlement waits, and a different token reads the grant
      // below.
      return {
        kind: "settled", unit: producer.grant.unit, commit: receipt.commit,
        detail: `The report for ${producer.grant.id} was accepted; its evidence is booked at ${receipt.commit}. This token's claim on ${producer.grant.unit} has ended — a different token performs the verification.`,
      }
    }
    // The verify share's charter baseline: the unit's true start — its first
    // landed producer share (execute, formulate, or audit; 0184's adoption
    // letter), falling to the producer's own base where none landed before.
    const original = entries.find(({ grant, booking }) => grant.unit === producer.grant.unit &&
      (grant.kind === "execute" || grant.kind === "formulate" || grant.kind === "audit") && booking?.receipt?.kind === "landed"
    )
    // The lane kind rides the follow-up beside the scoped flag: the wrap-up's
    // doc-lane fact is a same-tree lease's alone (src/executor-steps.ts,
    // docLaneOf).
    return readExecutorFollowUp(dir, { kind: "verify", unit: producer.grant.unit, baseline: original?.base ?? producer.base, head }, false, !!producer.scope, checkout, !!producer.worktree)
  }

  // The fallback parameter is verification's (plans/0349 D3a).
  async function fixing(
    at: number, last: Entry | null | undefined = entries.at(-1),
    fallback: () => Promise<DerivedStep> = () => nextWithoutGrant(at),
  ): Promise<DerivedStep | FixPreview> {
    if (!last || live(last, at) || (last.booking && !last.booking.receipt)) return fallback()
    const failures = entries.filter(({ grant, booking }) =>
      grant.unit === last.grant.unit && booking?.receipt?.kind === "landed" && booking.receipt.verdict === "fail"
    )
    const failed = failures.at(-1)
    const receipt = failed?.booking?.receipt
    const latest = last.booking?.receipt
    if (!failed || receipt?.kind !== "landed" ||
        (last !== failed && !(last.grant.kind === "fix" && (latest?.kind !== "landed" || latest.continuation)))) {
      return fallback()
    }
    let best = Infinity
    let noProgress = 0
    for (const entry of failures) {
      const evidence = entry.booking?.receipt
      if (evidence?.kind !== "landed" || !evidence.gapCount) {
        return { kind: "blocked", reason: "isolation", actor: "operator", detail: "A verification gap count is missing." }
      }
      if (evidence.gapCount < best) {
        best = evidence.gapCount
        noProgress = 0
      } else {
        noProgress++
      }
    }
    if (noProgress >= 2) {
      return { kind: "blocked", reason: "fixBudget", actor: "person", detail: "Two fix rounds made no progress against the best recorded gap count." }
    }
    const unit = last.grant.unit
    const round = failures.length
    const fixChain = entries.filter(({ grant, booking }) => grant.kind === "fix" && grant.unit === unit && grant.round === round &&
      booking?.receipt?.kind === "landed" && booking.receipt.continuation)
    // plans/0349 D1: two causes under one reason, each with its own move —
    // the chain's bound (0168 D1's terminal, the person's document channels,
    // restored by nothing) and the attempt cap (the completion or the forced
    // arm's hand-back). The chain reads first: it is the cause a hand-back
    // cannot clear.
    if (fixChain.length >= STEER_CHAIN_BOUND) {
      return { kind: "blocked", reason: "attemptsExhausted", actor: "person", detail: `The fix handover chain on ${unit} reached its bound. ${chainRemedy()}` }
    }
    if (attempts(`${unit} fix ${round}.${fixChain.length + 1}`) >= MAX_ATTEMPTS) {
      return { kind: "blocked", reason: "attemptsExhausted", actor: "person", detail: `${unit} has reached the fix attempt limit. ${capRemedy(unit, "fix")}` }
    }
    const checkout = await openCheckout(last)
    if (typeof checkout !== "string") return checkout
    const head = await gitRead(checkout, "rev-parse", "HEAD")
    const handedOver = fixChain.at(-1)?.booking?.receipt
    const expected = handedOver?.kind === "landed" ? handedOver.commit : receipt.commit
    if (!(last.scope && !last.worktree ? await knownHead(expected, head) : (await settledChain(checkout, expected, head)) !== undefined)) {
      return { kind: "blocked", reason: "isolation", actor: "person", detail: "HEAD no longer matches the landed gap list or fix handover." }
    }
    const dirty = await workspaceStatus(checkout)
    const continuation = last.grant.kind === "fix"
    const ownedDirt = latest?.kind !== "landed"
    if (!dirty || (continuation && reportedChanges(last, dirty).some(({ rel }) => !ownedDirt || !permitted(last, rel)
    ))) {
      return { kind: "blocked", reason: "isolation", actor: "person", detail: "Inspect the fix workspace before continuing." }
    }
    return readExecutorFollowUp(dir, { kind: "fix", unit, round, head }, continuation, !!last.scope, checkout)
  }

  const terminal = (entry: Entry) => {
    const receipt = entry.booking?.receipt
    // A landed distill receipt is terminal (0277, preview's closedUnit
    // letter): no verification follows it, so it holds no serial
    // reservation — the boundary is the person's transfer until the next
    // round of work routes. A reconciled receipt is terminal the same way
    // (0287): the ledger's claim ended, no verification follows, no
    // reservation holds. A person-closed landed receipt joins both (0289):
    // the completion ended the chain over the share's landing.
    return (receipt?.kind === "landed" && (receipt.closeCommit !== undefined || receipt.parked !== undefined || receipt.closed === "person" || entry.grant.kind === "distill" || entry.grant.kind === "synthesize")) ||
      receipt?.kind === "reconciled"
  }

  function pendingReport() {
    return entries.find((entry) => entry.booking?.outcome === "ended" && !entry.booking.receipt)
  }

  function serialReservation(): Entry | undefined {
    const last = entries.at(-1)
    if (last && !last.scope && !terminal(last)) return last
  }

  async function scopeCandidates(target?: string): Promise<ScopedTask[]> {
    if (serialReservation()) return []
    const plan = await readExecutorParkPlan(dir)
    if (!plan) return []
    // While the phase's formulation unit stands (0276), it is the phase's
    // only claimable work — 0095 D5's serial rule ("a phase's only ready
    // unit, its Touches everything, ahead of everything it plans"). The
    // lane tiers stand down and the fresh-claim path derives the formulate
    // step; today's behavior for a phase past its formulation is unchanged
    // (the gate reads the same predicate the dispatch keys on, P6).
    if (awaitingFormulation(plan.tasks, planPhaseOf(plan.phase, plan.index))) return []
    const reservations = reserved()
    const worktrees = (await loadProjectConfig(dir).catch(() => undefined))?.treeLanes === "on"
    const candidates = readyTasks(plan).map((task): ScopedTask | undefined => {
      const active = reservations.find(({ grant }) => grant.unit === task.id)
      if (active) return { task, worktree: !!active.worktree }
      if (docEligible(task)) return { task, worktree: false }
      if (worktrees && task.touches?.length && (task.decompose === undefined || task.decompose === "whole")) {
        return { task, worktree: true }
      }
    })
    const first = target === undefined ? candidates[0] : candidates.find((entry) => entry?.task.id === target)
    const mode = reservations.length ? !!reservations[0].worktree : first?.worktree
    return candidates.filter((entry): entry is ScopedTask => !!entry && entry.worktree === mode)
  }

  async function scopedDecision(
    holder: Holder, at: number, kind: Grant["kind"] | undefined, task: string, route?: ScopedTask,
  ): Promise<Decision> {
    const last = latest(task)
    const reservation = last?.scope && !terminal(last) ? last : undefined
    // plans/0349 D3a: the unit's history handed to its own derivation. The
    // reservation alone was handed down — the scoped tiers' standing shape,
    // byte-identical wherever the unit's latest entry reserves — and a unit
    // whose follow-up lease the forced arm or the sweep had booked read as a
    // unit with no history: the reconcile operation's booking released the
    // reservation and the next targeted verify claim answered the lane's
    // step about other units. An entry that leaves a follow-up standing is
    // the unit's own fact whatever its booking; it rides down beside the
    // reservation (P6 — derived from the ledger at the answer).
    const history = reservation ?? (last && pendingFollowUp(last) ? last : undefined)
    const neighbors = reserved().filter(({ grant }) => grant.unit !== task)
    if (!route) {
      const held = neighbors.find((entry) => live(entry, at))
      return held ? leaseWait(held) : { kind: "wait", reason: "not-ready", actor: "workflow", detail: `${task} is not ready in the current workspace tier.` }
    }
    const scope = reservation?.scope ?? docScope(route.task)
    const conflict = neighbors.find((entry) => !scopesDisjoint(scope, entry.scope!))
    if (conflict || (reservation && live(reservation, at))) {
      const held = conflict ?? reservation!
      return live(held, at) ? leaseWait(held) : { kind: "wait", reason: "in-flight", actor: "workflow", detail: `${held.grant.unit} reserves an overlapping scope until settlement.` }
    }
    const status = await workspaceStatus(dir)
    let dirt = status?.filter(({ rel, status }) => !(status === "??" && workdirEntry(rel)) && !siblingDirt(task, rel, status))
    if (route.worktree) {
      if (!dirt || dirt.length) return { kind: "blocked", reason: "isolation", actor: "person", detail: "Resolve main checkout changes before continuing worktree leases." }
      const head = await gitRead(dir, "rev-parse", "HEAD")
      for (const { worktree } of reserved()) {
        if (worktree && !await knownHead(worktree.start, head)) {
          return { kind: "blocked", reason: "isolation", actor: "person", detail: "Main HEAD moved outside the executor's settled shares. Inspect the retained lanes before retrying." }
        }
      }
      if (reservation?.worktree?.established) {
        const checkout = await openCheckout(reservation)
        if (typeof checkout !== "string") return checkout
        const edits = await statusEntriesRead(checkout, checkout)
        dirt = edits && reportedChanges(reservation, edits)
      }
    }
    const previous = reservation?.booking?.receipt
    const continuing = reservation && previous?.kind !== "landed"
    if (!dirt || dirt.some(({ rel }) => !continuing || !permitted(reservation, rel))) {
      return { kind: "blocked", reason: "isolation", actor: "person", detail: "Resolve workspace changes outside the reserved scopes before continuing." }
    }
    const step = await unitDecision(holder, at, kind, history, task, true)
    return step.kind === "execute" || step.kind === "verify" || step.kind === "fix"
      ? { ...step, scope, ...(route.worktree && { worktree: true as const }) } : step
  }

  // plans/0349 D3a — the follow-up a unit's latest entry leaves standing:
  // the routing predicates unitDecision always carried, named once so the
  // seats that decide whether a unit's own derivation has something to say
  // read the same fact (P5 — one home; the standing routing byte-identical).
  // A reconciled follow-up lease leaves its follow-up standing exactly as a
  // dead one does: the booking ended the lease's claim, never the unit's
  // need for the share.
  function pendingFollowUp(last?: Entry): "fix" | "verify" | undefined {
    const result = last?.booking?.receipt
    // plans/0350 D2 — the exception to the letter above: a follow-up lease
    // the record's completion reconciled (`person-completion` — 0287's
    // automatic arm, this ruling's booking over a refused report) leaves its
    // follow-up standing no longer: the unit's need for the share ended with
    // the unit (0338 — the completion is evidence about the unit). The
    // forced arm's `person-reconcile` books regardless of completion and
    // leaves it standing as ruled.
    const ended = result?.kind === "reconciled" && result.by === "person-completion"
    const needsFix = !ended && ((result?.kind === "landed" && result.verdict === "fail" && result.closed !== "person") ||
      (last?.grant.kind === "fix" && (result?.kind !== "landed" || result.continuation)))
    const needsVerification = !ended && ((result?.kind === "landed" && !result.closeCommit && !result.continuation && !result.parked && result.closed !== "person" && last?.grant.kind !== "distill" && last?.grant.kind !== "synthesize") ||
      (last?.grant.kind === "verify" && result?.kind !== "landed"))
    return needsFix ? "fix" : needsVerification ? "verify" : undefined
  }

  // The fallback parameter is verification's (plans/0349 D3a): the answer
  // when the follow-up derivations find the unit's state not theirs.
  async function unitDecision(
    holder: Holder, at: number, kind: Grant["kind"] | undefined, last?: Entry, task?: string, scoped = false,
    fallback?: () => Promise<DerivedStep>,
  ): Promise<Decision> {
    const followUp = pendingFollowUp(last)
    // A person-closed receipt (0289) needs neither fix nor verification: the
    // person's completion ended the unit's chain over the landing; a landed
    // distill receipt never needs verification (0277 — the boundary's
    // judgment is the person's, D6's ruling), an audit producer's landed
    // receipt does (0278, D6's ruling) — both inside pendingFollowUp.
    // A formulate ask routes through the fresh-claim preview (0276): the
    // formulate step derives where it stands, and claim's kind guard answers
    // the mismatch — a formulate ask over a phase past its formulation, an
    // execute ask while the formulation stands. A distill ask joins it
    // (0277): the boundary step derives where it stands the same way. An
    // audit ask joins both (0278): the audit step derives where the standing
    // unit routes it.
    if (kind === "execute" || kind === "formulate" || kind === "synthesize" || kind === "distill" || kind === "audit" || (kind === undefined && !followUp)) return preview(at, last ?? null, task, scoped)

    return kind === "fix" || (kind === undefined && followUp === "fix") ? fixing(at, last ?? null, fallback) : verification(holder, at, last ?? null, fallback)
  }

  async function select(holder: Holder, at: number, kind?: Grant["kind"], task?: string, candidates?: ScopedTask[]): Promise<Decision> {
    const last = entries.at(-1)
    const serial = serialReservation()
    if (serial && live(serial, at)) return leaseWait(serial)
    if (pendingReport()) return { kind: "wait", reason: "in-flight", actor: "workflow", detail: "A previous share requires settlement." }

    const admission = await readExecutorAdmissionBlock(dir)
    if (admission) return admission

    const previous = task ? latest(task)?.booking?.receipt : undefined
    if (previous?.kind === "landed" && previous.closeCommit) {
      return withoutGrant(await select(holder, at))
    }

    const scopedTasks = candidates ?? await scopeCandidates(task)
    const route = task ? scopedTasks.find((entry) => entry.task.id === task) : undefined
    const hasReservations = reserved().length > 0
    if (task && !serial && !hasReservations && !route && !scopedTasks.length) {
      const plan = await readExecutorParkPlan(dir)
      const declaration = plan?.tasks.find(({ id }) => id === task)
      if (declaration && docEligible(declaration)) return scopedDecision(holder, at, kind, task)
      // plans/0349 D3a — a unit the ledger knows derives through its own
      // history first. The arm's standing answers are the fresh-claim
      // preview (an untargeted kind or a producer's) and the flat no-step
      // line (a follow-up's) — right for a unit no entry of stands, and for
      // one whose latest entry leaves no follow-up standing. Measured on the
      // committed tree: once the forced arm booked a dead verify lease (its
      // booking released the unit's reservation) the preview re-granted the
      // landed unit as fresh work — `claim {task}` under the verifier's
      // token, or an `execute` ask under any, granted `exec 2` over a unit
      // awaiting verification (the verification waived, the verifier its
      // new producer) — and at the cap the verify ask answered the flat
      // line, an executor-addressed stop with no executor move. The unit's
      // own derivation answers now wherever a follow-up stands
      // (pendingFollowUp, the routing's one home): the grant, the producer's
      // `settled`, the cap's blocked. Its fallback is the arm's standing
      // answer — the unit the record completed keeps its honest no-step.
      const fresh = async (): Promise<Decision> => kind === undefined || kind === "execute" || kind === "formulate" || kind === "synthesize" || kind === "distill" || kind === "audit"
        ? preview(at, null, task)
        : { kind: "wait", reason: "not-ready", actor: "executor", detail: `${task} has no ${kind} step to claim.` }
      const own = declaration ? latest(task) : undefined
      return own && pendingFollowUp(own)
        ? unitDecision(holder, at, kind, own, task, false, async () => withoutGrant(await fresh()))
        : fresh()
    }
    if (hasReservations || scopedTasks.length) {
      if (task) return scopedDecision(holder, at, kind, task, route)
      let wait: DerivedStep | undefined
      for (const scoped of scopedTasks) {
        const step = await scopedDecision(holder, at, kind, scoped.task.id, scoped)
        if (step.kind === "execute" || step.kind === "verify" || step.kind === "fix") return step
        // A formulate step never rides the scoped tiers (the candidates
        // gate, 0276); reached only by type totality, it answers as the
        // available new claim it is. The distill step joins the exclusion
        // (0277): the boundary declares no Touches, so no scoped tier ever
        // derives it. The audit step joins both (0278): the audit unit
        // declares no Touches and the terminal phase's every other task is
        // done — the standing emptiness the gate.
        wait ??= step.kind === "formulate" || step.kind === "synthesize" || step.kind === "distill" || step.kind === "audit" ? withoutGrant(step) : step
      }
      if (wait) return wait
      return { kind: "wait", reason: "in-flight", actor: "workflow", detail: "The current workspace tier must settle before other work starts." }
    }
    return unitDecision(holder, at, kind, last)
  }

  // plans/0349 D2 — the forced arm's hand-back: the person's exit from the
  // attempt cap that keeps the independent verification available. Measured
  // on the estate (2026-12-04, twelve ledgers): verify leases lost to the
  // holder-mismatch class and fix loops of three dead shares a step, every
  // entry unbooked, unreleased, counting — and the operators reading
  // `reconcile {unit}` as the remedy. The operation booked the dead leases
  // and returned no attempt: the unit stayed at the cap, and the only exit
  // left was the person-class completion, closing the unit without its
  // verify share (P3's parenthetical). The cap does not distinguish a
  // lapsed lease from a failed report, and neither does the person's act:
  // every step id of the named unit standing at the cap, with no live
  // lease (refused above) and no landed share of its own (an id that landed
  // is behind the unit — stepID's ordinals count landed shares, so that id
  // is never derived again) is handed back — its spent entries carry the
  // `handedBack` facet and stop counting. The person's act alone (P2: the
  // workflow halted at the person; only the person's act resumes it — the
  // automatic sweep never restores); idempotent (a second call finds the
  // count below the cap); each later re-exhaustion the person's call again.
  // A unit the record reads done is declined by name: the completion is the
  // cap's other exit, and there is no step to hand back to (P12 — the line
  // never promises a claim the record refuses).
  async function handBack(unit: string): Promise<string[]> {
    const lines: string[] = []
    const byID = new Map<string, Entry[]>()
    for (const entry of entries) {
      if (entry.grant.unit !== unit || entry.released) continue
      byID.set(entry.grant.id, [...(byID.get(entry.grant.id) ?? []), entry])
    }
    for (const [id, spent] of byID) {
      const returned = attempts(id)
      if (returned < MAX_ATTEMPTS) continue
      if (spent.some((entry) => entry.booking?.receipt?.kind === "landed")) continue
      const kind = spent[0]!.grant.kind
      if (await unitCompleted(unit, kind)) {
        const closed = kind === "distill"
          ? "the phase reads done in the durable record (the person advanced the boundary)"
          : "the unit reads done in the durable record (the person's completion)"
        const line = `ℹ ${id} on ${unit} stands at the attempt cap, but ${closed} — the chain ended there; nothing is handed back`
        lines.push(line)
        log(line)
        continue
      }
      await persist(entries.map((entry) => spent.includes(entry) ? { ...entry, handedBack: true as const } : entry))
      const line = `ℹ handed back ${id} on ${unit} — the person's reconcile operation named the unit; ${returned} spent attempts return, the step is claimable again`
      lines.push(line)
      log(line)
    }
    return lines
  }

  return {
    claim: (holder, task, kind) => serialize(async () => {
      const at = now()
      const held = entries.findLast((entry) => live(entry, at) && sameHolder(entry.holder, holder))
      if (held) return (kind === undefined || kind === held.grant.kind) && (task === undefined || task === held.grant.unit)
        ? { ...await grantCheckout(holder, held), ...await leasePolicyNotice(held) }
        : { ...leaseWait(held), ...await leasePolicyNotice(held) }
      // The report already authorized settlement. A replacement's claim can
      // finish it without impersonating the original holder or booking again.
      const booked = pendingReport()
      if (booked?.booking?.outcome === "ended") {
        const result = await settle(booked, booked.booking)
        if (result.kind === "blocked") return result
      }
      const step = await select(holder, now(), kind, task)
      if (step.kind !== "execute" && step.kind !== "verify" && step.kind !== "fix" && step.kind !== "formulate" && step.kind !== "synthesize" && step.kind !== "distill" && step.kind !== "audit") return step
      // The asked-kind guard (0276): a targeted claim receives its own kind
      // or an honest wait naming the mismatch — dead code for the standing
      // kinds (their routing guarantees the match by construction), made
      // load-bearing by the formulate join, where the fresh-claim preview
      // can derive a different step than the ask (an execute ask while the
      // phase's formulation stands, a formulate ask over a phase past it).
      // An untargeted claim takes the next step whatever its kind — the
      // menu's claimable row named it. The distill join rides the same
      // guard (0277): a distill ask over a phase whose handover already
      // stands valid, an execute ask at the boundary. The audit join rides
      // it too (0278): an audit ask before the close arms construct the
      // unit, an execute ask while the standing unit routes the phase.
      if (kind !== undefined && step.kind !== kind) {
        return { kind: "wait", reason: "not-ready", actor: "executor", detail: `${step.unit} has no ${kind} step to claim.` }
      }
      if (task !== undefined && task !== step.unit) {
        return { kind: "wait", reason: "not-ready", actor: "executor", detail: `${task} is not the next serial unit.` }
      }
      const last = latest(step.unit)
      const retained = step.worktree && last && !terminal(last) ? last.worktree : undefined
      const workspace = step.worktree
        ? retained ?? { id: randomUUID(), start: await gitRead(dir, "rev-parse", "HEAD") }
        : undefined
      const checkout = workspace && last && retained ? await openCheckout(last) : dir
      if (typeof checkout !== "string") return checkout
      const base = workspace && !workspace.established ? workspace.start : await gitRead(checkout, "rev-parse", "HEAD")
      if (step.kind !== "execute" && step.kind !== "formulate" && step.kind !== "synthesize" && step.kind !== "distill" && step.kind !== "audit" && base !== step.head) {
        return { kind: "blocked", reason: "isolation", actor: "person", detail: "HEAD moved before the grant." }
      }
      const { touches, scope, worktree: _, ...work } = step.kind === "verify" || step.kind === "formulate" || step.kind === "synthesize" || step.kind === "distill" || step.kind === "audit" ? { ...step, touches: undefined } : step
      // The grant's budget is the project's declared executorLease (0260);
      // select's admission arm already proved the config loads, so a throw
      // here is a hand edit landing mid-claim and fails loud.
      const budget = (await loadProjectConfig(dir)).executorLease ?? DEFAULT_LEASE_BUDGET_MINUTES
      const issued = now()
      const id = stepID(step)
      const grant: Grant = {
        // The attempt is the ordinal under the step id — the spent entries
        // the ledger holds for it, handed back or not (plans/0349 D2).
        ...work, id, lease: randomUUID(), attempt: spentEntries(id).length + 1,
        workspace: workspace ? executorWorkspacePath(dir, workspace) : dir,
        deadline: issued + leaseWindowMs(budget), budget,
      }
      // 0294 (0290 F4d): the landed context rides an execute grant over a
      // unit with a landed share — the prior share's id and its landing
      // commit, 0276's per-unit context discipline (the fix grant's
      // phase/index/findings the precedent): a takeover or continuation
      // holder reads its unit's already-landed state from the grant, not
      // the tree. Attached at the ledger's own boundary (the steps
      // derivation never touches receipts, P5); a fresh unit carries
      // nothing — the byte-identical floor.
      if (grant.kind === "execute") {
        const landed = lastLanded(step.unit)
        if (landed?.booking?.receipt?.kind === "landed") grant.landed = { id: landed.grant.id, commit: landed.booking.receipt.commit }
      }
      const brief = withAnswers(holder, grant)
      if (brief.kind === "blocked") return brief
      const predecessor = last?.grant.id === grant.id ? last.grant.lease : undefined
      const entry = { grant, holder: { ...holder }, base, issued, touches, scope, predecessor, worktree: workspace }
      await persist([...entries, entry])
      if (workspace && !retained) checkpoint?.("workspace-booked")
      return workspace ? grantCheckout(holder, entry) : brief
    }),
    ready: (holder) => serialize(() => menu(holder, now())),
    brief: (holder, task, kind) => serialize(async () => {
      const last = latest(task)
      // Booking ended the lease, but a retry still requires this exact
      // pair. Reading it back neither renews the lease nor runs settlement.
      if (last?.booking?.outcome === "ended" && !last.booking.receipt &&
          (kind === undefined || kind === last.grant.kind) && sameHolder(last.holder, holder)) {
        return { ...withAnswers(holder, last.grant), ...await leasePolicyNotice(last) }
      }
      if (last && (kind === undefined || kind === last.grant.kind) && live(last, now())) {
        // plans/0344: a live lease asked under another holder is the
        // mismatch's answer, never the family wait.
        if (!sameHolder(last.holder, holder)) return holderMismatchWait(last, holder)
        if (last.worktree && !last.worktree.established) {
          return { kind: "wait", reason: "in-flight", actor: "executor", detail: "Retry the claim to complete workspace creation." }
        }
        const checkout = await openCheckout(last)
        return { ...(typeof checkout === "string" ? withAnswers(holder, last.grant) : checkout), ...await leasePolicyNotice(last) }
      }
      return { kind: "wait", reason: "not-ready", actor: "executor", detail: `This channel has no live brief for ${task}.` }
    }),
    verification: (holder) => serialize(async () => {
      const step = await select(holder, now(), "verify")
      return step.kind === "verify" ? step : withoutGrant(step)
    }),
    heartbeat: (holder, leases) => serialize(async () => {
      const requested = new Set(leases.map(({ step, lease }) => lookup(step, lease)))
      const at = now()
      const renewed = entries.map((entry) => {
        if (!requested.has(entry) || !sameHolder(entry.holder, holder) || !live(entry, at)) return entry
        // Renewal derives the window and cap from the grant's own budget
        // (0260): a lease keeps the clock it was issued under even after a
        // config edit mid-lease; the hard cap stays twice that window.
        const window = leaseWindowMs(entry.grant.budget)
        const deadline = Math.min(at + window, entry.issued + 2 * window)
        return deadline > entry.grant.deadline ? { ...entry, grant: { ...entry.grant, deadline } } : entry
      })
      if (renewed.some((entry, i) => entry !== entries[i])) await persist(renewed)
      // plans/0344: every requested pair the renewal refused — a live lease
      // under another holder, a pair no longer live — rides the menu as its
      // own row (renewRefusal). An unknown pair still fails the request at
      // lookup above, and the holder's own renewed pairs carry none.
      return menu(holder, at, [...requested].flatMap((entry) => renewRefusal(holder, entry, at)))
    }),
    release: (holder, step, lease) => serialize(async () => {
      const entry = lookup(step, lease)
      const at = now()
      if (!sameHolder(entry.holder, holder)) return live(entry, at) ? holderMismatchWait(entry, holder) : withoutGrant(await select(holder, at))
      if (entry.released) return withoutGrant(await select(holder, at))
      if (entry.booking || !live(entry, at)) return waitForSuccessor(entry, at) ?? withoutGrant(await select(holder, at))
      const notice = await leasePolicyNotice(entry)
      await persist(entries.map((item) => item === entry ? { ...item, released: true } : item))
      return { ...withoutGrant(await select(holder, at)), ...notice }
    }),
    report: (holder, step, lease, outcome, note) => serialize(async () => {
      let entry = lookup(step, lease)
      let notice: PolicyDriftNotice
      const at = now()
      if (outcome !== "ended" && outcome !== "failed") throw new Error("Invalid report outcome.")
      if (!sameHolder(entry.holder, holder)) return live(entry, at) ? holderMismatchWait(entry, holder) : withoutGrant(await select(holder, at))
      if (entry.worktree && !entry.worktree.established) {
        return { kind: "wait", reason: "in-flight", actor: "executor", detail: "Retry the claim to complete workspace creation before reporting." }
      }
      if (entry.booking) {
        // A reconciled entry answers its (late) holder with the
        // reconciliation truth before any outcome bookkeeping (0287): the
        // lease died unreported, the unit closed without the share — the
        // receipt says so, whatever outcome the late report claims.
        if (entry.booking.receipt?.kind === "reconciled") return entry.booking.receipt
        if (entry.booking.outcome !== outcome) throw new ExecutorRequestError("The report outcome conflicts with the booked outcome.")
        if (entry.booking.receipt) return entry.booking.receipt
        notice = await leasePolicyNotice(entry)
      } else {
        if (!live(entry, at)) return waitForSuccessor(entry, at) ?? withoutGrant(await select(holder, at))
        notice = await leasePolicyNotice(entry)
        if (pendingReport()) return { kind: "wait", reason: "in-flight", actor: "workflow", detail: "A previous report requires settlement first.", ...notice }
        entry = await book(entry, outcome === "failed"
          ? { outcome, note, receipt: { kind: "without-landing", reason: "failed" } }
          : { outcome, note })
        checkpoint?.("booked")
      }
      const booking = entry.booking!
      if (booking.receipt) return { ...booking.receipt, ...notice }
      if (booking.outcome !== "ended") throw new Error("Invalid executor booking.")
      return { ...await settle(entry, booking), ...notice }
    }),
    next: (holder) => serialize(async () => withoutGrant(await select(holder, now()))),
    // The person's reconciliation act (0287): the deterministic-op arm of
    // the dead-letter sweep, exposed for the daemon's control-scope
    // operation. No unit: the automatic sweep alone (book exactly the dead
    // leases — and, 0292, the booked without-landing receipts — whose units
    // the record closed). A unit: the forced arm beside it — every dead
    // lease and every booked without-landing receipt of that unit books
    // with the person's provenance, the person's terminal act for the
    // states the record cannot evidence, and since plans/0349 the same act
    // hands an exhausted step back (`handBack` below). A live lease of the
    // named unit refuses (P20: control changes land at safe boundaries);
    // every other booked state is never the sweep's (a landed share history,
    // a pending report the settlement's — its refusal books no receipt, and
    // the receiptless booking is answered by the refusal's own teaching, the
    // staged booking's booked tree named where the checkout lost it,
    // 0342). The continuation re-derivation (0289) rides the same head
    // sweep, evidence-gated alone — no forced arm (the person's channels
    // are the handoff amendment and the unit's completion, both document
    // acts; the completion's reach includes the plain landed share, 0338 —
    // a named unit of that class books through this head sweep, its line
    // the op's answer), so a named unit whose continuation still stands
    // answers with the teaching, never a flat nothing. A named unit whose
    // booked report awaits its settlement answers the same way (0339): the
    // pending report is the settlement's own — neither sweep's class — so
    // the op names the channel that resumes it (the original pair's retry
    // or any claim), never the nothing the field measured twice. The lines
    // carry each booking's finding (P8).
    reconcile: (unit?: string) => serialize(async () => {
      const at = now()
      if (unit !== undefined) {
        const named = entries.filter((entry) => entry.grant.unit === unit)
        if (!named.length) return { lines: [...reconciliationLines.splice(0), `ℹ no lease stands on ${unit} — nothing to reconcile`] }
        if (named.some((entry) => live(entry, at))) {
          throw new ExecutorRequestError(`${unit} holds a live lease; the reconciliation lands at safe boundaries — retry after the lease settles or expires`)
        }
      }
      await reconcileDeadLetters(at, unit)
      // plans/0350 D2 — the completion class the head sweep leaves to the
      // settlement (the landing guard admits the booking, so it may still
      // land): the person's own act on the named unit runs that settlement —
      // it lands what can land, zero-writes, or refuses, and a refusal of the
      // never-staged booking books without landing (`settle`'s own arm). The
      // two sibling sweeps read again beside it: a zero-write receipt over
      // the completed unit books (0292), a landed one closes (0338) — their
      // lines ride this answer together with the booking's.
      const completed = unit === undefined ? undefined : await completedOnRecord(pendingReport())
      if (completed !== undefined && completed.entry.grant.unit === unit) {
        await settle(completed.entry, completed.booking)
        await reconcileDeadLetters(at, unit)
        await reconcileContinuations()
      }
      const lines = reconciliationLines.splice(0)
      // plans/0349 D2 — the hand-back rides the forced arm alone, after its
      // booking and behind no pending report (a booked report awaiting its
      // settlement is the settlement's own matter, answered below).
      const awaiting = unit === undefined ? undefined : pendingReport()
      if (unit !== undefined && awaiting?.grant.unit !== unit) lines.push(...(await handBack(unit)))
      if (lines.length) return { lines }
      const standing = unit !== undefined ? latest(unit)?.booking?.receipt : undefined
      if (standing?.kind === "landed" && standing.continuation) {
        return { lines: [`ℹ ${unit}'s landed share still continues — its handoff at HEAD reads a continue status and the unit stands open; amend the handoff's Status line (and commit) or complete the unit to correct the continuation`] }
      }
      const pending = unit === undefined ? undefined : pendingReport()
      if (pending !== undefined && pending.grant.unit === unit) {
        // plans/0350 D3 — a never-staged report over a unit that stands
        // open carries the person's other exit beside the channel (over a
        // completed unit the settlement above booked it); a staged report
        // keeps the channel alone — the completion is not its exit.
        return { lines: [`ℹ ${unit}'s booked report ${pending.grant.id} awaits its settlement — retry the original report pair (its token's brief re-serves the pair) or any claim; the settlement answers the landing or its own refusal${neverStagedPending(pending) !== undefined ? "; the person's other exit is the unit's completion — a booked report over a completed unit books without landing at the next wire act (plans/0350)" : ""}`] }
      }
      return { lines: ["ℹ nothing to reconcile: no dead lease stands (every entry is booked, live, or already reconciled)"] }
    }),
    // The worker's idle read (../auto-server/src/executor-worker.ts, one
    // idle window after its last act): true while any lease is live. The
    // ruled condition is 0246 D5's — a channel attached (a live lease, or a
    // request inside the idle window — 0248 D8) or a step in flight — and a
    // booked report awaiting its settlement is none of these (plans/0340):
    // its lease died at the booking, its request completed with the
    // settlement's own answer, and the settlement runs inside the report's,
    // a claim's or the reconcile operation's request, never in the
    // background (plans/0350's completed-report sweep books at this head as
    // its siblings do — the ledger alone, never a settlement). The booking
    // is the ledger's — the next coordinator re-derives it from disk and
    // `brief` re-serves the pair — so counting it kept the worker alive for
    // nothing
    // (the field: 16+ minutes past the last act, 0300) while the daemon's
    // operation refusal beside a live run fenced the person's forced arm.
    busy: () => serialize(async () => entries.some((entry) => live(entry, now()))),
    async close() {
      closed = true
      await tail
      lock.release()
    },
  }
}
