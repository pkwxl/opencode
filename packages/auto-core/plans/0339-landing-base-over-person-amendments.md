# 0339 — The never-staged execute share lands over the person's commits: the HEAD-move deadlock's person-reachable exit (field record 0337, remedy family 2), enacted

Status: **enacted, 2026-12-03.** The estate's eleventh field record,
plans/0337 (`0337-person-close-pipeline-wedge.md`), measured three defects
of one lineage on the igb lane's R-02.P01; its remedy family 1 was enacted
by plans/0338, which deferred families 2 and 3 deliberately ("each is a
settlement or worker-lifecycle ruling of its own"). This change enacts
family 2 — the person commit inside a booked share deadlocking the lane at
the settlement's HEAD guard. Family 3 (the never-idle worker) stands owed.
The deferral's own re-audit trigger — the next sitting that measures the
flavor — fired the same week: igb T-069 exec 1's report was refused by the
fence inside its booked window (2026-12-03), the share settled over the
clean tree by the stash-first order and the record restored after it
(`4c80f8e`), so the deadlock did not recur — but the exit for the deadlocked
state was still missing, and nothing taught the order at the refusal. Every
wire answer below was reproduced on the committed tree before any change
(P19).

## The finding, reproduced

The shape: a share's report **booked `ended` without a receipt** — its first
replay refused by the landing fence — and the person's lawful commit then
landing inside the booked window, moving the share's checkout off the
grant-time base. The booking holds no `parent` and no `intent` (the refusal
preceded the staging), the lease is dead (the booking ended it), and the
settlement's guard compares HEAD against the grant-time base forever. igb
T-068's chain is the instance: the fence refused the six undeclared record
seats (`actor:executor`, lawful), the person amended the plan's `Touches`
key and committed it inside the window, and the third refusal answered
`actor:person`.

| State (measured on the pre-fix tree) | The original pair's retry, and every claim — targeted verify, targeted execute, untargeted, another unit's | `ready` / `next` | `reconcile`, both arms | The ledger |
|---|---|---|---|---|
| worktree lane (T-068's chain replayed: the fence's refusal over an undeclared seat, the person's `Touches` amendment committed in the lane) | `blocked/isolation actor:person "HEAD moved outside the booked share. Inspect the commit and executor progress before resuming. The cause is outside this lease's permitted writes — a person must inspect the state; retrying cannot fix it."` | `claimable: []`, the held row `wait/in-flight "A previous share requires settlement."`; `next` the same wait | "nothing to reconcile: no dead lease stands (every entry is booked, live, or already reconciled)", untargeted and named alike | `{outcome: "ended"}` — no parent, no intent, no receipt; the bytes unchanged across every act |
| serial floor (the person's plan commit between the grant and the report) | the same answer, byte-identical | the same | the same | the same |
| doc tier (scoped same-tree; the control, measured beside) | the report **lands** over the in-window amendment — the walk's line its one record | | | |

The record does not name T-068's tier; both exact-base tiers reproduce its
chain, the answers byte-identical. Beside it, on both deadlocked tiers:
`brief` re-served the booked pair to the original holder (0301) — so the
retry existed and only the guard refused it — and `busy()` read true (the
never-idle worker's source, family 3's). No
answer carried a move any role could make: the refusal's letter said
"inspect", the wait named `actor: "workflow"` for a state no retry changes,
both reconciliation arms skipped the entry (the pending report is the
settlement's own — neither sweep's class), and no sweep reached it. The
field's only measured release was the estate-side history move 0337
recorded as a precedent, never a habit: the lane branch reset to the booked
base, the record seats stashed out, the original pair retried, the person's
commits re-landed after the settlement.

**The asymmetry, measured.** The doc tier already landed over an in-window
person commit (the row above): its settlement's base is HEAD, and its check
is the isolation walk — which passes the person's amendments since 0274.
The deadlock is specific to the two exact-base tiers, the worktree lane and
the serial floor, whose settlement commits onto the grant-time base. The
class 0274 admitted between shares was refused inside a window there for a
structural reason — the guard's equality — never a ruled one; 0274's own
decline rested on two premises the re-measure settles below.

## Category scope

The requirement family: **the person's direct commits inside a share's
report window** — the isolation walk's person-amendment class (0274) read at
the settlement's landing base. Its home-set, enumerated at ruling time:

| Home | Disposition |
| --- | --- |
| `src/executor-coordinator.ts` — `settleShare`'s HEAD guard (`landingBase`, the refusal's letter) | **Changed.** The class, the re-derived base, the cause clauses and the order. |
| `src/executor-coordinator.ts` — `settledChain` | **Changed** in its return alone: full shas where it returned short ones (the landing-base class reads their paths). The walk's classes, its log line and its callers are untouched. |
| `src/executor-coordinator.ts` — the `reconcile` operation | **Changed.** A named unit whose booked report awaits settlement answers with the channel that resumes it. |
| `src/executor-coordinator.ts` — the staged-booking witness (the booked `intent`), `closeVerified`, `settleSynthesis`, the landing path's `knownHead(worktree.start, landing.parent)`, `nestedWitnesses` | Untouched, consistent: the booked identity proofs stay exact (0254, 0249, 0258). |
| `src/executor-coordinator.ts` — `reconcileDeadLetters`, `reconcileContinuations` | Untouched, consistent: a pending report is the settlement's, never a sweep's (0287, 0292, 0289, 0338); the forced arm is not widened (declined below). |
| `src/executor-coordinator.ts` — `permitted` | Untouched, consistent: the fence's one path predicate, read by the new class — no second table. |
| `src/executor-coordinator.ts` — `busy()` | Untouched: family 3's home. The coupling is recorded under Residuals and Site-side. |
| `test/executor-head-move.test.ts` (with its lane manifest row) | **Added.** Eight tests: the lane tier's two flavors, the serial tier, the declared serial unit, the boundary's three shapes, the staged booking, the kind bound, the floor. |
| `test/executor-steps.test.ts` | **Changed.** 0272's pin re-keyed to the walk's divergence, its letter the new one. |
| `test/executor-worktree.test.ts`, `test/executor-continuation.test.ts`, `test/executor-dead-letter.test.ts` | Untouched, consistent: green across the change — the between-shares class, the sweeps and their floors moved not at all. |
| `docs/protocol.md` | **Changed** (prose, no fenced block moved): the report bullet's window rule and the operations paragraph's pending-report channel. |
| `prompts/executor.md` | Untouched, consistent: the worker's reading is unchanged (declined below); the ratchet's coupling arm holds the walk's shape, the classifier call and the log line as before. |
| `../auto-server/src/ops.ts` — `runReconcile`'s header comment | **Changed** (comment alone). Its usage letter is untouched: it names the request's field and the forced arm's classes, and the pending report is no request class. |
| `../auto-server/test/ops.test.ts` | **Changed.** One test: the operation's named-unit channel over a planted pending report — the surface the field measured through — the untargeted letter unchanged, nothing booked, no settlement run. |
| `../auto-server/README.md` — the operations row | **Changed:** names the pending-report channel beside the arms. |
| `AGENTS.md` (one navigation line), `plans/INDEX.md` | **Changed:** a line; the row, with the amended rows' notes (0272, 0274, 0287, 0337, 0338). |
| The other kinds' windows (fix, formulate, audit, distill), the verify window, the staged booking's and the crashed landing's shapes, the doc tier's looser bound, the manual | **Deliberately deferred** — each with its reason and trigger under Residuals; their home stays this ruling's guard. |

Tier touched is operating.

Premises this ruling changes: 0274, 0272 and 0287 — restated under Decisions;
0337's and 0338's deferral of family 2 discharged there.

## The ruling

**The exit is the settlement's own.** `settleShare`'s HEAD guard, reaching a
booking that never staged, asks the isolation walk (`settledChain`, the
person-amendment class's one home) whether the commits since the booked base
are the person's alone; when they are, and every path they changed lies
outside the grant's write surface (`permitted`, the fence's one predicate),
the base re-derives to HEAD and the settlement proceeds exactly as over an
unmoved HEAD. The next act that runs the settlement — the original pair's
retry, or any claim — commits the share onto the person's commits. Nothing
is reset. Nothing is persisted at the recognition: `parent` is booked where
it always was, at the staging, and now records the share's true parent; the
entry's own `base` stays the claim-time one, so the verify share's charter
range starts where it did and the person's commits sit inside the judged
range. In the lane tier the person's commit rides the lane's landing merge;
in the serial tier it stands on the branch under the share commit.

**The class is the measured one, bounded four ways.**

1. *The never-staged booking.* A staged booking holds tree and parent booked
   ahead of the hooked commit — a person commit above it moves a booked
   identity (0274's premise, standing for that half) and stays refused.
2. *The execute kind alone.* Its landing is judged afterward by the
   token-distinct verify over the range from the claim-time base, the
   person's commits inside it (P3). The kind whose share is the judgment
   (verify) and the kind that is terminal (distill) keep the refusal; so do
   fix, formulate and audit for want of a measurement — fix and formulate
   read `base` through their own collects (the gap list at the base, the
   formulation's fixed prefix) — and no record has measured any of them.
3. *The walk's class alone.* A merge, a commit carrying the driver's stage
   grammar that the ledger did not book, and a history that does not reach
   the base stay divergence, byte-identical to 0274's refusals.
4. *Disjoint surfaces.* The share's commit holds paths inside the fence and
   the person's commits paths outside it, so the two cannot touch one path
   by construction; the fence then judges the holder's own dirt as it always
   did. On the undeclared serial floor the surface is the freeform world — a
   person commit there is not provably disjoint and stays refused; under a
   declaration, or in a lane, everything outside the declaration (the unit's
   plan document among it — the field's own act) is.

**The refusal names the order.** Every refusal of the guard now carries the
booked base, its cause (the staged tree, the kind, the walk's divergence, an
unreadable history, or the write surface touched — paths named), and the
order the field's recovery measured: set the commits aside without losing
them (a branch or stash of your own), return the branch to the base with the
share's own uncommitted edits left in place, retry the original report, and
bring the set-aside commits back after the share settles — person commits
belong between shares, never inside a report window. The suite pins the
order releasing each refused shape: the retry lands on the base, the kept
commit still on its ref. The wrapper's person-necessary suffix is unchanged.

**The operation names the channel.** `reconcile` naming a unit whose booked
report awaits settlement answers with the channel that resumes it — the
original pair's retry (its token's `brief` re-serves the pair) or any claim
— in place of the nothing the field measured twice (0289's standing-
continuation teaching the precedent: a class the op cannot book is answered
with its channel, never a flat nothing). The op runs no settlement itself:
beside a pending report the never-idle worker holds the coordinator's lock
and the op is refused 409 until the run is stopped (0300's family 3) — the
executor route is the stronger channel, and it is where the field's re-polls
already were. The untargeted letter stands as 0338 left it.

**Declined here.**

- *The forced arm widened to the pending-report class* — booking the
  `reconciled` receipt (`by: "person-reconcile"`) over the booked entry, the
  tool 0287 built for "the states the record cannot evidence". What each
  costs, from the code: the arm persists one receipt and ends the ledger's
  claim (`terminal()` closes it, the reservation releases), but it touches
  no path — the holder's uncommitted edits stay in the tree as dirt the next
  claimant meets at the fence, and the unit re-grants with its attempt
  budget down one: the share is spent, never landed (P20). The re-derivation
  persists nothing, spends nothing, and lands the share over the person's
  commits. Abandonment is the person's call for work the record cannot
  vouch for; here the record can — the commits are in history and the
  booking holds nothing to protect.
- *The operation running the pending settlement* — the weaker channel behind
  the worker's lock (above), and a second caller class for `settle()`'s one
  wire boundary; declined.
- *The letter alone* (family 2's first candidate) — it would keep the
  field's surgery as the only release of the measured class. It is enacted,
  as the teaching of everything that stays refused.
- *The manual* (family 2's third candidate) — the worker's reading does not
  move: a person commit inside its execute window now lands under its
  share, and a refused one ends its session by the standing person-actor
  rule with the letter rendered. The person's order lives where the person
  reads the wire's law — the protocol document and the refusal; 0274's
  decline of a person-side prompt stands.
- *Re-reading the plan's amended declaration for the pending grant* — the
  field's `Touches` amendment did not widen the booked share's fence (the
  grant's declaration is the claim-time one), and this ruling leaves that
  so: re-deriving the scope mid-lease moves the fence under the holder
  (P12), and no record measured a demand for it. The fence's replayable
  refusal is the holder's remedy — the stash-first order the field used —
  and the amended declaration governs the next grant.

## Decisions

- **0274 is amended, twice over, and otherwise stands.** (i) Its premise
  "the ladder already reaches the person, whose remedy there is to reset —
  the closed loop 0272 pins": the ladder named no move — the pre-fix letter
  is quoted verbatim in the table above — and the field had none short of
  surgery. (ii)
  Its premise that a person commit inside the report window "cannot be
  re-based past without rewriting the booking's commit identity mid-verdict"
  is true of the staged booking alone; the never-staged booking holds no
  commit identity. Its class, its classifier, its log line, its prompt arm
  and its between-shares behavior are untouched; the walk's line is
  byte-identical.
- **0272 is amended in its letter and re-keyed in its pin.** The HEAD-moved
  refusal's remedy — "Inspect the commit and executor progress before
  resuming" — named no move; the cause clauses and the order replace it.
  The classification stands (`outsidePerimeter`, the wrapper's suffix). The
  pin's "foreign commit" was, by the walk's own grammar, the person's
  amendment; under this ruling that shape lands, and the pin now carries
  the walk's divergence (a forged trailer) with the new letter.
- **0287's blocked-booked residual is discharged for the HEAD-move flavor,
  by neither of the channels it named.** The op's arm is not widened to
  booked-blocked entries and the blocked receipt does not unreserve: the
  landing itself releases the measured class. The residual's other flavors
  stand. Its enumeration's third strandable state — "booked, receiptless:
  the claim route's settlement resumption" — gains the re-derived base, and
  the op's named-unit letter over a pending report names the channel.
- **0337's family 2 is enacted; 0338's deferral of it is discharged.** The
  record's family 3 stands owed, its coupling recorded below.
- **The doc tier's looser bound is neither harmonized nor touched.** There
  the walk alone judges and any path may be amended inside the window (the
  measured control row); the exact-base tiers' new class is narrower by the
  disjoint-surface bound. Narrowing the standing path would change behavior
  no record measured; widening the new class is the P12 refusal. The
  asymmetry is recorded, with its trigger.

Derives P2 (the deadlocked state ends at moves the wire names — the person's
own already-made commit consumed as the landing base, never a second
bracket demanded; the retry any token can make; the refusal and the
operation each naming an executable move), P3 (the class is the execute
kind because its landing is judged afterward by the token-distinct verify
over the range from the claim-time base, the person's commits inside it —
the kind whose share is the judgment keeps the refusal), P4 (the commit
right untouched: the share commit is the coordinator's, stamped and hooked,
sitting on the person's own commit exactly as between shares; the person's
commits the standing exception git grants them), P5 (one classifier, the
walk's `settledChain`; one path predicate, the fence's `permitted`; no
second table, no new reading — every downstream proof reads the booked
`parent` it always read), P6 (the base derived from history at the
settlement; nothing persisted at the recognition; idempotent — a retry
re-derives the same landing or the same refusal), P7 (grammars alone: the
trailer grammar and the path tables; content never judged), P8 (the
refusal's letter names the cause and the order; the walk's line and the
surface refusal's line the records; the operation's line the channel; the
refused replays byte-identical), P10 (the floor: an unmoved HEAD enters
nothing — the healthy lane's answers and ledger bytes are unchanged, the
standing suite green untouched beside the one re-keyed pin, and the doc
tier's standing landing is pinned unchanged), P12 (bounded four ways; an
unreadable history or diff refuses; everything unmeasured keeps the
refusal), P13 (no vocabulary act — the receipt kinds, the reasons, the
actors and the wrapper's suffix unchanged; the letter is rendering, its
one exact pin re-keyed in the same change), P19 (every row of the table
reproduced on the committed tree, the tests red there and green after; the
doc tier's asymmetry and the re-derivation's cost measured), P20 (nothing
reset, nothing destroyed — the person's commits and the holder's share both
kept, and the refusal's order keeps both too), P21 (the class is the
measured shape; every neighboring shape is recorded with its trigger,
built none). Amends 0274's, 0272's and 0287's premises as restated above.

## Residuals

- **The other kinds' windows.** Fix, formulate and audit land a share the
  verify judges afterward, structurally like execute; verify carries the
  judgment itself; distill is terminal. All keep the refusal with the
  order. Trigger: a field record measuring a flavor.
- **The crashed landing above amendments.** A share commit that landed but
  never booked its receipt, with a person commit above it, is refused by
  the walk (the landed share carries the driver's trailer, unbooked) — and
  the order's remedy is incomplete there: after the reset the retry answers
  "The booked share's changes are missing." Unmeasured; the 0248 crash
  windows and a person commit inside one. Trigger: a record.
- **The doc tier's looser bound** (the control row): an in-window amendment
  to any path lands there. Trigger: a record of the tier's intermix, or the
  next audit of the walk.
- **The untargeted `reconcile` letter over a pending report** is true as
  written and names nothing; the named arm carries the channel. Trigger: a
  record of the person running the untargeted operation alone.
- **The surface refusal's line repeats per refused act**, as the walk's own
  line does (0274's recorded residual — the honest cost of derivation, P6).
- **0274's accepted trade reaches one more surface.** A session breaking the
  commit prohibition mints a commit in the person's grammar; a never-staged
  execute share now lands over such a commit too. The walk's line names
  every commit it passed (the audit trail), the prohibition and the
  close-out audit standing where they live.
- **The coupling with family 3.** `busy()` keeps the coordinator worker
  alive while a report pends, so the reconcile operation is refused 409 in
  exactly this state until that family lands; this ruling's exit rides the
  executor route and changes nothing there. When family 3 lands, the
  operation's teaching line becomes reachable without the stop — its letter
  already stands.

## Site-side

The igb lane rests with no entry of the deadlocked class: T-069's share
settled over the clean tree on 2026-12-03 by the stash-first order and the
person restored the record after it (`4c80f8e`) — the between-shares order
this chain measured standing. No estate-side act is owed. On the first
daemon build carrying this change, a person commit inside an execute
share's window lands the share at the next claim or the original pair's
retry (the line `ℹ the isolation walk passed N person amendment(s) since
<base> …` in the coordinator's log its record); the refusal's order is what
every other shape reads. The Touches omission on T-069..T-074 was swept the
same day, between shares with the daemon stopped (igb `204c5f9` — the plan's
own fix channel, as 0338 prescribed).

## Measurement

Red on the unfixed coordinator, green after: of the eight new tests the
seven defect tests fail there and the floor test passes on both, as a floor
must. The core suite passed 1,840 tests (1,832 + 8 new) across 108 files
in three consecutive runs (the new suite five more alone), the daemon 130
(129 + 1 new) and the CLI 141 (one standing skip);
`tsgo --noEmit` clean in all three packages; the documentation ratchets
green (the protocol-doc ratchets in both packages, the manual-prompts
ratchet, the lane manifest).
The standing pin re-keyed: `executor-steps.test.ts`'s 0272 test, its foreign
commit now carrying the forged trailer. The re-derivation's cost on the
suite's fixture (medians of five): a healthy report 39 ms, over one person
amendment 54 ms, over three 65 ms — one `rev-list`, and per amendment one
`show` and one `diff-tree`; an unmoved HEAD enters none of it.
