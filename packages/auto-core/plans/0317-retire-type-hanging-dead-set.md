# 0317 — retire the type-hanging dead set

## Category scope

Push session removal under 0279 and 0296 — 0256 stage 6's demolition track, after
0314, 0315 and 0316. The set is the type-hanging half of the dead pool the
0315 census measured and 0316 left docketed: 39 modules (13,787 lines) under
`src/` — `router.ts` 1328, `loop-preflight.ts` 1138, `lanes.ts` 1207,
`stats.ts` 1077, `models.ts` 939, `agent/types.ts` 440, `chain.ts` 465,
`stats-schema.ts` 658, `classify.ts` 558, `agent-pool.ts` 532,
`interactive.ts` 329, `chain-transitions.ts` 480, `git-ops.ts` 453,
`routing.ts` 317, `select.ts` 429, `conclusion.ts` 321, `roles/registry.ts`
310, `model-window.ts` 304, `engine/contract.ts` 242, `capability.ts` 241,
`split.ts` 216, `services.ts` 169, `model-step.ts` 143, `charter-clamp.ts`
168, `stuck.ts` 159, `models-schema.ts` 164, `keyring.ts` 115,
`hibernate.ts` 116, `agent-env.ts` 114, `loop-progress.ts` 112, `format.ts`
55, `models-describe.ts` 53, `agent-choice.ts` 38, `control-types.ts` 43,
`failback.ts` 39, `tier.ts` 39, `model-route.ts` 63, `exit.ts` 120,
`document/types.ts` 93. They hold no value edge from the bins (0316's census
proved the no-edge set empty after its cut); they hang only by 21 live→dead
type edges from 17 sources into 8 targets. The wave severs exactly those
edges — type relocations and dead-field drops in live modules — and deletes
the set. The live path (the executor grants, the deterministic
transfer/plan/clarify operations, close, the work orders, the daemon) is
behavior-identical; every live-module edit is type-only or deletes a member
whose last reader the set's death removes.

## Decision

**D1 — the set goes together behind the edge surgery.** The 21 edges, each
with its measured verdict (symbol-usage greps over the 95 live modules and
both shells):

- `opts.ts` (5 edges: `Interactive` :8, `AgentClient` :10, `RoutingFacts`
  :218, `Router` :227, `Control` :235 — the last three type-position dynamic
  imports): the `Opts` fields `interactive?`, `server?`, `routing?`,
  `router?`, `control?` have no live reader or writer anywhere — the only
  live consumer of the `Opts` type is `testrun.ts` (`testChannelOffFor`
  reads `testByDriver`/`dryrun`/`phase`; `runTestScript` reads
  `idleMs`/`maxMs`; its one live caller `work-order.ts` passes a
  `{ idleMs, maxMs }` literal), and the only field accesses to the five die
  with `loop-preflight.ts`. The five fields drop with their imports;
  `ServerControl` and `ClientSource` (whose only consumer is the dying
  `agent-pool.ts`) drop with the `server?` field. The resume file's "the
  `agent` field if its only readers died" was a direction error: `Opts.agent`
  is `agent?: string` (the contract name, inline-typed) and carries no edge;
  the AgentClient reference lived in `ServerControl`. The remaining
  `Opts` fields stay (inline- or live-typed, zero edges); their unread
  residue is docketed, not pruned here.
- `agent/types.ts` (10 edges): every symbol in the frozen interface has at
  least one live consumer — the two adapter families
  (`agent/claude/{client,contract,host,stream}`,
  `agent/opencode/{client,events,server}`) implement it, and `shell.ts`
  consumes `AgentCapabilities` + `AgentHostFactory` through `AgentProfile`
  (read live by `status.ts:70`) and `AgentAdapter`. `usage.ts`'s edge
  dissolves instead of re-pointing: the rule-2 retirements below shrink
  `usage.ts` to `estimateTokens`, which needs no agent types. `opts.ts`'s
  edge dies with `ServerControl`. The file therefore moves **whole and
  verbatim — the 0037 D8 frozen interface, its nine-amendment header
  included — into `src/shell.ts`**, the surviving module whose own subject
  (the shell seam: `AgentProfile`, `AgentAdapter`, `shellAdapter`) is the
  run's agent boundary; the seven adapter files re-point to `../../shell`.
  One home (P5), the interface's self-containment preserved, no
  adapter-to-adapter import, no cycle (`shell.ts` imports only `log`). The
  per-symbol split the resume sketched (event vocabulary to `usage.ts`,
  capability to `status.ts`) is measured out: `usage.ts` drops out of the
  consumer set entirely and `status.ts` never imports the types (it reads
  the capability constants), so the whole-file move is the only placement
  that keeps one home.
- `document/types.ts` (5 edges): dissolves to three homes — `DocumentRole`
  to `document/roles.ts` (its sole type consumer, the module its own header
  names), `ArtifactSpec` to `document/spec.ts` (its machinery home per the
  types.ts header; `spec.ts` gains `import type { DocumentRole } from
  "./roles"` for the spec's role field), `AddedLine` to `git.ts` (the
  producer, beside `unitAddedLines`); `process-refs.ts` re-points
  `AddedLine` to `../git` and `phases/registry.ts` re-points `ArtifactSpec`
  to `../document/spec` (both type-only, binding no value edge).
