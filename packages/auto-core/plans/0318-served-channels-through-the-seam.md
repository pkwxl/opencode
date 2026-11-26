# 0318 — the served channels render through the seam: 0283's category completed

Status: **enacted, 2026-11-26.** A ruled defect of the served-channel family,
found at the demolition's close and fixed category-complete.

The trigger was the daemon suite's own output at `31f2d5e59` (the tree the
0316+0317 demolition left green): the open round's close stop printed
`execute it with: opencode-auto-server run /tmp/…` — a subcommand the server
binary refuses (its command surface is serve, register, unregister,
projects, token, executor-hub and worker), and a command the CLI binary
answers with 0283's permanent tombstone. The census behind it: plans/0283
re-keyed both shells' profiles and the lines that already rendered through
plans/0193 D3's seam, and recorded "no served line teaches a dead command" —
but every line that had *hard-coded* the channel (`${bin} run`, a backticked
`run`, a command held in a variable) never reached the seam, and the
`clarify` channel had no renderer at all. Measured with the ratchet this
ruling lands (its six shapes, over `packages/auto-core/src` at `31f2d5e59`):
**72 mentions on 47 lines in 18 modules.** The core suite could not see
them: it runs under the default profile, where the seam renders the
historical `<bin> <command> <dir>` wording byte-for-byte, so a pin there
cannot tell a seam-routed line from a hand-built one.

Derives **P8** (every surfaced line teaches its remedy — a remedy naming a
command the serving shell refuses teaches nothing; the close-audit unit's
remedy now also names the grant kind it is claimed as), **P5** (one home per
channel name: the seam's renderers and the new `advanceChannel` hold the
names, the callers never build them; the survivors are one shrink-only
table), **P10** (the floor: under the default profile every converted line
renders byte-identically, so the core suite's pins stand where the wording
is the historical one — the change is the ruled defect's own exemption, the
floor never masking it), **P12** (fail loud: no served line answers a
refused command, and the deferred survivors fail the scan on growth rather
than riding silently), **P13** (no vocabulary moves — 0283's CLI tombstones
stand as ruled; the `clarify` channel joins the seam additively with
shell-contract §C.1 in lockstep), **P14** (the core never names the daemon:
one hard-coded route left `src/transfer.ts` for the seam), **P19** (the
census measured at `31f2d5e59` and re-measured after; each site's
reachability measured by its callers), **P21** (the seam grows exactly what
the measured lines needed — a `clarify` renderer and the mode split five
call sites repeated; the sibling sub-family's channels wait for their own
slice). Amends none — no principle statement moves. Tier: requirement (the
served-channel family, P8's remedy-teaching letter on the seam 0193 D3
ruled) beside core code, both shells' profiles and tests in all three
packages.

