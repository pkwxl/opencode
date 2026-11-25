# 0316 — retire the no-edge dead set

## Category scope

Push session removal under 0279 and 0296 — 0256 stage 6's demolition track,
after 0314 and 0315. The set is the no-edge half of the dead pool the 0315
census measured: 26 modules (6,604 lines) under `src/` — `session.ts`,
`attempt.ts`, `engine/spine.ts`, `resume-gate.ts`, `exec-session.ts`,
`session-api.ts`, `engine/ladder.ts`, `engine/dispatch.ts`,
`engine/concerns/{test,questions,recovery,liveness,step-up,failure,usage,
transcript,stuck,guard,windows}.ts`, `quota-windows.ts`, `unit-commit.ts`,
`watch.ts`, `engine/{fx,sources,result}.ts`, `step.ts`. The caller set was
measured at this change: no production file anywhere imports them — zero
edges of any kind (value or type, static or dynamic) from every one of the
95 value-reachable modules, from all 18 shell source files, and from the 39
type-hanging dead modules. The wave is deletions only: the live path (the
executor grants, the deterministic transfer/plan/clarify operations, close,
the work orders, the daemon) is unchanged, and no surviving module carries
an edge into the set that would need severing.

## Decision

**D1 — the set goes together, alone.** Delete the 26 modules in one change;
typecheck-clean the moment it lands (no surviving module imports any deleted
path — the census's survivor-into-set edge list is empty), the fallout only
the pins under D3. The expected cascade is measured not to exist:
`chain-transitions.ts` does not join the set — the edge directions run the
other way (four members of the 26 value-import chain-transitions, and
chain-transitions imports `chain.ts`, a survivor), so chain-transitions
stays in the dead pool for 0317 and the wave-1 set is exactly the 26. The
resume file's expected survivor severs are likewise direction errors:
`routing.ts` → `quota-windows` and `router.ts` → `attempt` are edges from
dying modules into survivors (`quota-windows` → `routing`,
`attempt` → `router`), which deleting the importers retires. No survivor
holds any edge into the set; nothing is severed in this change.

**D2 — what the set alone consumed goes with it.** Applied to the live
modules' exports by measured importers once the set and its suites are
gone, under 0315's three rules. Removed outright (no remaining importer
anywhere): `testrun.ts` `executeTest`/`archiveHandoff`/
`consumeDeadTestMarker`/`fillHandoffStatus`/`latestTestScript` (the
test-handover front-loading's dispatch half; bodies keep only where
`testrun.ts` itself still calls them), `resume.ts` `forgetProgressOf`,
`resolve.ts` `compactText`. Removed with their unit pins (only their own
tests remaining): `prompt.ts` `renderTestResult`/`renderTestWrapup`/
`renderTestContinue`/`renderContextBase`/`renderStepUp` with their
templates (`test-result.md`, `test-wrapup.md`, `test-continue.md`,
`context-base.md`, `step-up.md`), embedded registry rows and goldens;
`git.ts` `suffixedTitle`/`fileCommitted`/`baselineIntact`;
`handover.ts` `recallHandover`/`saveHandover`/`closedHandovers`/
`handoverSeq`/`handoverStage`/`handoffComplete` — all six removed outright
(the execution-time grep amended the draft's "handoffComplete keeps its
body" clause: its one internal caller, the stage decision `handoverStage`,
is itself callerless after the set's death, so the body would have been
machinery without a consumer — P21);
`log.ts` `formatCost`/`formatDurationCompact`; `usage.ts`
`liveUsage`/`steerDue`/`testHandoverDue`; `document/state.ts`
`nextChecklistIndex`. Kept (remaining importers survive this wave): every
export whose importers include a type-hanging module that rides to 0317
(`recordResolves`, `sameIssue`, `resolvesOf`, `saveHandover`'s contract
twin notwithstanding, `steerWall`, `restoreTestHandoffs`, `forkBaseAllowed`,
the `Steer`/`TestRun`/`TestRunInfo` types via `engine/contract.ts`) or a
live suite that seeds through it (`saveProgress`, `setForkBase`,
`forkBaseFor`, `usageSource`) — and the protocol-pinned journal surfaces
(`engine/events.ts` `recordRunEvent`/`encodeRunValue`/`FX_SINK_MEMBERS`,
`run-status-schema.ts` `QuestionSettlement`), whose last production
callers die here but whose vocabularies are frozen under P13 and retire
with the journals' consumer census, not this change. Staying renderers,
verified by caller: `renderClassifyError` (its caller `classify.ts` hangs
to 0317), `renderStuckHint` (caller `stuck.ts`, same), `renderWhole`/
`renderFix`/`renderWrapup`/`renderPhaseHandover` (callers
`executor-steps.ts`/`work-order.ts` — live, not docketed to die),
`renderHandoffSteer`/`renderUsageNoteInfo`/`renderUsageNoteWinddown`
(caller `testrun.ts`), `renderParkRelease` (caller `task-handoff.ts`);
`renderFanout`/`renderSubtask` are already production-callerless (the
0315 deletions took their callers) and ride 0317's template pass with
their lane-table pins; `renderDecompose`/`renderDryrun` stay docketed as
before.

