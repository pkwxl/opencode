# 0342 — The booked tree names the share: 0287's blocked-booked residual measured (no blocked receipt is ever booked), its one flavor with no taught move enacted as the refusals' own remedy teaching

Status: **enacted, 2026-12-03.** 0287's recorded residual — "a terminally
blocked booked share with a scope holds its reservation with no
person-reachable release — no field record yet; the next record decides
whether the reconcile operation's arm widens to booked-blocked entries or the
blocked receipt itself unreserves" — measured before any change on the
committed tree (`096da29b6`) and across the estate's ledgers (read-only).
The verdict is two-sided. **As named, the residual is not strandable:** no
site books a `blocked` receipt — not since the coordinator's first commit
(`b52ed40fb`) — so the state its question addresses has no producer (0 of
662 entries in the field, read twice). **Its referent is real:** the state 0287's
enumeration split into "booked, receiptless (a crashed settlement)" and
"booked, blocked receipt" is one ledger state — a report books `ended`, the
settlement's refusal is returned on the wire and the booking stands
receiptless, holding its scope and the serial reservation — and of its
measured flavors exactly one carried no move any role could make: a booking
that **staged** whose checkout no longer carries the booked tree. That flavor
is enacted here, by neither channel the residual named: the refusals already
taught "Restore them before replaying" and named no source — the remedy
teaching 0287's enumeration assigned this very state — and the booking holds
the source (the tree the staging wrote before the hooked commit), so the
refusals now name the booked tree, the share's paths and the command. Every
wire answer below was reproduced on the committed tree before the change
(P19).

## The finding, reproduced

**The ledger state.** The `report` handler books `{ outcome: "ended", note }`
and runs `settle()`; a refusal is returned, never booked — the ledger's
receipt writers, the five `receipt:` literals and the three `finish`
closures of `src/executor-coordinator.ts`, book `landed`, `without-landing`
and `reconciled` alone. The entry is `pendingReport()`'s class: `reserved()`
keeps its scope (every receipt but a closed, parked or person-closed landing
and the reconciled receipt reserves), `serialReservation()` keeps it while it
is the last entry, `terminal()` reads it open, and neither sweep's class
admits it. 0249 D1's pre-enactment letter listed "an isolation refusal" among
the terminal without-landing dispositions; the code never carried it — the
first commit returned the refusal and kept the booking — and 0272 ruled that
shape ("the blocked evidence kept — the booking stands"). 0287's enumeration
item 4 inherited 0249 D1's letter; items 3 and 4 are one state.

**The field census** (12 ledgers, read-only; the coordinator is the ledger's
one writer — no other source reads or writes the file), taken twice while
the estate ran: 626 entries at 19:05 and 662 at 19:58 on 2026-12-03. The
later reading: 611 `landed` (322 plain, 49 with a verdict, 218 closed out,
19 continuations, 3 person-closed), 20 `reconciled` (14 `person-completion`
over ended bookings, 6 over failed ones), 4 `without-landing/zero-write`, 3
`without-landing/failed`, 13 released, 11 unbooked. **Zero blocked receipts,
both times. Zero receiptless ended bookings standing, both times.** The
receiptless state did occur in the field — the two
instances 0337 and 0339 cite, igb `T-068 exec 1` and `T-069 exec 1`, both
serial, their refusals the fence's (before any staging) — and each was
released by the person restoring the tree and the original pair's retry
landing the share (`4653a34`, `f941f4d`). No staged-refused booking is
recorded in the field.

**The flavors, measured** (every act alone over the same ledger; the bytes
never moved across any of them):

