// Import-direction enforcement (plan M0.7 / F11; D8 one-way domain deps).
// Verbal conventions decay; this suite makes them assertions. It scans src/ at
// runtime and checks, in order of increasing abstraction:
//   1. classification   — every src module is consciously placed in a D8 domain
//   2. acyclicity       — the runtime (value) import graph stays a DAG, and
//                         so does the full graph with type-only edges counted
//                         (`import type`, an `import { type … }` whose every
//                         specifier is type-marked, and `import("./x")` type
//                         expressions)
//   3. chain layering   — the session-driving chain stays strictly layered (0024 §D.2)
//   4. one-way rules    — documented one-way invariants (0024 §D.2)
//   5. domain entries   — a provider-domain module, placed in src/<domain>/
//                         or still flat, never imports driver, and crosses
//                         into other domains only via their entry (interface)
//                         modules (the flat files joined the rule when E3
//                         retired the FROZEN_IMPORTS transition guard)
//   6. hygiene          — shells are never imported; relative imports either stay
//                         inside src/ or embed assets via `with { type: "file" }`
//   7. sub-domains      — driver modules carry a sub-domain (R10); the value
//                         edges between sub-domains stay inside SUBDOMAIN_EDGES,
//                         a seed that may only shrink, with contract a leaf over
//                         types and no engine → pipeline edge
//   8. no HTTP          — the core imports no HTTP module and calls no HTTP
//                         server API (0067 §三.1: the core never imports HTTP;
//                         serving belongs to a shell)
//   9. seam policy reach — the run-services seam's member homes reach
//                         pipeline/policies modules only as SEAM_POLICY_REACH
//                         declares, and every declared edge stays live
//                         (plans/0196 D2, finding 0165-174)
//  10. exports shape    — package.json's exports map keeps its ruled open
//                         shape (plans/0196 D1); drift in either direction
//                         amends that ruling, never a silent edit
// Any violation lists the offending edges; a legitimate new dependency means a
// conscious, reviewed edit to the tables below — never a silent one.
// Type-only edges count for every direction rule. For cycles they are checked
// twice: the runtime check ignores them (TS erases them, so they cannot loop
// at run time), and a second check counts them — a cycle closed by type edges
// couples the modules all the same, and the control-modules cycle such edges
// closed is what the src/control-types.ts leaf removed.
import { describe, expect, test } from "bun:test"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"

const SRC = resolve(import.meta.dir, "..", "src")

type Domain = "intent" | "phases" | "document" | "agent" | "driver"

// ---------------------------------------------------------------------------
// Configuration — edit consciously; every edit is a reviewed architecture event
// ---------------------------------------------------------------------------

// D8 provider-domain directories under src/ (dir name = domain name). Files
// inside are auto-classified; flat src/*.ts files must appear in CLASSIFIED.
const DOMAIN_DIRS: ReadonlySet<string> = new Set(["intent", "phases", "document", "agent"])

// The only modules of a provider domain that other domains (incl. driver) may
// import — the "only via interfaces" rule (D8). Extend deliberately as a domain
// grows a published surface. Paths are src-relative keys without extension.
const DOMAIN_ENTRIES: Record<Exclude<Domain, "driver">, string[]> = {
  // intent: types = the frozen schema (M1.1); load = the pack-acquisition
  // surface (built-in registry + project overlay); guarantees = the pack's
  // declared consistency contract — the assert-line parser and evaluator the
  // render gate reads and the run boundary catches (plans/0080 §2);
  // test-lanes = the `### test-lanes` suite-table parser (plans/0096 D3),
  // published for the render layer's table join and preflight's grammar
  // check (Stage 3's driver scheduler reads the same parse). Published
  // together so the driver never reaches past them into the domain.
  intent: ["intent/types", "intent/load", "intent/guarantees", "intent/test-lanes"],
  // phases: registry = the type registry and phases-value resolution; custom =
  // the project type loader (M3.6, .opencode/auto/phases/<type>.md), which the
  // driver calls where it validates config and preflights a run.
  phases: ["phases/registry", "phases/custom"],
  // document: spec = the artifact-spec
  // machinery (M1.4 — the `Artifacts:` declaration parser, decompose/state-file spec
  // tables, generic spec-driven checker), the domain's published acquisition
  // surface for artifact checks; roles = the role model (M2.3 — classifier,
  // per-role policies, protect list, handoff protocol checks); state = the
  // todo.md/done.md subtask state protocol (M2.3 move from subtask-state.ts);
  // process-refs = the P1 prohibition scan (M2.3); unit = the unified unit
  // model (M3.1 — refs, state scan, index parser and its tick, dependency
  // checks), first consumed by the phase directory layout (M3.3). E3 added
  // the domain's flat published files once the flat provider files joined the
  // entry rule: docpaths = the single path-construction point (plans/0010),
  // round-brief = the round brief stub and section readers (M4.2) — both
  // always were document surface other domains build on. brief joins as an
  // entry by plans/0169: the `## Project brief` proposal reader is the one
  // home of that grammar (P5), and the phases domain's human gate consumes
  // it — the surface its own classification comment names as shared by the
  // survey release and the pre-round analysis release.
  // (document/types, the frozen document schema's one-time entry module,
  // dissolved to roles/spec/git by plans/0317 — its three homes are entries
  // or the producer already.)
  // round-grammar exposes the same document vocabulary to readers and prompt slots (0361).
  document: ["document/roles", "document/round-grammar", "document/spec", "document/state", "document/process-refs", "document/unit", "docpaths", "round-brief", "brief"],
  // agent: opencode/server = the opencode
  // host factory (MA.3: `manage` → AgentHost), the one adapter-specific module
  // the driver may name — only to construct the host; everything after that
  // goes through the AgentClient/AgentHost types. claude/host = the claude
  // headless host factory (MA.5, plans/0041), same role: a shell's
  // registration names it to construct the host (the selection helper that
  // once picked it through the project's agent key left with the push layer,
  // and the config key and its switch with plans/0328).
  // agent/urls joined the entries at plans/0180 D1: the one server-URL
  // display rule is a pure leaf both domains read (switches and
  // models-describe may not reach the agent host — the one-way invariant
  // below — so the leaf itself is the interface).
  // (agent/types, the frozen interface's one-time entry module, retired with
  // plans/0317 — the interface's home moved whole into src/shell.ts, the
  // shell seam; the adapters import it type-only under the exceptions table
  // below.)
  agent: ["agent/opencode/server", "agent/claude/host", "agent/urls"],
}

