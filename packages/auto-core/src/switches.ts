// OPENCODE_AUTO_* experiment-switch registry — the environment-variable layer: during
// the experiment period every switch is injected via an OPENCODE_AUTO_* env var, parsed
// once inside the core (memo), consistent across the whole pipeline, zero CLI-shell
// changes. Never persisted to disk: experiment semantics = this run only, unlike a
// constitutional key's init-time fixation, and within one run the switches are
// constant; promoting a constitutional key (once the experiment settles) is a separate
// matter. The empty string counts as unset; an invalid value throws an error message
// (naming the variable and its expected domain) where the switches are first read,
// turned into exit code 1 on the CLI side — same philosophy as the config's "bad file
// fails strictly". (The fork-family half of the registry — the push session layer's
// switches — retired with it; plans/0317's RETIRED_SWITCHES rows carry the names.)
import { log, vlog } from "./log"
import { displayUrl } from "./agent/urls"

// Env-var names of the switches (parsing, startup log and tests reference one source).
// The person-facing switch reference is the shell README's switch table, which follows
// this registry one-for-one and is held to it by the shell's docs-truth census (plans/
// 0229 D1/D2): a new switch lands its registry entry, its parse and its README row in
// the same change, and a retired name's tombstone row likewise.
export const SWITCH_ENV = {
  steer: "OPENCODE_AUTO_STEER",
  ask: "OPENCODE_AUTO_ASK",
  // Override of the project's coding agent (MA.5 plans/0041; M6.1): opencode
  // or claude (the headless adapter, src/agent/claude/). undefined = unset —
  // the project config's `agent` key decides (absent = opencode). A shell
  // whose profile names an agent (setShellProfile `agent`) overrides both.
  agent: "OPENCODE_AUTO_AGENT",
  // The first-run project analysis (plans/0084): on a target with no rounds
  // yet, plan's prelude routes into the assisted analysis flow (the
  // docs/analysis.md stub, the AGENTS.md analysis guidance, the Fork /
  // Clarified gate, the brief install and the roadmap-informed establishment)
  // instead of establishing round R-01 directly. off restores the direct
  // establishment — the escape hatch for scripted flows and the rare person
  // who already knows the round they want.
  analysis: "OPENCODE_AUTO_ANALYSIS",
  // Makes a formulation with a plan charter eligible for a synthesize grant.
  synthesis: "OPENCODE_AUTO_SYNTHESIS",
  // The regression lane — the two-level pass (plans/0098 D8): where the
  // pack's lane table declares a regression-cost row, the driver runs it in
  // the background against committed trees and the phase close holds on its
  // round-scoped receipts. off is the operator's emergency stop: no
  // background launches and no hold — the declared rows then simply run
  // nowhere (the pack author who wants the gate does not flip the switch),
  // which is why the default is on and the switch can only remove the
  // machinery, never weaken the wrap-up's own preliminary tier (the
  // OPENCODE_AUTO_SYNTHESIS precedent).
  regression: "OPENCODE_AUTO_REGRESSION",
  // The external opencode server URL (--server's env form): a URL, not a
  // parsed switch, kept out of Switches. It has no startup lines of its own,
  // so the non-default startup line names it when set (parseSwitches never
  // reads it; the read lives in the opencode adapter, which restates the name
  // the way src/agent/env.ts restates the prefix, being unable to import this
  // registry).
  server: "OPENCODE_AUTO_SERVER",
} as const

