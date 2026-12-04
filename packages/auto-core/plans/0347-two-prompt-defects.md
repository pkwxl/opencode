# 0347 — Two prompt defects measured on one executor sitting: the synthesize brief names no reply path and the terminator rule names no exemption — the wire fact rendered from the grant, the exemption list held to the role table by a ratchet, enacted

Status: **enacted, 2026-12-04** — ruled and enacted the same day on the
maintainer's word over one field record: 26 child sessions of the estate's
executor sitting 32, measured 2026-12-04, cited here as given and never
re-measured. The record names two defects in the surfaces a grant holder
reads. (1) The synthesize brief still carries the push-era constructor
prompt's letter — "You have no tools; answer from the texts alone" — and
never names the path its reply goes to: two holders stopped to rule where
to write, and resolved it only because the launcher's envelope happened to
name the path. (2) The terminator rule demands the terminator of "every
Markdown document you create" and says "The DRIVER validates finished
artifacts against exactly this", while the driver's scan exempts ten
document kinds by policy and the rule never says which: 19 of the 26
sessions discussed it, every formulate child and every verify child ruling
on three documents. Both are answered where the sessions read — the
templates — and held where the code knows: the reply path rendered from
the grant's own write surface, the exemption list held to the role table
by a ratchet. Every code fact below was measured on the committed tree
(`0b6f9f8a7`) before any change (P19); the measurement corrects three of
the brief's premises, names a near-miss the brief's own example tripped
over, and the candidates declined are named.

## The field record

(The record as measured; paraphrased, no session ids.)

**(1) The reply path.** The synthesize grant's prompt is the constructor
template verbatim: its third line "You have no tools; answer from the texts
alone", its reply line "Reply with exactly this shape and nothing else" —
and no path anywhere. Under the executor protocol the holder writes its
reply to the granted unit's `todo.md` — the grant's one write surface; the
manual teaches "rewrite the file wholesale with the reply and nothing
else"; the fence admits that path alone. Two synthesize holders (the
holders of T-015 and T-032) each stopped to rule by AUTO-DECISION: "the
brief named 'the granted unit's own todo.md' without a literal path", and
"the brief's inner payload says 'You have no tools; answer from the texts
alone' while the launcher envelope names the write channel — which
governs". Both resolved correctly only because the estate's launcher
envelope happened to name the path. A holder without such an envelope
prints the reply, and the share lands nothing.

**(2) The terminator rule.** The shared partial's rule — "every Markdown
document you create (or rewrite in full) during this task must end … with
`<!-- auto: eof -->` … The DRIVER validates finished artifacts against
exactly this" — is over-broad: the driver's scan exempts document roles by
policy, and the rule never says which. 19 of the 26 child sessions
discussed the terminator; every formulate child and every verify child
ruled on whether the task index, the handoff and the coverage map carry
it, and the verify reports carried the question as an "open issue".

## The code facts, measured at `0b6f9f8a7`

**D1 — the brief and its write surface.**

- `templates/prompts/formulate-synthesize.md`: line 3 "You have no tools;
  answer from the texts alone."; line 41 "Reply with exactly this shape and
  nothing else — …"; the string `todo` occurs nowhere in the file. The
  template landed whole with plans/0097 stage B — "a tool-less one-shot at
  the planning role's route" that replied through a session API — and
  plans/0281 converged it onto the protocol carrying the same bytes.
- The write surface has one derivation: the fence's synthesize arm
  (`src/executor-coordinator.ts:366`) is `path ===
  taskStatePaths(entry.grant.unit).pending`; the catalog's artifact list
  (`:666`) and the settlement (`:1823`, `:1852-1854`) read the same
  construction.