| State (measured on the pre-fix tree) | The booking, and what it holds | Every claim — the pair's retry, the overlapping and the disjoint sibling, the unit's re-claim, untargeted | `ready` / `next` | `reconcile`, unnamed / named | The person's release (measured) |
|---|---|---|---|---|---|
| never-staged, a never-set row (doc tier, serial floor and worktree lane alike) | `{outcome: "ended"}`; the scope, or the serial reservation | `blocked/isolation actor:person "Resolve out-of-scope edits before replaying: <path>. … a person must inspect the state; retrying cannot fix it."` | `claimable: []`, the held row `wait/in-flight "A previous share requires settlement."` | nothing-to-reconcile / "… awaits its settlement — retry the original report pair … or any claim; the settlement answers the landing or its own refusal" | the row restored → the retry **lands**, the verify follows; every holder edit discarded → the retry books **zero-write** → the unit re-grants (`exec 1`, attempt 2 — the takeover); the completion first → zero-write → the head sweep books **`reconciled/person-completion`** → the sibling grants; the completion alone, the row still there → still refused, nothing booked |
| never-staged, HEAD moved by the person's commit | `{outcome: "ended"}` | 0339's letter and order | the same | the same | the share lands over the amendments (0339); the other kinds, the order |
| staged, the hooked commit refused (a pre-commit hook) | `{outcome, parent, intent}` | `blocked/commitFailed actor:person`, `detail: ""` when the hook prints nothing | the same | the same | the cause fixed, the work intact → the retry **lands** |
| **staged, the checkout carrying none of the booked tree** — the holder's work discarded; a crashed landing dropped by the order read literally | `{outcome, parent, intent}` | `blocked/isolation actor:executor "The booked share's changes are missing. Restore them before replaying."` — **no move named** | the same | the same — a retry that cannot succeed | **none taught.** The person's completion on top: the HEAD guard's staged refusal, whose order returns to the same state. Measured: the booked tree object stands (unreachable, whole — `git write-tree` wrote it before the booking), and `git restore --source=<tree>` over the share's paths lands the share, a successor's claim resuming it the same |
| staged, the checkout carrying other changes (the staged tree edited) | `{outcome, parent, intent}` | `"The workspace no longer matches the booked share. Restore its contents before replaying."` — no move named | | | none taught; the same restoration lands the booked share |
| attempts exhausted (three failed shares, scoped) | three `failed` bookings, `without-landing/failed`; the scope held | the unit's own claim `blocked/attemptsExhausted actor:person`; the overlapping sibling `wait/in-flight "T-001 reserves an overlapping scope until settlement."`; the disjoint sibling grants | the held row the block | nothing / **books** — three `reconciled/person-reconcile`, the sibling grants | the forced arm; or the completion — three `person-completion` |
| the fix budget (doc tier) | six landed receipts; the scope held | `blocked/fixBudget actor:person`; the overlapping sibling fenced | the disjoint sibling alone | nothing | the completion → the verify's receipt `closed: "person"` → the sibling grants (0338) |
| a hand-planted `blocked` receipt — the residual's letter | `{outcome: "ended", receipt: {kind: "blocked"}}` | the receipt replays verbatim; the overlapping sibling fenced; the disjoint sibling grants; `next` "available for a new claim" | the unit claimable | nothing / nothing | while the unit stands open, the takeover re-claim grants (`exec 1`, attempt 2) and the successor's entry releases the fence — 0287's item 4, "a successor's settlement releases what it can"; after the person's completion with no successor entry, nothing books — the wedge as worded, with no producer |