// Standing type-only crossings of the provider→driver boundary (D8). The
// rule above counts type edges; these rows are the exceptions this change's
// rulings created, each a conscious architecture event with its why — a new
// row is an architecture event, never a silent edit, and a row whose edge
// disappears is removed in the same change.
const DOMAIN_TYPE_EXCEPTIONS: Array<{ from: string; to: string; why: string }> = [
  // The frozen agent interface (plans/0037 D8, nine amendments) moved whole
  // into src/shell.ts — plans/0317's relocation, the shell seam being the
  // surviving module whose own subject is the run's agent boundary. The
  // adapters import the interface types, type-only, binding no driver
  // behavior; the "self-contained provider domain" letter travels with the
  // file that carries it.
  { from: "agent/claude/client", to: "shell", why: "the frozen agent interface's home is src/shell.ts (plans/0317)" },
  { from: "agent/claude/contract", to: "shell", why: "the frozen agent interface's home is src/shell.ts (plans/0317)" },
  { from: "agent/claude/host", to: "shell", why: "the frozen agent interface's home is src/shell.ts (plans/0317)" },
  { from: "agent/claude/stream", to: "shell", why: "the frozen agent interface's home is src/shell.ts (plans/0317)" },
  { from: "agent/opencode/client", to: "shell", why: "the frozen agent interface's home is src/shell.ts (plans/0317)" },
  { from: "agent/opencode/events", to: "shell", why: "the frozen agent interface's home is src/shell.ts (plans/0317)" },
  { from: "agent/opencode/server", to: "shell", why: "the frozen agent interface's home is src/shell.ts (plans/0317)" },
  // AddedLine moved to its producer (git.ts unitAddedLines) — plans/0317's
  // dissolution of document/types; the P1 scan imports the line type it
  // consumes, type-only.
  { from: "document/process-refs", to: "git", why: "AddedLine's home is its producer src/git.ts (plans/0317)" },
]

