# 0350 — A refused report never wedges a lane: a FAIL verify share could not land over a tracked report, and the refused report outlived the person's completion (one lane on the estate, its unit closed by hand) — the settlement's retirement, the completion's booking and the chain's end at three seats, enacted

Status: **ruling 2026-12-05, enacted the same day on the launching
session's brief.** A verification share that judges FAIL writes the gap
list alone; a `report.md` git already tracked in the unit directory — a
person-class adoption, or the PASS report of a unit reopened by hand —
stood beside it, and the settlement refused the share for the two
artifacts. No move of the verifier's landed it: the stale report left
alone was the refusal, its deletion in the share was the second refusal
("never both"), and its removal as the person's own commit moved HEAD
outside the booked share — the third refusal, addressed to the person and
returned by every claim after the person had completed the unit by hand.
The lane sat behind a receiptless `ended` booking nothing would book: the
head sweeps are never a pending report's (0287), the person's `reconcile`
named a retry that could not succeed, and the next unit was behind the
stopped one. Every answer below was reproduced on the committed tree
(`8d561f6c3`) before any change (P19) — the brief's probe, the flavors of
the stale report, and a census of every pending shape over a unit the
person completed, run beside it.

## The defect, measured

**The probe on `8d561f6c3`** (a temp git project; the producer executes
T-001 and reports `ended`; a person-class commit adopts a PASS report in
the unit directory while no verify lease stands; a fresh verifier claims
`verify`, judges FAIL and writes the gap list):

```
   execute report: {"kind":"landed"}
ℹ the isolation walk passed 1 person amendment(s) since 370c81d (4ac0e85) — commit(s) with no driver stage trailer, the person's direct acts; review them: git log --oneline 370c81d..4ac0e85
   verify claim: {"kind":"verify","id":"T-001 verify 1","attempt":1}
   refusal 1 — report beside gaps: {"kind":"blocked","reason":"commitFailed","actor":"executor","detail":"the verification output is invalid: docs/T-001/report.md is present beside the gap list — a FAIL share writes the gap list alone"}
   refusal 2 — the deletion in the share: {"kind":"blocked","reason":"commitFailed","actor":"executor","detail":"the verification output is invalid: the share changed docs/T-001/report.md, docs/T-001/gaps.md — exactly one artifact settles, the report (PASS) or the gap list (FAIL), never both"}
— the person's exit: the stale report removed as its own person-class commit —
   refusal 3 — the fresh claim after the person's commit: {"kind":"blocked","reason":"isolation","actor":"person","detail":"HEAD moved outside the booked share since its booked base 4ac0e85. Only an execute share lands over person amendments. The share commits only onto that base: set the commit(s) since aside without losing them (a branch or stash of your own), return this branch to 4ac0e85 with the share's own uncommitted edits left in place, then …"}
   retry of the original report pair: the same blocked, byte for byte
— the person-class completion (done.md, the gap list committed) —
ℹ re-derived T-001 exec 1 on T-001 — the unit reads done in the durable record (the person's completion); the landed share's claim ended, the unit closed without a verify share
   after the completion — V claim by name: the same blocked
   after the completion — E claim by name (the next unit is behind it): the same blocked
   after the completion — untargeted E claim: the same blocked
   report with the other outcome (failed): threw The report outcome conflicts with the booked outcome.
   release of the booked pair: {"kind":"wait","reason":"in-flight","actor":"workflow","detail":"A previous share requires settlement."}
   heartbeat of the booked pair: {"kind":"reply","detail":"{\"claimable\":[],\"leases\":[],\"types\":{…" (truncated by the probe; the census below reads its row: "Lease T-001 verify 1 was not renewed: it is no longer live (its report is booked). …")
   V menu: claimable=0 pending=1
   reconcile("T-001") → ℹ re-derived T-001 exec 1 on T-001 — the unit reads done in the durable record (the person's completion); the landed share's claim ended, the unit closed without a verify share
   ledger: [{"id":"T-001 verify 1","outcome":"ended","receipt":null}]
```

Reading: three refusals in a row, each naming the next trap. The first
is the executor's to clear, and the clear it teaches — the gap list alone
— is impossible while the tracked report stands; the verifier's own
reading of that (delete the report) is the second refusal. The person's
removal, the only move left, moves HEAD and is the third refusal, which
names an order (return the branch to the booked base) that would undo the
person's own commit. From there every wire act returns the same letter,
the unit's completion included: the continuation sweep books the landed
execute share, never the pending verify entry; the person's `reconcile`
naming the unit logs the continuation's line alone; and the producer
token's claim on the next unit — behind the stopped one in the serial
order — answers the verify share's refusal. The lane is wedged by a
booking no act books.

**Field evidence (measured read-only before this session; cited, not
re-measured).** The estate's executor sitting 33, 2026-12-04: the lane
`dm` at `T-020 verify 1` — a FAIL verification over a unit carrying a
tracked report a person-class commit had adopted, the three refusals
above in order (the record's events `9deff2d56` and `ce9f3849b` — names
cited as the record gives them, never read), the entry left `ended` with
no receipt, and the unit closed by person-completion without its verify
share. One lane, one sitting; the same three refusals the probe
reproduces.

