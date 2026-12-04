# 0344 — The holder mismatch names its move: an act under another token over a live lease answered the family's workflow wait (four unreported verifications, 7.52M child tokens) — the executor-addressed answer, the refused renewal's menu row and the producer token's menu, enacted

Status: **ruling 2026-12-04, enacted the same day on the maintainer's
word.** The estate's executor sitting 32 (2026-12-04, a hub driving twelve
lanes over the pull protocol): an unattended hub claimed four `verify`
grants under one token — the verifier connection — on each lane's verify
channel, and sent every `report` under another (its shell helper defaulting
to the executor connection when the connection argument was absent). The
coordinator's holder check (`sameHolder` — the token AND the channel)
failed, and the report arm answered, for a live lease:

```
wait/lease-held actor:workflow retryAfter:2
  "Lease held by channel <lane>-ver until 2026-12-04T12:19:59.900Z."
```

— the channel named the sender's own; the token, the only difference, the
one thing not named; and `actor: workflow` beside `retryAfter: 2` the
taught move "wait and retry". The hub's watch heartbeated under the right
token (its leases file named the right connection), so the leases stayed
live and the refusal never cleared. The hub concluded "the verify-kind
report route is broken — three for three", built theories of a stale
module, a misrouted daemon and lost ledger bookings, read one already-settled
pair re-reported under the wrong token — answered with the lane's live
verify lease, the idempotent receipt's wrap met by the lane selection — as
proof of misrouting, and a needless operator kill followed
(`DELETE /runs/<id>`). Cost: four verify shares left unreported — baseline
T-345 (1.92M child tokens, 6.5 min), igb T-081 (0.99M, 8.9 min), btrfs T-015
(2.71M, 12.7 min), overlayfs T-032 (1.90M, 13.3 min): 7.52M child tokens —
and each lapsed lease a spent attempt against the three-attempt
verification limit. The manual (`prompts/executor.md`) never said the holder
is the token-and-channel pair or that an act under another token is
answered as a foreign lease rather than an error; `docs/protocol.md` pinned
`wait lease-held → workflow` as the family default. Every answer below was
reproduced on the committed tree (`0b6f9f8a7`) before any change (P19); the
candidates declined are named, the arms left as they were are residuals
with their triggers.

## The mechanics, re-derived

**The code at `0b6f9f8a7`** (src/executor-coordinator.ts):

- `sameHolder` (:245) — `a.token === b.token && a.channel === b.channel`.
  The holder of a grant is the pair; the token alone never decides it.
- `leaseWait` (:2028) — `{ kind: "wait", reason: "lease-held", actor:
  "workflow", deadline, detail: "Lease held by channel <the holder's
  channel> until <ISO>." }`. Designed for a lane another channel holds; on
  the field's shape (one channel, two tokens) the channel it names is the
  sender's own.
- `report` (:2630) and `release` (:2620) — `!sameHolder → live ? leaseWait
  : withoutGrant(select)`. `brief` (:2589) — a live lease under another
  holder → `leaseWait`. Three arms, one constructor, the family default.
- `heartbeat` (:2606) — `!requested.has(entry) || !sameHolder(...) ||
  !live(entry, at) → return entry`: a requested pair the token does not
  hold is skipped without a word, the request answering 200 with a menu
  that merely lacks the lease.
- `menu` (:2149–2201) — the derivation loop keeps the grants and the
  `wait`/`blocked` steps (0287's held row rides the first of those when
  nothing is claimable); `settled` — the step `verification` (:2252)
  answers the producer's own token over its landed share, "a different
  token performs the verification" — is neither, and falls through.
- `attempts` (:2038) — every non-released entry carrying the step id; the
  verification guard (:2271) counts lapsed leases against `MAX_ATTEMPTS`
  (3, :241).
- The wire (`../auto-server/src/executor-worker.ts`, `wireStep` :78–82) —
  `retryAfter: 2` stamped on `actor === "workflow"` alone; `deadline`
  never rides. An executor-addressed wait already renders without it
  (`../auto-server/test/executor-wire.test.ts` :58).