// The retired-switch registry: OPENCODE_AUTO_* variables whose mechanism was
// removed. A set variable (the empty string counts as unset, like every
// switch) prints one notice line at run start and changes nothing — a
// notice, never a usage error: switches are per-run experiments read from
// the environment, and a stale shell profile should not cost an unattended
// run. Entries are never removed again; the notice is the contract.
export const RETIRED_SWITCHES: Readonly<Record<string, string>> = {
  // refcheck's master switch: the reference checker (the pre-commit
  // reference auto-correct and the check subcommand's reference scan) was
  // removed, so the variable no longer has anything to gate.
  OPENCODE_AUTO_REF_CHECK: "the reference check was removed",
  // In-chain session reuse: every prompt within a task opens a fresh session
  // by design (the fresh-session-plus-handover pipeline); only interruption
  // recovery's takeover of the recorded session remains, and it never read
  // this switch. The default behavior (no reuse) is unchanged.
  OPENCODE_AUTO_REUSE_SESSION: "in-chain session reuse was removed; every prompt opens a fresh session",
  // Concurrent test handover: the tests always run after the handover
  // close-out now, facing exactly the tree of the handover-confirmation
  // commit instead of the frozen snapshot. The default (sequential) behavior
  // is unchanged.
  OPENCODE_AUTO_HANDOVER_CONCURRENT: "concurrent test handover was removed; the tests run after the handover close-out",
  // The understanding digest's line-count wording knob (ruling P-2 of
  // plans/0070, discard): retired with its tiers; the suggested count is
  // pinned at 200 lines in the prompt layer.
  // AUTO-DECISION: the acceptance's "grep for TASK_CONTEXT returns nothing" reads as the live plumbing (types, parsing, pass-through, reports); this registry entry and its test must name the variable to produce the notice, and the registry's own contract forbids removing entries again.
  OPENCODE_AUTO_TASK_CONTEXT: "the wording knob was removed; the suggested line count is fixed at 200",
  // The charter verifier's master switch (plans/0283): the verifier session
  // is retired — the plan and append steps are deterministic, no semantic
  // charter check runs ahead of them (the guarantees' mechanical asserts and
  // the settlement's checks judge).
  OPENCODE_AUTO_PLAN_VERIFY: "the charter verifier was removed; the plan and append steps are deterministic",
  OPENCODE_AUTO_SYNTHESIS_TIMEOUT: "synthesis runs through an executor lease; the push constructor timeout was removed",
  // Consented remediation's master switch (plans/0314): the blockage
  // diagnosis session that read it — the dossier that turned a residual
  // blockage into one consented `Choice:` line — retired with the push loop.
  // The plan operation's row still executes the `Choice:` marks a person's
  // blockage document carries and never read the switch (plans/0172).
  OPENCODE_AUTO_REMEDIATE: "the blockage diagnosis was removed; no step reads the switch",
  // The dependency park's push-era kill switch (plans/0315): the park's push
  // session left with the push pipeline; the executor's park is the
  // coordinator's own (the directive's parse, the parked record and the
  // readiness graph stay deterministic, plans/0096 D6/D7).
  OPENCODE_AUTO_PARK: "the park's push session left with the push pipeline; the executor's park is the coordinator's own",
  // Fine-grained decompose criteria (plans/0315): the decompose sessions
  // that read the switch left with the push pipeline — the `Decompose:`
  // field's grammar and its observability stay (plans/0075).
  OPENCODE_AUTO_DECOMPOSE_FINE: "the decompose sessions left with the push pipeline; no session reads the switch",
  // The step mode's master switch (plans/0012): the hard pauses at
  // phase/task/subtask boundaries drove the push session driver; the pull
  // executor surface has no driver to pause (plans/0316).
  OPENCODE_AUTO_STEP: "the step mode's driver was removed with the push session layer; no step reads the switch",
  // The wait-and-probe loop's interval (plans/0015): the loop waited out the
  // push driver's session failures; the pull path's session worker manages
  // its own renewal and shutdown (plans/0316).
  OPENCODE_AUTO_RECOVERY_WAIT: "the wait-and-probe loop was removed with the push session layer; no step reads the switch",
  // The push session layer's remaining switches (plans/0317), each with the
  // reader that died alongside it:
  // - FORK / FORK_BASE (plans/0003 §4.6): the fork three-segment pipeline's
  //   master and base-mode switches — the decompose/understand sessions that
  //   implemented the pipeline left with the push layer.
  OPENCODE_AUTO_FORK: "the fork pipeline left with the push session layer; no step reads the switch",
  OPENCODE_AUTO_FORK_BASE: "the fork pipeline left with the push session layer; no step reads the switch",
  // - STUCK (plans/0016): the repeated-action detector steered its hint into
  //   a live push session; no session runs to hint (plans/0317).
  OPENCODE_AUTO_STUCK: "the stuck-loop detector was removed with the push session layer; no step reads the switch",
  // - HIBERNATE (plans/0027): the window slept the push loop at safe
  //   boundaries; the loop that slept is gone (plans/0317).
  OPENCODE_AUTO_HIBERNATE: "the hibernate window was removed with the push session layer; no step reads the switch",
  // - MODEL / MODELS / MODEL_FALLBACK / MODEL_FAILBACK_SCOPE (plans/0055,
  //   0017): staged model routing and quota failover — the routing decision
  //   state, the candidate walk and the failback holders all died with the
  //   session layer (plans/0316/0317); the model-registry loader itself
  //   retired with plans/0317 and the operator layer's OPENCODE_AUTO_MODELS
  //   path with it.
  OPENCODE_AUTO_MODEL: "model routing left with the push session layer; the registry loader is gone; no step reads the switch",
  OPENCODE_AUTO_MODELS: "the model-registry loader was removed; the operator layer has no reader",
  OPENCODE_AUTO_MODEL_FALLBACK: "quota failover left with the push session layer; no step reads the switch",
  OPENCODE_AUTO_MODEL_FAILBACK_SCOPE: "quota failback left with the push session layer; no step reads the switch",
  // - RETRY_WAITS (plans/0015's ladder): the retry ladder fronted the
  //   wait-and-probe loop of a push session; both retired (plans/0316/0317).
  OPENCODE_AUTO_RETRY_WAITS: "the session retry ladder was removed with the push session layer; no step reads the switch",
  // - STRICT_RESUME (plans/0022): the recovery-fidelity gate's reader was
  //   unit-commit.ts, retired with plans/0316 — this row amends plans/0316
  //   D5, which missed the already-readerless name.
  OPENCODE_AUTO_STRICT_RESUME: "the strict-resume gate's reader was removed with the push session layer; no step reads the switch",
  // - LANE_ISOLATION (plans/0068 D10/S2) / DOC_LANES (plans/0099 D2): the
  //   lane schedulers' rollout switches — lanes.ts and the doc-lane branch
  //   retired with plans/0317; concurrency rides the executor protocol's
  //   scoped/doc lease tiers.
  OPENCODE_AUTO_LANE_ISOLATION: "the lane scheduler was removed with the push session layer; no step reads the switch",
  OPENCODE_AUTO_DOC_LANES: "the doc-lane scheduler was removed with the push session layer; no step reads the switch",
}

