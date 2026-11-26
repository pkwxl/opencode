# 0322 — The composition census: every live prompt surface over every built-in combination, and the two readings it settled

Status: **enacted, 2026-11-26.** Stage A1 of the program plans/0319 rules:
the composition census. A test renders every live prompt surface — `whole`,
`wrapup`, `fix`, `phase-handover`, `formulate-synthesize`, `park-release`,
`digest-index`, `close-audit`, the formulation floor, the AGENTS.md block —
over every built-in combination: the default pack and each shipped bundle's
pack, each under the modes a project may select, for every phase type the
materialized project carries. Per render it records which layer sections
bound and under which context keys, flags a variable the context does not
supply and a tag left in an output, and pins the inventory as a committed
file. Its first consumer is the census itself; Stage B computes identity
from it.

It also settles the two readings 0319's source census could not, and both
answers moved something. **The measured delta does not reach a floor todo**
— not by ruling but by a regression 0282 introduced, measured here with its
mechanism and its fix surface. **No grant render sees a prompt overlay**,
because a worker's library is the built-ins alone — while the daemon's
in-process renders do once its config operation has loaded a library, and
then for every project that daemon serves.

Derives: **P19** (every figure below is a render this tree made or a
derivation over a real repository; the two readings are settled by
execution, the pins proven to fail on a real change), **P7** (the census
reads what the engine read — section ids, context keys and value kinds,
never a prompt's words; identification is content equality, not judgment),
**P5** (the engine's own walk reports its reads: no second parser of
templates, no label a caller volunteers for its text; one inventory is the
composition's record), **P6** (the inventory is re-derived from the tree on
every run and persists only as the pin — it carries no date, no path and no
digest of wording), **P10** (the observer is inert unless a test installs
one: the walk is unchanged and the goldens byte-identical; no production
caller installs one), **P12** (a composition the pack's asserts refuse is
recorded as refused, never skipped; an unidentified text or a leftover tag
is a named failure), **P8** (the census records and flags; it blocks only
on its own pin), **P15** (no template, pack, mode or call-site byte moved —
the census measures the materialized surfaces as they stand), **P16** (the
fixtures are synthetic; no real project's path or phrase enters a test),
**P18** (the record: this document, the inventory file, the INDEX row and
its pointers), **P21** (the observer's first consumer is this census; no
identity organ is built ahead of Stage B, no slot table ahead of Stage D).
Amends none formally. Tier: mechanism — one inert seam in the template
engine, one export, the census with its pin; no prompt byte, gate or
protocol moves.

premises this ruling changes: none — the census changes no surface. Re-read
in this change, each measured against the tree: **plans/0244 D1 and D7**
(their letter does not hold under pull since 0282 — reading 1 below;
docketed for a ruling, not amended here), **plans/0080 §2–§3** (the render
gate: measured refusing a mixed composition through a prompt the
derivation discards), **plans/0033 D4–D6** (override precedence per
surface: an overlay's reach under pull measured — reading 2), **0282** (the
floor's construction: `readFormulationBaseInput` returns the digest's render
as the todo to land), **0281** (the synthesize assembly renders a floor it
discards).

## Category scope

The family: **the prompt specification system** — 0319's family, P15's
layered construction — at its measuring step. The home-set, measured at
ruling time:

| home | disposition |
|---|---|
| `src/template.ts` | **changed**: the render observer (`observeRenders`, `RenderEvent`) — the engine reports what one call read; `renderNodes` takes an optional trace and nothing else moves |
| `src/close-audit.ts` | **changed**: `renderCloseAuditBody` exported, so the census renders the close-audit body through its one home |
| `test/helpers/census.ts` | **new**: the measuring primitives the two suites share — the observer bracket, the signature, the combination index, the fixed inputs; code, never state (each test file is its own worker) |
| `test/composition-census.test.ts` | **new**: the matrix and its inventory |
| `test/golden/composition-census.inventory.json` | **new**: the pinned inventory — structure, one record per line |
| `test/composition-census-paths.test.ts` | **new**: the path witnesses, the discarded renders, the two readings |
| `test/lanes.ts` | **changed**: two rows — the matrix in the unit lane, the paths in the repo lane |
| `templates/**`, `src/prompt.ts`, `src/prompt-plan.ts`, `src/executor-steps.ts`, `src/agents-block.ts`, `src/task-handoff.ts`, `src/knowledge.ts`, `src/config-op.ts`, `src/driver-helper.ts` | **untouched** — measured, not changed |
| this document, `plans/INDEX.md` (this row and the pointers on rows 0319 and 0244), `plans/0319-…` (the A1 bullet and its residual amended), `AGENTS.md`, `docs/structure.md` | **changed** |

## D1 — The observer: the engine reports what it read

The assembly points see the context they pass; only the engine's walk knows
which names a template, a pack section or a mode text actually read under
it. `observeRenders` (`src/template.ts:365`) installs an observer and every
engine call reports one `RenderEvent`: its kind (a registry template or a
free text), its name, the source text, the shared partials reached in visit
order, the context it was handed, and every name read in first-read order
with `supplied` — the context carries the key, its value still possibly
undefined (a slot the caller declared empty, told apart from a key nobody
supplied).

With no observer installed the walk is what it was: `renderTraced` calls
`renderNodes` with no trace, the per-node test is one truthiness check, and
the golden suite is the proof of the byte-identical floor. No production
caller installs one.

## D2 — The matrix: every surface over every combination, pinned

`test/composition-census.test.ts`.

**The combinations.** The default pack, and each shipped bundle read from
`templates/bundles/` — materialized the way `init --intent` materializes
it, its stamp on the config. Four packs: 133 addressable layer sections
between them (37, 34, 31, 31). The modes a project may select are the files
on disk — the five built-ins plus the bundle's own — so 23 pack-and-mode
combinations. The phase types are the files on disk too: the six built-ins
plus the bundle's own, 29 pack-and-type pairs; the inventory records which
of them are the manifest's stamped sequence, because a roadmap line may
reshape a round to any type the project carries.

**Identification by content.** A layer section is the text the engine was
handed, matched against the combination's own index — `intent:pack/<section>`
and its `### <key>` subsections, `phase:pack/phase-duties/<key>`, a custom
type's `phase:type/<type>/plan-duties`, `mode:<name>/init|exec` — or, for
the frame, the template's registry name and the partials it reached
(`frame:template/`, `frame:partial/`, `frame:inline/`). A text the index
cannot name is a named failure, never a guess.

**Three ways a section reaches a prompt.** Through the engine (rendered
under a context); as data, spliced verbatim — found by its text in the
output, the way a charter reaches a synthesize prompt through
`{{charters}}` and a todo's Acceptance; and, for a pack's `### asserts`, as
the gate's input, which reaches no output by design. A section that reaches
no prompt any of these ways is **unbound**, and the inventory lists them
per pack.

**The record.** One engine call is recorded as the section that bound, the
partials it reached, its context and what it read there. A context is its
sorted `key=kind` pairs — a non-empty string, an empty value, true, false —
content-addressed, so the inventory names each context shape once and the
rows reference it.

**The rows.** One row per distinct composition. The modes whose renders
differ by nothing but which mode text bound share a row (the key erases the
mode's name), and the data-fed surfaces — the park's release note, the
capped digest's index, the close-audit body — are rendered under every
combination and share one row only where every signature is equal. A
composition the pack's own asserts refuse is its own row, `refused`, with
the calls that preceded the refusal.

**The canonical inputs.** A fixed task (one done before it, one pending
after it) for every execution surface; for the floor,
`readFormulationBaseInput`'s input with every optional round input present —
so the row shows the most a floor can bind — rendered with `delta:
undefined` exactly where the floor render drops it (`src/executor-steps.ts:
663`), and the row measuring whether the delta block stands in the output.
The inventory declares the canonical key set; a witness holds the
production derivation to it.

**The AGENTS.md block** makes no engine call — asserted — so its row is the
sections whose text it carries, each found by content: the constitution and
guidance constants, and the one pack section it can carry, the phase
state's `## planning-input` scaffold.

**The pins.** The inventory file itself; `leftoverTags` and
`unidentifiedTexts` at zero as failures of their own; every witnessed
composition rendered. Regenerate with `UPDATE_GOLDEN=1` — the same switch as
the goldens, and a diff there is reviewed as the composition change it is:
wording alone cannot move it.

## D3 — The witnesses: each mirror is the production render

`test/composition-census-paths.test.ts`. A matrix is honest only while the
executor's call sites hold, so each mirrored call shape is held to the real
derivation over a real project: the same bytes, the same engine calls, and
the matrix's row — through the `witnesses` ids the inventory pins, since
each test file runs in its own worker. Eight witnesses: the execute, the
formulate and the audit grant (`whole`); verify and fix (the follow-up
grants); distill; synthesize; the resumed park's note through its one home;
and the floor under the default pack and under cleanroom, where every key
the derivation feeds must be one the canonical input names.

The derivation's own calls close its trace. What precedes them is a render
the derivation makes and throws away, and the witnesses hold that to its
matrix row too:

- the follow-up route's execute step — `deriveExecutorPreview` renders the
  unit's `whole` prompt (`src/executor-steps.ts:294`) and `readExecutorFollowUp`
  replaces it with the wrap-up or the fix prompt (`:860`, `:849`);
- the synthesize assembly's floor — `readSynthesisAssembly` reads its base
  input through `readFormulationBaseInput` (`:577`), which renders the floor
  todo and keeps only the input.

**A render nobody reads is still a render the gate judges.** Under a mixed
composition — a bundle's pack under a built-in mode — the verify and fix
grants are refused by the execute prompt they render and discard, though
their own prompts pass: measured on the real path (`rejects.toThrow(
PromptGuaranteeError)` for both, the wrap-up render beside it clean).

## The two readings

### Reading 1 — the measured delta does not reach a floor todo

0319 asked whether the delta reaches a floor todo, where the floor is
rendered without it (`src/executor-steps.ts:663`) and 0244 D1 says every
planning input. Measured on a real project with a measurable round delta:

- `readFormulationBaseInput` measures it — `input.delta` carries the block —
  and the floor todo does not: neither the block nor the duty clause keyed
  to it. The same input rendered with the delta kept carries both, so the
  drop is the render's, not the measurement's.
- The transfer operation lands that floor (`constructPhaseFloor`): the
  person's review object carries no delta.
- Under a charter pack the **synthesize settlement alone** composes a
  formulation todo over the delta-bearing input (`composeSynthesizedTodo`).
  Under the default pack no charter resolves, the synthesize grant never
  derives, and the delta reaches **no formulation todo at all**.

**The mechanism, and that it is a regression.** The duty render's `delta`
fact derives from the input at render time (`src/prompt-plan.ts:291`), so
the delta-less floor render binds none of 0244 D7's `{{#if delta}}` clauses:
the census flags `!delta` on the testing and acceptance duties of all three
bundles, in every floor and every synthesize prompt. At 0282 the push
compose drew the distinction explicitly — `floorTodo` was rendered over the
full input and landed with the block ("the landed document below carries
it"), and only the `Floor-Digest` was computed over a delta-less render,
because the todo's own construction commit moves the tree. The same commit's
`readFormulationBaseInput` collapsed the two renders into one and returned
the digest's render as the `todo` to land; 0314 then retired the push path
that still carried the block. So since 0282, and alone since 0314, the
landed floor is the digest's render. **Docketed:** a ruled-defect candidate
— two renders at `readFormulationBaseInput`, the landed document over the
full input and the digest over the delta-less one, as the push compose had
it.

### Reading 2 — no grant render sees an overlay; the daemon's in-process renders do

0319 asked whether any executor render sees a prompt overlay, the loader's
only callers being init/amend (`src/config-op.ts:249`) and the person-proxy
brief (`src/driver-helper.ts:214`). Measured with a project carrying two
overlays — the `whole` template and the `task-depends` partial, each the
built-in text plus a sentinel line:

- **The grant path never does.** A worker process's library is the
  built-ins: `readExecutorPreview` renders no sentinel, and neither does a
  floor derived in that state. Structurally, pinned: the loader has exactly
  two callers, both in modules no module under `src/` imports, and the
  coordinator's runtime import closure (51 modules) contains neither.
- **The daemon's in-process renders do, once its config operation has run.**
  `runConfigSequence` loads the project's library into the daemon's own
  process (`../auto-server/src/ops.ts:564`) and nothing unloads it. After
  that, a floor constructed in that process — the transfer operation's
  (`ops.ts:979`) — carries the overlay's partial, a grant rendered in the
  same process carries the template overlay, and **so does every other
  project that daemon serves**: a project with no overlay at all gets the
  other project's partial in its floor.

This is the hazard 0319 named for Stage D — the prompt library as a render
parameter — measured: it is not only that an override cannot reach a grant;
a loaded library reaches projects it does not belong to.

## What the inventory measured

952 renders, 204 rows, 26 context shapes, at the switch defaults and under
the default shell profile:

| | renders | rows | refused |
|---|---|---|---|
| `whole` — the execute, formulate and audit grants | 145 | 45 | 100 |
| `wrapup` — verify | 145 | 25 | 0 |
| `fix` | 145 | 25 | 0 |
| `phase-handover` — distill | 168 | 29 | 0 |
| `formulate-synthesize` | 120 | 20 | 0 |
| the formulation floor | 145 | 25 | 0 |
| `park-release`, `digest-index`, `close-audit` | 20 | 7 | 0 |
| the AGENTS.md block | 64 | 28 | — |

**Mixed compositions are refused, and wider than the prompts that carry the
mode.** Every `whole` render under a bundle pack with a mode other than the
bundle's own fails that pack's asserts — 100 renders, 20 (pack, type) rows
across the three bundles (cleanroom: "Clean-room boundary" and "the target
platform's paradigm"; faithful: "Faithful parity rule"; faithful-lean: "Lean
boundary"). No wrap-up, fix, handover, floor or synthesize render is ever
refused. Through the discarded execute step (D3) the verify and fix grants
fail with them. This is the surface 0319's A2 names — `blocked` `config` to
the person instead of HTTP 500 — measured: it is not only the grants whose
prompt carries the mode.

**85 unsupplied reads, over 15 rows — nine distinct flags.**

| where | the read | renders |
|---|---|---|
| the floor and the synthesize prompt, all three bundles: the testing duty, and the acceptance duty (cleanroom's through the core `plan-duties-v` partial) | `{{#if delta}}` never supplied — 0244 D7's delta-keyed copy is dead in every floor and every constructor prompt | 72 |
| the floor, default pack, testing duty | `{{#if testByDriver}}` — the channel the executor refuses | 5 |
| `park-release` with no merged file, `close-audit` with no delta | `files`, `delta` — keys the caller omits when empty, by design | 8 |

**23 sections no live surface binds**, by the reason the source gives:
retired with the push session layer and readerless anywhere in `src/` —
`quality/decompose` (with `artifact-spec/context-digest`, its only reader
`renderDecompose`, which has no production caller in any package),
`quality/knowledge`, `quality/prior-knowledge`,
`governance/test-handover-finish` and `-leftover`; the ask tier's
`governance/decisions-ask` (a switch default, not a census dimension);
unfed on the pull path, 0319's A2 items — `doc-parallelism` in all four
packs, `parallelism/low|medium|high`; read only under a flag no caller
passes — `artifact-spec/report-solo` (the wrap-up's `solo`), the
handover's `acceptance/phase-acceptance-draft`; a phase that never
formulates — `phase-duties/k`; and cleanroom's own three: `phase-duties/
spec-read` and `phase-duties/audit` (a custom type's own plan duties win,
and the pack's subsections are the decompose-side duties), and
`quality/test-lanes` (its rows are comments in the shipped pack).

**The contexts, as the rows hold them.**

- The mode's `init` text is rendered into every execution context and read
  by nothing — `whole`, `wrapup` and `fix` read `modeExec` alone.
- The mode texts, the packs' `precedence` and the round-brief rules render
  under the empty context; the floor's duty paragraph and the synthesize
  prompt's under `{ phaseName }` alone, on every row — never the delta.
- The fix grant is handed the pack's decisions text and reads it nowhere:
  `fix.md` includes no `question-rule` and carries its own restatement. The
  mode rides its context unread, the defect 0319's A2 rules.
- The three bundles carry no `## artifact spec` and no `### wrapup-audit`:
  their wrap-up renders with `reportForm` and `auditScope` empty, the
  report's form the template's bare wording. They carry no decisions text
  either, so `question-rule`'s literal fallback renders where the default
  pack's text would.
- Supplied empty on the pull path, on every row: the wrap-up's `ledger` and
  `resolveList`; the handover's `acceptance` and `acceptanceRules` — no
  acceptance draft ever renders; `whole`'s `laneTable`, with `docLane` false
  and the parallel keys not even supplied.
- Two exits measured ungated by their contexts: `digest-index` and
  `close-audit` render without the exit's completion keys (`ask` and its
  kin); the six gated surfaces all carry them.

## The pins bite

Two mutations, each reverted after the run: an unsupplied variable appended
to `templates/prompts/whole.md` failed the inventory pin with the changed
`whole` rows in its diff; `docLane: true` fed at the execute call site
(`src/executor-steps.ts:294`) failed three witnesses — execute, the
follow-ups whose discarded render changed, the resumed park.

The suites: core typecheck clean; **1720 pass / 0 fail across 106 files**
(1705 before — fifteen tests added in two files).

## Residuals (docketed, not this change)

- **The landed floor's delta** (reading 1): a ruled-defect candidate with
  its fix surface named. Until ruled, 0244 D1 and D7 do not hold under pull.
- **The daemon's process-wide library** (reading 2): the cross-project
  reach is 0319 Stage D's — the library as a render parameter.
- **The discarded renders** (D3): one `whole` render per follow-up
  derivation and one floor render per synthesize derivation, each through
  the gate. Cost, recorded; A2's `blocked` `config` answer is what makes
  the refusals safe.
- **The manual floor shape has no production caller.** `renderFormulationTodo`
  has two callers and both pass a phase entry; the `formulation-todo-manual`
  golden pins a shape nothing renders.
- **The ask tier is not a matrix dimension** — the census runs at the
  switch defaults, so `decisions-ask` reads as unbound and question-rule's
  ask branch is uncensused.
- **A context's identity is its key kinds, never its values** — `s` says a
  string bound, not which. Stage B's layer identities are what name
  content; this inventory cannot drift with wording, and cannot show it
  either.
- **`digest-index` has no path witness** — frame-only by signature, it
  takes no layer input to mirror.
- **The block rows are the default profile's.** Its state texts render
  their channel through the shell seam; the service shells' renders are the
  served-channel ratchet's.
- **The inventory is 128 KB** and grows with the combinations. A fourth
  bundle or a seventh mode is a visible diff, as it should be.
- **0321's interplay**: that draft would make the mode a round's. The census
  keys its rows by pack and mode as the tree stands; if 0321 lands, its
  matrix dimension changes and the inventory regenerates under review.

---

## To land in INDEX.md with this change (exact row, 6 columns)

    | 0322-composition-census | Stage A1 of plans/0319's program enacted: the composition census. A test renders every live prompt surface (whole, wrapup, fix, phase-handover, formulate-synthesize, park-release, digest-index, close-audit, the formulation floor, the AGENTS.md block) over every built-in combination — the default pack and the three shipped bundles' (133 layer sections), 23 pack-and-mode combinations, 29 pack-and-type pairs — and pins the inventory as a committed file: 952 renders, 204 rows, 26 context shapes, one record per line, structure never wording. How it sees: the template engine's own walk reports what one call read (observeRenders, inert unless a test installs one — the goldens byte-identical); a layer section is identified by its content, never a caller's label; a section reaches a prompt through the engine, as data (the charter through {{charters}} and a todo's Acceptance) or as the gate's input, and one that reaches none is unbound. Measured: 100 renders refused — every whole render under a bundle pack with a mode other than its own fails the pack's asserts, and through the execute prompt the follow-up derivations render and discard the verify and fix grants fail with them though their own prompts pass; 85 unsupplied reads over 15 rows, the largest 0244 D7's delta-keyed duty copy dead in every floor and synthesize prompt; 23 unbound sections with their reasons; the mode's init text rendered into every execution context and read by nothing, the fix grant handed the decisions text and reading it nowhere, the bundles' wrap-up without an artifact spec. Eight path witnesses hold each mirrored call shape to the production derivation over a real project through witness ids the inventory pins. The two readings settled: the measured delta does not reach a floor todo — a regression 0282 introduced (the push compose landed the delta-bearing todo and digested a delta-less render; readFormulationBaseInput returned the digest's render to land, and 0314 retired the push path), the synthesize settlement alone composing it under a charter pack, nothing composing it under the default pack; and no grant render sees a prompt overlay (a worker's library is the built-ins — two callers pinned, neither on the coordinator's path) while the daemon's in-process renders do once its config operation has loaded a library, for every project it serves. Pins proven to bite; core 1720 pass / 0 fail across 106 files | active-authority | P5, P6, P7, P8, P10, P12, P15, P16, P18, P19, P21 | src/template.ts (the render observer) + src/close-audit.ts (`renderCloseAuditBody` exported) + test/helpers/census.ts + test/composition-census.test.ts + test/golden/composition-census.inventory.json + test/composition-census-paths.test.ts + test/lanes.ts + plans/0322-composition-census.md (this ruling) + plans/0319-prompt-spec-system-direction.md (the A1 bullet and its residual amended) + plans/INDEX.md (this row and the pointers on rows 0319 and 0244) + AGENTS.md (the navigation and operational lines) + docs/structure.md | (open — ships with the next release) |

<!-- auto: eof -->
