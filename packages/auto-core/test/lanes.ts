// The lane manifest: every test file of this package, assigned to exactly one
// of two lanes (the completeness and shape rules live in test/lanes.test.ts,
// the runner in script/test-lane.ts):
// - `repo`: the file creates a git repository or spawns a process. In
//   practice it imports test/fixtures/runner.ts's repository helpers (directly
//   or through test/fixtures/loop.ts), calls Bun.spawn itself, or drives a
//   src-side spawn (runScript's bash, the agent pool's bin/server spawns).
// - `unit`: everything else — pure and in-memory, fast enough to serve as the
//   dev-loop gate on every machine. No `unit`-lane test may wait on a real
//   timer longer than 50 ms.
// AUTO-DECISION: borderline files are classified by what they actually do at
// runtime, not by import graph alone — e.g. test/script.test.ts spawns only
// through runScript (→ repo).
import { readdirSync } from "node:fs"

export type Lane = "unit" | "repo"

// Files that create a repository or spawn a process.
export const REPO_LANE: readonly string[] = [
  "test/agent-claude.test.ts",
  "test/agent-server.test.ts",
  // The assurance family (plans/0244): the delta measurement drives real
  // git repositories (establishment anchors, nested repositories).
  "test/assurance.test.ts",
  // The 0082 consented-remediation executor suite drives real git
  // repositories (remediation commits); its pure half stays in the unit lane,
  // and the diagnosis suite retired with the push loop (plans/0314).
  "test/blockage-executor.test.ts",
  // The phase boundary at transfer (plans/0101 D1; 0311): hand-seeded
  // boundary state over real git repositories — the commits and the handover
  // documents.
  "test/boundary.test.ts",
  "test/close.test.ts",
  // The close-audit unit's lifecycle (plans/0244 D5; 0278): real git
  // repositories — the construction commits, the re-opened phase, the
  // coordinator's audit grant and the baseline citations.
  "test/close-audit.test.ts",
  // The person's release command (plans/0116): real git repositories — the
  // release commits, the fold of the person's uncommitted fill, and the
  // advance fixtures beside survey-gate's and transfer's.
  "test/clarify.test.ts",
  // The worktree cleanliness gate (0232 D2): real git repositories, a nested
  // repository's dirt included.
  "test/clean.test.ts",
  // The composition census's path witnesses and its two readings (plans/0319
  // Stage A1; plans/0322): the production derivations over real git
  // repositories — the committed fixtures, the landed floor, the blocker's
  // commit under its task trailer.
  "test/composition-census-paths.test.ts",
  "test/config-fix.test.ts",
  // The root-symlink external_directory stamp (plans/0122): scan and pure
  // stamp over temp directories, no repository, no spawn.
  "test/external-dirs.test.ts",
  "test/document-roles.test.ts",
  // The person-proxy brief (plans/0105): every map-row case drives a real
  // git repository (the stop states' committed fixtures), and the live-lock
  // case spawns a holder process for the lock to name.
  "test/driver-helper.test.ts",
  // The restriction catalog's derivation proof (plans/0269), the formulate
  // grant kind's lifecycle (plans/0276), the distill grant kind's
  // (plans/0277) and the audit grant kind's (plans/0278): the fixture tests
  // drive real git repositories (the coordinator's run lock and menu over a
  // project fixture).
  // The attempt cap's exit (plans/0349): the same real-git fixture shape on
  // the serial floor, the doc tier and the boundary — the cap's census
  // (every token's menu and claim before the forced arm and after it, for a
  // lost-lease cap and a failed-reported cap, the execute, verify, fix and
  // distill kinds), the forced arm's hand-back over the ledger, and the
  // floors (the unit the ledger does not know, the completed unit).
  "test/executor-attempts.test.ts",
  "test/executor-audit.test.ts",
  "test/executor-catalog.test.ts",
  // The dead-letter reconciliation suite (plans/0287): the same real-git
  // fixture shape (expired and released leases, the person's completion
  // amendment, the sweep's booking over the ledger).
  "test/executor-dead-letter.test.ts",
  // The continuation re-derivation suite (plans/0289): the same fixture
  // shape over the landed continuation flag (the person's handoff amendment
  // and completion, the sweep's re-booking, the fence's release); the
  // plain-landing flavor (plans/0338) and its cross-phase flavor (plans/0341
  // — two phases, the boundary advanced past the completed unit, the
  // dead-letter arm's classes and the distill arm's own round beside it).
  "test/executor-continuation.test.ts",
  "test/executor-distill.test.ts",
  // The refused report's exit (plans/0350): the same real-git fixture shape
  // on the serial floor and the doc tier — the FAIL share's retirement of a
  // stale tracked report (every flavor, the letters, the floors), the
  // completion's booking of a never-staged booked report (the census over
  // the completed unit, every wire act alone over one restored ledger; the
  // settlement's own refusal; the operation's settlement; the chain's end
  // routing), the staged and landed shapes never the class's (a real death
  // inside the settlement among them), and the floors.
  "test/executor-fail-share.test.ts",
  "test/executor-formulate.test.ts",
  // The HEAD-move deadlock suite (plans/0339): the same real-git fixture
  // shape over a booked report whose checkout the person's amendment moved
  // off the grant-time base (the worktree lane and the serial floor, the
  // settlement's re-derived base, the refusal's order, the op's teaching).
  "test/executor-head-move.test.ts",
  // The holder-mismatch suite (plans/0344): the same real-git fixture shape
  // over a live lease asked under another token or channel (the report,
  // release and brief answers, the refused heartbeat renewal's menu row, the
  // producer token's menu over its landed share, the family default's
  // floor).
  "test/executor-holder.test.ts",
  // The worker's idle-out predicate (plans/0340): the same real-git fixture
  // shape over a booked report awaiting its settlement (the live leases
  // alone keeping the worker alive, the floors, the exit's lossless
  // re-derivation).
  "test/executor-idle.test.ts",
  // The record-seat class suite (plans/0343): the same real-git fixture
  // shape over a declared unit's share carrying its own records (the
  // declared serial floor's landing, the fix round, the takeover; the
  // never-set inside the own directory; the undeclared, doc-tier and
  // lane-tier floors; the admission floor; the park release note's surface;
  // 0339's moved bound; the formulation collect's declaration check).
  "test/executor-own-records.test.ts",
  // The plan-load answer suite (plans/0345): the same real-git fixture shape
  // The released roadmap line's suite (plans/0346): the same real-git fixture
  // over a task index whose listed row has no document — the committed and
  // the uncommitted flavor, the live formulation lease's write window (the
  // heartbeat's renewal), the dead lease at the head sweep, the
  // committed-or-in-flight reading against HEAD.
  "test/executor-snapshot.test.ts",
  // shape over a released analysis whose round line does not resolve (the
  // advance's teaching refusal, the wire's admission answer at the preview,
  // the held row and a claim, the scope and the floors, the live lease
  // standing over it).
  "test/executor-roadmap-line.test.ts",
  // The staged booking's restoration suite (plans/0342): the same real-git
  // fixture shape over a booked report whose settlement refused after the
  // staging (the pre-commit hook, a death after the hooked commit, the
  // discarded work; the top repository and a nested root) — the refusals'
  // booked-tree teaching, the command's restoration, the floors.
  "test/executor-staged-replay.test.ts",
  // The synthesize grant kind's lifecycle (plans/0281): the same real-git
  // fixture shape (the construction, the reply channel, the settlement).
  "test/executor-synthesize.test.ts",
  "test/executor-steps.test.ts",
  "test/executor-worktree.test.ts",
  // Policy identity (plans/0319 Stage C1, plans/0351): the formulation todo's
  // stamps over real git repositories — the construction commits, the
  // transfer's digest-keep, the coordinator's synthesize settlement; the
  // home's pure half rides the same file.
  "test/policy-identity.test.ts",
  // The policy trailer (plans/0319 Stage C2, plans/0352): every seat over
  // real git repositories — the share, the park, the nested roots, the
  // close-out, the lane landing and the synthesize construction; the replay
  // after a daemon's death at a checkpoint (a child process per crash); the
  // determinism children. The grammar's pure half rides the same file.
  "test/policy-trailer.test.ts",
  // The policy record on the wire's menu half (plans/0319 Stage C3,
  // plans/0353): the claimable and lease rows over real git repositories —
  // every kind's row against the claim that follows it, the lease row over a
  // tree that moves after the claim, and the C4 live comparison (plans/0354).
  "test/policy-wire.test.ts",
  // The protocol-doc ratchet (plans/0280): pure doc-and-constant reads, but
  // listed beside the executor family it pins.
  "test/protocol-doc.test.ts",
  "test/git.test.ts",
  "test/gitignore.test.ts",
  // Branch isolation (plans/0074 U-L1): git repositories under temp dirs —
  // the config validation probes real .git directories, the isolation
  // primitive and the establish route run branch/checkout operations.
  "test/isolate.test.ts",
  "test/knowledge.test.ts",
  // Branch-isolation landing (plans/0074 U-L2): the landUnit suite drives
  // isolateRound, commitTree and the landing's checkout/squash/merge/delete
  // operations over real git repositories under temp dirs.
  "test/land.test.ts",
  // The fork command (plans/0128): the forkTask suite drives commitTree and
  // the worktree adds/removes over real git repositories under temp dirs
  // (the sibling fork paths are cleaned by the tests themselves).
  "test/fork.test.ts",
  // The sealed reference wall (plans/0132): the lifecycle suite drives the
  // close, the predicate and the admission over real git repositories with
  // real commitTree — the wall commit is git state — beside corpus
  // directories under temp; the transfer integration rides the repository
  // harness the same way.
  "test/wall.test.ts",
  "test/transfer-wall.test.ts",
  "test/lock.test.ts",
  "test/banner.test.ts",
  // The one init/amend sequence's engine suite (plans/0193 D4): real git
  // repositories — the bootstrap, the identity probe, the stamps — so the
  // repo lane by the manifest's runtime classification.
  "test/config-op.test.ts",
  "test/plan-input.test.ts",
  "test/plan.test.ts",
  // The repair-append retirement's residue (plans/0079 §4; 0283): the FAIL
  // verdict and its handover seeded over a real git repository, the advance's
  // held stop.
  "test/repair-loop.test.ts",
  // The dependency park's pure halves (plans/0096 D6/D7): the directive's
  // parse, the parked record and the readiness graph over temp directories —
  // the park's landing shape and release note live on the executor
  // coordinator's path (test/executor-steps.test.ts). Listed beside the
  // executor family it pins, like test/protocol-doc.test.ts.
  "test/park.test.ts",
  // The survey phase and the human clarification gate (plans/0081 D14/D15):
  // the survey boundary seeded over a real git repository, transfer's held
  // stops the pin.
  "test/survey-gate.test.ts",
  // transfer, the single advance command (plans/0101 D2): real git
  // repositories — establish leaves the round setup uncommitted, the brief
  // install commits, the advance's repository harness rides freshRepo.
  "test/transfer.test.ts",
  "test/reset.test.ts",
  "test/resolve.test.ts",
  "test/run-status.test.ts",
  "test/round-gates.test.ts",
  // The release gate (plans/0103 D2/D3): fresh outer repositories with
  // committed nested destinations — the clean-tree and containment checks.
  "test/release.test.ts",
  "test/script.test.ts",
  "test/subtask-shape.test.ts",
  "test/task-add.test.ts",
  // The standalone work-order routes (plans/0076, T-137): the adopt fixtures
  // drive the unified commit over real git repositories under temp dirs.
  "test/work-order.test.ts",
]

