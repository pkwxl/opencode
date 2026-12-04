# 0348 — Init persists the comma form: a letter preset is expanded to its type ids when stored, "m" excepted

Status: **ruling 2026-12-04 — enacted the same day, on the maintainer's
word.** The maintainer's statement of 2026-12-04: no letter-preset text such
as `asmdtvk` is to be saved to any config file anymore. Measured on
`auto-core-work` at `0b6f9f8a7`: three sites persist a phases value, and two
of them stored the letters. This ruling moves the stored spelling of those
two sites to the one the third already writes. Nothing else changes — the
loader keeps accepting both spellings, no vocabulary moves and no tombstone
is added (P13). The larger decision, the retirement of the `phases` key
itself, is **deferred by the maintainer** and is not this document's.

## The record

Measured 2026-12-04 by reading the source at `0b6f9f8a7`, and by the three
suites before any change (P19).

| site | what it stored |
|---|---|
| `../auto/src/index.ts` — `parseConfigFlags` (`:1857`) | `phases = PRESET_FORM.test(raw) ? raw : parsed.map((entry) => entry.type).join(",")` — a preset verbatim: `init --phases admtvk` wrote `"phases": "admtvk"`; the list shape was already the space-free comma string |
| `../auto-server/src/ops.ts` — `parseConfigKeys` (`:358`) | the same expression over the init request's `config.phases` — the init operation's and the staged creation's (`../auto-server/src/project-creation.ts:193`) |
| `src/config-op.ts` (`:190-191`) — the bundle stamp | already the comma form: a manifest's sequence is comma-form type ids and a preset-shaped value fails its parse (`src/bundle.ts:158`) — plans/0079 §5 |

What reads the stored value, and how:

- The loader accepts both spellings and returns the value as stored:
  `validateProjectConfig` judges `resolvePhases(phases, types)`
  (`src/config.ts:503-511`); `test/config.test.ts` (`:292-300`) pins a
  stored `admtvk` reading back as `admtvk`.
- `status` and `fix` compare resolved values — `phasesDiverge` /
  `supersedingPhases` (`src/roadmap.ts:185-200`); the function's own
  comment: "a letter preset and its type-id list spell one value and the
  note surfaces only a real divergence" (plans/0136 D3's rule).
- The re-init prefix guard compares resolved units — `plannedPhaseUnits`
  (`src/phases.ts:344`) behind `src/config-op.ts:212-227`.
