# 0338 — The person's completion ends any landed share's chain: the plain-landing flavor of the person-close wedge (field record 0337, remedy family 1), enacted

Status: **enacted, 2026-12-02.** The estate's eleventh field record,
plans/0337 (`0337-person-close-pipeline-wedge.md`), measured three defects
of one lineage fencing the igb lane at T-069 across sittings 22–24
(2026-11-29 through 2026-12-02). This change enacts its first remedy
family — the root. Families 2 and 3 are deliberately deferred (Residuals).
Every wire answer below was reproduced on the committed tree before any
change (P19).

## The finding, reproduced

The shape: a **plain** landed share — no continuation flag, no close
commit, no park — whose unit the person then completed by hand (0274's
marks: the index row ticked, `todo.md` renamed `done.md`, committed). The
share's work is real and in history; only the ledger never learned the unit
closed. igb's T-068 exec 1 is the instance — `4653a34` landed, the
person-class `d02b6bb` closing the unit, the ledger's receipt
`{kind: landed, commit: 4653a34}` with no facet and no close commit —
beside T-067, whose coordinator-made close booked `closeCommit f034284`
and whose chain therefore ended.

| State (measured on the pre-fix tree, the field's fixture shapes) | The next unit's targeted claim | The closed unit's verify claim | `reconcile`, both arms |
|---|---|---|---|
| serial tier, unit open (the control) | — | granted (`kinds: ["verify"]` on the menu) | — |
| serial tier, person-closed (igb's shape) | `wait/in-flight "The previous share requires settlement or verification."` | `wait/not-ready "… is not ready (its status in this phase's index: done)."` | "nothing to reconcile: no dead lease stands (every entry is booked, live, or already reconciled)" |
| doc tier, overlapping sibling, person-closed | `wait/in-flight "T-064 reserves an overlapping scope until settlement."` | as above | as above |
| doc tier, non-overlapping sibling | grants | as above | as above |

No answer carries a move any role can make: the wait names
`actor: "workflow"` (keep retrying) for a state no retry changes, the
verify the wait demands does not exist (the unit reads done), and both
reconciliation arms skip the entry — the dead-letter sweep covers the
unbooked dead lease and the booked `without-landing` receipt (0287, 0292;
"a landed share is history"), the continuation re-derivation the flagged
receipt alone (0289). The serial tier is where the lane fences whole: a
code unit declares no `Touches`, its share carries no scope, and the
landed share holds the serial reservation every claim reads behind. In the
doc tier the same completion fenced the overlapping sibling alone.

## Category scope

The requirement family: **the person-closed unit's chain end** — the
executor ledger's reconciliation of a booked share to the durable record
(P3's parenthetical: a unit a person closed is done), the family 0287
founded and 0289/0292 widened. Its home-set, enumerated at ruling time:

| Home | Disposition |
| --- | --- |
| `src/executor-coordinator.ts` — `reconcileContinuations` | **Changed.** Arm one's completion reaches the plain landed share: the class, the no-cost decline, the re-booking and its line. |
| `src/executor-coordinator.ts` — the facet's comment, `preview`'s closed-unit note, the reconcile operation's comment | **Changed** (comments alone): each stated the completion's reach as the flag's. |
| `src/executor-coordinator.ts` — `unitCompleted`, `reserved()`, `terminal()`, `unitDecision`'s two predicates, `preview`'s wait, `reconcileDeadLetters` | Untouched, consistent: the readings already key on the facet 0289 added; the wait now stands only over a share whose unit stands open; the dead-letter sweep's two classes are not widened. |
| `test/executor-continuation.test.ts` | **Changed.** Four tests: the serial-tier field shape, the doc-tier sibling fence, the floor, the operation. |
| `test/executor-dead-letter.test.ts` | Untouched, consistent: no dead-letter class moved. |
| `docs/protocol.md` | **Changed** (prose, no fenced block moved): the report route's completion sentence and the gates section's sweep sentence. |
| `prompts/executor.md` | Untouched, consistent: the manual teaches waits by `actor`, never the sweep's classes. |
| `../auto-server/src/ops.ts` — `runReconcile`'s header comment | **Changed** (comment alone). Its usage letter is untouched: it names the request's field and the forced arm's classes, and the completion re-derivation rides every wire act's head, never the request (0289's own precedent). |
| `../auto-server/README.md` — the operations row | **Changed:** names the completion arm beside the continuation arm. |
| `AGENTS.md` (the navigation line), `plans/INDEX.md` | **Changed:** a pointer, a row. |
| The record's family 2 (the HEAD-move deadlock's person-reachable exit) and family 3 (the never-idle worker) | **Deliberately deferred.** Neither is this flavor's cause, and each is a settlement or worker-lifecycle ruling of its own — the record's own classification. Their home stays the record; their re-audit trigger is the next sitting that measures them. |

Tier touched is operating.

Premises this ruling changes: 0287 and 0289 — restated under Decisions.

## The ruling

**The completion is evidence about the unit, never about the flag.**
`reconcileContinuations` arm one re-books with `closed: "person"` every
landed, ended receipt that is its unit's latest landing, carries no
continuation flag, no close commit, no park and no facet already, is not a
distill or synthesize share (terminal by their own receipt), and whose unit
`unitCompleted` reads done. The facet is 0289's own — the additive
`closed: "person"`, no new vocabulary (P13) — and asserts exactly what it
asserted for the flagged share: the landing stands in history, the ledger's
claim ended, no verify share follows.

**The decline costs nothing.** The unit's `done.md` is the completion's
own file — the plan's `done` reads it (`scanUnitStates`; files win over
ticks) — so its absence ends the inquiry before any plan read: one file
probe for a share awaiting its follow-up, and a healthy lane's sweep stays
byte-identical in what it writes and prints (P10). The probe is a
necessary condition of the predicate, never a second reading of it:
`unitCompleted` — the current phase's plan, the same predicate both sibling
arms consult — alone decides (P5, P12). Measured on the igb lane: one plan
read costs ~25 ms (ten large unit documents), the probe microseconds.

**The gate stays; its standing narrows.** `preview`'s
settlement-or-verification wait is unchanged: it stands over a landed share
whose unit stands open, where the verify share it awaits exists. A share
whose unit the record closed never reaches it — the head sweep books the
close first, on every wire act (a claim, a menu read, a heartbeat, the
reconcile operation), so no derivation sees the wedge (P6).

**The operation's answer carries the class.** The reconcile operation
takes no new forced arm (0289's ruling stands: the person's channels here
are document acts). A named unit of this class books through the
operation's own head sweep, and the operation answers with the
re-derivation's line — the person-reachable exit the record measured
missing.

## Decisions

- 0287's residual ("a booked share holds its routing with no
  person-reachable release") closes for the plain-landed flavor. Its
  premise "a landed share is history, never the sweep's" stands for the
  dead-letter sweep — that sweep still books no landed receipt — and is
  amended for the re-derivation riding beside it: a landed share over a
  unit the record closed is the person's completion, not history alone.
- 0289's arm one keyed the person's completion on the continuation flag
  because that was the flavor measured; the key was wider than its
  evidence. The completion's marks say nothing about the flag, and the
  re-booking no longer requires one. Arm two, the shield, the chain bound
  and the operation's teaching answer are untouched.
- The gate's letter is not widened to a terminal. With the sweep booking
  the close first, the unsatisfiable wait no longer arises from a closed
  unit; naming a terminal for the states that remain (a verify the
  follow-up derivation declines for other reasons) would rule from
  speculation (P19, P21).

Derives P2 (the wedge ends at a person-reachable act again — the document
completion any wire act then honors, and the reconcile operation's answer
naming the re-derivation), P3 (a unit a person closed is done — the
parenthetical's letter applied to every landing, never the flagged one
alone), P5 (one deciding predicate, `unitCompleted`; one writer of the
facet, the sweep; the readings stay 0289's five), P6 (the ledger is
reconciled downward to the record from disk on every wire act; nothing
persisted beside the one facet), P8 (each re-booking logs its finding and
provenance; the operation's line teaches what it booked), P10 (the healthy
lane's sweep writes and prints nothing new — the floor test pins the
ledger's bytes across a menu read), P12 (evidence-gated: the completion's
file absent, or the plan not reading done, declines; live leases
untouched), P13 (no new vocabulary — the facet and the receipt shape are
0289's), P19 (every row of the table above reproduced on the committed
tree before the change, the tests red there and green after). Amends
0287's and 0289's premises as restated above.

## Residuals

- **The record's families 2 and 3** stand owed: the person commit inside a
  booked share (the HEAD guard's person-reachable exit) and the never-idle
  worker behind a refused settlement. Neither is touched here.
- **The cross-phase flavor.** `unitCompleted` reads the current phase's
  plan. A unit of an earlier phase closed by hand over a plain landing —
  the person's completion of a phase's last unit, then the boundary
  advance, which reads documents and never the ledger — reads false, and
  the same wait stands behind that entry (each such entry also costing one
  plan read per wire act, since nothing books it). Not measured; named with
  its trigger, its home this arm's predicate. The igb ledger holds one
  entry of the new class, T-068 exec 1 — the cost above is one read, once.
- **0287's blocked-booked flavor** remains open as 0289 recorded it.

## Numbering

The record first landed as `0334` on the daemon's checkout line
(`auto/R-04`, 2026-12-02 18:46, taking the number past the seated daemon's
own 0333 per the 0294→0295 precedent) while this line's `0334` (layer
identities) had stood since 2026-11-29 20:50 with 0335 and 0336 beside it
— one repository, two lines, one number twice. By the corpus's rule
(ordered by first git commit date) the record yields and takes the next
free number, 0337; this enactment, committed after it, takes 0338. The
estate's own surfaces that cite the record as 0334 (its EXECUTOR.md §4,
the lane's commit subjects) are the estate's to re-point.

## Site-side

The igb lane rests fenced at T-069 with the ledger exactly as measured. No
estate-side act is owed: once a daemon build carrying this change serves
the lane, its first wire act's head sweep re-books T-068 exec 1
`closed: "person"` — the line `ℹ re-derived T-068 exec 1 on T-068 …` in
the coordinator's log — and the next claim grants T-069. The record's
prospective defect stands beside it in the lane's own channel: T-069's
`Touches:` key omits record seats the landing fence requires, the plan's
fix channel's to amend before that share reports.

## Measurement

Red on the unfixed coordinator, green after: of the four new tests the
three defect tests fail there and the floor test passes on both, as a
floor must. The core suite passed 1,832 tests (1,828 + 4 new) in three
consecutive runs, the daemon 129 and the CLI 141 (one standing skip);
`tsgo --noEmit` clean in all three packages; the documentation ratchets
green (the protocol-doc ratchets in both packages, the manual-prompts
ratchet). One load-related timeout of an unrelated config-fix test
(`fix drops every stored subtask copy`, 5.4 s against the 5 s limit)
appeared in a first full run and in none of the three since, nor alone.