// The notice lines the retired switches produce for an environment (pure;
// autoSwitches logs them at the run's first parse, beside the switch lines).
export function retiredSwitchNotes(env: Record<string, string | undefined>): string[] {
  return Object.entries(RETIRED_SWITCHES)
    .filter(([name]) => env[name] !== undefined && env[name] !== "")
    .map(([name, reason]) => `⚠ ${name} is retired (${reason}); the variable is ignored`)
}

// Role words of retired sessions — the route vocabulary's permanent tombstones
// (plans/0231, enacting 0225 D3's rule: a vocabulary's tombstone IS its
// retirement, a parse-time teaching refusal). Each entry maps the word to the
// ruling that retired it and the teaching tail; the phase-type guard below
// composes its refusal from this one table, and custom phase type ids may not
// take a word either — a tombstoned id never returns with a new meaning (P13).
// Entries are never removed; a future retirement lands its row in the same
// lockstep change. (The live role vocabulary and its OPENCODE_AUTO_MODEL keys
// retired with the model-routing machinery, plans/0317 — the tombstone table
// and the type-id guard are what remains.)
export const RETIRED_MODEL_ROLES: Readonly<Record<string, string>> = {
  // The knowledge extraction's routing words (plans/0283: the k-phase and
  // prior-knowledge sessions retired — no session dispatches on them).
  knowledge: "the knowledge extraction was removed (plans/0283); remove the route entry",
  "prior-knowledge": "the prior-knowledge extraction was removed (plans/0283); remove the route entry",
  // plans/0030 D12 (M1.0): the understand/decompose sessions merged into one.
  understand: "plans/0030 D12 — the understand session merged into decompose",
  // plans/0044 D1 (M2.2): the verify/review/final-review mechanisms were removed.
  "verify-generate": "plans/0044 D1 — the verify mechanism was removed",
  "verify-exec": "plans/0044 D1 — the verify mechanism was removed",
  "verify-judge": "plans/0044 D1 — the verify mechanism was removed",
  "verify-fix": "plans/0044 D1 — the verify mechanism was removed",
  "review-audit": "plans/0044 D1 — the review mechanism was removed",
  "review-planfix": "plans/0044 D1 — the review mechanism was removed",
  "review-fixrun": "plans/0044 D1 — the review mechanism was removed",
  "final-plan": "plans/0044 D1 — the final-review loop was removed; the v (acceptance) phase plans its tasks",
  // plans/0150 D2: the numbering record and its recovery session were removed.
  "number-recovery": "plans/0150 D2 — the numbering recovery session was removed; task numbers are derived from the surviving artifacts",
}
// (The route vocabulary's live words — whole/subtask/wrapup/bypass and kin —
// are not tombstones: they name no removed session, and with the routing
// machinery gone (plans/0317) a phase type id may take them freely again.)

