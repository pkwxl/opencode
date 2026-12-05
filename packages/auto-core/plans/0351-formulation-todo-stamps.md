# 0351 — The formulation todo's per-layer stamps

Stage C1 of [0319](0319-prompt-spec-system-direction.md#stage-c--the-record):
the formulation todo — the frozen planning composition — carries per-layer
identities in its field block beside `Floor-Digest`, which stays the
idempotence key.

Derives P5 (one home resolves a composition's layers and one vocabulary
names its stamps — `src/policy-identity.ts`; no call site resolves a layer
for itself, and the composition identity is not a second value stored beside
the identities it derives from), P6 (the stamps are derived at every
construction from the resolved texts on disk and written only as the
document is — a recorded stamp is never rewritten), P7 (the driver writes
and judges a field grammar alone, names and hex, never content), P10 (no
prompt's bytes move: the field block is stripped from every grant's body,
measured; the census inventory and the goldens unmoved), P12 (a layer whose
text cannot be resolved is absent from the record, never a digest of
nothing — a bound document that cannot be read back leaves its whole layer
absent, the degradation rendering its fallback; a built-in whose "resolved
text" measured to be its file's reference is fixed at the reader, its wake
measured and named), P13 (five additive field
names in one lockstep with their pins — the renderer, the marker guards, the
near-miss vocabulary; a todo written before this ruling parses unchanged),
P15 (no copy changes: the stamps are grammar the driver writes over content
it resolved), P18 (the record is five plain field lines in a committed
document — greppable, and comparable with `sha256sum` for a file-backed
layer), P19 (each paragraph below is measured — the engine calls of a floor
render, the prompt's identity with and without the stamps, the derivation's
cost, the built-in reader's returned value, the two read primitives' byte
order mark, the throwing read-back's escape, the wake's every claim through
the CLI from source), P20 (the derivation runs at every wire act while a
formulation unit stands, so the tree may change under it — a document
unreadable at the read-back is a transient the act waits out and answers,
four stamps landing; never a thrown failure), P21 (the record carries what
this slice's consumer reads; the wire field, the trailer and the drift rows
are the later slices', the composition identity a function waiting for
theirs, and a reader of the library's template text that only a test read
removed — machinery waits for its consumer). Tier touched is operating.

Premises this ruling changes: **plans/0335's `resolvedModeText`** — its
letter "the built-in's own text" rested on the file import's value being
the text; measured here, the value is a reference to the file, and since
this change the arm returns the file's read. **plans/0319's identity
paragraph**, the clause "the binary digests its own embedded text at
runtime — the files are embedded whole": the digest is of the embedded text
read through the import's reference — the letter stands, its premise
corrected here because that document is not this slice's to edit.
**plans/0322's observer letter**, "no production caller installs one":
`collectRenders` composes with the observer on the identity derivations'
path, the census's inventory measured unmoved. Re-read, each standing as
written: **0095 D1** (the todo the session's single input — the stamps sit
in the field block `taskBody` strips, the body's bytes measured identical),
**0097 D6 and 0205 D3** (the floor digest the idempotence key — the stamps
are no input to it, the preview document renders none), **0205 D2**
(`Prefix:`), **0281** (`floorFields` carried through the landing unchanged
— the policy record rides beside them as a field of the settlement's own),
**0334** (the primitives and their ordering rule — consumed here as
declared).

## The ruling

**The grammar: one field per layer.** `Policy-Frame:`, `Policy-Intent:`,
`Policy-Mode:`, `Policy-Phase:`, `Policy-Round:` — after `Floor-Digest:`,
in that order, each carrying the full sha256 of its layer's resolved text,
and each absent when its layer resolved nothing. One line per layer rather
than one composite field: the unit grammar's own `Key: value` line parses
it with no second grammar inside the field to pin, and a person greps a
layer by name (`grep -rl 'Policy-Mode: <hex>' docs/` names every todo
planned under one mode text). The width is the identity primitives' own —
`layerIdentity` unmodified — for three reasons: the later carriers (the
trailer, the wire) need no truncation rule kept in sync with the document's;
a file-backed layer compares with `sha256sum <file>` directly; and the mode
stamp equals the sidecar's `selection.modeIdentity` for the same mode text
(0335), so a todo and its sidecar compare without the tool. `Floor-Digest:`
keeps its sixteen hex — it is a different organ, the keep's key (0097 D6's
shape, pinned). `Policy-` is the direction's own word for the record across
its carriers (`policy` on the wire, the `Auto-Policy` trailer). Additive
(P13): a todo written before this ruling parses unchanged under
`parseUnitDoc`, loads, and is never rewritten to gain its stamps. The
stamps are driver-written markers of the formulation unit alone, exactly as
`Prefix:` and `Floor-Digest:` are: `newTaskProblems` refuses each on a
planned task — a session reading its own todo sees them beside the digest
it is already refused — and the five names join the near-miss scan's
vocabulary (`TASK_FIELD_SCAN`, 0228 D2's home). The unit layer is never a
stamp of its own document: the formulation todo IS the unit, and a document
cannot carry its own digest; its unit identity is the committed file
itself, git-addressable (P18). `Policy-Unit:` is therefore no field anyone
writes and joins no vocabulary (P21) — a later slice that gives the unit
layer a document field adds it by the same lockstep.

**One home.** `src/policy-identity.ts` is the one production home of a
composition's per-layer resolution — which resolved text each layer
contributed — and of the record of their identities. `LAYER_ORDER` is the
order every composition identity is derived in and the todo's stamps render
in: frame, intent, mode, phase, round, unit — the direction's layer table
(the frame beneath, the specification layers, the product last), supplied
here and never an accident of object iteration (0334's rule), its
annotation a compile-time witness that it names every layer of the
vocabulary. `PolicyRecord` is the per-layer identities keyed by
`IdentityLayer`, a layer absent exactly when its text could not be resolved;
`policyRecord` builds it from the texts a composition bound, and answers
undefined when nothing resolved (never a digest of nothing, P12).
`compositionOf` is 0334's `compositionIdentity` over the ordered
(layer, identity) pairs the record holds — derived on demand, never stored
beside the identities it derives from (P6), and undefined for a record
holding no layer. The todo's field grammar lives in the same module
(`policyFieldName`, `policyFieldLines`), so the document and every later
carrier render one vocabulary. The later Stage C slices extend this module
rather than re-deciding it: a grant's composition hands the same home its
engine events, its pack/mode/entry and its unit text.

**What each layer's text is** (0319's list, ruled for the record):

- *frame* — the prompt-library texts the composition read through the
  engine: every partial a render reached and every template it rendered,
  each under its name, in read order, as the library's EFFECTIVE text —
  built-in, registration or the loaded overlay, whatever the render read.
  For the floor that is the three partials of its format skeleton
  (`task-depends`, `task-decompose`, `doc-layout`), the `plan-duties-<key>`
  partial where no pack or type voices the duties, and the `digest-index`
  template where the prior-round digest takes its capped index form.
- *intent* — the resolved pack file, whole (`resolvedIntentText`, the pack
  counterpart of 0335's `resolvedModeText`: the overlay wins over the
  built-in).
- *mode* — the resolved mode file, whole (`resolvedModeText`).
- *phase* — a project type's file (`resolvedPhaseTypeText`), or a built-in's
  canonical entry text (`builtinTypeText`: JSON with every object's keys in
  code-unit order, so two declarations of one entry are one text on every
  locale). Structure and duty slots both, the direction's layer table for
  phase; a built-in carries no duty prose of its own — the pack voices it,
  under the intent stamp.
- *round* — the source documents the composition bound, one pair per
  document in binding order: the brief, the round brief, the approved
  analysis, the planning input, each earlier phase's handover in index
  order, the prior-round digest block. A file-backed document is read back
  by path through the same read as every file-backed layer — its bytes
  decoded as UTF-8, a byte order mark kept as content — so its identity is
  what `git show <commit>:<path> | sha256sum` answers for every valid UTF-8
  document (one with invalid bytes is identified by its replacement text:
  the primitives digest strings); the digest block is a derived text and is
  the composition's own. The ids are the names the synthesize brief gives
  the same sources (`BRIEF_FILE`, the paths, `PRIOR_ROUND_SOURCE`) — one
  vocabulary. The fixed prefix's rows are other units' and the measured
  delta is dropped by the floor: neither is a source document.
- *unit* — the unit's own document as a composition hands it; the
  formulation floor binds none.

A single text is the layer identity itself (0334's primitive — the value
the sidecar's selection stamp records for a mode); several texts compose
their identities under their source ids (`boundTextsIdentity`, the third
primitive beside the two of 0334, placed in the same digest home).

**A bound document that cannot be read back leaves the round layer
absent.** One rule for every layer: a name that resolves to nothing, a
project type's file that cannot be read, a bound round document that cannot
be read back — the layer carries no identity, the WHOLE of it, never a
shorter list (never an identity over less than the composition bound) and
never a throw; the other four stamps land. The read-back is not a corner
of the derivation: `readFormulationBaseInput` runs at every wire act while a
formulation unit stands (the snapshot's read — `readExecutorSnapshot` →
`snapshotStep` → `readSynthesisAssembly`), at the transfer operation's
floor construction and at the synthesize settlement, so the tree may change
under it — a document removed between the read that fed the render and the
read-back. The first form of this function threw there, and the plain Error
flew past `composed()` (which answers `PromptGuaranteeError`,
`TemplateError` and `PlanLoadError` alone — "any other throw still flies")
to the wire's 500 and to an unshaped transfer failure: a new failure path of
the class plans/0345 just ruled a defect, and a contradiction of this
ruling's own P12 clause. Absence is the designed degradation rendering its
fallback (P12): a person sees four stamps where five belong. A tree
changing under an operation is waited out (P20): the act answers, the next
act re-derives, and nothing is logged for it — the absent line is its own
surface. Measured both ways: with a throwing read-back restored to the
working tree, both new tests fail on the escaped Error; green with the
absent layer.

**The frame is read off the engine.** The engine alone knows which library
texts a render read under the context it was handed (0322's own reason for
the observer), so the frame's texts are derived from the render's events
rather than restated at the call site: `collectRenders` brackets a
synchronous composition and returns its output with every event it emitted,
composing with an observer already installed (the census's bracket over a
production derivation keeps its events) and restoring it whatever the
render throws; `frameTextsOf` names the events as library texts.
Synchronous only — the observer is module state, so a bracket spanning an
await would collect another operation's renders into this composition; the
one async site (the capped index form, inside `priorRoundBlock`) brackets
its render call alone. The frame follows the library, not the project's
overlay directory: in a daemon process that has loaded one project's
overlays every floor renders through them (0322's second reading, Stage
D5's docket) and now stamps the texts it actually read — the record
explains the document.

**The stamps ride the construction, never the digest.** `Floor-Digest:`
stays the idempotence key (0319's disposition row): the preview document
renders no stamp, so the digest never circles through its own record.
`constructFormulation`'s record gains `policy` as its third field and
`renderTaskTodo` writes the lines; they land only as the document does. A
todo the digest-keep preserves keeps the stamps it was written with — a
pre-0351 todo gains none, and one written under layers that moved without
moving the floor keeps its own (a mode's exec section, a pack section no
floor renders, a round document's comment): the record explains the past,
and keying the keep per layer is Stage E1's, docketed there.

**The synthesized todo carries the settlement's own stamps.** A synthesized
todo is a new document, rendered at the settlement under the layers the
settlement reads; its `Policy-*` fields are that derivation's — beside
`Floor-Digest` and `Prefix`, which stay the floor's records carried through
unchanged (0281's letter): the digest names the floor this todo stands on,
the stamps name the content that produced the document. Carrying the
floor's stamps onto it instead would describe, under a layer that moved
between the two renders, bytes the document does not contain. The
settlement's derivation is `readSynthesisAssembly`'s own read of
`readFormulationBaseInput` — one derivation, no second resolution.

**The measured defect, fixed: a built-in's resolved text was its file's
reference.** The stamps were first checked against `sha256sum` of the
built-in files and did not match. `resolvedModeText`'s built-in arm
returned the import value of `templates/modes/<name>.md` — and a
`with { type: "file" }` import is a REFERENCE to the file, never its text:
the absolute path under `bun run` / `bun test`, the embedded-files path
(`/$bunfs/root/<name>-<id>.md`) inside a compiled binary — the reference
`loadModes` and `loadIntents` read through (`readFileSync`). The probe,
verbatim, before the fix: `resolvedModeText(undefined, "migrate")` →
`"/workspace/…/templates/modes/migrate.md"`, identity `08ea8768…`, against
`sha256sum templates/modes/migrate.md` = `539ff6b0…`; the first landed
`Policy-Intent` was `bd7d7fbf…`, the digest of the default pack's path,
against `c33b8bff…`. So 0335's selection stamp for a built-in standing mode
was the digest of a path — machine-dependent in development, a build-local
name in the binary, unmoved by any edit of the text — and a mode stamp
built on the same reader would have been too. Both readers return the
file's read since this change (`resolvedIntentText` is written to the rule
from its first line), and `test/mode.test.ts` pins the arm red on the old
letter.

**The wake, measured.** Which binaries: the arm stood from 0335's landing
(`9cad26b6c`) to this change, and 0335 is open — it ships with the next
release — so no released binary carries it; the wake is confined to
binaries built from the unreleased tree. Which projects: every sidecar such
a binary wrote whose selection names a BUILT-IN mode. Measured through the
CLI from source (2026-12-05, temp projects): `init --intent <bundle>` makes
the bundle's own mode the standing mode — the three shipped bundles each
ship one — and that selection resolves to the landed overlay file, which
the pre-fix arm already read correctly; a project initialized without a
bundle (`init`, `init --intent default`, `init -m debug`) carries no sidecar
at all, so never a row. The built-in-named selections are
`init --intent <bundle> -m <built-in>` (accepted, init printing its "mixed
composition" notice — measured: the selection `migrate`) and, by the code's
path, a registered bundle that ships no mode with a built-in standing mode
(the selection names the config's standing mode at the materialization;
none such is in the repository to measure). Over such a sidecar (measured
on `init --intent cleanroom -m migrate`, the selection rewritten to the
path's digest `08ea8768…`) a fixed binary's `status` renders
`⚠ mode "migrate" changed since it was selected — the running binary's
content differs from the selection stamp; sync fast-forwards the unedited
files (person-edited files stay untouched)` on every run. The taught remedy
does not clear it: over a current bundle `sync` answers "nothing to sync"
and writes nothing — the shell applies no plan without an actionable entry
— so the pre-fix selection stands and the row with it. A sync that does
write rewrites the sidecar through
`provenanceStampOfEntries(bundleName, nextFiles)`, which renders no
selection: the record is dropped and the row disappears with it, not
restamped (measured: one `re-stamp` entry, the sidecar's `selection` gone).
The channel that clears it today is re-materialization —
`init --intent <bundle> [-m <built-in>]` again, idempotent:
`materializeIntentBundle` is the selection's one writer and re-digests it
over the content (measured: `08ea8768…` → `539ff6b0…`, no row). Making
`sync` the working remedy is the adjacent sync ruling's subject
(Residuals). All of it true of a stamp that never was the content (P12: a
false "unchanged" is the worse answer; P10's ruled-defect exemption).

**Declined.** A composite field (a second grammar inside the field, for no
gain); sixteen-hex stamps (a truncation rule for the later carriers to
keep in sync, and no `sha256sum` comparison); a stored composition identity
(P6); stamps as input to the floor digest (the keep's key circling through
its own record); a `Policy-Unit` field; the floor's stamps carried onto the
synthesized todo; reading the project's overlay directory for the frame
instead of the library the render read; an async bracket over a whole
derivation (the observer is module state); a reader of the stamps off a
todo (no consumer before C4 — P21); a reader of the library's template text
by name (`resolvedTemplateText` stood for a test alone — a template's
event carries its own text; removed, P21); a throw at the read-back (the
wire's 500 for a transient — absent instead, P12/P20); a log line for the
absent layer (the document is its surface; the next act re-derives); the mode layer digesting its bound
`init` section alone (the direction: the resolved mode file, whole — the
layer evolves as a unit); moving the census helper's inline per-layer
digest onto the new primitive (the census files untouched here).

**Residuals, with their triggers.** The renderer-owned assembly prose of
the floor (`renderFormulationTodo`'s code-built text, the constitution
preamble) is the binary's and carries no stamp — the build line names it;
trigger: Stage D's slot table, or C2's trailer carrying the build identity.
The digest-keep keyed on `Floor-Digest` alone, a layer moving without
moving the floor; trigger: Stage E1. A layer's text is its whole file, so
an edit outside what the composition bound moves the stamp (the
direction's per-layer evolution rule — "the person, by writing" — named
here, not a defect); trigger: a field round where C4's drift row sends the
person hunting for a change the document never contained. The frame follows
the library in a process that has loaded another project's overlays;
trigger: Stage D5. The census helper's per-layer digest is the same formula
inline as `boundTextsIdentity`; trigger: the next change touching
`test/helpers/census.ts`. The glossary's protocol-literals line lists the
stamps and never listed 0205's `Prefix:` / `Floor-Digest:` (a gap that
predates this slice); trigger: the next glossary pass. A round layer left
absent by an unreadable document is surfaced by the document alone — four
stamps where five belong, no line anywhere; trigger: C4's drift rows, which
can name a landed todo the tree would stamp differently. Adjacent and
unruled, measured because it was read on the way: `sync` is not the remedy
its drift row teaches — over a current bundle it writes nothing (a pre-fix
selection stands, the row with it), and a writing sync rewrites the sidecar
through `provenanceStampOfEntries(bundleName, nextFiles)`, which renders no
selection, dropping the record 0335 called one writer's. That ruling's
subject is both halves: the rewrite carrying the selection, re-digested,
and a stale selection restamped by a sync that changes nothing else.
Trigger, raised: the first project to carry a pre-fix sidecar under a fixed
binary and read its row — the estate's daemon, if it was built from the
tree between `9cad26b6c` and this change — or the next change touching
`src/sync.ts`, whichever comes first.

## Category scope

The record family — the identity rule's record half (plans/0319 Stage C):
the digest home, the per-layer resolution, the todo's field grammar, the
construction record, the floor derivation, and the pins that hold them.

| Home | Disposition |
| --- | --- |
| `src/policy-identity.ts` | New — the one home: `LAYER_ORDER`, `PolicyRecord`, `LayerTexts`, `policyRecord`, `compositionOf`, `frameTextsOf`, `registryTexts`, `readRoundTexts` (the round layer's documents by path, the layer absent when one cannot be read back), `POLICY_FIELD_LAYERS` / `POLICY_FIELD_NAMES`, `policyFieldName`, `policyFieldLines`. |
| `src/provenance.ts` | `boundTextsIdentity` — the identity of a layer that binds several texts, beside 0334's two primitives. |
| `src/template.ts` | `collectRenders` (the composing bracket), `resolvedPartialText` (the library's effective partial text by name — a partial's event carries its name alone); the observer's header names its production reader. No reader of the library's template text: a template's event carries its own. |
| `src/intent/load.ts` | `resolvedIntentText` — the resolved pack file, overlay over built-in, the built-in read through its reference. |
| `src/mode.ts` | `resolvedModeText`'s built-in arm reads its file — the measured defect; the overlay arm unchanged. |
| `src/phases/registry.ts` | `builtinTypeText` — a built-in entry's canonical text. |
| `src/phases/custom.ts` | `resolvedPhaseTypeText` — a project type's file, or the built-in's canonical text. |
| `src/tasks.ts` | `renderTaskTodo` writes the stamp lines; `newTaskProblems` refuses each; `TASK_FIELD_SCAN` carries the five names. |
| `src/formulate.ts` | The construction record's third field, `policy`; the digest-keep's comment names what it preserves. |
| `src/formulate-parts.ts` | `PriorRoundBlock.frame` — the capped index form's frame texts, collected where that render happens; `previewFormulationDocument` untouched (it renders no stamp). |
| `src/formulate-synthesis.ts` | `PRIOR_ROUND_SOURCE` exported — the one name for the digest block as a ledger source and as a round stamp's id. |
| `src/executor-steps.ts` | `FormulationBase.policy`, the round sources and the collected render in `readFormulationBaseInput`, `constructPhaseFloor`'s record, `SynthesisAssembly.policy`, `composeSynthesizedTodo`'s record. `base.input` gains no key — the census's pinned input list is unchanged. |
| `src/executor-coordinator.ts` | Untouched: `construction.record` already rides to `constructFormulation`. The coordinator's first consumer of the home is C2 — the `Auto-Policy` trailer on every coordinator commit composes the grant's composition through it — before C3's wire `policy` field. |
| `src/sync.ts`, `src/status.ts`, `src/bundle.ts` | Untouched by ruling (one ingredient per change): the drift row's text and `sync`'s sidecar rewrite are the adjacent sync ruling's — both measured here for the wake's record. |
| `test/policy-identity.test.ts` (+ `test/lanes.ts`) | New: the home's pure half and the stamps over real repositories — determinism, layer independence per layer, the absent layer, a bound document unreadable at the read-back (the home's rule, then the derivation, the floor construction, the wire's preview and the assembly over a tree that changes under the operation), the additive floor, the refusal and the near-miss, the synthesized construction, the coordinator's landing, the prompt pin. |
| `test/template.test.ts`, `test/provenance.test.ts` | The collector's composition with an installed observer and the library's effective partial text; `boundTextsIdentity`. |
| `test/mode.test.ts`, `test/intent.test.ts`, `test/phases-custom.test.ts` | The three readers — the built-in arms return the file's text, red on 0335's old letter. |
| `test/tasks.test.ts`, `test/formulate.test.ts` | The render order, the refusal and the near-miss vocabulary for all five names, the keep never writing a stamp. |
| `test/import-direction.test.ts` | The home classified (driver, runtime) with its why. |
| `test/golden/*`, `test/helpers/census.ts` | Consistent, untouched — the inventory and the goldens measured unmoved. |
| `docs/structure.md`, `docs/glossary.md`, `AGENTS.md`, `plans/INDEX.md` | The new module's row, the formulation task's row, the engine's row; the stamps among the protocol literals; the navigation line; this row. |
| `docs/protocol.md`, `prompts/executor.md`, `docs/principles.md`, `docs/releases.md`, `templates/`, `packages/auto`, `packages/auto-server` | Deliberately deferred — the later slices' seats (C3's wire, C5's amendment and register); no template copy changes, and no shell reads the field block. |

## Measurement

Measured 2026-12-05 at `9d10d6ace` before the change and on the working
tree after it, on one host.

- **What a floor render reads through the engine** (the default pack, the
  migrate mode, an implement phase): six calls — three partials
  (`task-depends`, `task-decompose`, `doc-layout`), two pack sections (the
  round-brief rules, the implement duties), one mode section. The frame
  layer's texts for that floor: the three partials; no registry template.
- **The stamps**: five lines, 395 bytes on the measured floor (the todo
  10 388 → 10 783 bytes). `Floor-Digest` the same value before and after
  (`3e8c9d35451df98d`) — the stamps are no input to it.
- **No prompt moves**: the formulate grant's prompt over the constructed
  floor is 16 289 bytes, sha256 `9d574ebb…`, before the change and after;
  with the stamp lines stripped from the same todo the prompt is
  byte-identical. `readFormulationBaseInput`'s `input` keys are the same
  twelve (the census's pinned list).
- **Cost**: `readFormulationBaseInput` median 25.6 ms before (21 runs),
  25.2–25.5 ms after (four series of 21), one session; `readExecutorPreview`
  13.7 ms before, 13.1–14.0 ms after. On the final tree, in a faster
  session (the whole derivation 16.7–16.9 ms, two series), the identity's
  own share measured alone over the same fixture (201 runs each): the three
  registry read-backs 80 µs, the round layer's two documents 7 µs
  (`readFileSync`), the record over five layers 84 µs — about a sixth of a
  millisecond, one percent of the derivation.
- **One read rule for every file-backed layer**: `Bun.file(path).text()`
  measured stripping a byte order mark (EF BB BF 61 62 63 read as three
  code points) where `readFileSync(path, "utf8")` keeps it (four) — the
  registry readers' primitive. The round sources read through the latter
  since, so a marked document's stamp is what `sha256sum` answers for its
  file (pinned), and no layer strips content it stamps. A document with
  invalid bytes is identified by its replacement text under both.
- **The changed tree**: a throwing read-back restored to the working tree,
  both new tests fail on the plain Error escaped from
  `readFormulationBaseInput` (`PROBE-UNFIXED: the round source
  .opencode/auto/brief.md cannot be read back…`); green with the layer
  absent — the derivation, `constructPhaseFloor` (four stamps landed, the
  tree clean at the unit's gate), `readExecutorPreview` and
  `readSynthesisAssembly` all answering over a brief removed between the
  render's read and the read-back.
- **The wake**, each claim through the CLI from source over temp projects:
  the init shapes and their selections as "The wake, measured" lists them;
  the row on every `status`; `sync` over the current bundle answering
  "nothing to sync" with the sidecar unchanged and the row standing; a
  writing sync leaving the sidecar without its `selection`;
  `init --intent cleanroom -m migrate` again restoring `539ff6b0…` and no
  row.
- **Determinism**: three fresh processes, each over its own temp project,
  derived the same five stamps — the ids are repository-relative, so no
  absolute path enters an identity. The final tree lands the same five
  values over the measurement fixture (Frame `8bd563f1…`, Intent
  `c33b8bff…`, Mode `539ff6b0…`, Phase `e687c423…`, Round `610274e2…`).
- **The defect**: `Policy-Mode` `08ea8768…` → `539ff6b0…` =
  `sha256sum templates/modes/migrate.md`; `Policy-Intent` `bd7d7fbf…` →
  `c33b8bff…` = `sha256sum templates/intents/default.md`. Every landed
  stamp reproduced by an independent recomputation of the documented
  derivations. `test/mode.test.ts`'s pin red on the old arm (received: the
  path string), green after.
- **The census**: `test/golden/composition-census.inventory.json` and the
  prompt goldens unmoved; the path witnesses green — the floor's events
  reach the census's observer through the collector.
- **The suites**: auto-core `bun test` 1,971 pass, 0 fail, 118 files (was
  1,944 across 117; + 27 tests, none lost); `bun test --parallel` — the
  package's own script — the same; auto 141 pass, 1 skip, 0 fail and
  auto-server 142 pass, 0 fail (untouched, run on the final tree);
  `tsgo --noEmit` clean in the three packages; the import-direction,
  lane-manifest, composition-census, protocol-doc and manual-prompts
  ratchets green.
