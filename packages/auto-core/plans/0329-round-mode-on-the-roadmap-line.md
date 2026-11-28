# 0329 — The line carries the mode: the roadmap's `mode` slot, its two judging arms, the recorded-state note

Status: **Stage A1 of plans/0321 enacted, 2026-11-28, on the maintainer's word
("let's start A1"); reviewed before landing by one fresh-context reader, whose
five verified findings are fixed in this change and recorded below.** The
direction's A1: the roadmap line grammar grows one field, the resolution — the
line's mode, else the standing mode — is the one the establishment and the
drift checks share (0101 D5's shape), a round whose line names a mode other
than the standing one is the recorded-state class (0135, 0136), and the
spelling is the slice's measurement under two constraints — one legal
spelling (P13), and an old binary meets the new spelling as a refusal naming
the line, never a silent drop (P12). Measured at `5e70152c8` through the real
advance, on the untouched source: a slot **inside the phases charset** is
refused by today's resolver naming the line, on every path, and a slot outside
it (a colon, an equals sign, a capital, a tab) does not parse there — on the
ordinary later-round path it meets the roadmap-exhausted stop, whose sentence
misstates the document and names no line, and on an interrupted start it
opens the round from config with nothing named. The one legal spelling is
therefore `- R-NN <phases> mode <name> — <goal>` — the keyword and a
registered mode's name after the phases value, ASCII spaces between (D1).

What lands: the grammar (`RoadmapRound.mode`), the release judging the name
against the project's own registry (D3), the establishment judging it again
and failing strictly, naming the line (D4), the recorded-state note in
`status` and `fix` (D5), and the statements the slot bore on — the stub's
hints, two problem texts, the AGENTS.md block's analysis state — made true
(D6). What does not: the index's `Mode:` record and the renders following it
are A2's, `amend -m`'s tombstone A3's, the one-channel teaching A4's (D7).
Until A2 lands a declared mode is judged and recorded and **not rendered**;
that interim is said on the surfaces themselves — the notes and the
establishment stop name the mode the round renders under, and no text
promises a render (D6). The calls the slice takes beyond the direction's
letter are listed under "For the review".

Derives: **P13** (one legal spelling, and the grammar grows additively in
lockstep with every statement of it; the slot's separators are the ASCII
space alone, so no tab or non-ASCII space is a second spelling a newer binary
alone reads), **P12** (the constraint the measurement enforces: an old binary
refuses the line on every path, naming it, and the new binary refuses every
other shape — an unresolvable phases value, an unregistered name, a line that
does not parse; a mode removed since the release fails the round's opening
rather than opening it under another mode; and where the round does not yet
render the declared mode, the tool says so — never a silence read as
application), **P10** (a mode-less line parses byte-identically — the same
phases group, the same goal — and is never refused: the release's keyword arm
reads a whole token of the slot, so a hyphenated type id such as `read-mode`
passes as before; a registered mode moves nothing the establishment writes;
every existing document, release, establishment and note stands, held by the
unchanged suites), **P2** (the person declares the round's mode on the
released line, the release's review listing shows it, and the note is `info`
— no act taken, none asked), **P8** (the note is the recorded-state class;
every refusal names its remedy — the registered modes, the line's own text as
written, the slot's spelling), **P5** (one grammar: one regex; one release
scan over the document judging the slot; the mode's comparison beside the
phases' in the roadmap's home; no second member mirrors the line's mode on
the resolution; the registry is the one home of "what a mode's name may be" —
the slot asks a lowercase first letter and judges the rest against it, so no
copy of the mode name grammar stands in the line's regex), **P6** (the mode
is read from the line at every note and every judgment; nothing persists in
A1), **P19** (every claim here is measured — the spelling table through the
real advance on both sources, fail-before, the mutation pass; the first
draft's table was measured with the pure resolver and is corrected below,
after the audit ran the advance), **P7** (the tool judges a grammar only: a
name's registeredness and a line's shape, never a mode's content), **P16**
(the yardstick is the project's own `.opencode/auto/modes/`; no mode is
special in code), **P21** (nothing built ahead of its slice — no index
record, no render follow, no between-rounds note; a guard that no legal input
could reach was removed rather than kept), **P20** (nothing in flight is
touched: an open round's establishment, index and prompts are byte-identical).
Amends none formally. Tier at enactment: mechanism + teaching — one regex,
two judging arms, one comparison, two notes, a release listing, a stop's
clause, and the statements of the grammar; no prompt surface moves, so the
composition census's inventory and the goldens do not.

premises this ruling changes: **plans/0321** (the residual "the line's
spelling is unmeasured" — measured; its "both fail loud, neither silent" is
half right: both families are loud on the ordinary path, but only one names
the line, and only one has no silent path; the target system's
`RoundPhasesResolution` among the extended types — the line already rides it,
no member added; the A1 bullet's resolution realized as the mode riding the
one line the resolution carries), **plans/0084 D4** (the release check — a
third judged slot on the line, and the stub's hints name it), **plans/0101
D5** (the establishment's strict validation — a second arm, the mode's, with
its own remedy tail; the sourced stop — a clause naming the line's mode),
**plans/0114 D2**, **plans/0135 D1** and **plans/0136 D1** (the supersession
note — "the first and only member" of the `info` class gains a second: the
mode, compared literally, agreement silent), **plans/0243 D1** (the roadmap
kind grammar — `open` "alone" is alone in the phases slot; a mode may follow),
**plans/0320** (the block's analysis state — one clause). Re-read, each
standing as written: **plans/0137 D1–D4** (the one channel is the phases';
the mode's amend flag is A3's to tombstone, untouched here — and its
diagnosis, two homes for one fact with the person asked which wins, is why
the interim's notes say which mode renders), **plans/0079 §3 and §5** (the
bundle's mode stamp stands as the standing mode; a mode is prose only — the
slot selects, never composes), **plans/0158 D1** (one CRLF-normalized view:
one regex, one verdict), **plans/0209 D1** (the round-brief near-miss note —
the roadmap line's twin gap is docketed here, not built), **plans/0115 D3**
(the release listing's rows are unchanged for a mode-less line).

## Category scope

The requirement family is **the target directory's state ownership**, the
selection kind — plans/0321's family: a round's mode is the person's
declaration on its released roadmap line. The home-set, enumerated at the
landing:

| home | carries | this ruling |
|---|---|---|
| `src/roadmap.ts` | the line grammar and the released readers | **changed** (D1, D2, D5): the optional `mode <name>` group; `RoadmapRound.mode`; `supersedingMode` |
| `src/analysis.ts` | the release gate, the establishment resolution, the stub | **changed** (D3, D6): `analysisProblems` takes the registered modes' names and judges the slot; the keyword arm; two problem texts, the `open`-beside text and the stub's hints name the slot |
| `src/plan.ts` | `analysisGate`, `establishRoundSetup`, `establishStopLines` | **changed** (D3, D4): the gate loads the project's registry; the establishment's mode arm; `EstablishSetup`'s `invalid` carries a `remedy` |
| `src/transfer.ts` | the establishment's sourced stop | **changed** (D6): a clause naming the line's mode and the mode the round renders under |
| `src/clarify.ts`, `src/driver-helper.ts` | the release's own scan and listing; the person-proxy brief's scan | **changed** (D3, D5): both pass the project's registry; the review listing names the mode |
| `src/status.ts`, `src/config-fix.ts` | the supersession notes | **changed** (D5): the mode's ℹ line and `info` finding |
| `src/agents-block.ts` | the analysis guidance state | **changed** (D6): one clause, no digest moves (the ratchet pins `REFS_SPEC` and `ASSIST_RULE` alone) |
| `src/phases.ts` (`renderPhaseIndex`, `readPhases`, `PhaseState`), `src/executor-steps.ts` (the two `loadModes(dir)[config.mode]` reads) | the index and the renders | **held** — A2's: the `Mode:` record and the renders following it |
| `amend -m`, `config.mode`'s amend channel, the legacy `.auto/config.json` fallback | the standing mode's channel | **held** — A3's |
| The analysis stub's and problem texts' one-channel re-authoring, the round-brief rules, `status`'s and the brief's channel lines | the teaching | **held** — A4's; A1 amends only what the slot made false |
| `test/config-reader-ratchet.test.ts` | `mode`'s standing | **changed**: a second citation, the note's read of the standing mode |
| `packages/auto/README.md`, `packages/auto/MANUAL.md` | the grammar as the person reads it | **changed**: the slot where the line is spelled, and the render's absence named |

## Measured — the spelling against today's binary

The direction left the spelling to this slice under two constraints and
recorded one residual: the phases slot's charset "reads a bare mode name as a
phase token on today's binary, so the field needs a spelling that either
leaves the charset or is refused by today's resolver — both fail loud,
neither silent." Measured against the untouched source at `5e70152c8`, the
last clause holds for one family on one path only.

Three paths, because `analysisGate` re-runs the release scan at R-01 and never
again, and because the advance reaches a later round's line two ways.
**α/β** — the release gate (also the first establishment of a hand-released
document). **γ, the ordinary path** — the previous round closed, the advance
in its shape 4: `transferDeterministic` checks the roadmap for the next
round's line and stops when it finds none. **γ, an interrupted start** — the
round's directory standing without its index: the advance goes to the
establishment directly, and an uncovered round falls back to config. The
first draft of this table read γ from the pure resolver and called the first
family silent from the second round on; the audit ran the real advance, and
the table is the advance's.

| spelling (on `- R-02 … — goal`) | α/β the release | γ, the ordinary path | γ, an interrupted start |
|---|---|---|---|
| `mode:fix`, `mode: fix`, `mode=fix`, `Mode:fix`, `mode:Fix`, a tab between the phases value and the slot — outside the charset | not parsed; named "does not parse" | **the roadmap-exhausted stop**, exit 0: "holds no line for round R-02 — the planned work of the roadmap is done" — a sentence the document contradicts, and no line named | **the round opens from config**, exit 0, nothing named |
| `mode:fix` before the phases | the same | the same | the same |
| `— goal (mode: fix)` after the dash | **passes** | **passes** — the mode swallowed into the goal | the same |
| `mode fix` — the keyword and a name | parsed `mtmodefix`; "not a phases value" | **exit 1**: `plans R-02 with "mtmodefix", which this project cannot establish` | **exit 1**, the same refusal |
| `(mode fix)`, `(fix)`, a bare `fix`, `mode` alone, a hyphenated name, a doubled slot, a phased line's `adm mode fix` | parsed, glued; refused | **refused**, from the line | **refused** |

The finding: both families are loud where the release scan runs. Past it the
two part: a slot inside the charset is refused *naming the line*, on every
path; a slot outside it is not parsed, so a binary from before the slot meets
a stop that misstates the document on the ordinary path and opens the round
from config unmarked on an interrupted start — the drop P12 forbids, on one
path. The spelling is therefore inside the charset, and among the shapes
inside it the keyword and a name: a bare name is a phase token (0243's
reserved-word problem, one ambiguity more), a parenthetical is the shape the
current teaching names as breaking the parse, and `mode:fix` — the corpus's
`Key: value` habit — is the family that does not parse.

## The near-miss arms, on the new binary

| shape | at the release (α/β) | a later round, drafted into the released document (γ) |
|---|---|---|
| `mode fix`, the name registered | passes | establishes; the stop names the mode |
| `mode fixx`, `mode fix)` — the name unregistered | `the roadmap line for R-02 names mode "fixx", which is not a registered mode (known modes: …)` | the establishment refuses, naming the line and the mode (D4) |
| `mode` with no name after it; a digit- or hyphen-led name; `mode (fix)` | named as written — "carries `mode` but no mode slot parses" — beside the phases arm's refusal | the phases arm's refusal (the value cannot resolve) |
| a doubled slot | the last is the slot; the rest is an unresolvable phases value, refused | the same |
| `mode:fix`, `Mode:fix`, `mode Fix`, `Mode fix`, `mode=fix`, a tab or a non-ASCII space in the slot | does not parse; the generic head names the line and teaches both legal forms | **uncovered** — the roadmap-exhausted stop on the ordinary path, a config round on an interrupted start; the same on a binary from before the slot |
| a type id carrying the letters (`read-mode`, `mode-switch`, a last id named `mode`) | a type id; the slot is spaces, the keyword, spaces, a name — and the keyword arm reads a whole token, so the release names nothing | a type id |

The last uncovered row is not A1's: a roadmap line that does not parse,
drafted into a released document between rounds, was uncovered before the
slot existed — a decorated bullet alike. It is the gap plans/0209 D1 closed
for round-brief heads with a note at the round's open, and it becomes
reachable when A4's teaching sends people to the line. The audit's run
locates it: on the ordinary path it is the **roadmap-exhausted stop** that
answers, saying the roadmap holds no line and its planned work is done while
the document shows one. Docketed to A4 (Residuals), not built here: one
ingredient per change, and its own ruling — whether the stop learns to see a
round-like line it cannot parse.

## The ruling

**D1 — The spelling: the keyword and a name, inside the charset.** The
round's mode is declared as `mode <name>` after the phases value and before
the dash: `- R-05 open mode fix — land the retry fix`. The keyword is the
lowercase word `mode`; the separators are ASCII spaces, as the phases
charset's whitespace is; the name begins with a lowercase letter, and the
registry judges the rest — a registered mode's name is the one legal value,
and a registered name always satisfies the mode files' own name grammar, so
no second copy of that grammar stands in the line's regex (P5). One legal
spelling (P13): every other shape is either a line that does not parse or an
unregistered or unresolvable value, and each is named at the release. The
position is additive — every existing line is the new grammar's mode-less
case, byte for byte.

**D2 — The grammar: one regex, and the line carries its mode.** The phases
group stays lazy and its charset unchanged; the optional group
`(?: +mode +([a-z]\S*))?` follows it. The group stops at the first point the
rest of the line matches, so a legal slot is the slot and a type id carrying
the letters is a type id — a valid phases value never holds a space that is
not beside a comma. `RoadmapRound` gains `mode?: string`, present exactly
when the line carries the slot, on either kind of line. The resolution gains
no member: the line's mode rides the line the resolution already carries
(`resolved.roadmap.mode`), read by the establishment and by
`supersedingMode` — one home, no mirror (P5). m mode's guard stands as it is:
`resolveRoundPhases` returns on `"m"` before the roadmap is read, and the
notes take the same guard — m mode's posture is fixed at birth, the standing
mode.

**D3 — The release judges the name against the project's registry.**
`analysisProblems(text, types, modes)` takes the registered modes' names — a
required third parameter, no built-in default: a default would refuse a mode
the project defines, silently, wherever a caller forgot. The three production
callers load the project's registry beside its phase types — the gate
(`plan.ts`), the clarify release, the person-proxy brief — and stop the same
way when a mode file does not load. Two arms: an unregistered name is named
with the registered ones, quoted as the person wrote it; and the keyword arm
— where the slot does not parse and the phases arm would quote a value the
capture glued (`openmode`), the line is named as written. The keyword arm
reads a whole token of the slot and steps over a comma-delimited id named
`mode`: those two rules cover every phases value that resolves — a letter
preset cannot spell the word, and a type list holds it only as an id — so a
legal mode-less line is never named there. The first draft read the keyword
as a word (`\bmode\b`) and refused `read-mode,implement` at the release; the
audit found it and the pin now runs the release with the types registered.

**D4 — The establishment judges it again, strictly, naming the line.** The
release judged the slot against the modes of its day; the establishment is
where a mode removed since meets the released document. A line naming a mode
the project cannot load fails exit 1 before anything of the round is written:
`the roadmap of docs/analysis.md names mode "gone-since" for R-01, which this
project cannot load: not a registered mode (known: …)`. `EstablishSetup`'s
`invalid` carries a `remedy` — the phases arm's "the phase types it names"
unchanged, the mode's "the mode it names". A mode file that does not load is
the loader's failure and the establishment's error, not the line's: the line
may be right.

**D5 — The recorded-state note, for the mode.** `supersedingMode(dir,
standingMode, round)` is the covering line whose mode is other than config
`mode`'s — undefined for an uncovered round, a mode-less line and agreement
(0136 D3's rule, for the mode). Mode names compare literally: a mode has one
name and no preset/list duality, so no registry resolves the comparison, and
a line naming a mode that no longer loads still differs and still surfaces.
`status` prints `ℹ mode (config "migrate"): R-05's line names "fix" under the
roadmap of docs/analysis.md — this round renders under the standing mode
"migrate" until its index records the line's; nothing to repair`; `fix`
records the same as an `info` finding, exit 0, no person trailer. Both notes
may stand for one round, the phases' first. The clause naming the rendered
mode is the interim made true (D7): two homes for one fact, and the person is
told which wins — 0137's own diagnosis, applied.

**D6 — The statements the slot bore on are made true, and none promises a
render.** Five standing statements said nothing else stands between the round
id and the dash: the stub's two hints, the two generic problem texts, the
AGENTS.md block's analysis state. The regex made each false at the moment it
landed, so each names the slot in the same change — the grammar's own
refusals most of all (P8: a refusal that lies teaches the wrong remedy). The
`open`-beside text's "alone" is scoped to the phases slot. And because the
renders do not follow the line until A2, every text calls the slot a
*declaration*: the stub says "naming the mode the round is declared under",
the block "a line without it declares none", the keyword arm's remedy ends "a
line with no `mode` declares none", the establishment stop names the line's
mode beside the mode the round renders under, and the README and MANUAL say
the renders follow from the index record. The first draft said the slot runs
the round under another mode; the audit found the surfaces promising what
nothing rendered. Nothing else is re-authored: the one-channel teaching — the
stub and problem texts saying the line is the mode's channel, the block's
states naming the round's mode — is A4's.

**D7 — What A1 does not build.** The index's `Mode:` record and the renders
reading it (A2); `amend -m`'s and the amend operation's `config.mode`
tombstones, and the legacy fallback's re-reading (A3); the one-channel
teaching on every surface (A4); the round-release arm of the mixed-composition
detection (A5); a note for a roadmap line that does not parse drafted between
rounds (Residuals). Each is its slice's, by the direction's letter (P21). The
interim is three clauses, each one re-wording at A2: the two notes' "renders
under the standing mode … until its index records the line's", and the stop's.

## For the review — the calls beyond the direction's letter

1. **The spelling's family is the measurement's, and the residual is
   corrected — once overstated, now the advance's.** Both families fail loud
   where the release scan runs; past it, the in-charset slot is refused naming
   the line on every path, and the other does not parse — a stop that
   misstates the document, or an unmarked config round. Had the choice gone
   to a `Key: value` slot, the corpus's habit, an old binary would have met
   the person's next round with "the planned work of the roadmap is done".
2. **The interim, on the surfaces.** A1 lands the line and its readers; a
   declared mode takes effect at render with A2. Until then the round renders
   under the standing mode, and `status`, `fix` and the establishment stop say
   so — the first draft confined this to the ruling's pages, and the audit
   was right that the person at the terminal never reads them. The two slices
   are consecutive; whether a release is cut between them is the
   maintainer's call.
3. **A4's surfaces are touched, minimally.** The direction gives the stub and
   the block's states to A4; A1 amends only the statements its regex made
   false. No digest moves.
4. **`RoundPhasesResolution` gains no member**, though the direction's target
   system lists it among the extended types: the line already rides the
   resolution, and a `mode` field beside `roadmap.mode` would be the mirror
   P5 refuses. A2 extends the type if the index's record needs it.
5. **`analysisProblems` takes a required parameter.** Forty-five typecheck
   errors against the untouched tests are the price of no silent default; the
   twenty-six existing calls pass the registry explicitly.
6. **The clarify release's review listing names the mode** (`- R-01 mt mode
   fix — port the core`): the listing echoes the line as written, and the
   person's review should see all of it (P2). A mode-less line's row is
   byte-identical.
7. **The reader ratchet cites a second read of `mode`** — the note's standing
   value in `status.ts` — beside the render's; `mode` stays init-stamped
   machinery.
8. **The shell README and MANUAL carry the slot** where they spell the line,
   with the render's absence said: the grammar's documentation moves with the
   grammar (P13).
9. **A between-rounds near-miss is docketed, not built** — the one uncovered
   row the measurement found, pre-existing and general; the audit's run
   located the stop that answers it.

## The enactment (A1, 2026-11-28) — notes

Nine source files, as the table rows them; nine test files in this package
and the CLI's e2e; the two shell documents; this record, the INDEX row and its
pointers, AGENTS.md's navigation line, `docs/structure.md`'s rows, the shell
contract's notice, the direction's A1 bullet, residual and disposition row.
Fifteen core tests and one e2e over the baseline; the unchanged suites hold
the floor.

**The audit.** One fresh-context reader, read-only, over the whole diff
against this record and the constitution; it re-ran the suites and probed
the grammar from scratch against both sources. Five findings it verified, all
fixed in this change: the release refused a legal mode-less line whose type
ids carry `mode` as a hyphen segment (D3 — the P10 regression, its pin now
running the release with the types registered); the surfaces said the line's
mode ran the round while nothing rendered it (D6, D7); the spelling table's
later-round column was the pure resolver's, not the advance's (the table
above, re-measured); `\s` in the slot admitted a tab or a non-ASCII space as
a second spelling a newer binary alone read (D1); and a README sentence
called shapes unparsed that parse unresolvable. Its suspected findings, each
disposed: the mode name grammar's third copy — gone, the registry judges the
name (D1); the note misleading by parallelism — it names the rendered mode
(D5); the three catch arms for a mode file that does not load are untested
and unreachable through the entries, the config's strict load firing first —
kept, docketed; the exhaustion stop's teaching of the line without the slot —
A4's, with the note; `formatProjectConfig`'s "mode migrate" — true at A1, the
first read A2 revisits.

Measured, fail-before — the final tests against the untouched source at
`5e70152c8`: the typecheck red by 45 errors, all in `test/analysis.test.ts`
(the three-argument calls and the missing export); at runtime every touched
file red on its new pin and green elsewhere — `tasks` 52/1, `config-fix`
24/1, `transfer` 34/2, `plan` 55/1, `clarify` 12/1, `driver-helper` 26/1,
`constitution-ratchet` 16/1, `config-reader-ratchet` 18/1, `analysis` at its
import, the e2e case 0/1. Two of those reds are the old binary's own
behavior, observed: the registered-mode floor test fails because the old
release gate refuses `- R-01 open mode fix — …` as a phases value, and the
old `fix` reports the line as establishing `"mtmodefix"` — the table's
fourth row, met in the suite rather than argued.

Measured, the mutation pass — thirty-two mutations, one exact-string change
each, each killed by its intended arm, the source restored byte-identically
after each:

- the grammar (M1–M5, M25, M26): the slot gone; the name taking anything; the
  keyword case-insensitive; an open-kind line dropping its mode; the note
  firing on agreement (three files); the separators admitting any whitespace;
  the name back to the strict grammar;
- the release (M6–M11, M24, M31): never judging the name; the keyword arm
  silent; a comma-delimited `mode` id read as the keyword; the keyword read
  as a word; the two problem texts and the stub losing the slot; the stub
  promising a render;
- the callers (M12, M20–M22): the gate, the clarify release and the
  person-proxy brief each judging against the built-ins alone; the release
  listing losing the mode;
- the establishment (M13, M14, M29, M32): never judging the mode; the
  refusal losing its remedy; the stop silent on the line's mode; the refusal
  saying the line plans the round under the mode;
- the notes (M15–M18, M27, M28): `status` and `fix` never recording; each
  consulting the roadmap in m mode; each silent on what the round renders
  under;
- the block and the ratchet (M19, M23, M30): the statement losing the slot;
  the cited line moved; the block implying a line with a mode takes another.

Seven pins were added while the first list was drafted, each for a mutation
that would otherwise have survived — found by inspection, before any run: a
capital keyword with a space, a project-defined mode at each of the three
callers (the built-in `fix` would have passed a built-ins-only registry), the
release listing, and the m-mode guard on each note. The audit's five findings
added nine more, with their mutations. The harness itself was corrected twice
in the open, on the first pass: a replacement with one parenthesis too many
failed the module's load, and a run collapsed to one test read as "survived"
until the harness compared each run against an unmutated baseline — a load
error is no verdict; and three patterns needed the source's escaped backticks.
No mutation survives the final pass.

Green: typecheck clean in the three packages, auto-core 1789 pass / 0 fail
across 107 files, auto 136 / 1 skip / 0, auto-server 127 / 0. No prompt
surface moved: the composition census's inventory, the goldens and the manual
floor stand as they were.

## Residuals (docketed, not this change)

- **The interim, until A2.** A declared mode is judged, recorded, and
  rendered under the standing mode — said on the surfaces. A2 is the next
  slice, and re-words three clauses.
- **A roadmap line that does not parse, drafted between rounds, is
  uncovered** — the roadmap-exhausted stop on the ordinary path (its
  sentence false while the document shows a line), a config round on an
  interrupted start; on either binary, for any non-parsing line since before
  the slot. The round-brief twin was closed by plans/0209 D1's stranded-head
  note; A4's teaching makes this one reachable, and the note is A4's to land
  or docket further.
- **A mode spelled inside the goal** (`— land it (mode: fix)`) is the goal:
  a mode-less line on either binary, and no arm names it.
- **The two list labels** — the establishment's refusal quotes the registered
  modes as `(known: …)`, the release's as `(known modes: …)`, each the
  existing convention of its arm (`phasesProblem`'s and the release's).
- **A mode named on an already-established round's line is not re-judged at
  the tail's re-derivation** — `applyTailDrift` resolves the phases alone.
  The round's mode is pinned at its establishment (A2's write-once line); a
  later edit changes the next round.
- **Three catch arms untested** — the gate's, the clarify release's and the
  establishment's, for a mode file that does not load: unreachable through
  the entries, the config's strict `loadModes` firing first.
- **"Registered mode" has two predicates**, adjacent to A3 and outside this
  diff: the new code asks `Object.hasOwn`/`includes`; `src/config.ts`,
  `src/config-op.ts`, the CLI's and the daemon's checks ask truthiness, which
  a stored `mode: "constructor"` would pass.
- **The notes read the roadmap once more** — `supersedingMode` beside
  `supersedingPhases`, each its own read of a small file; one reader returning
  both would touch 0136's composition.
- **Stage A's remaining slices**: A2 (the index records it), A3 (one channel),
  A4 (the teaching), A5 (coherence at round release), and the stage's gate —
  two consecutive rounds under two modes on a dogfood project — unmeasured
  until A2 lands.

## The INDEX.md row, as landed (exact row, 6 columns)

    | 0329-round-mode-on-the-roadmap-line | Stage A1 of plans/0321 enacted, 2026-11-28, on the maintainer's word ("let's start A1"); reviewed before landing by one fresh-context reader, its five verified findings fixed in the change: the roadmap line carries the round's mode — `- R-NN <phases> mode <name> — <goal>`, the keyword and a registered mode's name after the phases value, ASCII spaces between. Measured at 5e70152c8 through the real advance on the untouched source, over three paths (the release and R-01, where the release scan runs; a later round on the ordinary path, the previous round closed; an interrupted start, the round's directory without its index): a slot outside the phases charset (a colon, an equals, a capital, a tab) does not parse — the roadmap-exhausted stop, whose sentence misstates the document, on the ordinary path, an unmarked config round on an interrupted start — where a slot inside it is refused by today's resolver naming the line on every path; the direction's residual ("both fail loud, neither silent") corrected once from the pure resolver, overstated, and corrected again from the advance. D1 the spelling inside the charset, the registry judging the name; D2 one regex, `RoadmapRound.mode`, the resolution gaining no member; D3 `analysisProblems` takes the registered modes' names — a required third parameter, the three callers loading the project's registry — names an unregistered mode as written and the bare keyword as a whole token, never refusing a hyphenated type id; D4 the establishment judges the mode again and fails strictly, naming the line, `EstablishSetup`'s `invalid` carrying a `remedy`; D5 `supersedingMode` — the recorded-state note for the mode in `status` and `fix`, agreement and a mode-less line silent; D6 the five statements the slot bore on made true and every text calling the slot a declaration — until the index records it the round renders under the standing mode, which the notes and the establishment stop say; D7 nothing of A2–A5 built. Measured: fail-before (45 typecheck errors, each touched file red on its new pin); thirty-two mutations, each killed by its intended arm. Green: auto-core 1789 / 0, auto 136 / 1 skip / 0, auto-server 127 / 0 | active-authority | P2, P5, P6, P7, P8, P10, P12, P13, P16, P19, P20, P21 | src/roadmap.ts + src/analysis.ts + src/plan.ts + src/transfer.ts + src/clarify.ts + src/driver-helper.ts + src/status.ts + src/config-fix.ts + src/agents-block.ts + test/analysis.test.ts + test/plan.test.ts + test/transfer.test.ts + test/clarify.test.ts + test/driver-helper.test.ts + test/tasks.test.ts + test/config-fix.test.ts + test/constitution-ratchet.test.ts + test/config-reader-ratchet.test.ts + ../auto/test/e2e.test.ts + ../auto/README.md + ../auto/MANUAL.md (this record + plans/INDEX.md + AGENTS.md + docs/structure.md + docs/shell-contract.md + plans/0321's A1 bullet, residual and disposition row) | (open — ships with the next release) |

The AGENTS.md navigation line, under "Planning and the person's boundaries":

    - The mode a round's, declared on its roadmap line (the `mode <name>` slot after the phases value; its release and establishment arms; the recorded-state note; the index's `Mode:` record and the renders following it Stage A2's) → `src/roadmap.ts` + `src/analysis.ts` + `src/plan.ts` (`establishRoundSetup`) + `src/transfer.ts` + `src/status.ts` + `src/config-fix.ts` (0084 D4; 0101 D5; 0135; 0136; 0243 D1; 0321 A1; 0329)