// Classification of flat src/ files (allowlist). Per plan §3 the provider
// domains' current landing spots are tagged with their future domain; the
// orchestration plane is driver. A file that moves into a domain directory must
// have its entry removed here (dir classification takes over; keeping both fails).
const CLASSIFIED: Record<string, Domain> = {
  // intent (plan §3: mode.ts / template.ts / prompt.ts)
  mode: "intent",
  template: "intent",
  prompt: "intent",
  "prompt-slots": "intent",
  "prompt-frame": "intent",
  // The shared overlay-directory loader (plans/0102 D6): the
  // .opencode/auto/<sub>/<name>.md read the mode and intent-pack
  // registries both sit on — a leaf of the domain the two surfaces share.
  overlay: "intent",
  // phases (plan §3: phases.ts)
  phases: "phases",
  // document (plan §3: docpaths.ts / doccheck.ts / protect.ts; the M1.0
  // subtask state protocol moved into document/state.ts in M2.3)
  docpaths: "document",
  doccheck: "document",
  // The demand table's grammar and reader (plans/0324 D2): the assurance
  // table's twin, seated in the document domain — a leaf over docpaths'
  // path alone (it reads one file and judges its table: no git, no
  // receipts, the reasons its twin sits in the driver's kernel), consumed
  // by the executor coordinator's menu.
  demands: "document",
  // The round brief docs/R-NN/round.md: stub and section readers (M4.2, plans/0049 G2).
  "round-brief": "document",
  // The project brief .opencode/auto/brief.md: stub and reader (plans/0052 D9),
  // and since plans/0084 the approved-proposal install shared by the survey
  // release and the pre-round analysis release.
  brief: "document",
  protect: "document",
  "agents-block": "driver",
  // The pre-round project analysis docs/analysis.md (plans/0084): stub and
  // grammar (the roadmap round lines, the release checks) — the plan
  // prelude's route helper; driver, not document, because it reads the
  // phases domain's fork/clarified parsers and registry resolution directly.
  analysis: "driver",
  // The assurance family's single home (plans/0244): the round-delta
  // measurement (D1), and — as its stages land — the assurance table
  // loader, the due set and the cover-set check (D2/D4). Driver, in the
  // kernel's records family (see SUBDOMAIN), because it measures git and
  // reads the receipts the run's records already hold; the planning loops
  // and the close arms consume it, never the reverse.
  assurance: "driver",
  // Intent bundles (plans/0079 §3): the parse/materialize/register surface of
  // the named policy bundle — init-time installation machinery that validates
  // policy files (through the intent/phases/mode parsers) and writes them,
  // the same seat config.ts holds; driver, not the intent domain, because it
  // reads the config/opts shapes it stamps.
  bundle: "driver",
  // Bundle provenance (plans/0100 D1/D2): the committed sidecar's pure half —
  // the stamp build/serialize/parse and the three-state comparison over
  // stamp/disk/binary text maps. Init-time detection machinery beside bundle;
  // imports nothing at all (the callers hand the texts in), so its placement
  // is the runtime plane bundle/config-fix occupy.
  provenance: "driver",
  // Policy identity (plans/0319 Stage C1, plans/0351): the one home of a
  // composition's per-layer resolution — which resolved text each of the six
  // layers contributed (the frame over the engine events a render emitted,
  // the intent/mode/phase texts through the loaders' own resolution order,
  // the round over the source documents read back by path) — and of the
  // record of their identities plus the formulation todo's `Policy-<Layer>:`
  // field grammar. Driver, not the intent domain: it reads the target's round
  // documents and composes the digest home (provenance) over the provider
  // loaders.
  "policy-identity": "driver",
  // The bundle sync command's core (plans/0100 D4/D5): plan/apply/format on
  // the config-fix shape — the write side of the provenance detection, over
  // the same init-time surfaces bundle/config-fix manage.
  sync: "driver",
  clean: "driver",
  // The person's release command (plans/0116): clarifyGate — the state-
  // resolving write of `Clarified: yes` into the one document a gate awaits,
  // its commit. Sits with close/transfer at the person-command plane.
  clarify: "driver",
  // Closing units: closeUnit, the mechanical handover, the close commit
  // (plans/0053 D17–D21).
  close: "driver",
  config: "driver",
  // The one init/amend sequence (plans/0193 D4): the check-and-write order
  // both shells' entries call with their parsed keys, I/O adapter and
  // wording record — config-layer machinery beside config/config-fix/
  // external-dirs, reaching git's kernel primitives over the table's
  // runtime→kernel edge.
  "config-op": "driver",
  // The run banner and the phase progress line (plans/0193 D1): the one
  // emitter family every shell's run/plan entries and the status view render
  // through — pure line assembly over config/phases and the served surface.
  banner: "driver",
  // Config fix: the rule table behind `fix` (plans/0052 D10).
  "config-fix": "driver",
  // The root-symlink external_directory stamp (plans/0122): the scan and
  // the additive insert init/fix share — config-layer machinery beside
  // config-fix.
  "external-dirs": "driver",
  confirm: "driver",
  // The person-proxy brief (plans/0105): the read-only renderer behind the
  // shell's flagless `driver-helper` — the six-block brief from live state,
  // over the existing predicates and plan.ts's stop-line twins.
  "driver-helper": "driver",
  // The manual-driver prompt suite installer (plans/0093): resyncs the
  // suite's files into a target directory; embedded copies, no rendering.
  "install-prompts": "driver",
  // The run-events journal (plans/0061 R4/F1): the append-only writer of
  // `.auto/run-events.jsonl` — the input log at the engine's I/O seam (turn
  // inputs, fx results, clock readings) and the decision events (the
  // executed effects). The spine and the production fx append; the loop
  // rotates the file at the run start. Types-only reach into the contract.
  "engine/events": "driver",
  gitignore: "driver",
  git: "driver",
  // The lane-worktree family (plans/0102 E-α2, split out of git.ts):
  // worktree creation/teardown for the lane park, the tier-1 sparse
  // materialization + reflink probe, the lane landing merge — a leaf beside
  // git.ts, importing its spawn helper and shared merge vocabulary.
  "git-worktree": "driver",
  // The branch-isolation and landing family (plans/0102 E-α2, split out of
  // git.ts): isolateRound and the `land` command's git half — a leaf beside
  // git.ts, reaching into git-worktree.ts for currentBranch.
  "git-land": "driver",
  handover: "driver",
  // Branch-isolation landing (plans/0074 §2.3, U-L2): landUnit — the `land`
  // command's orchestration half over git's landing primitives — plus the
  // preflight leftover report; pipeline beside close, the person-invoked
  // command core it mirrors.
  land: "driver",
  // The fork command's core (plans/0128): forkTask — the experiment
  // environment's worktrees over git's kernel primitives and the Auto-Task/
  // Auto-Nested trailer grammar; pipeline beside land, the person-invoked
  // command core it mirrors.
  fork: "driver",
  // The release gate (plans/0103 D2/D3; the scan's set 0119): releaseCheck
  // — per destination repository the clean-tree check and the destination
  // containment scan under the release posture; read-only beside land, the
  // person-invoked gate it mirrors.
  release: "driver",
  knowledge: "driver",
  // The run lock .auto/run.lock (plans/0053 D1–D3).
  lock: "driver",
  log: "driver",
  numbering: "driver",
  opts: "driver",
  // plan's prelude and stop lines (plans/0053 D4–D8); never imports the loop.
  plan: "driver",
  // transfer, the single advance command (plans/0101 D2): the
  // person-bracketed boundaries — shape resolution and stops beside plan's
  // row machinery (which it shares through establishRoundSetup).
  transfer: "driver",
  // The planning input plan-input.md: read, persist, commit (plans/0053 D9).
  "plan-input": "driver",
  // The planning renderers, moved out of prompt.ts (plans/0053 A2).
  "formulate": "driver",
  "prompt-plan": "driver",
  // The formulation synthesis module (plans/0097): the ledger grammar,
  // the mechanical validation and the constructor one-shot — beside its
  // orchestration home loop-plan, above the prompt/render domains it reads.
  "formulate-synthesis": "driver",
  // The formulation composition state (plans/0097 D3): the gathering both
  // the floor and the synthesis compose from, split out of loop-plan
  // (plans/0235).
  "formulate-parts": "driver",
  // The render facts' composition helper (plans/0061 E2): the one PromptFacts
  // value builder the render callers share — the prompt globals, the library
  // handle, the switch-derived ask tier and the implement-entry fallback.
  // runtime: it composes the run's process-level inputs (switches, the pack
  // loader, the template registry) for every sub-domain that renders.
  "prompt-facts": "driver",
  reset: "driver",
  resolve: "driver",
  resume: "driver",
  // The round-close gate (M4.2, plans/0049 G8; the scan's set 0119): the
  // destinations' P1 scan (git's modified view), build, close listing (the
  // round-report check retired, plans/0109 D1).
  "round-close": "driver",
  // The roadmap grammar of docs/analysis.md (plans/0084, split from analysis
  // by plans/0114 D4): the machine-parsed round lines and the released
  // readers over them — the runtime plane's detection sites (fix's
  // supersession finding) reach them beside the pipeline's establishment
  // resolution; it reads only the provider domains (docpaths, phases).
  roadmap: "driver",
  // The run-status event table (the headless direction's P2a, plans/0067
  // and its review): the frozen, additive-only vocabulary the P2 emitter
  // will publish — types and declaration tables only, importing nothing;
  // the emitter and the SSE / question-queue consumers read it without
  // binding behavior.
  "run-status-schema": "driver",
  // The driver-status emitter (the headless direction's P2b): emission of
  // the P2a vocabulary at the driver's narrative points, through the log.ts
  // setter-injection family (module-level sinks) and its own `.auto/`
  // journal; reaches the schema module's types only.
  "run-status": "driver",
  script: "driver",
  // The regression lane (plans/0098): the two-level pass's complete tier —
  // the background slot, the receipts, the phase-close hold. Driver like
  // script: it runs processes and reads git, above the intent domain,
  // below nothing the engine owns.
  regression: "driver",
  // The sealed reference wall (plans/0132): the closed predicate derived
  // from disk and git, the three-step close riding the person's advance, the
  // admission scan over the regression lanes and the sealed channel's one
  // diff check. Driver like regression: it reads git, runs the lane
  // machinery and writes opencode.json through protect's allowWrite.
  wall: "driver",
  shell: "driver",
  status: "driver",
  switches: "driver",
  // The task store (M3.4): task units + runtime state; replaced plan.ts.
  tasks: "driver",
  // The standalone work order and its adopt step (plans/0076, T-137): the
  // guest-model halves behind plan's prelude rows 12–13 (the export's render
  // composition and the adopt's validation/test-handover/commit body).
  "work-order": "driver",
  "executor-steps": "driver",
  "executor-coordinator": "driver",
  "executor-worktree": "driver",
  "task-handoff": "driver",
  "lane-scope": "driver",
  // The blockage dossier and honest block line (plans/0082 §2 D1/D2), the
  // strict remediation-plan parser and the blockage document's shape (§4
  // D5 / §5 D6): the pure half every covered block site builds on.
  blockage: "driver",
  // The remediation executor (plans/0082 §5 D7): the prelude row's
  // mechanical body over the Choice marks — plan.ts's prelude and
  // loop-preflight's run-side row (plans/0172 D2) import this module, so it
  // starts no session and imports no session-driving layer, exactly the
  // constraint plan itself lives under.
  "blockage-execute": "driver",
  // Adding one task by hand (--new-task): the mechanical, no-session half
  // of append planning (plans/0058); called from plan's prelude.
  "task-add": "driver",
  // The close-audit unit's constructor (plans/0244 D5): the driver-side
  // write the close arms call — an addTask-shaped task construction plus
  // the green path's baseline citations; called from the close arms.
  "close-audit": "driver",
  "templates.d": "driver",
  usage: "driver",
}

