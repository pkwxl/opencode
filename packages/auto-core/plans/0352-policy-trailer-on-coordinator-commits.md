# 0352 — The policy trailer on every coordinator commit

Stage C2 of [0319](0319-prompt-spec-system-direction.md#stage-c--the-record):
every commit the coordinator makes over a grant carries the grant's
composition — the per-layer identities of the content its prompt was
rendered under — as `Auto-Policy-<Layer>` trailer lines beside `Auto-Stage`,
derived once at the claim and rendered from the persisted entry at every
settlement.

Derives P5 (one home renders both carriers: `src/policy-identity.ts` resolves
a composition's layers, holds the record and owns the todo's field grammar
and the commit's trailer grammar; one derivation, `grantPolicy` in
`src/executor-steps.ts`, keyed by a per-kind table; no seat resolves or
digests a layer for itself — a seat hands `message()` the lines the home
rendered), P6 (the record is derived from the resolved texts on disk at the
claim, once, and persists on the ledger entry; every settlement recomputes
its message from the entry, never from the tree — the tree may move under a
live lease; nothing beside the per-layer identities is stored, the
composition identity staying `compositionOf`, derived on demand), P7 (the
driver writes a trailer grammar alone, names and hex; which text a layer
resolved to is the render's and the loaders' own answer), P10 (a grant
without a record renders no line and its commits' messages are byte-identical
to before, pinned exactly; no prompt's bytes move, measured per kind; the
census inventory and the goldens unmoved; every commit made without a grant
untouched), P12 (a layer that resolved nothing is absent and a record of no
layer is no record — never a digest of nothing, never a line for an absent
layer; a tree changing under a derivation is waited out by the home's own
rule, 0351), P13 (six additive trailer names in one lockstep with their
pins; an entry the ledger holds from before the ruling settles with the
message it would have had; the wire's vocabulary untouched), P15 (no copy
changes: grammar over content the renders already resolved; the templates
unmoved), P18 (plain trailer lines in a git commit — greppable by layer,
readable with git's own `%(trailers)` parser and with no special tooling,
each value what `sha256sum` answers for a file-backed layer), P19 (each
paragraph below is measured: the engine calls of every kind's claim, each
identity recomputed from its documented derivation, the table pinned against
the prompts' bytes, the claim path's cost before and after, the bytes a
trailer adds, the wire's serializer, red on the unfixed tree and on
twenty-three deliberate breaks, the three downgrade windows), P20 (a lease in
flight across a daemon built from this tree and one built before it: the
old-shape entry settles byte-identically, and a lane a downgraded daemon
wedges is blocked for the person, never corrupted, and released by the
person's completion of the unit in two of the three measured windows —
measured, a residual with its trigger), P21 (the record carries what this slice's consumer reads:
the wire field and the drift rows are the later slices'; no list of trailer
keys stands without a reader; no flag skips the menu's derivations). Tier
touched is operating.

Premises this ruling changes: none in letter — five standing rulings rest on
surfaces this change touches, each re-read here. **0053 D21** (`message()`
gains an optional body between the subject and the trailers): an optional
sixth parameter stands beside it, absent by default, the floor pinned byte
for byte. **0173 D2** (the trailer block is the last paragraph, witnessed
when every line is `Key: value`): the new lines are that shape — the
hyphenated key inside the reader's class — parsed beside `Auto-Task`,
`Auto-Stage` and `Auto-Nested`; pinned red on a reader that refuses the
hyphen. **0281** (the landing through `constructFormulation` under
`phase-synthesize`, the record's `Floor-Digest`/`Prefix` carried through
from the booked floor, never recomputed): the record gains `commitPolicy`,
lines of a DIFFERENT composition — the grant's; the floor's fields are
untouched. **0279/0280** (the wire at `0.1`, additive under the frozen
protocol): no wire byte changes; the ledger entry gains an optional field
under no version gate, and a daemon downgrade across the change is measured
under Residuals. **0351**: its "first consumer" sentence — the coordinator's
first consumer of the home is C2 — is enacted here; its residual "the
renderer-owned assembly prose unstamped — trigger: Stage D's slot table, or
C2's trailer carrying the build identity" is re-read — the trailer carries
the grant's per-layer record and no build identity (the direction keeps
`build` on the `ready` envelope, reaching no document and no commit), so
that trigger is not raised and Stage D's slot table remains the residual's;
its `Policy-Unit` letter, "no field anyone writes", stands — the commit, not
the document, is where the unit layer is named.

## The ruling

**The grammar: one trailer line per layer.** `Auto-Policy-Frame:`,
`Auto-Policy-Intent:`, `Auto-Policy-Mode:`, `Auto-Policy-Phase:`,
`Auto-Policy-Round:`, `Auto-Policy-Unit:` — after `Auto-Stage`, before the
`Auto-Nested` lines, in `LAYER_ORDER`, each carrying the full sha256 of its
layer's resolved text exactly as the todo's stamp carries it for the same
text, and each absent when its layer resolved nothing. 0351's reasons for
one field per layer are a trailer's too: a person greps a layer by name
(`git log --format='%h %(trailers:key=Auto-Policy-Mode,valueonly)'` names
every commit made under one mode text); no truncation rule is kept in sync
between the document and the commit; a file-backed layer compares with
`sha256sum` directly. `Auto-Policy-` is the direction's own word for the
record's commit carrier ("a trailer … a sibling of the `Auto-Stage` family";
`policy` on the wire). Every layer rides here, the unit's included: a
commit is not the unit's document, so it can name it — the one layer 0351
could not stamp. The lines follow `Auto-Stage` at once — the direction says
beside it — so the stage and the composition read as one record, and the
nested roots' alignment record closes the block as every commit before this
ruling has it (its readers scan for their own key line-wise). `message()`
takes the lines as plain lines: git.ts is a low layer and imports nothing of
the engine or the home (the import-direction ratchet), so `policyTrailerLines`
in the home renders them and the caller hands them over. Additive (P13): a
grant without a record renders no line and its commits' messages are
byte-identical to before — an entry the ledger holds from before the ruling
(a lease in flight across a daemon upgrade, P20), a composition that
resolved no layer (P12). The block's readers are unmoved (0173 D2):
`trailerBlock` parses the new lines, `driverStage` answers the stage,
`taskFirstCommit` the task, `nestedShasAt` the alignment record, and git's
own `%(trailers:key=Auto-Policy-Unit,valueonly)` the unit's identity.