**D3 — the tests follow the behaviour, not the driver.** Deleted whole
(26 suites exclusive to the set): `session`, `session-api`,
`exec-session`, `watch`, `dispatch`, `ladder`, `engine-fx`, `quota-windows`,
`unit-commit`, `resume-gate`, `replay`, `step` and the 14 `turn-*` suites,
with `test/fixtures/replay.ts`, `test/fixtures/turn-trace.ts` and the
engine turn goldens `test/golden/turn/` (59 files) plus the four dying
renderers' golden files. Retired whole at execution (the draft expected trims): `agent-fake`
(all sixteen of its describes drive the deleted driver — `runSession`/
`attempt`/`watch`/`session-api`; nothing was re-drivable, the two
barest-agent `degrade` pins carried to `capability.test.ts` and the
`AGENT_CALLS` roster check retired with the suite, the untouched fixture
keeping its own constant) and `incident-regression` (its three incident
narratives I1/I2/I4 all drive `attempt`/`runSession`/`runExecSession`;
the `OPENCODE_AUTO_RECOVERY_WAIT` sample died with the file).
Trimmed (mixed): `agent-claude` (the
`runSession`-driven e2e cases die; the spawn/env/profile pins stay; its
`OPENCODE_AUTO_STEP` sample variable re-based on `OPENCODE_AUTO_ASK`), `agent-pool` and `capability` (pool and
capability pins stay; the `seedPinFork` seeding re-expressed),
`keyring` (the
`walkProviderKey` cases die with their producer `attempt.ts`; the registry
pins stay), `run-status` (the question-concern cases die; the journal pins
stay), `golden`/`prompt-template`/`prompt-exec` (the dying renderers'
cases), `git`/`handover`/`log`/`usage`/`document-state` (the D2 unit
pins), `testrun` (the dropped `testHandoverDue` unit pin — its describe
dies with the export; the handoff-steer and `sessionHandoverDue` pins
stay), `import-direction` (the dying modules' table rows and comments —
the ratchet shrinks, never bypassed), `switches` (D5's goldens), and
`agent-server` (the `OPENCODE_AUTO_STEP` sample variable), `lanes.ts`
(the lane manifest's 28 dead entries — the ratchet shrinking),
`template.test.ts` (the registry roster minus the five removed
templates) and `services.test.ts` (the draft's "untouched" contradicted:
its no-raw-clock ratchet reads `watch`/`attempt`/`session` by name —
trimmed to the surviving `engine/*` two; the `SERVICE_ENTRIES` seed list
untouched, riding 0317). Untouched:
`test/preload.ts` and `chain-writes.test.ts` (`chain-transitions.ts` hangs to 0317 — the
resume file's expectation that it retires here is contradicted by the
measured graph), `chain`/`interactive`/`exit`/`routing`/`select`/
`stats`/`models*` and the rest of the hanging modules' suites, and
`fixtures/{turn,agent,clock,loop,capture,units,prompt,dir,runner,
fake-claude}.ts` (they import only hanging or live modules).

**D4 — pointers follow the code.** AGENTS.md drops or rewords the lines
naming deleted files: the session-driving line (`chain.ts` keeps its
surviving head), the fork-decomposition line, the step-mode clause, the
test-channel line's `exec-session` member, the model-routing and staged
routing lines' `session.ts` members, the unified-commit line's
`unit-commit.ts`, the interruption-recovery line's `resume-gate.ts`, the
test-handover, steer, exceptions, wait-and-probe, liveness and question
lines' dead members — but NOT the chain-transitions pointer (line rides
to 0317) and NOT the formulation task line's `setRole` pointer
(`chain-transitions.ts` survives this wave). `docs/structure.md` drops
the engine/turn section's dead rows (session driving, single dispatch,
event stream's dead half, session helpers, dispatch plan, ladder decision,
turn spine, turn fx and sources, turn result, turn concerns), the unit
commit and resume gate rows, the test-handover state machine row, the key
ring/learned windows/step mode rows' dead members, the layout legend's
dead names and the tests table's dead suites. `docs/protocol.md` names no
dying module (verified) and is not touched. `docs/glossary.md`,
`docs/principles.md`, `docs/shell-contract.md` and the INDEX's stale-home
annotations ride the documentation pass (0314/0315 precedent).