// The driver domain's logical sub-domains (R10, plans/0061 §2.2/§4.10): the
// one column CLASSIFIED's driver rows carry besides their domain. No barrels
// and no physical moves came with it (R9/R10's rejections) — the column is
// the whole mechanism. Every driver-classified module carries exactly one
// sub-domain; provider-domain modules never do. The ratchet over the column
// (SUBDOMAIN_EDGES below) runs on the value graph: a type-only import binds
// no run time, and the contract sub-domain is exactly the shape that stays
// reachable as types ("leaf over types") — the type side stays governed by
// the type-counted acyclicity rule and by RANK, which do count type edges.
//
// Members as §4.10 lists them, with the landing-time facts beside them:
// - `check` (runtime until A4) is gone — A4 retired it.
// - `protect` (runtime in §4.10) is a document-domain flat file since M2.3,
//   not a driver module, so it carries no sub-domain.
// - `models-schema` (policies) landed with E4 beside the loader: the
//   registry's types and schema tables, split out of `models` by R14.
// - AUTO-DECISION: §4.10 lists `lock` in both kernel and runtime; it sits in
//   runtime (its only src imports are log and shell — both runtime — and the
//   run lock is a process-level facility, not task-store or commit state).
// - AUTO-RESOLVE: may `testrun` and `script` sit in §4.10's pipeline when the
//   no-engine→pipeline rule must be green at this unit's seed? -> no, they sit
//   in kernel (with them in pipeline the rule cannot hold: engine/fx
//   value-imports testrun's executeTest/resolveTestScript — §4.2's own "the
//   production TurnFx over … testrun" — and exec-session value-imports both
//   testrun and script, while the plan itself calls these the engine's
//   "kernel fx calls" (§6.3 D8) and kernel is the sub-domain the engine
//   already reaches for its effects (git, handover, stats); keeping them in
//   pipeline would force a permanent exception list onto a rule the plan
//   states as absolute, and E1's touch set allows no src edit that would
//   remove the edges instead). testrun itself died with the test channel
//   (plans/0321 B3); `script` keeps its kernel seat.
// - AUTO-DECISION: §4.10 names no home for some driver modules; the omitted
//   get the placement their imports and role give them: `git-ops` (kernel —
//   the git service's home, beside git and unit-commit), `resolve` (kernel —
//   the proxy-answer ledger, run-recorded state beside stats and handover;
//   a pure leaf), `prompt-plan` (pipeline — the planning renderers, beside
//   loop-plan), `round-close` (pipeline — plan's prelude gate), `clean`,
//   `confirm`, `reset` (runtime — the destructive-op guards and the reset
//   command, beside config and shell), `templates.d` (runtime — the ambient
//   asset declarations; it imports nothing, so the placement is nominal).
type Subdomain = "contract" | "kernel" | "engine" | "policies" | "pipeline" | "runtime"

const SUBDOMAIN: Record<string, Subdomain> = {
  // kernel — the task store, the git/commit boundary and the run's records:
  // what every session-driving layer stands on and reaches for its effects.
  tasks: "kernel",
  git: "kernel",
  // The git.ts split's two leaves (plans/0102 E-α2): kernel beside git —
  // the lane-worktree family and the branch-isolation/landing family, both
  // importing the spawn helper and shared vocabulary from their root.
  "git-worktree": "kernel",
  "executor-worktree": "kernel",
  "git-land": "kernel",
  numbering: "kernel",
  resume: "kernel",
  handover: "kernel",
  resolve: "kernel",
  script: "kernel",
  // The assurance family (plans/0244): the round-delta measurement, the
  // assurance table, the due set and the cover-set check — the run's
  // records read one layer deeper (git) and served to the pipeline's
  // planning loops and close arms; it starts no session and touches no
  // session-driving module.
  assurance: "kernel",
  // The regression lane (plans/0098): the driver-run processes' sibling —
  // one background lane over a disposable tree copy, receipts, coverage.
  regression: "kernel",
  // The sealed reference wall (plans/0132): the regression lane's sibling —
  // the admission reuses its machinery; the close, the predicate and the
  // sealed-channel check are pure git/file reads and writes around it.
  wall: "kernel",
  "engine/events": "engine",
  usage: "policies",
  // The composition state the formulation renderers share (0097 D3), split
  // out of the retired loop-plan by plans/0235.
  "formulate-parts": "pipeline",
  // The branch-isolation landing command (plans/0074 U-L2): pipeline beside
  // close — the person-invoked return path of a round's isolation, reaching
  // git's kernel primitives and the runtime config/shell only.
  land: "pipeline",
  // The fork command (plans/0128): pipeline beside land — the person-invoked
  // experiment environment over git's kernel primitives, the trailer grammar
  // and the shell profile only.
  fork: "pipeline",
  // The release gate (plans/0103 D2/D3): pipeline beside land — the
  // person-invoked read-only gate over the destination repositories,
  // reaching git's kernel primitives and the document scan only.
  release: "pipeline",
  // The person-proxy brief (plans/0105): pipeline beside plan — the
  // read-only renderer of the six-block brief over the same stop-line
  // emitters and predicates plan/transfer/the loop print through; it
  // deliberately sits below the loop (like plan and close), rendering
  // through plan.ts's lines-returning twins.
  "driver-helper": "pipeline",
  plan: "pipeline",
  // Transfer applies the state-resolved round and phase boundaries.
  transfer: "pipeline",
  // clarify, the person's release command (plans/0116): pipeline beside
  // close — one state-resolving write over the same gate readers, reaching
  // no session-driving layer.
  clarify: "pipeline",
  "plan-input": "pipeline",
  // The pre-round project analysis docs/analysis.md (plans/0084): stub and
  // grammar of the analysis route — pipeline beside plan, its only consumer;
  // it reaches only the provider domains (document, phases), so it binds no
  // new driver edge.
  analysis: "pipeline",
  "formulate": "pipeline",
  "formulate-synthesis": "pipeline",
  "prompt-plan": "pipeline",
  close: "pipeline",
  "task-add": "pipeline",
  // The close-audit unit's constructor (plans/0244 D5): pipeline beside
  // formulate and task-add — the addTask-shaped driver write the close arms
  // call, reaching the task store, the numbering floor and git's kernel
  // primitives, never the loop.
  "close-audit": "pipeline",
  knowledge: "pipeline",
  status: "pipeline",
  "round-close": "pipeline",
  // The standalone work order and its adopt step (plans/0076, T-137): the
  // guest-model halves behind plan's rows 12–13 — the export's render
  // composition (constitution preamble + the whole-task prompt under the
  // attended flag) and the adopt's validation / test-handover / commit body.
  // Pipeline beside plan, its only caller.
  "work-order": "pipeline",
  "executor-steps": "pipeline",
  "executor-coordinator": "pipeline",
  // C4's fix view reads the formulation-floor composition. Init and amend
  // use fix's hint alongside their own project setup reads.
  "config-fix": "pipeline",
  "config-op": "pipeline",
  "task-handoff": "pipeline",
  "lane-scope": "pipeline",
  // The 0082 blockage family and the charter clamp (pipeline beside the
  // loops that call them and the plan prelude that executes the marks).
  blockage: "pipeline",
  "blockage-execute": "pipeline",
  // runtime — the process plane: switches, logging, services, options,
  // config, the agent start, the shell profile and the run lock.
  switches: "runtime",
  log: "runtime",
  opts: "runtime",
  config: "runtime",
  // The root-symlink external_directory stamp (plans/0122): init-time
  // config-layer machinery beside config-fix — node builtins plus, since
  // plans/0188 D3, the one git spawn (rev-parse --show-toplevel, the base
  // the relative edit-deny key is anchored to) over the runtime→kernel
  // edge the table below already allows.
  "external-dirs": "runtime",
  // The intent-bundle surface (plans/0079 §3): init-time installation
  // machinery beside config/config-fix — parse/materialize/register over the
  // policy files, reaching only the provider parsers and opts' mode words.
  bundle: "runtime",
  // The provenance sidecar's pure half (plans/0100): detection state for the
  // init-time plane — no value edges at all today; runtime so the detection
  // sites (preflight, fix, status, sync) reach it without exception.
  provenance: "runtime",
  // Policy identity (plans/0319 Stage C1, plans/0351): runtime beside
  // provenance — it reads only the provider loaders (the pack, mode, phase
  // type and prompt-library texts) over the digest home, and every plane
  // that writes or derives a record consumes it (the task store's field
  // grammar in kernel, the executor steps' composition derivation and the
  // formulation sources in pipeline), so no other placement fits its edge
  // set.
  "policy-identity": "runtime",
  // The roadmap grammar of docs/analysis.md (plans/0114 D4, provenance's
  // precedent): the round-line parse and the released readers, split from
  // analysis (pipeline) so the runtime plane reaches them — fix's
  // supersession finding reads a covering line without binding a
  // runtime → pipeline edge; it reaches only provider domains (docpaths,
  // phases), so the placement adds no driver edge at all.
  roadmap: "runtime",
  // The bundle sync core (plans/0100 D4/D5): the person's upgrade command's
  // plan/apply/format, reaching bundle (the resolve/map), provenance (the
  // stamp) and config (the bootstrap's intent key) — the config-fix seat.
  sync: "runtime",
  shell: "runtime",
  // The run banner's emitter family (plans/0193 D1): runtime beside
  // config/shell — pure line assembly, the same seat the status view and
  // the shells' entries reach without a driver edge.
  banner: "runtime",
  gitignore: "runtime",
  "agents-block": "runtime",
  clean: "runtime",
  confirm: "runtime",
  // The manual-driver prompt suite installer (plans/0093): init-time
  // installation machinery beside config/config-fix/bundle — file copies
  // only, reaching config for the initialized-project check.
  "install-prompts": "runtime",
  reset: "runtime",
  // AUTO-DECISION: prompt-facts (the PromptFacts builder) sits in runtime —
  // it reads only the switches and the provider loaders (pack, template) and
  // is consumed by every sub-domain that renders (pipeline, engine, kernel,
  // policies alike), so no other placement fits its edge set.
  "prompt-facts": "runtime",
  "templates.d": "runtime",
  lock: "runtime",
  // AUTO-DECISION: run-status-schema (the run-status event table) sits in
  // runtime — its one consumer is the P2 emitter, which follows log.ts's
  // setter-injection family (the run services holder deliberately excludes
  // log.ts, so the vocabulary's home is the process plane, not a service
  // member); the module imports nothing, so the placement binds no edge.
  "run-status-schema": "runtime",
  // AUTO-DECISION: run-status (the driver-status emitter) sits in runtime —
  // it is the log.ts setter-injection family's own shape (a process-level
  // module beside the log and the stats handles, never a services member),
  // and every emission point below the entry modules (pipeline, kernel,
  // policies alike) reaches it through the seeded cross-sub-domain edges.
  "run-status": "runtime",
}

