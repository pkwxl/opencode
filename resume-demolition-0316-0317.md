# Resume: demolition 0316 + 0317 — the no-edge cut, then the type-hanging cut

You are resuming (or starting) the demolition of the push-era session layer in the auto-core repository. This file is the single recovery anchor: it carries the mission, the rules, the measured work packages, and the progress checklist. Re-derive completed steps from disk evidence (git log, git status, the working tree) before continuing — the checklist is authoritative intent, the working tree is authoritative fact (P6). This file is temporary: it is deleted when both waves have landed.

## Repository

- Worktree: `/workspace/aseo/opencode-auto-core-work` (branch `auto-core-work`; package under demolition `packages/auto-core`; shells `packages/auto`, `packages/auto-server`).
- Start point: `c052bbd56` (0315: retire the push task pipeline), clean tree.
- Corpus basis: `packages/auto-core/plans/0315-retire-push-pipeline.md` §Measured (the docket), `plans/0279-pull-only-program.md` (always-green, category-complete per 0110 D13), `plans/0256-independence-direction.md` stage 6. Read `packages/auto-core/AGENTS.md` before acting. The D-block plan-document template is `plans/0314-retire-push-loop-root.md` / `plans/0315-retire-push-pipeline.md`; the INDEX row format is the tail of `plans/INDEX.md`.

## Mission

Two waves, one category-complete commit each:

1. **0316 — the no-edge cut**: delete the 26 dead modules (6,604 lines) that have no import edge of any kind from the two bin entries, plus any measured cascade (expected: `chain-transitions.ts`, 480 lines, which value-imports `chain.ts`). No live-module value/behavior edits.
2. **0317 — the type-hanging cut**: sever the live→dead type-only edges, relocate the still-consumed types to their live homes, then delete the hanging dead modules (13,787 lines pre-cascade; expect 38 / 13,307 after the 0316 cascade). Type-only edits in live modules (P10 floor).

## Hard rules

- Each wave is its own always-green change: `bun typecheck` and `bun test` green in all three packages at the wave commit.
- One category-complete commit per wave: code home and test home in the same change; the wave's plan doc + INDEX row + AGENTS.md + docs/structure.md pointers land with it. Commit subjects: `0316: retire the no-edge dead set`, `0317: retire the type-hanging dead set`.
- All real work (edits, tests, commits) happens in child sessions; the orchestrating session only maintains this file, commits it in dedicated `resume:` commits (never mixed into a wave commit), and runs light acceptance checks.
- Ratchets only shrink (P5): `test/import-direction.test.ts` tables edited down, never bypassed; suites retire with their modules.
- Vocabularies retire through tombstones (P13): a readerless `OPENCODE_AUTO_*` switch gets a `RETIRED_SWITCHES` row + switches goldens + `packages/auto/README.md` rows + `packages/auto/test/docs-truth.test.ts` census counts — the reader's death verified by grep first.
- Live behavior byte-identical (P10): wave 1 = deletions only; wave 2 = type-only edits in live modules.
- Measure before ruling (P19): re-run the census at each wave; record every deviation from the expected sets in the wave's plan doc.
- Comments and messages in English. `docs/principles.md` / `docs/glossary.md` / `docs/shell-contract.md` are NOT touched (docketed to the later documentation pass).

## Current state

<!-- update at every progress point -->

- [x] Wave 1 census re-run and validated (gate: 160 modules / 55,460 lines / 95 reachable / 65 dead (20,391) / 26 no-edge (6,604) / 39 hanging (13,787))
- [x] Wave 1 final set fixed (cascades + seam severs enumerated) — result recorded below
- [x] `plans/0316-retire-no-edge-dead-set.md` drafted (uncommitted; lands with the wave commit)
- [x] 0316 executed and committed — SHA: 21712c034 (amendments: 7a22c2403)
- [x] 0316 audited by a fresh session — verdict: functionally clean; 5 doc-level findings fixed by 7a22c2403 (plan-doc Diff line, D3 enumeration, 5 live-module stale comments + structure.md engine heading, 2 shrunk ratchets). The stale present-tense comments in HANGING modules (agent-pool, capability, chain-transitions, interactive, select, routing, router, agent/types, engine/contract, git-ops, test/model-step.test.ts, test/format.test.ts, test/import-direction.test.ts:729) deliberately ride 0317 — fold their rewording into wave 2.
- [ ] Wave 2 census re-run (expected: 39 dead / 13,787 lines, all type-hanging — corrected, see Wave 1 result)
- [ ] `plans/0317-*.md` drafted (uncommitted)
- [ ] 0317 executed and committed — SHA: ________
- [ ] 0317 audited by a fresh session
- [ ] This file deleted (final cleanup commit)

