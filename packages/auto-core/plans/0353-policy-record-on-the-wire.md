# 0353 — The policy record on the wire

Stage C3 of [0319](0319-prompt-spec-system-direction.md#stage-c--the-record):
every grant and the `ready` menu carry the record of the composition the
grant's prompt was rendered under — `policy` on every grant kind's wire step
and on the menu's two rows, the coordinator's own object passed through
untouched — so the execution-time composition, which exists nowhere else, is
readable on the wire and named in the share's commit as one composition.

Derives P5 (one record, one home: the identity home's `PolicyRecord` rides
the grant, the menu's rows and the wire as the same object — the serializer
and the menu pass it through, no projection, no second shape to keep in
sync; the spec defines the field once and names it at each surface, its
layer list written once as a machine-checked block), P6 (the rows derive
nothing: a claimable row carries the decision's own record — 0352 derived
one at every menu and dropped it — and a lease row reads the record the
ledger holds, never a re-derivation; nothing persists), P7 (the wire carries
grammar alone, layer names and hex the home resolved; the serializer
transforms nothing and judges nothing), P10 (the floor: a grant without a
record rides the wire byte for byte as before, every notice byte for byte,
and the two in-repo readers of the wire — the hub and the bridge — behave
identically over a record, pinned), P12 (no record, no key — never a null,
never a record of nothing: a lease the ledger holds from before the record
rides its row with the pre-ruling five keys), P13 (one additive field under
the `0.1` preview, landing in one lockstep with the spec, both protocol-doc
ratchets, the manual and its ratchet and the wire pins; no route, kind,
stage word or scope moves), P14 (the field is the daemon package's on the
wire — its serializer imports the record's type from the identity home
through the specifier and knows no resolution; the core's menu stays a data
structure and the core knows no wire), P15 (no template copy changes: the
one sentence is the manual floor's, the one definition the spec's), P18
(plain JSON on the wire carrying the same identities the share's commit
carries as `Auto-Policy-<Layer>` trailers — a holder answers "which content
is my brief rendered under" from the wire, a person from the repository
alone, with no special tooling), P19 (each paragraph below is measured: the
bytes of every kind's reply with and without the record, the size measure
against the serialized reply, the menu's bytes per row, the timings of six
interleaved series a side, the bound's headroom at the largest grant, red on
the unfixed tree, on fourteen of fifteen deliberate breaks of the code — the
fifteenth catching nothing — and on eleven red ratchet runs over nine edits
of the documents' sides, the trailer key's pin (the home's constant edited
on a scratch copy, red at both documents), the downgrade candidates'
sites), P20 (a lease row carries the claimed record and does not move when
the tree changes after the claim — a holder re-served its lease reads the
record it was briefed under; the lease rule itself is not enacted here, and
the downgrade wedge 0352 measured is re-docketed with its shape, not
enacted beside another ingredient), P21 (the machinery waits for its
consumer: no drift field, no comparison and no ledger gate ride this change
— the wire field lands with the readers it has, and C4 adds its comparison
beside these rows additively). Tier touched is operating.

Premises this ruling changes: none in letter — six standing rulings rest on
surfaces this change touches, each re-read here. **0280** (the spec as the
single source and its ratchet): stands — the ratchet's two arms widen as
0308, 0349 and 0350 widened them before, from enumerated route/kind/word
lists to the record's layer block (the core's `LAYER_ORDER`, read through
the specifier on the server side) and to the serializer's output, and the
spec gains a section whose block is machine-checked; the letter "every
future protocol change amends the doc in the same change" is enacted once
more. **0294** (the wire pins and the envelope): the
payload shapes `{ "build", "menu" }` and `{ "step" }` stand unmoved — the
reply-envelope paragraph gains a sentence naming the record under `step`,
and the serialization suite that is 0294's pin home gains the record's
per-kind pin; the `landed` floor and the budgetless follow-up clock stand.
**0296/0298** (the manual floor and its ratchet): the manual gains one
sentence verified against the live wire as 0296's letters were, and the
ratchet one coupling arm in 0298's both-sides form; the floor's file set and
its git-grammar prohibition stand. **0282** (the `ready` envelope's
letters): the `ready` and `heartbeat` letters name the record on the rows
they already describe; the envelope's shape stands. Its response-size
measure (`withAnswers`, "the wire envelope's shape governs") is measured
against the delivered reply below and is not exact — the residual difference
is stated there, and the comment's letter stands as the design intent it
always was. **0352**: its four C3-triggered residuals are discharged — the
menu's dropped records (carried now), the size measure's over-count (the
record rides the wire; what remains is named), the wire's absence pin (landed
inverted in the daemon's serialization suite), and the daemon downgrade
(measured and ruled below — re-docketed, not enacted); no letter of 0352 is
amended, so its row carries no amendment pointer. 0352's code comments that
the change made false — the grant's record "the core's alone", the wire
field "Stage C3's lockstep" — are corrected in this change.