| State (measured on an export of `0b6f9f8a7`, the new suite run against it) | The answer before | After the change |
|---|---|---|
| `report` under another token on the claiming channel, live lease | `wait/lease-held actor:workflow "Lease held by channel lane-ver until …"` — `retryAfter: 2` on the wire | `wait/lease-held actor:executor "Step T-001 verify 1 is held by a different token on channel lane-ver until …. A grant's holder is the token and channel that claimed it: send this act with that token and channel (ready's menu.leases lists the pairs your token holds)."` — no `retryAfter`; the lease whole under its holder, nothing booked, nothing landed |
| `release` and `brief` under another token | the same wait | the same answer; the same after a coordinator restart |
| the same token on another channel | the same wait | "…held by **this token** on channel lane-ver…" — the half that differs |
| `heartbeat` under another token | 200; `leases: []`; the lane's held row; the pair skipped in silence | 200; `leases: []`; `pending` opens with `wait/not-ready actor:executor "Lease T-001 verify 1 was not renewed: it is held by a different token on channel lane-ver until …. Send the heartbeat with that token and channel; ready's menu.leases lists the pairs this token holds."`; the ledger's bytes unchanged |
| `heartbeat` over a pair no longer live — booked, released, expired | skipped in silence | "…was not renewed: it is no longer live (its report is booked \| released \| it expired at <ISO>). Stop writing under it; …" |
| the producer token's `ready`, its share landed, the verify unclaimed | `claimable: [], pending: [], leases: []` | `pending: [wait/not-ready actor:workflow "T-001 awaits verification by a different token — this token's share ended, its evidence booked at <commit>; menu.leases lists the pairs this token holds"]` |
| the verifying token's `ready`; the claim answers (`settled`, the verify grant) | the verify claimable; 0273's terminal; the grant | byte-identical |
| the holder's own `brief`, `report`, `heartbeat` | the grant; the receipt; the renewed lease | byte-identical |
| a claim under another token (untargeted or targeted); a foreign channel on a lane another channel holds | the family wait, `retryAfter` on the wire | byte-identical — the floor (pinned), and the claim arm a residual |
| a dead pair under another token (`report`, `release`) | the lane's selection: the family wait over the lane's live lease | byte-identical — a residual |

## The ruling

The cause splits per site — 0308's own doctrine ("the field is authoritative
per answer"), never a vocabulary act: the reason stays `lease-held` (the
lease is held), the actors and the fenced table are byte-identical, and what
moves is the address, the letter and the menu. The field record is the
evidence for each decision below (P19).

### D1 — A non-holder's report, release or brief over a live lease answers the mismatch