// Pure, in-memory files.
export const UNIT_LANE: readonly string[] = [
  "test/agent-client.test.ts",
  "test/agent-events.test.ts",
  // The pre-round analysis document's pure grammar (plans/0084); the route
  // halves live in test/plan.test.ts's lanes.
  "test/analysis.test.ts",
  // The project brief's direct home (plans/0215 D3): the install's write
  // discipline over a temp directory, no repository, no spawn.
  "test/brief.test.ts",
  // The constitution/releases reconciliation pin (plans/0225): file reads
  // over docs/principles.md, docs/releases.md and AGENTS.md — no repository,
  // no spawn.
  "test/constitution-reconciliation.test.ts",
  // The glossary/registers reconciliation pin (plans/0226): file reads over
  // docs/glossary.md, docs/principles.md and docs/releases.md — no repository,
  // no spawn.
  "test/docs-registers-reconciliation.test.ts",
  // The docs-truth reconciliation pin (plans/0227): file reads over
  // docs/shell-contract.md, docs/glossary.md and src/reset.ts's header — no
  // repository, no spawn.
  "test/docs-truth-reconciliation.test.ts",
  // The intent-bundle surface (plans/0079 §3): parse/materialize over temp
  // directories, no repository, no spawn.
  "test/bundle.test.ts",
  // The provenance sidecar (plans/0100 D1–D3): the stamp and the three-state
  // comparison over temp materializations, plus the detection sites over an
  // initialized fresh repository (preflight's log capture, fix's plan,
  // status's rows) — no spawn.
  "test/provenance.test.ts",
  // The sync plan (plans/0100 D4/D5): plan/apply/format over temp project
  // directories (a config.json naming the bundle, no git — sync writes files
  // and never commits) and one process-local registered bundle for the
  // retired-file shape; no spawn.
  "test/sync.test.ts",
  // The 0082 pure halves: the span locator, the plan parser, the marks and
  // the caps over plain temp directories; the clamp suite over the ledger
  // (temp files, no repository, no spawn).
  "test/blockage.test.ts",
  "test/config.test.ts",
  // The reader ratchet (plans/0321 Stage B1; plans/0326): file reads over
  // src/config.ts and the cited reader sites, plus the admission's pure
  // derivation — no repository, no spawn.
  "test/config-reader-ratchet.test.ts",
  // The composition census (plans/0319 Stage A1; plans/0322): in-memory
  // renders over the built-in bundles' materialized files under temp
  // directories (no git repository, no spawn).
  "test/composition-census.test.ts",
  "test/confirm.test.ts",
  "test/constitution-ratchet.test.ts",
  "test/docpaths.test.ts",
  // The demand table (plans/0324 D2): the pure grammar and each refusal
  // over strings, the reader's floor over a temp directory — no repository,
  // no spawn. The menu's rows ride test/executor-steps.test.ts's lane.
  "test/demands.test.ts",
  "test/document-spec.test.ts",
  "test/document-state.test.ts",
  "test/document-unit.test.ts",
  // The eof-rule's exemption ratchet (plans/0347 D2): the partial rendered
  // in memory and classified by the role table — no repository, no spawn.
  "test/eof-rule-ratchet.test.ts",
  "test/formulate.test.ts",
  "test/formulate-synthesis.test.ts",
  // The plan verifier's routing and activation surface (plans/0113): pure
  // registry walks and skip reasons over temp directories, no spawn.
  "test/golden.test.ts",
  "test/handover.test.ts",
  "test/import-direction.test.ts",
  // The prompt-suite installer (plans/0093): in-memory registry guard plus
  // temp-directory installs (no git repository, no spawn).
  "test/install-prompts.test.ts",
  // The bundle self-ratchet (plans/0080 §7): in-memory renders over the
  // built-in bundles' materialized files (no git repository, no spawn).
  "test/intent-guarantees.test.ts",
  "test/intent.test.ts",
  // The test-lane table (plans/0096 D3/D4): pure parse plus temp-directory
  // overlay packs and in-memory renders (no git repository, no spawn).
  "test/lane-table.test.ts",
  "test/lanes.test.ts",
  "test/log.test.ts",
  "test/manual-prompts-ratchet.test.ts",
  "test/mode.test.ts",
  "test/numbering.test.ts",
  // The overlay loader's own laws (0232 D2): temp directories, no
  // repository, no spawn.
  "test/overlay.test.ts",
  "test/parallel.test.ts",
  "test/phases-custom.test.ts",
  "test/phases-registry.test.ts",
  "test/phases.test.ts",
  "test/prompt-exec.test.ts",
  "test/prompt-phase.test.ts",
  "test/prompt-template.test.ts",
  "test/protect.test.ts",
  // The due-cut reconciliation pin (plans/0230): file reads over
  // docs/releases.md — no repository, no spawn.
  "test/release-due-reconciliation.test.ts",
  "test/resume.test.ts",
  "test/run-status-schema.test.ts",
  // The served-channel ratchet (plans/0318): a source scan over src plus
  // pure line renders under a service shell's profile and one temp
  // directory for the router's refusal — no repository, no spawn.
  "test/served-channels.test.ts",
  "test/spawn-census.test.ts",
  "test/shell.test.ts",
  "test/switches.test.ts",
  "test/tasks.test.ts",
  // plans/0239 D3: the genericity scan over the shipped template bytes —
  // pure file reads, no git, no spawn.
  "test/template-genericity.test.ts",
  "test/template.test.ts",
  // The sources' own wiring invariants (0229 D4): the scenario clock's timer
  // queue and the fake agent — in-memory, no repository, no spawn.
  "test/usage.test.ts",
  // The regression lane (plans/0098): the two-level pass's receipts and
  // coverage over real git repositories, the runner in both modes (in-tree
  // and the isolated copy), the boundary's janitorial commit — freshRepo
  // plus real spawns.
  "test/regression.test.ts",
  // The wrap-up prompt's ledger half (plans/0097 D8): in-memory prompt
  // renders — the verification loop itself retired with the push driver, its
  // behaviour pinned by test/executor-steps.test.ts.
  "test/verify-loop.test.ts",
]