Last wave commit: 21712c034 (0316: retire the no-edge dead set — 161 files, 498 insertions, 24,232 deletions; auto-core 2452 pass / 137 files, auto 139 pass / 2 skip, auto-server 120 pass; census after: 134 modules / 48,341 lines, dead 39 / 13,787 all type-hanging, noEdge 0) + 7a22c2403 (0316: audit amendments — 9 files, 38/37, all green).

### Wave 1 result (census + plan draft, measured at 69157b7c8)

Census validated by `/workspace/aseo/census/census.mjs` (run `bun /workspace/aseo/census/census.mjs`; graph dumped to `edges.json`): all gate totals reproduce exactly — 160 modules / 55,460 lines, 95 value-reachable, 65 dead / 20,391, noEdge 26 / 6,604, hanging 39 / 13,787. Extractor notes: `noEdge` must be computed as "no import PATH of any kind from the bins" (BFS over VALUE+TYPE from the bins, extended through the dead subgraph over any-kind edges) — "zero direct edges from reachable modules" gives 57, not 26. Strict static live→dead TYPE edges: 18 / 17 sources / 5 targets; counting the 3 type-position dynamic imports with dead targets (opts→routing/router/exit) gives 21 / 17 / 8. 0315's "27/22/10" additionally counted dynamics with live targets (git, intent/types) — convention stated in the plan doc's Measured.

**Final wave-1 set = exactly the 26 / 6,604 lines. NO cascade. NO survivor severs.** The resume file's expectations were direction errors, corrected in `plans/0316-retire-no-edge-dead-set.md`:

- `chain-transitions.ts` does NOT join the set. The edges run the other way: `attempt`/`exec-session`/`session-api`/`session` VALUE-import chain-transitions and `engine/dispatch` TYPE-imports it (they die WITH it staying), and chain-transitions imports `chain.ts` (a hanging survivor). chain-transitions stays for 0317 → wave-2 set is 39 / 13,787, NOT 38 / 13,307.
- `test/chain-writes.test.ts` does NOT retire in wave 1 (its subject survives); AGENTS.md's chain-transitions pointer and the formulation line's `setRole` pointer stay until 0317.
- The "expected severs" `routing→quota-windows` and `router→attempt` are edges FROM dying modules INTO survivors (`quota-windows→routing`, `attempt→router`) — retired by the deletion, nothing severed. Measured survivor-into-26 edges: zero of any kind, from live, hanging, and shells alike.
- Renderer verdicts (D2): DIE wave 1 — renderTestResult/renderTestWrapup/renderTestContinue/renderContextBase/renderStepUp with templates test-result/test-wrapup/test-continue/context-base/step-up + registry rows + 4 goldens (test-result/test-wrapup/test-continue/context-base). SURVIVE wave 1 via hanging callers — renderClassifyError (classify.ts), renderStuckHint (stuck.ts). LIVE callers, do NOT die in 0317 either — renderWhole/renderFix/renderWrapup/renderPhaseHandover (executor-steps.ts, work-order.ts). renderFanout/renderSubtask: production-callerless since 0315 (split.ts does NOT call renderFanout — resume expectation wrong); pinned by lane-table.test.ts + golden.test.ts, ride 0317's template pass. D2 removals otherwise: rule-1 outright = testrun{executeTest,archiveHandoff,consumeDeadTestMarker,fillHandoffStatus,latestTestScript}, resume.forgetProgressOf, resolve.compactText; rule-2 with unit pins = git{suffixedTitle,fileCommitted,baselineIntact}, handover{recallHandover,saveHandover,closedHandovers,handoverSeq,handoverStage} + handoffComplete (export drops, body stays), log{formatCost,formatDurationCompact}, usage{liveUsage,steerDue,testHandoverDue}, document/state.nextChecklistIndex; rule-3 stay = saveProgress/setForkBase/forkBaseFor/usageSource (live suites seed through them), journal surfaces recordRunEvent/encodeRunValue/FX_SINK_MEMBERS + QuestionSettlement (P13-pinned, ride the journals' consumer census). Switches verified readerless: OPENCODE_AUTO_STEP (step.ts:46), OPENCODE_AUTO_RECOVERY_WAIT (session.ts:532,617).
- D3 counts: DELETE 26 suites (session, session-api, exec-session, watch, dispatch, ladder, engine-fx, quota-windows, unit-commit, resume-gate, replay, step + 14 turn-* — the "17 turn-*" expectation is wrong, there are 14) + fixtures replay.ts, turn-trace.ts + goldens: 4 top-level + test/golden/turn/ (59 files). TRIM 17: agent-claude (drop runSession e2e cases; re-base OPENCODE_AUTO_STEP sample), agent-fake (re-drive the double's contract pins), agent-pool, capability (re-seed seedPinFork), incident-regression (drop RECOVERY_WAIT key), keyring (walkProviderKey cases die with attempt), run-status (question cases die, journal pins stay), golden/prompt-template/prompt-exec (dying renderer cases), git/handover/log/usage/document-state (D2 pins), import-direction (rows+comments shrink), switches (goldens 19→17), agent-server (sample var). UNTOUCHED: preload.ts + services.test.ts (services hangs), fixtures/turn.ts + agent.ts + clock.ts (hanging imports only). No pins need a new src home; the carries are test-side re-seeding only.
- D4: AGENTS.md lines 71/103 STAY (chain-transitions); edit 102,107,108(step clause),116,141,142,148(unit-commit),149,150,151,152,153,154,156; structure.md ~20 rows incl. engine section 126–136,143, unit-commit 107, resume-gate 109, keyring/windows/step 145/157/161, legend 89, formatters 220, tests table; protocol.md names NO dying module — untouched.
- Premise guard (in the plan doc): 0012, 0015, 0057, 0026, 0023 resolved as history; 0314's test-handover-writers residual amended (lands here, earlier than worded); 0314's exit-code docket, 0315's next-cut premise, 0024 §D.2 layering, 0061/0234 chain-writes ratchet all stand (ratchet rides 0317).

## Wave 1 work package (0316)

The 26 no-edge modules under `packages/auto-core/src/` (measured at c052bbd56; lines):
`session.ts` 1120, `attempt.ts` 724, `engine/spine.ts` 496, `resume-gate.ts` 441, `exec-session.ts` 400, `session-api.ts` 382, `engine/concerns/test.ts` 248, `engine/ladder.ts` 235, `engine/dispatch.ts` 230, `quota-windows.ts` 224, `engine/concerns/questions.ts` 222, `engine/concerns/recovery.ts` 221, `engine/concerns/liveness.ts` 219, `unit-commit.ts` 211, `engine/concerns/step-up.ts` 183, `watch.ts` 157, `engine/concerns/failure.ts` 154, `engine/fx.ts` 141, `engine/sources.ts` 133, `engine/concerns/usage.ts` 115, `engine/concerns/transcript.ts` 88, `engine/result.ts` 87, `step.ts` 75, `engine/concerns/stuck.ts` 46, `engine/concerns/guard.ts` 31, `engine/concerns/windows.ts` 21.

- Expected cascade: `chain-transitions.ts` (480) value-imports `chain.ts` → joins the set (→ 27 modules / 7,084 lines); `test/chain-writes.test.ts` retires with it.
- Survivor rule: every surviving module (dead-hanging or live) holding ANY edge into the dying set gets that type-only edge severed in the same change (known candidates: `routing.ts` → `quota-windows` type import; `router.ts` → `attempt` type import) or joins the set. Enumerate from the census graph; verify by `tsgo --noEmit`. A severed live-module edge would violate wave 1's "no live-code edit" claim — none is expected; if one appears, record it in the plan doc.
- Readerless-switch tombstones (verify each reader is really the dying module, by grep): `OPENCODE_AUTO_STEP` (reader `src/step.ts`), `OPENCODE_AUTO_RECOVERY_WAIT` (reader `src/session.ts`).
- Tests: delete the dying modules' exclusive suites (`session`, `session-api`, `exec-session`, `watch`, `dispatch`, `ladder`, `engine-fx`, the 17 `turn-*`, `quota-windows`, `unit-commit`, `chain-writes`, the engine goldens under `test/golden/turn/`); trim mixed suites (`incident-regression`, `capability`, `agent-fake`, `fixtures/*`), carrying live-behaviour pins to surviving homes (0315 D3 pattern).
- D2 census (what the set alone consumed): the `prompt.ts` renderers whose only callers die with the set — verify per renderer by grep (expected dying: the engine-adjacent renderers behind `classify-error.md` / `step-up.md` / `stuck-hint.md` / `test-*.md`; expected staying: `renderFanout` (caller `split.ts` survives to 0317), the usage-note renderers (caller `testrun.ts` stays live), `renderWhole`/`renderSubtask`/`renderFix`/`renderWrapup` — verify; if their last callers die only in 0317 they stay). Dying renderers take their templates, `src/template.ts` registry rows, goldens, and the `test/manual-prompts-ratchet.test.ts` survivor set with them in the same change.
- Docs: plan doc (D-block form: Category scope, D1 the set, D2 consumed census, D3 test disposition, D4 pointers, D5 tombstones, premise guard, Measured, Residuals docket, Derives — Tier II throughout), INDEX row (6 columns, `active-authority`, release `(open — ships with the next release)`), AGENTS.md lines naming deleted files (the session-driving line, the chain-writes ratchet line, the unit-commit pointer in the unified-commit line, the demolition line extended), `docs/structure.md` rows (the engine section, the policies rows, the runtime rows, the layout legend, the tests table).

## Wave 2 work package (0317)

The 39 type-hanging modules (13,787 lines; re-measure after 0316 → expect 38 / 13,307 with `chain-transitions` gone). Direct targets of live→dead type edges (8): `router.ts` 1328, `loop-preflight.ts` 1138, `agent/types.ts` 440, `interactive.ts` 329, `routing.ts` 317, `engine/contract.ts` 242, `exit.ts` 120, `document/types.ts` 93. Transitive (31): `lanes.ts` 1207, `stats.ts` 1077, `models.ts` 939, `stats-schema.ts` 658, `classify.ts` 558, `agent-pool.ts` 532, `chain-transitions.ts` 480, `chain.ts` 465, `git-ops.ts` 453, `select.ts` 429, `conclusion.ts` 321, `roles/registry.ts` 310, `model-window.ts` 304, `services.ts` 169, `capability.ts` 241, `split.ts` 216, `model-step.ts` 143, `charter-clamp.ts` 168, `stuck.ts` 159, `models-schema.ts` 164, `keyring.ts` 115, `hibernate.ts` 116, `agent-env.ts` 114, `loop-progress.ts` 112, `format.ts` 55, `models-describe.ts` 53, `agent-choice.ts` 38, `control-types.ts` 43, `failback.ts` 39, `tier.ts` 39, `model-route.ts` 63.

Live→dead type edges to sever (21 strict edges / 17 live files; 0315's "27 edges / 22 sources / 10 targets" additionally counts type-position dynamic imports — record the counting convention in the plan doc's Measured section):
- `agent/types.ts` (10): `shell.ts:9`, `usage.ts:30`, `opts.ts:10`, `agent/claude/client.ts:29`, `agent/claude/contract.ts:13`, `agent/claude/host.ts:8`, `agent/claude/stream.ts:60`, `agent/opencode/client.ts:15`, `agent/opencode/events.ts:29`, `agent/opencode/server.ts:20`
- `document/types.ts` (5): `document/process-refs.ts:56`, `document/roles.ts:60`, `document/spec.ts:24`, `git.ts:3`, `phases/registry.ts:14`
- `interactive.ts` (1): `opts.ts:8` · `routing.ts` (1): `opts.ts:218` dynamic · `router.ts` (1): `opts.ts:227` dynamic · `exit.ts` (1): `opts.ts:235` dynamic · `loop-preflight.ts` (1): `transfer.ts:54` · `engine/contract.ts` (1): `engine/events.ts:32`

- Type relocations (P5, one home): types whose last consumers are live move to those consumers (`agent/types`': `AgentClient`, `UsageTier`, `AgentEvent`/`AgentPart`, `AgentCapabilities`/`AgentHostFactory`, `PermissionPreset` — verify each by grep; `document/types`': `AddedLine`, `DocumentRole`, `ArtifactSpec` — verify each), then the hub dies.
- `opts.ts`: drop the dead fields (`routing?`, `router?`, `control?`, and the `agent` field if its only readers died) with their type imports; verify no live literal sets them (typecheck all three packages).
- `services.ts` death: `test/preload.ts` re-homes (it imports `../src/services`), `test/services.test.ts` deleted; the comment-only `SERVICE_ENTRIES` mentions in `run-status.ts` / `routing.ts` / `interactive.ts` trimmed.
- Templates & vocabularies: `renderFanout`/`renderWhole`/`renderSubtask`/`renderFix`/`renderWrapup` renderers (verify callers die) + `fanout`/`whole`/`subtask`/`fix`/`wrapup` templates + registry rows + goldens + the `{{#if chainAdvisory}}` blocks of `whole.md`/`fix.md`/`subtask.md`; the `TestLane.strict` row option (P13, verify readerless).
- Remaining switch tombstones (verify reader gone by grep): `OPENCODE_AUTO_STUCK` (reader `src/stuck.ts`), `OPENCODE_AUTO_HIBERNATE` (reader `src/hibernate.ts`). STAY: `OPENCODE_AUTO_STEER` (reader `testrun.ts`, live), `OPENCODE_AUTO_ASK` (reader `resolve.ts`, live).
- Exit codes 3/130/143/129 (0314's docket): retire only what grep proves readerless; if `run-status-schema.ts`'s constants are consumed by auto-server's observe, they stay — do not over-cut.
- Shell-side typecheck fixes in `packages/auto` / `packages/auto-server` if the `opts` shape change ripples (type-only edits).

## Do NOT cut (value-reachable residue; later docketed slices)

`engine/events.ts`, `run-status.ts`, `run-status-schema.ts`, `testrun.ts`, `task-handoff.ts`, `prompt.ts`, `handover.ts`, `wall.ts`, `regression.ts`, `script.ts`, and everything else of the 95 reachable — kept live by `auto-server/src/observe.ts` (`RUN_EVENTS_FILE` / `RUN_STATUS_FILE`) and the executor path.

## Census method (the validation gate)

Script: `/workspace/aseo/census/census.mjs` (outside the repo; run `bun /workspace/aseo/census/census.mjs`; if missing, rewrite it from this spec). Method: enumerate `packages/auto-core/src/**/*.ts` minus `*.d.ts`; build edges from `import … from`, `export … from`, side-effect `import`, dynamic `import()` (value position = VALUE edge; `import type` / `export type` / type-position dynamic = TYPE edge; mixed `import { type X, y }` = VALUE); resolve relative specifiers to `.ts` within each package's src, `@opencode-ai/auto-core/x` → `packages/auto-core/src/x.ts`, ignore templates/docs/externals (`node:*`, `@opencode-ai/sdk/v2`, `bun:ffi`). BFS from `packages/auto/src/index.ts` + `packages/auto-server/src/index.ts` over VALUE edges → the reachable set. noEdge = dead modules with zero edges of any kind from reachable modules. hanging = dead modules transitively anchored by the live→dead type edges. Validation totals at c052bbd56: 160 modules / 55,460 lines / 95 reachable / 65 dead (20,391) / 26 no-edge (6,604) / 39 hanging (13,787). If the totals do not reproduce, fix the extractor before trusting any set.

## Verification commands

```
cd /workspace/aseo/opencode-auto-core-work/packages/auto-core && bun typecheck && bun test
cd /workspace/aseo/opencode-auto-core-work/packages/auto && bun typecheck && bun test
cd /workspace/aseo/opencode-auto-core-work/packages/auto-server && bun typecheck && bun test
```

Ratchets that must be green and shrunk (never bypassed): `test/import-direction.test.ts`, `test/constitution-ratchet.test.ts`, `test/manual-prompts-ratchet.test.ts`, `test/golden.test.ts`, `packages/auto/test/docs-truth.test.ts`, both shells' `no-ambient-services` tests. (`chain-writes` and `services` suites retire with their modules.)

## What comes after (do not start without the person)

Docketed, not this change: the documentation pass (`docs/glossary.md`, `docs/principles.md` P1 Homes line, `docs/shell-contract.md`, INDEX stale-home annotations, the auto README push-pipeline region); the `wrapup` config key and `laneBatches` (`src/script.ts`) conscious calls; the 120 rule-3 exports retiring with their sets; 0256 stage-6 completion (the journals' shared-or-push-only split by consumer census); stage-7 extraction and rename; the release cut (the maintainer's act — 55 INDEX rows ship with the next release).

## Resume discipline

1. `git -C /workspace/aseo/opencode-auto-core-work log --oneline -6` and `git status` — identify which checklist items are already on disk.
2. Re-read this file fully. The checklist is intent; the working tree is fact. A dirty mid-wave tree means the execution child died mid-wave: re-derive what is done (deleted files present? plan doc drafted? severs applied?) from the diff, tick the checklist, and continue with a fresh child session.
3. All real work in child sessions with self-contained briefs (each child reads this file + the wave's plan doc first). Never continue long work in the orchestrating session.
4. Update this file's checklist + SHAs at every boundary; the orchestrating session commits it alone as a `resume:` commit (never mixed into a wave commit).
5. Wave commits: stage explicitly, excluding this file — from the repo root: `git add -A -- . ':(exclude)resume-demolition-0316-0317.md'`.
