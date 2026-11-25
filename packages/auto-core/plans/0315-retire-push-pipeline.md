# 0315 — Retire the push task pipeline

## Category scope

Push session removal under 0279 and 0296 — 0256 stage 6's demolition track,
after 0314. The pipeline was the loop root's working set: the task loop
(`src/loop-task.ts`), the dispatcher (`src/runner.ts`), the session executor
(`src/execute.ts`) and the wrap-up (`src/wrapup.ts`) — 5,092 lines. The
caller set was measured at this change: no production file anywhere imports
them; 13 test files did, trimmed or deleted with the set. The live path was
already complete and is unchanged: the executor grants and the
deterministic transfer/plan/clarify operations, close and the work orders.

## Decision

**D1 — the pipeline set goes together.** Delete the four modules in one
change; typecheck-clean the moment it lands (no surviving test imports a
deleted export), the fallout only the pins under D3.

**D2 — what the set alone consumed goes with it.** Applied to live modules'
exports by measured importers (148 candidate names over 32 modules) under
three rules. No remaining importer anywhere: 14 exports removed outright —
four keeping their bodies under a dropped `export` keyword, ten deleted
with their private helpers. Only its own tests remaining: 14 removed with
them — `sessionOpts` with its whole suite, `runTestLanes` with its
repository describe, `renderSplitRejected` with
`templates/prompts/split-rejected.md` leaving the embedded registry in the
same change, and the unit-pinned halves of six more surfaces. Any other
remaining importer — the still-present dead sets and their tests: 120
exports stay, listed in the residual table, retiring with those sets' own
slices.

**D3 — the tests follow the behaviour, not the driver.** 188 declarations
over the 13 files: 153 deleted as push-only; 8 deleted as already pinned by
a surviving test (the close-out records-clearing by `test/close.test.ts`'s
`closeUnit` case, the PASS verdict by `test/executor-steps.test.ts`'
pass-artifact cases); 12 carried to the live producers — the six
`parseResult` cases to `test/document-roles.test.ts` (the verdict parser's
home; `wrapup.ts` only re-exported it), the park family and the
terminator-less PASS refusal to `test/executor-steps.test.ts`, the
continuation bound to `test/executor-continuation.test.ts`, the concurrent
`markDone` queue case to `test/tasks.test.ts`. Four emptied files deleted
once their carries landed; `test/park.test.ts` stays as the only home of
the `strandedParks`/`withParked`/`parkDirective` pins.

**D4 — pointers follow the code.** AGENTS.md's navigation and
`docs/structure.md` are corrected in this change — the drop-lines and
rewords the deletions orphan, plus the lines whose cited exports D2
removed. `docs/glossary.md`, `docs/principles.md`, `docs/shell-contract.md`
and the INDEX's stale-home annotations are docketed to the session-layer
slice's documentation pass (0314's precedent); comments inside the
still-present dead sets' modules ride with them.

**D5 — the two readerless switches are tombstones.** `OPENCODE_AUTO_PARK`
(its last reader the park verdict in `execute.ts`) and
`OPENCODE_AUTO_DECOMPOSE_FINE` (its last reader the decompose dispatch)
retire exactly as `OPENCODE_AUTO_REMEDIATE` did in 0314: `RETIRED_SWITCHES`
rows with their history notes, the switches goldens, the CLI README's rows
and retired-variables paragraph, the docs-truth census's two counts. The
names never parse again — a set variable is ignored with one notice.