// The cross-sub-domain value edges measured at E1's commit (0061 §4.10): the
// seed of the ratchet. The list may only shrink — an edge not listed here
// fails the suite, and a listed edge the graph no longer produces is stale
// and must be removed. Two pairs are forbidden outright, in src/ and in this
// table alike: `contract → any other sub-domain` and `engine → pipeline`.
// Shrunk twice: `policies → engine` (0069 §2.2 D10, T-125) died when
// session-api's pure formatters moved into the runtime leaf src/format.ts —
// the seven edges the pair covered were all formatter imports, so the
// removal itself proved the pair stale — and `engine → kernel`/`engine →
// policies`/`engine → runtime`/`kernel → policies` (plans/0316) died with
// the push turn engine's modules. A future `policies → engine` edge
// must re-earn its place as a reviewed architecture event.
const SUBDOMAIN_EDGES: Array<[Subdomain, Subdomain]> = [
  ["kernel", "runtime"],
  ["pipeline", "kernel"],
  ["pipeline", "policies"],
  ["pipeline", "runtime"],
  ["runtime", "kernel"],
]

// The services seam's policy reach at member granularity (plans/0196 D2,
// finding 0165-174): the class ratchet cannot judge a seam home's policy
// dependencies — measured at 0196's ruling, `git-ops → charter-clamp` is the
// ONLY kernel→pipeline value edge in the graph (the class-wide allowance is
// exactly as wide as this one edge, so no second one could ever fail it),
// and `git-ops → resolve` is intra-kernel, invisible to every class pair.
// These entries are the run-services seam's declared policy edges, each a
// live fact with its why; the rule (checkSeamPolicyReach) is that a listed
// source home reaches no pipeline/policies member outside its declared set
// and that every declared edge still exists — a new policy reach into the
// seam or a dead declaration is an architecture event, never a silent edit.
// A new services member home joins the source set consciously, with its why.
const SEAM_POLICY_REACH: Array<{ from: string; to: string; why: string }> = [
  // (git-ops's two declared reaches — charter-clamp and resolve, the graph's
  // only kernel→pipeline value edge and its intra-kernel twin — retired with
  // the commit-boundary decorator, plans/0317. The seam has no policy reach
  // today; a new member home joins here consciously, with its why.)
]

  // Session-driving chain, bottom → top (0024 §D.2): imports between ranked
  // modules must go strictly downward in rank.
  const RANK: Record<string, number> = {
    // The run-events journal (plans/0061 R4/F1) held rank 2 of the
    // session-driving chain; the layers below it (the contract, the chain
    // transitions) retired with plans/0316/0317, and its writer half retired
    // with them — the row stays so the ordering rule has its anchor if the
    // journal's consumer census (0256 stage 6) grows the seam again.
    "engine/events": 2,
  }

// Documented one-way invariants (0024 §D.2 and the plan §2.5 layering). Kept
// explicit (some are implied by RANK) so the failure message carries the rationale.
const FORBIDDEN: Array<{ from: string; to: string[]; why: string }> = [
  {
    from: "close",
    to: ["formulate-parts"],
    why: "close is a deterministic driver command that starts no session (plans/0053 D17–D21); it must not import the planning loop's prompt assembly",
  },
  {
    from: "plan",
    to: ["formulate-parts"],
    why: "plan's prelude decides the routes that need no AI before any agent starts (plans/0053 D4); plan imports its own stop lines' assembly, never the reverse",
  },
  // AUTO-DECISION: driver-helper gets a one-way rule beside its classification row (plans/0105 D4 — the read-only command renders the person-proxy brief and does nothing else: no writes, no lock, no services, no session)
  {
    from: "driver-helper",
    to: ["formulate-parts"],
    why: "the person-proxy brief is read-only rendering over the existing predicates (plans/0105 D1/D4): it must not import the planning loops or the task pipeline — the stop lines reach it through plan.ts's lines-returning twins, never the reverse",
  },
]
// Leaf modules import no src module at all (type-only imports included), so
// any layer may depend on them without forming a cycle or reaching upward.
const LEAVES: Record<string, string> = {
  "document/round-grammar": "round document vocabulary is shared by the readers and their teaching (0361)",
  // (model-window and control-types retired with plans/0317; the leaves that
  // remain are in-domain files the dir classification covers.)
}

