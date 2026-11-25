// Session-level options and outcome types: the pass-through parameters shared
// by a session's caller and the bypass sessions, the unit stop-exit and
// commit-result unions, the context budget constants. No runtime
// dependencies: every import stays type-only, so the module stays at the
// bottom of the dependency graph — any module can import it without pulling
// in the session-driving graph.
// Split out of src/runner.ts (plans/0024-module-split-plan.md S1, pure move).
import type { ModeSpec } from "./mode"
import type { PhaseKey } from "./phases/registry"

// Task outcomes. dirty (plans/0021-commit-boundary-design.md) = the dedicated
// exit for a unit-start clean-gate failure: writes no runtime state, makes no
// sweeping commit, the authority over git state stays with the human; the
// caller halts directly with exit 2. blocked's question carries its own
// remedy (the repair-append budget that once traded a FAIL verdict for an
// appended round is retired, plans/0283 — FAIL verdicts surface as state;
// the executor's fix grant repairs verify FAILs). unit-done (plans/0068 S5) = a lane
// worker closed its unit without completing the task — a lead that stopped at
// its taken split (the streams run as lanes of their own) or one stream of a
// split: the unit's work is committed and the lane exits cleanly, and the
// task continues in other lanes; only the lane entry produces it (a serial
// caller never sees it). parked (plans/0096 D7) = the whole-task session
// ended through `Status: park <blocker id>`: the park commit landed and the
// parked record is written, the loop returns to the pick without wrapup or
// close-out, and the unit counts as done for its successors until the
// blocker closes.
export type Outcome =
  | { type: "completed" }
  | { type: "unit-done" }
  | { type: "blocked"; question: string }
  | { type: "incomplete"; reason: string }
  | { type: "dirty"; files: string[] }
  | { type: "unreadable"; files: string[] }
  | { type: "parked"; blocker: string }

// Unit stop exits (blocked = status recorded in .auto/units.json + a sweeping
// commit of the interrupted state; dirty = no write and no sweep, re-run after
// the human handles git; unreadable = the repository state itself cannot be
// read — beginUnit's strict arms, plans/0236 D4: no exemption consumes it and
// its block teaches investigation, never commit/clean). Referenced by the
// return unions of the execution functions, replacing the former
// `Outcome & {type:"blocked"}`.
export type UnitStop = { type: "blocked"; question: string } | { type: "dirty"; files: string[] } | { type: "unreadable"; files: string[] }

// Completion-condition gate (plans/0021-commit-boundary-design.md P2): returns
// SessionCommit — unified commit failure, or (when a baseline is given) the
// unit close-out check not passing → failed, and the caller blocks and halts
// on "not counted as done" for the human; no dir / gate off → ok (the old
// behavior). The baseline is passed only at the unit close-out call sites (a
// subtask's final commit / a hidden task's spec.commit).
export type SessionCommit = { type: "ok" } | { type: "failed"; question: string }

// --subtask's four levels (plans/0059 D1): off (whole-task sessions, one share
// at a time under the standing context-handover protocol of plans/0056/0130 —
// the default since 2026-10-04, flipping 0059 D1's `auto`) /
// auto (adaptive decomposition: one lead session works the whole
// task under the same protocol and splits the rest off only when the
// driver's guard finds that it pays, plans/0059 D2–D4) / true (the planned
// pipeline: a decompose session, one session per subtask, a wrap-up — what
// auto meant before 0059) / ondemand (a permanent synonym of off since
// plans/0130 D1 merged the mode into it — accepted, read back as "off"; the
// word names what every whole-task session now does).
export const SUBTASK_MODES = ["off", "auto", "true", "ondemand"] as const
export type SubtaskMode = (typeof SUBTASK_MODES)[number]

// --permission's four levels: the handling policy for permission requests
// (permission.asked), default ask-deny. auto-allow grants immediately and
// automatically (always lets it through, no waiting); ask-* first waits for
// the human (--wait-answer minutes; unset = no waiting, counted as timeout at
// once; answers like allow/yes/y count as granted, an explicit refusal denies
// that permission but the session continues), and on timeout each falls back:
// ask-allow grants automatically / ask-deny denies automatically but the
// session continues (the AI works around the missing grant) / ask-fail denies
// and exits the run (blocks and halts).
export type PermissionMode = "auto-allow" | "ask-allow" | "ask-deny" | "ask-fail"