**D5 — the two readerless switches are tombstones.** `OPENCODE_AUTO_STEP`
(its one reader the step gate in `src/step.ts`) and
`OPENCODE_AUTO_RECOVERY_WAIT` (its one reader the wait-and-probe interval
in `src/session.ts`; verified by grep over all three packages' `src/` and
`prompts/`) retire exactly as 0314's `OPENCODE_AUTO_REMEDIATE` and 0315's
pair did: `RETIRED_SWITCHES` rows with their history notes, the switches
goldens regenerated without the two names (the full listing drops from
nineteen to seventeen), the parse rows, the `StepMode` domain and the
`SWITCH_ENV.step`/`SWITCH_ENV.recoveryWait` keys removed with them, the
CLI README's two table rows leaving for the retired-variables paragraph,
and the docs-truth switch census (which derives both sides from
`SWITCH_ENV`/`RETIRED_SWITCHES`) green with the rows moved, not counted.
The names never parse again — a set variable is ignored with one notice.

premises this ruling changes: 0012 (the step mode — its driver
`src/step.ts`, its switch and its value domain retire here; `Boundary`
in `control-types.ts` rides to 0317); 0015 (the wait-and-probe loop —
its reader `src/session.ts` and its switch retire here); 0057 (session
exceptions and quota windows — `quota-windows.ts` and the failure/
recovery concerns' caller die here, `chain.ts`'s half rides to 0317);
0026 (the liveness probe and truncated-output resume — the liveness
concern and `session-api.ts` die here); 0023 (test-handover front-loading
— the `exec-session.ts` loop and `testrun.ts`'s `archiveHandoff`/
`consumeDeadTestMarker`/`fillHandoffStatus`/`latestTestScript` writers
retire here; `restoreTestHandoffs` stays for `loop-preflight.ts` until
0317); 0314's residuals (amended: the test-handover writers named "a
later slice's module" — that slice is this one, landing earlier than the
residual's wording anticipated; the exit codes 3/130/143/129 docket
stands, `exit.ts` surviving to 0317). Each was re-read: the rulings named
the push session driver as their actor and have no pull counterpart, so
they stand as history, the tombstones and this record carrying the
retirement. Standing, not changed: 0315's premise that the next cut needs
no live-code edit — confirmed and sharpened (the cut is exactly the 26,
with zero survivor edges); 0315's residual that the rule-3 exports retire
"with those sets' own slices" — this change is that slice for the no-edge
set's share, the docket shrinking accordingly; 0024 §D.2's layering — the
rule stands, its census table only shrinks; 0061/0234's chain-writes
ratchet — `chain-transitions.ts` and the ratchet survive this wave and
retire with 0317, docketed there.

## Measured