// The core does not know shells (shell-contract): never import shell packages,
// and never import this package by name instead of relatively.
const DENIED_PACKAGES = ["@opencode-ai/auto", "@opencode-ai/auto-migrate", "@opencode-ai/auto-core"]

// The core never imports HTTP (plans/0067 §三.1, the headless-service
// constitution): no HTTP module import and no HTTP server API anywhere in
// src/. Serving is a shell's duty — the service shell (packages/auto-server)
// owns Bun.serve, and the core it drives stays transport-free. The one network
// adjacency the core keeps is the opencode adapter's SDK client over the
// agent's own loopback server (agent/opencode/server.ts, the SDK's fetch
// injection point): a client, never a listener, and it imports no HTTP module
// of its own. Held verbally through the P2/P3 core changes (the emitter, the
// io/Interactive seam — both transport-blind by design), this suite makes the
// line an assertion: a planted `node:http` import or Bun.serve call fails it.
const HTTP_MODULES = ["http", "https", "http2", "node:http", "node:https", "node:http2"]
const HTTP_SERVER_APIS = [/Bun\.serve/, /Bun\.listen/, /Bun\.websocket/]

// ---------------------------------------------------------------------------
// Scan
// ---------------------------------------------------------------------------

type Edge = { to: string; typeOnly: boolean }

const modules: string[] = []
const edges = new Map<string, Edge[]>()
const externalImports = new Map<string, Set<string>>()

function walk(dir: string): void {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.tsx?$/.test(name)) modules.push(relative(SRC, p).replaceAll("\\", "/").replace(/\.tsx?$/, ""))
  }
}
walk(SRC)
modules.sort()

for (const key of modules) {
  const abs = join(SRC, key + ".ts")
  const text = readFileSync(abs, "utf8")
  const list: Edge[] = []
  const record = (spec: string, typeOnly: boolean): void => {
    if (!spec.startsWith(".")) {
      const pkg = spec.startsWith("@") ? spec.split("/").slice(0, 2).join("/") : spec.split("/")[0]
      if (!externalImports.has(key)) externalImports.set(key, new Set())
      externalImports.get(key)!.add(pkg)
      return
    }
    const target = relative(SRC, resolve(dirname(abs), spec)).replaceAll("\\", "/")
    if (!target.startsWith("..")) list.push({ to: target.replace(/\.tsx?$/, ""), typeOnly })
  }
  // `... from "spec"` — find the statement head to tell value imports from
  // `import type` / `export type` re-exports. Statements start at column 0.
  for (const m of text.matchAll(/from\s*["']([^"']+)["']/g)) {
    const start = Math.max(text.lastIndexOf("\nimport ", m.index), text.lastIndexOf("\nexport ", m.index))
    const head = start < 0 ? text.slice(0, m.index) : text.slice(start + 1, m.index)
    const typeOnly = /^import\s+type\b/.test(head) || /^export\s+type\b/.test(head) || allTypeSpecifiers(head)
    record(m[1]!, typeOnly)
  }
  // bare `import "spec"` (side-effect imports)
  for (const m of text.matchAll(/^import\s*["']([^"']+)["']/gm)) record(m[1]!, false)
  // `import("./spec")` in type position (`type X = import("./x").Y`, a
  // field's `x?: import("./x").T`): a type edge like `import type`.
  // An awaited import loads the module and is recorded as a value edge.
  for (const m of text.matchAll(/(await\s+)?\bimport\(\s*["']([^"']+)["']\s*\)/g)) record(m[2]!, m[1] === undefined)
  edges.set(key, list)
}