// Custom (project) phase type ids that are retired role words: a tombstoned
// id never returns with a new meaning (P13), so a project type may not reuse
// one. The driver checks this where it loads project types (config load);
// [] = none. (The live-role arm this check once carried — a custom id
// clashing with the OPENCODE_AUTO_MODEL key vocabulary — retired with the
// routing machinery, plans/0317.)
export function phaseTypeRoleProblems(types: readonly string[]): string[] {
  return types
    .filter((type) => RETIRED_MODEL_ROLES[type] !== undefined)
    .map((type) => `phase type "${type}" is a retired model-routing role word (${RETIRED_MODEL_ROLES[type]}); rename .opencode/auto/phases/${type}.md`)
}

export type Switches = {
  // Ondemand context management's steer construction (default on, plans/0056):
  // the budget fact a work order's whole-task render carries (the lead's own
  // flags under the unset default). off renders no protocol.
  steer: boolean
  // Question policy (default off, zero change from the status quo; design
  // plans/0020-auto-resolve-design.md §E): off = suppress — never call the question tool
  // for non-permission questions, decide autonomously; every divergence point that
  // should have been asked about but was not is forcibly marked AUTO-RESOLVE, pure
  // engineering trade-offs are marked AUTO-DECISION; on = allow — proactively ask via
  // the question tool at divergence points whose decision belongs to the user, decide
  // pure implementation means autonomously with no markers required (a question is an
  // event flowing through the driver; observing it there makes the proxy-answer record
  // complete). Question policy and marking duty advance and retreat together, toggled
  // by this one switch, not split into two independent booleans.
  ask: boolean
  // Override of the project's coding agent (MA.5 plans/0041; M6.1): opencode
  // or claude (the headless adapter, src/agent/claude/). undefined = unset —
  // the project config's `agent` key decides (absent = opencode). A shell
  // whose profile names an agent (setShellProfile `agent`) overrides both.
  agent: AgentChoice | undefined
  // The first-run project analysis (default on, plans/0084): plan's prelude
  // routes a target with no rounds into the assisted analysis flow before
  // establishing R-01. off is the direct-establishment escape hatch; it only
  // removes the route, never adds one.
  analysis: boolean
  // Allow synthesize grants for a formulation with a plan charter.
  synthesis: boolean
  // The regression lane, two-level pass (default on, plans/0098 D8): the
  // background slot and the phase-close hold activate only where the pack
  // declares a regression-cost row. off removes the machinery for one run —
  // no launches and no hold; the preliminary tier is untouched.
  regression: boolean
}

export type AgentChoice = "opencode" | "claude"

const SWITCH_DEFAULTS: Switches = {
  steer: true,
  ask: false,
  agent: undefined,
  analysis: true,
  synthesis: true,
  regression: true,
}

// Parse (pure function, for unit tests): env is process.env or a test-built record; an
// empty-string value counts as unset (default taken), an invalid value throws an error
// message.
export function parseSwitches(env: Record<string, string | undefined>): Switches {
  const onOff = (name: string, raw: string | undefined, fallback: boolean): boolean => {
    const value = raw === undefined || raw === "" ? (fallback ? "on" : "off") : raw
    if (value !== "on" && value !== "off") {
      throw new Error(`env ${name} invalid value: "${raw}" (expected on|off; empty string = unset, default ${fallback ? "on" : "off"})`)
    }
    return value === "on"
  }
  const agentRaw = env[SWITCH_ENV.agent]
  const agent = agentRaw === undefined || agentRaw === "" ? SWITCH_DEFAULTS.agent : agentRaw
  if (agent !== undefined && agent !== "opencode" && agent !== "claude") {
    throw new Error(`env ${SWITCH_ENV.agent} invalid value: "${agentRaw}" (expected opencode|claude; empty string = unset, the project config decides)`)
  }
  return {
    steer: onOff(SWITCH_ENV.steer, env[SWITCH_ENV.steer], SWITCH_DEFAULTS.steer),
    ask: onOff(SWITCH_ENV.ask, env[SWITCH_ENV.ask], SWITCH_DEFAULTS.ask),
    analysis: onOff(SWITCH_ENV.analysis, env[SWITCH_ENV.analysis], SWITCH_DEFAULTS.analysis),
    synthesis: onOff(SWITCH_ENV.synthesis, env[SWITCH_ENV.synthesis], SWITCH_DEFAULTS.synthesis),
    regression: onOff(SWITCH_ENV.regression, env[SWITCH_ENV.regression], SWITCH_DEFAULTS.regression),
    agent,
  }
}