**Derived once, at the claim; rendered from the entry at every seat.** A
grant's composition is its prompt. The record is derived where the grant is
— the two derivation routes, `readExecutorPreview` (execute, formulate,
synthesize, distill, audit) and `readExecutorFollowUp` (verify, fix) — at
the derivation a claim is granted from, and it rides the grant object into
the ledger entry at the claim (`claim` spreads the derived grant; nothing in
the claim changed). Every commit the coordinator makes over the grant
renders its lines from the persisted entry: `policyTrailerLines(grant.policy)`
at the seat, never a re-derivation. Two reasons. The tree may move under a
live lease — a person amends the mode inside a report window (0339's landing
base), a prompt library is replaced — and the commit must name the
composition the holder was actually briefed under, not the one standing when
the work landed. And the settlements' witnesses recompute the message: the
booking's `%P%n%T%n%B` witness, the verification's, the lane landing's proof
(`provesLanding`) — a witness over a moving derivation would refuse a share
that landed well (pinned red: a re-derivation at the settlement turns
three tests red, one of them the 0339 amendment's). `brief`,
`grantCheckout` and the heartbeat answer from the same entry — a holder
re-served its lease reads the claim's record, never a fresh one's (pinned:
a mode overlay written after the claim moves the live mode's text, and the
brief still answers the claimed record).

**Where the record attaches.** On the step, as `policy?: PolicyRecord` —
the seven grant kinds of `ExecutorPreview` and the two follow-up previews
(`PolicyStamp`), an own property present exactly when a layer resolved. The
ledger entry is `{ grant, holder, base, issued, …, booking }`; the grant is
its first field, so the record persists with no change to the entry's shape
and no second field beside the grant (P5: the record is the grant's own).
The core's alone until C3: the daemon's serializer (`wireStep`) builds each
kind's fields by name, and none of them is `policy`.

**What each kind binds** (0319's layer list, ruled per grant kind; each
row measured — see Measurement):

| Kind | The prompt's own render(s) | frame | intent | mode | phase | round | unit |
|---|---|---|---|---|---|---|---|
| execute | `whole` + five texts | bound — the six calls' texts | bound — the pack file | bound — the mode file | bound — the type's entry | absent — no round document reaches the whole-task prompt | bound — the unit's body |
| verify | `wrapup` + six texts | bound | bound | bound | bound | absent — same | bound |
| fix | `fix` + three texts | bound | bound | bound | bound | absent — same | bound |
| formulate | `whole` + five texts | bound | bound | bound | bound | absent — the floor todo's sources reach the document, not the prompt | bound — the formulation unit's body |
| audit | `whole` + five texts | bound | bound | bound | bound | absent — same as execute | bound — the close-audit unit's body |
| synthesize | `formulate-synthesize` + the duty paragraph | bound | bound | absent — the render carries no mode text | bound | bound — the brief's sources, by path | absent — the brief names the unit's path and carries no document of it |
| distill | `phase-handover` + one text | bound | bound | absent — same | bound | absent — no round document in the brief | absent — the unit is the phase, phase-shaped; no task document exists |

The table is one constant, `GRANT_BINDS` in `src/executor-steps.ts` — which
kinds render under the round's mode, which hand the prompt the unit's
document, which bind round documents — and every other layer is every
kind's: each renders under the pack and under the phase type's entry, and
each has a frame. It is pinned twice: against the prompts themselves (the
record names the mode exactly when the prompt carries `mode.exec`'s text,
the unit exactly when it carries the unit's body, the round exactly when it
carries a round document — a round brief standing in the tree binds nothing
by itself), and by recomputation (each identity rebuilt from its documented
derivation outside the code under test).

**Each layer's text, for a grant.** 0351's definitions stand; three are
ruled here for the grant's shape.

- *frame* — the library texts the prompt's OWN render read: the template
  and every partial it reached, off the engine's events, collected where the
  render happens (`collectRenders`, synchronous alone). The follow-up kinds
  render an execute step ahead of their own — the follow-up flag's refusal
  carrier (0276), discarded — and that render is NOT in the frame: the
  bracket wraps the kept render alone, so a verify grant's frame is the
  wrap-up's and differs from the execute grant's (pinned). A parked unit's
  execute grant carries the park-release note's render (`parkReleaseNote`
  hands its events to the caller's accumulator) — the note is part of the
  prompt the holder receives. The synthesize grant's frame joins the
  assembly's renders that reach the brief ahead of its template — the duty
  paragraph's and, capped, the prior-round digest's index form
  (`SynthesisAssembly.frame`, collected where each happens) — and not the
  snapshot's floor render, which reaches no brief. That list is in the
  assembly's render order, the block before the duty paragraph: 0351's
  read order and the floor's own composition order in
  `readFormulationBaseInput`. It is not the order the brief displays them
  in — the template shows the duties before the sources, the digest block
  the last source; the frame names what the composition read, in the order
  it rendered it.
- *unit* — the unit's document as the composition hands it: `task.body`,
  the text the task block renders (the document minus its title line, field
  block and terminator). Not the whole file: that is a second read of the
  document for bytes the prompt never carried, and the record names the
  composition the prompt was rendered under.
- *round* — the synthesize brief's sources, named as the brief names them
  (the ids the floor's round stamp takes, 0351), a file-backed document read
  back by path, the digest block the derived text the assembly holds; absent
  whole when one cannot be read back.

The registry layers resolve under the names the snapshot already resolved
through — the facts' pack name, the round mode's name, the current phase's
entry — read back through the loaders' own order from the target directory
`dir`, never from a lane's checkout: a worktree grant's prompt is rendered
from the target directory (the facts are `promptFacts({ dir })`; the
checkout parameter serves the plan reads), and so is its record (pinned: the
person amends the mode on the main tree between two shares of a lane; the
lane's checkout keeps the old overlay; the follow-up grant's prompt carries
the amendment and its record names it).

**The scope: every commit made over a grant, and none without.** The
direction's letter is "every coordinator commit"; its subject is the grant's
composition, so the ruling reads it as every commit the coordinator makes
over a grant. Measured seat by seat over real repositories — each landed
commit's whole message pinned, its policy lines exactly the persisted
grant's:

| Seat | The commit | Carries |
|---|---|---|
| The share of every grant kind, on every root | `shareMessage(grant)` — one message for the top repository and each nested root of an isolated share | the landing grant's lines |
| The park arm of an execute share | `shareMessage(grant, true)` — stage `park` | the execute grant's lines |
| The verify close-out | `message("<unit> done", …, "done", …)` in `closeVerified` | the verify grant's lines |
| The lane landing | `landExecutorWorkspace` → `laneLandingMessage` / `landBranch` (`merge --no-ff -m`; its conflict-conclusion commit and the `MERGE_HEAD` replay the same message; `provesLanding` compares `%P%n%T%n%B` against the recomputed one) | the lines of the grant that lands — the verify grant, or the parking execute grant |
| The synthesize construction | `constructFormulation` → `commitTree` (`PLAN formulate …`, stage `phase-synthesize`, `Auto-Task: PLAN`) | the synthesize grant's lines, beside the landed todo's own `Policy-<Layer>` stamps — two compositions in one commit, the stamps the settlement's derivation and the trailer the grant's |

No grant stands over the rest, and each of their `message`/`commitTree`
calls passes no record — their messages byte-identical to before, by
construction and by the grammar's pinned floor: `clarify`
(`src/clarify.ts`), the transfer operation's five (the floor construction's
`phase-formulate` through the same `constructFormulation`, three
`phase-transition` and one `phase-sync`), `task-add`'s two, the force-close,
the close-audit construction and baselines (three), the remediation commits
(four), the planning input's, the wall's two, the regression and test-hand
receipts, the work-order adoption's `done`, `land`'s commit and merge, the
run's carryover (`beginUnit`) and `commitPending` (no production caller
since the push session layer retired) — twenty-four call sites of their
own, the floor construction riding the construction's shared site with no
record; the carryover no grant's settlement reaches, the landing fence
refusing dirt outside the reply channel before any construction runs. An
ordinary lane landing (no executor) passes no record: `landBranch`'s only
caller is the executor landing, and `laneLandingMessage` without a policy
is pinned to its pre-ruling bytes.

**The wire is untouched.** C3 is its own lockstep — `docs/protocol.md`, the
protocol-doc ratchet, `prompts/executor.md` and its ratchet, the wire pins —
and nothing here reaches a wire byte: `wireStep`
(`../auto-server/src/executor-worker.ts:12–75`) destructures each kind's
fields by name (execute at :17 and its `landed` at :20, formulate :29,
distill :38, audit :48, synthesize :58, verify/fix :66) and builds the
reply from them alone, so an own `policy` property never rides out.
Measured with the real serializer over the claimed grant of every kind
(Measurement); it is not pinned in this package — the wire's pins live in
auto-server's serialization suite, which the core neither imports nor reads
and this slice may not edit (Residuals). What the change does move is one
measure: `withAnswers` (the brief's response-size bound, 0282) sizes
`JSON.stringify({ protocol, step: grant })` of the core's grant — the
record included since this change — against 256 KiB, while the wire sends
less; the measure over-counts a brief by its record's JSON (386 bytes for a
five-layer record, 0.15 percent of the bound) until C3 puts the field on the
wire and the measure is exact again. The spec and the manual stay true as
written: `docs/protocol.md`'s "Every coordinator commit carries the
`Auto-Stage` trailer" (the spec never enumerates the block's other keys),
and `prompts/executor.md`'s "the person's direct commits — plain commits
carrying none of the coordinator's stage trailers". The spec's vocabulary
"coordinator commit" includes the operations' commits (`clarify` among
them), which carry none here — the trailer's scope is narrower than the
phrase, by the ruling above. The sibling packages' documents stand as
written too. `packages/auto/README.md` names the three trailers of the
shell's OWN commits — the "Unified commit" paragraph (:252–260, its
trailer sentence :257–258) and the command rows naming a stage word
(`landing`, `force-close`, `phase-formulate`, `phase-transition`) —
commits made without a grant, which carry no line here. The server's
documents name no trailer at all: `packages/auto-server/docs/daemon.md`
and `packages/auto-server/README.md`.