- `engine/events.ts` (1 edge: `Settle`/`TurnFx`/`TurnInput` from
  `engine/contract`): the writer half has no caller anywhere —
  `startRunEvents`/`stopRunEvents`/`recordRunEvent`/`encodeRunValue`/
  `decodeRunValue`/`FX_SINK_MEMBERS`/`RunEvent`/`RunFxMember` are
  production-callerless since 0316 (the spine and fx died there) and no
  test drives them except the vocabulary pin in `run-status-schema.test.ts`.
  Inlining the three contract types would drag `ClassifierAnswer`
  (`router.ts`), `ErrorClass`/`ErrorInfo` (`chain.ts`) and `ModelEventKind`
  (`stats.ts`) — all dying — into a survivor as ghost machinery (P21), so
  the forced outcome is retirement: everything in `engine/events.ts` except
  `RUN_EVENTS_FILE` retires with its pin (0315's rule 2), and the module
  remains as the one path constant `auto-server/src/observe.ts` imports
  (verified: the only auto-server edge into the module). The comment
  mentions in `run-status.ts` (:11, :126) and `run-status-schema.ts`
  (:16–21) trim. The journals' shared-or-push-only census (0256 stage 6)
  keeps its remaining subject: the run-status journal's split — and it now
  also owns `RUN_EVENTS_FILE`'s observe channel, which tails a file nothing
  writes anymore, and the run-status journal's own production start site,
  whose last caller (`loop-preflight.ts`) dies here (`startRunStatus`/
  `endRunStatus`/`stopRunStatus` stay by rule 3 — `run-status.test.ts`
  seeds the live journal through them; `emitStatus` stays, `tasks.ts` is
  its live caller).
- `loop-preflight.ts` (1 edge: `RunAllOpts` into `transfer.ts:54`):
  `transfer.ts` is the type's sole consumer and reads exactly nine fields of
  it (`phases`, `scanExempt`, `build`, `testByDriver`, `acceptanceGate`,
  `intent`, `isolate`, plus `Pick<RunAllOpts, "resynthesize">`; the daemon's
  `ops.ts` literal passes those nine plus `autoNumber`). `RunAllOpts`
  relocates into `transfer.ts` shrunk to exactly that nine-field record —
  every field primitive-typed, zero imports — and the daemon literal stays
  byte-identical. The other 24 fields of the push-era type (agent, server,
  interactive, managed, lane, stopBefore, boundary, …) die with the module.

With the edges severed, the 39 modules delete in one change;
typecheck-clean the moment it lands. The value-reachable residue (the
adapters, `run-status`, `engine/events`'s constant, `testrun`, and the rest
of the 95) is untouched behaviorally — the adapter family itself stays
(value-reachable via `status.ts`'s capability reads and `scrubDriverEnv` in
`script.ts`/`regression.ts`/`round-close.ts`), its own demolition standing
in the 0297+ docket.

**D2 — what the set alone consumed goes with it.** Applied under 0315's
three rules, every disposition re-verified by grep at this change:

- Renderers (`prompt.ts`): `renderClassifyError` (caller `classify.ts`),
  `renderStuckHint` (caller `stuck.ts`), `renderFanout` and `renderSubtask`
  (production-callerless since 0315), `renderHandoffSteer`,
  `renderUsageNoteInfo`, `renderUsageNoteWinddown` (their only caller
  `handoffSteer`, itself dying — see below) retire with their templates
  `classify-error.md`, `stuck-hint.md`, `fanout.md`, `subtask.md`,
  `handoff-steer.md`, `usage-note-info.md`, `usage-note-winddown.md` (7),
  their embedded imports and registry rows, and the 12 golden files
  `fanout{,-cold,-last}`, `stuck-hint-{1,2,3}`, `subtask{,-budget,-testlanes}`,
  `handoff-steer`, `usage-note-{info,winddown}`. Staying renderers,
  verified by caller: `renderWhole` (`work-order.ts`), `renderFix`/
  `renderWrapup`/`renderPhaseHandover` (`executor-steps.ts`),
  `renderParkRelease` (`task-handoff.ts`), and `renderDecompose`/
  `renderDryrun`/`decomposeTemplateName` stay the pre-existing callerless
  orphans 0314/0315 docketed — not this wave's category.
- The steer-construction family (`testrun.ts`): `Steer`, `handoffSteer`,
  `fillUsageNote`, `steerWall`, `restoreTestHandoffs` retire — their last
  production readers (`engine/contract`, `chain`, `watch`'s measurement
  point, `loop-preflight`) die with the set; `runTestScript`,
  `resolveTestScript`, `latestTestSeq`, `dropDeadTestMarker`,
  `TestRun`/`TestRunInfo` stay (`work-order.ts` live).
- `usage.ts`: `usageSource`/`UsageSource`/`sessionHandoverDue`/
  `splitUsageReached`/`forkBaseAllowed` retire (0316's rule-3 docket —
  their production callers were the dying set); `estimateTokens` stays
  (`knowledge.ts`, `formulate-parts.ts`). `resolve.ts`'s `resolvesOf`/
  `decisionsOf`/`resolveHighlight`/`recordResolves`/`sameIssue` retire
  (callers `conclusion.ts`/`charter-clamp.ts`/the dead comment in `chain.ts`);
  `resolve.ts`'s ask machinery and `ResolveItem` stay. `tasks.ts`'s
  `setForkBase`/`forkBaseFor`/`parseForkBase` retire with the `Task.forkBase`
  field and the `.auto/units.json` runtime field (writer `chain-transitions`,
  readers the dying set; `loadPlan` stops carrying it — old files' key
  becomes inert); `saveProgress`/`setForkBase`'s seeding rule does not
  apply to the store field itself. `handover.ts`'s `steerWall`-adjacent
  residue and `restoreTestHandoffs` land under the paragraphs above.
- The `{{#if chainAdvisory}}` blocks (0315's docket): no live renderer feeds
  them — `renderFix`'s live caller passes `{ mode, phase, continuation }`,
  `renderWhole`'s passes mode/testByDriver/handoverTest/phase/continuation/
  budget/adaptive, `renderWrapup`'s passes mode/phase/commitRange (the data
  came from the dying chain). The blocks drop from `whole.md` and `fix.md`
  (`subtask.md` dies whole); the `chainAdvisory`/`chainBound` fields drop
  from `renderFix`/`renderWhole`/`renderSubtask`'s opts types and the
  render-facts conditionals (`prompt.ts` :418/:436/:603/:611/:758/:766).
  The surviving goldens are byte-identical (the field was always absent in
  them) — P13 lockstep in one change.
- `TestLane.strict` (0315's docket, amending 0098 D7): the strict wait died
  in 0315; the option's parse (`intent/test-lanes.ts` :88–102), field
  (:47), the cosmetic render fragment (`prompt.ts:224`, its only remaining
  reader) and the `lane-table.test.ts` pins retire in lockstep. No built-in
  intent pack declares `Strict:` (grep-verified), so every built-in
  rendering is byte-identical; the testlanes goldens that carry a strict
  row regenerate without the fragment.
- Switches (`switches.ts`): twelve readerless tombstones. Riding the set's
  death — `OPENCODE_AUTO_STUCK` (reader `capability.ts`), `OPENCODE_AUTO_HIBERNATE`
  (readers `chain`/`routing`/`router`/`stats`/`hibernate`), `OPENCODE_AUTO_FORK`
  (reader `capability.ts`), `OPENCODE_AUTO_FORK_BASE` (reader `chain.ts`),
  `OPENCODE_AUTO_MODEL` (reader `routing.ts`), `OPENCODE_AUTO_MODELS`
  (readers `loop-preflight.ts`/`models.ts`), `OPENCODE_AUTO_LANE_ISOLATION`
  and `OPENCODE_AUTO_DOC_LANES` (readers `loop-preflight.ts`). Already
  readerless at HEAD — 0316's D5 pass missed them, folded here and recorded
  as its amendment — `OPENCODE_AUTO_STRICT_RESUME` (reader `unit-commit.ts`,
  died 0316), `OPENCODE_AUTO_RETRY_WAITS`, `OPENCODE_AUTO_MODEL_FALLBACK`,
  `OPENCODE_AUTO_MODEL_FAILBACK_SCOPE` (no src reader since the failover
  path died). Each retires through the standing tombstone form: a
  `RETIRED_SWITCHES` row with its history note, the parse machinery and
  value domains dropped, the switches goldens regenerated, the CLI README's
  table rows moved to the retired-variables paragraph, the docs-truth
  census recounting. `SWITCH_ENV` lands at seven keys — the six live
  parsed switches (`steer` (work-order/testrun), `ask` (prompt-facts/resolve),
  `agent` (status.ts), `analysis` (transfer/plan/driver-helper),
  `synthesis` (executor-steps), `regression` (regression.ts)) plus the
  non-parsed `server` registration, whose entry stays: the opencode adapter
  reads the variable through its own `SERVER_ENV` (live), only the entry's
  comment trimming off the dead `agent-pool` reference.
- Exit codes 3/130/143/129 (0314's docket), verdict — do not over-cut:
  143/129 name no code anywhere (grep over all three src trees: zero hits;
  they survive only in prose). 3 (`/exit`) and 130 (the two-Ctrl+C
  force-quit) have their emitters in the dying set — the behaviors retire
  here. `RUN_EXIT_CODES = [0, 1, 2, 3, 130]` and the `RunExitCode` type in
  `run-status-schema.ts` stay: the vocabulary is frozen (P13) with a live
  consumer (`run-status.ts`'s `endRunStatus` signature and the `run-end`
  event), and the codes' retirement through the frozen vocabulary rides the
  journals' stage-6 census. The AGENTS.md exit-codes invariant line rewords
  to 0/1/2 live and 3/130/143/129 retired with the session layer.
- `shell.ts`'s registration trio: `registerAgentAdapter`,
  `resetShellAdapters`, `registeredAdapterNames` retire — their only
  consumers were `models.ts` (the registry loader's adapter-name
  acceptance) and `shell.test.ts`. `shellAdapter`, the adapters map and
  `AgentAdapter` stay (`status.ts:80` reads `shellAdapter` live; the map is
  a reserved surface the adapters' own docket resolves).
- `services.ts` death specifics: `test/services.test.ts` deletes whole
  (every ratchet's subject is the holder or its moved state — the
  no-raw-clock scan, the no-free-delegator scan, the `SERVICE_ENTRIES`
  callers allowlist, the moved-state and git-seam ratchets).
  `test/preload.ts` keeps exactly its lane-log half
  (`OPENCODE_AUTO_LANE_LOG_DIR` — `script.ts`'s `laneLogDir` is live via
  `regression.ts`) and drops the XDG/models half (its subject
  `models.ts`'s operator-layer read dies) and the per-test services
  install (the holder dies). Both shells' `no-ambient-services.test.ts`
  keep the 0196 D3 specifier-only rule (the relative-import scan) and
  retire the 0194 holder rule (the `@opencode-ai/auto-core/services`
  scan — its subject module is gone; the ratchet shrinks, never bypasses),
  their boundary comments trimmed of the dead `interactive.ts`/
  services references. The `SERVICE_ENTRIES` mention in `run-status.test.ts`
  retires with its pin; `run-status.ts`'s comment mention trims;
  `routing.ts`/`interactive.ts` mentions die with the modules.

**D3 — the tests follow the behaviour, not the driver.** Deleted whole:
33 core suites exclusive to the set — `agent-choice`, `agent-env`,
`agent-pool`, `capability`, `chain`, `charter-clamp`, `classify`,
`decompose-field`, `doc-lanes`, `exit`, `failback`, `format`, `hibernate`,
`interactive`, `keyring`, `lanes-scheduler`, `lanes-tier`,
`loop-conclusion`, `loop-preflight`, `loop-progress`, `model-step`,
`model-window`, `models-describe`, `models`, `roles-registry`, `routing`,
`select`, `services`, `split`, `stats`, `stats-schema`, `stuck`, `tier` —
with four fixtures (`fixtures/agent.ts` — its remaining importers
`agent-pool`/`classify`/`capability` die and the barest-agent pins retire
with `capability.ts`; `fixtures/clock.ts` — all six importers die;
`fixtures/turn.ts` — already importerless, imports five dying modules;
`fixtures/fake-claude.ts` — zero consumers anywhere, an orphan the 0316
inventory carried), and both shells' `hermetic-preload.test.ts` (their
subject, the operator-registry hermeticity, dies with `models.ts`).
Trimmed (25 core files): `agent-claude` (the `degrade`/
`classifySessionError` cases die; spawn/env/profile pins stay; imports
re-point), `agent-client`/`agent-events` (re-point `agent/types` → shell),
`document-roles`/`document-spec` (re-point the relocated types),
`git` (the `afterSession` describe dies; the no-commit double re-seeded as
a local `GitOps` literal — the type lives in `git.ts`), `golden` (the
dying renderers' cases; the `StuckHit` import goes), `preload.ts` (per
D2), `protect`/`reset` (the `MODELS_FILE` import becomes the inline
literal — the constant retires with `models.ts`), `provenance` (the one
`preflight` call site dies; the fix/status staleness rows stay),
`run-status` (the `SERVICE_ENTRIES` pin), `run-status-schema` (the
`Outcome`/`RunEvent`/agent-vocabulary pins whose other halves die; the
`RunStatusEvent`/`RUN_STATUS_EVENT_TYPES`/`TaskOutcome`/`RunExitCode`/
`ExitBoundary` pins stay), `shell` (the `registerAgentAdapter` and
`loadModels` describes die; the profile/surface pins stay), `testrun`
(the steer-family and `restoreTestHandoffs` describes die; the
script-freezing and `runTestScript` pins stay), `usage` (trimmed to the
`estimateTokens` pins), `template` (the registry roster minus the seven
templates), `lane-table` (the fanout/subtask renders and the strict pins),
`prompt-exec`/`prompt-template`/`prompt-phase` (the dying renderers' and
chainAdvisory cases), `constitution-ratchet` (the rows naming subtask
templates trim to the survivors; the fanout comment goes),
`import-direction` (the 39 modules' classification rows, their RANK and
line-count buckets, the `FORBIDDEN`/`SUBDOMAIN_EDGES`/`SEAM_POLICY_REACH`
entries naming them — everything shrinks, nothing bypassed), `switches`
(the twelve goldens and parse rows), `driver-helper` (the forbidden list's
`./loop-preflight` entry). Shell-side trims: both `no-ambient-services`
(per D2), `docs-truth` (the switch census recounting), `e2e` (the
dying-imported describes over `services`/`classify`/`routing` retire; the
key-ring and spawn-mechanics describes over the live adapter stay, imports
re-pointed). Untouched: the remaining suites driving live modules only
(`tasks`, `phases`, `plan`, `transfer`, `clarify`, `close`, `wall`,
`resolve`, `regression`, `work-order`, `verify-loop`, `park`, `banner`,
`status`, `round-gates`, `release`, `isolate`, `land`, `fork`,
`assurance`, `blockage-executor`, `close-audit`, `intent-guarantees`,
`config-op`, `subtask-shape`, `handover`, `formulate`, `plan-input`,
`task-add`, `doccheck`, and the rest) and `fixtures/{runner,loop,capture,
dir,units,prompt}.ts` — `fixtures/loop.ts` trims its vestigial agent
halves (the eight live suites using it read only `dir`/`git`/`commit`/
`phase`/`phaseHandover`; `fakeAgent`/`TurnScript`/`artifactTurns` and the
`agent` field retire with `fixtures/agent.ts`), which is a trim, not a
deletion. No pin needs a new src home beyond D1's relocations; every carry
is test-side re-seeding or import re-pointing.

**D4 — pointers follow the code.** AGENTS.md: drops the lines whose
subject died — lead split (101), session driving (102), chain-transitions
and the chain-writes ratchet (103), parallel lanes (104), run services
(105), `/exit` + control vocabulary (108), hibernate (109), preflight
(110), capability degradation (137), agent pool (138), session-role
registry (139), model registry (141), staged routing (142), formatters
(144), session exceptions (152), stuck-loop (153), the stats ledger (155);
trims the dead members from the formulation-task (71), shell-seam (81 —
`fake-claude.ts` and `loop-preflight.ts`), agents-block (85), test-lanes
(118), regression-lane (119), doc-lanes (120), charter-check (126),
blockage (127), claude-adapter (136), session-context-handover (147 — the
usage-note and subtask template members die; the line rewords to the
steer switch's surviving `budget` fact), unified-commit (148 —
`git-ops.ts`) lines; rewords the driver-status-events line (107 — the
run-events journal's writer half retired, `RUN_EVENTS_FILE` the surviving
constant), the artifact-specs line (128 — the three new homes), the
agent-domain line (135 — the frozen interface's home is now `src/shell.ts`),
the fork-decomposition/experiment-switches line (switches.ts surviving,
the fork-decomposition subject gone), the exit-codes invariant line (per
D2), the units.json operational line ("status, attempts" — fork base
retired), and extends the demolition line with 0316 and 0317.
`docs/structure.md`: the engine section retires whole, the kernel rows
(unified commit's `git-ops` member, session close-out, stats, stats
schema), the nineteen policies rows (Usage source rewords to
`estimateTokens`), the runtime rows naming the dead (run services, the
session-role registry, capability, stuck, exit, hibernate, interactive,
preflight), the layout legend's dead names, the formatters row, the
templates and tests table rows — about 47 lines touch, every edit a drop
or a trim to surviving members. `docs/protocol.md` names none of the set
(verified: zero hits over all 39 basenames) and is not touched.
`packages/auto/README.md`: the twelve switch rows leave for the
retired-variables paragraph; docs-truth stays green by recounting.
`docs/glossary.md` / `docs/principles.md` (the P18 journals line and the
P1 Homes line) / `docs/shell-contract.md` ride the documentation pass
(0314/0315/0316 precedent).

**D5 — the tombstones and the frozen-vocabulary verdicts.** The twelve
switch tombstones land in the standing form (D2 above); the names never
parse again — a set variable is ignored with one notice. The P13 lockstep
items landing in this one change: the seven renderer/template retirements
with their registry rows and goldens; the `chainAdvisory` blocks and data
fields; `TestLane.strict`; the run-events journal vocabulary with its
`Exact` pin. Explicitly NOT cut (frozen, stage-6's census): the run-status
event vocabulary including `QuestionSettlement`, `LaneLandingOutcome` and
the `exit-request`/`lane-landing` kinds whose emitters die here;
`RUN_EXIT_CODES` with 3/130; `RUN_STATUS_EVENT_TYPES`/`RUN_STATUS_FILE`/
`RUN_EVENTS_FILE` (auto-server's observe imports).

premises this ruling changes: 0316's residuals (the docket fulfills —
the 39/13,787 set, the 21-edge sever list, the rule-3 remainder,
`TestLane.strict`, the stuck/hibernate tombstones — with two recorded
amendments: the run-events writer half lands here, forced by the
`engine/events`→`contract` edge, earlier than the residual's "with the
journals' consumer census" wording; and 0316's D5 missed four
already-readerless switches, tombstoned here); 0315's residuals (fanout/
subtask templates, the chainAdvisory blocks, `TestLane.strict`, the exit
codes — each resolved above or explicitly left to stage 6); 0314's
exit-code docket (resolved: the behaviors retire, the frozen values
stay); 0061/0234 (the chain-writes ratchet retires with
`chain-transitions.ts`, exactly as 0316's premise guard docketed);
0037/0039/0040/0055/0057/0187/0190/0218 (the frozen agent interface —
its content is unchanged, its physical home moves to `src/shell.ts`; the
"self-contained provider domain" letter travels with the file, the
adapters importing it type-only); 0031/0034/0045 (the document types'
freeze — dissolved to the three homes, the shapes unchanged); 0061 R4
(the run-events journal — the input-log/decision-event vocabulary
retires with the writer half; the run-status journal and the observe
channels remain); 0038 (the usage-tier matrix retires with its
functions; `estimateTokens` stays); 0016 (stuck detection), 0027
(hibernate), 0014/0143 (`/exit` and the control vocabulary), 0059 (lead
split and fanout), 0059 X2/0068/0096/0099/0125/0126/0210/0211/0213 (the
lane family — `lanes.ts`, the schedulers, the worktree-tier machinery;
`lane-scope.ts` and `script.ts`'s receipt family stay), 0194 (the run
services holder and its allowlist ratchet), 0232 (the preload's
hermeticity halves whose subjects died; the lane-log half stands),
0055/0017/0127/0144/0163/0178/0179/0217/0219/0231 (the model-routing
family — the last modules and their five switches retire; the rulings
stand as history, the tombstones carrying the retirement), 0060/0064/
0069 (the session-role registry and the tier route), 0098 D7 (amended:
the `Strict:` row option retires, the two-level pass stands), 0056/0130
(the session context handover — the steer construction family retires;
the switch stays for work-order's budget fact). Each was re-read: the
rulings named the push session layer or the model-routing machinery as
their actor and have no pull counterpart, so they stand as history, this
record and the tombstones carrying the retirement. Standing, not changed:
0024 §D.2's layering (the rule stands, its census table only shrinks —
the session-driving layer's last module is gone, making the
"testrun never imports the session-driving layer" clause vacuous, the
AGENTS.md line trimmed); 0283's CLI tombstones; 0296's severance (the
adapters stay, their own demolition docketed); 0243's modes; 0151's
lane-log seam; 0180's scrubbed spawn (the adapter machinery that spawns
stays, docketed); the security family's reference-rule enforcement
surface dies with `models.ts`'s loader — the rule paragraph stands until
the documentation pass rewords it. 0221/0035's renderer-ownership
premises stand (the surviving renderers keep the same shape).

## Measured

- Reachability from the two bin entries (census re-run at this change's
  base, 4c38de050, the extractor reproducing 0316's totals exactly):
  134 modules / 48,344 lines, 95 reachable by value edges (34,557 lines),
  dead 39 / 13,787 — all type-hanging, noEdge 0 / 0. The resume file's
  recorded 48,341 / 34,554 differ by exactly +3 lines: 7a22c2403's audit
  amendments landed after the number was recorded and changed five live
  src files by a net +3 lines (31 insertions, 28 deletions); the sets
  themselves reproduce exactly. Live→dead type edges: 18 strict static
  from 17 sources into 5 targets, 21 from 17 sources into 8 targets
  counting the three type-position dynamic imports
  (`opts.ts` → `routing`/`router`/`exit`) — the sever list, 0316's
  counting convention restated.
- The surgery: 5 `Opts` fields + `ServerControl`/`ClientSource` dropped;
  the frozen interface (440 lines) moved whole to `src/shell.ts` with 7
  adapter files re-pointed; 3 document types to 3 homes with 2 re-points;
  the run-events writer half (8 exports) retired keeping
  `RUN_EVENTS_FILE`; `RunAllOpts` relocated into `transfer.ts` as a
  9-primitive-field record; 7 renderers + 7 templates + 12 golden files
  retired; the steer family (5 exports), the usage matrix (5 exports),
  the resolve ledger (5 exports), the forkBase store (3 exports + the
  `Task.forkBase` field), shell's registration trio (3 exports) retired;
  12 switch tombstones; the `chainAdvisory` blocks and `TestLane.strict`
  in P13 lockstep.
- After this change (census re-run over the working tree): 95 modules /
  33,732 lines — the reachable set and the whole remaining src coincide,
  dead 0 / 0, noEdge 0 / 0, hanging 0 / 0, live→dead edges of any kind 0
  (the extractor's closure check: direct type targets 8 → 0, transitive 31
  → 0). The module count moved 134 → 95 exactly by the 39 deletions (D2's
  export drops shaved the lines, no further module died). Tests: 2,384 →
  1,626 `test(` declaration lines (line-hits of `^\s*test\(` over the
  `test/` trees, one convention on both sides) across 137 → 103 files
  (34 suites deleted whole — the 33 listed in D3 plus
  `chain-writes.test.ts`, its retirement docketed by this ruling's
  premise guard — and 4 fixtures).
- The diff: 178 files changed, 1,800 insertions, 32,838 deletions; no
  surviving module gained content except tombstone rows, re-pointed
  imports, amended comments and the trims' re-based pins — the live path's
  behavior is untouched (P10), proven by the three packages' green suites
  (auto-core 1,685 pass / 0 fail; auto 135 pass + the opt-in e2e skip;
  auto-server 116 pass) and by the surviving goldens passing unchanged
  (no golden carried a strict row — the fragment was never rendered — so
  the testlanes goldens needed no regeneration, the draft's "regenerate"
  resolved to "byte-identical").
- D3's dispositions, re-verified by grep at execution time: 33 suites +
  4 fixtures + 2 shell hermetic-preload suites deleted whole; 25 core
  files + 4 shell files trimmed; the D2 keeps listed above.
- The counting-convention note (0316's, restated): "edges" counts strict
  static type imports plus type-position dynamic imports whose targets
  are dead (21/17/8); 0315's 27/22/10 additionally counted dynamics with
  live targets.
- Amendments at execution (each a measured deviation from a D-block
  detail, folded here rather than re-cut):
  - D2's resolve ledger: `resolvesOf` has a live caller
    (`driver-helper.ts:500`, the person-proxy brief's question ledger read)
    the draft's grep missed — it stays, with `recordResolves`
    (rule 3: its suite and driver-helper.test seed the live read through
    it). The measured retirements: `decisionsOf` and `resolveHighlight`
    (zero production callers, retired with their pins), the clamp ledger
    half (`pendingClampItems`/`recordClamp` — the charter clamp died with
    the set), and the `sameIssue`/`normalize` exports (the pairing
    functions stay private to the booking machinery). `collectAgentResolves`
    and `recordDecisions` stay suite-seeded (rule 3, docketed residue
    beside `Opts`' unread fields).
  - D5's tombstone half, P10 correction: the route vocabulary's live words
    (whole/subtask/wrapup/bypass and kin) are NOT tombstones — adding them
    to `RETIRED_MODEL_ROLES` would refuse custom phase-type ids that parse
    today (config.test's own pin caught it). What retires instead: the
    `MODEL_ROLES`/`ModelRole` vocabulary and the live-role arm of
    `phaseTypeRoleProblems` (its premise — the `OPENCODE_AUTO_MODEL` key
    grammar — is gone); the retired-word tombstone table keeps its twelve
    rows, and a project type may take the freed ids again.
  - The switch registry's fact plumbing: `setSwitchModelRegistry` shrank to
    `resetSwitches` (the memo reset the suites need; the registry-facts
    widening died with MODEL/MODELS_FALLBACK), `freezeSwitches` retired
    (zero consumers — the run-start clamp died with `capability.ts`),
    `modelTypeProblems` retired with its pins.
  - D1's git-seam ripple: `GitOps.afterSession` retired from the seam type
    (its only implementation and callers — `git-ops.ts`, the loop — died
    with the set; the member would have been machinery without a consumer).
  - The steer family: a sixth callerless export, `TEST_HANDOVER_ADVISORY`,
    joined the five (P21).
  - D3's test-side deltas beyond the drafted list: `fixtures/loop.ts` also
    drops its `agentOptions` parameter (no consumer passed one);
    `fixtures/units.ts` drops its fork-base notation field; the
    `clarify`/`isolate`/`plan`/`work-order` suites re-point
    `setSwitchModelRegistry` → `resetSwitches`; `intent.test`,
    `config.test` and `phases-custom.test` drop the subtask/stuck-reflection
    section pins (the sections retired from the packs, see below); the
    `switches.test` rewrite keeps the surviving six switches' parse pins,
    the server URL's `displayUrl` pin and the retired-notice pins.
  - D2's pack-content lockstep beyond the drafted list: the built-in
    intent pack and the three bundles dropped their `### self-check-subtask`
    and `### stuck-reflection` sections and the bundles their
    `subtask: must` asserts — `renderSubtask`'s and `renderStuckHint`'s
    reads and the guarantee machinery's subtask render pair died with the
    renderers (P13/P15 lockstep; the `subtask-depends` partial stays — the
    decompose family reads it). `git.test`'s no-commit double re-seeded as
    a local `GitOps` literal per D3, with the `afterSession` member gone.
  - D4's structure delta: the regression-lane row's orphan-recovery member
    (a preflight read) retired with the module; the draft's ~47 structure
    lines landed as a 229 → 174-line file. `docs/protocol.md` re-verified
    zero dying names — untouched.
  - The import-direction ratchet gained a conscious
    `DOMAIN_TYPE_EXCEPTIONS` table (type-only provider→driver crossings,
    each with its why): the seven adapters' imports of the frozen
    interface's new home and `document/process-refs` → `git` (`AddedLine`'s
    producer) — the crossings D1's relocation choices create, declared
    rather than bypassed; every other table (CLASSIFIED, SUBDOMAIN,
    SUBDOMAIN_EDGES, SEAM_POLICY_REACH, FORBIDDEN, LEAVES, RANK) only
    shrank, and the FROZEN_IMPORTS precedent is the allowance's shape.
- Audit amendments (the follow-up commit, titled "0317: audit
  amendments"): a fresh-session audit found the demolition itself clean
  but seven files' comments still naming retired machinery in present
  tense, reworded to the provenance form 7a22c2403 established —
  `prompt.ts`'s lane-table comment (the subtask/fanout arm),
  `resolve.ts`/`resolve.test.ts` (the afterSession clause),
  `opts.ts` (the loop/stopBefore/task-pipeline/S5 cross-references),
  `regression.ts` (the `Strict:` clause), `resume.ts` (the baseline
  writer clause), `import-direction.test.ts` (the SERVICE_ENTRIES
  clause) — and the constitution ratchet dropping its deleted
  `prompts/fanout.md` keep row with the header's stale keep mentions
  (P5, a ratchet only shrinks: D3's "the fanout comment goes" true of
  the tree from this commit). The two measured lines above were
  corrected to the landed numbers in the same commit (the diff's
  178 files / 1,800 insertions; the test pair restated same-method,
  2,384 → 1,626 declaration lines).

## Residuals (docketed, not this change)

- The value-reachable residue kept live by `auto-server/src/observe.ts`
  and the executor path — the whole surviving src is the 95 live modules;
  the demolition's own file set is complete after this change.
- The journals' shared-or-push-only split (0256 stage 6), now owning:
  the run-status journal's production start site (callerless —
  `startRunStatus`'s last caller died here; the journal is seeded by its
  suite only), `RUN_EVENTS_FILE`'s observe channel (tailing a file
  nothing writes), the frozen vocabularies whose emitters or pins died
  here (`QuestionSettlement`, `LaneLandingOutcome`, `exit-request`,
  `lane-landing`, `RUN_EXIT_CODES`' 3/130).
- The adapter family's own demolition (0297+, standing): the host/client/
  stream/event machinery of both adapters keeps only its capability
  constants and `scrubDriverEnv` alive; when it goes, `status.ts`'s
  adapter arms, `shellAdapter` and the reserved `ShellProfile.agent`
  field (no shell sets it; `status.ts:70` reads it) resolve with it —
  and the frozen interface's home moves or dissolves with its last
  consumer.
- The pre-existing callerless orphans, docketed as 0314/0315 left them:
  `renderDecompose`/`renderDryrun`/`decomposeTemplateName` with their
  templates.
- `Opts`' unread fields (everything but `idleMs`/`maxMs`/`testByDriver`/
  `dryrun`/`phase`), zero-edge and behaviorally inert — a conscious prune
  or a recorded keep for the later passes.
- The standing dockets, unchanged: the documentation pass (`docs/
  glossary.md`, `docs/principles.md`'s P18 journals line and P1 Homes
  line, `docs/shell-contract.md`, the INDEX's stale-home annotations, the
  auto README's push-pipeline region, the security family's
  reference-rule paragraph whose enforcement surface died with the
  registry loader), the `wrapup` config key and `laneBatches`
  (`src/script.ts`) conscious calls, stage-7 extraction and rename, the
  release cut (the maintainer's act — the INDEX rows ship with the next
  release).

Derives P21 (deletion lands when the caller set empties — the per-edge
reader censuses, the writer half's callerless proof and the registration
trio's empty production caller set are the measurements; ghost-keeping
the contract types in a survivor was measured and declined), P5 (one home
per mechanism — the frozen interface moves whole, the document types
dissolve to their consumers' homes, the retired exports and ratchet rows
shrink with the set), P13 (twelve switches retire through tombstones;
the chainAdvisory blocks, `TestLane.strict`, the renderer/template family
and the run-events vocabulary retire in same-change lockstep with their
pins; the run-status vocabulary and the exit-code values explicitly
stay), P10 (the live path is behavior-identical — every live-module edit
is type-only or deletes a member whose last reader died; the daemon
literal and the surviving goldens are byte-identical) and P19 (every
count above is measured by the re-run census and per-symbol greps; each
re-read dependent is recorded). Tier II throughout; no principle
statement moves.

---

## To land in INDEX.md with this change (exact row, 6 columns)

    | 0317-retire-type-hanging-dead-set | Removes the type-hanging dead set — the 39 push-session modules (13,787 lines) anchored only by type edges — by severing the 21 live→dead type edges: the frozen agent interface relocates whole to the shell seam (src/shell.ts), the document types dissolve to roles/spec/git, RunAllOpts shrinks into transfer.ts, the callerless run-events writer half retires keeping RUN_EVENTS_FILE — with the renderers, templates, steer family, usage matrix, forkBase store and registration trio the set alone consumed, and twelve readerless switches tombstoned (four already readerless since 0316). The value-reachable residue rides the later dockets. | active-authority | P5, P10, P13, P19, P21 | src/shell.ts, src/opts.ts, src/prompt.ts, src/testrun.ts, src/usage.ts, src/switches.ts, src/engine/events.ts, src/transfer.ts, test/import-direction.test.ts, docs/structure.md | (open — ships with the next release) |