// Non-default effective items (startup log): a comma list of `name=value` entries; the
// default combination returns undefined (silent). The external server URL is
// not a parsed switch (see SWITCH_ENV.server), so it is read from `env`
// (process.env in the run) and named only when set — unset or empty keeps the
// line byte-identical with a run that does not reuse a server.
export function nonDefaultSwitches(switches: Switches, env: Record<string, string | undefined> = process.env): string | undefined {
  const items = [
    switches.steer === SWITCH_DEFAULTS.steer ? undefined : `${SWITCH_ENV.steer}=${switches.steer ? "on" : "off"}`,
    switches.ask === SWITCH_DEFAULTS.ask ? undefined : `${SWITCH_ENV.ask}=${switches.ask ? "on" : "off"}`,
    switches.agent === undefined ? undefined : `${SWITCH_ENV.agent}=${switches.agent}`,
    switches.analysis === SWITCH_DEFAULTS.analysis ? undefined : `${SWITCH_ENV.analysis}=${switches.analysis ? "on" : "off"}`,
    switches.synthesis === SWITCH_DEFAULTS.synthesis ? undefined : `${SWITCH_ENV.synthesis}=${switches.synthesis ? "on" : "off"}`,
    switches.regression === SWITCH_DEFAULTS.regression ? undefined : `${SWITCH_ENV.regression}=${switches.regression ? "on" : "off"}`,
    env[SWITCH_ENV.server] ? `${SWITCH_ENV.server}=${displayUrl(env[SWITCH_ENV.server]!)}` : undefined,
  ].filter((item): item is string => item !== undefined)
  return items.length ? items.join(", ") : undefined
}

// Full switch description (verbose log; same `name=value` shape as the non-default
// list).
export function formatSwitches(switches: Switches): string {
  return [
    `${SWITCH_ENV.steer}=${switches.steer ? "on" : "off"}`,
    `${SWITCH_ENV.ask}=${switches.ask ? "on" : "off"}`,
    `${SWITCH_ENV.agent}=${switches.agent ?? ""}`,
    `${SWITCH_ENV.analysis}=${switches.analysis ? "on" : "off"}`,
    `${SWITCH_ENV.synthesis}=${switches.synthesis ? "on" : "off"}`,
    `${SWITCH_ENV.regression}=${switches.regression ? "on" : "off"}`,
  ].join(", ")
}

let memo: Switches | undefined

// Resets the memo so the next autoSwitches() re-parses. Every declaration
// resets: each run start parses its own snapshot (a process that runs twice —
// tests — must never carry one run's frozen snapshot into the next run).
// (Formerly setSwitchModelRegistry, the model-registry facts' plumbing —
// the facts widened OPENCODE_AUTO_MODEL's grammar and died with the routing
// machinery, plans/0317; the memo reset is what remains of the seam.)
export function resetSwitches(): void {
  memo = undefined
}

// Runtime switch access (memoized once, consistent across the whole pipeline): the
// first call parses process.env — an invalid value throws there, and the outermost
// caller (the CLI) turns it into exit code 1; it also lists the non-default effective
// items in the startup log (default combination silent, verbose shows the full set)
// and the notices of any set retired variables (never an error, see
// RETIRED_SWITCHES). Afterwards it always returns the same object.
export function autoSwitches(): Switches {
  if (memo) return memo
  memo = parseSwitches(process.env)
  const changed = nonDefaultSwitches(memo)
  if (changed) log(`⚙ experimental switches (OPENCODE_AUTO_* env vars, this run only): ${changed}`)
  vlog(`⚙ experimental switches (full): ${formatSwitches(memo)}`)
  for (const note of retiredSwitchNotes(process.env)) log(note)
  return memo
}

// Runtime override for tests (the synthesis grant's off/on flip in
// executor-synthesize's pins): mutates the memoized object in place, so every
// holder of autoSwitches() sees the values in force; like the switches
// themselves, nothing is persisted. (The run start's degradation clamp — the
// capability fleet's per-flag forcing — retired with the capability machinery,
// plans/0317.)
export function clampSwitches(patch: Partial<Switches>): void {
  Object.assign(autoSwitches(), patch)
}