// The agent contract every session runs under: `.opencode/agent/auto.md`,
// written by init. Its name is fixed since M6.1 (`--agent` now picks the coding
// agent, see ProjectConfig.agent); opencode takes it as the session's agent,
// the claude adapter appends its body to the system prompt.
export const CONTRACT_AGENT = "auto"

// Session-level options: the pass-through parameters shared by a session's
// caller and the bypass sessions.
export type Opts = {
  // The contract name (CONTRACT_AGENT) — not the coding agent choice.
  agent?: string
  // The target directory; used when a dispatch fails to detect a missing agent
  // contract file and give a recovery hint.
  dir?: string
  verbose?: boolean
  waitAnswer?: number
  subtask?: SubtaskMode
  // dryrun sessions: permission requests are denied automatically without
  // interrupting (so the AI can record the blocked items); questions are
  // always auto-answered.
  dryrun?: boolean
  // The context budget baseline (tokens); default 64k (--context-limit n
  // counts in thousands of tokens): the used-usage threshold for session reuse
  // is half of it, the ondemand session-handover wall 2x of it, raised to a
  // quarter of a large model window and clamped to 80% of the window (plans/
  // 0056, plans/0059 D6; testrun.ts steerWall).
  contextLimit?: number
  // --permission's four levels: the handling policy for permission requests,
  // default ask-deny (see PermissionMode).
  permission?: PermissionMode
  // Watchdog of the driver-managed scripts: the sustained-no-output judgment
  // window (default 10 minutes) and the absolute duration cap (default unset;
  // config's idleTime / idleMax are set in minutes).
  idleMs?: number
  maxMs?: number
  // --test-by-driver: the execution protocol for test/compile/build commands
  // (persisted as config.testByDriver, injected by run) — execution sessions
  // (subtask/whole-task) do not run such commands directly inside the session;
  // the command is written as a script into the test/ directory and the script
  // path into tmp/test.sh for the driver to execute (its existence is the
  // pending-execution request); the driver merges stdout/stderr into one
  // tmp/test.<n>.out, and steers the exit code and output file path back into
  // the original session for the AI to read and judge directly.
  testByDriver?: boolean
  // --handover-test (needs --test-by-driver, persisted in config): when a test
  // fails (nonzero exit or watchdog timeout) and the session context has used
  // up to contextLimit, the AI is required to write a handover document
  // docs/<id>/testhandoff.md (a subtask session puts it at
  // docs/<id>/S<two-digit seq>/testhandoff.md, whole-task/rework rounds name it
  // at task level; it is cleared as soon as the subtask completes, so the next
  // subtask does not misread a leftover handover) and end the session; the
  // driver opens a new session to continue from it, preventing repeated trial
  // and error inside a huge context.
  handoverTest?: boolean
  // -m/--mode scenario mode (default migrate): passed through to the execution
  // and init prompt renders.
  mode?: ModeSpec
  // The active intent pack's name (plans/0079 §2): config `intent` rides the
  // session options so the render facts select the pack the preflight
  // validated — absent = the built-in default pack. Name only; the pack
  // itself loads per render call from the target directory's overlay.
  intent?: string
  // --new-session: skips session reuse in interruption recovery (a new session
  // opens even when the interrupted session is still alive); exact phase
  // re-entry is unaffected — only the old session context is abandoned, the
  // progress record's phase still guides the resume as usual.
  newSession?: boolean
  // Current phase (loop passes it; undefined = a bare run outside the phase
  // loop): the qualified id keys resolve records, the type entry drives model
  // routing and the decompose template and duties (M3.6).
  phase?: PhaseKey
  // --no-wrapup (persisted as config.wrapup, default true): once off, each
  // task skips the wrap-up session after its subtask/whole-task execution
  // completes (renderWrapup).
  wrapup?: boolean
  // plan's attended-human mode (the push loop injected it at plan's
  // stop-before-execute gate — that loop retired with plans/0317):
  // non-permission questions are the human's to decide — plan
  // exists precisely for human review before execution, so the driver waits
  // for the human's answer with no timeout and never proxy-answers (no
  // AUTO-RESOLVE); it blocks only when the input channel is unreachable (stdin
  // closed). The planning templates' question-rule branch follows the same
  // policy (the render facts' humanQuestions flag, src/prompt-facts.ts).
  humanQuestions?: boolean
  // The run's git service (the commit-side seam: the production delegation
  // over the free commit functions, or a test's no-commit double), carried
  // for the readers below the services' entry modules — the commit boundary's
  // checks and the loop family's commit calls. The loop fills it from the
  // installed services when it builds a session's options; undefined = a run
  // object that never knew the seam (a minimal test literal), whose
  // holderless fallback is the production instance — committing on, exactly
  // what such a literal did before the seam. Type-only import; opts stays a
  // pure type module.
  git?: import("./git").GitOps
  // false = the run's agents cannot fork a session (capability.ts
  // Degradation.leadSplit, fixed at run start over the whole fleet): auto's
  // lead runs without its split clause, since the streams of a split are
  // forks of the lead (plans/0059 D7). Absent = the clause may be offered.
  leadSplit?: boolean
  // config.scanExempt (plans/0059 X2): globs of deliverable paths the
  // subtask close-out's P1 scan and terminator scan skip.
  scanExempt?: string[]
  // The parallel level in effect for this execution surface (plans/0068
  // D18/S5; never an activation input since plans/0125 D1): set only where
  // execution width is real — a concurrent run (maxSessions ≥ 2) or a lane
  // worker — so the decompose family and the whole-task split clause carry
  // the `## parallelism` guidance of the configured level. Absent at one
  // session in the main process whatever the level (the byte-identical
  // floor: guidance rides width, a level alone changes no prompt).
  // Type-only import; opts stays a pure type module.
  parallel?: import("./intent/types").ParallelLevel
  // The lane worker's scope (plans/0068 §6.3): present only inside a spawned
  // lane worker, never set by a person's CLI. Its push-era readers — the
  // task pipeline's lead-split stop (S5) — retired with plans/0317; unread
  // residue, docketed. Type-only import; opts stays a pure type module.
  lane?: { unit: string; merge?: string }
  // The lane unit is one stream of a split (plans/0068 S5, `T-NNN.S<nn>`):
  // its push-era reader — the task pipeline, which ran the stream's
  // checklist item (the single-subtask path with the cold-start delta,
  // D19) and, on the last stream, the wrap-up and close-out in the same
  // lane — retired with plans/0317. It was set only by the lane entry from
  // the unit id; never by a person's CLI.
  stream?: number
  // This session runs as a doc lane (plans/0099 D11's render fact carried
  // onto the session options by plans/0126 D3): a documentation-scoped unit
  // running as a concurrent in-process pipeline beside sibling lanes in this
  // tree. The engine's test concern reads it — a doc-lane session never runs
  // driver test scripts mid-session (the side-effect guard's whole-tree
  // snapshot would sweep a sibling's in-flight writes); the wrap-up's test
  // lanes cover the verification. Set only by the doc-lane dispatch; never
  // by a person's CLI.
  docLane?: boolean
  // The live sibling scopes beside this doc-lane unit (plans/0099 D10's
  // refusal fact carried onto the session options the way docLane was —
  // plans/0237 D1, retiring the run's input-level carrier): the scopes of
  // every OTHER lane the registry holds live at this unit's dispatch. The
  // rollback guard reads it (rollbackUnitState refuses a tree-wide rollback
  // while sibling state is in the tree, never sweeping it), as does the
  // resume ladder's refusal. Set only by the doc-lane dispatch; never by a
  // person's CLI.
  siblingScopes?: readonly string[]
}


// The default context budget baseline (tokens); overridden by --context-limit n
// in thousands of tokens. The session-reuse threshold is half of it, the
// ondemand session-handover wall 2x of it (raised to a quarter of a large
// model window and clamped to 80% of the window, plans/0056, plans/0059 D6).
export const DEFAULT_CONTEXT_LIMIT = 64_000