// The dev-loop budget on every machine: the whole `unit` lane under 5 s
// (the lane runs parallel like the others; on the 2026-10 re-measure host
// 4.2 s parallel against 12.4 s serial — the serial shape no longer meets
// the budget there).
export const UNIT_BUDGET_MS = 5_000

// The gate budget is relative, not absolute: baseline × 1.25, where the
// baseline is this package's full-suite wall time (the `gate` lane runs both
// lanes in one `bun test` pass) on the host that runs the unit gates. The
// figure below was first recorded when the lanes landed (28 s on the
// shared-container host that executed stage A), re-measured at the
// program's final consolidation pass (210 s over three runs of 207–211 s on
// the macOS host that executed stages D–F — a representative figure, not a
// fastest one), re-measured again when plans/0068 S3's scheduler tests
// grew the repo lane (five runs of 212–263 s on the same macOS host; the
// recorded 230 s sits mid-spread, covering the load variance the host
// showed), and re-measured again when the suite went multi-core
// (2026-10-29: every lane runs `bun test --parallel` — one worker per file
// at the host's core count, golden refreshes serial — six runs of 13.7–14.9 s
// on the 90-core Linux gate host where the serial pass measures 101.6 s; the
// recorded 14 s sits mid-spread); any changed
// gate host re-records it the same way. The absolute 30 s figure stays the
// original gate-machine reference only, not the rule.
export const GATE_BASELINE_MS = 14_000

// The `gate` lane's fail line: baseline × 1.25.
export const gateBudgetMs = (): number => Math.round(GATE_BASELINE_MS * 1.25)

// Every *.test.ts file under test/ (the manifest's completeness check runs
// against this).
export const testFilesOnDisk = (): string[] =>
  readdirSync(import.meta.dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.test\.ts$/.test(entry.name))
    .map((entry) => `test/${entry.name}`)
    .sort()