- The brief's assembly passes five facts (`src/formulate-synthesis.ts:
  274-289`: charters, duties, sources, missing, entry) from one production
  call (`src/executor-steps.ts:245-260`) and two census mirrors.
- The manual names the path by description only (`prompts/executor.md:26`:
  "Synthesis may write only the granted unit's own `todo.md` path"); the
  spec likewise (`docs/protocol.md:191-198`).
- The floor a printed reply meets: the settlement answers `without-landing
  zero-write` (`src/executor-coordinator.ts:1852`) and the next claim
  re-claims the unit — the holder's work redone, nothing corrupted (P10 and
  P12 hold); a missing file is refused naming the path
  (`:1854`) — the holder learns it after the fact.
- `PROTOCOL_MARKERS["formulate-synthesize"]` (`src/template.ts:149`) holds
  five anchors, two of them slots (`{{charters}}`, `{{sources}}`).
- The grant path never sees a prompt overlay: the loader has two callers
  (`src/config-op.ts:232`, `src/driver-helper.ts:218`), none on the
  coordinator's path — the census's second reading
  (`test/composition-census-paths.test.ts`). A grant's prompt is the
  built-in template, whoever holds it.

**D2 — the rule, its carriers and its table.**

- The rule (`templates/prompts/_partials.md:60-64`) rides eight templates
  through `{{> eof-rule}}` — the decompose base and its six variants, and
  `wrapup.md:41` (pinned by `test/prompt-template.test.ts:246`). It does
  **not** ride `whole.md` — the execute, formulate and audit grants' brief.
  `fix.md:38` carries its own inline copy of the rule's first sentence,
  without the DRIVER-validates clause and without exemptions. The AGENTS.md
  block carries no terminator teaching at all.
- The policy is one table (`src/document/roles.ts:71-145`): fourteen roles,
  ten with `eofScan: false` — the driver's state files, the phase index,
  the handoff family, the phase acceptance record, the round brief, the
  planning input, the round user report, the blockage document, the gap
  list, the project analysis — and four scanned: `artifact`, `coverage`,
  `regression`, `freeform`.
- Of the three documents the sessions ruled on: the **handoff** is exempt
  (`handoff`); a phase's **task index** (`docs/R-NN/P<nn>-<type>/tasks.md`)
  classifies `artifact` — `PROCESS_DOCS`'s fallthrough — and is scanned;
  the **coverage map** is `coverage`, scanned ("the eof terminator
  applies"). The brief's example named "the phase's task index whose ticks
  the driver writes" among the exempt: measured, the exempt index is the
  **phase index** `docs/R-NN/phases.md` (the `ledger` role). A one-word
  near-miss, and the one the sessions asked about.
- The scan's readers: `eofScanExempt` (`:286-288`) has one production
  reader — the standalone work order's adoption (`src/work-order.ts:164`,
  "the whole-unit scan of the subtask close-out"); the push pipeline's own
  scan left with plans/0315 (`c052bbd56`). Under the executor protocol the
  coordinator shape-checks the verify report alone
  (`src/executor-coordinator.ts:1627`, `:1649`); the formulation collect
  shape-checks each planned `todo.md` (`plannedTaskProblems` →
  `checkArtifactSpecs`, `src/tasks.ts:1048`); the park's honesty gate
  shape-checks the declared artifacts (`src/task-handoff.ts:52`). The gap
  list, the task index and the coverage map are judged by grammar only —
  rows, headings, the result line. Every shape-checked path is an
  `artifact`: no exempt role is among them.
- Two comments outlived their readers: `roles.ts:105-108` says the round
  user report's terminator is "the round-close gate itself"'s to check, and
  `src/docpaths.ts:183-185` says of that report "No machinery writes or
  requires it anymore" (since plans/0109). So "exempt from the unit scan"
  is not "carries none" — the clause says what is true of all ten: the
  DRIVER never demands the terminator of them.
- The task index's writers treat it as terminator-less: the creating
  renderer writes none (`renderTaskIndex`, `src/tasks.ts:369-372`), the two
  appending writers append after whatever the file ends with
  (`src/task-add.ts:74`, `src/close-audit.ts:148`), the tick edits in place
  (`tickedIndex`), and `parseIndex` ignores every non-row line
  (`src/document/unit.ts:153-175`).
- The formulate child's terminator teaching is the formulation brief's
  format sketch (`src/prompt-plan.ts:397`, `:405-409`, `:418`, `:424`) —
  task documents alone; its index block shows the row and no terminator,
  its coverage-map line shows none. The verify child reads the partial;
  the formulate child does not — the record's two populations meet the
  rule through two different carriers.
- `wrapup.md:22` already teaches one exemption inline — the gap list, "no
  terminator in that file".

## Category scope

Two requirement families, one per defect, each processed through its own
home-set (0123): **the brief's facts** — what a grant's prompt states about
its own wire (0281's write-surface letter, the template-marker discipline
of 0033/0220, the composition census of 0319 Stage A1/0322) — and **the
terminator rule's exemptions** — the policy table of M2.3 (0045 D1) and
the carriers of session-boundary-hardening §4.3–§4.6's rule. Home-sets,
enumerated at ruling time:

| Home | Carries | This ruling |
| --- | --- | --- |
| `templates/prompts/formulate-synthesize.md` | the constructor brief | **Changed.** The no-tools sentence and the path-less reply line replaced; `{{replyPath}}` twice; the driver-parsed markers byte-identical. |
| `src/formulate-synthesis.ts` — `synthesizePromptText` | the brief's one render | **Changed.** `replyPath` a required input, rendered into the slot. |
| `src/executor-steps.ts` — the synthesize grant's assembly (`:245-265`) | the grant's prompt | **Changed**, one hunk: the assembly supplies `taskStatePaths(awaiting.id).pending`. |
| `src/template.ts` — `PROTOCOL_MARKERS` | the tier-1 anchors | **Changed.** `{{replyPath}}` joins the template's list. |
| `test/golden/composition-census.inventory.json`, `test/composition-census.test.ts`, `test/composition-census-paths.test.ts` | the inventory, its mirrors | **Changed.** The mirrors supply the fact; the inventory moves 22 lines, the synthesize surface alone. |
| `templates/prompts/_partials.md` — `eof-rule` | the terminator rule | **Changed.** One clause: the ten exempt kinds, the two near-misses named. The rule's own sentences byte-identical. |
| `src/document/roles.ts` — `ROLE_POLICIES`, `roleOf`, `eofScanExempt` | the policy's one home | Untouched, consistent: the list is derived from it and held to it. |
| `test/eof-rule-ratchet.test.ts` (+ `test/lanes.ts` row) | the duplicate's ratchet | **Added.** Four tests. |
| The ten render goldens carrying the partial | the partial's bytes | **Moved with their source** (`UPDATE_GOLDEN=1 bun test test/golden.test.ts`): the paragraph alone, in each. |
| `templates/prompts/whole.md`, `fix.md`, `wrapup.md`, the decompose family | carriers | Untouched, consistent: eight carry the partial; `whole.md` carries no terminator rule; `fix.md`'s inline copy is a residual below. |
| `src/agents-block.ts` | the block | Untouched, consistent: it teaches no terminator (measured) — nothing to agree. |
| `prompts/executor.md`, `docs/protocol.md`, `src/prompt-plan.ts` | the manual floor, the spec, the sketch | Untouched this change (other units' files in the same wave), consistent: each names the channel by description and stays true with the brief naming the path. |
| `docs/structure.md` | the module index | Untouched, consistent: it names the template's file, never its slots. |
| `AGENTS.md` (one navigation line), `plans/INDEX.md` | the record | **Changed.** |

Tier touched is operating.

Premises this ruling changes: plans/0097 D3's "tool-less one-shot" letter
as it survived in the template — the brief told a grant holder it had no
tools; amended below. Re-read in the same change and standing: plans/0281's
"the IDENTICAL formulate-synthesize prompt" letter (one render home, the
template over the assembly — the slot is one more fact of the grant) and
plans/0221's two renderer-owned classes (the copy is the template's; the
code supplies a path string — no third class); session-boundary-hardening
§4.6 D6's whole-unit scan (its push caller left with plans/0315 — one
reader stands, `adoptUnit`, and this ruling changes nothing it does).

**Premises of the brief, corrected by the measurement.** (a) "The block
teaches the terminator discipline too": it does not — the constitution
ratchet still passes because the clause is the partial's own voice, with
no block wording to restate. (b) The example "the phase's task index whose
ticks the driver writes" among the exempt kinds: the exempt index is the
phase index; a phase's task index is scanned. (c) "The driver's whole-unit
scan": one reader stands; under the coordinator the shape checks read
`artifact` paths alone.

## The ruling

### D1 — The synthesize brief names its reply path

The template's two sentences are replaced in its own voice. The head:
"Your one act is a single file write: your reply — exactly the shape at
the end of this brief and nothing else — goes to `{{replyPath}}`,
replacing that file's contents. Nothing else is written." The reply
section: "Write to `{{replyPath}}`, replacing its contents, exactly this
shape and nothing else — the delimiter lines and the closing Rationale
line are DRIVER protocol strings, written verbatim, untranslated:". The
delimiter lines and the `Rationale:` line the driver parses are
byte-identical. The path is the grant's fact: `synthesizePromptText` takes
`replyPath` as a required input (never optional — an empty slot would
print "goes to ``", the defect again), and the grant's assembly supplies
`taskStatePaths(awaiting.id).pending` — the construction the fence's
synthesize arm admits for the same unit (`src/tasks.ts` →
`src/document/unit.ts`'s `unitStatePaths`, the one construction of a
unit's `todo.md`/`done.md` paths); no second spelling (pinned: every todo
path the brief names is the reply path, and it is the one `permitted`
admits for the grant).
`{{replyPath}}` joins the template's tier-1 markers: an override dropping
it is refused at load naming it, the marker discipline's designed answer
(0033 D4, 0220) — and, measured, no overlay reaches the grant path at all,
so the marker holds the template's contract wherever a library does load
one and pins the slot as protocol in lockstep.

The census moves with the composition change in the same change, reviewed
as one: 22 lines either side — the synthesize context id (one key more,
`replyPath=s`), the twenty `formulate-synthesize` rows (three charter
packs × their phase types) each reading `replyPath` first, and the
synthesize witness id. No other surface, source, identity or summary figure
moved. The push one-shot 0281's letter compared the brief against retired
with plans/0314; what stands is what the slot keeps true — one render
home, the template over the assembly, now carrying the grant's write
surface.

Derives: P15 (policy is data — the copy is the template's two sentences;
the code supplies one fact, a path string; 0221's two renderer-owned
classes untouched, no third class), P3 (the reply is a file on disk or it
is nothing — a printed reply meets the zero-write floor; the brief states
the on-disk act), P5 (the path is the fence's own derivation, one
construction point, no second spelling), P8 (the teaching sits in the
brief at the moment of the act; the marker refusal names the slot it
lacks), P12 (a required input, never an optional slot rendering empty),
P13 (template, marker table and pinning test in one change; the inventory
moves with the composition change), P10 (every other surface
byte-identical — the inventory shows the synthesize rows alone), P19 (the
record cited, the facts measured, the tests red then green), P21 (no guard,
no wire act, no workspace coupling — declined below). Tier: operating.

### D2 — The terminator rule names its exemptions, held by a ratchet

The partial gains one clause after "need no retrofit." (the line break
`test/prompt-template.test.ts:265` pins is kept): "Exemption is by document
kind — the DRIVER never demands the terminator of exactly these kinds:",
then the ten exempt roles in the target's own terms, each with its path
shape — the DRIVER's own files (`.auto/`, the config, the brief), the
phase index, the handoff documents (a task's and a phase's), the phase
acceptance record, the round brief, the planning input, the round user
report, the blockage document, the verification gap list and the project
analysis — and, because two of the three documents the sessions ruled on
are scanned and the near-miss is one word wide: "Nothing else is exempt: a
phase's task index (`tasks.md`) and a coverage map (`coverage.md`) follow
the rule above." The clause claims what is true of all ten — that the
DRIVER never demands the terminator of them — never that the documents
carry none (the round user report's own gate retired with plans/0109, but
nothing demands one of it either). The list states policy; what a session
does with a document it did not create stays the rule's own no-retrofit
sentence.

The ratchet (`test/eof-rule-ratchet.test.ts`) reads the list off the
rendered built-in — the partial as a session receives it — between two
pinned prose anchors, makes each path shape classifiable (the templates'
`NNN`/`NN`/`<nn>`/`<seq>`/`<type>` notation → real digits), and classifies
it with `roleOf` itself: the roles the list names must equal the table's
`eofScan: false` rows, and no named path may classify to a scanned role.
No second table of roles; a role the table exempts must be named, a role
it scans must not be. A planted arm pins the scanner on synthetic text (a
scanned kind named, an exempt kind dropped, an anchor moved); a measured
arm states the three documents' classification. The ten goldens carrying
the partial move with it — the paragraph alone, in each. The census does
not move: wording is not composition.

Derives: P15 (the list is copy in the template, in the target's own terms;
the table is not rendered into a prompt), P5 (the role table stays the
policy's one home; the partial's list is the duplicate the ratchet holds),
P7 (the ratchet judges path shapes against the table — nothing of a
session's documents), P13 (the two anchors move only with the ratchet
file; the goldens move with their source in the same change), P10 (the
rule's own sentences byte-identical; eight carriers, no composition
movement), P16 (the tool's own document kinds — no project's paths), P19
(the record cited; the table, the carriers and the readers measured; red
then green), P21 (the task index's role and the fix template's inline copy
declined with triggers). Tier: operating.

**Declined here.**

- *Rendering the exemption list from `ROLE_POLICIES` at render time* (one
  home, no duplicate): code would author copy, and the list would ride a
  template variable — a composition change on eight surfaces, against the
  brief's own bound. The ratchet is the corpus's sanctioned form for a
  duplicate (P5).
- *Exempting the task index in the role table* (its own role, or a move to
  `ledger`): M2.3's table, every reader of `p1Scope` and the scan; no
  field record of harm — the sessions' question is answered by the clause
  as it stands. A residual, with its trigger.
- *Bringing `fix.md:38` along*: its inline copy is the rule's first
  sentence without the exemptions; moving it onto the partial is a
  composition change on the fix surface, naming the list there a third
  copy. A residual, with its trigger.
- *Naming the grant's `workspace` beside the path*: the templates'
  convention is bare repository-relative paths and the manual floor binds
  paths to the workspace; coupling a template to a wire field's name buys
  nothing measured.
- *A guard throwing on an empty `replyPath`*: the path is derived
  (`taskStatePaths` of a non-empty unit id), never read; the required
  input is the type-level guard. Speculative machinery (P21).
- *Touching `prompts/executor.md`, `docs/protocol.md`, `src/prompt-plan.ts`*:
  other units' files in the same wave; their letters stand true with this
  ruling — the spec's synthesize bullet and the manual's sentence name the
  channel by description, the sketch's terminator sentence names task
  documents, and all three remain correct now that the brief names the
  path.

Derives P3 (the reply is a file on disk or nothing — the brief states the
act, the zero-write floor measured), P5 (one derivation of the reply path
— the fence's own construction, supplied by the grant; one policy table —
the partial's list held to it by a ratchet that reads the rendered
partial), P7 (path shapes against the role table, never a session's
content), P8 (each teaching at its moment — the brief at the act, the
marker refusal naming its slot, the clause where the sessions ruled), P10
(the synthesize rows alone move in the inventory; the rule's own sentences
and every other surface byte-identical), P12 (the slot required, never
empty; the list closed — a scanned kind named fails), P13 (template,
markers, pinning tests and the inventory in one change; the anchors and
the goldens move with their sources), P15 (the copy in the templates; the
code supplies a path string and a table — no authored prose), P16 (the
unit's own id and the tool's own document kinds — no project fact in
code), P19 (the record cited as given, every code fact measured at
`0b6f9f8a7`, three of the brief's premises corrected, the tests red on
the committed tree and green after), P21 (built for the measured class;
each wider candidate declined with its reason, the neighbors recorded with
their triggers). Amends plans/0097 D3's tool-less letter as it survived in
the template.

## The enactment

| The change | The test home |
| --- | --- |
| D1: `templates/prompts/formulate-synthesize.md` — the no-tools sentence and the path-less reply line replaced, `{{replyPath}}` twice, the markers byte-identical | `test/formulate-synthesis.test.ts` (the unit render — the two sentences, no second spelling, the markers; two tests); `test/executor-synthesize.test.ts` (the grant; one test) |
| D1: `src/formulate-synthesis.ts` `synthesizePromptText` — `replyPath` a required input, rendered | the same two suites |
| D1: `src/executor-steps.ts` — the synthesize grant's assembly supplies `taskStatePaths(awaiting.id).pending` | `test/executor-synthesize.test.ts` — the named path is the one `permitted` admits for the grant, and no other todo path is named; `test/composition-census-paths.test.ts` — the witness holds the production bytes to the mirror |
| D1: `src/template.ts` `PROTOCOL_MARKERS` — `{{replyPath}}` tier-1 | `test/template.test.ts` — an override dropping the slot is refused naming it; one keeping it renders the grant's path |
| D1: the census mirrors and the inventory | `test/composition-census.test.ts`, `test/composition-census-paths.test.ts` — 22 lines, the synthesize surface alone |
| D2: `templates/prompts/_partials.md` `eof-rule` — the clause | `test/eof-rule-ratchet.test.ts` (four tests); `test/prompt-template.test.ts` — the standing pins hold; `test/golden/*.golden.md` — ten files, the paragraph alone |
| D2: the ratchet | `test/eof-rule-ratchet.test.ts` + its `test/lanes.ts` row (`test/lanes.test.ts`) |
| `AGENTS.md` (one navigation line), `plans/INDEX.md`, this document | the documentation ratchets (`test/constitution-ratchet.test.ts`, `test/constitution-reconciliation.test.ts`) |

## Residuals

- **`fix.md:38` carries the rule's first sentence inline** — no
  DRIVER-validates clause, no exemptions. The fix grant's brief keeps the
  over-broad form; the record names no fix child. Trigger: a field record
  of a fix child ruling on an exempt document, or the fix template's
  re-composition onto the partial (a composition change, docketed here).
- **The task index's standing posture** — scanned by policy (`artifact`),
  written by the driver without a terminator, appended after whatever it
  ends with, read by none for one. The clause states the policy and the
  rule's no-retrofit sentence covers the driver-constructed index; a
  session that rewrites it in full adds a terminator the task-add
  operation would then strand mid-file. Trigger: a record of a scan
  refusing a task index, or of a stranded terminator.
- **The formulate child's terminator teaching is the sketch's**
  (`src/prompt-plan.ts`), silent on the task index and the coverage map;
  the partial does not reach `whole.md`. Trigger: a field record of a
  formulate child's ruling on the coverage map's terminator after this
  ruling.
- **Comments that outlived their readers**: `roles.ts:105-108` (the round
  user report's round-close gate — no reader since plans/0109), and the
  whole-unit-scan references in `roles.ts`, `doccheck.ts` and
  `document/spec.ts` that describe the push-era scan (one reader left).
  Trigger: the next change touching those files.
- **"Both texts below"** (`formulate-synthesize.md:3`) — three blocks
  follow it (charters, duties, sources). A one-word imprecision from
  0097, no field record. Trigger: the next edit of the template.
- **The launcher envelope**: the field's holders were saved by an estate's
  envelope naming the path. With the brief naming it, such an envelope is
  redundant, never harmful.

## Site-side

No estate-side act is owed. Both answers are tool-side, per the
maintainer's instruction of 2026-12-03 (AGENTS.md, `d4094e2c4`): the
grant path's library is the built-ins alone, so on the first daemon build
carrying this change every holder's synthesize brief names its reply path
and every verify brief names the exemptions — no overlay can hold the old
text on a grant. The daemon is the person's to restart. Nothing in the
estate's directories was read or written; the record was cited as given.

## Measurement

Red on the committed tree, green after. D1: the four new tests fail with
the pre-change source and template (the grant's brief names no path; the
unit render; the override guard) — measured by setting this change's
non-test edits aside in the working tree, never by reverting under a live
daemon. D2: three of the ratchet's four fail over the pre-change partial
(the list, the measured near-miss statement, the planted scan's anchor);
the fourth pins `roleOf` facts that hold on both trees, as a floor must.

Before the change, on the untouched tree: the core suite 1,882 tests
across 111 files, the CLI 141 with one standing skip across 3, the daemon
131 across 19. After: the core suite passed 1,890 tests (1,882 + 4 for D1
+ 4 for the ratchet) across 112 files in three consecutive runs; the CLI
141 with the standing skip across 3 and the daemon 131 across 19, both
packages untouched by the change; `tsgo --noEmit` clean in the three
packages. The documentation ratchets green: the composition census and its
path witnesses over the regenerated inventory, the constitution ratchet,
the manual-prompts ratchet, the served-channel ratchet, the lane manifest,
the genericity scan. The inventory's movement: 22 lines either side, the
synthesize surface's slot alone. The goldens': ten files, the partial's
paragraph alone. The clause's cost, measured: 82 words (809 characters)
beside the rule's 69, in each of the eight prompts that carry the partial.

One earlier full run of the core suite, taken while sibling units ran
their own suites on the same host, failed one test on bun's default 5 s
per-test timeout — `test/tasks.test.ts`'s status mode-note case, a dozen
`renderStatus` reads under load, 5,454 ms. It passed alone three of three
and in each of the three runs since; it reaches nothing this change
touches. The run is recorded here rather than discarded.

## The record

The INDEX row (`plans/INDEX.md`, after row 0343):

| doc | what it ruled | status | principles | code homes | release |
| --- | --- | --- | --- | --- | --- |
| 0347-two-prompt-defects | Enacts two prompt defects measured on one executor sitting (26 child sessions, 2026-12-04; cited as given): (1) the synthesize grant carried the push-era constructor prompt — "You have no tools; answer from the texts alone", no reply path — though under pull the holder's one act is a file write at the granted unit's `todo.md` (the fence's one admitted write); two holders stopped to rule where to write and resolved only because a launcher envelope named the path, and a holder without one prints the reply and meets the zero-write floor. (2) The terminator rule demanded the terminator of "every Markdown document you create" and said the DRIVER validates against exactly this, while the scan exempts ten document kinds by policy and never said which — 19 of 26 sessions discussed it, every formulate child and every verify child ruling on the task index, the handoff and the coverage map. The ruling: (D1) the brief names its reply path — `{{replyPath}}` in its head and its reply section, a required fact of `synthesizePromptText` supplied by the grant's assembly as `taskStatePaths(unit).pending`, the fence's own derivation (no second spelling); the slot a tier-1 marker; the composition census's inventory moves 22 lines, the synthesize surface alone. (D2) the eof-rule partial names the exempt kinds — the ten `eofScan: false` roles in the target's own terms — and the two near-misses the sessions asked about (a phase's task index and a coverage map follow the rule); held by `test/eof-rule-ratchet.test.ts`, which reads the list off the rendered partial between two anchors and classifies each path with `roleOf` against the table. Measured: of the three documents one is exempt (the handoff); the exempt index is the PHASE index, a phase's task index is scanned; the whole-unit scan has one reader left (`adoptUnit`) and the coordinator shape-checks `artifact` paths alone; the AGENTS.md block teaches no terminator. Declined: rendering the list from the table (a composition change on eight surfaces), exempting the task index in the table, bringing `fix.md`'s inline copy along, naming the workspace, an empty-path guard. Amends 0097 D3's tool-less letter as it survived in the template; 0281's identical-prompt letter and 0221's renderer-owned classes re-read and standing. Residuals: `fix.md:38`'s inline rule, the task index's standing posture, the formulate child's teaching being the sketch's, comments that outlived their readers, "Both texts below" — each with its trigger | active-authority | P3, P5, P7, P8, P10, P12, P13, P15, P16, P19, P21 | templates/prompts/formulate-synthesize.md, templates/prompts/_partials.md, src/formulate-synthesis.ts, src/executor-steps.ts (the synthesize grant's assembly), src/template.ts (`PROTOCOL_MARKERS`), test/eof-rule-ratchet.test.ts (+ test/lanes.ts), test/formulate-synthesis.test.ts, test/executor-synthesize.test.ts, test/template.test.ts, test/composition-census.test.ts, test/composition-census-paths.test.ts, test/golden/composition-census.inventory.json, test/golden/*.golden.md (ten), AGENTS.md, plans/INDEX.md | (open — ships with the next release) |

The AGENTS.md navigation line (under "Intent, templates and prompts",
beside the "Prompt copy" line):

- The synthesize brief's reply path and the terminator rule's exemptions (the slot rendered from the grant's write surface; the exemption list held to the role table by a ratchet) → `templates/prompts/formulate-synthesize.md` + `templates/prompts/_partials.md` + `src/formulate-synthesis.ts` + `src/executor-steps.ts` (the synthesize grant's assembly) + `src/template.ts` (the marker) + `test/eof-rule-ratchet.test.ts` (0347)
