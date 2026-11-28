# 0326 — The reader ratchet: every config key names its reader, or stands docketed with the slice that retires it

Status: **enacted, 2026-11-27, on the maintainer's word; reviewed before
landing by two fresh-context readers.** Stage B1 of the program plans/0321
rules: the reader ratchet, the stage's first slice. A test enumerates every
`ProjectConfig` key from the type's own declaration, and each key names
either a behavioral reader in this package's source or its standing as
init-stamped machinery — or it stands in a docket of the keys that fail,
each named with the slice that retires it. Measured at landing, at
`0e7476ac6`: nineteen keys — seven with a reader, two init-stamped, ten in
the docket (six for B2, three for B3, one for B4).

Three things the landing found beyond the census, and each moved the
ratchet. **`agent` has a reader** the census missed: the status tree does
not print the key, it branches on it — a ⚠ row under a declared wall. It
stands in `READERS`, and B2, which the direction lists among its seven keys
with no reader, is told it is deleting a key that has one. Two of the three
refused opt-ins are read past the admission — so the docket's `refused`
class is keyed on the executor's own answer and held to it both ways. And a
suite red against the tree cannot stand in an always-green one — so the red
is measured and recorded here, and the docket is the landed form: the
allowance, owned and pinned, that only goes down. The direction's own
"first measurement" is taken: `treeLanes: "auto"` has no reader.