- Reachability from the two bin entries (census re-run at this change's
  base, the extractor reproducing 0315's totals exactly): 160 modules /
  55,460 lines, 95 reachable by value edges; dead 65 / 20,391; no-edge
  (no import path of any kind from the bins) 26 / 6,604; type-hanging
  39 / 13,787. Survivor-into-set edges: 0. Live→dead type edges: 18
  strict static from 17 sources into 5 targets (`agent/types` ×10,
  `document/types` ×5, `interactive`, `loop-preflight`,
  `engine/contract` ×1 each), 21 from 17 sources into 8 targets counting
  the three type-position dynamic imports whose targets are dead
  (`opts.ts` → `routing`/`router`/`exit`) — 0315's "27 edges / 22
  sources / 10 targets" counted the tree's type-position dynamic imports
  in its census (including dynamics whose targets — `git`,
  `intent/types` — are live by this census's resolution); this change's
  sever list for 0317 is the 21/17/8.
- After this change: 134 modules / 48,341 lines, 95 reachable (34,554
  lines — D2's dead-code removals in the live modules shaved a further
  515 lines off the D1-only projection of 48,856), dead 39 / 13,787 —
  all type-hanging, the no-edge set empty, the no-cascade and
  zero-survivor-edge claims both proven by the extractor and by
  `tsgo --noEmit`. Tests: 2,944 → 2,384 `test(` declarations across
  165 → 137 files; 28 suites (the 26 planned plus `agent-fake` and
  `incident-regression`, retired whole) + 2 fixtures deleted whole,
  20 suites trimmed.
- D2's dispositions, all re-verified by grep at execution time: the
  rule-1 outright removals (`testrun.executeTest`/`archiveHandoff`/
  `consumeDeadTestMarker`/`fillHandoffStatus`/`latestTestScript`,
  `resume.forgetProgressOf`, `resolve.compactText` — the last keeping
  its body under the dropped export, resolve's own lines call it), the
  rule-2 unit-pinned removals (the 5 renderers with their 5 templates,
  registry rows and markers row and 5 goldens; `git.suffixedTitle`/
  `fileCommitted`/`baselineIntact` with `namedForeignCommits` and
  `BaselineProblems`, their only consumers; `handover`'s six functions
  per the D2 amendment; `log.formatDurationCompact` outright and
  `formatCost` under the dropped export — `formatUsageLine` calls it;
  `usage.testHandoverDue` outright and `liveUsage`/`steerDue` under
  dropped exports — `sessionHandoverDue`/`splitUsageReached` call them;
  `document/state.nextChecklistIndex` with its `nextReady` import), and
  the keeps under the rules above.
- D5: the two `RETIRED_SWITCHES` rows in place, the switches suite and
  the docs-truth census green (its pinned counts 19→17 parsed / 9→11
  retired updated in the same change), the README's table at seventeen
  rows and the two names in the retired-variables paragraph.
- Diff: 161 files changed, 498 insertions, 24,232 deletions against
  HEAD; no file gained content except the surviving modules' tombstone
  rows, amended comments and the trims' re-based pins — the live path's
  behavior is untouched (P10), proven by the three packages' green
  suites.

## Residuals (docketed, not this change)

- The 39 type-hanging modules (13,787 lines — the expected 38/13,307
  presumed a `chain-transitions` cascade that the graph does not contain;
  the wave-2 set is re-measured at 0317's start) and the 21-edge sever
  list above, relocating the still-consumed types to their live homes
  (0317's package).
- The value-reachable residue kept live by `auto-server/src/observe.ts`
  and the executor path (`engine/events.ts`, `run-status.ts`,
  `run-status-schema.ts`, `testrun.ts`, `task-handoff.ts`, `prompt.ts`,
  `handover.ts`, `wall.ts`, `regression.ts`, `script.ts`) and the
  journals' shared-or-push-only split by consumer census (0256 stage 6),
  which also retires the protocol-pinned journal exports whose last
  production callers died here (`recordRunEvent`, `encodeRunValue`,
  `FX_SINK_MEMBERS`, `QuestionSettlement`) and the run-events journal's
  writer half.
- The renderer/template family of 0317's pass: `renderFanout`/
  `renderSubtask` (production-callerless already; their lane-table and
  golden pins restructure with them), `fanout`/`whole`/`subtask`/`fix`/
  `wrapup` templates where their callers die, the `{{#if chainAdvisory}}`
  blocks, and `renderDecompose`/`renderDryrun`/`decomposeTemplateName`
  (pre-existing callerless orphans, docketed as 0314/0315 left them).
- The rule-3 remainder whose remaining callers are hanging modules and
  their fixtures: the `Steer`/`TestRun`/`TestRunInfo` types' contract
  consumers, `usageSource`/`setForkBase`/`forkBaseFor`/`saveProgress`,
  `restoreTestHandoffs`, `forkBaseAllowed`, `recordResolves`,
  `sameIssue`, `resolvesOf`, `steerWall` — retiring with 0317's sets.
- The standing dockets, unchanged: the documentation pass
  (`docs/glossary.md`, `docs/principles.md`, `docs/shell-contract.md`,
  the INDEX's stale-home annotations, the auto README's push-pipeline
  region), the `wrapup` config key and `laneBatches` conscious calls, the
  remaining rule-3 exports, `TestLane.strict`, and the
  `OPENCODE_AUTO_STUCK`/`OPENCODE_AUTO_HIBERNATE` tombstones (readers
  `stuck.ts`/`hibernate.ts` hang to 0317; `OPENCODE_AUTO_STEER` and
  `OPENCODE_AUTO_ASK` stay — their readers are live).

Derives P21 (deletion lands when the caller set empties — the census's
zero survivor edges and the D2 importer lists are the measurement), P5
(one home per mechanism — the exports, templates, goldens and ratchet
rows the set alone consumed shrink with it; `import-direction`'s tables
only shrink), P13 (the two switches retire through their tombstones, the
names never parsing again; the journal vocabularies explicitly not
touched), P10 (the live path is behaviour-identical — the wave is
deletions only, and the carried trim-work touches test seeding, never
production behaviour) and P19 (every count above is measured by the
re-run census; each re-read dependent is recorded). Tier II throughout;
no principle statement moves.

---

## To land in INDEX.md with this change (exact row, 6 columns)

    | 0316-retire-no-edge-dead-set | Removes the no-edge dead set — the 26 push-session modules (6,604 lines) with no import path of any kind from the two bins, no cascade and no survivor severs — with the renderers, templates, handover and test-channel exports and unit pins the set alone consumed, and tombstones the readerless OPENCODE_AUTO_STEP and OPENCODE_AUTO_RECOVERY_WAIT. The type-hanging set of 39 rides to the next slice. | active-authority | P5, P10, P13, P19, P21 | src/switches.ts, src/prompt.ts, src/template.ts, src/testrun.ts, src/git.ts, src/handover.ts, test/import-direction.test.ts, docs/structure.md | (open — ships with the next release) |