- The literal `"m"` is another matter: the core reads it as the no-phase
  single-run mode's marker at 25 lines across 14 files (`config.phases !==
  "m"`, `opts.phases === "m"`, `advanceChannel(opts.phases ?? "m")`), the
  defaults table writing it once more.

Field note: an estate lane's roadmap line carried a preset (`- R-01 admtvk`)
that could not name the bundle's custom types (`survey`, `spec-read`,
`audit` have no letter) while its config carried the comma form — two
spellings of one value.

## D1 — The CLI's parse site expands a preset when it stores one

`parseConfigFlags` stores `parsed.map((entry) => entry.type).join(",")` for
every value — the expression the list shape already took — with one
exception, stated at the site: `"m"` is stored as `"m"`. It is not a phase
list but the no-phase single-run mode's marker — `resolvePhases("m")` is the
manual mode, the list `implement` "a phased flow with a planning session,
not the manual mode" (`src/phases/registry.ts:245-246`) — and the core reads
that literal at the sites the record counts; expanded, every bare-init
project would become a phased one. So `--phases admtvk` is stored as
`analysis,design,implement,test,acceptance,knowledge`, `--phases amt` as
`analysis,implement,test`. The validation path is unchanged (`parsePhases`,
`phasesProblem`); `PRESET_FORM`'s import goes with its one use. Two outputs
name the value they read, the stored one, and move with it: the prefix
guard's refusal (`src/phases.ts:395` — `phases "design,implement,test" would
drop …` for a `--phases dmt`) and the config side of `status`'s and `fix`'s
supersession note.

Derives: **P13** (letters stay human shorthand, ids the durable protocol —
plans/0079 §5's first rule, which the CLI's own storage contradicted; the
showing: the init flag's acceptance is untouched and the stored vocabulary
gains nothing — one spelling stops being written), **P5** (one persisted
spelling — the bundle stamp's), **P10** (the floor, said below).

## D2 — The daemon's request grammar: the same normalization

`parseConfigKeys` takes the same expression and the same exception: a
request's `config.phases: "am"` is stored `analysis,implement`, `"m"` as
`"m"`. The init operation and the staged creation both pass through it, so
one edit covers both writers; the request grammar stands (a preset or a
list is accepted, the 400 arm's text unchanged). `PRESET_FORM`'s import goes
with its one use here too.

Derives: **P13** (D1's clause, the daemon's writer), **P5** (D1's rule —
the two shells carried one expression before and carry one expression now),
**P14** (each shell's grammar is its own; the core's loader changes nothing
and learns no shell).

## D3 — The teachings follow

`../auto/README.md` gains the clause at its three homes — the `phases` config
row (true at rest: a preset given to `init` is expanded when stored, `"m"`
excepted, a stored preset still loads), the `--phases` option row, the
"Phased flow" section's preset bullet; `../auto-server/README.md`'s creation
example names what its `"adm"` is stored as. `../auto/MANUAL.md`,
`docs/structure.md` and `docs/glossary.md` claim no stored spelling and are
untouched.

Derives: **P13** (the lockstep: parser, pins and teachings in one change).

Derives, consolidated: **P13** (D1, D2 — the letters are human shorthand
and the type ids the durable protocol, plans/0079 §5's rule made true at
every writer; not a retirement: the loader reads both spellings, nothing is
tombstoned, `amend --phases`'s standing tombstone text stays true), **P5**
(D1, D2 — one persisted spelling, the bundle stamp's; nothing else changes),
**P6** (the stored value is the parse's own derivation, persisted once and
idempotent — the same flag gives the same bytes; every reader re-derives
from the stored string through `resolvePhases`), **P10** (the floor: a
project storing a preset loads, runs and is left exactly as before), **P14**
(D2 — the rule lives at each shell's parse site; the core learns no shell),
**P19** (the record, the suites before and after), **P21** (nothing is built
beyond the two expressions — Declined names the candidates). Amends none
formally. Tier touched: mechanism — the stored spelling of one config key at
two parse sites; no vocabulary, no prompt surface, no golden.

**The floor (P10), said.** A stored preset still loads and is returned as
stored, and nothing rewrites it: `fix` leaves the file byte-identical (the
CLI's `fix` info-note test held a stored `"mt"` through `fix` on the base
tree), an amend's typed save keeps a hand-written `phases: "am"` as written
(the daemon's amend test, the save that sinks the keys with no reader), and
`fix` never touches the key (0137 D2). Three outputs change, and only for a
project the new binary initializes: a fresh init's `config.json`, the
prefix guard's refusal and the supersession note's config side — each now
in type ids.

premises this ruling changes: **plans/0079** (§5, its first rule — "the
`admtvk` letters are human `--phases` input shorthand only — never durable;
the type ids … are the durable protocol (… config values …)": the CLI's and
the daemon's parse sites stored the letters into a config value; true at
every writer after this ruling, `"m"` the section's own sentence — "alone
remains the no-phase single run" — which D1's exception preserves; its
bundle rule stands untouched), **plans/0137** (D1 — "init keeps it: the
birth choice": the flag keeps its whole acceptance, a preset or a list; only
the birth stamp's spelling moves; D2's "no tombstone on the key, no
migration" stands — the loader reads both). Re-read, each standing as
written: **plans/0136** (D3 — the resolved comparison, why one value in two
spellings never reads as drift), **plans/0053** (D31–D32 — the guard judges
resolved units; its refusal quotes the value it is handed, the stored one).

Declined:

1. **Retiring the `phases` key** (0137's "internal" direction) — deferred by
   the maintainer.
2. **Normalizing on load** — a loader returning a spelling the file does not
   hold would make the "both values named" note name a value that is not
   there; the loader stays the strict reader it is (0004).
3. **A migration or a `fix` rule rewriting stored presets** — a retirement's
   lockstep wearing a fix's clothes (P13); every existing project stays as
   it is (P10, 0137 D2).
4. **Expanding `"m"` to `implement`** — D1's exception; the literal has the
   readers the record counts.
5. **Quoting the person's typed spelling in the guard's refusal** — the core
   reads the merged value; threading a flag's raw text to one message is
   machinery with one consumer (P21). The refusal names the value it judged.
6. **A core helper owning the normalization for both shells** — the two
   shells carried one expression before and carry one expression now; the
   comment at each site names the one rule. The consolidation candidate if a
   third writer appears.

## Category scope

The family: **the stored spelling of the `phases` key** — every writer that
persists a value, every reader that names it. Home-set measured at ruling
time; every disposition is *at enactment*.

| home | carries | this ruling |
|---|---|---|
| `../auto/src/index.ts` | `parseConfigFlags` — the `--phases` value init stores | **changed** (D1: a preset expanded to its type ids, `"m"` as written) |
| `../auto-server/src/ops.ts` | `parseConfigKeys` — the init request's `config.phases` | **changed** (D2: the same, the same exception) |
| `../auto/README.md` | the `phases` config row, the `--phases` option row, the "Phased flow" preset bullet | **changed** (D3) |
| `../auto-server/README.md` | the creation example's paragraph | **changed** (D3) |
| `../auto/test/e2e.test.ts`, `../auto-server/test/ops.test.ts`, `../auto-server/test/project-creation.test.ts` | the stored-spelling pins | **changed** (the enactment's test home) |
| this document, `plans/INDEX.md` (this row), `AGENTS.md` (the navigation line) | the ruling's record | **changed** — this change |
| `src/config.ts` (`validateProjectConfig`), `test/config.test.ts` | the loader: both spellings accepted, the value returned as stored | **held**: no retirement, no tombstone (P13) |
| `src/config-op.ts` (the bundle stamp, the prefix guard), `src/phases.ts` (`plannedPhaseUnits`), `src/roadmap.ts` (`phasesDiverge`), `src/phases/registry.ts` | the stamp already the comma form; the guard and the comparators over resolved values | **held**: byte-identical |
| `../auto-server/src/project-creation.ts` | the staged creation's ledger record — the request's config as its canonical JSON | **held**: the record is the request's identity; Residuals |
| `../auto/MANUAL.md` | the init section: the flag's accepted forms, what init writes | **held**: claims no stored spelling |
| `docs/structure.md`, `docs/glossary.md` | the registry row, the preset-letter row | **held**: neither claims the stored spelling |
| `docs/releases.md` | the release record | **changed at the release event** |

## The enactment (one change, 2026-12-04, on the maintainer's word)

| the change | the test home |
|---|---|
| S1 — **enacted 2026-12-04**: every **changed** row above, the two shells in one change | **CLI** — `test/e2e.test.ts`: "init --phases valid values freeze into the config" re-pinned (`admtvk` → `analysis,design,implement,test,acceptance,knowledge`, `amt` → `analysis,implement,test`, a bare init → `m`, an explicit `--phases m` → `m` — the exception's pin); the prefix-guard test's stored forms and its refusal's quoted value; the `am` pins of two tests (three assertions) → `analysis,implement`; the `fix` info-note test's config side → `config "implement,test"`, its agreement half now a line's `mt` against the stored comma form. **server** — `test/ops.test.ts`: the init test's and the mode-birth test's stored values, and one named test (`admtvk`, then `amt`, then a list, then `m`); `test/project-creation.test.ts`: a creation whose request names a preset stores the comma form, `m` as written, the retry the same request. **core** — `test/config.test.ts` unchanged: a stored preset and a stored list both load |

## Residuals (docketed, not this change)

- **The staged creation's ledger record.** `project-creation/<digest>-<name>.json`
  holds the request's config as its canonical JSON — the record is the
  retry's identity, compared on every retry (`../auto-server/src/project-creation.ts:145`,
  `:174`, `:215`). Measured after the enactment: a request naming `adm`
  creates a project whose `config.json` carries `analysis,design,implement`
  while the record carries `{"phases":"adm"}` — the request's own words in
  the daemon's private ledger, not a project config file. Normalizing it is
  plans/0325's class of edge (an in-flight record booked before the change
  would answer its own retry the unteachable 409) and wants its own ruling.
- **A stored preset in an existing project, or a hand-edited file** — left
  as written (P10). One value to every reader; bringing the estate's files
  to one spelling is a retirement-class ruling, the deferred decision's.
- **The roadmap line's own spelling** is the person's — a line may carry a
  preset, and must take the comma form to name a custom type (the field
  note). Not this ruling's; the deferred decision may want it.
- **The expression at two shells** — Declined 6.

## Measurement

Before the change, on `auto-core-work` at `0b6f9f8a7`: the core suite 1,882
tests across 111 files, the CLI 141 (one standing skip) across 3, the daemon
131 across 19; `tsgo --noEmit` clean in the three packages. With D1 and D2
in place and before any re-pin, the CLI suite answered 136 pass / 5 fail —
the five pins this ruling moves, each naming the stored spelling and none
other: the freeze test, the prefix-guard test (its refusal's quoted value),
the implicit-`m` test, the amend test, and the `fix` info-note test (its
config side). After the re-pins and the creation pin: the CLI suite 141 pass
/ 1 skip / 0 fail (2086 `expect()` calls, 2084 before — the exception's
pin); the daemon suite 133 pass / 0 fail across 19 files (1902 `expect()`
calls, 1883 before — the named test and the creation pin); the core suite
1,882 across 111 untouched and passing; typecheck clean in the three.

## To land in INDEX.md with this change (exact row, 6 columns)

    | 0348-init-persists-the-comma-form | The maintainer's statement of 2026-12-04 — no letter-preset text such as asmdtvk is to be saved to any config file anymore — measured on auto-core-work at 0b6f9f8a7: three sites persist a phases value, and the two shells' parse sites stored the letters verbatim (the CLI's parseConfigFlags — init --phases admtvk wrote "phases": "admtvk" — and the daemon's parseConfigKeys over the init request's config.phases, the init operation's and the staged creation's), while the bundle stamp already wrote the comma form (plans/0079 §5: the letters are human shorthand, the type ids the durable protocol); the loader accepts both spellings and returns the value as stored, status/fix and the re-init prefix guard compare resolved values, and the raw literal "m" is read as the no-phase single-run mode's marker at 25 lines across 14 core files; the field note an estate lane's roadmap line carrying a preset that could not name its bundle's custom types beside a comma-form config — two spellings of one value. The ruling, enacted the same day on the maintainer's word: D1 the CLI's parse site stores every value as the comma string of its type ids, "m" the one exception (not a phase list but the mode's marker — the list implement is a phased flow — stored as written), the validation path unchanged and the guard's refusal and the supersession note naming the value they read; D2 the daemon's request grammar takes the same expression and the same exception, one edit covering the init operation and the staged creation; D3 the teachings follow (the CLI README's config row, option row and Phased flow bullet, the daemon README's creation example). Not a retirement: no vocabulary moves, no tombstone, a stored preset still loads and fix never rewrites it (P10); the larger retirement of the phases key deferred by the maintainer. Declined: normalizing on load, a migration or fix rule, expanding m, quoting the typed spelling in the guard's refusal, a core helper for both shells. Residuals docketed: the staged creation's ledger record carrying the request's own spelling, a line's own spelling, the expression at two shells | active-authority | P5, P6, P10, P13, P14, P19, P21 | ../auto/src/index.ts (parseConfigFlags), ../auto-server/src/ops.ts (parseConfigKeys), ../auto/test/e2e.test.ts, ../auto-server/test/ops.test.ts, ../auto-server/test/project-creation.test.ts, ../auto/README.md, ../auto-server/README.md, AGENTS.md, plans/INDEX.md | (open — ships with the next release) |

## The AGENTS.md navigation line, under "Project surfaces and the person's commands"

    - The stored phases spelling (a letter preset given to init is expanded to the comma form of type ids when persisted, `m` the mode marker excepted; the loader accepts both) → `../auto/src/index.ts` (`parseConfigFlags`) + `../auto-server/src/ops.ts` (`parseConfigKeys`) + `plans/0348-init-persists-the-comma-form.md`

<!-- auto: eof -->