Derives: **P5** (D1 — the enumeration is the type's own declaration, no
second list of the keys; D3 — the docket is one home for every key with no
reader, and its pinned size only goes down), **P19** (every figure below is
measured at `0e7476ac6` by reading the source; the pins proven to bite —
the docket emptied 12 red / 20 green, fourteen mutations each killed; and
the table re-measured by a reader who had not seen it), **P7** (the ratchet
judges grammars it defines — a declaration's members, a cited line, the
admission's answer — never a reader's effect or a key's worth), **P12**
(D1 — a declaration or a member the reader cannot read is a named failure,
never a skipped line or an empty list, since either passes every arm; D2 —
a dead citation fails with its remedy; D4 — `auto` is recorded as what it
is, a value nothing reads), **P8** (the docket records each failing key with
its owner and nothing is blocked — no config load, grant or person surface
moves; every failure line teaches its remedy), **P10** (no production byte
moves: one test file and its lane row), **P13** (no vocabulary moves — the
docket is a table in a test, not a grammar), **P14** (the ratchet scans
this package's `src/` alone, and a citation may name no other file; the
core learns no shell), **P18** (the record: this document, the tables in
the test, the INDEX row and its pointers), **P21** (D3 — a docket row is a
key, a failing and an owner, nothing more; a scan of threading sites, a
reachability census and a cross-package feed census are declined,
Residuals). Amends none formally. Tier: mechanism — one test file and its
lane row; no code, template, gate or protocol moves.

premises this ruling changes: **plans/0321's config-key table, the `agent`
row** ("`status` alone … no reader" — measured: `renderStatus` branches on
the value, D5), **its B1 letter** (the fail-class "read only by the
admission that refuses it" — measured: `testByDriver` and `acceptanceGate`
are read past the admission; the class is keyed on the executor's answer,
D3), **its B2 list** ("the keys with no reader retire: `agent`, …" — `agent`
has one; B2 re-measures it as a key with a reader at its landing) and **its
Tests paragraph** ("Stage B's first slice is the ratchet itself, red against
the untouched tree before any key retires" — the red is the measurement
recorded here; the landed suite is green over its docket). Re-read in this
change, each standing as written: **plans/0137 D2** (`phases`
init-stamped, never revised after init — the ratchet's second class is its
letter for that key alone; `mode`'s amend flag is 0321 Stage A3's to
tombstone, and `amend -m` still revises it today), **plans/0101 D5** (the
one resolution — `phases`' citation), **plans/0190 D1** (the wall's agent
dependence — `agent`'s reader, D5; whether it is live under pull is B2's),
**plans/0096 D9 and D10** (the lanes' tiers and knobs — `auto` measured
without a reader, docketed below), **plans/0325** (D1 and D5 — S1 took the
twelfth key; its call 6 held: the ratchet enumerates the keys that remain),
**plans/0320 (a)** (the refused opt-ins' enumeration — B3's, on B0's word).

## Category scope

The family: **the target directory's state ownership** — plans/0321's
family, P5's state scope as it shows in what the coordinator reads — at its
measuring step: the config keys. The home-set, measured at landing:

| home | disposition |
|---|---|
| `test/config-reader-ratchet.test.ts` | **new**: the ratchet — the enumeration, the two named tables, the docket and its arms |
| `test/lanes.ts` | **changed**: one row — the suite in the unit lane |
| `src/config.ts`, `src/executor-steps.ts` and the cited reader sites (`src/executor-coordinator.ts`, `src/round-close.ts`, `src/plan.ts`, `src/status.ts`) | **untouched** — measured and cited, never changed |
| `packages/auto`, `packages/auto-server` | **untouched** — their suites run as they stand; their grammars and feed sites are B2's and B3's to retire with their keys |
| `plans/0321-…` (the B1 bullet, the `treeLanes` disposition row, the Tests paragraph), `plans/INDEX.md` (this row and the pointers on rows 0096, 0319 and 0321), `AGENTS.md` (the navigation lines), `docs/structure.md` | **changed** |

## D1 — The enumeration is the type's own declaration

`ProjectConfig` is a type: nothing at run time lists its keys, and a second
list maintained beside it would be the mirror P5 refuses. The ratchet reads
the declaration itself (`src/config.ts`): the members between
`export type ProjectConfig = {` and the closing brace.

- **A declaration it cannot find is a named failure, never an empty list**
  (P12). An empty enumeration passes every other arm — the one failure mode
  that would silence the ratchet — so a renamed or reshaped declaration
  fails the suite with the line that re-anchors it.
- **A member it cannot read is the same failure.** Every line of the body
  is a member the reader knows or a comment; anything else — a quoted
  name, a multi-line member, another indentation — fails by its own text.
  The first draft skipped such lines, and a skipped member is a key no arm
  sees: the review replayed it and found a key in a skipped syntax passed
  green.
- **Two runtime tables agree with the read**: `CONFIG_DEFAULTS` and the
  file spellings of `CONFIG_KEY_SPELLINGS` are members. They confirm the
  read for fifteen of the nineteen keys; the strict body is what holds the
  other four (`acceptanceGate`, `build`, `executorLease`, `lanes` stand in
  neither table).
- **Every key is its own test.** The direction counts in red keys — "red by
  the census's twelve" — so the runner's own summary is that count: one
  test per key for its standing, one per cited key for its citation.

## D2 — Two classes hold a place, and each names its reader

`READERS` — a key whose value changes what the pull path does — and
`MACHINERY` — `mode` and `phases`, stamped at init, each still naming its
reader (`phases` is 0137 D2's, never revised after init; `mode`'s standing
is 0321's selection rule, its amend channel Stage A3's to tombstone —
`amend -m` still revises it today). A citation is a file and an exact
fragment, and the ratchet holds it three ways: the file is of this
package's `src/`, the fragment reads the key as a property (a citation
cannot name a line that only writes it — the first draft's `phases`
citation passed on a write), and a line of code in the file holds it (a
comment is not a reader).

| key | class | the behavioral read, cited |
|---|---|---|
| `intent` | reader | the pack every grant renders under — `promptFacts({ dir, intent: config.intent })`, `src/executor-steps.ts:412` |
| `agent` | reader | the status tree's wall warning — `(await loadProjectConfig(dir)…)?.agent ?? "opencode"`, `src/status.ts:71`; the branch at `:73-84` (D5) |
| `build` | reader | the round close's build check — `else if (opts.build)`, `src/round-close.ts:109-110` |
| `scanExempt` | reader | the P1 scan's exemptions — counted at the round close, `src/round-close.ts:96`; enforced at the person's release, `src/release.ts:108` |
| `isolate` | reader | the establishment's branch isolation — `src/plan.ts:855-856` |
| `executorLease` | reader | every grant's lease budget — `src/executor-coordinator.ts:2285` |
| `treeLanes` | reader | the worktree tier, `on` alone — `src/executor-coordinator.ts:2109` |
| `mode` | machinery | the mode the grants render under — `loadModes(dir)[config.mode]`, `src/executor-steps.ts:515, 760` |
| `phases` | machinery | the round's phase list where no roadmap line covers it — `src/plan.ts:851, 1253` feed `resolveRoundPhases` (`src/analysis.ts:364-368`) its fallback |

**What a citation does not see** — 0321's residual, kept in the ratchet's
own header, and the review's measure of it. The reader's effect: a key
read once and to no effect passes, and review holds that line. The
reader's reach: a citation in code nothing calls passes (`src/banner.ts`'s
callerless banner is a valid citation today). Which object's property: the
citation proves a property read by the key's name, and a homonym would
pass. And the feed: for four of the nine (`phases`, `build`, `scanExempt`,
`isolate`) the config's value reaches the cited read through an option the
shells fill (`../auto-server/src/ops.ts:842-845, 917-920, 985-988`;
`../auto/src/index.ts:1285, 1359, 2407-2408, 2506-2508`) — outside the
package the ratchet scans (P14), and review-held there; the review traced
each.

