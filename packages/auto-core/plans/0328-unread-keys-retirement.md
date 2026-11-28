# 0328 — The keys with no reader retire: seven config keys, their grammars, the `agent` row and the wall's gate

Status: **ruling, 2026-11-28 — drafted at the maintainer's order for their
review; accepted the same day, S1 enacted in one lockstep.** The maintainer's words in session, 2026-11-28,
on plans/0321 B2's remaining six keys: they are unused as well — the first
three are the pulling coding agent's to define, the last three should always
hold their default value, `lanes` the one they were unsure of — and perhaps
every key in `config.json` is unused now. Measured, the six are unused as the
maintainer read them, `lanes` included: a table no code reads (D1). The wider
guess does not hold: of the sixteen `ProjectConfig` keys at `c2a727009`,
eight are read on the pull path — `intent`, `mode`, `phases`, `build`,
`scanExempt`, `isolate`, `executorLease`, `treeLanes` (`on` alone) — and the
other eight are the six, `agent`, and `parallel`, which is B4's. On `agent`,
0326 D5's open question, the maintainer's word: push mode is gone, so the key
goes too. Stage B2 therefore retires seven keys in one lockstep:
`contextLimit`, `idleTime`, `idleMax`, `wrapup`, `autoNumber`, `lanes` and
`agent`. With `agent` go its one reader — a status row whose claim is false
under pull — the wall's agent gate that row pointed at, and the run-scoped
switch that existed to override the key (D3). The ruling's letter stands as
drafted below; no code, template or test landed with the ruling itself — its
record stood uncommitted when the maintainer accepted it, and the enactment
is the one lockstep recorded under "The enactment's notes". The calls the
ruling takes beyond the maintainer's words are listed under "For the review".