**The flavors of the stale report, measured on the same tree** (a FAIL
share over each; the brief's measurement item 1):

| The stale report, as the share meets it | Before | After the change |
|---|---|---|
| tracked, untouched — a person-class adoption (serial floor and doc tier) | refusal 1; booked, receiptless | lands — `verdict: "fail"`, the report retired, the gap list the unit's one verdict artifact, the fix claim granting |
| tracked, untouched — a hand-reopened unit's earlier PASS report | refusal 1 | lands, the same way |
| tracked, deleted in the share (the holder's own removal) | refusal 2 | lands, the same retirement — one rule; the smaller rule wins, no case is made for the holder's removal |
| tracked, modified or emptied in the share | refusal 2 | refused: *`docs/T-001/report.md is tracked here from an earlier verdict and this share changed it — a FAIL share leaves the report to the settlement: restore it (git checkout -- docs/T-001/report.md) and write the gap list alone, then retry; the settlement retires the stale report beside the gap list's landing`* — nothing booked, nothing deleted; restored, the share lands |
| untracked, beside the gap list (the doc tier's takeover — on the serial floor an untracked file in the tree refuses the claim at the clean-tree gate before any share) | refusal 2's generic letter ("never both") | refused: *`… is present beside the gap list and git tracks none of it — a FAIL share writes the gap list alone: remove the untracked report yourself (rm docs/T-001/report.md) before retrying; the settlement never deletes a file it holds no history for`* — the file stands; the holder's removal, then the landing |

**The class without an adoption (the brief's measurement item 2).** The
literal continuation chain is not exposed: after a continuation's landing
the targeted verify claim answers *"T-001 is available for a new claim."*,
the next execute share lands, and the first verify's PASS share lands and
closes the unit. The class is exposed without any person-class adoption
through a hand-reopened unit: the second verification (`T-001 verify 2`)
judging FAIL over the first verify's tracked PASS report meets refusal 1
— and nothing retires a landed `report.md` (the fix landing and the
close-out remove `gaps.md` alone). A tracked report in the unit directory
is the ordinary state of every unit verified PASS once and reopened; the
adoption was the field's route into a trap any reopen reaches.

**The census (the brief's measurement item 3).** Every pending shape ×
the unit open / done by a person-class completion × eleven wire acts, each
act alone over a restored snapshot of the same ledger. The shapes: S1 a
never-staged booking refused by the grammar (serial floor); S2 a
never-staged booking refused at the landing guard — a person commit inside
the report window (the field's shape); S6 the doc tier's S1 (a scoped
same-tree unit); S3 a staged booking whose commit a hook refused; S4 a
staged booking whose share landed (a death after the commit); S5 a lane
booking that died at `landing-booked`. The acts: both tokens' menus, the
targeted verify claim, the next unit's targeted execute claim, both
untargeted claims, the original pair's retry, release, heartbeat, and
both `reconcile` arms.

- *The unit open* — byte-identical before and after, all six shapes. The
  never-staged shapes: the menus `claimable=[]` with `wait/in-flight
  actor:workflow "A previous share requires settlement."`; every claim
  runs the settlement and answers its refusal (S1/S6 the grammar's, S2 the
  guard's); release answers the wait; the heartbeat the not-ready row
  *"... its report is booked"*; the named `reconcile` the channel line.
  The staged shapes land at the first claim and proceed as designed.
  A refused report over an open unit is the settlement's own matter, and
  stays so.
- *The unit done, before* — **every shape wedged.** S1/S2: every claim
  the guard's `blocked/isolation actor:person` ("HEAD moved outside the
  booked share … Only an execute share lands over person amendments."),
  the menus `claimable=[]` behind the wait, release the wait, and both
  `reconcile` arms the continuation's line alone. S6: the grammar's
  *"the share changed nothing"* for every claim. S3/S4: *"The share's
  staged tree is booked against that base."* S5: `blocked/isolation
  actor:operator` *"Main HEAD moved outside the booked lane landing."*
  No act booked anything; the ledger's bytes never moved.
- *The unit done, after* — S1/S2: **every act books.** The menus list
  `T-002:execute`; the targeted verify claim answers the completed unit's
  honest no-step line; the targeted and untargeted execute claims grant
  `T-002 exec 1`; the pair's retry answers `reconciled`; release answers
  *"T-002 is available for a new claim."*; the heartbeat lists `T-002`;
  both `reconcile` arms carry the booking line. S6: every claim books at
  the settlement's own refusal — the execute claims then granting
  `T-002 exec 1`, the targeted verify claim answering the tier's wait —
  and the named `reconcile` runs the settlement and books; the menu,
  release and heartbeat keep the wait until one of them does (under
  Residuals). S3/S4: byte-identical. S5: byte-identical.

**A neighbor, measured beside it.** The sweep's own booking of 0287's
class (a verify lease that lapsed unreported over a unit the person then
completed) leaves a `reconciled` entry as the ledger's last entry for the
unit — and on the committed tree that entry still read as a follow-up
standing: the menus `claimable=[]` with *"The execute share has advanced
to verification."*, the untargeted claim answering the same wait, no
executor move in it. The booking this ruling adds would have ended in the
same place; the chain's end is routed as ended with it (D2). The forced
arm's booking leaves the same state by the other provenance
(`person-reconcile`, a unit the person completed afterwards) and keeps
the unnamed wait on both trees — not this ruling's class; recorded under
Residuals.

## The mechanics, re-derived

**The code at `8d561f6c3`** (src/executor-coordinator.ts):

- `report` books `{outcome: "ended"}` (0249 D1: atomically one attempt
  and the settlement reserved) and runs `settle()` (:2030) →
  `settleShare` (:1443). A refused settlement books no receipt (0272,
  0342); the entry stands `ended`, receiptless — `pendingReport()`'s
  class (:2493), read by `select`'s wait (:2625, "A previous share
  requires settlement." — the menu's held row, 0287), `renewRefusal`
  (:2081, the not-ready row "... its report is booked") and the
  `reconcile` operation's channel line (:2948).
- The landing guard (:1525–1549): `head !== base` → the two witness arms
  (a landed share whose commit is HEAD, :1526–1529; a lane's booked
  landing, :1506–1513) book their receipts; else `landingBase` (:1362)
  re-derives the base for a never-staged **execute** booking over the
  person's amendments (0339) and everything else keeps the refusal — the
  letter (:1532–1542) naming the cause and the order, addressed `person`.
- The verify arm (:1635–1676): `single` — exactly one changed artifact;
  "the share changed nothing" (:1657); "exactly one artifact settles …
  never both" (:1659); "is present beside the gap list" (:1666). The arm
  read the change set and refused; nothing looked back to the booked base.
- The fix arm (:1614–1628) — the precedent: a fix share landing beside the
  old gap list has that list (already durable in the verification commit)
  removed as a driver effect, "booked before mutation, so the reverify
  turn can write identical FAIL evidence as a genuinely new artifact" —
  the facet `retireGaps`, the shape this ruling gives the verify arm.
- The head of every serialized act (:953–954): `reconcileDeadLetters`
  (:1158) and `reconcileContinuations` (:1226) — both over dead leases
  and landed shares; a booked entry awaiting its settlement is never
  either's (0287: "a pending report included — never the sweep's", P12).
  `unitCompleted(unit, kind)` (:1077) — the completion's read.
- `preview()`'s follow-up wait (:2186–2188, "The execute share has
  advanced to verification.") and `pendingFollowUp` (:2588) — the routing that reads the unit's
  latest entry: a verify entry's receipt that is not `landed` — a
  `reconciled` one included — left the unit's follow-up standing (0349's
  letter: "a reconciled follow-up lease leaves its follow-up standing
  exactly as a dead one does").
- The claim's resumption (:2748, `await settle(...)`) — any claim behind
  a booked report runs its settlement first and answers its refusal; the
  `reconcile` operation (:2925–2956) — the forced arm books dead leases,
  never a pending report.

| State (measured on `8d561f6c3`) | The answer before | After the change |
|---|---|---|
| a FAIL verify share over a tracked report standing untouched (serial floor and doc tier; an adoption or a reopened unit's PASS) | `blocked/commitFailed actor:executor "… report.md is present beside the gap list — a FAIL share writes the gap list alone"` — booked, receiptless | landed: the report retired beside the gap list's landing, `receipt: landed, verdict: fail`, the fix claim granting |
| the same, the holder's deletion of the report in the share | `"… the share changed … report.md, … gaps.md — exactly one artifact settles … never both"` | landed, the same retirement — one rule |
| the same, the share modified or emptied the tracked report | the same refusal 2 | refused, naming the restore: `staleReportLetter(report, true)`; nothing booked, nothing deleted |
| an untracked stale report beside a FAIL share (the doc tier's takeover) | refusal 2's generic letter | refused, naming the holder's removal: `staleReportLetter(report, false)`; the file stands |
| a refused report (never staged), the unit open — the pair's retry, any claim, release, heartbeat, the menus, both `reconcile` arms | the settlement's own refusal, replayable; the wait; the not-ready row; the channel line | byte-identical in kind and actor; the guard's refusal letter and the channel line now name the person's other exit — the completion |
| a refused report (never staged), the person then completed the unit — serial floor: the menus, every claim, the pair's retry, release, heartbeat, both `reconcile` arms | the guard's refusal for every claim; `claimable=[]` and the wait; the continuation's line alone from both arms | every act books `reconciled/person-completion`: the menus list `T-002`, the claims grant `T-002 exec 1`, the retry answers `reconciled`, release answers "… is available for a new claim.", both arms carry the booking line |
| the same, the doc tier (the guard admits the share) | the grammar's refusal for every claim | every claim books at the settlement's own refusal — the execute claims then granting `T-002 exec 1`, the targeted verify claim answering the tier's wait; the named `reconcile` runs the settlement and books; the menu, release and heartbeat keep the wait until then |
| a staged booking (a hook-refused commit; a landed share) or a lane's booked landing, the unit completed | the staged refusals, every act | byte-identical — 0339's standing residual, never this class's |
| 0287's own class — a lapsed verify lease over a completed unit, booked by the sweep: the menus, the untargeted claim | `claimable=[]`, "The execute share has advanced to verification." | the next unit listed and granted (the boundary's distill when no unit remains) |
| the floors: a FAIL share with no report, a PASS share over a stale report, a stale report alone | lands / overwrites / "the share changed nothing" | byte-identical |

## Category scope

The requirement family: **P2's liveness over the executor ledger — every
refusal of the report's settlement leaves the lane a person-reachable move,
and the move clears it** — 0308's addressing-of-stops family (every
`wait`/`blocked` answer names the role whose repertoire can clear it) at
the settlement, read through P3's completion record (a person-closed unit
is done), P4 (the settlement's effects are the driver's, booked before
their mutation) and the spec's verify rule — "Writes exactly one
artifact" (`docs/protocol.md`) — that the fix arm's precedent already
keeps. Its home-set, enumerated at ruling time:

| Home | Carries | This ruling |
|---|---|---|
| `src/executor-coordinator.ts` — the verify arm of `settleShare` | The FAIL share's artifact grammar | **Changed.** The retirement before the change set is read; the two refusal letters (`staleReportLetter`); the staged-tree proof. The PASS arm untouched. |
| `src/executor-coordinator.ts` — `EndedBooking.retireReport` | The retirement's record | **Added** — the fix arm's `retireGaps` shape. |
| `src/executor-coordinator.ts` — the fix arm's `retireGaps` | The precedent | Untouched, consistent. |
| `src/executor-coordinator.ts` — `landingBase`, the guard in `settleShare` | What a booked share may land onto | **Changed.** The guard's question named once (`landingGuard`, `OUTSIDE_SETTLED_SHARES`) for the settlement and the sweep; the refusal's letter gains the completion clause for a never-staged booking. `landingBase` itself untouched. |
| `src/executor-coordinator.ts` — `staleReportLetter`, `completionRemedy` | The two letters | **Added.** One home each. |
| `src/executor-coordinator.ts` — `neverStagedPending`, `recordReadsDone`, `completedOnRecord`, `completeBookedReport`, `guardRefusal`, `reconcileCompletedReports` | The completion class: its gate, its read, its one writer, the sweep | **Added.** |
| `src/executor-coordinator.ts` — `serialize`'s head | The sweeps | **Changed** (one call, after the two standing sweeps). |
| `src/executor-coordinator.ts` — `reconcileDeadLetters`, `reconcileContinuations` | The standing sweeps | Untouched in behavior, consistent: a dead lease and a landed share theirs, a pending report the settlement's — the one exception beside them. |
| `src/executor-coordinator.ts` — `settle()`'s arm after `settleShare` | The refused settlement's answer | **Changed.** A blocked settlement over a unit the record reads done books before it returns. |
| `src/executor-coordinator.ts` — `preview()`'s follow-up wait, `pendingFollowUp` | The routing of a unit's latest entry | **Changed.** A `reconciled` entry by `person-completion` routes as ended. |
| `src/executor-coordinator.ts` — the `reconcile` operation | The person's forced arm | **Changed.** The completion class's settlement run behind the dead-letter booking; the channel line's clause. 0349's hand-back untouched. |
| `src/executor-coordinator.ts` — `unitCompleted`, `reserved`, `serialReservation`, `terminal`, `release`, `report`, `heartbeat`, the witness arms, `select`'s wait | The completion's read, the reservation, the lease's ends | Untouched, consistent: the receipt releases the reservation as 0287's does; the wait stands while the unit stands open. |
| `src/executor-steps.ts` — the cleanTree gate at `claim` | The next claimant's fence | Untouched, consistent: the leftover is named there, never absorbed. |
| `../auto-server/src/executor-worker.ts` — `wireStep`, `busy()` | The wire rendering; the worker's hold | Untouched, consistent: `remedy: step.detail` carries the clause; the head books before `busy()` reads. |
| `../auto-server/src/ops.ts` — `runReconcile` | The operation over HTTP | **Changed**: the header comment alone — the reply is the coordinator's lines. |
| `../auto-server/README.md` | The daemon's surface | **Changed** (two clauses). |
| `prompts/executor.md` | The manual floor | **Changed**: two sentences (the Solo worker's items 2 and 5). `test/manual-prompts-ratchet.test.ts` **Changed**: one coupling arm. |
| `docs/protocol.md` | The standing spec | **Changed** (prose; no fenced block moved): the `report` bullet, the verify kind's letter, the reconcile paragraph, the new paragraph after the attempt cap, the person's repertoire. `test/protocol-doc.test.ts` **Changed**: one arm. |
| `test/executor-fail-share.test.ts` (+ `test/lanes.ts` row) | The behavior | **Added.** Sixteen tests — the flavors and tiers, the floors, the census, the settlement's own refusal, the kind, the chain's end, the two shapes never this class's. |
| `test/executor-head-move.test.ts`, `test/executor-steps.test.ts`, `test/executor-own-records.test.ts` | The standing pins of the guard's letter, 0272's escalation and 0339's bound order | **Changed**: the letter with its clause (one pin each); nothing else in them. |
| `test/executor-dead-letter.test.ts`, `test/executor-staged-replay.test.ts`, `test/executor-worktree.test.ts`, `test/executor-attempts.test.ts`, `../auto-server/test/executor-e2e.test.ts` | 0287's, 0342's, the tiers', 0349's, 0273's pins | Untouched, green. |
| `../auto-server/test/ops.test.ts` | The operation over HTTP | **Changed**: one test. |
| `docs/principles.md`, `docs/structure.md`, `docs/releases.md` | — | Untouched, consistent: no principle moves; no module's responsibility changes; the release spine moves at a cut. |
| `AGENTS.md` (one navigation line), `plans/INDEX.md` | The record | **Changed.** |
| The brief's adjacent findings — the `phases` key retirement, the bridge's 30 s timeout, `test/lanes.ts`'s comment interleave | Other families | Outside this ruling's scope by the brief; untouched, under Residuals. |

Tier touched is operating — a ruled defect fix (P10's exemption: a defect
is never masked by a floor); no principle moves.

## The ruling

### D1 — The settlement retires a stale tracked report; an untracked one is the holder's to remove

The verify arm's FAIL share: a `report.md` the booked base tracks in the
unit directory is retired by the settlement as a driver effect, beside the
gap list's landing — the fix arm's `retireGaps` shape, its sibling. The
rule, measured before it was written: **tracked at the booked base, and
absent from the share's change set or a pure deletion in it.** The facet
`retireReport: true` is booked before the removal (`book(entry, { ...booking,
retireReport: true })`), so a death between the booking and the removal
replays the retirement and never repeats it; the removal re-reads the
status; the staged tree is proved to carry the report's deletion and the
gap list alone, as the fix proves its own. After the landing one verdict
artifact stands (the spec's verify rule): the gap list, and the fix claim
follows.

- *The holder's own removal needs no rule of its own* (a): the in-share
  deletion meets the same gate — tracked at the base, a deletion row —
  and lands the same way. The measured answer to the brief's question is
  the smaller rule: one retirement, no case for the removal.
- *A modified tracked report is the holder's uncommitted work* (b): the
  share changed it, so it is neither untouched nor deleted — refused with
  the restore (`staleReportLetter(report, true)`), nothing booked and
  nothing deleted (P20); restored, the share lands. Refusal 2 does not
  survive for a report the holder left alone or removed; it survives,
  naming its remedy, for one the holder rewrote.
- *An untracked report has no history to return to* (c): never the
  coordinator's to delete — it is the holder's or the person's own
  uncommitted write (P20). The refusal names the holder's removal
  (`staleReportLetter(report, false)`); the file stands until the holder
  removes it.
- *The PASS arm unchanged* (d): a PASS report overwrites whatever stood;
  a stale report alone is no share ("the share changed nothing"); a FAIL
  share with no report lands without the facet — the floors, pinned.
- *P13* (e): the facet is a new booking field with one meaning, written by
  the verify FAIL arm alone and read where the arm builds its change set
  and its proof; the spec names it in the same change, under a ratchet arm.

*Why the settlement and not the holder.* The manual's letter — "a FAIL
share writes the gap list alone" — asked the holder to leave a tracked
file standing and clear it at once; the retirement is the one act that
makes the letter true. It is the driver's because the driver holds the
commit right (P4): the removal rides the share's own landing commit, and
the person's history keeps both the adoption and its retirement.

Derives P4 (the retirement is a driver effect, booked before its
mutation — as the fix arm's is), P6 (derived from the tree and the booked
base at the settlement, persisted only as the facet; idempotent under
replay), P12 (the modified report refused and never destroyed; the
untracked one named and never assumed the coordinator's), P13 (a new
facet, one meaning, the spec and the ratchet in the same change), P20
(the holder's and the person's uncommitted work never destroyed; the
settlement's own file its own to retire), P7 (the verdict read is a
grammar — one artifact, its `Result:` line — kept true over a stale
report; the gap list is what the fix claim reads), P10 (the floors
pinned: no report, a PASS, a stale report alone).

### D2 — The person's completion books a never-staged refused report without landing

When the settlement of a booked report refuses **and** the durable record
reads the unit done (`unitCompleted` — the sweep's own predicate, P3's
parenthetical: a person-closed unit is done), the report books the
`reconciled` receipt with the provenance `person-completion`: the booking
is re-written through `book` with the receipt, the holder's first accepted
note kept and the refusal's cause appended (0292's shape). The line —
*`ℹ reconciled the booked report <id> on <unit> — the unit reads done in
the durable record (the person's completion); the report never landed and
books without landing. The share's uncommitted edits, if any stand in the
tree, are the person's to commit, restore or discard — the next claim
names them`* — names the booking and the leftover. The receipt ends the
ledger's claim as 0287's does: the reservation releases, the unit's
follow-up stands no longer, and the lane's next unit is claimable on the
menu and to an untargeted claim.

- *The class is the never-staged booking alone* (a): `neverStagedPending` —
  an `ended` booking with no receipt and no `intent` (and so no `landing`
  and no `close`, both of which book beside one). It is the one shape of
  which "nothing of this share is in history" holds by construction: no
  walk, no guess (P12). A share that staged is never this class's — it may
  have landed behind the person's commit, and the settlement's witness
  arms book it landed where it did (pinned: the landed-unreceipted share
  books landed while the unit stands open; above a person's completion it
  keeps the staged order — 0339's standing residual). A hook-refused
  staged booking keeps the staged refusal over a completed unit too.
- *Three seats, one writer* (b): `completeBookedReport` is the booking's
  one writer (P5); the seats are — **the head sweep**: `serialize`'s
  head runs `reconcileDeadLetters`, `reconcileContinuations`, then
  `reconcileCompletedReports`, at every wire act, booking only what the
  landing guard refuses (`guardRefusal` — the settlement's own question,
  `landingGuard`, asked without running the settlement); a sweep writes
  the ledger alone, never the tree or history, so it pre-empts nothing
  that could still land (P20) and leaves a booking the guard admits to
  the settlement — **the settlement's own refusal**: `settle()` returns
  `settleShare`'s answer unless it is `blocked`; then the entry is
  re-read, and over a completed unit a never-staged booking is booked
  with the refusal's detail before the answer returns — the wire's
  `report` answers `reconciled`, and a claim that ran the settlement
  proceeds to its own derivation, the reservation released — and **the
  `reconcile` operation naming the unit**: after its dead-letter booking,
  a never-staged booked report of the named unit over a unit the record
  reads done is settled — landing, or booking with its own refusal — then
  the continuation sweep; the reply carries the booking's line. Every
  seat takes the serialized boundary each wire act takes, and re-reads
  its entry before it books.
- *Landing-checked twice* (c): by the gate (the never-staged shape alone)
  and by the guard (the sweep books only what provably cannot land). On
  the doc tier the guard admits a scoped share over a person's commit —
  the sweep books nothing there, and the first claim or the named
  operation settles it: either it lands, or it books with its own refusal.
- *Kind-agnostic* (d): the gate reads no kind. Pinned for verify and
  execute; the boundary's distill reads its phases index and its clause
  names the hand completion by construction (under Residuals: not pinned
  by a grant).
- *Idempotent* (e): a receipt ends the class; a second act books nothing
  and the ledger's bytes stand (pinned on the wire, over HTTP and in the
  census).
- *Below the completion nothing books* (f): the unit open, the refused
  report is the settlement's own as it always was — the wait, the
  retry, the channel line, all byte-identical in kind and actor (the
  census's open half), the letter now naming the person's other exit.
- *The chain's end routes as ended* (g): `pendingFollowUp` and
  `preview()`'s follow-up wait read a `reconciled` entry by
  `person-completion` as ended — the follow-up it stood for is the
  completed unit's. Measured standing on the committed tree for 0287's
  own booking (the neighbor above); without it D2's promise — the lane's
  next claim proceeds — would have failed at the menu and the untargeted
  claim while succeeding at the targeted one. `person-reconcile`'s
  booking keeps 0349's routing: the hand-back's follow-up still stands —
  one predicate at both seats, the provenance, never two; the forced
  arm's flavor is pinned as a byte-identical floor (under Residuals).
- *P13* (h): no literal moves — the receipt keeps its kind `reconciled`
  and its provenance `person-completion` (0287's person-closed chain end,
  the same cause: the person's completion ended the share's claim); the
  note is text.

*Why the completion and not the guard's refusal alone.* The guard's
refusal named an order — return the branch to the booked base — that a
person who has just completed the unit by commit cannot follow without
undoing their own act; with the unit done the share's verdict can change
nothing (P3). The person's two moves are now both true: retry the pair
while the unit stands open, or complete the unit and the report books at
the next wire act.

Derives P2 (the wedge ends at a person-reachable act — the completion the
person already chose; the lane resumes at the next wire act, no estate
surgery), P3 (`unitCompleted` — the person-closed unit is done; a verdict
over it lands nothing), P5 (one writer; three seats through one booking;
the guard's question one home), P6 (derived from the record and the ledger
at every read; the receipt is the class's end; nothing persisted but the
note), P12 (only the never-staged shape; the guard admits → the sweep
books nothing; a refused settlement books with its own refusal), P13 (no
wire vocabulary moves; the provenance's single meaning kept), P18 (the
note carries the refusal's cause; the record plain and readable), P19
(the census: every shape wedged before, S1/S2 free after, S6 by its
claims and the operation), P20 (the share's uncommitted edits stand,
named to the person — never absorbed, never deleted).

### D3 — The lines and the documents teach the exits

**(a) The guard's refusal and the pending-report answers name the
person's move.** `completionRemedy(unit, kind)` — one clause, appended to
the landing guard's letter when the booking never staged: *" Or the person
completes the unit (T-001's done.md, committed) — a booked report over a
completed unit books without landing at the next wire act."* (the
boundary's names the hand completion). A staged booking keeps the letter
without it — the completion is not its exit. The `reconcile` operation's
channel line carries the same clause for the same class, beside the
retry it names.

**(b) Every FAIL-arm refusal a stale tracked report can still reach names
the retirement.** The single-artifact arm's letter when the report stands
in the tree beside the gap list (`staleReportLetter`), and the
two-artifact arm's — the share changed both — pushes the same letter
when both paths are the report and the gap list.

**(c) The manual.** `prompts/executor.md`, the Solo worker's items 2 and
5: an earlier report git already tracks in the unit directory is left as
it stands, the settlement retiring it with the gap list's landing; an
untracked one is the holder's own uncommitted write — removed by the
holder, never by the settlement. And: a refused report stays booked —
retry the original pair once its finding is addressed; person commits
belong between shares; once the person completes the unit, the booked
report books without landing at the next wire act.

**(d) The spec.** `docs/protocol.md`, prose alone (the fenced blocks
byte-identical, the ratchets green in both packages): the `report`
bullet's refused-report sentence; the verify kind's letter (the tracked
report's retirement, the `retireReport` facet booked before the removal,
the modified report's refusal, the untracked one's owner); the reconcile
paragraph's third class and the operation's settlement run; a new
paragraph after the attempt cap — *The refused report's exit* — carrying
the rule, the class and the three seats; the person's repertoire gains
"completing a unit also ends a refused report booked over it". The
ratchets carry the lockstep: the manual-prompts ratchet one arm (the two
sentences beside the retirement's booking, the letter's home and the
booking's writer); the protocol-doc ratchet one arm (the facet and the
exit named beside the coordinator's writer and readers).

Derives P8 (every refusal names the move that clears it — refusal 3's
letter, the stale report's two letters, the channel line), P13
(conscious lockstep — code, spec prose, manual, ratchets in one change;
no wire literal moves), P15 (the manual is the manual floor's carrier,
bound by its ratchet; code authors no copy — the lines are driver
feedback naming measured run state, 0221's second renderer-owned class),
P16 (no lane, unit or path of the field in tool source, spec or test —
the fixture's names are the suite's own).

### D4 — A pre-booking judgment at `report`: evaluated and declined

The brief's lean. A judgment at the report's head — the verify arm's
preamble (the guard, the fence, the status, the change set, the artifact
count) run before the booking, answering refusals 1 and 2 without
booking, the lease left live for the holder's retry — was evaluated and
is **declined**:

- *Not small.* The preamble is half a settlement: the guard and `openCheckout`
  are the settlement's own and its effects begin right after the change
  set; a read-only judgment needs that half factored into a second
  caller — a second home for the arm's grammar (P5) — or a special case
  inside the arm.
- *It touches the report's contract.* 0249 D1 — `report` "atomically
  books one attempt and reserves settlement" — would gain an exception
  for one arm's grammar refusals; 0272's escalation, 0300's recovery, 0340's
  worker hold and 0342's census all read a refused report as booked
  (0342: "no blocked receipt is ever booked"); the exception would need
  each re-read for one flavor.
- *No measured consumer* (P21). With D1 the stale tracked report lands
  and the untracked one is the holder's own file; the refusals left in
  the verify arm are grammar refusals the manual already teaches, each
  replayable by the original pair while the lease lives. The measured
  cost is real but bounded: after a refused report the pair's heartbeat
  answers *"... its report is booked"* — the lease is not renewable — so
  the holder has the lease's remaining time to retry.

*Trigger:* a field record of a lease lost to an unrenewable pending
report whose refusal the holder's own artifact caused — a grammar
refusal left standing past the lease's deadline while the holder still
worked.

Derives P21 (machinery waits for its consumer; the cost recorded, not
accrued), P2 (the exits the person and the holder have are named and
true without it).

### D5 — The premise guard (0167)

**premises this ruling changes:**

- **0287's** — "live leases and booked entries — a pending report
  included — are never the sweep's (P12)": **amended.** One exception: a
  never-staged booked report over a unit the record reads done, which the
  landing guard refuses, is the head sweep's — a sweep writing the ledger
  alone, booking only what provably cannot land. The predicate
  (`unitCompleted`) is 0287's own.
- **0339's** — "a pending report is the settlement's, never a sweep's"
  (its home-set row) **amended** as above; its decline of *"the operation
  running the pending settlement — the weaker channel behind the worker's
  lock, and a second caller class for `settle()`'s one wire boundary"*:
  **amended narrowly.** The worker's lock premise fell with 0340 (`busy()`
  holds behind a pending report); the operation is a second caller for the
  completion class alone, on the same serialized boundary every wire act
  takes — one settlement at a time by construction, not by a caller
  count. Its class — the never-staged **execute** booking over the
  person's amendments, `landingBase` — is untouched, and D2's gate reads
  it: an execute booking 0339 re-bases never reaches the completion class
  through the guard (the guard admits it), only through its own
  settlement's refusal. Its recorded residual — *"the other kinds'
  windows … all keep the refusal with the order. Trigger: a field record
  measuring a flavor"* — **has its trigger fired**: the field record is a
  verify window's flavor. A never-staged booking of any kind now carries
  the completion beside the order (D3 a); the staged shapes keep the
  order alone, its *"crashed landing above amendments"* residual standing.
- **The fix arm's `retireGaps`** — "the standing `retireGaps` shape"
  (0276, 0278): **re-read and extended.** The verify FAIL arm takes it as
  its sibling (D1); the fix arm itself is untouched.
- **0342's measurement** — "Zero blocked receipts, both times. Zero
  receiptless ended bookings standing, both times" — and its ruling that
  no blocked receipt is ever booked: **re-read and standing.** Nothing
  here books a blocked receipt: the completion class books the
  `reconciled` receipt with the refusal's text in its note, and only the
  never-staged shape; the staged refusals 0342 taught are byte-identical
  here, over an open and a completed unit alike.
- **0249's terminal states** — pending and terminal report settlement:
  **re-read.** A booked `ended` report gains a second path to terminal —
  the reconciled receipt over a completed unit — and 0249 D1's first
  accepted note stands in it; the settlement's own path is unchanged.
- **0300's recovery grammar** — **re-read and standing.** Below the
  completion nothing moves: a refused report is booked, re-served, and
  its pair's retry replays the settlement as before.
- **0044 D9's** completion side — "the result line lives only in
  `docs/T-NNN/report.md`", `Result: PASS|FAIL` the only verdict —
  **re-read and standing**: the retirement removes a superseded report's
  file at the share's own landing; the verdict a FAIL landing writes is
  the gap list's own `Result: FAIL` line, and nothing reads the retired
  one.
- **0349's** `pendingFollowUp` letter — "the hand-back's follow-up
  stands": **re-read and standing** for `person-reconcile`; the
  `person-completion` provenance routes as ended (D2 g).
- **0340's** letter — "the booked report stays the derivation's fence
  (no grant behind it, one report at a time, the settlement on the
  original pair's retry or any claim)": **re-read.** The fence and the
  one-at-a-time stand; the settlement's callers gain the operation, for
  the completion class alone. The channel letter itself (0339's) is
  **widened** over a completed unit — the operation runs the settlement —
  and **unchanged** while the unit stands open, its clause added.

**Declined here.**

- *Retiring an untracked report, or a modified tracked one.* No history
  to return to, or the holder's uncommitted work (P20) — D1 (b), (c).
- *Widening the completion class to staged or landed bookings.* They may
  have landed behind the person's commit — a walk and a guess (P12);
  0339's and 0342's standing residuals, their refusals byte-identical.
- *A sweep that runs the settlement.* A sweep writes the ledger alone
  (0287); the sweep books only what the guard refuses.
- *A new reason, actor or provenance value.* The refusals keep theirs;
  the receipt is `reconciled` by `person-completion` — the truthful
  cause (P13).
- *Deleting or committing the share's leftover at the booking.* The
  person's to commit, restore or discard; the line names it, the
  clean-tree gate names it again (P20).
- *Changing `select`'s "A previous share requires settlement."* True
  while the unit stands open; pinned in fourteen places across nine test
  files.
- *Running the settlement from the unit-less `reconcile()`.* The person's
  act names the unit (0349's rule).
- *A pre-booking judgment at `report`.* D4.
- *The estate-side act.* None owed beyond the daemon build (P16; the
  maintainer's instruction of 2026-12-03).
- *The `phases` key retirement, the bridge's 30 s timeout,
  `test/lanes.ts`'s comment interleave.* Outside this ruling's scope by
  the brief; under Residuals, untouched.

## Decisions

- **0287's "never a sweep's" is amended** by the one exception: the
  never-staged booked report over a completed unit the guard refuses.
  The dead-letter sweep's own behavior, its tests and 0349's hand-back
  are untouched and green.
- **0339's "never a sweep's" and its decline are amended narrowly**: the
  operation runs the settlement for the completion class; its execute
  class, its landing base and its bound order are untouched — the
  letter's clause the only change to its pins; its "other kinds'
  windows" residual's trigger is recorded as fired.
- **0342's measurement is re-read** and stands: no blocked receipt is
  booked; the completion class books the reconciled receipt with the
  refusal in its note. Its six refusal sites are byte-identical.
- **The fix arm's `retireGaps` is extended** to the verify arm; the fix
  arm untouched.
- **0249, 0300, 0044 D9, 0340 and 0349 are re-read** and stand as recorded
  above.
- **The chain's end is routed as ended** for `person-completion`'s
  reconciled entry — a standing defect of 0287's own class measured on
  the committed tree and fixed here because D2's promised outcome depends
  on it.

Derives P2, P3, P4, P5, P6, P8, P10, P12, P13, P15, P16, P18, P19, P20,
P21 as shown per decision. Tier touched is operating; no principle moves.

## The enactment

| The change | The test home |
|---|---|
| The retirement, the facet, the two letters, the staged-tree proof (D1) | `test/executor-fail-share.test.ts` — the adoption flavor on the serial floor (the facet booked before the removal, the landing's commit carrying the gap list and the report's deletion alone, the fix claim granting), the holder's deletion settling the same way, the hand-reopened unit's second verification, the doc tier, the modified report refused with the restore (two flavors) and landing once restored, the untracked report's letter and its landing after the holder's removal, a refused gap list after the retirement (the facet and the removal standing across the refusal), the floors. |
| The class, the three seats, the receipt, the note, the line (D2) | `test/executor-fail-share.test.ts` — the census over the completed unit (twelve acts each over a restored snapshot: the menus, every claim, the pair's retry, release, heartbeat, both reconcile arms; the idempotent bytes), the settlement's own refusal on the tier the guard admits, the completion on disk alone (then the clean-tree gate), the kind-agnostic execute report, the chain's end for 0287's class with the two `person-reconcile` floors, the landed-unreceipted share and the hook-refused staged booking never the class's; `../auto-server/test/ops.test.ts` — the operation over HTTP: the reply's line, the ledger's receipt and note, the second call booking nothing. |
| The clause and the channel line (D3 a) | `test/executor-head-move.test.ts` (the guard's letter helper gains the clause for a never-staged booking; the staged booking's pin passes none), `test/executor-steps.test.ts` (0272's pin), `test/executor-own-records.test.ts` (0339's bound order), `test/executor-fail-share.test.ts` (below the completion nothing books). |
| The manual (D3 c) | `test/manual-prompts-ratchet.test.ts` — the new coupling arm. |
| The spec (D3 d) | `test/protocol-doc.test.ts` (core and server) — the fenced vocabularies both directions, untouched and green; the new arm. |
| The daemon's comment and README | `../auto-server/test/ops.test.ts` — the request vocabulary's standing 400s unchanged. |

## Residuals

- **The staged and landed shapes over a completed unit** (S3, S4, S5) —
  the staged refusals, byte-identical; 0339's *"crashed landing above
  amendments"* residual, standing. They may have landed behind the
  person's commit and no sweep will guess. Trigger: 0339's own — a
  record.
- **The doc tier's guard-admitted wait** (S6) — over a completed unit the
  menu, release and heartbeat keep "A previous share requires
  settlement." until the first claim or the named `reconcile` runs the
  settlement; the claims and the operation proceed. Trigger: a field
  record of a hub that only polls menus over a doc-tier unit.
- **The forced arm's flavor over a completed unit** — a `person-reconcile`
  follow-up entry above a unit the person then completed keeps 0349's
  routing and the unnamed wait: measured on both trees — the menu
  `claimable=[]` with *"The execute share has advanced to verification."*,
  the untargeted claim the same wait, the next unit reachable by name
  alone (the fix and execute flavors of the state not measured). Not
  this ruling's provenance: D2's class books `person-completion`, and
  the chain's end was keyed on the provenance at both seats rather than
  widened to a second producer in the same change. Trigger: a field
  record of a lane wedged by the forced arm's flavor — 0349's own field
  evidence shows units booked `person-reconcile` and closed by
  person-completion afterwards.
- **The heartbeat row's wording** — *"... its report is booked"* rides
  the not-ready row beside the wait for a receiptless booking; its letter
  was not re-read here. Trigger: a field record of the row misleading a
  holder.
- **The literal continuation chain** is not exposed (a continuation's
  landing declines the verify claim; the first verify's PASS closes the
  unit); the hand-reopened unit is the measured route. No action.
- **The distill kind** carries the clause by construction and is not
  pinned by a grant. Trigger: a field record at the boundary.
- **The head sweep's note carries the guard's cause**, not an earlier
  act's refusal text — the sweep holds no refusal; a booking made at the
  settlement's refusal carries that refusal's own words. No consumer
  measured (P21). Trigger: a field record of a note too thin to act on.
- **A pre-booking judgment at `report`** — D4, declined with its
  trigger.
- **The brief's adjacent findings** — the `phases` key retirement, the
  bridge's 30 s timeout, `test/lanes.ts`'s comment interleave — outside
  this ruling's scope; untouched.

## Site-side

No estate-side act is owed for the code: on the first daemon build
carrying this change — the daemon is the person's to restart; its
coordinator workers load the working tree's source as they spawn — a FAIL
verify share lands over a stale tracked report with the fix claim
following, a refused report's letter names the completion as the person's
other exit, and a refused report over a unit the person completes books
at the next wire act, the lane's next unit claimable. The lane the field's
record showed was closed by hand already; nothing of it is this
repository's to touch. The field's own control prompt is the estate's;
under the maintainer's instruction of 2026-12-03 nothing there is this
repository's to amend — the tool-side answer is the code, the spec and
the manual above. The measurement's probes were the coordinator opened
directly over temp projects with a fake clock — no daemon, no port,
nothing of the estate's called or written; the field evidence is cited as
the launching session measured it.

## Measurement

Red on the committed coordinator (`8d561f6c3`), green after: the new
suite's sixteen tests run against the committed `src/executor-coordinator.ts`
— thirteen fail there, each at its first changed assertion (the flavors
and tiers, the census's bookings, the settlement's refusal, the
completion on disk, the kind, the chain's end, the refusal letters), and
the three floors pass on both, as floors must (a FAIL share without a
report, a PASS over a stale report, a stale report alone; the landed
share never booked without landing; the hook-refused staged booking never
the class's), and the chain's-end test's two `person-reconcile` floors
answer on the committed tree exactly as they do after (the forced arm's
flavor over a completed unit keeping the unnamed wait — measured on
both). The operation's arm over HTTP fails on the committed
coordinator and passes after. The probes, on the same two trees: the
brief's probe — before, the block above; after, the FAIL share landing
(`{"kind":"landed"}`; the tree holding the gap list alone; the receipt
`landed, verdict: fail`; the fix claim `T-001 fix 1.1`), and a person
commit inside the report window refused with the clause naming the
completion — then, the person's completion made, the menu listing
`T-002`, the claim granting `T-002 exec 1`, and the ledger's entry
carrying `reconciled/person-completion` with the refusal's cause in its
note. The census — its open half byte-identical before and after, all six
shapes; its done half S1/S2 unwedged by every act, S6 by its claims and
the named operation, S3/S4/S5 byte-identical. The chain's end — before,
the menus `claimable=[]` and the untargeted claim's "advanced to
verification" wait; after, the next unit listed and granted.

Before the change, on the same tree: the core suite 1,926 tests across
116 files, the daemon 141 across 19, the CLI 141 with the standing skip
across 3. After: the core suite passed 1,944 tests (1,926 + the new
suite's 16 + the two ratchet arms) across 117 files in two consecutive
runs on the final tree; the daemon suite 142 across 19 (141 + the
operation's arm); the CLI 141 passed and 1 skipped across 3, untouched by
the change; `tsgo --noEmit` clean in the three packages; the
documentation ratchets green (the protocol-doc ratchets in both packages
with the new arm, the manual-prompts ratchet with its new arm, the lane
manifest with the new row, the served-channel ratchet, the import
direction). The booking's cost: behind a pending report's completion
file, one plan read (`unitCompleted`) and one guard question — nothing
on any healthy path (P10); a receiptless booking is the only shape that
reaches the plan read.

## The record

The INDEX row (`plans/INDEX.md`, after 0349's):

```text
| 0350-a-refused-report-never-wedges-the-lane | Enacts the refused report's exit (measured 2026-12-04 on the estate's executor sitting 33: one lane's FAIL verify share over a tracked report a person-class commit had adopted refused three times in a row — the report beside the gap list, its deletion in the share, its removal as the person's commit moving HEAD — and after the person completed the unit every wire act answered the third refusal, the entry left `ended` with no receipt). Reproduced on the committed tree (`8d561f6c3`): the brief's probe verbatim; the class exposed with no adoption through a hand-reopened unit's second verification (the literal continuation chain is not exposed); and a census of six pending shapes over a completed unit — every shape wedged. The ruling: (D1) the settlement retires a stale report the booked base tracks, absent from the share's change set or a pure deletion in it, as a driver effect beside the gap list's landing — the booking's `retireReport` facet booked before the removal, the fix arm's `retireGaps` shape; the holder's own removal settles the same way, a modified tracked report is refused with the restore, an untracked one is the holder's to remove and never the coordinator's to delete; (D2) when the settlement of a never-staged booked report refuses and the record reads the unit done, the report books the `reconciled` receipt by `person-completion` — the holder's note kept, the refusal's cause appended — through one writer at three seats: the head sweep (only what the landing guard refuses), the settlement's own refusal, and the `reconcile` operation naming the unit; the chain's end routes as ended; (D3) the guard's refusal and the pending-report answers name the completion as the person's other exit, the FAIL arm's letters name the retirement or the removal, the manual's two sentences and the spec's paragraph; (D4) a pre-booking judgment at `report` declined with its trigger. Declined: retiring an untracked or modified report, widening the class to staged or landed bookings, a sweep that runs the settlement, a new literal, absorbing the leftover, changing select's wait. Amends 0287's "never a sweep's" by the one exception and 0339's decline of the operation running the settlement (narrowly — its "other kinds' windows" residual's trigger fired); the fix arm's `retireGaps` extended to the verify arm; 0342's measurement, 0249, 0300, 0044 D9, 0340 and 0349 re-read and standing. Residuals: the staged and landed shapes over a completed unit, the forced arm's `person-reconcile` flavor keeping the unnamed wait, the doc tier's guard-admitted menu wait, the heartbeat row's wording, distill by construction, the sweep's note carrying the guard's cause, D4, the brief's adjacent findings — each with its trigger | active-authority | P2, P3, P4, P5, P6, P8, P10, P12, P13, P15, P16, P18, P19, P20, P21 | src/executor-coordinator.ts (`EndedBooking.retireReport`, `staleReportLetter`, the verify arm's retirement and proof, `landingGuard`, `completionRemedy`, `neverStagedPending`, `recordReadsDone`, `completedOnRecord`, `completeBookedReport`, `guardRefusal`, `reconcileCompletedReports`, `settle`'s arm, `pendingFollowUp`, `preview`'s wait, the `reconcile` operation), prompts/executor.md, test/manual-prompts-ratchet.test.ts, docs/protocol.md (prose), test/protocol-doc.test.ts, test/executor-fail-share.test.ts (+ test/lanes.ts), test/executor-head-move.test.ts (one pin), test/executor-steps.test.ts (one pin), test/executor-own-records.test.ts (one pin), ../auto-server/src/ops.ts (comment), ../auto-server/test/ops.test.ts, ../auto-server/README.md, AGENTS.md, plans/INDEX.md | (open — ships with the next release) |
```

The AGENTS.md navigation line (under "Executor protocol and daemon (the
pull path)", beside the attempt limit's line):

```text
- The refused report's exit (a FAIL share retires a stale tracked report; the person's completion books a never-staged booked report; the chain's end routes as ended) → `src/executor-coordinator.ts` + `prompts/executor.md` + `docs/protocol.md` (0350)
```