## D3 — The docket: the keys that fail, each with the slice that retires it

Ten rows. `unread` — nothing branches on the value, and the row's `found`
is the census's tracing. `refused` — the executor answers `blocked`
`config` while the key is set, whatever else reads it; the row names the
value and the other reads that change behavior, and the ratchet executes
the answer through `deriveExecutorPreview`, the floor (no docketed key
set) proven not refused beside it.

| key | fails | owner | what the census found |
|---|---|---|---|
| `contextLimit` | unread | B2 | the floors pass `DEFAULT_CONTEXT_LIMIT` (`src/executor-steps.ts:647, 728`); `src/prompt.ts:680` reads an option no executor path feeds |
| `idleTime` | unread | B2 | no read outside the config module (the loader, fix's rename table) and the shells' parsers |
| `idleMax` | unread | B2 | as `idleTime` |
| `wrapup` | unread | B2 | the bundle's stamp at init (`src/config-op.ts:210`); the wrap-up grant renders without it (`src/executor-steps.ts:971`) |
| `autoNumber` | unread | B2 | threaded by the daemon's operations (`../auto-server/src/ops.ts:847, 921, 989`) into type fields (`src/plan.ts:144`, `src/transfer.ts:134`) — nothing branches; the numbering floor applies whatever its value |
| `lanes` | unread | B2 | no read outside the config module's validation — the tier-1 knobs (0096 D9) |
| `testByDriver` | refused | B3 | the admission (`src/executor-steps.ts:131-135`); the block's test principle, rendered per the key (`src/agents-block.ts:94-97`) wherever `ensurePointer` is called — fix (`src/config-fix.ts:241, 248`), the plan and transfer operations (`src/plan.ts:889-891, 1191-1206`; `src/transfer.ts:746`) |
| `handoverTest` | refused | B3 | the admission; the load's own check (`src/config.ts:462-464`) and init and amend's refusal (`src/config-op.ts:164-174`) — no read on the pull path past those |
| `acceptanceGate` | refused | B3 | the admission; `phaseGates` through the transfer operation — the phase held for `Accepted: yes` (`src/transfer.ts:307, 586`) — and recorded by the close (`src/close.ts:268, 285`) |
| `parallel` | unread | B4 | `src/prompt.ts:324, 558` and `src/prompt-plan.ts:327` read an option the executor path never feeds |

**The docket only goes down, four ways.** A row whose key is gone fails —
a retired key takes its row, and a stale row is drift. A key standing in
two tables fails — one standing per key. The docket's size is pinned at ten
and equal to it: a row leaves and the number leaves with it, and a row
joining is a key with no reader entering `config.json` — it fails until
the number is raised in the open, a ruling's act. (A ceiling would have
let the docket refill after a shrink; the review showed that and the
equality is the answer.) And the keys the admission refuses are held to the
docket's refused rows both ways, below. The end state 0321 rules is eight
keys and none docketed — nine if B2 keeps `agent` with its reader (D5).