Derives: **P13** (D1–D3 — the seven are a vocabulary: config keys, a CLI flag
for six of them, a request key each, a bundle stamp and a switch. It retires by
conscious lockstep, every selecting surface a permanent parse-time teaching
refusal, the name never reused; by 0225 D3's first track a vocabulary's
tombstone *is* the retirement — no warning release), **P5** (D1 — a retired key
has one home, `RETIRED_KEYS`; D2 — the keys' own vocabulary dies whole,
`LanesConfig`, `LaneCacheRule`, `AgentChoice`, `agentOf`, `lanesOf` and the
carriers; D3 — the agent choice had three homes, the config key, the switch and
the shell profile: the first two leave, the third stays the shell's), **P12**
(D1 — strict where a meaning is gone: a stored value the tool did not write
fails loading, loudly; the floors are not uncertain readings), **P8** (D1 —
nothing becomes a finding that needs no act: a project storing the tool's own
floors is refused nothing, and every refusal the ruling writes names its
remedy; D3 — a warning row whose claim cannot be true retires, not rewords),
**P10** (D1 — the floors said: `64`, `10`, `0`, `true`, `true`, `{}` and
`"opencode"` load and are ignored, and every project runs as it did; the
outputs that change by ruling are named), **P19** (every figure measured at
`c2a727009` by reading the source — the eight live keys' feeds traced through
the daemon's operations and the coordinator; the old watchdog spelling's
history searched and found unrecoverable, D1), **P16** (D1 — the pulling
coding agent's context window and clock are facts about the agent, never the
target directory's; the lease is the tool's only clock), **P14** (D2 — each
shell's grammar carries its own tombstone; the core learns no shell), **P21**
(D4 — nothing built for a surface where an agent declares its context window:
no reader would consume one; the push-era renderer's option and the pack's
slot are held, not moved), **P20** (D1 — no in-flight work touched: the floors
load; an in-flight creation record is left as found, Residuals), **P2** (every
row stands for the person's veto; the enactment waits on the maintainer's
word). Amends none formally. Tier at enactment: mechanism — seven config keys,
six request keys, eight CLI flags, two rename notices, a bundle stamp, a
switch, a status row and a wall gate, and their teachings; no prompt surface
moves, so the composition census's inventory and the goldens do not. The
ruling's change landed the record alone (uncommitted when the maintainer
accepted it); this change lands every changed row of the Category scope table
with it.

**S1 is enacted (2026-11-28, on the maintainer's word):** every **changed**
row of the Category scope table, the three packages in one change — the
seven keys value-sensitive entries of `RETIRED_KEYS` with their fix rule, the
five summary segments gone; eight flags usage tombstones (four still
swallowing their argument, four in `--probe`'s shape) and the watchdog's old
names teaching the retirement; the API's six request keys and `config.lanes`
400 from their own arms; the bundle grammar's `wrapup` tombstone; the
carriers, the keys' types and the loaders dead whole; the status row, the
wall's agent gate and the switch with their tombstone row; the reader
ratchet's docket seven rows to one; the teachings in lockstep. No prompt
surface moved: the composition census's inventory, the goldens and the
manual floor stand as they were. The calls the landing took where the ruling
left a detail open, and what it measured holding, are under "The enactment's
notes". Green: typecheck clean in the three packages, auto-core 1774 pass /
0 fail across 107 files, auto 135 / 1 skip / 0, auto-server 127 / 0.

premises this ruling changes: **plans/0321** (B2's bullet — "each takes 0225's
two tracks — a release of visible warning, then the tombstone": measured, no
key's drop changes a behavior, each reader having left with the push session
layer before the bullet was written; 0225 D3's first track is taken for all
seven, D1; the disposition table's B2 row), **plans/0326** (D5 — `agent`
stands in `READERS` on a reader by the ratchet's letter; measured here, the
reader's claim is false under pull, and the row leaves with the key — the
docket seven rows to one), **plans/0190** (D1 — the rendering's choice chain
names the config key; the refusal's input was the push run's fleet
intersection, which left with the loop in 0317; the capability's two readers
were the rendering and the refusal — both leave, and the capability stays the
adapter domain's, D4), **plans/0041** (D9 — the switch `OPENCODE_AUTO_AGENT`
overrides the config's agent; its one production reader is the row, and it
retires with the key, D3), **plans/0096** (D9 — `lanes.caches` the tier-1
config surface; D10 — `lanes.treeBudgetMB` the `auto` probe's budget: the
tier's knobs have no reader on the pull path, `treeLanes: "on"` is a plain
worktree and `auto` is B4's, D4), **plans/0150** (D4 — "the `autoNumber` config
key stays a constitutional key … what it gates narrows": the key leaves; the
floor derivation and its formulation teaching stand), **plans/0195** (D1's
interplay — the `--verify-idle`/`--verify-max` rename notices own their line:
the notices stay the one answer and teach the retirement instead of a rename,
D2), **plans/0052** (D4 — the overwrite baseline's list; D10/D11 — the fix
rule table's rename rule: a named drop now). Re-read, each standing as
written: **plans/0004** (strict failure over silent fallback, unknown keys
ignored — `RETIRED_KEYS` is its mechanism, used as it stands), **plans/0044
D2**, **plans/0061 R13**, **plans/0325 D1** and **plans/0327 D1** (the
value-sensitive retired key — D1's precedent, not its invention), **plans/0225
D3** (the first track), **plans/0218** (D1 — the claude adapter's translation
arm stays declined; its question is the adapter wave's and is not reopened
here), **plans/0296** (the tool spawns no agent session, ever — the reason
`agent` has nothing to select; untouched), **plans/0317** (the push layer's
demolition — stands), **plans/0319** (B4's docket for `parallel` and
`treeLanes: "auto"` — untouched), **plans/0327** (D5's holds and the callerless
deletions it docketed — `shellAdapter` joins that docket, D4).

## Category scope

The family: **the keys with no reader** — the seven config keys and every
surface that exists only to select, write, stamp, print or refuse them: the
grammars (the config's own, the CLI's flags, the API's request keys, the
bundle manifest's stamp, the run-scoped switch), the carriers, and `agent`'s
one reader with that reader's referent. The home-set is measured at ruling
time; every disposition is *at enactment*.

| home | carries | this ruling |
|---|---|---|
| `src/config.ts` | the seven `ProjectConfig` members; five defaults; `agentOf`, `lanesOf` with `LaneCacheRecord`, the `pick`s and the two `verifyIdle`/`verifyMax` fallbacks; the summary's five segments; twelve hint-table spellings; `RETIRED_KEYS.agent` (the contract-name rule) | **changed** (D1, D2: the keys leave; `RETIRED_KEYS` gains six and `agent`'s row is rewritten) |
| `src/config-fix.ts` | the `agent` drop; the `RENAMED` table and its rename loop; the header's alternative-spelling sentence | **changed** (D1: every stored copy dropped, named with its value; the rename becomes a drop) |
| `src/config-op.ts` | `ConfigKeys.agent`; the `claude` stamp and the `opencode` dropper; the bundle's `wrapup` stamp line | **changed** (D2: the carriers and the stamp go) |
| `src/bundle.ts` | the manifest's known field `wrapup`; `stamps.wrapup` and its parse | **changed** (D2: the field becomes the bundle grammar's tombstone; `stamps` is `parallel` alone) |
| `src/intent/types.ts` | `LanesConfig`, `LaneCacheRule` | **changed** (D2: dead whole — the config grammar was their one importer) |
| `src/opts.ts`, `src/plan.ts`, `src/transfer.ts` | `Opts.contextLimit`, `Opts.wrapup`; `planPrelude`'s and `transferDeterministic`'s `autoNumber`; the comments naming the flags or the keys | **changed** (D2: the carriers go; comments re-keyed). `DEFAULT_CONTEXT_LIMIT` **stays** (D4) |
| `src/switches.ts` | `SWITCH_ENV.agent`, `Switches.agent`, `AgentChoice`, the parse, the two log-line mentions; `RETIRED_SWITCHES` | **changed** (D3: the switch retires; its tombstone row) |
| `src/status.ts` | the wall's agent-dependence row; its imports of the two capability records, and `shellAdapter` and `shellProfile` off the `src/shell.ts` import | **changed** (D3: the row and the imports it alone uses go) |
| `src/wall.ts` | `WallCtx.externalDirectory` and `closeWall`'s step (0) | **changed** (D3: the gate goes) |
| `src/agent/opencode/server.ts:32`, `src/agent/claude/host.ts:16` | the capability records' entry-module re-exports | **changed** (D3: the lines go with their one importer) |
| `src/prompt-plan.ts`, `src/numbering.ts`, `src/script.ts`, `src/git.ts`, `src/agent/env.ts`, `src/agent/claude/host.ts` | comments naming `--auto-number`, `config.idleTime`, the switch, a selection helper that no longer exists | **changed** (comments re-keyed; no grammar moves) |
| `../auto/src/index.ts` | `--agent`, `--context-limit`, `--idle-time`, `--idle-max`, `--auto-number`, `--no-auto-number`, `--wrapup`, `--no-wrapup`: `VALUE_FLAGS`, `BOOLEAN_FLAGS`, `CONFIG_FLAGS`, the two synopses and their `options` lists, three `OPTION_HELP` rows, `FROZEN_OPTIONS`, `parseConfigFlags`; the `--verify-idle`/`--verify-max` rename notices; the `--tree-lanes` row's knob clauses; the amend example; `RETIRED_FLAGS` | **changed** (D2: eight usage tombstones; two notices re-taught) |
| `../auto-server/src/ops.ts` | six `CONFIG_REQUEST_KEYS`; `ConfigKeys.agent`; the six parsers; the `lanes` arm of "no flag"; the amend example; the `treeLanes` message's knob clause; three operations' `autoNumber` feeds | **changed** (D2: six request tombstones; `lanes` to the retired arm) |
| `test/config-reader-ratchet.test.ts` | the docket's six B2 rows; `READERS.agent`; `DOCKET_SIZE` | **changed** (the docket seven rows to one; `agent` leaves `READERS`) |
| `AGENTS.md`, `docs/structure.md`, `docs/shell-contract.md`, `docs/glossary.md`, `../auto/README.md`, `../auto/MANUAL.md`, `../auto-server/docs/daemon.md` | the keys, flags, request keys, the switch and the stamp taught as live | **changed** (D5) |
| `docs/releases.md` | the release record | **changed at the release event** |
| the tests of the three packages | the keys' pins, and the fixtures that store the floors | **changed** (the enactment's test home) |
| `test/golden/*`, the composition census's inventory | the standing pins | **held**: no prompt surface reads the seven |
| the agent domain — `AgentCapabilities.externalDirectory`, the two builtin records, `contract.ts`'s boundary row and its pinned translation case, `shellAdapter`, `ShellProfile.agent`, `registerAgentAdapter` | 0190 D1's capability and the shell contract's registry; reader-less from this change | **held**: the adapters' and the core/shell contract's, demolition-docketed (0297+), the adapter wave's question (0166 step 058) with them |
| the push-era renderer's `contextLimit` option and the pack's `{{contextBudget}}` slot (`src/prompt.ts`, `templates/intents/default.md`) | a granularity figure rendered by `decomposeRule` alone — unbound on the executor path | **held**: the prompt residue's (plans/0325 D5 — 0256 stage 6, or 0319's unbound-section docket) |
| `DEFAULT_CONTEXT_LIMIT` and `priorRoundBlock`; the wrap-up grant and its template; the numbering floor and its formulation sentence; `runBuild`'s own watchdog | what the keys' defaults stood for — always on | **held**: live under pull (D4) |
| `treeLanes: "auto"`, `parallel` | B4's pins | **held**: 0319's docket |
| the resume record's `wrapup` kind, the exit-boundary vocabulary's `wrapup`, the template registry's `wrapup` name | names that locate a standing grammar | **held** (plans/0327 D4's line) |
| `docs/principles.md:339` | an evidence citation naming `lanes.caches` | **held** here: the constitution's document moves at release cuts and by its own rulings |
| this document, `plans/INDEX.md` (this row and the pointers on rows 0041, 0052, 0096, 0150, 0190, 0195, 0321 and 0326), `AGENTS.md` (the navigation line) | the ruling's record | **changed** — this change |

## The family against the tree

Measured by reading the source at `c2a727009`.

| What stands | Where | The fit |
|---|---|---|
| Six keys no code reads | `contextLimit`, `idleTime`, `idleMax`, `wrapup`, `autoNumber`, `lanes` — the docket's rows (`test/config-reader-ratchet.test.ts`): validated, written, fed and printed, never branched on | push-era carriage whose reader left with the driver-run sessions and the test channel (0279; 0296; 0317) |
| `agent`'s one reader | `renderStatus` (`src/status.ts:58-86`, plans/0190 D1): under a declared wall the project's agent picks a capability record, and one without `externalDirectory` draws a ⚠ row saying the wall's close refuses | the refusal it names is `closeWall`'s step (0) (`src/wall.ts:573-586`), gated on `ctx.externalDirectory === false`; the one production `WallCtx` literal (`src/transfer.ts:352`) sets nothing, and the field's comment reads "the push loop's own floor, retired"; one test sets it by hand (`test/wall.test.ts:155`) |
| The switch | `OPENCODE_AUTO_AGENT` (`src/switches.ts:27`, plans/0041 D9): read at `src/status.ts:71` alone in production, validated at every parse | it exists to override the config's agent for a run; neither shell's profile names an agent (`../auto/src/index.ts:47-54`, `../auto-server/src/profile.ts:32-37`), so the chain is switch, key, `opencode` |
| What the defaults stood for | the executor's floors pass `DEFAULT_CONTEXT_LIMIT` (`src/executor-steps.ts:641`, `:722`), capping the prior-round digests at a quarter (`src/formulate-parts.ts:114`); the wrap-up grant renders `wrapup.md` (`src/executor-coordinator.ts:268`); the numbering floor derives with no switch (`src/numbering.ts`), taught in every formulation floor (`src/prompt-plan.ts:415`, `:421`); `runBuild` passes its own `idleMs`/`maxMs` (`src/round-close.ts:207-208`) | always on, whatever the keys held — a stored `false` was already ignored |
| `lanes`' three knobs | `caches`, `treeBudgetMB`, `sparseFloor` (`src/config.ts:545-591`): validated and nothing else | tier 1's surface (plans/0096 D9/D10) — the `auto` probe and the lane workers' cache homes; `treeLanes: "on"` under pull adds a plain worktree (`src/executor-worktree.ts`, `git worktree add` at `src/git-worktree.ts:85`) and reads none |
| The grammars | `ProjectConfig` and its defaults; twelve hint spellings (`src/config.ts:386-407`); the CLI's four value flags and four boolean flags (`../auto/src/index.ts:86`, `:174`, `:889`); the API's six request keys (`../auto-server/src/ops.ts:280-294`); the manifest's `wrapup` (`src/bundle.ts:116`, `:220-223`) | each selects a value nothing reads; no shipped manifest carries the stamp |
| The old spelling | `verifyIdle`/`verifyMax`: the loader's fallbacks (`src/config.ts:479-480`), `fix`'s `RENAMED` (`src/config-fix.ts:81-84`, `:126-134`), the CLI's two rename notices (`../auto/src/index.ts:1523-1530`, `:1980-1981`) | they name the watchdog; their rename target leaves here |
| The teachings | `AGENTS.md`'s operational line; `docs/glossary.md:148`, `:153`, `:307`, `:335`, `:346`; `docs/structure.md:101`; `docs/shell-contract.md:42`, `:48`, `:156`, `:164`; `../auto/README.md` (31 lines — five config rows, five option rows, the fix table, the section `:974-1000`, the switch table `:1231`, `:1248`, the tier-1 description `:620-623`); `../auto/MANUAL.md:51`; `../auto-server/docs/daemon.md:848` | each names a key, a flag, a switch or a stamp as live |

The tests that pin it: behavior in `test/config.test.ts` (54 lines — the
defaults, the summary, the loaders, `RETIRED_KEYS` by equality at `:225`),
`test/config-fix.test.ts` (12 — the `agent` drop, the rename),
`test/config-op.test.ts` (7), `test/banner.test.ts` (6 — the hint table, the
summary), `test/bundle.test.ts` (`:131-154` — the stamps),
`test/config-reader-ratchet.test.ts` (5), `test/wall.test.ts` (`:155` the
gate, `:176-192` the row), `test/switches.test.ts` (8),
`test/agent-claude.test.ts` and `test/agent-server.test.ts` (21 — the switch as
an env-isolation fixture, and the capability pins); the fixtures storing the
floors across the core's 27 files / 142 lines in all — nine goldens among
them matching only the formulation floor's standing "auto-numbering"
sentence, which stays;
`../auto/test/e2e.test.ts` (136 lines in the one file — three named tests
become the tombstones', at `:794`, `:831` and `:871`, and the rename-hint test
at `:341`); and in `../auto-server`, `test/ops.test.ts` (18 lines),
`test/project-creation.test.ts` (8), `test/ws-protocol.test.ts` (1),
`test/fixtures/project.ts` (1). `../auto/test/docs-truth.test.ts` holds the
README's switch table to `SWITCH_ENV` and `RETIRED_SWITCHES` one-for-one, and
moves with D3 by construction.

### The other eight keys, re-traced

The maintainer's question — is every key unused now — answered by the same
reading. Each live key, its reader and the feed that reaches it:

| key | the reader | the feed at `c2a727009` |
|---|---|---|
| `intent` | the pack every grant's prompt renders under (`src/executor-steps.ts:622`); the wall's admission instrument through the advance | the snapshot loads the config at every wire act (`:467`, `:618`); `sync` reads it too (`src/sync.ts:231`) |
| `mode` | the mode's templates the grants render under (`loadModes(dir)[config.mode]`, `src/executor-steps.ts`) | the same snapshot |
| `phases` | a new round's phase list where no released roadmap line names them (`src/plan.ts:834`) | the daemon's close, task-add, plan, transfer and clarify operations (`../auto-server/src/ops.ts:794`, `:843`, `:917`, `:984`, `:1025`) |
| `build` | the project's build command at the round close; a failure blocks (`src/round-close.ts:109`) | the task-add, plan and transfer operations, through `roundCloseProblems` (`src/transfer.ts:408-788`, `src/plan.ts:342`, `:708`) |
| `scanExempt` | the globs the round-close P1 scan skips (`src/round-close.ts:96`) | the same three operations |
| `isolate` | nested repositories switched onto `auto/R-NN` at the establishment (`src/plan.ts:838`) | the same, through `establishRoundSetup` (`src/transfer.ts:680`, `src/plan.ts:1281`) |
| `executorLease` | every grant's lease window and cap (`src/executor-coordinator.ts:2286`) | the coordinator reads the config at each grant |
| `treeLanes` | `on` alone: a ready task declaring `Touches` takes a separate worktree (`src/executor-coordinator.ts:2110`); `auto` has no reader (plans/0326) | the same |

`parallel`, the sixteenth, is B4's.

## D1 — The keys retire; the tombstone is the retirement

- The seven leave `ProjectConfig`, `CONFIG_DEFAULTS`, the summary
  (`formatProjectConfig`), the hint table (`CONFIG_KEY_HINTS`, so
  `CONFIG_KEY_SPELLINGS`) and the loaders. They join `RETIRED_KEYS`
  (`src/config.ts`) — the one home of retired keys, where `agent` already
  stands for its pre-M6.1 meaning — and take that table's own precedent for a
  key whose floor value the tool itself wrote (0044 D2, 0061 R13, plans/0325
  D1, plans/0327 D1), key by key:

  | key | loads and is ignored | fails strict loading | the refusal teaches |
  |---|---|---|---|
  | `contextLimit` | `64` | any other value | a coding agent holding a grant carries its own context window; the tool renders none |
  | `idleTime` | `10` | any other value | the script watchdog left with the push run; the tool's only clock is the lease (`executorLease`) |
  | `idleMax` | `0` | any other value | the same |
  | `autoNumber` | `true` | `false`, anything else | auto numbering is always on — task numbers never repeat (the floor derivation) |
  | `wrapup` | `true` | `false`, anything else | the wrap-up grant always renders |
  | `lanes` | `{}` | any other value | tier 1's knobs have no reader; `treeLanes: "on"` adds a plain worktree |
  | `agent` | `"opencode"` | `"claude"`, a contract name, anything else | the tool starts no session under the executor protocol — each agent claiming a grant brings its own host |

  Every failure carries one message shape — `<key>: <value> is retired (<what
  stands>, plans/0321 B2): remove the key` — and the loader's callers append
  the `fix` hint as they do for every retired key.
- `fix` drops every stored copy, named with its value (0052 D4) — the floors
  included, by the B3 rule's shape (`src/config-fix.ts:120-122`). The `agent`
  arm guarded by `retiredValue` (`:123-125`) joins that loop, and the header's
  list of alternative spellings loses `agent "opencode"`.
- **The watchdog's first spelling.** `verifyIdle` and `verifyMax` take no
  `RETIRED_KEYS` row. They were never `ProjectConfig` members in this corpus's
  history: the loader read them as fallbacks and `fix` renamed them. The
  fallbacks go; to the loader they are unknown keys, ignored (plans/0004's
  rule); `fix` drops each as a named discard where it renamed. A row would fail
  any project still carrying the old spelling, at any value — a working
  project blocked over a key no reader had under pull — and the spelling's own
  default is not recoverable in this history to make the row value-sensitive
  (`git log -S verifyIdle -- src/config.ts` reaches the package's first commit
  with the fallback already in place).
- **0225 D3's track, for all seven.** 0321 B2 gives its keys the second track
  because each "carries a person-chosen value whose silent drop would change
  behavior". Measured, none does: each reader left with the push session layer
  (0317) before the bullet was written, and the default's behavior already
  holds whatever the value — a stored `autoNumber: false` numbered
  automatically, a stored `wrapup: false` rendered the wrap-up. Nothing is
  dropped silently in any case: a value the tool did not write is refused,
  loudly, with its remedy. The tombstone is the retirement, as plans/0325 D1
  and plans/0327 D1 took it for their keys; 0321 B2's second track is declined
  by measurement.
- **`RETIRED_KEYS` is fifteen names**, pinned by equality where plans/0327
  pinned nine: `commit`, `verify`, `agent`, `source`, `destDir`, `subtask`,
  `testByDriver`, `handoverTest`, `acceptanceGate`, `contextLimit`, `idleTime`,
  `idleMax`, `autoNumber`, `wrapup`, `lanes`. The names stay reserved forever
  (0052 D3).

**The floor (P10), said.** A project storing the floors renders and runs as it
did. Three outputs change by ruling: the config summary loses five segments —
`agent`, the watchdog, `auto-number on`, `wrapup off`, `context-limit` — in
`status`, init's and amend's line and the amend operation's result; a fresh
init's `config.json` is two keys, `mode` and `phases`; a wall-declared
project's `status` no longer carries the agent row (D3). Every project init
wrote carries the five floors today; `fix` names each once. The composition
census's inventory and the goldens do not move: no prompt surface reads the
seven.

## D2 — The surfaces that select them answer the tombstone

Each a permanent parse-time teaching refusal (0053 §10 B4: a retired flag is a
usage error, never silently ignored):

- **The CLI.** Eight flags leave. `--agent`, `--context-limit`, `--idle-time`
  and `--idle-max` join `RETIRED_FLAGS` (`../auto/src/index.ts`) as value flags
  in `COMMIT_FLAG_RETIRED`'s shape — the argument swallowed, never read as the
  directory; `--auto-number`, `--no-auto-number`, `--wrapup` and `--no-wrapup`
  leave `BOOLEAN_FLAGS` and join it in `--probe`'s shape (plans/0327's call 7).
  Each names the retirement, what stands and the stored key's rule:
  "`--context-limit` is retired (plans/0321 B2): a coding agent holding a
  grant carries its own context window. A stored `contextLimit: 64` still
  loads and is ignored; any other stored value fails loading (opencode-auto
  fix <dir> drops the key)". `CONFIG_FLAGS`, the two synopses and their
  `options` lists, the `OPTION_HELP` rows `auto-number`, `wrapup` and `agent`,
  `FROZEN_OPTIONS` and `parseConfigFlags` lose them; the amend "name at least
  one key" example names a live key. The `--verify-idle`/`--verify-max`
  notices stay the one answer for their line (plans/0195 D1) and teach the
  retirement: the watchdog left with the push run, and neither spelling has a
  reader.