**The staged family, measured whole.** Six sites refuse a staged booking's
replay with "Restore … before replaying": the top repository's rows gone
(two sites), the top's tree mismatched, the nested root's witness failed or
its tree mismatched (0258's two sites), and the fix share's work gone behind
the retired gap list. At every one the booked tree — the top's `intent.tree`
or the nested record's — holds the share, and restoring from it lands the
share (the nested commit never made twice; the gap list retired again).

**Why the letter named no move.** 0272's classification put these causes on
the replay arm because "the holder restores its own edits" — true while the
holder's edits exist and the holder lives. Neither holds once the work is
discarded or the holder is gone; the refusal then addresses `executor`, a
role whose repertoire cannot clear it (0308's own defect), and the operation
naming the unit answers a retry that cannot succeed (P8's). What survives is
not the edits but the booking's tree: the settlement runs `git write-tree`
and books `intent` **before** the hooked commit (0249 D1's own order — the
intended effect recorded before each recoverable write), so the object stands
in the repository — unreachable, and so kept only until a gc past its grace
(the prune expiry, two weeks by default).

## Category scope

The requirement family: **the refused settlement's ledger state and its
person-reachable release** — 0287's person-participation enumeration ("every
strandable ledger state, mapped to its person-reachable clearing channel"),
the neighbor of the person-closed unit's chain end (0287, 0292, 0338, 0341).
Its home-set, enumerated at ruling time:

| Home | Disposition |
| --- | --- |
| `src/executor-coordinator.ts` — the `report` handler's booking, the receipt writers (the `receipt:` literals and the `finish` closures), `pendingReport()`, `reserved()`, `serialReservation()`, `terminal()`, `preview`'s wait, `select`'s settlement resumption, `menu`'s held row | Untouched, consistent: a refusal books no receipt — the measured fact this ruling records; the receiptless booking stays the settlement's, its fence by design (0339). |
| `src/executor-coordinator.ts` — the six staged-replay refusal sites (the top's `!paths.length`, `!top` and mismatch; the nested root's witness and mismatch; the fix's `retireGaps`) | **Changed.** Each renders the booked tree's teaching after its standing sentence; the sentences, the actors and the `escalated` classification are untouched. |
| `src/executor-coordinator.ts` — `bookedTreeTeaching`, `shellWord` | **Added.** The clause's one home: the booked tree, the share's paths read from it, the command. |
| `src/executor-coordinator.ts` — `reconcileDeadLetters`, `reconcileContinuations`, the `reconcile` operation | Untouched, consistent: no arm widens; the operation's named-unit letter over a booked report is 0339's (pinned). Their two comments naming "a blocked receipt 0287's standing residual" **Changed** (comments alone) to the measured fact. |
| `src/executor-coordinator.ts` — the `Receipt` union's `BlockedReport` member | Untouched, consistent: the loader validates structure, not receipt kinds, so a loaded ledger may carry one — the type stays honest to the runtime; the absent writer is the finding, not a type act. |
| `src/executor-coordinator.ts` — the never-staged refusals (the fence's, the HEAD guard's, 0339's order) | Untouched, consistent: their remedies are taught (the paths, the order, the zero-write floor — measured); the standing pins byte-identical. |
| `test/executor-staged-replay.test.ts` (with its `test/lanes.ts` row) | **Added.** Eleven tests: the discarded share (the holder's pair and a successor's claim), the crashed landing, the mismatch, the three nested-root shapes, the fix share, the bounds, two floors. |
| `test/executor-head-move.test.ts`, `test/executor-dead-letter.test.ts`, `test/executor-continuation.test.ts`, `test/executor-idle.test.ts`, `test/executor-steps.test.ts`, `test/executor-worktree.test.ts` | Untouched, consistent: green across the change — no letter they pin moved; 0339's staged pin keeps its cause and order. |
| `docs/protocol.md` | **Changed** (prose, no fenced block moved): the report bullet's two sentences — a refusal books no receipt; a staged booking holds its tree and the refusal names it. |
| `prompts/executor.md` | Untouched, consistent: the manual teaches waits by `actor`; the clause is rendering, its actor unchanged. |
| `../auto-server/src/ops.ts`, `../auto-server/README.md` | Untouched, consistent: the operation's letter and usage are unchanged (no request field, no new arm). |
| `AGENTS.md` (one navigation pointer), `plans/INDEX.md` | **Changed.** |
| 0287's orphan share commit (a landed share the ledger never receipted) | **Deliberately deferred** — it stands as recorded: the isolation walk's classes judge it. Measured here: the order read literally removes it from the branch and keeps it on the person's own branch; the walk's line names it wherever it stands. Trigger: a record. |
| The silent commit refusal (`commitFailed`, `detail: ""`) | **Deliberately deferred** — the freeform-stderr row of 0272's own table, its home 0272's letter. Measured in every probe of this suite. Trigger: a record. |
| A hand-planted `blocked` receipt | **Deliberately deferred** — no producer exists; a vocabulary or arm act for it would be built for a shape nothing writes (P21). Trigger: a ledger carrying one. |
| A booked tree the repository no longer holds | **Deliberately deferred** — the refusal names the loss (the bounds test pins the letter); no wire act follows it. Trigger: a record. |
| The operation's letters over a booked report, the HEAD guard's order for a crashed landing | **Deliberately deferred** — 0339's residuals as they stand; the refusal now carries the remedy on the claim route, and the order's end state teaches its own completion. Trigger: 0339's own. |

Tier touched is operating.

Premises this ruling changes: 0287 (its enumeration's item 4 and its
residual's question), 0272 (two rows' remedy and the P20 clause beside
them), 0249 D1 (the letter the code never carried) — restated under
Decisions; the "remains open" lines of 0289, 0292, 0338, 0339 and 0341
discharged there.

## The ruling

**A refused settlement books no receipt, and that is the design.** The
booking stands receiptless so the retry can land; every receipt-keyed
derivation reads it the settlement's. Nothing here books, widens or
unreserves.

**A booking that staged holds its share.** The staging wrote the tree and
booked it before the hooked commit, so the tree object outlives whatever the
checkout later loses. Measured at all six sites: unreachable and whole, and
`git restore --source=<tree> --staged --worktree` over the share's paths
reproduces the share byte-exactly — the retry or any claim lands it, the
verify judging it afterward as over any landing (P3). Nothing is destroyed
that the booking did not already keep (P20).

**The refusal names it.** Each of the six refusals keeps its sentence and its
actor (`executor` — the live holder's own remedy: restore and retry) and
renders one clause after it: the booked tree, the share's paths — the diff
from the booked base to the booked tree, read where the tree lives, a nested
root addressed `-C <root>` — and the command, every path a literal pathspec
so nothing beside the share's own rows is touched. The tree is read before
it is taught: a tree the repository no longer holds is named as lost, never
taught; an unreadable base degrades to the tree alone. Whoever reads the
refusal — the holder on its retry, a successor on its claim, the person on
any act — reads the move (P2: the wedge ends at a person-reachable act the
wire names; P8: the line teaches its remedy). The cost is one `git
diff-tree` on the taught path (the existence probe rides its failure alone):
a refused claim over the discarded share measured 15.3 ms before, 18.4–19.1
ms after (medians of 40 on the suite's fixture); the healthy path enters
none of it (P10).

**Declined here.**

- *The forced arm widened to the receiptless booking* — 0287's first named
  channel, 0339's standing decline. Measured for the staged class, the
  decline's reason holds there too: the arm would spend a share the record
  reproduces, and the never-staged class already has the zero-write floor.
- *The blocked receipt unreserving* — 0287's second channel: there is no such
  receipt to unreserve; and a settlement ending the claim on a transient
  absence would destroy in-flight work on a guess (P20, P12).
- *The operation running the settlement to classify the refusal* (0339's
  decline standing), and *a new request field for an explicit abandon* — a
  vocabulary act (P13) for a shape with no field instance; the name is
  recorded here, the machinery waits for its consumer (P21).
- *Removing the `Receipt` union's `BlockedReport` member* — a loaded ledger
  may carry one; the type describes the runtime.
- *The guard's order naming the share commit* for a crashed landing — 0339's
  residual's own home; the order's end state now teaches its completion, and
  the guard's letter is untouched (one ingredient).

## Decisions

- **0287 is amended in its enumeration and its residual is discharged as
  named.** Items 3 and 4 are one ledger state — a refused settlement books no
  receipt — and the residual's question is answered by neither channel it
  named: the channel its enumeration already assigned the state, the blocked
  answer's own remedy teaching, was incomplete for the staged booking and is
  completed here. Its other residual, the orphan share commit, stands as
  recorded. The "blocked-booked flavor remains open" lines of **0289,
  0292, 0338, 0339 and 0341** are discharged by the measurement: every other
  flavor's release is taught and measured above.
- **0272 is amended in two rows' remedy and the P20 clause beside them.**
  "The holder restores its own edits" stands while the edits exist; the
  remedy's source is the booked tree, which outlives them, and the rows' arm
  (replay, `executor`) is unchanged. The clause "the holder's untracked share
  survives the person's world repair" is true of the booking's tree, not of
  the untracked share — a discard removes the share and keeps the tree.
- **0249 D1's letter is corrected to the code.** "An isolation refusal" was
  never a terminal without-landing disposition; the refusal returns for
  replay and the booking stands — 0272's ruling, now pinned as the fact both
  documents rest on.
- **0339's crashed-landing residual is measured and discharged.** The order
  read literally does end in "The booked share's changes are missing"; that
  answer now names the restoration, and the person's commit re-lands after
  the share. 0339's decline of the arm stands, its reason widened to the
  staged class; its other residuals stand as recorded.
- **0308's addressing is kept.** The refusals stay `executor`-addressed: the
  live holder's repertoire clears them, now by a named command; the person
  reads the same clause on any act.

Derives P2 (the one flavor with no move any role could make ends at a move
the wire names — the booked tree and the command, on the refusal every act
answers; no second bracket, no new act), P3 (the restored share is the
booked tree byte-exactly — the settlement lands the evidence it booked, and
the token-distinct verify judges it afterward as over any landing), P5 (one
home for the clause, `bookedTreeTeaching`; one writer of the ledger, the
settlement — the ruling books nothing; the paths derived from the tables the
settlement already wrote), P6 (nothing persisted — the booked tree is the
evidence the staging already wrote, re-read at the refusal), P8 (each refusal
names the cause, the tree, the paths and the command; a lost tree is named,
never taught), P10 (the healthy lane enters none of it; the never-staged
refusals and 0339's letters byte-identical, the standing suites green
untouched; the floors pin the operation's letter and the live-lease refusal),
P12 (the tree's existence read before it is taught; an unreadable base
degrades to the tree alone; the planted receipt and the pruned tree named,
not guessed), P13 (no vocabulary act — the reasons, actors and the wrapper's
suffix unchanged; the clause is rendering, its letters pinned in the same
change), P19 (every row of the tables above measured on the committed tree
before the change, the field census beside; the tests red there and green
after), P20 (nothing destroyed — the booked tree outlives the discarded work,
the command touches the share's paths alone, and the person's kept commit
re-lands), P21 (no machinery — the arm, the request field and the unreserving
receipt declined, each with its reason; the unmeasured neighbors recorded
with their triggers). Amends 0287's enumeration item 4 and residual, 0272's
two rows' remedy and P20 clause, and 0249 D1's letter as restated above.

## Residuals

- **A booked tree the repository no longer holds.** The object is unreachable
  from the day it is written and kept only until a prune past its grace. The
  refusal then names the loss and no wire act follows; the ledger entry is a
  plain file (P18). Unmeasured in the field (the default grace is two weeks
  of a visibly refused lane). Trigger: a record.
- **The silent commit refusal.** A pre-commit hook that prints nothing
  yields `blocked/commitFailed actor:person` with an empty `detail` — measured
  in every probe; 0272's freeform-stderr row, its home 0272's letter.
  Trigger: a record.
- **A hand-planted `blocked` receipt** loads and replays verbatim; as a
  unit's latest entry over a person-completed unit it fences the overlap with
  no sweep, arm or takeover reaching it — the wedge 0287 worded, with no
  producer. Trigger: a ledger carrying one.
- **0287's orphan share commit** stands as recorded, now measured on the
  tree: a crashed landing kept in history above a person commit is refused by
  the HEAD guard with 0339's order; read literally the order removes it from
  the branch (the person's own branch keeps it). The walk's classes judge it.
  Trigger: a record.
- **The staged refusal's actor** stays `executor` while the holder may be
  gone; the person reads the clause on any act. Trigger: a record of a
  person misled by the addressee.
- **The never-staged refusal's own remedy** (the fence's "Resolve
  out-of-scope edits before replaying: <paths>") names the paths and the act,
  not the command — the ordinary `git restore` of the named paths; unmeasured
  as a gap. Trigger: a record.
- **0339's other residuals** stand as it recorded them.

## Site-side

No estate-side act is owed for the ruling itself. The estate's project
directories were read, never written by the session that made this change —
the census above is their ledgers as they stood. **The daemon was found
running at the ruling's close, not stopped as its brief premised:** source
mode from this working tree (`auto-server/src/index.ts serve`, port 4770),
up since 18:17 on 2026-12-03 — before the session began, which neither
started, signalled nor called it. Its coordinator workers are spawned per
executor act and load the working tree's source, so a worker spawned since
the enactment carries this change: the healthy path byte-identical (the
floors), the six refusal letters the only difference. Whether that daemon
stands or restarts is the person's.

The field holds no entry of the staged-refused class — igb `T-068 exec 1` and
`T-069 exec 1` carry `intent` because their shares landed, their bookings
receipted `landed`. Where a staged booking's checkout loses the booked tree,
each act now answers with the tree, the paths and the command; the field's
own two releases — the person restoring the tree, the retry landing — are
the move the letter names.

## Measurement

Red on the unfixed coordinator, green after: of the eleven tests in the new
suite the nine defect tests fail there — each on the refusal's letter, the
sentences byte-identical, the clause absent — and the two floors pass on
both, as floors must. The refused claim's cost on the suite's fixture
(medians of 40): 15.3 ms before, 18.4–19.1 ms after — one `git diff-tree` on
the taught path, nothing on the healthy path. Before the change, on the same
tree: the core suite 1,857 tests across 109 files (0341's record). After:
the core suite passed 1,868 tests (1,857 + 11) across 110 files in three
consecutive runs; `tsgo --noEmit` clean in the three packages; the
documentation ratchets green (the protocol-doc ratchets in both packages, the
manual-prompts ratchet, the lane manifest); the daemon suite 131 and the CLI
141 (one standing skip), both packages untouched by the change.