premises this ruling changes: 0024 §D.2 (the layering's top and the runner
fan-in ratchet shrink here); 0044 D9 and 0083 D1–D8 with the verify-loop
family behind them (0142, 0146, 0148, 0170, 0171, 0184, 0198, 0199 — the
push engine `runWrapup`/`runFixRound`; the grants are the pull homes,
`fixBudget` the bound); 0108 D1 and 0109 D6 (the P1 scan's unit close-out
site; the work-order and round-close producers stand), 0075 (the
`Decompose:` field's dispatch; the grammar stands) and 0095, 0141 D2,
0205 D2, 0217 D1 (the collect's push caller; the formulate grant's
settlement the one home); 0059 D1 (the `subtask` key stays, read by the
executor admission); the loop family 0068, 0099, 0125, 0126, 0156, 0210,
0211, 0213, 0237 (the protocol's lease tiers the live counterpart); 0096
D5/D7 and 0003 §4.6 (the park's and the fine-decompose kill switches, each
with its one reader in the set — both tombstoned here); 0098 D4/D7 (the
lane gate and the regression slot; the phase-close hold stands in
`src/wall.ts`); 0130, 0143, 0168 (the handover bound stands in
`src/task-handoff.ts`); 0283 and 0279's table (the repair-append and the
subtask/decompose rows complete here); 0309, amended here: its retained
regression's subject — the `runLaneUnit`/`runTestLanes` lane-report
machinery — is deleted with the pipeline, and the lane report has no live
writer. Each was re-read: the rulings named the push driver as their actor;
the pull counterparts are named above and the pointers follow them, and the
rest stand as history rather than being amended.

## Measured

- Tests: 3277 → 3073 across 170 → 165 files. The 13 census files lost 176
  `test(` declarations by git-diff count (224 across the whole `test/` diff
  including D2's rule-2 removals, 20 added — the carries); five suites
  deleted whole (the four D3-emptied plus D2's `session-opts`). The CLI is
  unchanged at 139 pass / 2 skip; auto-server unchanged at 120.
- Reachability from the two bin entries: before, 164 modules / 61,580
  lines, 95 reachable by value edges; after, 160 / 55,460, 95 reachable
  (the census counts `src/*.ts` minus `*.d.ts`). Of the 65 now unreachable
  by value (20,391 lines), 26 (6,604 lines) have no import edge of any
  kind from the bins — the next cut needs no live-code edit — and 39 hang
  on 27 type-only edges from 22 live modules into 10 targets.
- Diff: 72 files changed, 519 insertions, 13,641 deletions against HEAD.
- D2's dispositions over 148 candidate names: 14 + 14 + 120 under the
  three rules (this slice's phase-3 importer census; the notable removals
  re-verified here by grep). D5: the two `RETIRED_SWITCHES` rows in place,
  the switches suite and the docs-truth census green.

## Residuals (docketed, not this change)

- The 120 rule-3 exports (the residual table): alive only because the
  still-present dead sets and their tests import them; they retire with
  those sets' own slices.
- The `wrapup` config key: ≈19 surface sites, zero live decision consumers
  (its only readers sit in dead-set modules) — a later P13 tombstone.
- The docketed documentation pass: `docs/glossary.md`, `docs/principles.md`
  (its P1 Homes line still names `src/execute.ts`), `docs/shell-contract.md`,
  the INDEX's stale-home annotations, and the auto README's push-pipeline
  region (≈line 1356 still names the retired `OPENCODE_AUTO_DECOMPOSE_FINE`).
  0309's lane-report sentence is amended in the premise guard above.
- `laneBatches` (`src/script.ts`): its only production caller was
  `runTestLanes`; its own suite remains — a later conscious call.
- Pre-existing orphans left in place: `STEER_CHAIN_ADVISORY`
  (`src/task-handoff.ts`), `promptPhaseDir` (`test/fixtures/loop.ts`).
- The `{{#if chainAdvisory}}` blocks of `whole.md`/`fix.md`/`subtask.md`
  and the `lane-exit`/`lane-block` run-status events: P13 vocabularies,
  retiring with the session layer.
- `TestLane.strict` (`src/intent/test-lanes.ts`): the `Strict:` row option
  now parsed with no reader (the strict wait's consumer left with the
  wrap-up) — a P13 vocabulary, retiring with the session-layer slice's
  pass.
- The test-handover writers in `src/exec-session.ts`: a later slice's
  module.

Derives P21 (deletion lands when the caller set empties, measured above),
P5 (one home per mechanism — the push twins leave, the pull homes stay; the
exports and ratchet rows the set alone consumed shrink with it, ratchets
that only shrink), P13 (the two switches retire through their tombstones),
P10 (the pull path's behaviour is unchanged; the migrated pins are the
proof) and P19 (every count above is measured; each re-read dependent is
recorded). Tier II throughout; no principle statement moves.
