# 0349 — The attempt limit's exit: a step at the cap named no remedy and the person's `reconcile` returned no attempt (five verify leases lost on the estate, the fix loops at three) — the cap's lines, the forced arm's hand-back and one derivation at every seat, enacted

Status: **ruling 2026-12-04, enacted the same day on the maintainer's
word.** `MAX_ATTEMPTS` is three per step id, and every ledger entry carrying
the id that its holder did not release while live counts — a lease that
lapsed unreported, a `failed` report, a takeover alike. At the cap the wire
answered `blocked attemptsExhausted actor:person` with a line naming no
remedy, and the only exits were the person-class completion — which closes
the unit without its verify share (P3's parenthetical) — or the estate's
hand edits. The person's `reconcile` operation naming the unit, which the
estate's control prompt already taught as the remedy, booked the dead
leases and returned no attempt: the unit stayed at the cap, the producer
token's menu and `settled` detail still promised a different token would
verify, and the stop addressed the person by a line that named no person's
move. Every answer below was reproduced on the committed tree
(`a1081280a`) before any change (P19) — the probe the maintainer's analysis
session measured, and three flavors of one more defect the measurement
found beside it: after the forced arm's booking, the landed unit was
re-granted as fresh execute work.

## The defect, measured

**The probe on `a1081280a`** (a temp git project; the producer token
executes T-001 and reports `ended`; the verifier claims `verify` three
times and the clock jumps to each grant's deadline, so each lease dies
unreported — the field's shape):

```
verify claim #1: {"kind":"verify","unit":"T-001","attempt":1}
verify claim #2: {"kind":"verify","unit":"T-001","attempt":2}
   [two dead leases] V menu  claimable={"unit":"T-001","kinds":["verify"]}  pending=—
   [two dead leases] E menu  claimable=—  pending={"kind":"wait","reason":"not-ready","actor":"workflow","detail":"T-001 awaits verification by a different token — this token's share ended, its evidence booked at <commit>"}
verify claim #3 (the last allowed): {"kind":"verify","unit":"T-001","attempt":3}
   [three dead leases, before any reconcile] V menu  pending={"kind":"blocked","reason":"attemptsExhausted","actor":"person","detail":"T-001 has reached the 3-attempt verification limit."}
   [three dead leases, before any reconcile] E menu  pending={"kind":"wait","reason":"not-ready","actor":"workflow","detail":"T-001 awaits verification by a different token — …"}
V claim BEFORE any reconcile: {"kind":"blocked","reason":"attemptsExhausted","actor":"person","detail":"T-001 has reached the 3-attempt verification limit."}
E claim BEFORE any reconcile: {"kind":"settled","unit":"T-001","detail":"The report for T-001 exec 1 was accepted; its evidence is booked at <commit>. This token's claim on T-001 has ended — a different token performs the verification."}
reconcile("T-001") → 3 lines: "ℹ reconciled the dead lease T-001 verify 1 on T-001 — the person's reconcile operation named the unit; the never-reported share stays unbooked"
   [after the person's reconcile] V menu  pending = the same blocked attemptsExhausted
   [after the person's reconcile] E menu  pending = the same "awaits verification by a different token" row
V claim after the person's reconcile: {"kind":"wait","reason":"not-ready","actor":"executor","detail":"T-001 has no verify step to claim."}
E claim after the person's reconcile: the same settled detail
— then the person completes the unit by hand (git mv docs/T-001/todo.md docs/T-001/done.md + a person-class commit) —
ℹ re-derived T-001 exec 1 on T-001 — the unit reads done in the durable record (the person's completion); the landed share's claim ended, the unit closed without a verify share
verify claim after the person's completion: {"kind":"wait","reason":"not-ready","actor":"executor","detail":"T-001 has no verify step to claim."}
```

Reading: the person's `reconcile` operation books the dead leases and
returns no attempt; the unit stays at the cap; the producer token's menu
and `settled` detail still promise a different token will verify; and the
forced arm's booking releases the unit's reservation (`reserved()` — "A
reconciled receipt releases the reservation (0287)"), after which a
targeted verify claim falls into `select`'s no-candidate arm and answers an
executor-addressed `wait not-ready` with no executor move — the cap's
person-addressed stop is lost.

**Three flavors of the booking's wake, measured on the same tree.** The
same state one dead lease short of the cap — the forced arm books one dead
verify lease over the landed unit:

- *The serial floor* (a code unit, tree lanes off): `claim {task: "T-001"}`
  under the verifier's token answered
  `{"kind":"execute","unit":"T-001","id":"T-001 exec 2","attempt":1}` — a
  fresh **execute share over the unit whose share had landed and awaited
  verification**; an `execute` ask under any token the same; the targeted
  `verify` ask the flat `"T-001 has no verify step to claim."`.
- *The doc tier* (the unit `Touches:` a document): worse — the menu itself
  listed `T-001:execute` claimable for every token, the producer's
  included, beside `T-002:execute`; the targeted `verify` ask answered the
  lane's `wait/in-flight "The execute share has advanced to verification."`.

One cause under all three: the unit's follow-up — its verification, still
standing — was derived only through the unit's *reservation* (the serial
reservation, or the scoped reservation handed down as `last`), and a
booked lease reserves nothing. The person's forced arm, the taught remedy,
was the very act that turned a unit awaiting verification into fresh work
for any token — the verification waived, a different token the unit's new
producer (P3; 0248 D6's token-distinct rule).

**Field evidence (measured read-only before this session; cited, not
re-measured).** The estate's executor sitting of 2026-12-04 lost five
verify leases unreported to the holder-mismatch class 0344 answered:
baseline `T-345 verify 1` ×2 (died 19:48:25 and 21:10:06 — one of three
attempts left), igb `T-081 verify 1`, btrfs `T-015 verify 1`, overlayfs
`T-032 verify 1`, dm `T-020 verify 1` (two left each) — every entry
unbooked, unreleased, counting (the twelve ledgers read at ~22:40 that
day). The estate's control prompt teaches the remedy at the cap as "the
person-class completion or the `reconcile` op" (two places) — the measured
misreading the manual and the protocol doc invite. The same loop on other
kinds, from the same ledgers: f2fs `T-010 fix 1.1` ×3 and `T-012 fix 2.1`
×3 (2026-12-03 19:53–20:20, each later booked `reconciled/person-reconcile`,
the units then closed by person-completion); erofs `T-089 exec 1` ×3
`person-reconcile` (2026-11-25/26); xfs `T-006 verify 1`
`failed`/`person-reconcile` (2026-12-03). Every one of them ended the only
way the tool allowed: the unit closed by hand, without its share.

## The mechanics, re-derived

**The code at `a1081280a`** (src/executor-coordinator.ts):

- `MAX_ATTEMPTS` (:241) — 3. `attempts(id)` (:2088) — every entry with
  `grant.id === id && !entry.released`: a dead lease keeps counting,
  booked or not; only the holder's own `release` on a live lease drops an
  entry. `verifyID` (:2092) — `<unit> verify <landed verify receipts + 1>`;
  `stepID` (:2099) — the same ordinal rule for every kind.
- The cap arms — `preview()`'s (:2162, "has reached the 3-attempt limit."),
  `verification()`'s (:2336, "… verification limit."), `fixing()`'s
  (:2384, "has reached the fix attempt limit." — one line for two causes,
  the cap and the fix chain's bound); the handover-chain bound
  (:2183, "The execution handover chain reached its bound."). None named a
  move.
- `verification()` (:2317–2338) — the same-token `settled` terminal stood
  **before** the cap check: the producer token never read the cap at all.
- `reserved()` (:1030), `serialReservation()` (:2423) — a reconciled
  receipt releases both; `terminal()` (:2406).
- `menu()` (:2202) — the held row (0287): the derivation's first
  `wait`/`blocked` answer rides `pending` when nothing is claimable; 0344's
  `settled` arm rides the same rule.
- `select()`'s no-candidate arm (:2539–2545) — a targeted ask on a declared
  unit with no reservation, no serial reservation and no candidate route:
  the fresh-claim preview `preview(at, null, task)` for an untargeted kind
  or a producer's, the flat line for a follow-up's.
- `scopedDecision()` (:2454) — handed `unitDecision` the *reservation*
  alone: `last?.scope && !terminal(last) ? last : undefined`.
- `reconcile(unit)` (:2752) — the forced arm: the booking, then the
  standing answers (the continuation's teaching, the pending report's
  channel, "nothing to reconcile").

| State (measured on `a1081280a`) | The answer before | After the change |
|---|---|---|
| three dead verify leases — the verifier's menu, its targeted verify claim, any third token's | `blocked/attemptsExhausted actor:person "T-001 has reached the 3-attempt verification limit."` — no move named | the same stop and reason, the detail closing "… The person's move: complete the unit (its done.md, committed — the unit closes without this share), or hand the step back with the reconcile operation naming T-001 — the step is then claimable again." |
| the same state — the producer token's menu | 0344's row `wait/not-ready actor:workflow "T-001 awaits verification by a different token — …"` — false at the cap | the cap's row (`blocked/attemptsExhausted actor:person`) — the menu's held-row rule unchanged, rendering a derivation that no longer skips the producer |
| the same state — the producer token's claims (targeted verify, targeted without a kind, untargeted, `next`) | `settled` "… a different token performs the verification." | the cap's blocked, byte-identical to the verifier's |
| `reconcile("T-001")` at the cap | three reconciliations; no attempt returned; the unit still at the cap | three reconciliations, then `ℹ handed back T-001 verify 1 on T-001 — the person's reconcile operation named the unit; 3 spent attempts return, the step is claimable again`; the ledger's three entries carry `handedBack: true` |
| after the forced arm — the verifier's targeted verify claim (serial floor and doc tier alike) | the flat `"T-001 has no verify step to claim."` (serial floor); the lane's in-flight wait (doc tier) | the grant — `T-001 verify 1`, `attempt: 4` |
| after the forced arm — the verifier's menu, the producer's menu, the producer's claim | the stale blocked row / the stale 0344 row / the stale `settled` | the verify claimable / 0344's row / 0273's `settled`, byte-identical (true again below the cap) |
| the restored verification reported PASS | — no path existed | landed, `verdict: "pass"`, the unit closed through the ordinary close-out |
| one dead verify lease booked by the forced arm (below the cap) — a targeted claim naming no kind | **a fresh `execute` grant, `T-001 exec 2`, `attempt: 1`**, over the landed unit — and the doc tier's menu listed it claimable for every token | the verify grant (a different token) / the producer's `settled` |
| the same state — an `execute` ask on the unit | the same fresh execute grant | `wait/in-flight actor:workflow "The execute share has advanced to verification."` — the reservation path's own answer for that state |
| three `failed` shares (booked `without-landing/failed`), execute and verify alike | `blocked/attemptsExhausted "… has reached the 3-attempt [verification] limit."` | the same stop with the remedy; the forced arm books (`reconciled/person-reconcile`) and hands back the same way |
| three dead fix leases after a FAIL verdict | `"T-001 has reached the fix attempt limit."` — one line for two causes | the cap's line with the remedy; the fix chain's bound its own line naming the document channels |
| the execute chain's bound (0168 D1) | `"The execution handover chain reached its bound."` | the line, then `"The person's move: complete the unit (its done.md, committed), or end the continuation — amend the handoff's Status line to done and commit — and the verification follows."`; `reconcile("T-064")` restores nothing |
| the distill step at the cap | `"R-01.P01 has reached the 3-attempt limit."` | the line, then the boundary's remedy; `reconcile("R-01.P01")` hands back; the claim grants `attempt: 4` |
| the doc tier at the cap | the disjoint sibling grants; the overlapping sibling waits on the reservation (0342's row) | unchanged — and after the forced arm the unit is handed back, the overlap frees, the producer's menu lists the siblings |
| the unit-less `reconcile()` at the cap | `nothing to reconcile` | byte-identical — never a restoration |
| a unit the record reads done, at the cap | the sweep's bookings; no word about the cap | the same, then `ℹ T-001 verify 1 on T-001 stands at the attempt cap, but the unit reads done in the durable record (the person's completion) — the chain ended there; nothing is handed back` |
| the completed unit's verify claim; a live lease on the named unit; a unit with no lease | the honest no-step line; the refusal; the no-lease line | byte-identical |

## Category scope

The requirement family: **the addressing of stops at the attempt cap** —
0308's family (every `wait`/`blocked` answer names the role whose move
clears it, P2's liveness: a stop naming a role whose repertoire cannot
clear it is the unaddressed stop again) at the one stop whose repertoire
the table named right and the wire taught wrong; beside it the person's
boundaries (P2 — every wedge ends at a person-reachable act) over the
executor ledger, 0287's person-participation enumeration and 0342's census.
Its home-set, enumerated at ruling time:

| Home | Carries | This ruling |
|---|---|---|
| `src/executor-coordinator.ts` — `MAX_ATTEMPTS`, `spentEntries`, `attempts`, `stepID`/`verifyID` | The cap and its count | **Changed.** The spent entries named once; the count excludes the entries the person handed back, the ordinals untouched. |
| `src/executor-coordinator.ts` — `capRemedy`, `chainRemedy` | The cap's remedy clause; the chain bounds' | **Added.** One home each. |
| `src/executor-coordinator.ts` — `preview()`'s cap arm and chain arm | The producer kinds' and the boundary's stops | **Changed** (the two lines; nothing else in `preview`). |
| `src/executor-coordinator.ts` — `verification()` | The verify step's derivation | **Changed.** The cap stands before the same-token terminal; the line; the fallback parameter (its "fresh-claim step" answers, byte-identical for every standing caller). |
| `src/executor-coordinator.ts` — `fixing()` | The fix step's derivation | **Changed.** The two causes split, each with its move; the fallback parameter. |
| `src/executor-coordinator.ts` — `pendingFollowUp` | The follow-up a unit's latest entry leaves standing | **Added** — `unitDecision`'s own routing predicates, named once; the routing byte-identical. |
| `src/executor-coordinator.ts` — `unitDecision` | The routing | **Changed** (the signature: the fallback rides through; the routing unmoved). |
| `src/executor-coordinator.ts` — `scopedDecision` | The scoped tiers' route to the unit's derivation | **Changed.** The unit's history rides down beside the reservation where a follow-up stands. |
| `src/executor-coordinator.ts` — `select()`'s no-candidate arm | The serial floor's and the freeform unit's targeted claims | **Changed.** A unit whose latest entry leaves a follow-up standing derives through its own history; the standing answers are its fallback and the floor. |
| `src/executor-coordinator.ts` — `menu()` | The dispatch menu and its held row | Untouched, consistent: the held-row rule renders the cap for every token through the derivation; 0344's `settled` arm unmoved. |
| `src/executor-coordinator.ts` — `Entry.handedBack` | The hand-back's record | **Added.** |
| `src/executor-coordinator.ts` — `handBack`, the `reconcile` operation | The forced arm | **Added**, **Changed**: the hand-back after the booking, behind no pending report, by name alone. |
| `src/executor-coordinator.ts` — `claim`'s grant assembly | The grant's `attempt` | **Changed** (one expression): the ordinal under the id. |
| `src/executor-coordinator.ts` — `reconcileDeadLetters`, `reconcileContinuations`, `reserved`, `serialReservation`, `terminal`, `release`, `report`, the wire arms | The sweep, the reservation, the lease's own ends | Untouched, consistent: the sweep never restores; a release while live still spends no attempt; a lapsed or failed-reported one still spends one. |
| `src/executor-steps.ts` — `ACTOR_OF_REASON`, `BLOCK_REASONS` | The vocabularies and the family table | Untouched, consistent: no literal moves (P13) — `blocked attemptsExhausted person` was the table's row all along. |
| `src/executor-coordinator.ts` — `formulationProblems`'s `grant.attempt === 1` | The formulation collect's first-attempt check | Untouched, consistent: the ordinal's meaning — the first grant under the id — is kept by never resetting it (D2). |
| `../auto-server/src/executor-worker.ts` — `wireStep` | The wire rendering | Untouched, consistent: `remedy: step.detail` carries the clause; no `retryAfter` rides a blocked. |
| `../auto-server/src/ops.ts` — `runReconcile` | The operation over HTTP | **Changed**: the usage letter and the header comment alone — the reply is the coordinator's lines. |
| `../auto-server/README.md` | The daemon's surface | **Changed** (one clause). |
| `prompts/executor.md` | The manual floor | **Changed**: one sentence. `test/manual-prompts-ratchet.test.ts` **Changed**: one coupling arm. |
| `docs/protocol.md` | The standing spec | **Changed** (prose; no fenced block moved): the `release` bullet, the reconcile paragraph's pointer, the attempt-cap paragraph, the person's repertoire. `test/protocol-doc.test.ts` **Changed**: one arm (the facet). |
| `test/executor-attempts.test.ts` (+ `test/lanes.ts` row) | The behavior | **Added.** Ten tests: the lost-lease cap on the serial floor (every surface, before and after, the restored verification closing the unit), the failed-reported cap (execute, serial; verify, scoped), the scoped tier's census (the siblings, the overlap, the producer's menu), the fix cap, the distill cap, the hand-back's constraints, the completed unit's decline, the arm's follow-up routing below the cap, the floor. |
| `test/executor-steps.test.ts` (:838), `test/executor-continuation.test.ts` (:1028) | The standing pins | **Changed**: two pins — the cap's line with its remedy; the chain bound's line, the forced arm restoring nothing there. |
| `test/executor-holder.test.ts`, `../auto-server/test/executor-e2e.test.ts` | 0344's row, 0273's terminal | Untouched, green: byte-identical below the cap. |
| `test/executor-dead-letter.test.ts` | The forced arm's standing answers | Untouched, green: below the cap nothing is handed back; the live-lease refusal and the no-lease line unmoved. |
| `../auto-server/test/ops.test.ts` | The operation over HTTP | **Changed**: one arm. |
| `docs/principles.md`, `docs/structure.md`, `docs/releases.md` | — | Untouched, consistent: no principle moves; no module's responsibility changes; the release spine moves at a cut. |
| `AGENTS.md` (one navigation line), `plans/INDEX.md` | The record | **Changed.** |
| The estate's control prompt (the field's teaching of `reconcile` as the remedy) | The field's cause | Not the tool's (P16; the maintainer's instruction of 2026-12-03): the tool now does what the field already read it to do. |
| The handover chains' bounds (0168 D1) | Another class | Deliberately not restored — under Residuals with its standing reason. |
| `test/lanes.ts`'s interleaved 0345/0346 comments (a merge artifact) | The manifest's prose | **Deliberately deferred** — adjacent, not this family; under Residuals. |

Tier touched is operating — a ruled defect fix (P10's exemption: a defect
is never masked by a floor); no principle moves.

## The ruling

### D1 — Every cap line names the person's two moves; the chain bounds name the document channels

One clause, `capRemedy(unit, kind)`, after every cap line — preview's
(execute, formulate, synthesize, distill, audit), verification's,
fixing's: *the person's move: complete the unit (its done.md, committed —
the unit closes without this share), or hand the step back with the
reconcile operation naming it — the step is then claimable again.* The
boundary's unit completes by the person's boundary advance, the clause's
one branch by kind. The handover-chain bounds are another class (0168 D1's
P2 terminal — the holder's own `Status: continue` escalation): restored by
nothing, their lines — `chainRemedy()` — name the two document channels the
person already had (0289): the unit's completion, or the handoff's Status
line amended to done, which strips the flag at the next wire act and lets
the verification follow. `fixing()` answered one line for two causes; they
split, the chain reading first — the cause a hand-back cannot clear. No
menu code moves: the held row renders whatever the derivation answers.

Derives P8 (a person-addressed stop whose line named no person's move was
a finding without its remedy; every surfaced line teaches the remedy it
wants), P2 (the cap is the person's bracket, and the bracket now names the
person's acts), P13 (no literal moves — the reason and the actor were the
table's row all along; the lines are driver feedback naming measured state,
0221's second renderer-owned class).

### D2 — The person's forced arm hands an exhausted step back

`reconcile(unit)`, the control-scope operation naming a unit: after its
booking (`reconcileDeadLetters(at, unit)`, exactly as 0287/0292 ruled it)
and behind no pending report of the unit (a booked report awaiting its
settlement is the settlement's own matter — 0339's answer stands), every
step id of the named unit that stands at the cap — `attempts(id) >=
MAX_ATTEMPTS` — is handed back, unless a live lease stands (refused as
before, P20), a share of that id landed (an id that landed is behind the
unit: `stepID`'s ordinals count landed shares, so that id is never derived
again), or the durable record reads the unit done (`unitCompleted`, the
sweeps' own predicate — declined by a line saying so: the completion is the
cap's other exit, and no step is left to hand back to). A handed-back
step's spent entries carry the ledger's new facet `handedBack: true` and
stop counting: `attempts()` reads the spent entries minus the handed-back
ones. The reply's line per step id — *`ℹ handed back <id> on <unit> — the
person's reconcile operation named the unit; <n> spent attempts return, the
step is claimable again`* — logged beside its siblings.

- *The person's act alone* (a): the unit-less `reconcile()` never restores;
  neither does the automatic sweep. The workflow halted at the person, and
  only the person's act resumes it.
- *Idempotent* (b): a second call finds the count below the cap and answers
  "nothing to reconcile"; the ledger's bytes stand. A later re-exhaustion
  is the person's call again — each restoration a person act, its line
  again in the op's journal (0346).
- *Refuses behind a live lease* (c): as 0287 ruled.
- *Kind-agnostic* (d): the cap is one count over one list; the hand-back is
  the same. Pinned for execute, verify, fix and distill — the four arms'
  lines; formulate, synthesize and audit share preview's arm and its line
  by construction.
- *The chain bounds untouched* (e): a step bound by the handover chain is
  never at the cap by count of its own id (the bound's id is the next
  ordinal, unspent) — `handBack` passes it by, and `reconcile` keeps
  answering the continuation's teaching.
- *Every surface agrees* (f): the next targeted claim of the restoring
  token's kind grants, on the serial floor and in the scoped tiers — D3.
- *P13* (g): the marker is a new ledger-entry facet, never an overload.
  `released` stays the holder's own act while live ("a released entry
  spends no attempt" — the holder's move, and a late heartbeat's
  `"no longer live (released)"` line would lie for a person's act); the
  reconciled receipt's `by` stays the booking's provenance and rides the
  wire as the late report's answer — a new value there would be a wire
  vocabulary act for a ledger fact no holder needs. The facet is the
  hand-back's whole persisted state (P6): no counter, no timestamp (P21 —
  no reader; the op's journal has the instant). The spec names it in the
  same change, under a ratchet arm.
- *The grant's `attempt`* (h): the ordinal under its step id — the spent
  entries the ledger holds for it, handed back or not — never reset. 0246
  D4 c defines the field as the unit's attempt count (observability); the
  one in-core reader, the formulation collect's first-attempt check, keys
  on `attempt === 1` meaning the first grant under the id — kept true by
  never resetting it; a restored step is a retry over prior output, the
  floor its second and third attempts had. A fourth grant reading
  `attempt: 1` over three entries the record keeps would be the number the
  ledger contradicts (P12, P18).

*Why the forced arm and not a new operation or a flag.* The field's
operators already read `reconcile {unit}` as the remedy at the cap; at the
cap the named unit was otherwise a dead end for that operation; the act is
the person's own (control scope, the unit named) and the reply names its
effect. A second operation or a request field would be a vocabulary act
(P13) for a shape whose consumer already speaks this one (P21).

Derives P2 (the wedge ends at a person-reachable act the wire names — the
workflow halted at the person, and only the person's act resumes it; no
automatic path restores), P3 (the exit keeps the independent verification
available instead of waiving it — the restored verify share is still a
different token's, and the completion stays the other exit), P5 (one
writer of the facet — the forced arm; one reader — `attempts`; one list,
two derivations, no counter), P6 (the hand-back is one mark on entries
already in the record; the count derived at every read; idempotent), P12
(a facet that is not `true` counts — conservative toward the cap; a unit
the record reads done is declined by a line, never promised a claim), P13
(a new facet with one meaning, the spec amended in the same change; nothing
overloaded), P18 (the entries stay in the plain-file record, their history
readable — the person's act visible as a mark, never a deletion), P19 (the
estate's ledgers: five verify leases and four fix/exec loops at three,
every one closed by hand), P20 (a live lease refuses; nothing destroyed),
P21 (built for the measured consumer — the operators already running the
operation; the counter, the timestamp and the new route declined).

### D3 — One derivation at the cap, and after the booking

**(a) A unit whose follow-up stands derives through its own history.** The
follow-up — a verification or a fix a unit's latest entry leaves standing —
was reached only through the unit's *reservation*: `select`'s no-candidate
arm answered the fresh-claim preview for a unit nothing reserved, and
`scopedDecision` handed `unitDecision` the reservation alone. A booked
lease reserves nothing, so the forced arm's booking — the taught remedy —
made a unit awaiting its verification read as a unit with no history.
Three seats, one rule: `unitDecision`'s own routing predicates are named
once (`pendingFollowUp`); wherever they say a follow-up stands on the
unit's latest entry, the arm and `scopedDecision` derive through
`unitDecision` with that entry as the unit's history — the grant, the
producer's `settled`, the cap's blocked — and where they say none, every
standing answer is byte-identical (P10). The follow-up derivations take
their "the unit's state is not mine" answer as a parameter (the lane's
`nextWithoutGrant` by default, the asking arm's own standing answer at the
arm): the unit the record completed keeps its honest no-step line. An
`execute` ask over a unit awaiting verification reads the reservation
path's own answer for that state (`wait/in-flight "The execute share has
advanced to verification."`) instead of a fresh share.

**(b) The cap stands before the same-token terminal.** `verification()`
checked `producer.holder.token === holder.token` first, so the producer
token read `settled` — "a different token performs the verification" —
over a unit no token could verify, and its menu carried 0344's row saying
the same. The cap check moves ahead of it: every token's claim and menu
read the cap's stop, addressed to the person. Below the cap 0344's row and
0273's terminal are byte-identical (pinned, untouched); the producer's
other claimable work still lists (0287's rule — the held row rides only
when nothing is claimable).

Derives P5 (one routing home — the predicates were duplicated by the two
new readers or named once; named once), P6 (the unit's history is the
ledger's own entry, read at the answer; nothing persisted), P12 (a flat
line that said "no step to claim" over a unit with a step to claim was a
clean-looking answer over a cause with a move; the fresh execute grant
over a landed unit was the verification waived silently), P13 (the
`settled` terminal keeps its single meaning — below the cap; no literal
moves), P3 (no execute share stands over a unit awaiting its independent
verification), P10 (the floors pinned: a unit the ledger does not know, a
unit whose latest entry leaves no follow-up, the completed unit, 0344's
row and 0273's terminal below the cap).

### D4 — The manual and the spec teach the exit

`prompts/executor.md` (the manual floor), one sentence in the Solo
worker's item 5: a `release` spends no attempt; a lapsed lease or a
`failed` report spends one, and at three per step the claim answers
`blocked attemptsExhausted` — the person's move: the person completes the
unit, or hands the step back with the `reconcile` operation naming it.
`docs/protocol.md` (prose alone — the seven fenced blocks byte-identical,
the ratchet green in both packages): the `release` bullet states what
spends an attempt; the reconcile paragraph names the forced arm's second
effect and points at the attempt-cap paragraph beside it — the cap's rule,
the stop every token reads, the person's two moves, the facet and the
ordinal, the unit-less sweep's refusal, the completed unit's decline, the
chain bounds' other class; the person's repertoire bullet names handing an
exhausted step back. The ratchets carry the lockstep: the manual-prompts
ratchet gains one coupling arm (the sentence, the remedy's one home and
its three call sites, the count's two readings, the hand-back's single
writer); the core protocol-doc ratchet gains one arm (the facet named in
the spec beside the coordinator's writer and reader).

Derives P13 (conscious lockstep — code, spec prose, manual, ratchets in
one change; the wire vocabularies unmoved), P15 (the manual is the manual
floor's carrier, bound by its ratchet; code authors no copy — the lines
are driver feedback naming measured run state, 0221's second
renderer-owned class), P8 (the manual and the spec state the rule the
lines enforce), P18 (the record's facet is a vocabulary item — a script
reading the ledger finds its meaning in the spec).

### D5 — The premise guard (0167)

**premises this ruling changes:** 0342's census row "attempts exhausted
(three failed shares, scoped)" — the forced arm **books** and the unit
stays blocked, its release column "the forced arm; or the completion":
books **and hands back**, the unit's step claimable again, the sibling
still freed. 0287/0292's letter of the forced arm — "the person's terminal
act for the states the record cannot evidence", its effect the booking
alone: widened at the cap (the booking, then the hand-back). 0344 D3's row
— "the unit awaits verification by a different token … addressed
`workflow` because nothing is the reader's to do": amended at the cap
(where something is the person's to do, and the row is the cap's);
byte-identical below it. 0249's cap sentence — "At the attempt cap, return
`blocked attemptsExhausted`": re-read and standing, its remedy now named.
0246 D4 f's cap sentence — "Every takeover books an attempt; the cap
bounds the flapping a lying or crashing holder could cause": re-read and
standing — the count is unchanged for every entry the person has not
handed back, and the person's act is the bracket the bound always
terminated at.

**Declined here.**

- *A new operation, or a request field on `reconcile`* (`restore: true`,
  a `POST …/restore`). The consumer already speaks this operation (the
  estate's control prompt, twice); a vocabulary act for a shape its reader
  has (P13, P21).
- *Restoring in the automatic sweep, or at the cap by itself.* The cap is
  the person's bracket (P2); a workflow that restores itself spends the
  bound 0246 D4 f ruled — three attempts against "a lying or crashing
  holder" — without a person's eyes.
- *Overloading `released`, or the reconciled receipt's `by`, as the
  marker.* One field, one meaning (P13) — D2 (g).
- *A persisted counter or timestamp beside the entries.* No reader (P21);
  the facet is the minimum (P6).
- *Resetting the grant's `attempt` to the spent count.* The number the
  ledger contradicts, and the formulation collect's first-attempt check
  misread — D2 (h).
- *Raising the cap, or making it configurable.* Not the defect: the cap
  held as ruled; what it lacked was an exit keeping the verification.
- *A lapsed lease spending no attempt.* The takeover's count is 0246 D4
  f's bound itself; the person's act returns it where the person judges.
- *A new reason literal or actor for the restored state.* The grant is
  progress; nothing is stopped after it (P13).
- *The chain bounds joined to the hand-back.* Another class (0168 D1) —
  the chain is the holder's escalation, ended by the person's documents.
- *`retryAfter` on the cap's menu row.* A person's move is not a poll
  (0308's own ruled defect).
- *The estate-side act.* None is owed beyond the daemon build (P16; the
  maintainer's instruction of 2026-12-03).
- *The `test/lanes.ts` comment interleave, the bridge's 30 s timeout, the
  `phases` key retirement.* Adjacent, outside this family — recorded under
  Residuals, untouched.

## Decisions

- **0342's census row is amended.** The forced arm at the cap books and
  hands back; the completion stands as the other exit. The sibling's
  release through the booking is unchanged and now pinned.
- **0287/0292's forced arm is widened at the cap.** Its letter — the
  person's terminal act for the states the record cannot evidence — gains
  the hand-back: the state the record evidences perfectly (three spent
  entries) and no automatic path could clear. The booking itself, the live
  lease's refusal, the sweep's two arms: unmoved, their suites green
  untouched.
- **0344 D3's row is amended at the cap.** Its rule — the settled
  derivation rides the held row — stands; at the cap the derivation is the
  cap's, and the row is the cap's. 0273's terminal stands below the cap
  and yields to the cap above it (D3 b).
- **0249's and 0246 D4 f's cap sentences are re-read and stand.** The stop
  and the count are as ruled; the line now carries the remedy P8 always
  demanded of it, and the exit the person's bracket (P2) always implied.
- **0308 is re-read.** The table addressed the stop right (`person`); the
  repertoire — "the document writes, the `clarify`/`transfer`/`reconcile`
  operations … closing a unit" — carried a move the ledger refused. Both
  now agree: the repertoire names the hand-back, and the operation performs
  it.
- **0168 D1 is re-read and stands.** The bound's terminal is the person;
  its line now names the person's two document channels. No restoration
  reaches it.

Derives P2, P3, P5, P6, P8, P10, P12, P13, P15, P18, P19, P20, P21 as
shown per decision, P16 (no lane, token or task of the field in code —
the fixture's names are the suite's own, the evidence in comments names
counts and classes alone). Tier touched is operating; no principle moves.

## The enactment

| The change | The test home |
|---|---|
| `capRemedy` at the three cap arms, `chainRemedy` at the two chain arms (D1) | `test/executor-attempts.test.ts` — every cap line exact, for the lost-lease and the failed-reported cap, the execute/verify/fix/distill kinds; the chain bounds' lines and the forced arm restoring nothing there — `test/executor-continuation.test.ts` (:1028, the standing pin extended); `test/executor-steps.test.ts` (:838, the pin tightened). |
| `Entry.handedBack`, `attempts`, the grant's `attempt` (D2) | `test/executor-attempts.test.ts` — the ledger on disk after the hand-back (the facet on exactly the spent entries, the receipts `reconciled/person-reconcile`), the grant's `attempt: 4` over three handed-back entries, the re-exhaustion's `attempt: 7`; the formulation collect's check untouched by the standing formulate suite. |
| `handBack`, the `reconcile` operation (D2) | `test/executor-attempts.test.ts` — the reply's lines (three reconciliations, then the hand-back's), the unit-less sweep restoring nothing, the second call, the live lease's refusal, the completed unit's decline (twice, the bytes standing), a later re-exhaustion; `../auto-server/test/ops.test.ts` — the operation over HTTP: the unit-less sweep, the named act, the facet, the second call. |
| The cap before the same-token terminal (D3 b) | `test/executor-attempts.test.ts` — the producer token's menu and every claim shape at the cap, before the forced arm and after it; `test/executor-holder.test.ts` and `../auto-server/test/executor-e2e.test.ts` untouched and green (0344's row, 0273's terminal below the cap). |
| The history at both seats, `pendingFollowUp`, the fallback parameter (D3 a) | `test/executor-attempts.test.ts` — the targeted claim after the forced arm's booking at the cap and below it, every ask (verify, fix, no kind, `execute`), on the serial floor and the doc tier; the fresh execute grant gone; the floors (a unit the ledger does not know, the completed unit's no-step line). |
| The manual (D4) | `test/manual-prompts-ratchet.test.ts` — the new coupling arm. |
| The spec (D4) | `test/protocol-doc.test.ts` (core and server) — the fenced vocabularies both directions, untouched and green; the new arm naming the facet beside its writer and reader. |
| The daemon's usage letter and README (D4) | `../auto-server/test/ops.test.ts` — the request vocabulary's standing 400s unchanged. |

## Residuals

- **0344's row on the scoped tiers** — it rides only when nothing is
  claimable for the token (the held row's rule, 0287); a producer token
  with a sibling unit claimable reads the sibling and no row about the
  outstanding verification. 0344's own residual, unchanged.
- **"The execute share has advanced to verification."** — preview's
  standing wording for a follow-up unit, said of a formulation or audit
  unit too. Pre-existing; its actor and truth stand. Trigger: a field
  record of the wording misleading a holder.
- **The grant carries no hand-back note.** After a restoration the wire's
  `attempt` reads four over a step whose spent count is one; the reason is
  in the ledger and the op's reply, not on the grant. No consumer measured
  (P21). Trigger: a field record of a hub misreading the ordinal.
- **Formulate, synthesize and audit at the cap** share preview's arm and
  its line by construction; execute and distill are the pinned kinds.
  Trigger: a field record at that arm for one of the three.
- **A parked fix share's targeted ask** keeps the arm's standing answer
  (the follow-up gate reads none there) while the untargeted path answers
  preview's in-flight wait — a standing difference of two surfaces, not
  touched. Trigger: a field record of the pair disagreeing to a holder's
  cost.
- **`test/lanes.ts`'s 0345/0346 comment interleave** — the manifest's
  prose interleaved by the integration merge; the rows correct, the lanes
  green. Not this family; untouched. Trigger: the next edit of that file.
- **The bridge's 30 s timeout, the `phases` key retirement** — outside this
  ruling's scope by the brief; untouched.

## Site-side

No estate-side act is owed for the code: on the first daemon build carrying
this change — the daemon is the person's to restart; its coordinator
workers load the working tree's source as they spawn — a step at the cap
answers with its remedy on every token's menu and claim, and the
`reconcile` operation the estate already runs hands the exhausted step
back. The lanes the field's ledgers showed at the cap are the person's
call: the operation naming the unit now returns the step (a verify share
still a different token's), or the completion closes the unit as before.
The field's own control prompt is the estate's; under the maintainer's
instruction of 2026-12-03 nothing there is this repository's to amend —
the tool-side answer is the code, the spec and the manual above. The
measurement's probes were the coordinator opened directly over temp
projects with a fake clock — no daemon, no port, nothing of the estate's
called or written; the field evidence is cited as the launching session
measured it.

## Measurement

Red on the committed coordinator (`a1081280a`), green after: the new
suite's ten tests run against the committed `src/executor-coordinator.ts`
— nine fail there, each at its first changed assertion (the menus and
claims at the cap, the hand-back's lines and facet, the scoped seats, the
fix and distill lines, the completed unit's decline, the arm's routing),
and the floor passes on both, as floors must. The probes, on the same two
trees: the brief's probe — before, the verbatim block above; after, the
cap's row on both tokens' menus, the cap's blocked with its remedy on both
tokens' claims, the forced arm's fourth line `handed back T-001 verify 1
on T-001 — …; 3 spent attempts return, the step is claimable again`, the
verifier's menu listing the verify claimable and the producer's 0344's row
again, and the verifier's claim granting `attempt: 4`; the serial-floor and
doc-tier probes — before, the fresh `T-001 exec 2` grant over the landed
unit (and the doc tier's menu advertising it); after, the verify grant
(`attempt: 2`) for a different token and the producer's `settled`.

Before the change, on the same tree: the core suite 1,914 tests across 115
files, the daemon 140 across 19, the CLI 141 with the standing skip across
3. After: the core suite passed 1,926 tests (1,914 + the new suite's 10 +
the two ratchet arms) across 116 files in two consecutive runs on the final
tree; the daemon suite 141 across 19 (140 + the operation's arm); the CLI
141 passed and 1 skipped across 3, untouched by the change; `tsgo --noEmit`
clean in the three packages; the documentation ratchets green (the
protocol-doc ratchets in both packages with the new arm, the
manual-prompts ratchet with its new arm, the lane manifest with the new
row, the served-channel ratchet, the import direction). The hand-back's
cost: one `persist` over the ledger per handed-back step id and one plan
read (`unitCompleted`) — nothing on any healthy path (P10).

## The record

The INDEX row (`plans/INDEX.md`, after 0348's):

```text
| 0349-the-attempt-limits-exit | Enacts the attempt limit's exit (measured 2026-12-04: the estate's executor sitting lost five verify leases unreported to the holder-mismatch class 0344 answered — baseline `T-345 verify 1` one attempt from the cap — and the fix loops f2fs `T-010`/`T-012`, erofs `T-089`, xfs `T-006` sat at three, every unit closed by hand without its share). Reproduced on the committed tree (`a1081280a`): three spent entries under one step id answered `blocked attemptsExhausted actor:person` with a line naming no remedy; the person's `reconcile` naming the unit — which the estate's control prompt already taught as the remedy — booked the dead leases and returned no attempt, the unit staying at the cap; the producer token's menu and `settled` detail promised a different token would verify; and the booking's wake re-granted the landed unit as fresh execute work (`T-001 exec 2`) to any token on the serial floor and in the doc tier's menu alike. The ruling: (D1) every cap line names the person's two moves — the completion, or the forced arm's hand-back — and the handover-chain bounds name the person's document channels, restored by nothing (`fixing`'s one line for two causes split); (D2) the forced arm, after its booking and behind no pending report, hands an exhausted step back by name — the step id's spent entries carry the ledger's `handedBack` facet and stop counting, the grant's `attempt` the ordinal under its id never reset, a completed unit declined by a line, the unit-less sweep and a live lease refusing as before, each re-exhaustion the person's call again; (D3) one derivation — the cap stands before the same-token `settled` terminal (every token's menu and claim read the cap), and a unit whose latest entry leaves a follow-up standing derives through its own history at `select`'s no-candidate arm and `scopedDecision` alike (`pendingFollowUp`, the routing's predicates named once); (D4) the manual's sentence and the spec's attempt-cap paragraph, the person's repertoire naming the hand-back. Declined: a new operation or request field, restoring in the sweep, overloading `released` or the receipt's `by`, a counter or timestamp, a reset `attempt`, raising the cap, a new literal, the chain bounds joined to the hand-back. Amends 0342's census row (the forced arm books and hands back), 0287/0292's forced-arm letter at the cap, 0344 D3's row at the cap; 0249's and 0246 D4 f's cap sentences re-read and standing with their remedy named. Residuals: 0344's row on the scoped tiers, preview's "advanced to verification" wording, the grant carrying no hand-back note, the three kinds pinned by construction, a parked fix share's two answers, the lanes manifest's comment interleave — each with its trigger | active-authority | P2, P3, P5, P6, P8, P10, P12, P13, P15, P16, P18, P19, P20, P21 | src/executor-coordinator.ts (`capRemedy`, `chainRemedy`, `spentEntries`, `attempts`, `pendingFollowUp`, `handBack`, `Entry.handedBack`, the `reconcile` operation, `select`'s no-candidate arm, `scopedDecision`, `verification`, `fixing`, `preview`'s arms), prompts/executor.md, test/manual-prompts-ratchet.test.ts, docs/protocol.md (prose), test/protocol-doc.test.ts, test/executor-attempts.test.ts (+ test/lanes.ts), test/executor-steps.test.ts (one pin), test/executor-continuation.test.ts (one pin), ../auto-server/src/ops.ts, ../auto-server/test/ops.test.ts, ../auto-server/README.md, AGENTS.md, plans/INDEX.md | (open — ships with the next release) |
```

The AGENTS.md navigation line (under "Executor protocol and daemon (the
pull path)", beside the holder mismatch's line):

```text
- The attempt limit's exit (the cap's lines name the person's two moves; the forced arm hands an exhausted step back; one derivation at the cap and after the booking) → `src/executor-coordinator.ts` + `prompts/executor.md` + `docs/protocol.md` (0349)
```
