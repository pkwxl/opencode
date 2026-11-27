# 0325 — The subtask option's retirement: the key, its grammars, its stamp and its block reason

Status: **ruling, 2026-11-27 — drafted at the maintainer's order for their
review; accepted the same day, S1 enacted in one lockstep.** The maintainer's word in session: subtask is to be removed —
so is the option unused already? Measured, yes: on the live path the
`subtask` option does one thing, and that is refuse. The pipeline it
selected left with the push session layer; what stands is the config key,
the grammars that write it, the stamps that carry it, the teachings that
name it, and one reader — the executor's admission, which blocks a project
whose stored value is not `off`. The decision itself is already on the
record: `plans/0256` (2026-11-19) rules the subtask family — "the config
key" named in its row — dead at the demolition, and `plans/0321` B4 pins the
key to "the demolition track's subtask slice". This document brings that one
key's retirement ahead of the slice, as its own change under the mechanics
Stage B already ruled, and leaves the family's other halves where they stand
(D5 names each). No code, template or test landed with the ruling itself;
the enactment is one lockstep below, on the maintainer's word. The calls the
ruling takes beyond the word "remove" are listed under "For the review".

**S1 is enacted (2026-11-27, on the maintainer's word):** every **changed**
row of the Category scope table, the three packages in one change — the key
a value-sensitive entry of `RETIRED_KEYS` with its fix rule; the option's
vocabulary gone whole; the bundle grammar's tombstone ahead of its
unknown-field line, the three manifests without the line; the `subtask`
block reason out of the wire; the CLI's usage tombstone; the API's 400 arm;
the creation without its floor and with the ledger read; the teachings in
lockstep. The composition census's inventory, the goldens and the manual
floor did not move. The calls the landing took where the ruling left a
detail open, and what it measured holding, are under "The enactment's
notes". Green: typecheck clean in the three packages, auto-core 1752 pass /
0 fail across 107 files, auto 135 / 1 skip / 0, auto-server 127 / 0.

Derives: **P13** (D1–D3 — the option is a vocabulary: a config key, a flag,
a request key, a manifest field and a block reason. It retires by conscious
lockstep, every surface a permanent parse-time teaching refusal, the name
never reused; and by 0225 D3's first track a vocabulary's tombstone *is* the
retirement — no warning release), **P5** (D1 — a retired key has one home,
`RETIRED_KEYS`, and the option's own vocabulary one, `SUBTASK_MODES`, which
dies whole; D3 — a block reason has one home, `BLOCK_REASONS`), **P12** (D1
— strict where a meaning is gone: a stored value naming a mode that no
longer exists fails loading, loudly; `off` is not an uncertain reading),
**P8** (D1 — nothing becomes a finding that needs no act: a project storing
the tool's own `off` is refused nothing, and every refusal the ruling writes
names its remedy), **P10** (D1 — a project storing `off` runs as it did; the
outputs that change by ruling are said), **P19** (every figure below is
measured on `auto-core-work` at `2cb55dd43`, by reading the source; nothing
was executed), **P20** and **P6** (the staged creation's ledger edge — an
open creation is not stranded by the upgrade; the record is re-derived
against the retried request), **P14** (D2 — each shell's grammar carries its
own tombstone; the core learns no shell), **P21** (D5 — nothing is built for
the family's document half or its prompt residue; the census names them and
they wait for their slice), **P2** (every row stands for the person's veto;
the enactment waits on the maintainer's word).
Amends none formally. Tier at enactment: mechanism — one config key, one
flag, one request key, one manifest field, one block reason and their
teachings; no prompt surface moves, so the composition census's inventory
and the goldens do not. The ruling's change landed the record alone; the
enactment lands every changed row of the Category scope table.

premises this ruling changes: **plans/0256** (stage 6's subtask family —
"the config key" dies here, ahead of the slice; the family's rest stays with
it), **plans/0321** (B4's owner for the `subtask` key — the key retires
under B2's letter, ahead of B1's reader ratchet, which then finds no
`subtask` to classify; B2's second track is not taken for this key, D1 says
why), **plans/0279** (its disposition row removed the pipeline and left
behind the key that pipeline required; the key goes with this ruling),
**plans/0059** (D1 — the flag's four levels: `--subtask` becomes a usage
tombstone), **plans/0130** (D1 — `ondemand` "accepted forever": the
acceptance narrows to stored copies, which never fail), **plans/0246** (the
executor's `blocked subtask` answer — the reason leaves the vocabulary, and
the refusal it named is the strict load's now), **plans/0079** (§3 — the
bundle's config stamps lose `subtask`), **plans/0324** (D3 — the stamp list
loses `subtask`; the S3 note's "`subtask` under a bundle" call dissolves
with the key). Re-read, each standing as written: **plans/0004** (strict
failure over silent fallback — `RETIRED_KEYS` is its mechanism, used as it
stands), **plans/0052** (D3/D4 — tombstoned names never reused, retired-key
discards named with their values), **plans/0044 D2** and **plans/0061 R13**
(the value-sensitive retired key — D1's precedent, not its invention),
**plans/0075** and **plans/0315** (the `Decompose:` field and its kept
grammar — not this ruling's; D5), **plans/0317** (the push layer's
demolition — stands).

## Category scope

The family: **the subtask option** — the config key `subtask` and every
surface that exists only to select, write, stamp, print or refuse it. It is
one member of `plans/0256`'s subtask family; the family's document half and
its prompt residue are measured here and held (D5), because each has a live
reader the key does not. The home-set is measured at ruling time; every
disposition is *at enactment*.

| home | carries | this ruling |
|---|---|---|
| `src/config.ts` | the key (`ProjectConfig.subtask` and its default), its loader `subtaskOf`, the save's `ondemand` normalization, the config summary's segment, the flag-spelling entry, and `RETIRED_KEYS` | **changed** (D1: the key leaves; `RETIRED_KEYS` gains it) |
| `src/config-fix.ts` | the rule table | **changed** (D1: `fix` drops a stored copy, named with its value) |
| `src/opts.ts` | `SUBTASK_MODES`, `SubtaskMode`, `Opts.subtask` | **changed** (D2: all three die — no reader is left) |
| `src/bundle.ts`, `src/config-op.ts` | the bundle's `subtask` stamp: the manifest field, `stamps.subtask`, the stamp line | **changed** (D2: the field becomes the bundle grammar's tombstone; the stamp goes) |
| `templates/bundles/cleanroom`, `faithful`, `faithful-lean` — `bundle.json` | `"subtask": "off"` | **changed** (D2: the line leaves each manifest) |
| `src/executor-steps.ts`, `src/executor-coordinator.ts` | the `subtask` block reason and the admission arm that answers it | **changed** (D3: the reason leaves the wire) |
| `../auto/src/index.ts` | `--subtask`: `CONFIG_FLAGS`, the usage lines, `parseSubtask`, `explicit.subtask`; `RETIRED_FLAGS` | **changed** (D2: a usage tombstone) |
| `../auto-server/src/ops.ts` | `config.subtask` of the init and amend requests | **changed** (D2: a request tombstone) |
| `../auto-server/src/project-creation.ts` | the staged creation's `subtask: "off"` floor | **changed** (D2: the floor goes; the ledger edge has its own section) |
| `docs/protocol.md` | the reason list, the addressing block, the Tombstones block, the lifecycle sentence | **changed** (D3, D4) |
| `../auto/README.md`, `../auto-server/README.md` | the config row, the flag row, the "Execution pipeline" section; the executor preview's requirement and the creation example | **changed** (D4) |
| `docs/glossary.md`, `docs/structure.md`, `docs/shell-contract.md`, `AGENTS.md` (the operational line) | the terms, the options row, the shells' absorb notice, the attribute list | **changed** (D4) |
| `docs/releases.md` | the release record | **changed at the release event** (the tombstone recorded) |
| the tests of the three packages | the option's pins, and the fixtures that store `off` | **changed** (the enactment's test home) |
| `docs/T-NNN/subtasks.md`, `src/tasks.ts`, `src/document/*`, `src/status.ts`, `src/close.ts`, the landing fence's `SUBTASKS_DOC` | the family's document half: the checklist and the `S<nn>/` storage | **held**: live under pull — a retirement each, with its own lockstep (0256 stage 6) |
| the `Decompose:` field (`src/document/unit.ts`, `src/tasks.ts`, `src/prompt-plan.ts`, `src/lane-scope.ts`) | the per-task selector: parsed and refused at load, taught to every formulation floor, read by `docEligible` | **held**: a live grammar with a live teaching — D5 names the finding |
| `templates/prompts/decompose*.md`, `renderDecompose`, `whole.md`'s `{{#if adaptive}}` arms, `wrapup.md`'s `{{#if solo}}`, `src/resume.ts`'s push kinds, the journal vocabulary | the family's prompt residue — bound by nothing on the live path | **held**: the census's `adaptive=f` contexts and a golden pin it; 0256 stage 6's |
| `test/golden/*`, the composition census's inventory | the standing pins | **held**: no prompt surface moves |
| this document, `plans/INDEX.md` (this row and the pointers on rows 0059, 0079, 0130, 0246, 0256, 0279, 0321 and 0324), `AGENTS.md` (the navigation line) | the ruling's record | **changed** — this change |

## The option against the tree

Measured by reading the source at `2cb55dd43`.

| What stands | Where | The fit |
|---|---|---|
| The pipeline the option selected | gone: `src/execute.ts` and `split.ts` do not exist; `renderDecompose` (`src/prompt.ts:308`) has no caller outside tests | 0279's disposition row reads "removed (executor mode already required `subtask: off`)" — the key that requirement named stayed behind |
| One live reader | `configBlock` (`src/executor-steps.ts:132-139`, called at `:160` and `:479`): a stored value other than `off` answers `blocked` `subtask` | the option can block a project, and can enable nothing |
| The grammar that writes it | `src/config.ts:43` (the key), `:143` (the default `off`), `:710-727` (`subtaskOf` — four spellings, `ondemand` read as `off`), `:276` (the save normalizing it), `:329` (the config summary), `:372` and `:464` (the flag's spelling and pick) | every project init wrote carries the key |
| The stamp | `src/bundle.ts:110` (the manifest's known fields), `:208-212` (the parse), `src/config-op.ts:209` (the stamp); the three manifests, line 4 | a bundle can usefully stamp only `off` — the executor refuses the rest |
| The creation's floor | `../auto-server/src/project-creation.ts:128` | landed with the executor preview (`b52ed40fb`, 0248–0251); no plan states it |
| The shells' grammars | `../auto/src/index.ts:95, 555, 592, 885, 1704-1706, 1797-1799, 1895`; `../auto-server/src/ops.ts:285, 358-365` | both select a value the executor refuses unless it is `off` |
| `Opts.subtask` | `src/opts.ts:93` — no reader in `src/`; `renderWhole` binds `adaptive` from its own parameter (`src/prompt.ts:537-544`) | a dead field |
| The teachings | `docs/protocol.md:278, 307`; `docs/glossary.md:63-64, 346-347, 433`; `../auto/README.md` (ten lines — the config row `:235`, the flag row `:360`, the section from `:1284`); `../auto-server/README.md:173, 349`; `AGENTS.md`'s operational line | each names a mode or a flag that will not exist |

The tests that pin it: behavior in `test/config.test.ts` (`:52-54`, `:132`,
`:410`), `test/bundle.test.ts` (`:28`, `:119`, `:305`, `:644`) and
`test/executor-steps.test.ts` (`:79`, `:763-774` — the refusal itself);
fixtures storing `off` on 28 lines across 12 core files (the executor
suites' admissible config); `../auto/test/e2e.test.ts` (23 lines; two named
tests, at `:531` and `:548`); and in `../auto-server`, `test/ops.test.ts:368`,
`test/project-creation.test.ts` (seven lines), `test/daemon.test.ts:471`,
seven `executor-e2e` fixtures, and `test/fixtures/project.ts:54, 84` — the
fixture's own default is `subtask: "auto"`, the push era's. No consumer in
the tree matches the reason `subtask` outside its own tests.

## D1 — The key retires; the tombstone is the retirement

- `subtask` leaves `ProjectConfig`, `CONFIG_DEFAULTS`, the flag-spelling
  table and the config summary. It joins `RETIRED_KEYS` (`src/config.ts:205`)
  — the one home of retired keys — and takes that table's own precedent for
  a key whose floor value the tool itself wrote (0044 D2: `verify: false`,
  "which init used to write, is ignored like any unknown key"; 0061 R13: a
  stored `commit: true` loads and is ignored):
  - a stored `subtask` of `off` or `ondemand` — the spellings the tool
    wrote, naming the only mode there is — loads and is ignored like an
    unknown key. Nothing is hidden: its meaning never changed.
  - any other stored value — `auto`, `true`, the boolean `true`, a typo —
    fails strict loading: `subtask: <value> is retired (whole-task sessions
    are the only mode, plans/0325): remove the key`, the loader's callers
    appending the `fix` hint as they do for every retired key.
- `fix` drops every stored copy, named with its value (0052 D4) — the
  `verify` rule's shape (`src/config-fix.ts:112`) — so a project's file
  cleans up at its next `fix`. A full-overwrite init discards and names a
  failing value, as `loadOverwriteBaseline` already does.
- **0225 D3's track.** A config key is a vocabulary retirement: the tombstone
  is the retirement, and no warning release precedes it. 0321 B2 gives its
  seven keys the second track because each carries a person-chosen value
  whose silent drop would change behavior; `subtask: "off"` dropped changes
  nothing. A stored `auto` or `true` was refused before and is refused now —
  `blocked subtask` becomes `blocked config` (`src/executor-steps.ts:475-477`
  carries the loader's message): one refusal traded for another, no stored
  value changing meaning (0061 R13's words).
- `ondemand` (0130 D1): nothing canonicalizes or writes it any more, and the
  stored spelling is one of the two that never fail — that ruling's own
  purpose, that no stamped config break for naming a mode that no longer
  differs.

**The floor (P10), said.** A project storing `off` or `ondemand` renders and
runs as it did. Two outputs change by ruling: the config summary
(`formatProjectConfig` — `status`, init's and amend's line, the daemon's
operation results) loses its `subtask` segment, and a fresh init's
`config.json` no longer carries the key. Every project init wrote carries it
today — the defaults are saved whole (`../auto/test/e2e.test.ts:506` pins
it) — the four playbook lanes among them by construction; their files were
not read for this ruling. The composition census's inventory and the
goldens do not move: no prompt surface reads the option.

## D2 — The surfaces that select it answer the tombstone

Each a permanent parse-time teaching refusal (0053 §10 B4: a retired flag is
a usage error, never silently ignored):

- **The CLI.** `--subtask` leaves `CONFIG_FLAGS`, the usage lines and
  `parseSubtask`, and joins `RETIRED_FLAGS` (`../auto/src/index.ts:864`) in
  `COMMIT_FLAG_RETIRED`'s shape: "`--subtask` is retired (plans/0325):
  whole-task sessions are the only mode — every grant runs the whole task
  and hands over by the protocol. A stored `subtask: "off"` still loads and
  is ignored; any other stored value fails loading (opencode-auto fix <dir>
  drops the key)".
- **The API.** `config.subtask` leaves `CONFIG_REQUEST_KEYS`; an init or
  amend request naming it answers 400 from its own arm, beside
  `acceptanceGate`'s: "`config.subtask` is retired (plans/0325):
  whole-task sessions are the only mode; the fix operation drops a stored
  copy (POST /projects/<project>/fix)".
- **The bundle grammar.** `subtask` leaves the manifest's known fields
  (`src/bundle.ts:110`), and a manifest carrying it fails its parse —
  "`bundle.json` subtask is retired (plans/0325): whole-task sessions are
  the only mode — remove the stamp" — so `POST /projects` answers 400 with
  it and `init --intent` exits 1, nothing written. The three shipped
  manifests drop the line; `stamps.subtask` and its stamp line
  (`src/config-op.ts:209`) go; `IntentBundle["stamps"]` is `parallel` and
  `wrapup`.
- **The creation's floor** goes: the request's config is the init's config.
  The staged engine's ledger edge has its own section below.
- **The option's vocabulary** dies whole (P5): `SUBTASK_MODES`,
  `SubtaskMode` and `Opts.subtask` (`src/opts.ts:53-64, 93`). The config
  grammar and the bundle grammar were their importers, and no reader of
  `Opts.subtask` exists to lose.
- **The name is never reused.** `subtask` joins the glossary's tombstone key
  names (`docs/glossary.md:347`) beside `source` and `destDir` (0052 D3).

## D3 — The block reason leaves the wire

`subtask` leaves `BLOCK_REASONS` and `ACTOR_OF_REASON`
(`src/executor-steps.ts:56, 69`), the reason union
(`src/executor-coordinator.ts:198`) and the admission's config shape
(`:90`); `configBlock` drops its arm. The spec's addressing block drops its
line and its Tombstones block gains one, in the same change — both
protocol-doc ratchets move with it:

```protocol
block reason: subtask — the executor's subtask requirement (plans/0246; plans/0325): the option is retired, whole-task sessions the only mode; a stored subtask other than off or ondemand answers blocked config
```

No code carries a tombstone for an output word: once the arm is gone, no
answer can carry the reason. The spec's Tombstones block is the record — "a
removed route, kind, scope or stage word is listed here with its ruling,
never silently reused" — and the id is never reused as a reason.

## D4 — The teachings follow, in the same change

`docs/protocol.md` (the reason list `:278`, the addressing block `:307`, the
lifecycle sentence's stamp list `:394`); `../auto/README.md` (the config row
`:235`, the flag row `:360`, the mid-run row `:346`, the lines `:16, :214,
:387, :2181`,
and the "Execution pipeline" section `:1284-1473` — its four `subtask` mode
descriptions retire with the key; the rest of the section describes the
retired push run and is the demolition track's doc pass's, Residuals);
`../auto-server/README.md` (`:173` — the executor preview's requirement
loses the clause; the creation example `:349`); `docs/glossary.md` (the
rows `:63` and `:64` turn "Retired with plans/0325" in the register's own
form, `:346` and `:347` gain the key, `:433` loses its two flag spellings);
`docs/structure.md:137` (`Opts` loses its sixth push-era field);
`docs/shell-contract.md` (one absorb notice: a shell drops `--subtask`, and
`SUBTASK_MODES` and `SubtaskMode` are gone); `AGENTS.md`'s operational line
(`--subtask` leaves the attribute list; "retired flags and keys are
permanent tombstones" already stands); `docs/releases.md` at the release
event.

## D5 — What stays, and with whom

The option is one member of `plans/0256`'s subtask family. The rest does not
depend on the key — nothing in it fails to compile when the key leaves — and
each part has a reader the key does not:

- **The document half — live under pull.** The checklist
  `docs/T-NNN/subtasks.md` (the status tree's count, `src/status.ts:180`;
  the formulation's "do not hand-write subtask checklist items",
  `src/prompt-plan.ts:418, 424`; the landing fence's `SUBTASKS_DOC`,
  `src/executor-coordinator.ts:306`), and the `S<nn>/` unit storage
  (`src/document/unit.ts`, `state.ts`, `spec.ts`; `close`'s refusal of a
  `T-NNN.SNN` ref, `src/close.ts:114`). Each retirement is a P13 lockstep of
  parser, templates and pins: 0256 stage 6's, with the demolition track.
- **The prompt residue — bound by nothing.** The `decompose*.md` templates
  (registered at `src/template.ts:33-39`, rendered by nothing on the live
  path), `renderDecompose`, `whole.md`'s `{{#if adaptive}}` arms and
  `wrapup.md`'s `{{#if solo}}`, `src/resume.ts`'s push kinds and the journal
  vocabulary. The census's contexts carry `adaptive=f`, and the golden
  `whole-adaptive-parallel-medium.golden.md` pins the arm. Taking them here
  would move the inventory for a ruling about a config key (P21): 0256
  stage 6's, or 0319's unbound-section docket.
- **`Decompose:` — the finding.** The family's per-task selector is taught
  as live: every formulation floor renders `{{> task-decompose}}`
  (`src/prompt-plan.ts:413`) — "`Decompose: split`", "`Decompose: whole`" or
  "`Decompose: pipeline` — how the task should run under the default adaptive
  execution; the DRIVER executes it mechanically". The default has been `off`
  since 2026-10-04, the driver that executed the field left with the push
  layer, and one reader remains — `docEligible` (`src/lane-scope.ts:33-40`).
  Its grammar was kept deliberately (`plans/0315`), so it is not this
  ruling's to retire: it is the demolition slice's, with the checklist it
  writes into, and the first thing that slice should measure.

## An in-flight creation at the upgrade

A creation booked before this change holds `subtask: "off"` inside its
ledger record (`project-creation/<digest>-<name>.json`, whose `config` is
the canonical JSON of `{ subtask: "off", ...config }`). The retry of the
same request under the new daemon computes a different `requested`, and the
engine answers 409 — "A different creation request owns this project name.
Retry the original request" — a remedy that cannot succeed, leaving the name
and its stage directory owned by a record nothing clears.

**Ruled.** The comparison and the init read the record's config without a
`subtask: "off"` member: a record that differs from the retried request by
that member alone is the same request — the engine rewrites the record's
config to the request's, saves it, and goes on. A record already
`initialized` publishes its stage as it stands (its `config.json` carries a
key the loader ignores). One normalization at one read, over a private
operator-owned ledger no other code reads (P6, P20); it costs a line, and
retires with the last record the old daemon wrote.

## For the review

The calls this ruling takes beyond the word "remove":

1. **The scope — the option alone.** The document half and the prompt
   residue stay with the demolition track (D5). The one piece that may
   deserve its own word now is the `Decompose:` field: taught as live in
   every planning prompt, read once.
2. **The stored-key rule** — value-sensitive by 0044 D2's precedent: `off`
   and `ondemand` ignored, every other value strict; 0225 D3's first track
   only, not 0321 B2's two.
3. **`fix` drops a stored `off` too**, as a fixable finding (the `verify`
   rule's shape) — so `fix` names the key once per old project, and exits 1
   until applied. The alternative is to leave `off` wholly alone and let the
   next typed save drop it unnamed; P12's "retired-key discards are named
   with their values" picks the first.
4. **One lockstep, not slices.** The three packages compile against one
   `ProjectConfig`, and the key's type is the hinge: a smaller cut opens a
   dual-meaning window (P13).
5. **The ledger normalization** — a line for a creation killed inside a
   daemon upgrade — against an unteachable 409.
6. **Ahead of B1's reader ratchet.** When 0321's ratchet is written it
   enumerates the keys that remain; `subtask` is simply not among them.
7. **The CLI README's "Execution pipeline" section** loses its `subtask`
   prose here and keeps the rest: the section documents the retired push
   run, and rewriting it belongs to the demolition track's doc pass.

## The enactment (one lockstep, on the maintainer's word; always-green) — S1 enacted 2026-11-27

| the change | the test home |
|---|---|
| S1 — the retirement (**enacted 2026-11-27**): every **changed** row of the Category scope table, the three packages in one change | **core** — `test/config.test.ts`: the key absent from the defaults and the summary; a stored `off` and a stored `ondemand` load and are ignored; `auto`, `true` and the boolean fail strictly, naming the retirement; the overwrite baseline discards and names a failing value. `test/config-fix.test.ts`: `fix` drops every stored copy, named with its value. `test/bundle.test.ts`: the shipped manifests carry no `subtask`; a manifest carrying it fails its parse naming the retirement; `stamps` has two keys. `test/executor-steps.test.ts`: no `subtask` answer exists; a stored `auto` answers `blocked config` carrying the loader's message; the 28 fixture lines drop the key. `test/protocol-doc.test.ts`: the ratchet moves with the two blocks. **CLI** — `../auto/test/e2e.test.ts`: `--subtask` is a usage error on init and on amend, naming the retirement; the two named tests become the tombstone's; `DEFAULT_CONFIG` drops the key. **server** — `test/ops.test.ts`: `config.subtask` answers 400; `test/project-creation.test.ts`: a created project's config carries no `subtask`, and a ledger record carrying `subtask: "off"` is adopted by the retry of its request; `test/fixtures/project.ts` drops its `auto` default; `test/protocol-doc.test.ts`: the ratchet moves with the two blocks |

The standing pins: the composition census's inventory and every golden
unmoved; `test/manual-prompts-ratchet.test.ts` untouched (the manual floor
never names the option); `test/constitution-ratchet.test.ts`'s `subtask`
lines are the family's, and stand. Held so at the enactment: none of the
three moved.

### The enactment's notes (S1, 2026-11-27)

The calls the landing took where the ruling left a detail open, and what it
measured holding:

- **The ledger read.** `withoutRetiredFloor`
  (`../auto-server/src/project-creation.ts`): the comparison reads the
  record's config without a `subtask: "off"` member; a record so recognized
  takes the request's config and is saved once — the init below and every
  later read see the request's own config. A record differing by more than
  the floor answers the standing 409 and is left as found.
- **The tombstone's place.** The manifest arm sits ahead of the
  unknown-field line, so a manifest carrying the stamp hears the retirement
  at any value. The spec's Tombstones introduction widens by three words —
  "or block reason" — so the new last line stands under its letter; the core
  ratchet gains a pin both directions (the line present, the vocabulary
  without the reason). The server arm's three pins — routes, scopes, the
  version — read neither block and did not move.
- **The flag's swallow.** `--subtask` stays a value flag — its argument
  swallowed, never a stray positional, the retired `--commit`'s courtesy —
  and joins `RETIRED_FLAGS` as a global entry; `CONFIG_FLAGS`, the
  frozen-key hint table (so `CONFIG_KEY_SPELLINGS`) and the two synopses
  lose it. The CLI's line importing `SUBTASK_MODES` carried one more name,
  `type PermissionMode`, imported type-only and used nowhere: the line went
  whole.
- **Each teaching in its home's own form.** The CLI README: the config row
  a **Retired** row (`commit`'s form), the compatibility table's mid-run row
  a "Retired option" row, the options table without the flag row, and the
  "Execution pipeline" section keeping its driver-exclusive-writes sentence
  behind one retirement note where the four mode descriptions stood. The
  server README's creation example carries `{"phases":"adm"}` — the example
  must still show an optional init config. The glossary's two rows retire in
  the register's form, and the decomposition row loses its one literal flag
  spelling (`auto`'s becoming "the adaptive mode's"). The shell contract
  gains its dated absorb notice.
- **The tests.** Core — `test/config.test.ts` (the defaults and the summary
  without the key; `off`/`ondemand` ignored; `auto`, `true`, the boolean and
  a typo strict with the ruled message; the overwrite baseline),
  `test/config-fix.test.ts` (every stored copy dropped, named with its
  value; `fixHint` over a failing one), `test/bundle.test.ts` (the shipped
  manifests without the line, the stamps two keys, the tombstone at five
  values), `test/executor-steps.test.ts` (`blocked` `config` carrying the
  loader's message at the preview and at three claims; no `subtask` in
  either vocabulary; the fixture lines), `test/protocol-doc.test.ts` (the
  new pin), `test/banner.test.ts` (the hint table naming neither spelling).
  CLI — `test/e2e.test.ts`: the flag refused on init and amend in four
  shapes with nothing written; the stored key's two tracks and `fix`'s drop
  through the real binary; `close` answered by the interception; the two
  policy tables. Server — `test/ops.test.ts` (the key a 400 on init at five
  values and on amend beside a live key), `test/project-creation.test.ts`
  (a created config without the key; the retired-stamp bundle answering 400
  and booking nothing; a request's key outranking a manifest's stamp, now
  measured over `wrapup`; the ledger record at the `booked` and the
  `initialized` checkpoint adopted, a record differing past the floor
  refused and untouched), `test/fixtures/project.ts` and the executor suites
  without the key.
- **Held, and measured holding.** The residue's own source comments still
  name the flag — `src/prompt.ts` (`renderWhole`'s), `src/tasks.ts` (the
  `Decompose:` field's), `src/document/state.ts`: held rows, which the
  demolition slice deletes whole. In the CLI README, lines outside D4's
  list still name the retired values — the "Execution pipeline" section's
  recovery subsection (the rest of the section, the doc pass's by ruling),
  the test-execution protocol's first paragraph, and the reference
  conventions' checklist sentence: docketed under the residuals, each with
  the owner its section already has.

## Residuals (docketed, not this change)

- **The `Decompose:` field** — its stale teaching, its one reader and the
  checklist it writes into: the demolition track's subtask slice (0256
  stage 6), measured first.
- **The prompt residue** — the decompose templates, the `adaptive` and
  `solo` arms: 0256 stage 6's, or 0319's unbound-section docket. Their
  source comments naming the flag go with them (the enactment's notes).
- **The document half** — `subtasks.md` and the `S<nn>/` storage: 0256
  stage 6's, each retirement its own lockstep.
- **The CLI README's push-run prose** — "Execution pipeline" (its recovery
  subsection included) and its kin describe the retired `run`: the
  demolition track's doc pass. Measured at the enactment, outside D4's list:
  the test-execution protocol's first paragraph (`subtask: true`, `off` /
  `ondemand`, `auto`'s lead) — this pass's.
- **The CLI README's reference conventions' checklist sentence** — "under
  `subtask: true` the decompose session will write …": the family's document
  half's, with 0321 B3's retirement of the conventions' `subtasks.md`
  sentences on the maintainer's word at B0.
- **A ledger record carrying a `subtask` value other than `off`** — a
  request that named it explicitly under the earlier daemon. Not normalized
  (the ruling's letter is the floor): its identical retry reaches the init
  operation's own 400, a retry without the key the different-request 409;
  the operator's inspection of the ledger is the standing remedy for a
  record the engine judges, and nothing further is ruled.
- **0321 B1 and B2** — the reader ratchet and the seven keys with no reader:
  Stage B's, per its gate.
- **`parallel`** — 0319's docket, untouched.

---

## To land in INDEX.md with this change (exact row, 6 columns)

    | 0325-subtask-option-retirement | the maintainer's ruling (2026-11-27), no code, drafted at the maintainer's order from their word that subtask is to be removed and their question whether the option is unused already — measured at 2cb55dd43 by reading the source: the pipeline the option selected is gone (src/execute.ts and split.ts absent, renderDecompose callerless) and one live reader stands, the executor's admission refusing any stored value but off (blocked subtask); everything else that touches the key writes, stamps or prints it (the config grammar, the bundle stamp and the three manifests, the staged creation's floor, the CLI's flag and the API's key, the teachings), and Opts.subtask is readerless; the decision already on the record (0256's family row, 0321 B4's pin to the demolition track's subtask slice), this ruling bringing that one key's retirement ahead of the slice under Stage B's own mechanics: D1 the key joins RETIRED_KEYS value-sensitive by 0044 D2's precedent — a stored off or ondemand loads and is ignored, any other value fails strictly naming the retirement, fix drops every copy named with its value — and by 0225 D3's first track a vocabulary retirement whose tombstone is the retirement, no warning release (0321 B2's second track declined for this key: nothing changes silently; a stored auto was refused before and is refused now, as blocked config); D2 each selecting surface a permanent parse-time teaching refusal — the CLI's --subtask a usage tombstone in RETIRED_FLAGS, the API's config.subtask a 400, a bundle manifest's subtask field a parse failure, the creation's floor gone, SUBTASK_MODES and SubtaskMode and Opts.subtask dead whole, the name never reused; D3 the subtask block reason leaves BLOCK_REASONS and the spec's addressing block for its Tombstones block; D4 the teachings follow in the same change; D5 the family's document half (the subtasks.md checklist, the S<nn>/ storage, the Decompose: field — found taught as live in every formulation floor, one reader left) and its prompt residue (the decompose templates, the adaptive and solo arms the census and a golden pin) stay with 0256 stage 6; the staged creation's ledger edge ruled (a record carrying subtask: off is adopted by the retry of its request); one lockstep across the three packages on the maintainer's word; seven calls beyond the word listed for the review | active-authority | P2, P5, P6, P8, P10, P12, P13, P14, P19, P20, P21 | plans/0325-subtask-option-retirement.md (this ruling) + plans/INDEX.md (this row and the pointers on rows 0059, 0079, 0130, 0246, 0256, 0279, 0321 and 0324) + AGENTS.md (the navigation line) — no code lands with the ruling | (open — ships with the next release) |

## The AGENTS.md navigation line, under "Project surfaces and the person's commands"

    - The `subtask` option's retirement (the key, the CLI flag, the API key, the bundle stamp, the `subtask` block reason — ruled; one lockstep, waiting on the maintainer's word) → `src/config.ts` (`RETIRED_KEYS`) + `src/config-fix.ts` + `src/opts.ts` + `src/bundle.ts` + `src/config-op.ts` + `src/executor-steps.ts` (`configBlock`) + `../auto/src/index.ts` (`RETIRED_FLAGS`) + `../auto-server/src/ops.ts` + `../auto-server/src/project-creation.ts` + `docs/protocol.md` (the addressing and Tombstones blocks) + `plans/0325-subtask-option-retirement.md`

<!-- auto: eof -->