- **The API.** `config.agent`, `config.contextLimit`, `config.idleTime`,
  `config.idleMax`, `config.autoNumber` and `config.wrapup` leave
  `CONFIG_REQUEST_KEYS`; `config.lanes` leaves the "no flag" arm. Each answers
  400 from its own arm in `subtask`'s shape; `ConfigKeys.agent` and the six
  parsers go; the amend example names a live key; the `treeLanes` message
  loses its clause naming the `lanes.*` knobs. The staged creation refuses
  through the same parse (`../auto-server/src/project-creation.ts:193`) and
  changes nothing itself.
- **The bundle grammar.** `wrapup` leaves the manifest's known fields
  (`src/bundle.ts:116`), and a manifest carrying it fails its parse —
  "`bundle.json` wrapup is retired (plans/0321 B2): the wrap-up grant always
  renders — remove the stamp" — so `POST /projects` answers 400 with it and
  `init --intent` exits 1, nothing written. `stamps` is `parallel` alone; the
  stamp line (`src/config-op.ts:192`) goes.
- **The core sequence** loses its agent carrier — `ConfigKeys.agent`, the
  `claude` stamp and the `opencode` dropper (`src/config-op.ts:44`, `:182`,
  `:206`). A full-overwrite init discards and names a failing value, as
  `loadOverwriteBaseline` already does; a floor sinks with the save.