// Whether a `from`-statement's braces hold only `type`-prefixed specifiers
// (`import { type A } from …`, `import { type A as B } from …`): TypeScript
// erases such a statement entirely, so it is a type edge, not a value import —
// a mixed statement (`import { x, type A }`) keeps its value edge.
function allTypeSpecifiers(head: string): boolean {
  if (!/^(import|export)\s*\{/.test(head)) return false
  const braces = /\{([^}]*)\}/.exec(head)
  const specifiers = (braces?.[1] ?? "").split(",").map((part) => part.trim()).filter(Boolean)
  return specifiers.length > 0 && specifiers.every((part) => /^type[\s"']/.test(part))
}

function domainOf(key: string): Domain | "unclassified" {
  if (inDomainDir(key)) return key.split("/")[0] as Domain
  return CLASSIFIED[key] ?? "unclassified"
}
// a flat src/phases.ts must not be mistaken for a file inside a phases/ directory
const inDomainDir = (key: string): boolean => key.includes("/") && DOMAIN_DIRS.has(key.split("/")[0])
const entriesOf = (d: Domain): string[] => (d === "driver" ? [] : DOMAIN_ENTRIES[d])
// Driver modules carry their sub-domain beside the domain; every other
// module (provider domain, unclassified) has none.
const subdomainOf = (key: string): Subdomain | undefined => (domainOf(key) === "driver" ? SUBDOMAIN[key] : undefined)

// ---------------------------------------------------------------------------
// Rules
// ---------------------------------------------------------------------------

function checkClassification(): string[] {
  const problems: string[] = []
  const known = new Set(modules)
  for (const key of modules) {
    if (!inDomainDir(key) && !(key in CLASSIFIED)) problems.push(`unclassified module: src/${key}.ts — add it to CLASSIFIED (or move it into a D8 domain directory)`)
  }
  for (const key of Object.keys(CLASSIFIED)) {
    if (!known.has(key)) problems.push(`CLASSIFIED lists src/${key}.ts which does not exist — remove the stale entry`)
    else if (inDomainDir(key)) problems.push(`src/${key}.ts lives in a domain directory but is also in CLASSIFIED — remove the table entry (dir classification takes over)`)
  }
  return problems
}

// Depth-first cycle search over an adjacency map; returns one cycle as a
// closed node list (a → b → a), or null when the graph is acyclic.
function findCycle(adj: Map<string, string[]>): string[] | null {
  const NO_COLOR = 0
  const ACTIVE = 1
  const DONE = 2
  const color = new Map<string, number>()
  const stack: string[] = []
  const visit = (node: string): string[] | null => {
    color.set(node, ACTIVE)
    stack.push(node)
    for (const next of adj.get(node) ?? []) {
      const state = color.get(next) ?? NO_COLOR
      if (state === ACTIVE) return [...stack.slice(stack.indexOf(next)), next]
      if (state === NO_COLOR) {
        const found = visit(next)
        if (found) return found
      }
    }
    stack.pop()
    color.set(node, DONE)
    return null
  }
  for (const key of modules) {
    if ((color.get(key) ?? NO_COLOR) === NO_COLOR) {
      const found = visit(key)
      if (found) return found
    }
  }
  return null
}

function checkAcyclicity(): string[] {
  const valueAdj = new Map<string, string[]>()
  for (const [from, list] of edges) valueAdj.set(from, list.filter((e) => !e.typeOnly).map((e) => e.to))
  const cycle = findCycle(valueAdj)
  if (cycle) return [`runtime import cycle: ${cycle.join(" → ")}`]
  return []
}

// The same DAG requirement with type edges counted: TS erases them, so they
// cannot loop at run time, but a cycle through them still couples the modules
// (the control-modules cycle the src/control-types.ts leaf removed was closed
// by exactly such edges), so none may remain.
function checkTypeAcyclicity(): string[] {
  const adj = new Map<string, string[]>()
  for (const [from, list] of edges) adj.set(from, list.map((e) => e.to))
  const cycle = findCycle(adj)
  if (cycle) return [`import cycle (type edges counted): ${cycle.join(" → ")}`]
  return []
}

function checkChainLayering(): string[] {
  const problems: string[] = []
  for (const [from, list] of edges) {
    for (const e of list) {
      const rFrom = RANK[from]
      const rTo = RANK[e.to]
      if (rFrom === undefined || rTo === undefined) continue
      if (rTo >= rFrom) problems.push(`layer violation: src/${from}.ts (rank ${rFrom}) imports src/${e.to}.ts (rank ${rTo}) — the session-driving chain must stay strictly layered, imports point downward only (0024 §D.2)${e.typeOnly ? " [type]" : ""}`)
    }
  }
  return problems
}

function checkOneWayRules(): string[] {
  const problems: string[] = []
  for (const [from, list] of edges) {
    for (const rule of FORBIDDEN) {
      if (from !== rule.from) continue
      for (const e of list) {
        if (rule.to.includes(e.to)) problems.push(`one-way violation: src/${rule.from}.ts imports src/${e.to}.ts — ${rule.why}${e.typeOnly ? " [type]" : ""}`)
      }
    }
  }
  return problems
}

function checkLeaves(): string[] {
  const problems: string[] = []
  for (const [key, why] of Object.entries(LEAVES)) {
    if (!edges.has(key)) problems.push(`LEAVES lists src/${key}.ts which does not exist — remove the stale entry`)
    for (const e of edges.get(key) ?? []) problems.push(`leaf violation: src/${key}.ts imports src/${e.to}.ts — ${why}${e.typeOnly ? " [type]" : ""}`)
  }
  return problems
}

function checkDomainEntries(): string[] {
  const exceptions = new Set(DOMAIN_TYPE_EXCEPTIONS.map((row) => `${row.from}→${row.to}`))
  const problems: string[] = []
  for (const [from, list] of edges) {
    const dFrom = domainOf(from)
    if (dFrom === "unclassified") continue
    for (const e of list) {
      const dTo = domainOf(e.to)
      if (dTo === "unclassified") continue
      if (dFrom !== "driver") {
        // provider-domain module — placed in a domain directory or still flat
        // (the flat files joined with E3, when FROZEN_IMPORTS was retired):
        // never imports driver; crosses domains only via the other domain's
        // entry module. A declared type-only exception (DOMAIN_TYPE_EXCEPTIONS
        // above) is the one pass — a value edge never qualifies.
        if (dTo === "driver") {
          if (e.typeOnly && exceptions.has(`${from}→${e.to}`)) continue
          problems.push(`domain violation: src/${from}.ts (${dFrom}) imports driver module src/${e.to}.ts — provider domains must not depend on the driver domain (D8)`)
        }
        else if (dTo !== dFrom && !entriesOf(dTo).includes(e.to)) problems.push(`domain violation: src/${from}.ts (${dFrom}) imports src/${e.to}.ts (${dTo}) outside its entry list [${entriesOf(dTo).join(", ")}] — depend on a domain only via its interface module (D8)`)
      }
      if (dFrom === "driver" && inDomainDir(e.to) && !entriesOf(dTo).includes(e.to)) problems.push(`domain violation: src/${from}.ts (driver) imports src/${e.to}.ts (${dTo}) outside its entry list [${entriesOf(dTo).join(", ")}] — depend on a domain only via its interface module (D8)`)
    }
  }
  return problems
}

function checkHygiene(): string[] {
  const problems: string[] = []
  for (const [key, pkgs] of externalImports) {
    for (const pkg of pkgs) {
      if (DENIED_PACKAGES.includes(pkg)) problems.push(`shell/self import: src/${key}.ts imports "${pkg}" — the core does not know shells and imports itself relatively (shell-contract)`)
    }
  }
  return problems
}

// The no-HTTP constitution (plans/0067 §三.1): no HTTP module import (the
// externalImports scan already collected every bare and node:-prefixed
// specifier) and no Bun HTTP-server API in any module's text.
function checkNoHttp(): string[] {
  const problems: string[] = []
  for (const [key, pkgs] of externalImports) {
    for (const pkg of pkgs) {
      if (HTTP_MODULES.includes(pkg)) {
        problems.push(`HTTP import: src/${key}.ts imports "${pkg}" — the core never imports HTTP (plans/0067 §三.1); serving belongs to a shell`)
      }
    }
  }
  for (const key of modules) {
    const text = readFileSync(join(SRC, key + ".ts"), "utf8")
    for (const pattern of HTTP_SERVER_APIS) {
      if (pattern.test(text)) problems.push(`HTTP server API: src/${key}.ts calls ${pattern.source} — the core never serves; the service shell does`)
    }
  }
  return problems
}

function checkSubdomains(): string[] {
  const problems: string[] = []
  const known = new Set(modules)
  for (const key of modules) {
    if (domainOf(key) === "driver" && !(key in SUBDOMAIN)) problems.push(`sub-domain missing: src/${key}.ts is a driver module without a SUBDOMAIN entry — every driver module carries a sub-domain (R10)`)
  }
  for (const key of Object.keys(SUBDOMAIN)) {
    if (!known.has(key)) problems.push(`SUBDOMAIN lists src/${key}.ts which does not exist — remove the stale entry`)
    else if (domainOf(key) !== "driver") problems.push(`SUBDOMAIN lists src/${key}.ts which is not a driver module (${domainOf(key)}) — sub-domains classify the driver domain only (R10)`)
  }
  return problems
}

// Sub-domain edges are measured over value imports only (the column comment
// above states why); the table is the ratchet: no unlisted pair, no stale
// entry, and the two forbidden pairs hold in src/ and in the table alike.
function checkSubdomainEdges(): string[] {
  const problems: string[] = []
  const measured = new Set<string>()
  for (const [from, list] of edges) {
    const a = subdomainOf(from)
    if (a === undefined) continue
    for (const e of list) {
      if (e.typeOnly) continue
      const b = subdomainOf(e.to)
      if (b === undefined || a === b) continue
      measured.add(`${a}→${b}`)
      if (a === "contract") problems.push(`contract not a leaf: src/${from}.ts (contract) value-imports src/${e.to}.ts (${b}) — the contract sub-domain is types and pure functions only; it takes no value from any other sub-domain (R10)`)
      if (a === "engine" && b === "pipeline") problems.push(`engine reaches the pipeline: src/${from}.ts (engine) value-imports src/${e.to}.ts (pipeline) — the turn engine must not know the task pipeline (R10)`)
      if (!SUBDOMAIN_EDGES.some(([x, y]) => x === a && y === b)) problems.push(`new sub-domain edge: ${a} → ${b} (src/${from}.ts → src/${e.to}.ts) is outside SUBDOMAIN_EDGES — the allowlist may only shrink, so a new cross-sub-domain dependency is an architecture event, never a silent edit (R10)`)
    }
  }
  for (const [a, b] of SUBDOMAIN_EDGES) {
    const pair = `${a}→${b}`
    if (a === "contract") problems.push(`SUBDOMAIN_EDGES lists ${pair} — the contract sub-domain holds no edge to another sub-domain, not even an allowlisted one (R10)`)
    else if (a === "engine" && b === "pipeline") problems.push(`SUBDOMAIN_EDGES lists ${pair} — engine → pipeline is forbidden outright and may never be allowlisted (R10)`)
    else if (!measured.has(pair)) problems.push(`stale SUBDOMAIN_EDGES entry: ${pair} no longer occurs among src/'s value imports — remove it (the list may only shrink, and a dead entry hides the shrink)`)
  }
  return problems
}

// The services seam's policy reach (plans/0196 D2): every declared edge is a
// live module-to-module edge, and a listed source home reaches no
// pipeline/policies member outside its declared set. Type-only edges count —
// a type reach of policy into the seam couples it all the same (the header's
// standing convention for direction rules).
function checkSeamPolicyReach(): string[] {
  const problems: string[] = []
  const known = new Set(modules)
  for (const entry of SEAM_POLICY_REACH) {
    if (!known.has(entry.from)) problems.push(`SEAM_POLICY_REACH lists src/${entry.from}.ts which does not exist — remove the stale entry`)
    if (!known.has(entry.to)) problems.push(`SEAM_POLICY_REACH lists src/${entry.to}.ts which does not exist — remove the stale entry`)
  }
  for (const [from, list] of edges) {
    const declared = SEAM_POLICY_REACH.filter((entry) => entry.from === from).map((entry) => entry.to)
    if (declared.length === 0) continue
    for (const e of list) {
      const b = subdomainOf(e.to)
      if (b !== "pipeline" && b !== "policies") continue
      if (!declared.includes(e.to)) {
        problems.push(`seam policy reach: src/${from}.ts imports src/${e.to}.ts (${b}) outside SEAM_POLICY_REACH — the run-services seam's homes reach policy only as declared (plans/0196 D2); a new reach is an architecture event, never a silent edit${e.typeOnly ? " [type]" : ""}`)
      }
    }
  }
  for (const entry of SEAM_POLICY_REACH) {
    const list = edges.get(entry.from) ?? []
    if (!list.some((e) => e.to === entry.to)) problems.push(`stale SEAM_POLICY_REACH entry: src/${entry.from}.ts no longer imports src/${entry.to}.ts — remove it (the declaration tracks a live edge: ${entry.why})`)
  }
  return problems
}

// The package boundary's ruled shape (plans/0196 D1): the exports map is the
// declared seam every shell consumption rides on, ruled OPEN — `./*` maps
// every src module, `./templates/*` the embedded assets. A change in either
// direction (narrowing to an entry-module list, widening, re-shaping) amends
// that ruling and its shell-contract sentence; this pin makes the drift fail
// here first, naming the ruling.
function checkExportsShape(): string[] {
  const pkg = JSON.parse(readFileSync(join(SRC, "..", "package.json"), "utf8")) as { exports?: Record<string, string> }
  // 0282's amendment: the spec's published doc joins the map — the
  // protocol-doc ratchet's server arm resolves it by this specifier (the
  // specifier the only route from a shell, 0196 D1's own letter).
  const expected: Record<string, string> = { "./templates/*": "./templates/*", "./docs/protocol.md": "./docs/protocol.md", "./*": "./src/*.ts" }
  const got = pkg.exports ?? {}
  const keys = Object.keys(got).sort()
  const want = Object.keys(expected).sort()
  if (JSON.stringify(keys) !== JSON.stringify(want) || keys.some((k) => got[k] !== expected[k])) {
    return [`exports map drifted: package.json exports is ${JSON.stringify(pkg.exports)} — the ruled shape is ${JSON.stringify(expected)} (plans/0196 D1: the open ./* boundary stands by measured decision; any change amends that ruling, with the shells' specifier-only scans as the map's complement)`]
  }
  return []
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("import direction (M0.7 / F11)", () => {
  test("every src module is classified into a D8 domain", () => {
    expect(checkClassification().join("\n")).toBe("")
  })

  test("runtime import graph is acyclic", () => {
    expect(checkAcyclicity().join("\n")).toBe("")
  })

  test("registered prompt templates reach the engine through the shared exit (0319 D2)", () => {
    const consumers = modules.filter((key) => key !== "template" && /\brenderTemplate\b/.test(readFileSync(join(SRC, key + ".ts"), "utf8")))
    expect(consumers).toEqual(["prompt"])
  })

  test("import graph is acyclic with type edges counted", () => {
    expect(checkTypeAcyclicity().join("\n")).toBe("")
  })

  test("session-driving chain stays strictly layered (0024 §D.2)", () => {
    expect(checkChainLayering().join("\n")).toBe("")
  })

  test("documented one-way invariants hold (0024 §D.2)", () => {
    expect(checkOneWayRules().join("\n")).toBe("")
  })

  test("leaf modules import no src module", () => {
    expect(checkLeaves().join("\n")).toBe("")
  })

  test("domain boundaries are crossed only via entry modules (D8)", () => {
    expect(checkDomainEntries().join("\n")).toBe("")
  })

  test("no shell imports (core does not know shells)", () => {
    expect(checkHygiene().join("\n")).toBe("")
  })

  test("no HTTP imports or server APIs (0067: the core never imports HTTP)", () => {
    expect(checkNoHttp().join("\n")).toBe("")
  })

  test("every driver module carries a sub-domain (R10)", () => {
    expect(checkSubdomains().join("\n")).toBe("")
  })

  test("sub-domain value edges stay inside the seeded allowlist; contract is a leaf, no engine → pipeline (R10)", () => {
    expect(checkSubdomainEdges().join("\n")).toBe("")
  })

  test("the services seam's policy reach stays declared; every declared edge stays live (0196 D2)", () => {
    expect(checkSeamPolicyReach().join("\n")).toBe("")
  })

  test("the exports map keeps its ruled open shape (0196 D1)", () => {
    expect(checkExportsShape().join("\n")).toBe("")
  })
})
