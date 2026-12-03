# 0341 — The record is read where the unit lives: the cross-phase flavor of the person-close wedge (0338's named residual; the dead-letter arm's two classes and the distill arm's own round beside it), enacted

Status: **enacted, 2026-12-03.** plans/0338 enacted field record 0337's
first remedy family and named one residual unmeasured: "`unitCompleted`
reads the current phase's plan. A unit of an earlier phase closed by hand
over a plain landing … reads false, and the same wait stands behind that
entry (each such entry also costing one plan read per wire act, since
nothing books it)." Measured on the committed tree (`d2900c6ad`) before
any change: the wedge reproduces, and wider than named — the same address
serves the dead-letter sweep's two classes (0287, 0292), fences a whole
phase behind one doc-tier reservation, and reads the distill arm's phase
index from the wrong round. Every wire answer below was reproduced on the
committed tree before any change (P19).

## The finding, reproduced

The trigger is two person acts with no executor wire act between them: the
completion of a phase's **last** unit by hand (0274's marks — the index row
ticked, `todo.md` renamed `done.md`, committed) over its plain landing, then
the boundary advance. The advance is the `transfer` operation, whose apply
reads documents and never the ledger (`src/transfer.ts` opens no executor
file); so nothing books the close while the phase is still current, and once
the boundary has moved `unitCompleted` looks for the unit in the current
phase's plan and does not find it. Two lawful routes measured: a round of
several phases whose handover already stands valid (the person's document
act), and the open round's close (`Kind: open`, plans/0243 B — no handover
distills at all), after which the next round establishes.