premises this ruling changes: **plans/0283** (its Category scope's
completeness claim — "no served line teaches a dead command" — measured
incomplete for the hard-coded shapes; completed here, its enumeration
re-read below), **plans/0101 D4** (the closing pointer and the phase
router's missing-index refusal named the channels as commands), **0061 E3**
(`routePhase` took the bin name and the phases value as call inputs and
built the command itself), **plans/0128** (the fork's success lines taught
`run --stop-after`), **plans/0058 / 0243** (the hand-added task's
provenance notes named `plan --new-task`). Re-read in this change:
**0193 D3** (stands — its seam is the home; its residual about `plan.ts`'s
CLI-grammar refusal rows stands untouched), **0101 D7** (stands for the
AGENTS.md block, deliberately deferred below), **0244 D4/D8** (the
cover-set lines' wording — the tail names the served run channel and the
grant kind), **0278** (stands; the stop lines now name the `audit` grant it
ruled), **0116 / 0204 / 0081 / 0169** (the clarify hold and next lines —
wording), **0106** (the Close hint's wording), **0205 D2** (the fixed
prefix's wording), **0053 D31/D33** (`continue`'s second notice aligned
with its first), **0189** (the wall's sealing refusal — wording), **0105
D5** (the brief's recovery rows render the channels; its dirty-tree row is
deferred below). Each stands as written for every surface this ruling does
not touch.

## Category scope

The family: **the served-channel family** — every line the core serves that
names a driver channel. Its rule, from 0193 D3 and 0283: a served line
names a channel in the shape the serving shell actually serves. The
home-set, measured at ruling time:

| home | disposition |
|---|---|
| `src/shell.ts` — the seam | **changed**: `ShellSurface.clarify`, `advanceChannel(phases, dir?)` |
| `src/clarify.ts`, `src/plan.ts`, `src/status.ts`, `src/close.ts`, `src/close-audit.ts`, `src/round-close.ts`, `src/fork.ts`, `src/wall.ts`, `src/driver-helper.ts`, `src/transfer.ts`, `src/phases.ts` | **changed**: the hard-coded channels render through the seam (D2, D3) |
| `src/task-add.ts`, `src/analysis.ts`, `src/round-brief.ts`, `src/prompt-plan.ts`, `src/config-op.ts` | **changed**: the driver-written hints and notes name the operations, never a command (D4) |
| `packages/auto/src/index.ts`, `packages/auto-server/src/profile.ts` | **changed**: both profiles render the `clarify` channel; the CLI's fork help and `continue` notice (D1, D2) |
| `test/served-channels.test.ts` (new) | **changed**: the ratchet and the service-profile pins (D6) |
| `test/phases.test.ts`, `driver-helper`, `fork`, `round-gates`, `task-add`, `tasks`, `transfer`, `banner` suites, `test/lanes.ts`; `packages/auto/test/e2e.test.ts`; `packages/auto-server/test/{ops,executor-e2e}.test.ts` | **changed**: the flipped pins and the service-profile pins |
| `templates/prompts/*.md`, `prompts/executor.md`, `templates/intents`, `templates/modes`, `templates/bundles` | **consistent, untouched** — the census found no retired-channel teaching in them (0283's and 0296's passes reached the templates) |
| `src/banner.ts`, `src/lock.ts`, `src/land.ts`, `src/install-prompts.ts`, the CLI's retirement notices | **consistent, untouched** — already through the seam, or naming live CLI commands on CLI-only surfaces, or P13's tombstones (a tombstone names its successor by design) |
| `src/agents-block.ts` (9 lines, 26 mentions) | **deliberately deferred** — the AGENTS.md block's preparation guidance is the push-era working model; see Residuals (a) |
| `src/driver-helper.ts` Row 11 (2 lines), `src/prompt-plan.ts`'s width sentence (1 line) | **deliberately deferred** — push-mechanic descriptions; Residuals (a) |
| `src/work-order.ts` (3 lines), `src/plan.ts`'s adopt and append rows | **deliberately deferred** — unreachable in production; Residuals (d) |
| the sibling sub-family: live CLI-only commands named where the daemon also serves the line (`close`, `fix`, `amend`) | **deliberately deferred** — a seam growth of its own; Residuals (b) |
| `packages/auto/src/index.ts`'s usage text (the push-pipeline region, ~23 lines) | **deliberately deferred** — the documentation pass; Residuals (c) |
| this document, the INDEX row, AGENTS.md's navigation lines, `docs/structure.md` (the shell-profile row, the tests table), `docs/shell-contract.md` §C.1 (the seam's channel list) | **changed** |

## D1 — the seam grows by what the measured lines needed

- **`ShellSurface.clarify`** — the release channel. A CLI command until
  0283 retired it with the other push commands; no shell serves it as a
  subcommand, and both now render their daemon's clarify operation (the CLI:
  `the clarify operation of a daemon (POST /projects/<project>/clarify —
  opencode-auto-server serve)`; the server: `the clarify operation (POST
  /projects/<p>/clarify)`). The default renders the historical `<bin>
  clarify <dir>` wording like every channel — the core suite's floor.
  0283 grew the seam by `tasks` the same way and missed this channel: the
  release lines had never gone through the seam, so the re-key never reached
  them.
- **`advanceChannel(phases, dir?)`** — the mode's advance: plan in m mode,
  transfer otherwise (0053 D31, re-keyed by 0101 D4). Five `routePhase`
  callers, the clarify module and the brief each repeated the split; the
  helper is its one home.
- **`routePhase`'s call inputs** (0061 E3, amended): the phases domain took
  `bin` and `phases` and built `establish the round with ${deps.bin} plan |
  transfer first` itself; it now takes the rendered `advance` and builds
  nothing — the domain never imports the seam, the caller renders.

## D2 — the hard-coded channels render through the seam