## The ruling

**The field: `policy` on every grant kind's wire step.** An own property,
present exactly when the grant carries a record and absent otherwise — the
key itself, never a `null`. The value is the grant's record passed through
untouched: `{ "layers": { "<layer>": "<sha256>" } }`, the coordinator's own
object — the serializer returns the very object (`toBe`, not only
`toEqual`, pinned). A projection is declined: a flat layer→hex map would be
a second shape for every reader to keep in sync with the record's. One
helper in the serializer (`policyOf`) and six
spreads — the seven kinds ride six arms, verify and fix sharing one. The
floor is the pre-ruling wire byte for byte: an entry the ledger holds from
before the record (a lease in flight across a daemon built before plans/0352)
answers with no key, pinned at the serializer, on the real route and on the
menu's lease row. Every other field of every arm is untouched — `answerCursor`
included, a dead field the coordinator never sets since 0282 (Residuals).

**The menu's two rows.** Each `claimable` row carries the record of the step
a claim of that row would grant — the decision's own, which 0352 derived at
every menu and dropped; each `leases` row carries that lease's record read
from the persisted entry. The lease arm stays derivation-free: it returns
before any candidate is scoped, and the row is a property read off the
entry — pinned on the engine's own observer (no render event fires on
`ready` or `heartbeat` over a live lease, on the worktree tier and on the
serial floor; the claimable arm beside it is the control), and measured
(13.17 → 13.20 ms for `ready()` over one live lease, 13.37 → 13.18 ms for
its heartbeat, six interleaved series a side). A mode overlay written after
the claim moves the live composition — a fresh derivation names the
overlay's identity — and no live row: the lease row, the renewal and the
held lease's re-answered grant all carry the claim's record. `kinds` stays a
one-element tuple; `touches` rides as before; `waiting`, `pending` and
`types` are untouched; the menu's own five keys are pinned unmoved.