**Declined.** A single compound `Auto-Policy:` line — the composition
identity, or a key=value list (a second grammar inside a value; no layer by
name; a stored composition identity, P6); sixteen-hex identities (0351's
reasons); re-deriving at the settlement (the tree moves under a lease, and
the witnesses would compare against a moving derivation); the document's
stamps as the trailer's source (a grant is not its document: the execute
grant's composition is the whole-task prompt's, and a todo cannot stamp its
own unit); the whole file as the unit identity; a `Policy-Unit` stamp on the
todo (0351's decline — the commit is where the unit layer is named); a flag
skipping the menu's records (`ready()` derives each claimable row's grant
and drops it until C3 carries the record on the wire — about a tenth of a
millisecond a row, measured; a second mode of one derivation for a saving
under the noise, P21); an exported list of trailer keys (no production
reader enumerates them before C4 — the block's reader parses keys, P21); the
lines placed after `Auto-Nested` (the direction says beside `Auto-Stage`;
the alignment record keeps closing the block); a throw when the registry
cannot be read at the claim (the home's rule: the layer is absent, P12); a
wire field in this slice (C3's lockstep); a version gate on the ledger entry
(a new mechanism for a wake this change measures and names — Residuals).

**Residuals, with their triggers.**

- *A daemon downgrade across this change is ungated.* The wire stays `0.1`
  and the ledger entry gains an optional field no older binary knows. The
  witnesses compare whole messages, and an older binary recomputes without
  the lines. Which binaries: the newer side is any binary built from this
  tree on; the older side is every binary without it that carries a
  coordinator — every build since the executor protocol's code first landed
  (`b52ed40fb`, 2026-11-19), none released. The last release, v0.5.0
  (`4b69113ed`), carries no coordinator, steps or worker (`git ls-tree` at
  the tag): a v0.5.0 binary never opens a ledger, and this wedge is not
  its. The older binary that exists is the estate's daemon, whose checkout
  (`9d10d6ace`) carries the coordinator, the message writer and the landing
  modules byte for byte as `ad3a81552` does — its steps, formulation and
  identity modules differ by 0351 alone, which touches no commit message.
  The answers quoted below are `ad3a81552`'s build's, each measured with
  its tree through `git archive` reopened over a directory the working
  tree's coordinator had written; the estate's daemon was not run. The
  rule, once a binary carrying this change has served a project, until the
  lane closes:
  - an older binary over that project is blocked on verifying the lanes
    the newer landed — *C:* the report replay answers the landed receipt,
    `verification()` answers `blocked` `isolation` `person` "The recorded
    execute share no longer matches Git history.", the menu is empty;
    returning to the newer binary grants verification normally;
  - a share an older binary lands from a record-carrying entry is refused
    by the newer binary on its return — *A:* the older lands WITHOUT the
    lines (`T-001 exec 1 | Auto-Task: T-001 | Auto-Stage: exec`), the
    ledger still holding the record, and its own grants work on — it sees
    the lane through, the verify share and the close-out landing without
    lines too (its claims carry no record); the newer binary returning
    before that close answers `reconcile("T-001")` "nothing to reconcile:
    no dead lease stands", `verification()` the same `blocked`, an empty
    menu — and after it, the next claim normally (the distill row), the
    mismatching entry retired with its lane.
  A third window of the same mechanism, *B:* the newer binary's hooked
  commit stands, booked with intent; the older binary's replay answers
  `blocked` `isolation` `person` "HEAD moved outside the booked share since
  its booked base …", its `verification()` a wait in-flight "A previous
  share requires settlement.", the menu empty; under the newer binary again
  the original pair's replay lands (`{"kind":"landed","commit":"1c5d016e…"}`)
  and verification grants.

  **The remedy, measured.** The person's completion of the unit — its
  `done.md`, committed by hand, a plain commit carrying no trailer line
  (the spec's definition of the move, stated at the attempt cap beside the
  reconcile operation) — ends the wedge of A and of C, on either binary. At
  the next wire act the head sweep books the landed receipt
  `closed: "person"` (0338's arm) before any derivation runs:
  `reconcile("T-001")` answers "ℹ re-derived T-001 exec 1 on T-001 — the
  unit reads done in the durable record (the person's completion); the
  landed share's claim ended, the unit closed without a verify share",
  `verification()` the wait "R-01.P01 is available for a new claim.", the
  menu offers the distill row and an untargeted claim grants it — in A
  under the newer binary, in C under the older, the other binary answering
  the same over the directory afterwards. For B it is no remedy: the
  booking is staged, and the completed report's exit (0350) is the
  never-staged booking's alone — `reconcile("T-001")` answers "ℹ T-001's
  booked report T-001 exec 1 awaits its settlement — retry the original
  report pair (its token's brief re-serves the pair) or any claim; the
  settlement answers the landing or its own refusal", `verification()` the
  in-flight wait, the menu empty; and the person's commit, now inside the
  report window, turns both binaries' replay to "HEAD moved outside the
  booked share since its booked base …". B's way through is the original
  pair's retry under the newer binary before anything else lands on the
  branch.

  A lane is blocked for the person, never corrupted (P12, P20). Trigger,
  raised: the first daemon downgrade across this change over a live
  project, or C3's wire lockstep — whichever comes first — when the
  candidates are measured and ruled: the witnesses comparing the message
  modulo the `Auto-Policy-` lines (it would open A's re-upgrade; C cannot
  be helped on the newer side, the older binary's witness being the older
  code), or a ledger-shape gate beside the wire version.
- *The menu derives records and drops them* — every claimable row, every
  `ready()`. Trigger: C3.
- *`withAnswers` over-counts by the record's JSON* (0.15 percent of the
  bound). Trigger: C3.
- *The wire's absence pin has no home in this package.* That the daemon's
  serializer sends no `policy` is measured here and read in its source; a
  test holding it belongs to auto-server's serialization suite, out of this
  slice's reach. Trigger: C3's lockstep, which carries the field and lands
  the pin inverted — a `policy` key present on every kind.
- *The frame follows the library in a process that has loaded another
  project's overlays* — 0351's residual, unchanged; a grant's frame is read
  off the same events. Trigger: Stage D5.
- *The renderer-owned assembly prose carries no identity* — the direction's
  `build` line stays on the `ready` envelope. Trigger: Stage D's slot table.
- *`docs/structure.md` has no rows for the executor coordinator and the
  steps* — the package's module index never gained them; their part of this
  change is indexed on the policy identity row and the rows that name them.
  A gap that predates this slice, named here and not filled (one ingredient
  per change). Trigger: the next change touching the executor rows of
  `docs/structure.md`, or the docs family's next pass.

## Category scope

The record family — the identity rule's record half (plans/0319 Stage C):
the trailer grammar, the grant's derivation of the record, the seats, and
the pins that hold them.

| Home | Disposition |
| --- | --- |
| `src/policy-identity.ts` | The trailer grammar beside the field grammar: `POLICY_TRAILER_PREFIX`, `policyTrailerKey`, `policyTrailerLines` (one line per resolved layer in the order's layers; none for no record and for a record of no layer). The header names both carriers; the unit layer's comment records that a grant's commits name it. |
| `src/git.ts` | `message()`'s sixth parameter, `policy` — the lines after `Auto-Stage`, before `Auto-Nested`; `commitTree`'s `info.policy`; the `GitOps` seam's signature mirrored. No reader touched. |
| `src/git-worktree.ts` | `laneLandingMessage` / `landBranch` take `task.policy`; an ordinary landing passes none. |
| `src/executor-worktree.ts` | Its `Task` type's `policy` — the landing's message and its proof. |
| `src/formulate.ts` | The construction record's `commitPolicy` — the lines the synthesize settlement hands; the transfer operation's floor construction passes none. |
| `src/task-handoff.ts` | `parkReleaseNote`'s `events` accumulator — the note's render joins the grant's frame. |
| `src/executor-steps.ts` | `PolicyStamp` on the seven grant kinds and the two follow-up previews; `GrantStep`/`GrantKind`; `GRANT_BINDS`; `grantPolicy` (the one derivation, through the home); `withGrantPolicy`; the collected renders in `readExecutorPreview` and `followUpStep` (the kept render alone); `SynthesisAssembly.frame`. |
| `src/executor-coordinator.ts` | The seats: `shareMessage` (the share and the park arm), the lane landing's task, `closeVerified`'s message, the synthesize settlement's `commitPolicy`. `claim` untouched — the derived grant spreads into the entry; `brief`, `grantCheckout` and the heartbeat answer from the entry. |
| `test/policy-trailer.test.ts` (+ `test/lanes.ts`) | New: the grammar (the floor pinned exactly, the lines' place, the readers unmoved), the record at the claim (the measured table, each identity recomputed, the table against the prompts, the ledger and the brief, the follow-up and park-release frames), every seat over real repositories, the replay after a death at three checkpoints, the old-shape entry and the record of no layer, a tree moving under a live lease (the mode, the library), `dir` against the checkout, determinism across fresh processes, the record as the grant's own property. No wire pin (Residuals). |
| `test/import-direction.test.ts` | Untouched: git.ts imports nothing new; the coordinator's import of the home is within the driver domain. |
| `test/golden/*`, `test/helpers/census.ts`, `templates/` | Untouched — the inventory and the goldens measured unmoved. |
| `docs/structure.md`, `docs/glossary.md`, `AGENTS.md`, `plans/INDEX.md` | The policy identity row, the unified-commit, lane-worktree, formulation-task and task-handoff rows; the trailer among the protocol literals and the driver-commit row; the navigation line; this row. |
| `docs/protocol.md`, `prompts/executor.md`, `docs/principles.md`, `docs/releases.md`, `src/status.ts`, `src/driver-helper.ts`, `src/config-fix.ts`, `src/sync.ts`, `packages/auto`, `packages/auto-server` | Deliberately untouched — C3's wire lockstep and C4's drift rows are the later slices'. No spec or manual sentence turned false or incomplete; the siblings' documents neither: `packages/auto/README.md`'s "Unified commit" paragraph (:252–260) names the three trailers of the shell's own commits, which carry no line here, and `packages/auto-server/docs/daemon.md` names no trailer at all. |

## Measurement

Measured 2026-12-05 at `ad3a81552` before the change and on the working
tree after it, on one host (linux x64, bun 1.4.4, 112 processors, load
average 20–23); the committed tree read through `git archive` into a
scratch directory, the working tree through a byte-identical copy beside it
(`diff -rq` over `src/`, `templates/` and the new suite empty).

- **What a claim renders through the engine** (the engine's observer around
  each kind's claim; the calls identical per kind before and after): execute
  six — five text renders, then `whole` (`head`, `question-rule`), the
  prompt 6 079 bytes; verify thirteen — the discarded `whole`, then `wrapup`
  (`head`, `eof-rule`, `doc-layout`), 6 773; fix ten — the discarded
  `whole`, then `fix` (`head`), 3 402; formulate execute's six, 15 223;
  audit execute's six, 8 711; synthesize thirteen — the snapshot's floor
  rendered twice (the admission read and the preview: the mode's init text,
  `plan-duties-m`, `task-depends`, `task-decompose`, `doc-layout` and
  `plan-duties-m` again, then the same five short of the last), then the
  step's own `plan-duties-m` text and `formulate-synthesize` (no partials),
  4 331;
  distill two — one text, then `phase-handover` (`question-rule`), 6 068.
- **No prompt moves**: the seven prompt sizes identical before and after
  (6 079 / 6 773 / 3 402 / 15 223 / 4 331 / 6 068 / 8 711 bytes). The grant
  JSON beside the prompt grows by the record alone: 228 → 624, 375 → 771,
  281 → 677, 317 → 713, 320 → 643, 298 → 546, 295 → 691 bytes.
- **Each identity recomputed** outside the code under test: frame by mirror
  renders through the engine's events; intent `c33b8bff…` =
  `sha256sum templates/intents/default.md` (15 114 bytes; the charter pack's
  overlay for synthesize); mode `539ff6b0…` = `sha256sum
  templates/modes/migrate.md` (1 083 bytes); phase `e687c423…` = the sha256
  of the built-in implement entry's canonical text; unit `943c2cc7…` = the
  sha256 of `taskBody` over the todo file; round = `boundTextsIdentity` over
  the round brief and the planning input by path. Five distinct frames among
  the seven kinds: whole `dd493675…` (execute, formulate, audit), wrapup
  `01986c3e…`, fix `6247df71…`, phase-handover `0899d89a…`, synthesize
  `db2dde86…`.
- **The table against the prompts**: for every kind, the mode in the record
  exactly when the prompt carries `mode.exec`'s text, the unit exactly when
  it carries the unit's body, the round exactly when it carries a round
  document; a round brief standing in every task kind's fixture reaches no
  prompt but synthesize's.
- **`dir`, not the checkout**: a lane's execute grant claimed under an
  overlay mode; the person commits an amended overlay on the main tree
  between the shares; the lane's checkout does not carry it; the follow-up
  grant's prompt does, and its record names the amended text's identity.
- **Cost** (medians of 21 per series, six interleaved series per side, both
  trees on one filesystem; the median of each side's six, before / after):
  `readExecutorPreview` over a unit with one landed share — its next execute
  step, one record — 13.24 / 13.20 ms; `readExecutorFollowUp` (verify) 13.21
  / 13.46; `readExecutorFollowUp` (fix) 12.96 / 13.12; `ready()` over one
  claimable verify row 45.90 / 45.64; over one claimable fix row 50.53 /
  50.45; `openExecutorCoordinator` + claim (execute) over a fresh fixture
  35.72 / 36.25; `ready()` over three claimable rows — three records derived
  and dropped — 55.14 / 55.55. The menu's lease arm returns before any
  derivation: `ready()` over one live lease 13.60 / 13.52, heartbeat +
  `ready()` 13.45 / 13.24. The differences run −0.26 to +0.54 ms with mixed
  signs, each inside the two sides' overlapping ranges (a series' spread
  ±0.5 ms on the short paths) — the record's own share cannot be told from
  zero at this resolution. The formulation family (two series):
  `readExecutorPreview` over a standing formulate floor 13.49 / 13.56,
  `readSynthesisAssembly` 0.82 / 0.82, `ready()` 44.13 / 44.24; synthesize
  39.69 / 38.22, 26.78 / 27.07, 119.12 / 121.91. A first comparison was not
  like-for-like — the committed tree as extracted to tmpfs, the working
  tree on the repository's network mount — and read +0.8 to +3.0 ms on the
  after side of nearly every path; it is set aside for the interleaved one.
  The record's own share, measured alone over one stable execute fixture
  (501 iterations): `frameTextsOf` 2 µs, the three registry read-backs
  75 µs, the hashing 37 µs — the whole record 105 µs.
- **Bytes**: the trailer of a five-layer record 419 bytes (84 + 85 + 83 +
  84 + 83 with their newlines — frame, intent, mode, phase, unit);
  synthesize's four layers 337; distill's three 253; six would be 503. The
  record's JSON 386 bytes — what `withAnswers` now counts against the
  256 KiB bound (0.15 percent).
- **The wire**: the daemon's real `wireStep` over the claimed grant of each
  of the seven kinds answers without `policy` — the grant carrying it as an
  own property — and byte-identical to its answer over the same grant with
  the record removed; the reply's bytes are also identical before and after
  the change for all seven kinds (6 247 / 6 834 / 3 528 / 15 600 / 4 594 /
  6 349 / 8 973 bytes with the lease, the deadline and the workspace removed
  and the fixture's own commit SHAs replaced by a placeholder — the wrap-up
  prompt names its commit range). The grant's own keys: the pre-ruling ten
  and `policy`; the entry's five unchanged.
- **Determinism**: three fresh processes over three copies of one committed
  tree derive the same record, equal to the in-process claim — no absolute
  path enters an identity (pinned red on an identity prefixed with the
  directory).
- **The grammar's floor**: `message()` without a record, the bodyless, body
  and nested shapes and `laneLandingMessage` pinned to their exact bytes.
- **Red on the unfixed tree**: the suite does not link — `SyntaxError:
  Export named 'policyTrailerKey' not found in module
  '…/src/policy-identity.ts'` (0 pass, 1 fail). **Red on the grammar
  alone** (the committed tree plus the six plumbing files, without the
  coordinator and the steps): 5 pass — the three grammar tests and the two
  absence tests — 19 fail (`TypeError: undefined is not an object (evaluating
  'grant.policy.layers')`, `error: T-001 exec 1: the commit carries its
  policy lines`).
- **Red on twenty-three deliberate breaks** of a scratch copy, each caught,
  the tests failing under each: a seat dropping its lines — the share 7, the
  close-out 4, the landing 2 (`error: T-001 verify 1: the commit carries its
  policy lines`), the construction 2; a nested root's share committed
  without the lines (1 — the booking refuses: `blocked` `isolation` `person`
  "The new commit differs from the booked share. Inspect Git history before
  resuming…"); no record rendering a line (3); the message gaining a newline
  (17); the lines after `Auto-Nested` (2); a block reader refusing the
  hyphen (2); a truncated identity (12); the claim stripping the record
  (18); synthesize binding the mode (3) or the unit (3); distill binding the
  mode (2); the assembly's frame not joined (1); the follow-up's frame
  joining the discarded render (2); the park-release render not joined (1);
  the whole file as the unit (1); an absolute path in an identity (2); the
  round layer dropped (4); a re-derivation at the settlement (3) and at the
  synthesis settlement (2); the registry read ignoring the overlay (3).
  Every one of the twenty-four tests is red under at least one break.
- **The downgrade windows** A, B and C: as Residuals records them, each
  answer the binary under test gave, quoted — and the remedy: the unit's
  `done.md` committed by hand (a plain commit, no trailer line), then the
  wedged binary's `reconcile`, `verification()`, `ready()` and an untargeted
  claim over the same directory, the other binary's answers after it, and
  both binaries' report replay for B.
- **The suites**: auto-core `bun test` 1,995 pass, 0 fail, 119 files (was
  1,971 across 118; + 24 tests, none lost), serial; `bun run test` — the
  package's own `--parallel` script, run alone — the same: 1,995 pass,
  0 fail, 119 files; `tsgo --noEmit` clean in the three packages; auto 141
  pass, 1 skip, 0 fail and auto-server 142 pass, 0 fail (both untouched, run
  on the final tree); the import-direction, lane-manifest, composition-census,
  protocol-doc (core and server), manual-prompts, config-reader, eof-rule,
  constitution and docs reconciliation ratchets green;
  `test/golden/composition-census.inventory.json` and the prompt goldens
  unmoved (`git diff --stat -- test/golden` empty).