| site (at `31f2d5e59`) | before → after |
|---|---|
| `round-close.ts:164, 166` — the cover-set problem lines | `${bin} run ${dir}` → `surface.run(dir)` |
| `close-audit.ts:167–168` — the constructed unit's lines | `` `run` `` → `surfaceOf().run(dir)` |
| `close.ts:340–341` — the closing pointer (0101 D4) | `${bin} run / plan / transfer` → the seam's channels |
| `fork.ts:311` — the success lines' work hint (0128) | `${bin} run ${path} --stop-after T` → `surfaceOf().run(path)`; the task form names the unit to claim, the sha form names none |
| `clarify.ts:124, 150, 282, 297` — the hold and next lines | `${bin} clarify ${dir}` → `surface.clarify(dir)`; the `advance` variable → `advanceChannel` |
| `plan.ts:949, 1154, 1176` — the analysis release lines | `${bin} clarify ${dir}` → `surface.clarify(dir)` |
| `status.ts:174` — the awaiting-clarification note | `${shellProfile().bin} clarify ${dir}` → the seam; `dispatch with \`plan\`` → the formulate grant; `re-run \`transfer\`` → the seam |
| `wall.ts:746` — the sealing refusal (0189) | `${shellProfile().bin} transfer ${dir}` → the seam |
| `phases.ts:555` — the router's missing-index refusal | `${deps.bin} ${deps.phases === "m" ? …}` → the caller's rendered `advance` |
| `driver-helper.ts:318, 335, 341, 349, 350, 361, 519` — the brief's advance lines | `${bin} ${advance} ${dir}` and the bare `${advance}` → `advanceChannel` |
| `transfer.ts:302–303` — the pending-work stop | a hard-coded route and `${bin}-server transfer` → the seam (P14) |
| `packages/auto/src/index.ts:484, 523` | the fork help's `opencode-auto run <path> [--stop-after T-NNN]`; `continue`'s second notice teaching `${bin} transfer <dir>` → the seam |

The server binary refused every `before` above under its own profile; the
CLI binary answered each with 0283's tombstone.

## D3 — the close-audit remedy names its grant kind

The standing unit is claimed as an **`audit`** grant (0278, the spec's grant
kinds), not as plain execution. `round-close.ts` and `close-audit.ts` name
the kind beside the channel: `execute it with: <the shell's run channel>
(the \`audit\` grant), then re-run this close`. The server profile's run
renderer says "execute grants"; without the kind the remedy would send a
holder to claim the wrong one.

## D4 — the lines that change wording under every profile

Driver-written hints, notes and prose nouns — no shell addresses these, so
they name the act or the operation and never a command:

- `analysis.ts` (the analysis stub's release hint): ``the next `plan`
  installs`` → `the next plan or transfer operation installs`.
- `round-brief.ts` (the Close hint, 0106's wording): `` `transfer` (m mode:
  `plan`) refuses to open the next round`` → `The transfer operation (in m
  mode the plan operation) refuses to open the next round`.
- `task-add.ts` (the provenance notes): ``Added by `plan --new-task``` →
  `Added by the task-add operation`; ``narrow it before `run``` → `narrow
  it before a grant claims it`. The notes are prose in the task document's
  Scope and Acceptance sections — no parser reads them (grep: zero readers).
- `prompt-plan.ts` (the formulation's fixed-prefix block, 0205 D2):
  ``(`plan --new-task` or a person's commit)`` → `(the task-add operation or
  a person's commit)`.
- `status.ts:136` (the open round's line): `executes with run … via
  transfer` → `executes with execute grants … via the transfer operation`.
- `plan.ts:940` (the survey's release line): ``the next `transfer`
  construct reads it`` → `the next advance's construct reads it`;
  `plan.ts:1026` (the phase boundary): `run executes the planned work … and
  stops here` → `execute grants execute … and the advance stops here`.
- `driver-helper.ts:288, 457` (the brief's mode fact and rhythm line):
  `plan plans, run executes` / `transfer advances, plan dispatches, run
  executes` → the operations and the grants; ``(`run` executes; the boundary
  follows)`` → `(execute grants run the phase's tasks; the boundary
  follows)`.
- `config-op.ts:241` (the mid-round `phases` refusal): `the next round plan
  establishes` → `the next round the advance opens`.
- `transfer.ts:322`: `the advance completes on the next transfer` → `… on
  the next transfer operation`.

## D5 — the leftovers

30 `const { bin } = shellProfile()` declarations left the source: 25 were
dead locals (22 that 0283's own conversion left behind, 3 this conversion
orphaned — `tsgo --noUnusedLocals` named each), 5 were replaced by the
seam's handle at converted sites; one orphaned seam handle left with them.
`wall.ts`'s `shellProfile` import went with its last reader.

## D6 — the served-channel ratchet

`test/served-channels.test.ts`, in the unit lane (no repository, no spawn):

- **The source scan.** Six shapes — the ones the census found: a command
  after a bin interpolation, a command held in a variable, the `-server`
  suffix, the literal `opencode-auto <command>`, the backticked command
  (raw or backslash-escaped inside a template literal), the bare command as
  a sentence's subject. Only string content is judged. Every flagged line
  must match exactly one row of a deferred table and carry exactly that
  row's mention count; a row matching no line fails too (a stale row is
  drift). The table only shrinks. The seam's own renderer and the dead
  `program` default are rows, each with its reason.
- **The pins under a service shell's profile** — the profile under which
  the defect shows: the renderers, `advanceChannel`, the analysis release
  lines, the router's refusal. The impure lines are pinned where their
  fixtures live: the transfer close arm (`test/transfer.test.ts`, a run
  from the fixture's start under the profile — the stop renders only on the
  first advance), the brief (`test/driver-helper.test.ts`, under the CLI's
  profile: no line matches `opencode-auto (run|plan|transfer|clarify)`),
  the close operation and the clarify operation (`packages/auto-server`,
  through the daemon), the CLI's `close` and `fork` (`packages/auto`'s e2e).

## Measured

- The census (the ratchet's six shapes over `packages/auto-core/src`): at
  `31f2d5e59`, **72 mentions on 47 lines in 18 modules**; after this change,
  **35 on 17 lines in 5 modules** — every survivor a row of the deferred
  table (`agents-block.ts` 9 lines / 26 mentions, `work-order.ts` 3 / 4,
  `driver-helper.ts` 2 / 2, `prompt-plan.ts` 1 / 1, `shell.ts` 2 / 2).
  Retired here: **37 mentions on 30 lines in 13 modules.** The census's two
  wider shapes (a bare `run` after a preposition, `plan establishes`) found
  the sites the six do not cover — the status view's open-round line, the
  brief's mode fact, the config-op clause — and otherwise return English
  verbs and the operations' names as nouns.
- The shells: two lines in the CLI entry, one channel in each profile.
- The diff: 19 source files, +145 / −125; the test homes and documents
  beside them. Core typecheck clean, **1693 pass / 0 fail across 104 files**;
  the CLI shell typecheck clean, **135 pass / 1 opt-in skip / 0 fail**; the
  server shell typecheck clean, **116 pass / 0 fail**.
- The default-profile floor: every converted line that survives under the
  default profile (the seam renders `<bin> <command> <dir>` there) keeps
  its bytes — the clarify, plan, close and router suites' pins stand
  unchanged; the pins that moved are the lines D3 and D4 reworded.
- Fail-before, measured: the three packages' source trees set aside
  (`git stash push` on `packages/*/src`, the tests and documents kept), the
  new pins run against the pre-change source — the server's close-operation
  and transfer-operation tests, the CLI's close and fork e2e tests, the
  core's transfer and brief pins each answer 0 pass / 1 fail; the ratchet
  suite fails with them. Before that, the server suite's close stop answered
  `execute it with: opencode-auto-server run <dir>` (the trigger above, in
  the 0317 verification's own output) and the CLI e2e pinned
  `next: opencode-auto run <dir> to continue, or opencode-auto plan <dir>`
  as the correct output — the test homes holding the defect as the floor.
  The tree restored byte-identically after the measurement (the diff's
  hash equal before and after).

## Residuals (docketed, not this change)

- **(a) The working-model surfaces — their own ruling.** The AGENTS.md
  block's preparation guidance (`src/agents-block.ts`: the primer, the
  analysis, round and phase states — 9 lines, 26 retired-channel mentions)
  teaches the push model whole: the driver inlines the session prompt,
  `run` executes one session per unit, `plan` dispatches the reviewed plan
  task, the driver-run test channel feeds the session. Substituting channel
  names leaves every sentence around them false; the block needs
  re-authoring to the pull model (the coordinator's commits, grants, the
  test channel under a verify share), which is a ruling over what the
  person's agent is told the tool is. The person-proxy brief's ROLE and
  PRIMER blocks embed the same primer; its dirty-tree row (Row 11)
  describes 0149's start-gate exemption, which the executor admission
  replaced with the in-flight wait and the clean-tree block
  (`executor-steps.ts:158, 171`). The planning prompt's width sentence
  ("This run executes with up to N concurrent sessions") names the push run.
  All are rows of the ratchet's table — they fail the scan the moment they
  grow, and leave it when re-authored.
- **(b) The sibling sub-family: live CLI-only commands under the server
  shell.** The same letter (0193 D3: no served line teaches a subcommand
  the binary refuses), the other direction — a command the CLI shell serves
  and the daemon serves as an operation: `${bin} close …` at `plan.ts:966,
  1379` and `transfer.ts:539`; `fixHint`'s `fix: ${bin} fix ${dir}`
  (`config-fix.ts:325`, reached through the shared init/amend sequence at
  `config-op.ts:152`); `config.ts`'s `AMEND_COMMAND` hint (line 365). Five
  sites reachable from the daemon's plan, transfer and amend operations.
  The remedy is a seam growth (`close`, `fix`, `amend` channels; the server
  profile renders its operations) — its own slice, with the default shapes
  kept for the CLI. `banner.ts:23`'s literal has no production caller (the
  run banner's readers died with the session layer) and rides the residue.
- **(c) The CLI's usage text.** `packages/auto/src/index.ts` describes the
  retired commands as live in about 23 lines of its `--help` output (the
  `phases` key's "the next transfer re-derives", `-p/--prompt is the
  planning input of plan`, the run options `--max-sessions`/`--repair`/
  `--stop-after` "is a run option", `_lane`'s value flags, "opened by the
  first plan/transfer"). The usage text is the shell's own surface; its
  push-pipeline region belongs with the README's, docketed to the
  documentation pass. The two lines that were remedies rather than
  descriptions are fixed here (D2).
- **(d) The unreachable rows.** `src/work-order.ts` (3 lines) and
  `plan.ts`'s adopt and append rows (`continue with run`, `finish it with
  run`) — their commands retired by 0283 and no daemon operation carries
  them; 0283's own residual ("the work-order module follows the track").
  The three work-order lines are table rows; the two `plan.ts` rows match
  no ratchet shape and are recorded here.
- **(e) `ShellProfile.program` has no reader.** The census of the three
  packages' sources finds zero reads of the field; its default still names
  the retired `opencode-auto run`. A dead field of the profile, not a served
  line — the stage-6 residue, with `agentRecovery` and `configDir` beside
  it (0317's residual).
- **(f) The default profile's wording is the historical one.** By the
  seam's design the defaults render `<bin> run <dir>` and kin; both shells
  override every channel, so nothing served reads the defaults, and the
  core suite's floor stands on them. If a third shell ever sets no
  profile, it serves the retired wording — the new-shell checklist's
  `setShellProfile` step is the guard.

---

## To land in INDEX.md with this change (exact row, 6 columns)

| 0318-served-channels-through-the-seam | Completes plans/0283's category — every served line that named a retired channel (run, plan, transfer, clarify) by hand now renders through the shell seam (0193 D3): the seam gains the `clarify` channel and `advanceChannel` (the mode's advance, one home for five callers), the phase router takes the rendered channel instead of the bin, the close-audit remedy names its `audit` grant, and the driver-written hints, the task notes and the brief name the daemon's operations and the protocol's grants. Measured with the ratchet the ruling lands: 72 mentions on 47 lines in 18 modules at 31f2d5e59, 35 on 17 after — every survivor a row of a shrink-only deferred table (the AGENTS.md block's working model, the unreachable work-order rows, the dead `program` default). The sibling sub-family (live CLI-only commands under the server shell) and the CLI usage text are docketed with their sites. | active-authority | P5, P8, P10, P12, P13, P14, P19, P21 | src/shell.ts, src/clarify.ts, src/plan.ts, src/close.ts, src/close-audit.ts, src/round-close.ts, src/phases.ts, src/status.ts, src/driver-helper.ts, src/fork.ts, src/task-add.ts, test/served-channels.test.ts, ../auto/src/index.ts, ../auto-server/src/profile.ts, docs/shell-contract.md | (open — ships with the next release) |