A second constructor beside `leaseWait`, `holderMismatchWait(entry, sender)`:
`{ kind: "wait", reason: "lease-held", actor: "executor", deadline, detail }`
— `Step <id> is held by a different token on channel <channel> until <ISO
deadline>. A grant's holder is the token and channel that claimed it: send
this act with that token and channel (ready's menu.leases lists the pairs
your token holds).` The three arms' live halves read it; their stale halves
(`withoutGrant(select)` — the successor's routing) are untouched. The half
that differs is named — **a different token**, or **this token** when the
channel alone does — since `sameHolder` reads both. The channel is named as
`leaseWait` names it (the holder's, `"default"` when none); the token never
is — no value, no digest, no fingerprint (the security requirement family's
letter). `leaseWait` stands for what it was built for: a lease another
channel genuinely holds — `select`'s serial wait, `scopedDecision`'s,
`waitForSuccessor`, the menu's held row. No `retryAfter` rides the answer:
the worker stamps workflow-addressed waits alone, and the sender's move is
a resend, not a poll.

Derives P12 (fail loud: the refusal had been swallowed into a wait that
could not clear — a clean-looking answer over a cause with a move;
conservative under uncertainty: nothing guessed about which tokens the
sender holds, the pair's own channel stated and the remedy pointed at the
list of pairs the token does hold), P13 (the field authoritative per answer
— the split 0308's table itself provides; no literal moves, the fenced
blocks byte-identical and the ratchet green in both packages), P19 (the
estate's record: the four shares, the hub's verdict, the tokens and minutes
spent on a wait), P20 (in-flight work never destroyed — a foreign act
releases, books and expires nothing; the lease stays whole under its holder
and the sender is taught the move that lands the share it already did),
P8 (the line teaches its remedy — the claiming pair, and where the pairs a
token holds are listed).

### D2 — A refused heartbeat renewal is named

The renewal itself is unchanged — the same skip condition, the same window
and cap (0260). After it, every requested pair the renewal refused rides the
returned menu's `pending` as its own row, `renewRefusal` — one per pair (a
pair asked twice is one row): a live lease under another holder answers
`Lease <step> was not renewed: it is held by <a different token | this
token> on channel <ch> until <deadline>. Send the heartbeat with that token
and channel; ready's menu.leases lists the pairs this token holds.`; a pair
no longer live answers `… it is no longer live (released | its report is
booked | it expired at <ISO>). Stop writing under it; …` — the cause the
ledger's own fact, not a guess. The rows ride ahead of the person items
(gates, demands) — the request's own answer read first — in the menu's
standing wait-row shape (`kind`, `reason: "not-ready"`, `actor: "executor"`,
`detail`; no field added), addressed to the sender because the move is the
sender's: resend, or stop. An unknown pair still fails the request at
`lookup` ("never issued") — not widened to a row. The holder's own renewed
pairs carry no row; `ready` never carries one.

Derives P12 (the silent skip was a refusal swallowed — a 200 whose menu
merely lacked the lease; the field's hub read exactly that), P8 (each row
names its cause and its move; a dead pair names what ended it), P19 and P20
as D1 (nothing renewed under a foreign token; the holder's renewal
byte-identical, pinned), P13 (the standing literals — `not-ready` and
`executor` are the coordinator's own targeted-mismatch waits' — and the
menu's standing row shape; nothing added).

### D3 — The producer token's menu never reads empty while a verification stands outstanding

`menu()`'s loop gains the arm the `settled` step fell through: under the
held row's own rule (0287 — the first non-grantable derivation rides when
nothing is claimable), the derivation rides `pending` as `{ kind: "wait",
reason: "not-ready", actor: "workflow", detail: "<unit> awaits verification
by a different token — this token's share ended, its evidence booked at
<commit>; menu.leases lists the pairs this token holds" }`. Addressed
`workflow` because nothing is the reader's to do — the different token's
verification clears it — and `not-ready` because the unit is exactly that
for this token. The facts are the `settled` terminal's own (the unit, the
booked commit): the same derivation, rendered where the claim already
answered it, persisting nothing. The verifying token's `ready` still lists
the verify claimable; the claim answers are as they were — the producer's
`settled`, the verifier's grant (pinned). No `retryAfter`: a menu row never
carried one (the worker stamps step answers alone), and the standing held
rows never did.

Derives P12 (an empty `claimable` beside a silent cause was 0285's honesty
gap, met again on this surface), P6 (derived state — the row is the menu's
own `settled` derivation rendered; no state, no field, nothing persisted),
P8 (the row names the unit, the outstanding work and whose it is), P19 (the
empty menu measured on the committed tree and on the wire), P20 (the
verification stays the different token's — the row teaches no move that
would spend it).

### D4 — The documents

