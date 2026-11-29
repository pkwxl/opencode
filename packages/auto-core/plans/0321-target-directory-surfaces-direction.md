# 0321 — The target directory's surfaces: intent data persistent, the mode a round's, config reduced to declarations

Status: **direction ruling, 2026-11-26 — drafted at the maintainer's order, for
their review; Stage B opened 2026-11-27 — B0 ruled on the maintainer's word:
retire; Stage A opened 2026-11-28 — A1 enacted by plans/0329, A2 by
plans/0330, A3 by plans/0331, A4 by plans/0332, A5 by plans/0333.** The
maintainer's direction, in its substance: only intent data
is kept in a target project persistently; mode data is a round's; no other
data or config lives in the project. The question beside it: may the tool
extend to accept project-defined config that works with the coordinator. This
document records the direction as the program it is, tested against the tree —
the census of what a target directory carries, the principle in its
rationalized form, the target system, two gated stages and the disposition of
every residue the census measured. No code, template or test lands with it.
The maintainer's review of this text is the program's entry gate; the calls it
takes beyond the direction's letter are listed under "For the review".

**B0 is ruled (2026-11-27, on the maintainer's word): retire.** The refused
opt-ins — `testByDriver`, `handoverTest`, `acceptanceGate` — retire with their
teachings; no channel is ruled back, and 0320 (a)'s docket is taken. The word
lands the record alone — no code, template or test moves with it: B3, the
lockstep it unblocks, carries its own Category scope, code homes and test
homes at its landing. What the word settles, what it does not, and what it
hands B3 are under "B0 — ruled" below.

Derives: P2 (the person brackets every boundary: a round's mode is the person's
own declaration on the released roadmap — "the program does not make it for
them" stands — and every retirement waits on the maintainer's word at its
stage gate), P3 and P4 (the record stays in the project: completion is judged
from committed artifacts and the protocol's claim addresses are task ids), P5
(one home per state kind — the census finds three kinds sharing `config.json`
and twelve keys no grant reads; each gets one home, one writer and, by the
reader ratchet, one reader), P6 (the round's mode is derived at every render
from one write-once index line, never from a second source; nothing new
persists), P7 (the coordinator reads declarations as grammars it defines and
interprets none a project invented), P8 (a dead key, a superseded standing
mode and a mixed composition record and teach their remedy; blocking stays at
the person's moments), P10 (a round whose line names no mode and whose index
carries no Mode line reads the standing mode — every in-flight project renders
byte-identically; each behavior the ruling changes is said to be a ruled
change), P12 (an index naming a mode that no longer loads fails loud; an old
binary meets the new line grammar as a refusal, never a silent drop), P13 (the
index grammar and the roadmap grammar grow additively in lockstep with their
pins; retired flags and keys are tombstones; the two-track rule), P14 (no
project-supplied code runs inside the coordinator — extension is declaration),
P15 (definitions are data and a round selects, never composes; the runtime
never interprets intent), P16 (project facts ride the target's declared
surfaces — the declarations are that principle's mechanism and the rule for
new ones is its letter), P18 (the record is plain files and git in the project;
`config.json` keeps its path — 0256 stage 7 owns the home), P19 (the census is
measured at `b40d2907e`; each stage is gated on a measured outcome; what the
census could not settle is named), P20 (an open round's mode cannot change
under a live lease — by construction, not by detection), P21 (no machinery for
project-defined config ahead of the project that needs it; the standing keys
retire only with m mode's own ruling). Amends none formally — the standing
rulings it moves ride the premise guard below, and each amendment lands with
the slice that enacts it.

## Category scope

Tier: direction — a ruling over programs, not a mechanism; each stage's slices
carry their own tier and homes per 0110 D13.

The requirement family is **the target directory's state ownership** — P5's
state scope as it shows in what `init` writes and what the coordinator reads:
the config layer (0004, 0052), the intent family (0079), the mode layer (0243
A) and the roadmap-driven establishment (0101 D5, 0137). The home-set is
enumerated at each slice; the surfaces this direction judges are the census's
two tables.

Premises this ruling changes: enumerated in the premise guard below.

## Census — what a target directory carries (measured 2026-11-26 at `b40d2907e`)

Measured by reading the source; nothing was executed. `init` writes in this
order — the bundle, the config, the AGENTS.md block, the ignore set — and
commits none of it: its closing lines teach the person to commit the config
layer (`src/config-op.ts:307-354`). "Tracked" below therefore means a surface
the ignore set does not exclude, never one the tool committed.

### The surfaces

| Surface | Written by | Tracked or local | Read on the pull path |
|---|---|---|---|
| `.opencode/auto/intents/`, `modes/`, `phases/` — a materialized bundle | `init --intent` (`src/bundle.ts:254-285`); the person after | tracked | the pack (`src/executor-steps.ts:411`), the mode (`:415`, `:658`), the types (`src/phases/custom.ts:63`) |
| `.opencode/auto/provenance.json` | the same materialization (`src/bundle.ts:285`) | tracked | nothing — `fix`, `status` and `sync` alone |
| `.opencode/auto/config.json` — 20 keys | `init`, `amend`, the person's hand | tracked | 8 keys — the second table |
| `.opencode/auto/brief.md` | the person: `amend --brief`, an approved proposal's install | tracked | the planning renders (`src/executor-steps.ts:543`, `:624`) |
| `.opencode/auto/prompts/*.md` — prompt overlays | the person; init never writes them | tracked | nothing — the overlay loader's two callers are init/amend and the person-proxy brief (`src/config-op.ts:249`, `src/driver-helper.ts:214`) |
| `docs/analysis.md` — the roadmap | the person (the tool writes the stub) | tracked | the gates and the establishment (`src/analysis.ts:364-368`) |
| `docs/R-NN/`, `docs/T-NNN/`, `docs/assurance.md` — the record | the person, grant holders, the coordinator's renames and commits | tracked | everywhere — claim addresses, gates, verdicts, the cover set |
| `AGENTS.md` — the block | the tool at init, amend, fix and the preparation stops (`src/agents-block.ts:304`) | local (`src/gitignore.ts:29`) | nothing in core — its readers are the person's agent and same-tree grant holders (0320) |
| `.auto/` — the lease ledger, `units.json`, the lock, the executor worktrees | the coordinator (`src/executor-coordinator.ts:232`, `src/tasks.ts:376`, `src/lock.ts:25`) | local (`src/gitignore.ts:16`) | the ledger, the unit state, the lock |
| `.gitignore` | `init` (`src/gitignore.ts:16`, `:29`, `:50`) | tracked | git alone |
| `prompts/executor.md`, `prompts/MANIFEST` — the manual floor | the person's `install-prompts` | tracked | nothing — "the automated driver never reads the target's prompts/" (`src/install-prompts.ts:18`) |

### The config keys

Readers were traced through each key's accessors, not counted by a pattern: a
key threaded into an option and never branched on counts as unread.

| Key | Read on the pull path | Kind |
|---|---|---|
| `intent` | the pack selection (`src/executor-steps.ts:411`, `:526`, `:620`) | selection |
| `mode` | `loadModes(dir)[config.mode]` (`src/executor-steps.ts:415`, `:658`); registered-ness at the daemon (`../auto-server/src/ops.ts:249`) | selection |
| `phases` | m mode and the divergence checks (`src/transfer.ts`, `src/plan.ts`, `src/status.ts`) | selection — already per round on the roadmap line (0137) |
| `build`, `scanExempt` | the round close (`src/round-close.ts:96`, `:110`) | declaration |
| `isolate` | the establishment (`src/plan.ts:855-859`) | declaration |
| `executorLease` | every grant's budget (`src/executor-coordinator.ts:2264`) | declaration |
| `treeLanes` | the lane tier, `on` alone (`src/executor-coordinator.ts:2088`) | declaration |
| `agent` | `status` alone (`src/status.ts:71`) | no reader |
| `contextLimit` | none — the floors render the constant (`src/executor-steps.ts:545`, `:626`) | no reader |
| `idleTime`, `idleMax`, `wrapup`, `lanes` | none | no reader |
| `parallel` | none — the renderers read an option the executor path never feeds (0319 census A, break 5) | no reader |
| `autoNumber` | threaded by the daemon's operations (`../auto-server/src/ops.ts:984`); no source branches on it | no reader |
| `testByDriver`, `handoverTest`, `acceptanceGate` | the admission refuses them — `blocked` `config` (`src/executor-steps.ts:125`) | refused |
| `subtask` (other than `off`) | the admission refuses it — `blocked` `subtask` (`src/executor-steps.ts:128`) | refused |

The count: three selections, five declarations and twelve keys no grant reads.
Two facts sit beside it. A missing `config.json` is itself `blocked` `config`
(`src/executor-steps.ts:367-369`) — the file is also the project's initialized
marker. And a project created over `POST /projects` takes its config as a
request object, `config.mode` and `config.intent` checked there
(`../auto-server/src/project-creation.ts:137-140`).

### How the mode is selected today

The mode is a project-level key. `init -m` or a bundle's own mode file stamps
it (`src/config-op.ts:206`); `amend -m` switches it — 0243 A: "`amend -m
<name>` switches the project's posture in one act"; the coordinator resolves
it at every snapshot, at the two sites above. The scenario it selects is per
round in use — 0243's own case is a `fix` posture on an open round — and per
project in storage. 0319 names the consequence: "a composition can change
under a live lease — `amend -m`, a pack edit — with nothing noticing."

The sibling key already works the other way. Since 0101 D5 and 0137 a round's
phases come from its roadmap line — `roadmapPhases(analysis, round) ??
config.phases`, "the one resolution establishment and the drift checks share"
(`src/analysis.ts:353-368`) — the line is the one channel, `amend --phases` a
tombstone, the key init-stamped machinery. 0137's diagnosis: "two homes for
one fact, the person asked to know which one wins. One channel removes the
question instead of answering it." The mode still has the two homes.

One constraint the census adds: m mode never consults the roadmap —
`resolveRoundPhases` returns on `"m"` before reading it (`src/analysis.ts:365`)
— so the line cannot be the mode's only source.

### The findings

1. **The homes by kind already exist.** Definitions sit under
   `.opencode/auto/`, the record under `docs/`, runtime state under `.auto/`;
   `roleOf` classifies by that shape alone (`src/document/roles.ts:237-257`).
   This is P5's state scope, already held.
2. **`config.json` holds three kinds in one file, and most of it is unread.**
   Twelve of its twenty keys are refused or have no reader on the pull path —
   push-era carriage, its readers the driver-run sessions and the test
   channel, both gone under pull (0279; 0296; 0317).
3. **The mode's selection is the project's while its use is the round's** —
   the two-homes confusion 0137 removed for `phases`.
4. **The runtime state has writers without callers and a reader without a
   writer.** `saveProgress`, `startRunStatus`, `setLogFile`, `recordResolves`
   and `recordDecisions` have no production caller in any package's source,
   while `.auto/progress.json` is read at every snapshot
   (`src/executor-steps.ts:390`) — a workflow-addressed wait no workflow move
   clears (0320 (e)).
5. **The direction's letter meets Tier I at the record.** Round documents,
   task units, handovers and the assurance table are what the protocol
   addresses and what P3, P4 and P18 stand on; the brief and the roadmap are
   the person's words (P2).

## The principle, rationalized

### The kinds

A target directory carries six kinds of thing. Each has one home, one writer
and one scope; nothing else lives there, and a path with no reader is a
finding.

| Kind | What | Scope | Home | Writer |
|---|---|---|---|---|
| definitions | the pack, the mode files, the phase types — intent data | project, persistent | `.opencode/auto/{intents,modes,phases}/` | the tool at `init --intent`; the person after |
| selections | which definition work runs under — the mode and the phases per round, the intent per project | round, or project | the person's roadmap line, recorded in the round's index; `config.json` for the intent | the person; the coordinator records |
| declarations | the project's own facts the coordinator reads — `build`, `scanExempt`, `isolate`, `executorLease`, `treeLanes` | project, persistent | `config.json` | the person — `init`, `amend`, the hand |
| the record | the person's words and the work's documents — the brief, the analysis, the rounds, the units, the assurance table | project, round and unit | `docs/`, `.opencode/auto/brief.md` | the person and grant holders; the coordinator's renames and commits |
| runtime state | the lease ledger, `units.json`, the lock, the executor worktrees | ephemeral | `.auto/`, local | the coordinator |
| teaching | the AGENTS.md block — the frame's text and a guidance state | derived | `AGENTS.md`, local | the tool at preparation stops |

The direction's letter holds for the first three kinds — they are the
configuration — and stops at the fourth. The record is not something the tool
is told; it is how completion is judged (P3), what the commit right exists for
(P4) and what outlives the tool (P18), and the brief and the analysis are the
person's words (P2). In the glossary's sense — intent, "what the user wants" —
they are intent data as well. The last two kinds are already local and derived:
neither is kept persistently, and P5 names `.auto/` as runtime state's one
home.

### The selection rule: a round's mode is the round's

The person declares it on the round's roadmap line; the establishment records
it in the round's index as a write-once `Mode:` line beside `Kind:`; every
construction, grant, boundary and close-audit in the round reads the index. The
mode follows the phases exactly (0101 D5; 0137):

- **One channel.** The roadmap line is where a round's mode is set. `amend`'s
  mode flag and the amend operation's `config.mode` key tombstone, the notice
  naming the line; `init -m` stays as the birth choice.
- **The key is init-stamped machinery.** `config.mode` remains the standing
  mode — the fallback for a round no released line covers, and m mode's
  posture, fixed at birth because m mode has no roadmap. It stops being a
  person surface, as `config.phases` did (0137 D2).
- **The round is pinned.** The index line is written once, at establishment. A
  later edit to the roadmap changes the next round, never an open one: the
  composition can no longer change under a live lease by any person act short
  of closing the round (P20 — by construction, not by detection).
- **A round selects; it never composes.** The mode's content stays a named
  file, and the runtime never interprets it (0079 §1, §2).

### The declaration rule: what project-defined config may be

The coordinator already honors project-defined config in three forms: policy a
project adds (a pack, a mode, a phase type under `.opencode/auto/`), the five
declaration keys, and the document grammars (the roadmap line, the gate marks,
`Depends:`/`Touches:`, `## Close`, the assurance and lane tables). The rule for
extending it:

- **A declaration is a value in a grammar the tool defines.** A new one lands
  as an additive key, slot, phase type or document field, with its reader and
  its test in the same change (P7, P13, P15).
- **A project never defines the grammar.** The coordinator interprets no
  grammar a project invented — that is the runtime interpreting intent,
  rejected at 0079 §1 and 0100 D6 — and never grows a grant kind, route, scope
  or stage word from a project's file.
- **A project never supplies code the coordinator runs inside itself.**
  Extension is registries inside the process and consumers outside it (P14).
- **A declaration that names a command is an execution surface.** `build`
  already is one: it runs through `sh -c` in the target directory over the
  scrubbed base, under a watchdog (`src/round-close.ts:183-209`; 0180 D3,
  0237 D3). A new command-bearing declaration lands only by a ruling that
  states who is trusted — the person who commits the declaration owns the
  directory the coordinator serves — never by accident (P12).
- **Nothing consumes a decision that is the person's** (P2), and **each
  surface waits for the project that needs it** (P21) — a reserved name at
  most until then.

### What the direction keeps

- The runtime never interprets intent, and composition stays degenerate — one
  active pack (0079 §1, §2).
- A bundle is pinned in the repository and upgraded by `sync` (0100 D6).
- Mode prose shapes no scheduling (0079 §5; 0243 A).
- `config.json` keeps its path: 0256 stage 7 rules the config home and its
  mechanical migration.
- m mode stays the compatibility floor (0137 D3).
- The `.gitignore` stays the committed project surface of the ignore-set law
  (0138).

## For the review — what this draft takes beyond the direction's letter

1. **"No other data or config" is read as configuration.** The record and the
   person's words stay in the project (finding 5). If the direction meant them
   too, that part cannot hold against P2, P3, P4 and P18.
2. **The mode follows 0137's letter for `phases`; the key is not removed.**
   `config.mode` stays as init-stamped machinery and `amend -m` tombstones,
   because m mode has no roadmap and every in-flight round needs a floor
   (P10). Removing the key outright would leave m mode with no way to choose a
   posture.
3. **The twelve dead or refused keys are slated to retire.** Seven at Stage B;
   the four 0320 (a) docketed by default, the maintainer's word at B0
   deciding; `subtask` and `parallel` with the owners that already hold them.
   The word is given — 2026-11-27, retire ("B0 — ruled", below).
4. **No machinery for project-defined config lands ahead of a consumer.** The
   declaration rule is recorded; its enactments wait (P21).
5. **Phase types stay with the definitions.** 0319 names phase the third
   predefined layer; a bundle materializes its types beside the pack
   (`src/bundle.ts:54-57`), and the direction's two-layer statement is read as
   including them.

## The target system

| Part | What it establishes | What it extends |
|---|---|---|
| Selection | the mode's home in the round: the line, the index record, one reader | `RoadmapRound`, `RoundPhasesResolution`, `PhaseState`, `renderPhaseIndex` and `readPhases` |
| Config | `config.json` holds one selection, two init-stamped keys and the declarations, a reader for every key | `ProjectConfig`, `validateProjectConfig`, the fix rule table (`src/config-fix.ts`) |
| Declarations | the rule; no machinery | the five keys as they stand |
| Teaching | one channel for the mode on every surface that names it | the analysis problem texts (`src/analysis.ts`), `src/agents-block.ts`, `src/status.ts`, `src/driver-helper.ts` |

## The program

Two stages, each gated on a measured outcome. Slice numbers are not
pre-assigned: each slice takes the next free number at its landing and carries
its own Category scope, code homes and test homes.

### Stage A — the mode is a round's

- **A1 — the line carries the mode.** The roadmap line grammar grows one
  field, and the resolution — the line's mode, else the standing mode — is the
  one the establishment and the drift checks share (0101 D5's shape). A round
  whose line names a mode other than the standing one is the recorded-state
  class (0135, 0136): `info`, no act. The spelling is the slice's measurement
  under two constraints: one legal spelling (P13), and an old binary meets the
  new spelling as a refusal naming the line, never a silent drop (P12).
  **Enacted by plans/0329** (2026-11-28, on the maintainer's word): the line is
  `- R-NN <phases> mode <name> — <goal>` — the keyword and a registered mode's
  name after the phases value, spelled inside the phases charset because the
  real advance refuses it naming the line on every path, where a slot outside
  it does not parse and meets, on a binary from before the slot, a stop that
  misstates the document or an unmarked config round (the residual below,
  corrected); the release and the establishment judge the name against the
  project's registry, the establishment failing strictly and naming the line;
  `supersedingMode` carries the recorded-state note into `status` and `fix`;
  the five statements the slot falsified are made true. The index's record is
  A2's: until it lands, a declared mode is judged and recorded, not rendered —
  and the notes and the establishment stop say which mode the round renders
  under.
- **A2 — the index records it.** A write-once `Mode:` line beside `Kind:`,
  written at establishment and read by every render in the round. An index
  naming a mode that no longer loads fails loud, naming the remedy (P12).
  **Enacted by plans/0330** (2026-11-28, on the maintainer's word): the line
  is written by the establishment alone, exactly when the roadmap line names
  a mode — a mode-less line writes none, and every earlier index reads the
  standing mode at render; `readPhases` reads it as grammar, and one reader
  (`resolveRoundMode`, `src/mode.ts`) resolves every render — the snapshot's
  grants and the formulation floor — from the record, else the standing
  mode. A record that no longer loads is refused with its remedy on three
  paths, each in its own shape — the executor's `blocked` `config` at each
  step that renders under the mode, the construction's stop, the
  composition's person-owned answer — and the steps and operations that
  render no mode text proceed (the distill step among them, measured). The
  recorded-state note is
  re-keyed on the record: three compared — the standing mode, the record,
  the line's declaration. The stage gate's two halves are measured in the
  suite. Measured against this bullet's letter: the boundary renders no
  mode text, so "every construction, grant, boundary and close-audit reads
  the index" holds where a mode is rendered; and the settlement's arm for a
  composition that cannot render is unreachable through the entries today —
  docketed in plans/0330.
- **A3 — one channel.** `amend`'s mode flag and the amend operation's
  `config.mode` key become tombstones with the notice naming the line — 0137
  D1's split, init keeping the birth choice. The legacy `.auto/config.json`
  mode fallback (`src/config.ts:186-192`) is re-read in the same slice:
  retired, or named as a standing window.
  **Enacted by plans/0331** (2026-11-28, on the maintainer's word): the flag
  is refused at its parse site before any value validation — an unregistered
  name and a bare flag meet the same notice — and the request key at the
  shape phase with 400, the sequence's belt beneath both; `init -m` and
  `POST /projects`' `config.mode` stay the birth choice; the notice is one
  function's sentence (`amendRetiredSentence`), the phases' three
  byte-identical literals gone into it, bytes unchanged; the revision clause
  teaches the line and offers no file edit. The fallback's re-read is ruled
  **retired, by measurement**: the fleet census finds no directory holding
  only the old file (0 among 102 projects), the fallback is unreachable on
  the pull path (the initialized marker and every strict command's refusal
  precede the load), its one live door was `fix`'s, its floor lost its
  caller with `run`, and its warning shipped in v0.1.0–v0.5.0 — 0225 D3's
  behavior track; `reset` alone still removes the file. The first call is
  the one most worth the maintainer's eye before landing (plans/0331, "For
  the review").
- **A4 — the teaching says one channel** (0137 D4): the analysis stub and its
  problem texts, the round-brief rules, the AGENTS.md block's guidance states,
  `status` and the person-proxy brief — each naming the round's mode and the
  line that sets the next round's.
  **Enacted by plans/0332** (2026-11-28): the preparation guidance, analysis
  stub and round-brief proposal rules teach the slot and the standing mode.
  Status and the person-proxy brief name the effective mode and teach the next
  round's selection line in phased projects. Transfer and the helper name
  malformed bullets for the next round with a repair, including interrupted
  establishment.
- **A5 — coherence where the selection happens.** 0319 Stage E3's
  mixed-composition detection gains its round-release arm: a line naming a
  mode that is not the bundle's own is named with its remedy (P8). It lands
  with E3 or after it (P21).
  **Enacted by plans/0333.** The shared mode check reports a mismatch at
  init, amend, and sync, and names the affected roadmap line at analysis
  release and round opening. It teaches how to select the bundle's mode.
  The person's selection carries through release and establishment.

The floor (P10): a round whose line names no mode resolves the standing mode,
and a round whose index carries no `Mode:` line — every round established
before this stage — reads the standing mode at render. Every in-flight project
renders byte-identically. Two behaviors change by ruling, said here: an amend
that would have changed an open round's mode is refused and taught the line,
and the goldens regenerate where A4 changes bytes.

**Gate:** measured on a dogfood project — two consecutive rounds under two
modes with no amend between them; an open round's rendered mode identical
before and after its own roadmap line is edited; the prompt suites green, the
goldens regenerated only where the ruling changed the bytes.

**Measured 2026-11-29, the gate passes** (the person's real target, the
merged binary at f2e0a6dc4 over the daemon, every count cited in
plans/INDEX.md's field-test row and the worktree's field-test-report.md):
R-03 under the standing mode `migrate` and R-04 under the line-declared
`mode fix` ran back to back — the establishment stamped `Mode: fix` into
R-04's phase index (plans/0321 A2's record), the config byte-identical
across both rounds (`git diff` empty from the init re-stamp commit through
the close, zero amends); the line-edit check measured on the open R-03 —
its roadmap line edited `mode migrate` → `mode fix` mid-round, the rendered
mode line byte-identical before and after (`MODE-RENDER-IDENTICAL`, the
standing mode and the absent record winning over the line for an
established round), R-04's recorded mode displacing the standing value in
every render (`the config value never applies to this round`). The prompt
suites stayed green; no golden regenerated (A5 changed no bound section).
One establishment subtlety the field run surfaced: a line rules only after
the roadmap's whole-line `Clarified: yes` release — R-04 first established
under the standing mode from the unreleased roadmap and was re-established
from the released line (the person's direct act, the empty stub removed
uncommitted). Two rounds, ten units, every share PASS: the protocol's
full grammar (formulate/execute/verify/distill, task-add, the
blocked-commitFailed replay, the phase-boundary advances) exercised
end to end under pull.

### Stage B — `config.json` holds what has a reader

- **B0 — the maintainer's word on 0320 (a).** The refused opt-ins —
  `testByDriver`, `handoverTest`, `acceptanceGate` — retire with their
  teachings, or a channel is ruled back. This direction's default is retire;
  B3 waits on the word (P2).
  **Ruled 2026-11-27, on the maintainer's word: retire** — the default as it
  stood; B3 waits no longer ("B0 — ruled", below).
- **B1 — the reader ratchet, written first.** A test enumerates every
  `ProjectConfig` key, and each names either a behavioral reader on the pull
  path or its standing as init-stamped machinery (`mode`, `phases`); a key
  naming neither — unread, or read only by the admission that refuses it —
  fails. Against the untouched tree it is red by the census's twelve, and it
  is what keeps the count from growing back (P5, P19).
  **Enacted by plans/0326** (2026-11-27, on the maintainer's word): the
  ratchet landed — nineteen keys, seven with a reader, two init-stamped,
  ten docketed with their owners, every key its own test. Two of the
  census's rows are corrected by measurement: `agent` has a reader (the
  status tree branches on it under a declared wall — B2's list is six; re-measured
  at B2, plans/0328: a status row whose claim is false under pull, and the row
  left with the key),
  and two of the three refused opt-ins are read past the admission, so the
  `refused` class is keyed on the executor's answer. Its red against the
  untouched tree is measured — the docket emptied, 12 red / 20 green (the
  census's twelve, less `subtask` and `agent`) — and the docket is the
  landed form: it only goes down, its size pinned by equality. The first
  measurement is taken — `treeLanes: "auto"` has no reader; docketed to
  0319's `parallel` ruling.
- **B2 — the keys with no reader retire.** `agent`, `contextLimit`,
  `idleTime`, `idleMax`, `wrapup`, `autoNumber`, `lanes`: each key a
  strict-load tombstone, each flag a usage tombstone, each refusal teaching
  what replaced it; `fix` discards a retired key named with its value (0052
  D4); the README rows and the pins in the same change. A project may still
  carry a key at the upgrade, so each takes 0225's two tracks — a release of
  visible warning, then the tombstone in a named later release.
  **Enacted by plans/0328** (2026-11-28, on the maintainer's word): seven
  keys in one lockstep, `agent` among them — its reader (the status tree's
  row) measured false under pull, the row and the wall's agent gate gone with
  the key. The two-track sentence is declined by measurement: no key's drop
  changes a behavior, each reader having left with the push session layer
  before this bullet was written, so 0225 D3's first track is taken for all
  seven — the tombstone is the retirement, the floors load ignored, every
  other value fails strictly. The docket stands at one row, `parallel` — B4's.
- **B3 — the refused opt-ins, per B0.** On retire: the keys, the AGENTS.md
  block's test principle, the primer's subtask and acceptance sentences, the
  reference conventions' `S<nn>/` storage and `subtasks.md`, the
  `test-protocol` partial, `src/testrun.ts` and the pins across three packages
  — 0320 (a)'s enumeration, a P13 lockstep. On a channel ruled back: its
  grant shape and fence entry, a ruling of its own.
  **Per B0 (ruled 2026-11-27): retire** — the first arm is this slice's
  letter and the second stands unenacted.
  **Enacted by plans/0327** (2026-11-28, on the maintainer's word): the
  three keys value-sensitive tombstones by 0225 D3's first track — `false`
  and `[]` load ignored, every other value fails strictly, `fix` drops
  every stored copy, the executor's `blocked` `config` now carrying the
  loader's message; the CLI's two flags and the API's three request keys
  tombstones; the admission's arm out; `TEST_PRINCIPLE`, the
  `test-protocol` partial, two keyed arms and `src/testrun.ts` gone (its
  one live export moved to the close); the block's subtask and storage
  sentences retired and the primer's acceptance sentence standing — it
  names the type's own gate; the document half's grammar held with 0256
  stage 6 by plans/0325 D5's reading. The inventory and 26 goldens
  regenerated; the reader ratchet's docket ten rows to seven.
- **B4 — two keys stay with their owners.** `subtask` rides the demolition
  track's subtask slice (0256 stage 6; 0279's disposition table); `parallel`
  rides 0319's docket — a prune, or a re-key to the worktree tier. This stage
  pins each tombstone to its owner and retires neither twice (P5).

The end state is eight keys: the selection (`intent`), the init-stamped
machinery (`mode`, `phases`) and the declarations (`build`, `scanExempt`,
`isolate`, `executorLease`, `treeLanes`). `subtask` leaves with its owner's
slice and `parallel` with its docket's ruling. The file itself stays — a
missing one is the `blocked` answer that marks an uninitialized project.

**Gate:** the reader ratchet green with every key naming its reader; no flag,
key or README row left without one; a project upgraded across a retired key
sees the warning in the release before the tombstone.

### B0 — ruled (2026-11-27, on the maintainer's word): retire

**The word.** In session, 2026-11-27, the maintainer put Stage B to work with
B0 taken as this direction recommends: **retire**. The refused opt-ins —
`testByDriver`, `handoverTest`, `acceptanceGate` — retire with their
teachings; no channel is ruled back.

**What it settles.** The one question here that was the person's alone (P2) —
retire, or rule a channel back — is closed: retire. 0320 residual (a)'s
docket is taken by this stage, its "retire the four keys and their teachings"
arm the one that runs. B3 waits on nothing but its own landing.

**What it does not.** The word is a decision, not a landing.

- It enacts nothing. No key, flag, request key, template, test or teaching
  moves with it. B3 is a P13 lockstep across the three packages and lands as
  its own slice, with the Category scope, code homes and test homes every
  slice carries.
- It is not Stage B's gate. That gate is measured — the reader ratchet green
  with every key naming its reader, no flag, key or README row left without
  one, the warning release before a tombstone — and stands untouched.
- It does not reorder the stage. B1 stays "written first" by this direction's
  letter; plans/0325 S1 landed one retirement ahead of it, by a call its
  review accepted.

**What it hands B3.** Measured at `acbde8d07` by reading the source on the
day of the word. Each item is B3's to rule at its landing; none is ruled
here.

1. **The count is three.** 0320 (a) names four keys; `subtask` left with
   plans/0325 S1. The three that stand are refused together at `configBlock`
   (`src/executor-steps.ts:131-135`) — `blocked` `config`, actor `person`.
2. **`acceptanceGate` is read past the admission.** The census classes it
   "refused", and the admission does refuse it; it also rides two of the
   person's deterministic operations — `phaseGates` through the transfer
   operation (`src/transfer.ts:260, 307, 586`) and the close
   (`src/close.ts:268, 285`; the person-proxy brief,
   `src/driver-helper.ts:474`) — and the acceptance gate has a source the key
   does not own: a custom phase type's `Gate:` list (`src/phases.ts:438-441`;
   `src/phases/custom.ts:132`). The primer's acceptance sentence
   (`Accepted: yes` on acceptance) therefore names a gate that outlives the
   key wherever a type carries it. B3 measures which sentences name the key
   and which the type's own gate.
3. **The document half has two rulings on the record.** B3 names "the
   reference conventions' `S<nn>/` storage and `subtasks.md`"; plans/0325 D5 —
   later, and accepted — holds the `subtasks.md` checklist and the `S<nn>/`
   storage with 0256 stage 6, each retirement its own lockstep, because each
   has a live reader the keys do not (its citations: the status tree's count,
   the formulation's teaching, the landing fence's `SUBTASKS_DOC`, `close`'s
   refusal of a `T-NNN.SNN` ref), and reads B3 as the retirement of the
   conventions' *sentences*. B3 rules the cut — the teachings it takes whole
   against the conventions whose grammar stands.
4. **This lockstep moves prompt surfaces**, where plans/0325's moved none.
   The `test-protocol` partial (`templates/prompts/_partials.md:93`) is bound
   by `whole.md:44` and `fix.md:42` under a `{{#if testByDriver}}` arm, and
   seven goldens carry the test channel's text (the five `whole*`, `fix`,
   `work-order`). TEST_PRINCIPLE is one of the three constants 0320 pinned by
   digest (`test/constitution-ratchet.test.ts:475-477`), so its retirement is
   a 0072 change — the probes re-anchored, the contradiction case rerun, the
   digests re-pinned — and the block's four renderers still take the
   `testByDriver` parameter (`src/agents-block.ts:94, 276, 283, 306`). The
   composition census's inventory and the goldens follow the bytes.
5. **`src/testrun.ts` does not die whole.** Two modules import it:
   `src/work-order.ts:43` — the adopt route 0320 (a) measured unreachable —
   and `src/close.ts:54`: `removeHandoffChain`, called by the close's
   `clearRecords` (`:525, 553-557`), which is live under pull. Which exports
   are callerless is B3's first measurement.
6. **The stored-key rule has two precedents.** B2 gives its seven keys 0225's
   two tracks; plans/0325 D1 took the first alone — the tombstone is the
   retirement — because the tool's own stored floor changes nothing dropped
   and every other stored value was refused before and after. Here every
   init wrote `testByDriver: false` and `handoverTest: false` whole
   (`CONFIG_DEFAULTS`, `src/config.ts:143-144`), and a stored `true` or a
   non-empty `acceptanceGate` is refused today. B3 says which track, key by
   key.
7. **The pins are wide.** Lines naming the keys or their flags, at the same
   commit: the core's tests 30 files / 314 lines, the CLI's 1 / 39, the
   server's 3 / 11; the two READMEs, 21 lines. The shells' grammars stand as
   0320 (a) measured them — the CLI's `--test-by-driver` and
   `--handover-test`, the API's `config.testByDriver`,
   `config.handoverTest` and `config.acceptanceGate` — each surface with its
   own handover-requires-test refusal (`../auto/src/index.ts:2160-2162`;
   `../auto-server/src/ops.ts:605-607`;
   `../auto-server/src/project-creation.ts:206-207`).

**Ruled at the landing** (plans/0327, 2026-11-28): item 1 at its D2, item 2
at its D4 (the acceptance sentence stands — it names the type's own gate),
item 3 at its D4 (the cut's line: the acts and files of the retired
channels leave every bound surface; a name that only locates a standing
grammar stays), item 4 at its D3 and Measured, item 5 at its D3 (the module
dies whole; `removeHandoffChain` a private function of the close), item 6
at its D1 (the first track, key by key), item 7's held share at its D5.

## The disposition table

| Residue (source) | Disposition | Stage |
|---|---|---|
| the mode selected per project, used per round (`config.mode`; `src/executor-steps.ts:415`, `:658`) | the line the one channel (the slot — **A1 enacted, plans/0329, 2026-11-28**; `amend -m`'s tombstone **A3 enacted, plans/0331, 2026-11-28**), the index the record (**A2 enacted, plans/0330, 2026-11-28**), the key init-stamped machinery | A |
| `amend -m` and the amend operation's `config.mode` (`../auto-server/src/ops.ts:249`, `:338`) | tombstones naming the line; `init -m` and `POST /projects`' `config.mode` stay as the birth choice (`../auto-server/src/project-creation.ts:137`) — **enacted at A3 (plans/0331, 2026-11-28)**: the flag at its parse site, the key at the shape phase, the sequence's belt, the sentence one function's | A |
| a composition changeable under a live lease by `amend -m` (0319, the pull-mode letters) | gone for the mode layer by construction — the index line is write-once | A |
| a bundle's coherence split across two scopes: pack and types persistent, the mode named per round (0079 §3; 0319 E3) | the mixed composition named at round release | A5 |
| the legacy `.auto/config.json` mode fallback (`src/config.ts:186-192`) | re-read with A3 — retired, or named a standing window — **ruled at A3 (plans/0331, 2026-11-28): retired, by measurement** — no directory holding only the old file in the fleet (0 among 102), unreachable on the pull path, its one live door `fix`'s, its floor callerless since `run` retired, its warning shipped in v0.1.0–v0.5.0; `reset` alone still removes the file | A |
| `agent`, `contextLimit`, `idleTime`, `idleMax`, `wrapup`, `autoNumber`, `lanes` — no reader on the pull path | retire — **enacted at B2 (plans/0328, 2026-11-28)**, one track: 0225 D3's first, the second declined by measurement; `agent` with them, its status-tree reader measured false under pull | B2 (enacted) |
| `testByDriver`, `handoverTest`, `acceptanceGate` — refused (0320 (a)) | retire with the test channel's teachings — **ruled at B0, 2026-11-27**; no channel ruled back | B0 (ruled), B3 (enacted — plans/0327, 2026-11-28) |
| `subtask` — refused unless `off`; the bundles stamp `off` (`templates/bundles/*/bundle.json`) | the demolition track's subtask slice; pinned, not re-owned | B4 |
| `parallel` and `## parallelism` — no reader on the pull path | 0319's docket; pinned | B4 |
| `treeLanes` read for `on` alone (`src/executor-coordinator.ts:2088`; `:2109` at `0e7476ac6`) | whether `auto` has a reader is B1's first measurement — **taken at B1 (plans/0326): none**; the value docketed to 0319's `parallel` ruling | B1 (taken), that ruling |
| a missing `config.json` answering `blocked` `config` (`src/executor-steps.ts:367`) | kept — the initialized marker | kept |
| five runtime-state writers with no caller; `.auto/progress.json` read at every snapshot (0320 (e)) | the demolition track's callerless deletions (0279); the wait's actor is 0320 (e)'s | docketed |
| `provenance.json`, read by nothing on the pull path | the identity home — 0319 Stage B | 0319 |
| prompt overlays absent from the executor path (`src/config-op.ts:249`, `src/driver-helper.ts:214` the only loaders) | 0319 Stages A and D | 0319 |
| `POST /projects` unable to select a bundle | the lifecycle's amendment — 0319 Stage E | 0319 |
| the AGENTS.md block's guidance state nothing renders away (0320 (b)) | 0320's docket; the block bound as a frame surface by 0319 D6 | 0319, 0320 |
| the brief under `.opencode/auto/`, beside the config | the person's words; its home moves with 0256 stage 7's | 0256 |
| m mode with no roadmap (`src/analysis.ts:365`) | the compatibility floor stands (0137 D3); the standing keys retire only with its own ruling | docketed |
| `docs/assurance.md`, `prompts/executor.md`, `.gitignore` | kept — the record, the manual floor, the ignore-set law (0138) | kept |

## Premise guard

premises this ruling changes: **plans/0243 A** ("`amend -m <name>` switches
the project's posture in one act" — the posture becomes a round's, declared on
its line, and the amend flag a tombstone; amended at Stage A — the flag's
tombstone by plans/0331), **plans/0137**
(the roadmap line "the one reshape channel" — widened from the phases to the
mode; its D1–D4 are the pattern Stage A applies, D2's init-stamped machinery
and D3's m-mode floor untouched; amended at Stage A), **plans/0319** (the
evolution table's mode row — "exec at the next grant; init only at the next
construction", changed by `amend -m` — within an open round neither changes;
and Stage E3's mixed-composition detection gains its round-release arm;
amended at Stage A), **plans/0079 §3** (the bundle's mode stamp into config —
it stands, its meaning restated as the standing mode), **plans/0320 residual
(a)** (the refused opt-ins' docket — its question closed at B0, 2026-11-27,
on the maintainer's word: retire; the amendment landed with B3 — plans/0327,
2026-11-28). Re-read, each
standing as written: **plans/0101 D5** (the
roadmap-driven establishment — its resolution is the shape Stage A extends),
**plans/0084 D6** (the config stays constitutional and the driver never
amends it — a retired amend flag strengthens it), **plans/0079 §1, §2 and §5**
(the runtime never interprets intent; the key selects, never composes; a
scenario is not a work shape), **plans/0284** (the project lifecycle —
`POST /projects`' config object keeps `config.mode` as the birth choice),
**plans/0100 D6** and **0138** (pinned governance; the ignore-set law),
**plans/0256 stage 7** (the config home's rename and migration — not
pre-empted). Each key Stage B retires names its founding ruling in its own
slice — the config-layer family (0004, 0052), the lanes family (0096 D9), the
subtask family (0256) — and re-reads it there.

## Residuals

- **The line's spelling is unmeasured.** The phases slot's charset
  (`src/roadmap.ts:31`) reads a bare mode name as a phase token on today's
  binary, so the field needs a spelling that either leaves the charset or is
  refused by today's resolver — both fail loud, neither silent. Which one is
  A1's measurement, with its near-miss arms.
  **Measured at A1 (plans/0329):** the last clause was half right. Both
  families fail loud where the release scan runs (the release and R-01). Past
  it, a spelling that leaves the charset does not parse: on the ordinary path
  of a later round it meets the roadmap-exhausted stop, whose sentence
  misstates the document and names no line, and on an interrupted start it
  opens the round from config unmarked; a spelling today's resolver refuses is
  refused naming the line on every path. The slot is inside the charset, and
  the near-miss arms are tabled in plans/0329 — one uncovered row docketed to
  A4 (a non-parsing line drafted into a released document between rounds, a
  gap older than the slot). **Resolved at A4 (plans/0332):** transfer names
  the malformed line and holds the opening until the line is repaired.
- **An open round cannot change its mode.** The price of pinning — the same
  write-once discipline as the open round's kind (0243 D2). The remedy is the
  next round.
- **The standing keys remain in `config.json`.** Retiring `mode` and `phases`
  needs m mode's ruling, or a declaration channel for a project with no
  roadmap; docketed (P21).
- **A bundle's mode is named per round.** A project that forgets the line on
  a round runs it under the standing mode — the bundle's own, stamped at init
  — so a mixed composition arises only when the person names another mode;
  A5 names it.
- **The reader ratchet sees a key's first reader, not its effect.** A key read
  once and to no effect passes; review holds that line.
- **A5 shares its check with 0319 Stage E3.** Neither program lands it twice
  (P5). Plans/0333 owns the shared mode selection check.
- **Command-bearing declarations are stated for `build` alone.** The
  driver-run script lanes (0096, 0098) wait on 0319's docketed ruling — who
  runs a long lane inside an HTTP operation.
- **The census read source, not behavior.** Which keys a dogfood project's
  `config.json` actually carries, and how many of its rounds run a mode other
  than the project's, are the numbers Stage A's gate records.

## Tests

None land — a direction ruling. Stage A's slices carry the roadmap and index
grammar pins in lockstep (P13), the mode-read goldens and the tombstone pins;
Stage B's first slice is the ratchet itself, red against the untouched tree
before any key retires.

**B1, landed by plans/0326** (2026-11-27): green over its docket, the red
measured there — the docket emptied, 12 / 20 — since a suite red on the
tree's standing keys cannot stand in an always-green one.

---

## To land in INDEX.md with this change (exact row, 6 columns)

    | 0321-target-directory-surfaces-direction | the maintainer's direction ruling (2026-11-26), no code, drafted at the maintainer's order for their review: only intent data is kept in a target project persistently, mode data is a round's, no other data or config lives in the project — and may the tool extend to accept project-defined config that works with the coordinator; tested against the tree by one census at b40d2907e — what a target directory carries (a bundle's three directories, a provenance sidecar nothing on the pull path reads, config.json's 20 keys, the brief, the analysis, the record, the local AGENTS.md block and .auto/, the manual floor) and the count: three selections, five declarations, twelve keys refused or unread on the pull path; the mode selected per project (config.mode, amend -m) while its use is per round — the two homes 0137 removed for phases; the principle rationalized — six kinds each with one home, writer and scope (definitions persistent, selections per round or per project, declarations, the record, runtime state, derived teaching): the letter holds for the first three and stops at the record (P2, P3, P4, P18); the selection rule — a round's mode declared on its roadmap line, recorded write-once in the round's index, read by every render in the round, the line the one channel, config.mode init-stamped machinery, amend -m a tombstone; the declaration rule — project-defined config is a value in a grammar the tool defines, never a project-defined grammar, code or protocol word, a command-bearing declaration an execution surface stated by ruling, each surface waiting for its consumer; two gated stages — A the mode is a round's (the line, the index line, one channel, the teaching, coherence at round release), B config.json holds what has a reader (the maintainer's word on 0320 (a), the reader ratchet written first, seven unread keys retired in two tracks, the refused opt-ins per the word, subtask and parallel pinned to their owners; the end state eight keys); the disposition table mapping every measured residue to a stage, its owner or an explicit keep | active-authority | P2, P3, P4, P5, P6, P7, P8, P10, P12, P13, P14, P15, P16, P18, P19, P20, P21 | plans/0321-target-directory-surfaces-direction.md (this ruling) + plans/INDEX.md (this row and the amendment pointers on rows 0079, 0137, 0243, 0319 and 0320) + AGENTS.md (the navigation line) — no code homes | (open — ships with the next release) |

The AGENTS.md navigation line, under "Direction and program documents":

    - The target directory's surfaces (what a target carries — definitions, selections, declarations, the record; the mode a round's; the declaration rule for project-defined config; the two gated stages) → `plans/0321-target-directory-surfaces-direction.md`