**No comparison on the wire.** Nothing here compares a recorded record with
a live one. 0319's "One rule binds them under pull" — the composition
identity recorded at a claim is compared at every later act of the same
lease, a difference surfaced to the holder and the menu — belongs to the
drift family: C4 lands it with one comparison home for every reader
(`status`, `driver-helper`, `fix` and the menu's lease rows), and a
comparison placed here first would be a second home by the time C4 lands.
This slice carries both sides' identities so C4 has its inputs — the
claimed record on the lease row and the grant, the live one on every fresh
claimable row — and the rows are shaped so a drift field joins a row
additively. The spec says so: "Nothing on the wire compares a recorded
record with a live composition."

**The wire version stays `0.1`; `build` is untouched.** An additive field
under the preview (0279's version ruling): no route, kind, stage word or
scope moves, and both ratchets pin the literal as before. `ready.build`
keeps naming the build — ordering is supplied by the build line and by Git
history (0319's "Identity is content-derived; ordering is supplied") — and
the content identity rides `policy`: the disposition row's two halves, each
on its own carrier.

**What carries none.** A wait, blocked or terminal notice carries no
`policy`: no brief is rendered for a notice, so there is no composition to
record, and the serializer drops a `policy` reaching such a step like any
field the arm does not name (pinned over the six notice shapes). A receipt's
evidence is the commit it names, which carries the same identities as
`Auto-Policy-<Layer>` trailers — `settled` names that commit and needs no
second copy. The menu's `pending` rows are notices' own shapes and carry
none.

**The spec: one definition, named at each surface.** A new section, "The
policy record", defines the field once — its ```protocol block the six
layers in the record's order, the only place the list is written in the doc
— with three letters: the shape and its floors (`policy`), where it rides
(every grant kind on `claim`, `brief` and a held lease's re-answer; the
menu's two rows), and what it is for (which content produced the unit; it
orders nothing; nothing on the wire compares it; no holder act depends on
it). The field is then named, never redefined, at each surface that carries
it: the reply-envelope paragraph, the `ready`, `claim`, `brief` and
`heartbeat` letters, the menu's lead-in, and — the record's other carrier —
the stage-words paragraph, where the commit's `Auto-Policy-<Layer>` lines
are said to be the grant's `policy` identities. The opening sentence's list
of machine-checked vocabularies gains the record's layers.

**The manual: one sentence.** In the solo worker's second item, after the
`landed` letter: a grant's `policy` — each `menu.claimable` and
`menu.leases` row's too — is the record of which content each layer of its
`prompt` was rendered under, the identities the coordinator's commit for the
share carries as `Auto-Policy-<Layer>` trailers; read it as a label, never
author it and never act on it; a grant carrying none was recorded before the
record existed and is worked the same. The holder's whole duty toward the
field is to read it; the absent key leans on the manual's standing letter
(unknown extra fields are additive, not an unknown protocol). The manual is
a runbook, not the spec's copy — the layers, the shape and the floors stay
in the spec.

**The lockstep: the ratchets' arms.** The protocol-doc ratchet, core arm:
the doc's layer block equals the identity home's `LAYER_ORDER` (both
directions), and the doc's sentence at each surface stands beside the
producers — the menu's two row constructions in the coordinator and the
grant's own property on every kind in the steps (`PolicyStamp`, counted to
`WORK_TYPE_IDS`). Server arm: the same layer block through the specifier,
and every kind of `WORK_TYPE_IDS` serialized with and without a record —
the key present and the very object with one, absent without. The
manual-prompts ratchet: the manual's sentence, the spec's definition and the
same producer anchors in one arm. The trailer key is pinned through its one
home in both ratchets: the spec's two `Auto-Policy-<Layer>` literals (the
receipt's evidence, the commit's carrier beside the stage words) and the
manual's sentence are asserted as `${POLICY_TRAILER_PREFIX}<Layer>` — the
constant imported from `src/policy-identity.ts`, never spelled in a test —
so a prefix change in the home is red at both documents (this slice's first
pass spelled the key in both ratchets; the review named it — the constant
moved on a scratch copy and both stayed green). The behavior lives in the
suites the arms name: the menu's rows in `test/policy-wire.test.ts`, the
serializer's per-kind shapes in `test/executor-wire.test.ts`, the real route
in `test/executor-e2e.test.ts`. The ratchets hold copy to producers, as the
corpus's ratchets do; they run no coordinator, and no row builder was
exported for them.

**The consumers in the two packages**, each measured or read:

| Consumer | Of a step or a menu | Disposition |
|---|---|---|
| the worker (`src/executor-worker.ts`) | builds the reply | Edited — the record rides every grant arm |
| the hub (`src/executor-hub.ts`) | reads a claimable row's unit and kinds, a lease row's pair and deadline, a grant's id, lease, kind, prompt and workspace | Additive — ignores the field; its structural types name no `policy`; pinned: the requests it sends over a record are the pre-record ones |
| the bridge (`src/executor-bridge.ts`, `src/ws-protocol.ts`) | relays the reply body as a record; the frame parse keeps the body's keys | Additive — ignores the field; pinned: a step-done frame round-trips with the record untouched |
| the daemon (`src/daemon.ts`) | re-serializes the worker's reply for HTTP (`JSON.stringify(body, null, 2)`) | Additive — an opaque record; the pretty-printing is the transport's overhead, measured under Measurement |
| the op journal (`src/op-journal.ts`) | nothing — it records the operations' printed lines; the executor routes are no operation | Not a consumer |
| `README.md`, `docs/daemon.md`, `test/docs-truth.test.ts` | the README's operations table names the payload keys `menu` and `step` alone; daemon.md names no menu, claimable row, step or trailer; the truth pins' needles are the idle window's | No sentence false or incomplete — untouched |
| `packages/auto` (read-only here) | neither code nor README reads the wire; the README names the shell's own commits' trailers, made without a grant | Untouched |

**The downgrade candidates, measured and ruled.** 0352's residual named C3's
lockstep as its trigger and two candidates: (W) the newer binary's read-back
witnesses accepting a share commit whose message lacks its `Auto-Policy-`
lines, and (G) a ledger-shape gate beside the wire version. Measured:

- *W's shape* — nine comparisons of a whole message stand in the core:
  `nestedWitnesses` (the booked nested roots' read-back, at `67e7f1a0c`
  :726–736), the lane share's booked landing (:1664–1665, "The lane share no
  longer matches the booked landing."), the share replay's head witness
  (:1682–1683), the nested root's missing-changes witness (:1971–1974), the
  hooked commit's own read-back (:2028–2032), the close-out replay (:2175–2176,
  "HEAD moved outside the booked task close-out."), the close-out's own
  read-back (:2246–2247) and the producer's settled witness (:2637–2638, "The
  recorded execute share no longer matches Git history.") in
  `src/executor-coordinator.ts`, and `provesLanding` in
  `src/executor-worktree.ts` (:138–140) — each reading `%P%n%T%n%B`, the
  close-out replay (:2175) among them, against a message recomputed through
  `shareMessage`, `message` or `laneLandingMessage`. The list is closed at
  those nine whole-message comparisons plus one shape witness: the
  synthesize construction's replay (:2068–2076) reads `%P%n%B` and
  judges shape alone — the parent line, the stage word through
  `driverStage`, the subject prefix `PLAN formulate` — so it already
  tolerates the lines and needs no change under W. W would be one helper in
  the identity home — the trailer grammar's — `witnessMatches(witness,
  expected)`: true when the strings are equal, or when the witness equals
  the expected with its `Auto-Policy-` lines removed; never when the witness
  carries lines of its own that differ. Its test home: a new describe in
  `test/policy-trailer.test.ts` — the downgrade replay (a record-carrying
  entry over a standing commit whose message lacks the lines: the replay
  books `landed`, the receipt's commit keeps its line-less message, the
  later close-out carries lines), a witness carrying different lines refused,
  the pre-record entry unchanged — beside the witness suites re-run
  (`executor-staged-replay`, `executor-head-move`, `executor-own-records`,
  the lanes'). The window it closes is A alone (an older binary's landing
  accepted on the newer's return); C — the older binary wedged by a commit
  carrying the lines — cannot be helped from the newer side, its witness
  being the older code.
- *G's reach* — read, not run: the ledger is read at the coordinator's open
  as an array of entries validated by shape, and an unknown key on an entry
  is ignored by every binary — exactly how 0352's record passes under an
  older one unnoticed. A gate is a marker the newer binary writes and every
  gate-carrying binary checks against the highest shape it knows; the
  estate's daemon (`9d10d6ace`, 0352's measurement) carries no such check,
  so the marker changes nothing on it and window A proceeds as measured. A
  top-level shape (an object where the array stands) would be refused by
  every older binary at its open — `Invalid executor progress record.`, no
  act served, the lane lost whole — a worse wedge than A. G reaches no
  binary already built; it could protect only a later shape between two
  gate-carrying binaries — a mechanism without a consumer today (P21).

The ruling: W is a settlement-witness change — another ingredient, touching
eight comparison sites and the landing's proof with a test home of its own —
and is not enacted here; it is re-docketed under Residuals with the shape
above so a follow-up plan is short. G is declined. The maintainer was shown
the wedge and the person's hand-completion remedy at 0352's landing, with
the witness tolerance offered as a standalone unit, and instructed that C3,
C4 and C5 proceed. A lane a downgrade wedges stays blocked for the person,
never corrupted, released by the person's completion of the unit in two of
the three measured windows (0352's measurements; the third, a staged
booking pending, its way through is the original pair's retry under the
newer binary).

**Declined.** A projection of the record (a flat layer→hex map; a copy of
the same shape); `policy: null` for no record; the record on notices,
receipts or the menu's `pending` rows; a drift or comparison field on the
lease row (C4's, with its one comparison home); bumping the wire version;
moving or widening `ready.build`; a comparison of the menu's claimed record
with the live one; an exported row builder or a coordinator inside the
ratchets (the corpus's ratchets hold copy to producers); retiring
`answerCursor` from the serializer (a dead field, another slice's
tombstone); a ledger version or shape gate (G); the witnesses comparing
modulo the lines (W); filling `docs/structure.md`'s missing executor rows
(0352's residual, its trigger unchanged — this slice indexes its part on the
policy identity row); amending the daemon's README or daemon.md (no sentence
false); a template copy change (none: the sentence is the manual's).

**Residuals, with their triggers.**

- *The witnesses compare whole messages* — W's shape above: a share an
  older binary lands from a record-carrying entry is refused by the newer
  binary on its return (window A of 0352's three). Trigger: the first daemon
  downgrade across 0352 over a live project, or the next change touching a
  witness comparison — whichever comes first; the follow-up plan needs the
  helper, its pins and the three tests and the suites named above.
- *The size measure against the delivered reply* — `withAnswers` equals the
  compact wire body for five kinds and over-counts verify and fix by 82 and
  85 bytes; every delivered reply is larger than the measure by its
  transport's overhead (under Measurement). Trigger: a client enforcing the
  bound on the body it receives, or the next change touching `withAnswers`
  or the daemon's reply serialization.
- *`answerCursor`* — a field of every grant arm's wire object that no
  coordinator has set since 0282 retired the answers paging; its
  `undefined` never serializes. Trigger: the next wire cleanup — its
  tombstone in one lockstep with the grant type.
- *The claimable row's absent arm has no live witness* — every derived grant
  carries a record (no grant derives without a current phase, and a rendered
  prompt reads its template through the engine, so the frame layer always
  resolves; measured: the row's unconditional key turned no test red). The
  arm is held by the ratchet's source anchor and by the serializer's and the
  lease row's floors. Trigger: a derivation that renders no frame (none
  known), or C4's rows.
- *The estate's site client* — outside this repository (plans/0294's field
  evidence names it) and not measurable here; the record is an extra field
  the manual's standing letter declares additive. Trigger: the estate's next
  field record.
- 0352's and 0351's standing residuals, unchanged: the frame following a
  loaded library (Stage D5), the unstamped assembly prose (Stage D),
  `docs/structure.md`'s missing executor rows.

## Category scope

The record family — the identity rule's record half (plans/0319 Stage C):
the wire field, the menu's rows, the spec's definition, the manual's
sentence, and the pins that hold them.

| Home | Disposition |
| --- | --- |
| `src/executor-coordinator.ts` | Edited — the `Menu` type's two rows carry `policy?: PolicyRecord`; `menu()`'s lease rows read the persisted record (the arm still returning before any derivation), its claimable rows the decision's own; the type import from the home. `claim`, `brief` and the heartbeat's renewal untouched — they already answer from the entry. |
| `src/executor-steps.ts` | Comment only — `PolicyStamp`'s header names the wire's carrier since this change. |
| `src/policy-identity.ts` | Comment only — the header names the wire's record beside the document's and the commit's. |
| `docs/protocol.md` | Edited — the `## The policy record` section (the layer block, the shape and its floors, where it rides, what it is for); the reply-envelope paragraph's sentence; the `ready`, `claim`, `brief` and `heartbeat` letters; the menu's lead-in; the stage-words paragraph's sentence on the commit's carrier; the opening sentence's list. |
| `prompts/executor.md` | Edited — one sentence in the solo worker's second item. |
| `test/policy-wire.test.ts` (+ `test/lanes.ts`) | New — every kind's claimable row against the claim that follows it; the row's exact keys; the lease row's record over a tree that moves after the claim; the lease arm's zero renders on both tiers; the ledger's old-shape floor. The manifest's row in the repo lane. |
| `test/protocol-doc.test.ts` | Edited — the layer block against `LAYER_ORDER`; the surfaces' sentences beside the two row constructions and the grant's own property on every kind. |
| `test/manual-prompts-ratchet.test.ts` | Edited — the policy arm: the manual's sentence, the spec's definition and the producer anchors. |
| `test/policy-trailer.test.ts` | Comments only — the wire's pin has its home now. |
| `test/executor-continuation.test.ts`, `test/executor-holder.test.ts` | Re-keyed — four exact row pins (three claimable, one lease) carry `policy` beside the pre-ruling keys, the moved-anchor discipline. |
| `docs/structure.md`, `docs/glossary.md`, `AGENTS.md`, `plans/INDEX.md` | The policy identity and manual floor rows; the record's term and its wire literal; the navigation line (the trailer line's stale clause corrected); this row. |
| `docs/principles.md`, `docs/releases.md`, `templates/`, `test/golden/**`, `test/helpers/census.ts`, `src/status.ts`, `src/driver-helper.ts`, `src/config-fix.ts`, `src/provenance.ts`, `src/sync.ts`, `plans/0319-prompt-spec-system-direction.md` | Untouched by ruling — C4's drift rows, C5's amendment, Stage D's seats; no template copy changes; no drift reader exists before C4 (P21). |
| `../auto-server/src/executor-worker.ts` | Edited — `policyOf` and its six spreads; the type import through the specifier. |
| `../auto-server/test/executor-wire.test.ts` | Edited — the per-kind pin (present and the grant's own object; the key absent without one; the other bytes identical), a partial record passed through, the six notices' floor. |
| `../auto-server/test/executor-e2e.test.ts` | Edited — one test through the real route: the menu's row and the grant one record, the lease row, the renewal and the brief the claimed record, the landed share's trailers the same identities, the next grant its own frame, and the old-shape ledger's floor. |
| `../auto-server/test/executor-hub.test.ts`, `../auto-server/test/ws-protocol.test.ts` | Edited — one additive pin each: the hub's requests over a record are the pre-record ones; a step-done frame round-trips the record untouched. |
| `../auto-server/test/protocol-doc.test.ts` | Edited — the layer block through the specifier and every kind's serializer output with and without a record. |
| `../auto-server/src/executor-hub.ts`, `src/executor-bridge.ts`, `src/ws-protocol.ts`, `src/daemon.ts`, `src/op-journal.ts` | Untouched — additive readers (the table above). |
| `../auto-server/README.md`, `docs/daemon.md`, `test/docs-truth.test.ts` | Untouched — no grant or menu shape described (the table above). |
| `packages/auto` | Untouched — read-only for this slice; neither its code nor its README reads the wire. |

## Measurement

Measured 2026-12-05 at `67e7f1a0c` before the change and on the working tree
after it, on one host (linux x64, bun 1.4.4, 90 processors, load average
8–10): the byte counts on each tree directly, the timings on two scratch
copies of the trees under one filesystem (`git archive` of the commit; a
copy of the working tree's two packages), one script importing each tree's
own modules.

- **The record rides the wire** (the daemon's real `wireStep` over the
  claimed grant of each of the seven kinds; compact bytes of
  `JSON.stringify({ protocol, step })`, with the record / the same grant
  with it removed): before — `policy` on no kind and the two columns equal
  (execute 6 409 / 6 409, verify 7 170 / 7 170, fix 3 690 / 3 690,
  formulate 6 735 / 6 735, synthesize 4 822 / 4 822, distill 6 511 / 6 511,
  audit 9 135 / 9 135) — the record dropped; after — on every kind, the
  five-layer kinds +396 (6 804, 7 565, 4 085, 7 130, 9 530), synthesize's
  four layers +323 (5 144), distill's three +248 (6 758): the record's JSON
  (386, 313, 238) and its key. The prompts themselves are the same bytes
  before and after (6 079 / 6 773 / 3 402 / 6 315 / 4 389 / 6 068 / 8 711).
  The after figures run one byte smaller throughout — the scratch
  directory's name one character longer in the "before" run.
- **The size measure against the serialized reply.** `withAnswers` measures
  the compact JSON of the core's grant under `{ protocol, step }`. After
  this change it equals the compact wire body exactly for execute, formulate,
  synthesize, distill and audit — the same key set, a difference of 0 bytes
  (the keys' order differs, which serializes to the same length). It
  over-counts verify by 82 bytes and fix by 85: the core's grant carries
  `title`, `index` and `budget` (fix: `head`, `title`, `budget`) which the
  wire's follow-up arm omits, and the wire adds fix's `round` — a difference
  that stood before this change (478 and 481 over a wire 396 smaller) and is
  not the record's. And it under-counts every delivered reply by the
  transport's own bytes: the daemon's HTTP body is pretty-printed
  (`JSON.stringify(body, null, 2) + "\n"`), 67–85 bytes over the compact
  body without a record and 135–161 with one; the WebSocket frame carries
  four envelope keys, 60 bytes. The measure is the coordinator's bound on
  its own grant — exact against the compact wire body for five kinds, never
  the delivered body's byte count.
- **The record's bytes on each transport.** Over HTTP the record adds 472
  bytes to a five-layer kind's reply, 389 to synthesize's four layers and
  304 to distill's three: the compact 396, 323 and 248, and 76, 66 and 56 of
  indentation and newlines.
- **The menu's rows.** A claimable row 93 → 489 compact bytes (+396; its
  keys `unit`, `title`, `kinds`, `touches`, then `policy`), 126 → 580 over
  HTTP (+454); a lease row 124 → 520 (+396; `step`, `lease`, `kind`,
  `deadline`, `attempt`, then `policy`), 145 → 599 over HTTP. Before, the
  claimable row carried no record at any width — 1, 2, 3 and 5 rows on the
  worktree tier, each 93 bytes — the record 0352 derived and dropped.
- **Cost** (medians of 21 per series, six interleaved series a side — the
  processes alternating, both trees on one filesystem; the median of each
  side's six, before / after): `ready()` over one claimable row on the
  worktree tier 54.67 / 54.60 ms (ranges 53.05–56.30 / 52.65–56.01); over
  three claimable rows 57.45 / 57.17 (56.41–59.47 / 56.94–60.17) — about
  1.4 ms a row before and 1.3 after, the derivation's own, unchanged; over
  the serial floor's one row 42.94 / 42.93; claim + release on the serial
  floor 85.18 / 87.00 (83.29–89.94 / 85.64–88.79 — the claim path is
  untouched by this change; +1.82 ms inside overlapping ranges is the
  series' noise); `ready()` over one live lease 13.17 / 13.20
  (12.76–13.57 / 12.48–13.32); its heartbeat 13.37 / 13.18 (12.96–13.71 /
  12.75–13.78). The rows' new field adds no derivation: the claimable row's
  record was 0352's derivation, the lease arm reads the ledger. The menu's
  lease arm holds one row at most — a holder's second claim answers its held
  lease (measured: the second claim under one holder answered `lease-held`).
- **The bound's headroom.** The largest execute grant the bound admits, by
  bisection over the unit document's padding: a body of 255 324 bytes passes
  with the measure at exactly 262 144 — the bound itself, the check being
  `>` — and one byte more is refused. Before, the wire then carried 261 748
  bytes of it (the record dropped); after, 262 144. The record is 386 bytes
  of the bound, 0.147 percent (396 with its key, 0.151). The largest prompt
  in the measured fixtures is the audit grant's 8 711 bytes (9 530 measured,
  3.6 percent of the bound); 0352's formulation fixture, the suites' largest
  at 15 223, measures about 15.9 KB — six percent, ninety-four percent free.
  At the bound the delivered HTTP body would be 262 293 bytes by the
  measured 149-byte overhead of an execute reply — 149 over the nominal
  256 KiB, the pretty-printing alone (Residuals).
- **Red on the unfixed tree**: `test/policy-wire.test.ts` 5 fail, 1 pass
  (`error: T-001: the row carries a record`, `Received: undefined`; the
  row-shape pins `- "policy"`); the daemon's wire pin `error: execute`,
  `Expected: true`, `Received: false`; the end-to-end pin, over the changed
  menu and the unchanged serializer, `expect(step.policy).toEqual(row.policy)`
  with `- { "layers": { … } }` against `+ undefined` — the two halves
  meeting on the real route. The ratchets, both directions: the final code
  over the baseline spec — core `docs/protocol.md carries no "## The policy
  record" section`, server the same; the final spec over the baseline
  producers — core `Expected to contain: "touches?: readonly string[];
  policy?: PolicyRecord }[]"`, server `error: execute`; a layer line
  removed from the block `- Expected - 1`, one added `+ Received + 1`, a
  layer removed from the home `+ Received + 1`; the heartbeat letter's
  sentence removed `Expected to contain: "rows carrying each lease's claimed
  `policy` (under The policy record)"`; one kind's arm dropping the record
  `error: distill`. The manual's arm: the manual without the code `Expected
  to contain: "...(step.policy !== undefined ? { policy: step.policy } : {})"`,
  the code without the manual `Expected to contain: "A grant's `policy` —
  each `menu.claimable` and `menu.leases` row's too — …"`.
- **Red on fourteen of fifteen deliberate breaks of the code** — the
  fifteenth catching nothing — on scratch copies (the real tree for the
  end-to-end's, restored after each): the menu — the
  claimable row dropping its record (4 fail), the lease arm's return removed
  (1 — the worktree tier; on the serial floor the lease wait short-circuits
  the decisions before any render), the lease row's key unconditional (1),
  its mode identity moved (3), the claimable row a flat map (1), the lease
  row `policy: null` (1); the claimable row's key unconditional turned
  nothing red — the absent arm with no live witness (Residuals); the
  serializer — one arm dropping the record, the key unconditional, a
  projection, the record dropped, a null for none, a notice carrying it
  (each 1 at the wire pin); the end-to-end under the record dropped, the null
  and the unconditional key (each red) and under the projection and the
  distill arm (green by design — the first deep-equals, the second a kind
  this route does not exercise; the wire pin's `toBe` and loop catch both);
  the bridge's parse stripping the key (`error: a grant carrying its
  record`); the hub refusing a lease row that carries one (`error: The
  executor lease expired or disappeared.`). And **eleven red ratchet runs
  over nine edits of the documents' sides**, two of them read by both
  protocol-doc ratchets: the baseline spec over the final code (core 2 fail,
  server 1), a layer line missing from the block (core, server), one added
  (core), a layer missing from the home (core), a surface's sentence removed
  (core), the final spec over the baseline producers (core) and the baseline
  serializer (server), the final manual over the baseline producers and the
  baseline manual over the final code (the manual's arm). Every new test is
  red somewhere.
- **The trailer key's pin, shown at this slice's review.** The ratchets as
  first written spelled `Auto-Policy-<Layer>` in their own text; the home's
  constant edited on scratch copies (`POLICY_TRAILER_PREFIX` `"Auto-Policy-"`
  → `"Auto-Comp-"` in `src/policy-identity.ts`, the documents
  standing) left them green: 35 pass, 0 fail across
  `test/protocol-doc.test.ts` and `test/manual-prompts-ratchet.test.ts`. The
  same edit over the ratchets as landed: 33 pass, 2 fail — the manual's
  anchor `Expected to contain: "the identities the coordinator's commit for
  the share carries as `Auto-Comp-<Layer>` trailers"`, and the core arm's
  first literal `Expected to contain: "carries the same identities as\n
  `Auto-Comp-<Layer>` trailers (under Share stage words)"`; its second
  literal reached once the first is amended to the new prefix (10 pass, 1
  fail — `Expected to contain: "that grant's\n`Auto-Comp-<Layer>` lines
  — one per layer of the grant's `policy` record"`). A probe over the
  same copy evaluates the three literals through the constant: all three
  found under the standing value, none under the edited one. A break of the
  code's side read by both ratchets — two red ratchet runs over one edit,
  taken after the fifteen and the nine above and outside their counts. The
  cost: the manual's ratchet, a `unit`-lane file that read sources as text
  alone until now, imports the identity home for the constant — its file
  alone 38–43 ms against 29–32 before (one filesystem, five runs a
  side); the unit lane's gate 878 pass, 0 fail, 1.43 s of its 5 s budget.
- **The downgrade candidates**: W's nine sites and G's reach read in the
  sources at `67e7f1a0c` as "The downgrade candidates, measured and ruled"
  lists them; the three windows and the person's remedy are 0352's
  measurements, not re-run here.
- **The suites**: auto-core `bun test` 2,004 pass, 0 fail, 120 files (was
  1,995 across 119; + 9: six in `test/policy-wire.test.ts`, two in
  `test/protocol-doc.test.ts`, one in `test/manual-prompts-ratchet.test.ts`;
  none lost), serial 137.7 s; `bun run test` — the package's own
  `--parallel` script, run alone — 2,004 pass, 0 fail, 120 files, 18.3 s
  (16.2 s on the run before this document landed — the same code
  to the tests; re-run after the review's edits, the trailer key's pin
  adding assertions and no test: 2,004 pass, 0 fail, 120 files, 15.7 s);
  `tsgo --noEmit` clean in the three packages (auto-core again after the
  pin); auto 141 pass, 1 skip, 0 fail (unmoved) and auto-server 147 pass, 0
  fail, 19 files (was 142; + 5: one each in `executor-wire`,
  `executor-e2e`, `executor-hub`, `ws-protocol`, `protocol-doc`); the
  import-direction, lane-manifest, composition-census (the inventory
  unmoved), protocol-doc (core and server), manual-prompts, docs-truth,
  config-reader, eof-rule and constitution ratchets green; `git diff --stat
  -- test/golden` empty.