| State (measured on the pre-fix tree; every act alone over a fresh coordinator and the restored ledger) | The next phase's targeted claim | Untargeted claim, `next`, the menu | The closed unit's verify claim | `reconcile`, unnamed and named | Per wire act |
|---|---|---|---|---|---|
| serial tier, cross-phase, P02 planned, the entry last | `wait/in-flight "The previous share requires settlement or verification."` | `wait/not-ready`, actor person, `"T-064 is not a task in this phase's index."`; `claimable: []`, that held row | the same not-ready | nothing-to-reconcile, both arms | 1 plan read; the ledger never written |
| serial tier, P02 holding only its formulation floor (the advance's own result) | the formulate ask: the same in-flight wait | the same | the same | the same | the same |
| serial tier, cross-round (the open round closed, R-02 open) | the same | the same | the same | the same | the same |
| doc tier, cross-phase, overlapping and disjoint siblings | the overlapping sibling `wait/in-flight "T-064 reserves an overlapping scope until settlement."`; the disjoint one grants | the menu lists the disjoint sibling alone | `wait/not-ready "T-064 is not ready in the current workspace tier."` | nothing-to-reconcile, both | 1 plan read, never booked |
| doc tier, a later entry standing (the disjoint sibling's plain landing) | the overlapping sibling: the same | the untargeted claim answers the overlap wait; the menu the later entry's verify alone | the same | the same | 1 plan read, on every later act |
| doc tier, P02 holding only its formulation floor | the formulate ask `wait/not-ready "T-066 is not ready in the current workspace tier."` | `wait/in-flight "The current workspace tier must settle before other work starts."`; `claimable: []`, that held row | the same | nothing-to-reconcile, both | the same |
| the dead-letter arm — a dead (released, unbooked) lease of the earlier phase | `wait/not-ready`, actor person, `"T-064 is held by the ledger's continuation claim — the person's handoff Status amendment or the unit's completion releases it, or a takeover share lands over the unit."` | the same letter on every act; `claimable: []` | the same | unnamed: nothing-to-reconcile; named: **books** `person-reconcile` — the forced arm, the one exit | 1–2 plan reads; the automatic arm never books |
| the dead-letter arm — a booked `without-landing` receipt of the earlier phase | the same | the same | the same | the same | the same |
| the distill arm — a dead distill lease of the closed round's last phase | `wait/not-ready`, actor person, `"R-01.P02 is held by the ledger's continuation claim — …"` | the same; `claimable: []` | — | unnamed: nothing-to-reconcile; named: books | no plan read (the arm reads a phase index — the current round's) |
| the controls — each fixture with the entry removed; each with the boundary not advanced | grants | the menu claimable | — | nothing / the booking's line | 0 / one read, once |

No answer names a move any role can make over the landed class: the
in-flight wait addresses `workflow` (keep retrying) for a state no retry
changes; the verify it demands does not exist (the unit is no task of the
current phase's index); the not-ready letter addresses the person over the
unit the person has just completed; both reconcile arms answer nothing. In
the doc tier the same reservation fences every unit of the new phase that
shares its scope — and behind a phase holding only its formulation floor,
the phase's planning itself ("the current workspace tier must settle").
The dead-letter classes keep one exit, the forced arm by name — but the
automatic arm 0287 ruled ("the person's already-bracketed completion
consumed automatically, never a second bracket demanded") does not fire,
and the held letter names "the unit's completion" as the release of a
completion already made, beside a takeover no current phase can route. And
because nothing books, every wire act over such an entry pays one plan
read — the `reconcile` operation reads the plan once with the entry against
zero without; `busy()`, the worker's idle poll, pays it on every poll
(0340's residual).

**Why the reading was wrong — the evidence.** The task arm of
`unitCompleted` (src/executor-coordinator.ts) read `readExecutorParkPlan(dir)`
— `readPhases(dir)`, `currentPhase(round)`, `loadPlan(dir, phase)`: the
current phase alone (src/executor-steps.ts). The predicate was built by 0287
over the current phase's index and widened by 0292 (the per-pass memo) and
0338 (the plain landing) without its address moving; each ruling wrote "the
unit reads done in the record", never "the current phase's plan lists the
unit" — the letter was wider than the code. The distill arm read
`readPhases(dir)` — the current round's index — for the bare `P<nn>` half of
its qualified id, which resolves only in the round that issued it.

## Category scope

The requirement family: **the record's completion read by the ledger's
sweeps** — `unitCompleted`, the one predicate the dead-letter sweep (0287,
0292) and the continuation re-derivation (0289, 0338) consult; the family
0287 founded as the person-closed unit's chain end. Its home-set,
enumerated at ruling time:

| Home | Disposition |
| --- | --- |
| `src/executor-coordinator.ts` — `unitCompleted` | **Changed.** Both arms read where the unit lives: the task arm the unit's own phase's plan, the distill arm its own round's index; `owningPhase` beside it; the comment block. |
| `src/phases.ts` — `parseQualifiedPhase` | **Added.** The qualified phase id's parse — the formatter's inverse, judged by the two grammars that format it — in the id grammar's home. |
| `src/executor-coordinator.ts` — `reconcileDeadLetters` (its two classes, both arms, the per-pass memo, its lines), `reconcileContinuations` (the probe, the class, the booking, its line) | Untouched, consistent: the classes, the arms and the lines stand; only the predicate's reading moves. |
| `terminal()`, `reserved()`, `serialReservation()`, `scopedDecision`'s reservation, `unitDecision`'s two predicates, `preview`'s wait, `verification`'s producer walk | Untouched, consistent: each keys on the facet or receipt the sweep books. |
| `src/executor-steps.ts` — `readExecutorParkPlan` | Untouched, consistent: the current phase's plan stays the routing's own read (the menu, the candidates, `select`); the sweep alone reads the unit's own phase. |
| `src/transfer.ts` — the boundary advance | Untouched, consistent: it reads documents and never the ledger, by ruling (P5 — the coordinator is the ledger's one writer); this ruling moves the sweep to the record, never the advance to the ledger. |
| `src/tasks.ts` — `loadPlan`, `takenTaskIds`, `newTaskProblems`, `renderTaskTodo` | Untouched, consistent: the plan reader; the id uniqueness and the `Phase:` back-reference the lookup rests on are theirs. |
| `test/executor-continuation.test.ts` (with its lane manifest comment) | **Changed.** Eleven tests: the serial tier (same round, cross-round), the doc tier (overlap, the formulation floor, a later entry with the read-count pin), the dead-letter arm's two classes, the distill arm, three floors and the decline. |
| `test/phases.test.ts` | **Changed.** One test: the parse as the formatter's inverse. |
| `test/executor-dead-letter.test.ts`, `test/executor-distill.test.ts`, `test/executor-steps.test.ts`, `test/executor-idle.test.ts` | Untouched, consistent: green across the change — no class, letter or floor moved. |
| `docs/protocol.md` | **Changed** (prose, no fenced block moved): the report bullet's completion sentence, the operations paragraph's sweep sentence. |
| `prompts/executor.md` | Untouched, consistent: the manual teaches waits by `actor`, never the sweep's reading. |
| `../auto-server/src/ops.ts` — `runReconcile`'s header comment; `../auto-server/README.md` | Untouched, consistent: both say "whose units the durable record already reads done" — phase-neutral, true before and after. |
| `AGENTS.md` (one navigation pointer), `plans/INDEX.md` | **Changed.** |
| The advance booking the close (the transfer reading the ledger) | **Declined** — under Decisions. |
| The waits over a unit left open behind the boundary | **Deliberately deferred** — off-protocol (the transfer refuses pending work); the sweep's decline is pinned as the floor, the letters the conservative standing state. Trigger: a record of the shape. |

Tier touched is operating.

Premises this ruling changes: 0287, 0289, 0292 and 0338 — restated under
Decisions.

## The ruling

**The record is read where the unit lives.** `unitCompleted`'s task arm
reads the unit's **own** phase's plan — the phase the unit's state document
names, resolved against that round's phase index — and answers from it what
it always answered: whether the unit's row carries `done.md`. The distill arm
reads the phases index of the round its own qualified id names. Never the
current boundary: the boundary says where work happens next; the unit's
phase says where the unit was closed.

**The unit's phase is durable evidence, not a lookup by position.** Three
facts, each a standing ruling's own. (1) Every planned task's todo must
carry `Phase: <its phase>` — the back-reference is plans/0047's own (U5),
and the planning collect refuses a todo without it (`newTaskProblems`) —
and every driver-constructed unit does
(`renderTaskTodo`: the formulation floor, plans/0095; the close-audit unit,
plans/0244; task-add); the todo→done rename keeps the field, so the
completion's own document names the phase. (2) A task id belongs to exactly
one phase's index in a corpus — the collect refuses a planned id another
phase's index lists or whose `done.md` stands (`takenTaskIds`), and the
numbering floor counts every index and task directory (plans/0150) — so the
lookup meets the unit's own row or none; a `Phase:` naming any other phase
finds no row and declines. (3) No execute or audit grant names a phase
(the per-unit context of plans/0276 rides the formulate, synthesize,
verify and fix grants alone), so the unit document is the one home of the
back-reference — nothing is added beside it.

**The same reads, the same order, the same strictness, where the boundary
stands.** A unit whose document names the current phase — or names none
(every hand-written document; the standing fixtures) — reads exactly as
before: `readPhases`, then `loadPlan` over the current phase, un-caught. The
one new read on that path is the unit's own state document, 0.10 ms on the
suite's fixture. A phase the boundary has left is history: its index or its
plan unreadable declines the reading (the distill arm's standing posture) —
never a false done, and never a wire act or the person's forced arm failed
on a malformed historical index.

**The first wire act books; later acts read nothing.** Reading the unit's
own phase, 0338's arm reaches the cross-phase plain landing and books the
facet; 0287's and 0292's arms reach the earlier phase's dead lease and
booked `without-landing` receipt and book the reconciled receipt; the
distill arm books the closed round's dead lease. The booked entry is
neither sweep's class, so the measured cost — one plan read per wire act,
forever — becomes one read per stale entry, once. The `done.md` probe stays
the no-cost decline: a healthy lane's sweep reads no plan for an open unit
(P10).

**Nothing else moves.** The classes, the arms, the bookings, the lines and
every receipt-keyed reading are 0287's, 0289's, 0292's and 0338's; no
vocabulary act — the facet and the receipt are the standing ones; the
transfer keeps reading documents and never the ledger.

**Declined here.**

- *The boundary advance booking the close* — the transfer reading the ledger
  at the boundary: a second writer for the ledger (P5 — the coordinator is
  its one writer under the run lock), a wire-shaped act inside a
  document-reading operation, and the ledger no less stale for every other
  reader until the next wire act.
- *Searching every phase's index for the unit* (the `taskNumberFloor`
  scan): it reads every index of every round on each sweep and would find a
  unit the record does not place; the back-reference is the designed answer
  and costs one file.
- *Booking the grant's phase onto the entry* at claim time: new persisted
  state for a fact the durable record already carries (P6), and silent for
  every entry booked before it.
- *A wait letter for a unit left open behind the boundary*: unmeasured as a
  field shape — the transfer refuses pending work; the floor pins the
  decline.

## Decisions

- **0287 is amended in the address of its reading.** "a dead-unbooked entry
  whose unit reads done in the record (task-shaped: the phase's index
  row…)" — "the phase's" was the current phase's. The record is read in the
  unit's own phase; the sweep's class, its two arms, its lines and its
  person-participation enumeration stand — and its first strand
  ("dead-unbooked, unit closed in the record — the automatic sweep; the
  person's completion is consumed as written, no second act") now holds
  across the boundary too, where it measured false.
- **0289 is amended in the same address** — arm one's `unitCompleted`
  reading is the own-phase reading; the flag's correction, the shield, the
  chain bound and the operation's teaching answer are untouched.
- **0292 is amended in the same address** — the memoized `unitCompleted`
  read; its class, its arms and its re-booking stand.
- **0338 is amended in its predicate's address, and its residual is
  discharged.** "`unitCompleted` — the current phase's plan, the same
  predicate both sibling arms consult — alone decides": the predicate still
  alone decides, over the unit's own phase's plan. Its residual was named
  as the landed class's alone; the measurement found the same address
  behind the dead-letter arm's two classes and the distill arm, and all are
  enacted here. Its other residuals stand as 0339 and 0340 left them.
- **The cost residual 0340 recorded** — "the idle poll still rides the
  serialize head … the cross-phase flavor's plan read per poll now costs it
  once per window" — is discharged with its subject: the entry books at the
  first act and the poll reads nothing after.

Derives P2 (every wedge ends at a person-reachable act again — the person's
completion consumed as written across the boundary, never a second bracket;
for the dead classes the automatic arm 0287 ruled fires again), P3 (a unit
a person closed is done — where the record closed it, not where the
boundary stands), P5 (one predicate, `unitCompleted`, both sweeps consult;
one home for the back-reference, the unit document; one home for the id's
parse; no second ledger writer), P6 (the ledger reconciled downward to the
record from disk at every wire act; nothing persisted beside the standing
facet and receipt; the cost one read per stale entry instead of one per
act), P10 (the floors: a same-phase unit reads by the same calls in the
same order with the same strictness, and a document naming no phase reads
the current plan as before — the standing suites green untouched; an open
unit's sweep reads no plan), P12 (evidence-gated: the unit must be listed
and done in its own phase's plan; an unreadable historical index or a
document naming a phase the index does not hold declines, never a false
done), P13 (no vocabulary act — the facet, the receipt, the reasons and the
actors unchanged, the lines byte-identical), P19 (every row of the table
reproduced on the committed tree before the change, the tests red there
and green after; the cost measured before and after), P21 (built for the
measured shapes; the unmeasured neighbor recorded with its trigger, built
none). Amends 0287's, 0289's, 0292's and 0338's address of the record's
reading as restated above.

## Residuals

- **A unit left open behind the boundary.** The transfer refuses pending
  work, so the shape is off-protocol — a hand-advance over open work.
  Measured as the floor (the sweep declines, the ledger's bytes stand,
  nothing grants); the waits over it are the conservative standing ones.
  Trigger: a record of the shape.
- **An unreadable historical index declines silently**, as the distill arm's
  always has; the strict routing readers surface a malformed index where
  it lives. Trigger: a record of a sweep declining over an index no other
  reader names.
- **A corpus restarted with its ledger kept** (the documents deleted, the
  numbering re-issued from T-001 — plans/0150, 0140): a stale entry's unit
  id may meet a new unit's document. The ledger of a restarted corpus is
  stale in every respect; unmeasured. Trigger: a record.
- **0287's blocked-booked flavor** remains open, as every ruling since
  records it.

## Site-side

The igb lane rests as 0340 left it. By plans/0338's record its ledger holds
T-068 exec 1 of 0338's same-phase class — booked by the first daemon build
carrying 0338; no entry of the cross-phase class is recorded, and this
change read no estate directory (tool-side only). No estate-side act is
owed. Where such an entry stands, the first wire act after the daemon runs
this change books it (the coordinator's log line `ℹ re-derived …` or `ℹ
reconciled the dead lease …`) and the lane answers as though the entry had
been booked before the boundary moved.

## Measurement

Red on the unfixed coordinator, green after: of the eleven new tests in the
continuation suite the eight defect tests fail there and the three floors
pass on both, as floors must; the parse's unit test is new to the phases
suite. Before the change, on the same tree: the core suite 1,845 tests
across 109 files. After: the core suite passed 1,857 tests (1,845 + 11 + 1)
across 109 files in three consecutive runs over the final bytes (102–103 s
each); `tsgo --noEmit` clean in the three packages; the documentation
ratchets green (the protocol-doc ratchets in both packages, the
manual-prompts ratchet, the lane manifest); the daemon suite 131 and the
CLI 141 (one standing skip), both packages untouched by the change. The
read's cost on the suite's fixture (ten 24 KB unit documents, means of 20):
the plan read 2.7 ms as before, the same read over the same phase through
the ruling's path 2.3 ms, the unit's own document 0.10 ms, `readPhases`
0.17 ms — against 0338's igb figure of ~25 ms per plan read, now paid once
per stale entry instead of once per wire act. The read-count pin: a menu
read over the booked ledger counts the plan reads of the same read over the
ledger without the entry, both plan readers spied — the pre-fix difference
was one per act.