- **The carriers** go with the keys (P5): the option fields
  `Opts.contextLimit` and `Opts.wrapup` (`src/opts.ts`); `planPrelude`'s and
  `transferDeterministic`'s `autoNumber`, with the task-add, plan and transfer
  operations' feeds; the types `LanesConfig` and `LaneCacheRule`
  (`src/intent/types.ts`), whose one importer was the config grammar;
  `agentOf`, `lanesOf` and `LaneCacheRecord`.
- **The name is never reused.** The seven join the glossary's tombstone key
  names beside `source` and `destDir` (0052 D3).

## D3 — `agent`'s reader, its gate and its switch leave

plans/0326 D5 left one question to this slice: whether `agent`'s reader is
live. It is not, and the ruling takes the reader with the key:

- **The status row** (`src/status.ts:58-86`, plans/0190 D1's rendering) goes,
  and with it the imports it alone uses: the two capability records, and
  `shellAdapter` and `shellProfile` off the `src/shell.ts` import. The row
  warns that the wall's close refuses under an agent without
  `externalDirectory`; that refusal cannot fire (below), and under pull the
  tool knows no agent to warn about. The two entry-module re-exports it alone
  imported (`OPENCODE_CAPABILITIES`, `CLAUDE_CAPABILITIES` —
  `src/agent/opencode/server.ts:32`, `src/agent/claude/host.ts:16`) go with
  it; the adapters' own clients keep the records.
- **The wall's agent gate** (`WallCtx.externalDirectory`, `src/wall.ts:120-124`;
  `closeWall`'s step (0), `:573-586`) goes. Its one input was the push run's
  fleet intersection (plans/0190 D1's refusal, 0055 §8.5), which left with the
  loop in 0317; no production caller has set the field since, and its remedy
  text names the config's `agent` key and an agent fleet the tool no longer
  assembles. The one test that sets it by hand goes with the gate.
- **The switch** `OPENCODE_AUTO_AGENT` (plans/0041 D9) retires: `SWITCH_ENV`,
  `Switches.agent`, `AgentChoice`, the parse and the two log-line mentions go,
  and `RETIRED_SWITCHES` gains its row — a set variable is ignored with the
  notice, the table's contract. It existed to override the config's agent for
  a run; its one production reader was the row. The README's switch table
  moves with `SWITCH_ENV` by the docs-truth census.
- **What this does not answer.** plans/0190 D1's question — whether the wall's
  deny reaches a project's sessions — is not answered here; it stops being the
  tool's to ask. Under pull the tool neither runs the sessions nor knows the
  agent, and the deny reaches those sessions whose agent reads `opencode.json`
  — a fact about the person's agents that no config key declares (Residuals).

## D4 — What stays, and with whom

- **The tool's own context budget.** `DEFAULT_CONTEXT_LIMIT`
  (`src/opts.ts:194`) and `priorRoundBlock`'s quarter of it stay: a limit on
  what the tool inlines into a formulation prompt, not a claim about any
  agent. Its two comments name the retired flag and are re-keyed.
- **Always on, by the key's default.** The wrap-up grant and its template
  (`src/executor-coordinator.ts:268`, `src/template.ts:101`); the numbering
  floor and its formulation sentence (nine goldens stand).
- **The build's watchdog** is `runBuild`'s own — `idleMs`, `maxMs`, the cap:
  `src/script.ts`'s options, never the keys'.
- **`treeLanes`.** `on` is live and reads none of the `lanes` knobs. `auto` is
  B4's (0319's docket): this ruling strikes the two texts that teach `auto` by
  way of the knobs — the `--tree-lanes` row and the `treeLanes` message — and
  rules nothing else about it.
- **The push-era renderer's option and the pack's slot.** `src/prompt.ts`'s
  local `contextLimit` and `{{contextBudget}}` (`:150`, `:633`), rendered by
  `decomposeRule` (`:281`) alone and bound by nothing on the executor path:
  the prompt residue's (plans/0325 D5). Moving them would move the inventory
  and the pack's copy for a ruling about config keys (P21). No production path
  fed the option before this retirement either.
- **The agent domain.** `AgentCapabilities.externalDirectory` and the two
  builtin records, `contract.ts`'s boundary row and its pinned translation
  case, `shellAdapter` (caller-less from this change), `ShellProfile.agent`,
  `registerAgentAdapter`: the adapters' and the core/shell contract's,
  demolition-docketed (0297+). The capability was built so a later adapter
  ruling flips one value and lifts the refusal (plans/0190 D1); with the
  refusal and the row gone it has no reader, and leaves with the adapters.
- **Names that locate a standing grammar** stay (plans/0327 D4's line): the
  resume record's `wrapup` kind, the exit-boundary vocabulary's `wrapup`, the
  template registry's `wrapup`.

## D5 — The teachings follow, in the same change

`AGENTS.md` (the operational line's attribute list loses the eight flags; the
reader ratchet's line; this retirement's navigation line); `docs/structure.md`
(the Numbering row's `--auto-number`; the options and config rows);
`docs/shell-contract.md` (one dated absorb notice — a shell drops `--agent`,
`agentOf`, `AgentChoice` and the switch, and the registration recipe's item
loses them; the full-overwrite baseline's list); `docs/glossary.md` (the
context-limit and watchdog rows retired in the register's form; the
agent-filter row; the auto-numbering row; the retired-key row gaining the
names); `../auto/README.md` (five config rows one **Retired** row in
`commit`'s form; the options table, the synopses and the examples without the
flags; the fix table's two rows; the agent section replaced by one retirement
note; the switch table; the tier-1 description without the knobs; the
compatibility table's examples re-pointed); `../auto/MANUAL.md` (the key list
init writes — plans/0325's miss with it); `../auto-server/docs/daemon.md` (one
comment). `docs/releases.md` at the release event.

## For the review

The calls this ruling takes beyond the maintainer's words:

1. **The stored-key track** — 0225 D3's first for all seven; 0321 B2's second
   declined by measurement (D1).
2. **The old spelling takes no tombstone row** — the loader ignores it, `fix`
   drops it named (D1). The alternative is a row strict at any value; it fails
   a working project.
3. **The switch retires with the key** (D3). The alternative is to hold it
   with the agent domain: an unread switch whose README row still teaches an
   override of a retired key.
4. **The wall's agent gate goes with the row** (D3) — a gate no caller can
   trip, teaching a retired key.
5. **The agent domain is held, not touched** (D4): the capability, the
   registry accessor, the shell profile's agent — the adapters' demolition
   takes them.
6. **`lanes` retires whole**, and the two `auto` texts lose their knob
   clauses; `auto`'s standing is B4's (D4).
7. **The context budget stays as the tool's own cap**; the push-era renderer's
   option and the pack's slot are held, not moved (D4).
8. **One lockstep, not slices.** The three packages compile against one
   `ProjectConfig`, and the key's type is the hinge: a smaller cut opens a
   dual-meaning window (P13).
9. **The reader ratchet's docket: seven rows to one.** Nine keys remain — six
   with a reader, two init-stamped, `parallel` docketed for B4 — so the
   stage's gate waits on B4 alone.
10. **"Defined by the pulling coding agent" is read as the reason the keys
    leave**, not as a request for a surface where an agent declares its
    context window: no reader would consume one (P21).

## The enactment (one lockstep, on the maintainer's word; always-green) — S1 enacted 2026-11-28

| the change | the test home |
|---|---|
| S1 — the retirement (**enacted 2026-11-28**): every **changed** row of the Category scope table, the three packages in one change | **core** — `test/config.test.ts`: the keys absent from the defaults and the summary; the floors load and are ignored; every other value fails strictly, naming the retirement; `RETIRED_KEYS` exactly the fifteen names; the overwrite baseline discards and names a failing value. `test/config-fix.test.ts`: `fix` drops every stored copy, the floors and `agent: "opencode"` included; the old spelling dropped, not renamed. `test/config-op.test.ts`: a stored `agent: "claude"` refuses the sequence with the loader's message and the fix hint; the floors sink with the next save. `test/bundle.test.ts`: the shipped manifests carry no `wrapup`; a manifest carrying it fails its parse; `stamps` is `parallel` alone. `test/executor-steps.test.ts`: a stored non-floor value answers `blocked` `config` carrying the loader's message at the preview, the menu and a claim; no arm names the keys. `test/config-reader-ratchet.test.ts`: the docket one. `test/wall.test.ts`: the gate's one setup and the row's three pins gone; the close's refusal arms kept. `test/switches.test.ts`: the switch's row in `RETIRED_SWITCHES`, a set variable noticed and ignored. `test/banner.test.ts`: the hint table naming none of the twelve spellings; the summary. `test/agent-claude.test.ts`, `test/agent-server.test.ts`, `test/agent-events.test.ts`, `test/agent-client.test.ts`, `test/import-direction.test.ts`: the env-isolation fixtures without the switch and the comment re-keyed; the capability pins standing. **CLI** — `test/e2e.test.ts`: the eight flags usage errors on init and amend in their shapes, naming the retirement, nothing written; the `--verify-idle`/`--verify-max` notices teaching the retirement; the stored keys' tracks and `fix`'s drop through the real binary; a fresh config of two keys. `test/docs-truth.test.ts`: the switch table without the row. **server** — `test/ops.test.ts`: the six request keys answer 400 on init and on amend beside a live key, `config.lanes` from the retired arm; a stored `"claude"` refuses with the fix operation named. `test/project-creation.test.ts`: the creation refuses the keys; a retired-stamp bundle answers 400 and books nothing. `test/fixtures/project.ts`: without the floors |

The standing pins: the composition census's inventory and every golden
unmoved; `test/manual-prompts-ratchet.test.ts` untouched (the manual floor
never names the keys — measured); `test/numbering.test.ts` (the floor
derivation) standing. Held so at the enactment: none of the three moved.

### The enactment's notes (S1, 2026-11-28)

The calls the landing took where the ruling left a detail open, and what it
measured holding:

- **The amend examples name a live key.** The CLI's "name at least one key"
  refusal examples `opencode-auto amend <dir> --tree-lanes on`, the API's
  `{"config":{"treeLanes":"on"}}` — `on` the one `treeLanes` value with a
  reader; `parallel` and `auto` stay out of the examples, B4's docket.
- **The two `auto` texts.** The `auto = …` clauses — which taught the value by
  way of the knobs — are replaced in the `--tree-lanes` row, its CLI refusal
  and the server's `treeLanes` message by one factual clause: "auto is
  accepted and read by nothing under the executor protocol (plans/0319's
  docket)". The same strike in three comments (`ProjectConfig`'s `treeLanes`
  entry, the two tree-lanes parse comments). Nothing else about `auto` is
  ruled; the row's push-era tier prose around it is the doc pass's.
- **The held agent domain, its comments re-keyed.** The capability records,
  `shellAdapter`, `ShellProfile.agent` and `registerAgentAdapter` stand as
  ruled (D4). The comments that claimed the close refuses and the status row
  renders — `src/shell.ts`'s two `externalDirectory` comments, the claude
  host's header (which named a selection helper gone since the push layer),
  the capability pins' two — now say reader-less; `src/wall.ts`'s design
  narrative records the gate's taking, and `src/status.ts` one parenthetical
  where the row stood.
- **The watchdog's notices, one text.** `WATCHDOG_FLAG_RETIRED` serves the
  dead `refuseFrozenFlags` line and amend's block alike (P5: one home) —
  teaching the retirement, the rename target that left, and `fix`. Measured
  and pinned: on amend the notice answers only beside a live key, the "name
  at least one key" refusal preceding it in the standing order.
- **`fix`'s lists.** The refused opt-ins' loop widened to a named list of ten
  keys (`DROPPED_RETIRED_KEYS` — the shape the ruling named for `agent`'s
  arm), the first spelling its own list beside it.
- **The creation fixture's stamp.** The measurement "a request's key
  outranks a manifest's stamp" (plans/0325) stood over `wrapup`; it now
  stands over `parallel`, the one stamp the manifest grammar has left.
- **The tests, three findings.** (a) Three standing CLI tests — the
  parallel, scan-exempt and isolate "amend keeps it" sequences — carried a
  `commitFixture` after a no-op amend sequence that passed only by accident:
  the loaded config's key order differed from init's write, so the amend left
  the tree dirty. With the floors gone the orders agree, the amend is a true
  no-op and the tree is clean; the three redundant commits were dropped, the
  overwrite gate opening on a clean tree. (b) `OPTION_HELP` is 32 rows to 29
  — the test's floor moves with them (`> 30` to `> 27`). (c) The unknown-option
  suggestions still name `--idle-time` / `--idle-max`: a retired flag stays in
  `KNOWN_FLAGS`, every retired flag's standing shape — the suggestion leads
  to the retirement one round trip away, as `--phases`' once did (0193 D2).
- **The fixture footprint, re-measured.** The ruling's "27 files / 142
  lines" did not reproduce under any one pattern. Measured here by `git grep`
  at `c2a727009` over the three packages' tests, for the seven keys' names,
  the eight flags and the switch's: fourteen files, 195 lines (the nine
  goldens' standing "auto-numbering" sentence beside them, which stays); the
  typed compiler enumerating 57 errors across four core test files and the
  server's one. Seventeen test files changed: twelve core, three server, two
  CLI. Eleven still name a key or flag by design — the tombstone pins — 119
  lines.
- **The reader ratchet's count.** auto-core stands at 1774 from 1779: the
  ratchet generates one test per `ProjectConfig` member and one per cited
  reader, and seven members and one citation left — eight tests with them; the
  other suites net three new (the retired keys' pins, the floors' and the
  first spelling's). The docket going down is the ratchet working, not a pin
  lost.
- **Measured: the pins bite.** Fail-before — the untouched pins red against
  the retired source at the typecheck (above), and the CLI's untyped fixture
  red at runtime on its first run: five tests, one an expectation of the
  landing's own mis-copied, three the fixture accident above, one the row
  floor. Twenty-five mutations, each killed by its intended arm: the loader's
  floors (a key never retired, a floor refused, a message drifted, a row
  deleted), the summary and the hint table regaining a spelling, `fix`
  keeping a key or the floors or the first spelling, or renaming it again,
  the manifest tombstone gone or drifted, the switch's row deleted or
  drifted, a CLI tombstone entry gone and the watchdog notice teaching the
  rename, the server's arms falling to the generic refusal or accepting a
  key again. One harness verdict was corrected by hand: a test filter that
  matched no test reads as a failure, and that mutation was re-run with a
  matching filter — killed for real.
- **Held, and measured holding.** In the CLI README, the "with and without a
  registry" table's row still names `OPENCODE_AUTO_AGENT` and `init --agent`
  in its description of the retired registry, and the shell contract's C.1
  and its "Shell-supplied" bullet still describe the held agent domain's
  selection — governed by the new dated notice ("the newest notice and the
  current core source are the truth"); the demolition track's doc pass, with
  the adapter demolition. `src/prompt.ts` keeps its own local
  `DEFAULT_CONTEXT_LIMIT` (the push-era renderer's, D4).

## Residuals (docketed, not this change)

- **The wall's agent dependence under pull** — the deny reaches those sessions
  whose agent reads `opencode.json`, and the tool knows no agent. The wall
  family's: whether the wall carries a declaration about the person's agents is
  a ruling of its own.
- **`parallel` and `treeLanes: "auto"`** — B4's (0319's docket), with the
  question whether `treeLanes` as a whole is next read there.
- **The push-era renderer's `contextLimit` option and the pack's
  `{{contextBudget}}`; the agent domain's capability, accessor and profile
  field; the resume vocabulary** — 0256 stage 6's and the demolition track's
  (0279, 0297), each with its owner named at D4.
- **`docs/principles.md:339`** — an evidence citation naming `lanes.caches`:
  the constitution's document moves at release cuts and by its own rulings; the
  documentation pass's.
- **An in-flight creation record whose request named one of the seven** — its
  identical retry reaches the init operation's own 400, a retry without the key
  the different-request 409; the operator's inspection is the standing remedy
  (plans/0325's residual, the same shape). No normalization: the earlier
  daemon wrote no floor of these.
- **The reader ratchet's residual, this slice's share taken** — a cited reader
  proves a read, never its effect. This retirement is that review for `agent`;
  the other eight keys were re-traced by reading at `c2a727009` (the table
  above), not re-pinned.
- **The CLI README's push-run prose** around the retired rows and section — the
  demolition track's doc pass. Named at the enactment: the "with and without a
  registry" table's row, which describes the retired registry over
  `OPENCODE_AUTO_AGENT` and `init --agent`; the shell contract's C.1 and its
  "Shell-supplied" bullet, which describe the held agent domain's selection —
  the new dated notice governs both, and the adapter demolition rewrites them.

---

## The INDEX.md row, as landed (exact row, 6 columns)

    | 0328-unread-keys-retirement | Stage B2 of plans/0321 enacted, 2026-11-28, on the maintainer's word — the ruling drafted at their order from their word that plans/0321 B2's six docketed keys are unused (the first three the pulling coding agent's to define, the last three always at their default), their question whether every key in config.json is unused now, and their word on the seventh — push mode is gone, so agent goes too; accepted the same day, S1 in one lockstep. Measured at c2a727009 by reading the source: eight of the sixteen ProjectConfig keys are read on the pull path (intent, mode, phases, build, scanExempt, isolate, executorLease, treeLanes "on" — each feed traced through the daemon's operations and the coordinator), the six docketed keys have no reader, and agent's one reader is a status row whose claim is false under pull — the wall's close it says refuses cannot fire, its gate's one input having left with the push loop (0317). Stage B2 retires seven keys in one lockstep: D1 the keys join RETIRED_KEYS value-sensitive by 0044 D2's precedent and 0225 D3's first track — the floors the tool wrote (64, 10, 0, true, true, {} and "opencode") load and are ignored, every other value fails strictly naming what stands, fix drops every copy named with its value, RETIRED_KEYS fifteen names pinned by equality; 0321 B2's second track declined by measurement (no key's drop changes a behavior — each reader left with the push session layer before the bullet was written); the watchdog's first spelling (verifyIdle, verifyMax) takes no row — the fallbacks go, fix drops it named, the old default unrecoverable in this history. D2 each selecting surface a permanent parse-time teaching refusal — the CLI's eight flags usage tombstones in RETIRED_FLAGS (four in COMMIT_FLAG_RETIRED's shape, four in --probe's), the --verify-idle/--verify-max rename notices teaching the retirement, the API's six request keys 400 from their own arms and config.lanes from the retired arm, the bundle manifest's wrapup field a parse failure, the carriers and the keys' types (LanesConfig, LaneCacheRule, agentOf, lanesOf) dead whole, the name never reused. D3 agent's reader, its gate and its switch — the status row with its two capability-record imports, its two names off the shell import, and the two entry re-exports it alone imported, the wall's agent gate (WallCtx.externalDirectory and closeWall's step 0 — no production caller has set the field since 0317), the switch OPENCODE_AUTO_AGENT a RETIRED_SWITCHES row (its one production reader the row; 0041 D9's precedence chain losing the home it overrode); the wall's agent dependence under pull docketed, not answered. D4 what stays — the tool's own context budget (DEFAULT_CONTEXT_LIMIT capping the prior-round block), the wrap-up grant and the numbering floor always on, treeLanes "on" a plain worktree reading none of the lanes knobs (auto B4's), the push-era renderer's contextLimit option and the pack's {{contextBudget}} slot held with the prompt residue, the agent domain's capability, registry accessor and profile field held with the adapters. D5 the teachings follow in the same change. No prompt surface moves: the composition census's inventory and the goldens stand; the reader ratchet's docket seven rows to one (parallel, B4's). One lockstep across the three packages on the maintainer's word; ten calls beyond the words listed for the review, the landing's own under its enactment's notes | active-authority | P2, P5, P8, P10, P12, P13, P14, P16, P19, P20, P21 | src/config.ts (`RETIRED_KEYS`, `CONFIG_DEFAULTS`, the summary, the hint table; S1) + src/config-fix.ts (`DROPPED_RETIRED_KEYS`, `WATCHDOG_FIRST_SPELLING`; S1) + src/config-op.ts + src/bundle.ts (the manifest tombstone) + src/switches.ts (`RETIRED_SWITCHES`) + src/status.ts + src/wall.ts + src/opts.ts + src/plan.ts + src/transfer.ts + src/intent/types.ts + src/agent/opencode/server.ts + src/agent/claude/host.ts (the re-exports; S1) + ../auto/src/index.ts (`RETIRED_FLAGS`, `WATCHDOG_FLAG_RETIRED`; S1) + ../auto-server/src/ops.ts (S1) + docs/structure.md + docs/shell-contract.md + docs/glossary.md + ../auto/README.md + ../auto/MANUAL.md + ../auto-server/docs/daemon.md (S1) + test/config.test.ts + test/config-fix.test.ts + test/config-op.test.ts + test/bundle.test.ts + test/executor-steps.test.ts + test/config-reader-ratchet.test.ts + test/wall.test.ts + test/switches.test.ts + test/banner.test.ts + test/agent-claude.test.ts + test/agent-server.test.ts + test/import-direction.test.ts + ../auto/test/e2e.test.ts + ../auto/test/docs-truth.test.ts + ../auto-server/test/ops.test.ts + ../auto-server/test/project-creation.test.ts + ../auto-server/test/fixtures/project.ts (S1) + plans/0328-unread-keys-retirement.md (this record) + plans/INDEX.md (this row and the pointers on rows 0041, 0052, 0096, 0150, 0190, 0195, 0321 and 0326) + plans/0321-target-directory-surfaces-direction.md (the B2 bullet, B1's note, the disposition row) + plans/0326-config-reader-ratchet.md (D5's answer) + AGENTS.md (the navigation line and the operational line) | (open — ships with the next release) |

## The AGENTS.md navigation line, as landed, under "Project surfaces and the person's commands"

    - The keys with no reader's retirement (`contextLimit`, `idleTime`, `idleMax`, `wrapup`, `autoNumber`, `lanes`, `agent` — the keys, the CLI flags, the API keys, the bundle's `wrapup` stamp, the `OPENCODE_AUTO_AGENT` switch, the `agent` status row and the wall's agent gate; retired in one lockstep) → `src/config.ts` (`RETIRED_KEYS`) + `src/config-fix.ts` + `src/config-op.ts` + `src/bundle.ts` + `src/switches.ts` (`RETIRED_SWITCHES`) + `src/status.ts` + `src/wall.ts` + `src/agent/opencode/server.ts` + `src/agent/claude/host.ts` + `../auto/src/index.ts` (`RETIRED_FLAGS`) + `../auto-server/src/ops.ts` + `test/config.test.ts` + `test/config-fix.test.ts` + `test/config-op.test.ts` + `test/bundle.test.ts` + `test/executor-steps.test.ts` + `test/wall.test.ts` + `test/switches.test.ts` + `test/banner.test.ts` + `test/config-reader-ratchet.test.ts` + `../auto/test/e2e.test.ts` + `../auto-server/test/ops.test.ts` + `../auto-server/test/project-creation.test.ts` + `plans/0328-unread-keys-retirement.md`

<!-- auto: eof -->