**The `refused` class is keyed on the executor's answer.** 0321's B1 fails
"a key … read only by the admission that refuses it". Measured, two of the
three are read past the admission, and the person's operations reach them
for a project the executor refuses: the block renders `testByDriver`'s test
principle at every preparation stop, and `acceptanceGate` holds a phase for
`Accepted: yes` through the transfer operation. By the letter's first
clause — "a behavioral reader on the pull path" — both would pass, and the
census's count would lose two. What makes them fail is what the executor
answers: a project setting the key is refused every claim (`configBlock`,
`src/executor-steps.ts:131-135`), so whatever else reads it serves a
channel no grant reaches. The ratchet reads the keys `configBlock`'s own
body names and holds them equal to the docket's refused rows — a refused
key cannot be cited into `READERS` and leave (the review's bypass, closed)
— and each row names the other reads, so B3 takes key and reader together.

**Taken at B3 (plans/0327, 2026-11-28):** the three refused rows left with
their keys, and the `refused` class with them — the docket is seven rows,
all `unread` (six for B2, `parallel` for B4), its pinned size seven. A
refused key returns now only as a retired key in `RETIRED_KEYS`, where
`test/config.test.ts` holds its home by equality and
`test/executor-steps.test.ts` its answer.

## D4 — The first measurement: `treeLanes: "auto"` has no reader

0321's disposition table assigns B1 one measurement: "whether `auto` has a
reader". It has none. The grammar accepts it (`TREE_LANES_SETTINGS`,
`src/intent/types.ts:84`; `treeLanesOf`, `src/config.ts:515-521`), init's
flag and the API's key write it, the summary prints it
(`src/config.ts:345`), and one site compares the value — `?.treeLanes ===
"on"` (`src/executor-coordinator.ts:2109`). So `auto` resolves to Tier 0
exactly as `off` does. The probe it names — the preflight deciding between
Tier 0 and Tier 1's sparse materialization by the reflink capability and
the declared tree budget (`src/config.ts:94-101`) — has no caller: its
building blocks stand in `src/git-worktree.ts` with none, and the knobs
they would read (`treeBudgetMB`, `sparseFloor`) are validated by the loader
and read by nothing else. The CLI's option text still teaches it
(`../auto/src/index.ts:464-466`: "auto = the run's preflight probes the
filesystem …"), and so does the API's amend refusal
(`../auto-server/src/ops.ts:420`).

`treeLanes` therefore passes as a declaration with one read value. The
value is a finding, not a ratchet case: a grammar member that silently does
nothing is P12's degradation without its render. **Docketed, not ruled
here**: its owner is the ruling 0319's docket already names for `parallel` —
"a conscious prune or a re-key to the worktree tier — its own ruling" —
which is where `treeLanes` as a whole is next read; B4 pins `parallel` to
that docket and does not re-own it.

## D5 — The census corrected: `agent` has a reader

0321's table: "`agent` | `status` alone (`src/status.ts:71`) | no reader",
by its method — "a key threaded into an option and never branched on
counts as unread". Measured, `renderStatus` branches on it. Under a
declared wall (`src/status.ts:67-86`, plans/0190 D1) the chosen agent's
capability record is consulted — the built-in opencode adapter carries
`externalDirectory` (`src/agent/opencode/client.ts:35`), the claude adapter
does not (`src/agent/claude/client.ts:52`) — and a project whose agent
translates none of it gets a ⚠ row teaching that the wall's close refuses
under it. The status tree is reached from both shells
(`../auto-server/src/observe.ts:237`; `../auto/src/index.ts:2452`).
Detection, not a gate — and a reader by the ratchet's own letter.

So `agent` stands in `READERS`, not the docket, and the count the direction
carries moves by one: its "seven keys with no reader" are six. What the
reader *is* matters to B2 and is not ruled here: the warning teaches a
dependence of the sealed wall on the agent *session's* posture — a channel
gone under pull, where the tool starts no session (0296) and the adapters
are demolition-docketed. B2 listed `agent` among the keys with no reader;
it finds a key with one, and rules at its landing whether the reader is
live — keep both — or went with the push run — retire both, in 0225's two
tracks, since `agent: "claude"` changes a person surface's output.
**Answered at B2 (plans/0328, enacted 2026-11-28): the reader is not live
under pull.** The row's claim is false — the close it says refuses cannot
fire, its gate's one input having left with the push loop (0317) — and the
row left with the key: `agent` a value-sensitive tombstone, the gate and the
switch with it. The docket stands at one row (`parallel`, B4's).

## The review

Two fresh-context readers, before landing — one re-measuring the nineteen
keys without the table, one auditing the document and the ratchet for
citations, claims and holes. Their findings, each verified against the
source, and what changed:

- **`agent` has a reader** (the re-measurement) — D5; the key moved from
  the docket to `READERS`.
- **The member reader skipped what it could not parse** — a quoted name
  passed green; D1's strict body.
- **A citation was a bare substring**: one `phases` site passed on a line
  that only writes the property, and a commented-out line would have
  counted as a reader; D2's three-way hold.
- **A refused key could leave the docket for `READERS`** and bypass the
  refused arm; the refused keys are now held to the admission's own body.
- **A ceiling on the docket let it refill after a shrink**; the size is
  pinned by equality.
- **`mode` is not 0137 D2's init-stamped key** — `amend -m` still revises
  it; the table's comment and D2 say so.
- **Three claims imprecise**: `treeBudgetMB` and `sparseFloor` are
  validated by the loader, not only typed; `acceptanceGate` changes
  behavior at two transfer sites, not three (`:260` checks the human gate
  alone); the refused rows named too few of their other reads. Each is
  corrected in place.

## The calls the landing took

Beyond the direction's letter:

1. **The landed form is a docket, not a red suite.** "Red against the
   untouched tree" is the measurement (below); a suite that fails on the
   tree's standing keys cannot land in an always-green one.
2. **`agent` is a key with a reader** (D5) — the census's row corrected by
   measurement; B2's list is six.
3. **The `refused` class is keyed on the executor's answer** (D3), held to
   the admission's own body both ways.
4. **The docket's size is pinned by equality.** The direction asks that the
   ratchet "keep the count from growing back": a table alone makes growth a
   reviewed edit, a ceiling lets it refill, and the equality makes both a
   refusal.
5. **The enumeration reads the type's declaration, strictly** (D1).
6. **One test per key** (D1), so the runner's summary is the census's
   count.
7. **This package's `src/` alone.** No core test reads a shell's source;
   the ratchet keeps that line (P14) and states the feed as review-held.
8. **`treeLanes: "auto"` docketed to 0319's `parallel` ruling** (D4),
   neither pruned here nor given a reader.

## Measured

All at `0e7476ac6`, by reading the source; the counts by running the suite.

- **The table**: nineteen keys — `READERS` seven, `MACHINERY` two, the
  docket ten. The census at `b40d2907e` counted twelve failing; `subtask`
  left with plans/0325 S1 and `agent` is measured with a reader.
- **Fail-before.** The docket emptied — the allowance removed — and run
  against the untouched tree: **12 red / 20 green**. Ten red lines are the
  docketed keys', each with its remedy; the other two are the arms that
  stand only with an allowance — the pinned size, and the admission's three
  refused keys left unnamed.
- **Fourteen mutations, each killed, each reverted after its run:**

| the mutation | the arm that fails | red |
|---|---|---|
| a key joins the declaration, unclassified (`scratch`) | its standing test — "names no reader and stands in no docket row" | 1 |
| a cited read leaves its source (`opts.build`) | the citation — "no line of code holds the citation" | 1 |
| a key leaves the declaration, its row standing (`lanes`) | the stale arm — "remove their rows" | 1 |
| a docket row joins for a real key (`intent`) | the size arm — "holds 11 keys and pins 10", and the key's standing test | 2 |
| the admission stops refusing (`handoverTest` dropped from `configBlock`) | the refused-keys arm — "a key the admission reads no longer", and the executed arm | 2 |
| a docketed key gains a citation and keeps its row (`lanes`) | its standing test — "stands in READERS and the docket", and the citation (the made-up site reads no property) | 2 |
| the declaration is renamed | the enumeration — a named failure; the file fails at load, no test runs | 1 |
| a citation cites a line that does not read the key (`opts.buildSkipped`) | the citation — "does not read the key as a property" | 1 |
| a member in a syntax the reader cannot parse (`"scratch"?: string`) | the enumeration — a named failure; the file fails at load | 1 |
| the cited read is commented out | the citation — "a comment is not a reader" | 1 |
| a refused key leaves the docket for `READERS`, citing a real read | the refused-keys arm — "the admission refuses a key the tables name as read", and the size arm | 2 |
| a row joins past the pinned size (a refill after a shrink) | the size arm — "holds 10 keys and pins 9" | 1 |
| a row leaves and the pinned size stays | the size arm — "holds 9 keys and pins 10", and the key's standing test | 2 |
| a citation names a file outside `src/` | the citation — "is not a file of this package's src/" | 1 |

- **The suites:** core typecheck clean, **1784 pass / 0 fail across
  108 files** (1752 before — thirty-two tests added in one file);
  the server shell typecheck clean, 127 pass / 0 fail; the CLI shell
  typecheck clean, 135 pass / 1 skip / 0 fail.

## Residuals (docketed, not this change)

- **`agent`'s reader and B2** (D5): whether the wall's agent dependence is
  live under pull. B2's, at its landing — taken at B2 (plans/0328): not live,
  the row retired with the key.
- **The feed from the config into an operation's option is review-held.**
  `phases`, `build`, `scanExempt` and `isolate` reach their readers through
  options the shells fill; a shell that stops feeding one leaves its
  citation standing. Each shell's suite pins its operations' behavior; a
  cross-package feed census is machinery without a consumer (P21).
- **A citation proves a property read by the key's name — not whose
  property, and not that anything calls it.** A homonym (`opts.isolate` is
  an unrelated boolean in `src/regression.ts`) and a reader in callerless
  code both pass. Reachability is what makes a reader, and no source scan
  sees it; review holds those lines, as 0321's residual says of effect.
- **An `unread` row is the census's tracing, not an executed fact** — "no
  reader" cannot be run. A docketed key that gains a reader before its
  slice lands stays docketed until that slice re-measures, as each does at
  its landing.
- **`treeLanes: "auto"`** — a value with no reader, and the CLI's option
  text and the API's refusal that teach its probe; 0319's `parallel`
  ruling's (D4).
- **The runtime anchors cover fifteen keys** (D1); the strict body holds
  the rest.
- **The flags and the shells' request keys are not enumerated.** The
  ratchet reads `ProjectConfig`'s keys; "no flag, key or README row left
  without one" is the stage's gate, and B2 and B3 hold it as each retires
  its grammars.
- **`mode`'s citation moves with Stage A** — when a round's mode comes from
  its index line (0321 A2), the citation follows the reader; when A3
  tombstones the amend flag, its comment joins 0137 D2's for `phases`.
- **A key in B2's warning release still stands in the docket** — its row
  and the pinned size leave together with the tombstone.

---

## To land in INDEX.md with this change (exact row, 6 columns)

    | 0326-config-reader-ratchet | Stage B1 of plans/0321's program enacted, on the maintainer's word, reviewed before landing by two fresh-context readers: the reader ratchet. A test enumerates every ProjectConfig key from the type's own declaration in src/config.ts — no second list; a declaration or a member it cannot read is a named failure, never an empty list or a skipped line; two runtime tables agree with the read — and each key names a behavioral reader in this package's source or its standing as init-stamped machinery, or stands in a docket naming the slice that retires it; every key its own test, so the runner's summary is the census's count. Measured at 0e7476ac6: nineteen keys — seven with a reader (agent — measured with a reader the census missed; intent, build, scanExempt, isolate, executorLease, treeLanes), two init-stamped (mode, phases), ten in the docket with their owners (six for B2 — contextLimit, idleTime, idleMax, wrapup, autoNumber, lanes; three refused for B3 — testByDriver, handoverTest, acceptanceGate; parallel for B4). A citation is a file of this package's src and an exact fragment held three ways — the fragment reads the key as a property, a line of code holds it, and the file is under src. The docket only goes down four ways — a stale row fails, a key standing in two tables fails, the size is pinned by equality so a row leaves with its number and a row joining is a refusal, and the keys the admission refuses are held to the docket's refused rows both ways, read from configBlock's own body. The refused class is keyed on the executor's answer, not the admission's exclusivity: measured, testByDriver and acceptanceGate are read past the admission (the block's test principle at every preparation stop; phaseGates holding a phase through the transfer operation) — 0321's B1 letter amended — and each row names the other reads; the answer is executed through the admission's pure derivation. The census's agent row corrected: status does not print the key, it branches on it — a warning row under a declared wall (0190 D1), a reader by the ratchet's letter; whether it is live under pull is B2's, which listed agent among its seven keys with no reader and finds six. The direction's first measurement taken: treeLanes "auto" has no reader — one site compares the value, against "on"; the probe it names has no caller and the CLI's option text and the API's refusal still teach it — docketed to 0319's parallel ruling. The landed form is a docket, not a red suite: the docket emptied measured 12 red / 20 green against the untouched tree (ten the keys' own lines); fourteen mutations, each killed. The ratchet scans this package's src alone — the shells' feed sites review-held (P14). Eight calls beyond the letter listed in the document | active-authority | P5, P7, P8, P10, P12, P13, P14, P18, P19, P21 | test/config-reader-ratchet.test.ts + test/lanes.ts + plans/0326-config-reader-ratchet.md (this ruling) + plans/0321-target-directory-surfaces-direction.md (the B1 bullet, the treeLanes disposition row and the Tests paragraph amended) + plans/INDEX.md (this row and the pointers on rows 0096, 0319 and 0321) + AGENTS.md (the navigation lines) + docs/structure.md | (open — ships with the next release) |

## The AGENTS.md navigation line, under "Project surfaces and the person's commands"

    - The reader ratchet (every `ProjectConfig` key names a behavioral reader in this package's source or its init-stamped standing — `mode`, `phases` — or stands docketed with the slice that retires it; the docket only goes down) → `test/config-reader-ratchet.test.ts` (0326; 0321 B1)

<!-- auto: eof -->