`prompts/executor.md` (the manual floor), one sentence in the Solo worker's
heartbeat item: "The holder of a grant is the token and channel that
claimed it: `brief`, `heartbeat`, `report` and `release` go out under that
same token and channel — a hub holding a producer's grant and its
verification holds two tokens, and an act sent under another token is
answered as a lease held by someone else, not with an error (plans/0344)."
The hub holding two tokens is 0248 D6's own consequence (verification is
token-distinct), stated where a hub reads. Beside it one clause corrected:
the regime sentence closed "…and a `wait` carrying no `retryAfter` is one of
these" (person or operator) — false of the executor-addressed waits 0308's
own field carries (brief's and report's workspace-creation retries, the
targeted-claim mismatches) and of D1's answer, for exactly the reader this
ruling exists to teach; it now reads "the `actor` field decides, never the
absence of `retryAfter` (an `executor` wait carries none)". `docs/protocol.md`
(prose alone — the seven fenced blocks byte-identical, compared): the
report, heartbeat, brief and release bullets state the non-holder answer
and the refused renewal's rows; the menu's `pending` bullet names the rows
that ride it; the prose after the addressing table records the splitting
cause, and the executor's repertoire its fourth move. The ratchets carry
the lockstep: the manual-prompts ratchet gains one coupling arm (the
sentence and the clause beside the producer's anchors), the protocol-doc
ratchets green untouched in both packages.

Derives P13 (conscious lockstep — code, spec prose, manual, ratchets in one
change; the vocabularies themselves unmoved), P15 (the manual is the manual
floor's carrier, bound by its ratchet; code authors no copy — the answers
are driver feedback lines naming measured run state, 0221's second
renderer-owned class), P8 (the manual states the rule the answers
enforce).

**Declined here.**

- *A new reason literal* (a `holder-mismatch` word). The lease is held —
  `lease-held` is true — and 0308's table already provides the split: the
  actor. A vocabulary act for a cause the standing pair carries exactly
  (P13, P21).
- *Naming a token fingerprint* (a digest prefix, a label). The token is
  the credential; the security requirement family's letter is the name or
  the reference, never a value or anything derived from one — and the
  sender needs no fingerprint: it needs to know the pair differs and where
  its own pairs are listed.
- *Failing the request with 4xx.* The request is well-formed; the lease is
  live under another holder. A 4xx is an error the hub would have shown its
  operator (the manual's rule), where the move is the hub's own resend —
  and the standing 400 for an unknown pair stays exactly that pair's
  failure (P8, P20).
- *A server-side change.* `wireStep`'s standing discipline renders all
  three answers — no retryAfter on an executor address, menus raw; no
  consumer locks a new shape (P21). The worker's file is untouched.
- *`retryAfter` on D3's row.* The menu's wait-row shape carries none and
  never did; adding a field for one row is a wire act with no reader.
- *Answering the claim arm and the stale-pair arm with the mismatch.* Not
  measured as the field's cause (the claim arm's wait names the lane's
  holder, the stale arm the successor's routing) and outside the decided
  arms; both are recorded below with their triggers.

**premises this ruling changes:** 0308's family default for this cause and
its manual regime sentence's closing clause; 0273's declined menu arm; 0287's
held-row enumeration; 0260's heartbeat letter (a refused renewal named, its
clock untouched). 0248 D6 and 0294's `not-ready` cause class re-read and
standing — restated under Decisions.

## Decisions

- **0308 is amended at this cause and in its manual clause.** "The table is
  the family default; the field is authoritative per answer — the splitting
  causes carry their literal at construction": standing as the table (the
  fenced block byte-identical, the protocol-doc ratchet green in both
  packages) and this ruling's own ground — the holder mismatch joins the
  splitting causes at the report, release and brief arms. The executor's
  clearing repertoire gains the sender's resend. The manual's closing
  clause — "a `wait` carrying no `retryAfter` is one of these" — keyed the
  regime on a field's absence; it keys on the `actor` field now.
- **0273's declined alternative arm is amended.** "Carrying the settled
  lease's booking on the menu for the stale holder … a second read surface
  for a fact the claim already answers, and one every holder would poll
  instead of claim; P21 beside it: no consumer beyond the claim path the
  terminal already serves": the consumer is measured — a hub reading `ready`
  per token over an empty menu. The row is no second surface for the booking
  fact: the claim still answers the `settled` terminal byte-identically
  (pinned), and the menu carries the same derivation in 0287's held-row
  shape under 0287's own rule. The poll-instead-of-claim concern is answered
  by the row's letter — it names no move but the different token's.
- **0287's held-row enumeration is widened.** "When the claimable set is
  empty, the derivation's first `wait`/`blocked` answer rides `pending`":
  the `settled` derivation joins the wait/blocked answers under the same
  rule and shape; beside them a heartbeat's refused renewals ride as the
  request's own rows. `ready`'s menu carries none when none stand.
- **0260 is amended in its heartbeat letter.** "Renew the listed leases":
  a listed pair the caller does not hold, or that is no longer live, was
  skipped in silence and is now named. The clock is untouched — the window
  and cap derive from the grant's budget as before, the holder's renewal
  byte-identical (the lease-clock suite green untouched).
- **0248 D6 is re-read and stands.** Verification is token-distinct; that
  is why a hub holding a producer's grant and its verification holds two
  tokens — the manual's sentence states the consequence, the rule moves
  nothing.
- **0294's `not-ready` cause class is re-read and stands.** The two new
  `not-ready` letters name their cause class and their remedy as the class
  requires.

Derives P5 (one constructor for the three arms, one row-builder for the
heartbeat, one derivation under the menu — the `settled` step the claim
already reads; the menu's standing row shape reused, no field), P6
(nothing persisted — the rows render the ledger's own entries and the
menu's own derivation), P7 (the causes named are ledger facts — which half
of the pair differs, what ended a lease; nothing judged), P8 (every surfaced
line teaches its remedy and its addressee — the manual's clause now keys
the regime on the field that carries it), P10 (the floors pinned
byte-identical — the holder's own acts, a foreign channel's wait, the
stale-pair arm, the claim answers, `ready` without refused renewals), P12,
P13, P15 and P19 as shown per decision, P16 (no lane, token or task of the
field in code — the fixture's names are the suite's own), P20, P21 (the
declined list, each with its reason; the standing shapes carry the answer).
Tier touched is operating; no principle moves.

## Category scope

The requirement family: **the holder identity on the executor wire** — who
may act on a lease (the token-and-channel pair that claimed it), and what
an act under another pair is answered. Its home-set, enumerated at ruling
time:

| Home | Carries | This ruling |
|---|---|---|
| `src/executor-coordinator.ts` — `sameHolder` | the holder's definition (token AND channel) | Untouched, consistent: the ruling's own predicate. |
| `src/executor-coordinator.ts` — `leaseWait` | the family default: a lease another channel holds | Untouched: `select`'s serial wait, `scopedDecision`, `waitForSuccessor`, the menu's held row keep it. |
| `src/executor-coordinator.ts` — `holderMismatchWait` | the non-holder's answer over a live lease | **Added.** |
| `src/executor-coordinator.ts` — the `report`, `release`, `brief` arms | the acts on a pair | **Changed**: the live halves read the new constructor; the stale halves untouched. |
| `src/executor-coordinator.ts` — `renewRefusal`, `heartbeat` | the renewal and its answer | **Added**, **Changed**: the refused pairs' rows; the skip condition and the clock untouched. |
| `src/executor-coordinator.ts` — `menu()` | the dispatch menu | **Changed**: the `settled` arm; the refused rows' parameter. |
| `src/executor-coordinator.ts` — `claim`, `select`, `verification`, `next` | the claim answers | Untouched: the claim arm's wait is the lane's (the family default); `verification`/`next` still answer 0273's terminal. |
| `src/executor-coordinator.ts` — the stale-pair arm (`withoutGrant(select)`) | the successor's routing | Untouched by ruling scope — a residual. |
| `src/executor-steps.ts` — `ACTOR_OF_REASON`, `ACTORS`, `WAIT_REASONS` | the vocabularies and the family table | Untouched, consistent: no literal moves (P13). |
| `../auto-server/src/executor-worker.ts` — `wireStep` | the wire rendering | Untouched, consistent: `retryAfter` on workflow-addressed waits alone (pinned), menus raw. |
| `../auto-server/src/executor-request.ts`, `executor-hub.ts`, `daemon.ts` | the routes | Untouched, consistent: the holder parsed from the bearer and the channel, the answers passed through. |
| `prompts/executor.md` | the manual floor | **Changed**: one sentence, one clause. `test/manual-prompts-ratchet.test.ts` **Changed**: one coupling arm. |
| `docs/protocol.md` | the standing spec | **Changed** (prose; no fenced block moved). |
| `test/executor-holder.test.ts` (+ `test/lanes.ts` row) | the behavior | **Added.** Eight tests: the three answers, the restart, the rows and their dead flavors, the producer's menu, the family default's floor, the channel-only letter. |
| `test/executor-steps.test.ts` | the standing executor suite | **Changed**: one pin tightened to the new address (:637). |
| `test/protocol-doc.test.ts`, `test/served-channels.test.ts`, `test/executor-wire.test.ts` (server) | the ratchets | Untouched, green: the fenced vocabularies, the served channels, the wire's retryAfter discipline. |
| `AGENTS.md` (one navigation line), `plans/INDEX.md` | the record | **Changed.** |
| The claim arm under another token | the lane's wait | **Deliberately deferred** — Residuals. |
| The stale-pair arm under another token | the lane's selection | **Deliberately deferred** — Residuals. |
| The hub's own helper (the estate's connection default) | the field's cause | Not the tool's (P16; the maintainer's instruction of 2026-12-03): the manual's sentence is the tool-side teaching. |

## The enactment

| The change | The test home |
|---|---|
| `holderMismatchWait`, the three arms (D1) | `test/executor-holder.test.ts` — the report, release and brief answers exactly (actor, no `retryAfter`, the channel named, the token never, the lease whole); the restart; the channel-only letter; the holder's own acts; the stale-pair floor. `test/executor-steps.test.ts` :637 (the tightened pin). |
| `renewRefusal`, `heartbeat` (D2) | `test/executor-holder.test.ts` — the refused pair's row ahead of the held row, the ledger's bytes unchanged; the holder's renewal with no row; the booked, released and expired flavors; the unknown pair still refused. |
| `menu()`'s `settled` arm (D3) | `test/executor-holder.test.ts` — the producer's menu, the verifying token's menu, the claim answers unchanged, the row's bound. |
| The floors | `test/executor-holder.test.ts` — the family default on the claim arm and the menu; the standing executor suites green untouched. |
| The manual (D4) | `test/manual-prompts-ratchet.test.ts` — the new coupling arm (the sentence, the clause, the producer's anchors). |
| The spec (D4) | `test/protocol-doc.test.ts` (core and server) — the fenced vocabularies both directions, untouched. |

## Residuals

- **The claim arm under another token** — an untargeted or targeted `claim`
  sent under the wrong token reads the family wait (`workflow`,
  `retryAfter` on the wire): the arm answers about the lane, not a named
  pair, and a lane the sender's own other token holds is indistinguishable
  there from one another channel holds. Measured on the committed tree and
  on the probe (unchanged by ruling scope). Trigger: a field record of a
  claim sent under another token read as a broken route.
- **The stale-pair arm under another token** — `report`/`release` over a
  dead pair under another token answers the lane's selection; this is the
  field's "already-settled pair re-reported under the wrong token came back
  naming the lane's live verify lease", read as proof of misrouting. D1 is
  the live arm; the dead flavor keeps the successor's routing. Trigger: a
  field record of the stale flavor misread.
- **The hub's helper** — the connection argument's default is the estate's
  own; the tool's answer is the manual's sentence and the named refusals.
  Trigger: a repeat of the class.
- **D3's row on the scoped tiers** — it rides only when nothing is
  claimable for the token (the held row's rule); a producer token with a
  sibling unit claimable reads the sibling and no row about the outstanding
  verification (the claim's `settled` terminal names it). Trigger: a field
  record of a producer token on a multi-unit tier reading its menu without
  the verification named.
- **The `settled` terminal keys on the token alone** (`producer.holder.token
  === holder.token`, 0273's pin: whatever channel) while the holder doctrine
  is the pair — a standing difference of two surfaces (a claim addresses no
  pair; an act on a pair does), not a defect. Trigger: none recorded; it
  stands as noted.

## Site-side

No estate-side act is owed for the code: on the first daemon build carrying
this change — the daemon is the person's to restart; its coordinator
workers load the working tree's source as they spawn — a hub's mis-tokened
act reads the move, a hub's `ready` under a producer token reads the wait.
The field's own cause is the hub's helper defaulting the connection; under
the maintainer's instruction of 2026-12-03 that is never this repository's
to amend — the tool-side answer is the code, the spec and the manual above.
The measurement's probe was a daemon of this worktree's own on a free port
over a throwaway data directory (stopped afterwards, the directory
removed); the estate's daemon was neither called nor signalled, and nothing
in the estate's directories was written.

## Measurement

Red on the unfixed coordinator, green after: the new suite's eight tests,
run against an export of `0b6f9f8a7` — six fail there (the three answers,
the restart, the rows and their dead flavors, the producer's menu, the
channel-only letter) and the two floors pass on both, as floors must.
Before the change, on the same tree: the core suite 1,882 tests across 111
files, the daemon 131 across 19, the CLI 141 with the standing skip across
3. After: the core suite passed 1,891 tests (1,882 + 8 in the new suite + 1
coupling arm) across 112 files in three consecutive runs, the last two on
the final tree; the daemon suite 131 across 19 and the CLI 141 across 3
(one standing skip), both packages untouched by the change; `tsgo
--noEmit` clean in the three packages; the documentation ratchets green
(the protocol-doc ratchets in both packages, the manual-prompts ratchet
with its new arm, the served-channel ratchet, the lane manifest, the import
direction — 53 tests across the five ratchet files; the executor family
214 across its 14). The probe, over the wire (`protocol: 0.1`), the field's act —
a verify lease claimed under one token on channel `lane-ver`, reported under
another on the same channel:

```
{"kind":"wait","reason":"lease-held","actor":"executor","detail":"Step T-001 verify 1 is held by a different token on channel lane-ver until 2026-12-04T13:35:29.563Z. A grant's holder is the token and channel that claimed it: send this act with that token and channel (ready's menu.leases lists the pairs your token holds)."}
```

— no `retryAfter`, no token value; `release` and `brief` the same letter;
the hub's `heartbeat` answering `leases: []` with the `not-ready` row
first; the holder's own heartbeat renewing with `pending: []`; a foreign
channel's claim still `{"kind":"wait","reason":"lease-held","actor":"workflow",…,"retryAfter":2}`;
the producer's `ready` after its share landed carrying the `not-ready`
`workflow` row with the booked commit; and the pair the verifier had just
reported answered "no longer live (its report is booked)". The predicate's
cost: string arithmetic over the requested pairs and the entries already in
memory — no read, no write (the rows render the ledger's own state).

## The record

The INDEX row (`plans/INDEX.md`, after 0343's):

```text
| 0344-the-holder-mismatch-names-its-move | Enacts the estate's holder-mismatch record (measured 2026-12-04 on the executor's 32nd sitting, a hub driving twelve lanes over the pull protocol): four verify grants claimed under the verifier connection on each lane's verify channel, every report sent under the default connection (the hub's helper defaulting to it when the argument was absent), and the coordinator's holder check (`sameHolder` — token AND channel) answering each with the family default — `wait/lease-held actor:workflow retryAfter:2 "Lease held by channel <the sender's own channel> until …"`, the channel named the sender's own, the token (the only difference) the one thing not named, wait-and-retry the taught move; the hub's watch heartbeating under the right token kept the leases live and the refusal unclosing — four shares left unreported (7.52M child tokens), each lapsed lease a spent verification attempt, a needless operator kill, and the hub's verdict "the verify-kind report route is broken". Reproduced on the committed tree (`0b6f9f8a7`) before any change: report, release and brief under another token the same workflow wait; a heartbeat under another token 200 with the pair silently absent; the producer token's `ready` over its landed share `claimable: [], pending: []` (the settled step falling through the menu loop); a lease another channel genuinely holds the same wait (the family default, standing). The ruling, the cause splitting per site (0308's own doctrine; the fenced table byte-identical): (D1) a non-holder's report, release or brief over a LIVE lease answers `lease-held` addressed `executor` — no `retryAfter` (the worker stamps workflow-addressed waits alone), the half that differs named (a different token, or this token on another channel), the channel as the family default names it and the token never; (D2) a refused heartbeat renewal rides the menu as a `not-ready` row per pair — a live lease under another holder naming the resend, a dead pair what ended it (its report booked, released, expired at the instant) — ahead of the person items, an unknown pair still failing the request; (D3) the producer token's menu carries the settled derivation as 0287's held row (`not-ready`, `workflow`, the booked commit named) while the verifying token reads the verify claimable and the claim answers stand; (D4) the manual states the holder pair (one sentence) and its regime sentence's closing clause — "a `wait` carrying no `retryAfter` is one of these" — keys on the `actor` field; the spec's prose the answers. `leaseWait` stands for a lane another channel holds. Declined: a new reason literal, a token fingerprint named, a 4xx, a server-side change, `retryAfter` on the menu row. Amends 0308's family default for this cause and its manual clause, 0273's declined menu arm (the consumer measured), 0287's held-row enumeration, 0260's heartbeat letter; 0248 D6 and 0294 re-read and standing. Residuals: the claim arm and the stale-pair arm under another token, the hub's helper (the estate's own), the row's reach on the scoped tiers, the settled terminal's token-only key — each with its trigger | active-authority | P5, P6, P7, P8, P10, P12, P13, P15, P16, P19, P20, P21 | src/executor-coordinator.ts (`holderMismatchWait`, `renewRefusal`, the report/release/brief/heartbeat arms, `menu`), test/executor-holder.test.ts (+ test/lanes.ts), test/executor-steps.test.ts (one pin), prompts/executor.md, test/manual-prompts-ratchet.test.ts, docs/protocol.md (prose), AGENTS.md, plans/INDEX.md | (open — ships with the next release) |
```

The AGENTS.md navigation line (under "Executor protocol and daemon (the
pull path)", beside the Stop addressing line):

```text
- The holder mismatch's answer (a report/release/heartbeat under another token names the move; the producer token's menu rides the settled derivation) → `src/executor-coordinator.ts` + `prompts/executor.md` + `docs/protocol.md` (0344)
```
