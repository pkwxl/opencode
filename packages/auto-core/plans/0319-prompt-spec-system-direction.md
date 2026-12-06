# 0319 — The prompt specification system: the layered construction and its intrinsic identity

Status: **direction ruling, 2026-11-26.** The maintainer's direction, recorded
as the program it is: the core of the intent and mode system is its
**construction mechanism**, and together with phase and round the four form
the high-level skeleton — the core prompt specification system by which the
workflow is controlled. Each carries its own inherent prompt content, and the
four **combine self-consistently**; the content of intent, mode and phase is
**predefined in the tool**, the content of round **evolves as the project
progresses**. The prompt content system itself keeps evolving, so it needs an
**intrinsic versioning system** to hold its consistency — and rationalizing
and optimizing that principle is the coming period's direction. No code,
template or test lands with this document: it records the censuses that test
the direction against the tree, the principle in its rationalized form, the
target system, the five-stage program, and the disposition of every residue
the censuses measured.

Derives: P15 (the layers are data and the construction is declared — code
assembles through slots it names, never by accident of threading; content
identity is how "committed governance text never floats" stops being an
accepted tension), P5 (one home per layer, per slot, per authority order —
the identity organs the census finds are consolidated, never duplicated), P6
(identity is derived from durable evidence and persists nothing new; a
frozen document is re-derived per layer, never wholesale), P7 (every gate
judges grammars — digests, slot coverage, declared literals — never content),
P8 (drift records on the read surfaces and teaches its remedy; blocking stays
at the person's moments), P10 (an absent identity changes no bytes — the
floor every stage holds; the ruled defects Stage A names are the exemption,
each said so), P12 (a composition changed under a live lease, a stale
built-in, an incoherent mix are surfaced, never silent), P13 (every field,
trailer and wire key grows additively in lockstep with its pins; retired
template names tombstone), P18 (the record carries identity in plain files
and git trailers — machine-addressable, readable with no special tooling),
P19 (the censuses are measured against the tree; each stage is gated on a
measured outcome; the two readings the census could not settle are named,
not assumed), P20 (a composition changing under a live lease is a control
change — it lands at a safe boundary and the holder is told), P21 (each
stage's machinery waits for the consumer the previous stage measures; the
principle's home in the constitution moves only with its first enactment),
P2 (a policy change mid-round is the person's act — `sync`, the amendment,
the fill; the program adds no automatic propagation). Amends none formally —
the standing rulings it moves ride the premise guard below; the P15 amendment
it proposes is docketed to Stage C, landing with the enactment it describes.

## Category scope

Tier: direction — a ruling over programs, not a mechanism; each stage's
slices carry their own tier and homes per 0110 D13.

Premises this ruling changes: enumerated in the premise guard below.

## Census A — how a prompt is built today (measured 2026-11-26 at `8a8abf4f9`)

**What holds.**

- **The separation by file and change cadence is real.** Intent packs live in
  `templates/intents/` and `.opencode/auto/intents/`
  (`src/intent/load.ts:52-59`), modes in `templates/modes/` and
  `.opencode/auto/modes/` (`src/mode.ts:48-61`), phase types in the registry
  and `.opencode/auto/phases/` (`src/phases/registry.ts:105-189`,
  `src/phases/custom.ts:63-78`). The round's documents live under `docs/` and
  `.opencode/auto/brief.md`, each with one reader returning text as data
  (`analysisText`, `src/analysis.ts:331`; `projectBriefText`,
  `src/brief.ts:51`; `readPlanInput`, `src/plan-input.ts:28`;
  `earlierHandovers`, `src/formulate-parts.ts:133`). The first three ship with
  the binary or are materialized by `init --intent`; the round is written
  round by round and committed.
- **One engine, one gated exit.** Every live prompt passes through
  `renderTemplate` (`src/template.ts:331`), and every template render that
  goes through `renderPrompt` passes its assert gate
  (`src/prompt.ts:251-260`).
- **One composition point joins the layers for planning.**
  `renderFormulationTodo` (`src/prompt-plan.ts:83-455`) emits fixed headings
  in a fixed order, and the frozen document is then the planning session's
  single input.

**The five breaks.**

### 1 — three constructions, three exits, contexts by accident

| Surface | How it is composed | Exit | Gated |
|---|---|---|---|
| execute, formulate, audit (`whole.md`), verify (`wrapup.md`), fix (`fix.md`), distill (`phase-handover.md`) | a live render at every wire act | `renderPrompt` (`src/executor-steps.ts:237, 276, 294, 343, 849, 860`) | yes |
| synthesize | a live render | `renderPrompt` (`src/formulate-synthesis.ts:278`) | yes |
| the close-audit unit's body | a template rendered into a task document, then re-wrapped by `whole.md` as its task block | `renderTemplate` (`src/close-audit.ts:191`) | no |
| the prior-round digest index | spliced into the formulation todo | `renderTemplate` (`src/knowledge.ts:79`) | no |
| the formulation todo | code-assembled from fixed parts | its own copy of the gate under the synthetic key `phase-plan` (`src/prompt-plan.ts:446-450`) | a copy |
| the AGENTS.md block | array-joined constants, no template engine (`src/agents-block.ts:233-236`) | none | no |

Which template context each layer's text renders under is decided by call
site, not by rule:

| Layer text | The context it renders under |
|---|---|
| mode `init` and `exec` | always empty (`modeText`, `src/prompt.ts:685-687`) |
| pack `### precedence`, `### parallelism`, `## doc-parallelism`, `### round-brief` | empty (`src/prompt.ts:657, 225, 239`; `src/prompt-plan.ts:162`) |
| pack self-check, process references, result line, report form, repair discipline | the session's base context |
| one duty text, three surfaces | the base context at decompose; `{ phaseName, testByDriver?, delta? }` in the formulation todo (`src/prompt-plan.ts:288-292`); `{ phaseName }` in the synthesize prompt (`src/executor-steps.ts:585`) |

The formulation session and the synthesize session therefore read different
duty text for the same phase.

### 2 — phase content is not owned by the phase layer

For the six built-in types the registry entry carries structure alone —
gates, artifacts, `hasTasks`, `codeWork`, the wall
(`src/phases/registry.ts:41-92`). The duty prose is the active pack's
`### <letter>` under `## phase duties`, and the plan's acceptance bar is the
pack's `### verify-plan-<type>` (`src/prompt-plan.ts:33-36`;
`src/intent/guarantees.ts:141-178`). The phase type only names a key
(`dutiesRef`, `src/phases/registry.ts:49-53`), and three providers may fill
it in order: the custom type's own `## plan duties`, the active pack, the
core partial `plan-duties-<key>`. That is a sound slot model which nothing
declares. A bundle's phase files only add types (`survey`, `spec-read`,
`audit`): a project file cannot redefine a built-in
(`src/phases/custom.ts:202`), so a bundle re-voices built-in duty prose in
its pack.

### 3 — coherence holds inside a bundle and nowhere else; no cross-layer authority order exists in code

- A bundle — one pack, at most one mode named like it, its phase files
  (`src/bundle.ts:152-199`) — ships as one unit and is self-ratcheted
  (`test/intent-guarantees.test.ts:85-160`). An arbitrary mix composes with no
  check: the config's `intent` naming one bundle's pack, `mode` naming
  another posture or a built-in, plus custom phase files.
- 0031 D2 recorded the cross-layer order "builtin < project < mode <
  task-level" as "recorded but not implemented"
  (`plans/0031-intent-pack-schema-design.md:39`), and its open question 1 —
  a mode referencing pack sections — was never closed (`:52-53`).
- The 0134 map is documentation only — "Tier II operating … no mechanism
  change" (`plans/0134-analysis-switch-authority-map.md:17-18`), "each
  surface's local statement … stays as its own teacher; the map is the
  composed record" (`:60`). Its row (`docs/glossary.md:209`) places the
  charter, the person's approved words, the analysis, the planning input and
  "prompt blocks and lower text"; mode, phase duties, the task document and
  the handovers fall under the last by implication alone.
- The local statements disagree. The packs' precedence ranks against "the
  planning input, the project brief and any lower block"
  (`templates/bundles/cleanroom/intents/cleanroom.md:309-316`,
  `faithful.md:166-173`, `faithful-lean.md:174-181`) and never names the
  analysis, while 0097's example row resolves "analysis wins" over the
  planning input (`src/formulate-synthesis.ts:19`). The wrapper heading
  promises "Authority order for everything in this prompt" (`whole.md:10`,
  `wrapup.md:10`, `fix.md:7`) above text that ranks three inputs. The default
  pack carries no precedence at all — it has no `## guarantees`
  (`templates/intents/default.md:3-232`).
- The history is review, not mechanism: 0072 ("No audit has ever checked the
  three carriers against each other for contradictions",
  `plans/0072-agents-md-retirement-and-prompt-consolidation.md:38`), 0080
  ("any pair can contradict", `plans/0080-intent-guarantees.md:10-11`), 0133
  ("Precedence backwards", `plans/0133-brief-duty-lifetime.md:30`).

### 4 — round content is half grammar, and its teaching has several homes

The roadmap line, `Fork:`, `Settled:`, `Clarified: yes`, `## Close` and
`docs/assurance.md` are machine grammars living in the round's documents. How
to write them is taught by the survey duty prose
(`templates/bundles/cleanroom/phases/survey.md:26-58`), by the pack's
`## planning-input` scaffold and by the AGENTS.md block's guidance states
(`src/agents-block.ts:123-185`) — predefined text restating round grammar in
three places, none rendered from the grammar's own home.

### 5 — the construction is re-keyed by measurement, and execution prompts omit blocks

- `{{#if delta}}` clauses sit inside predefined duty text
  (`templates/prompts/_partials.md:132-150`) — a renderer-owned fact keyed
  into policy content.
- On the executor path `renderWhole` passes neither `parallel` nor `docLane`
  and `renderWrapup` passes neither `ledger` nor `resolves`
  (`src/executor-steps.ts:237-241, 294, 856-865`): the per-row ledger
  judgment (`wrapup.md:23-25`) and the doc-lane write fence (`whole.md:21`,
  `wrapup.md:15`) never render, although same-tree doc leases are admitted
  (`src/executor-coordinator.ts:2092`).
- The fix grant is handed the mode but `fix.md` has no mode block, so the
  verifier judges under notes the fixer never saw.
- Prompt overlays under `.opencode/auto/prompts/` are loaded by init/amend
  and the person-proxy brief alone (`src/config-op.ts:249`,
  `src/driver-helper.ts:210`) — by neither the coordinator worker nor the
  daemon's in-process floor construction.
- The engine renders an undefined variable as empty and checks nothing for a
  tag left in the output (`src/template.ts:14-30, 54`): a mistyped name in an
  overlay fails with no signal.

## Census B — the identity organs (measured the same day)

| Organ | Home | What it identifies | Its state |
|---|---|---|---|
| per-file sha256 and heading lines | `.opencode/auto/provenance.json` (`src/provenance.ts:30-42`) | the bytes a bundle materialized | detection only — `fix` findings and `status` rows; the former preflight notice `provenanceNoticeLine` (`:257`) has no production caller |
| `bundleDigest` | the same sidecar (`:89-95`) | the managed set — one coherent bundle | computed and serialized, read by nothing |
| direction | `compareProvenance` (`:167-202`) | which side is newer | derived from heading lines; a body-only difference names no direction (`:181`, 0214 D1) |
| `Floor-Digest:` | the formulation todo's field block (`src/formulate.ts:175-178`; `src/formulate-synthesis.ts:417`) | one composed floor document | opaque — not decomposable by layer; excludes the measured delta by design |
| `Runtime.todoDigest` | `.auto/units.json` (`src/tasks.ts:408, 867-876`) | the landed todo | written at construction (`src/formulate.ts:169, 193`), read by nothing |
| `Auto-Task`, `Auto-Stage`, `Auto-Nested` | commit trailers (`src/git.ts:50-59`) | the unit, the stage, the nested roots | no content identity |
| `build` | the `ready` envelope (`../auto-server/src/executor-worker.ts:113`) | the binary — version `0.0.0` plus a commit (`../auto-server/src/version.ts:13, 30`) | reaches no document and no commit |
| `MANIFEST` | `prompts/MANIFEST` in the target directory, the installed suite's (`src/install-prompts.ts:53-61`) | the manual suite | one file, `executor.md`; the only suite-level identity in the tree |
| the release spine | `docs/releases.md` | the design | v0.5.0; package versions `0.0.0` by ruling (0110 D14) |

What no organ can say today:

- The default pack, the five modes, the six phase types and every template and
  partial are embedded, never materialized, and carry no digest anywhere. A
  project selecting them by name records nothing about which bytes it ran
  under — P15's accepted tension ("embedded prompt templates float precisely
  because they were never committed project state", `docs/principles.md:325`).
- No committed document and no coordinator commit states which content
  produced it. The formulation todo is the de facto snapshot, unlabelled; an
  execute, verify or fix prompt exists only in its HTTP response.
- "Planned under old, executed under new" is detected by nothing but `sync`'s
  own open-round warning (`src/sync.ts:256-274`).
- The goldens pin the default pack under the migrate mode alone
  (`test/golden.test.ts:75-91`); a bundle is covered only where it declares
  an assert.
- Provenance covers exactly the three materialized directories
  (`src/bundle.ts:306-314`); re-materializing at `init --intent` does not
  consult the stamp (`src/config-op.ts:304-312`), where `sync` would refuse a
  person-edited file.

## The principle, rationalized

### The layers

Every prompt is one composition of content from declared layers. The
maintainer's four are the specification layers; they sit on a fixed frame and
terminate in the unit.

| Layer | Owns | Written by | Cadence | Pinned or floating |
|---|---|---|---|---|
| frame | the protocol grammar: templates, partials, the constitution text, the driver's document-grammar teaching | the tool | with the binary | floating, except where a project overrides under tier-1 markers |
| intent | policy: quality bars, governance, acceptance semantics, guarantees and the charter | the tool (built-in or a bundle) or the person | with the binary; materialized at `init --intent`, person-owned after | pinned when materialized; floating when the built-in is selected by name |
| mode | the scenario: `init`, how to arrange; `exec`, how to judge | the tool or the person | as intent | as intent |
| phase | the work shape: gates, artifacts, `hasTasks`, `codeWork`, the wall — and the duty slots it declares | the tool (registry) or the person (a type file) | as intent | as intent |
| round | the person's words — the brief, `round.md`, `analysis.md`, `plan-input.md`, the handovers, the assurance table — and the grammars they carry | the person and the person's agent | round by round | committed in the project, ordered by git history |
| unit | the task document | the formulation session; the coordinator's renames | per unit | committed |

### The construction: declared slots, one order, one gate

A layer reaches a prompt only through a **slot** the consuming surface
declares. A slot names its consumer (a template or a document block), its
providers in order, and the context its text renders under. Today's slots
exist and are undeclared — `dutiesRef`, the three-tier duty lookup, the
`{{#if}}`-guarded injections — spread over templates, `src/prompt.ts` and
`src/prompt-plan.ts`. The slot table is their one home: a code-assembled
surface and a template surface bind the same declared slots, every render
passes one gated exit, and each layer's text renders under one declared
context.

The layer table is also the **authority order**. A surface that must state
precedence gets its statement from that one source, and a ratchet holds the
packs' `### precedence` texts to it — a pack may name which of the round's
documents its charter outranks, never re-rank the layers. Whether the
statement is derived or merely pinned is Stage D's measurement; that it has
one source is the ruling.

### Identity is content-derived; ordering is supplied

Every layer's **resolved** content — after override resolution — has a
content identity: a sha256 over its text. The frame's covers the embedded
templates, partials and constitution text plus the project's prompt overlays;
intent's and mode's cover the resolved pack and mode file (the binary digests
its own embedded text at runtime — the files are embedded whole,
`src/intent/load.ts:27`, `src/mode.ts:14-18`); phase's covers the type file or
the built-in entry; round's is per source document; the unit's is its todo —
the write-only `Runtime.todoDigest` is this identity with no reader yet. A
**composition identity** is a digest over the ordered (layer, identity) pairs
one artifact actually bound.

Identity is derived, never authored: no version field enters any content
grammar. Three reasons. An authored version is a second source of truth that
can disagree with the content it labels (P5). Derived state re-derives from
durable evidence and persists nothing new (P6). And 0214 D1 measured that
content alone cannot order two versions — so **ordering is supplied
separately**: the build line for what ships in the binary, git history for
what the project commits. A declared version field is declined and recorded
here as cost.

### The record carries it

Whatever a composition produces states its identity:

- the formulation todo — the frozen planning composition — carries per-layer
  identities in its field block beside `Floor-Digest`, which stays the
  idempotence key (an additive field, P13);
- every coordinator commit carries a trailer naming the composition its grant
  was rendered under, a sibling of the `Auto-Stage` family;
- every grant and the `ready` menu carry the identities on the wire — the
  execution-time composition exists nowhere else;
- the person's read surfaces (`status`, `driver-helper`, `fix`) compare the
  recorded identities with the live composition and render the drift with its
  layer named (P8).

A recorded identity is never rewritten: the record explains the past, and
re-derivation writes the future.

### Evolution is ruled per layer

| Layer | A change… | It invalidates | Who decides |
|---|---|---|---|
| frame | lands additively under tier-1 markers | nothing frozen — a frozen document is history | the tool's release; an override is the person's |
| intent | applies at the next render of every live surface | an unclaimed floor, rebuilt when its identity differs; a claimed one stands | the person — `sync`, the amendment |
| mode | `exec` at the next grant; `init` only at the next construction | as intent | the person (`amend -m`) |
| phase | structure read live (gates, artifacts); duties frozen at construction | as intent | the person (the type file) |
| round | read at every construction | the floor whose sources' identities differ | the person, by writing |

One rule binds them under pull: the composition identity recorded at a claim
is compared at every later act of the same lease, and a difference is
surfaced to the holder and the menu — never a silent change of brief under a
working holder (P20).

### What the direction keeps

- The runtime never interprets intent (0079 §1). Identity and declaration do
  not merge content: runtime layering stays rejected (0100 D6).
- Composition stays degenerate — one active pack; the key selects, it never
  composes (0079 §2).
- A bundle is pinned in the repository and upgraded by `sync`; it is never
  layered at runtime.
- Mode prose shapes no scheduling (0079 §5; 0243 A).

### The pull-mode letters

The coordinator re-renders from disk at every wire act, so a composition can
change under a live lease — `amend -m`, a pack edit — with nothing noticing.
Per-grant identity makes that a visible boundary owned by the person, by the
lease rule under the evolution table.
The execution-time composition exists only on the wire and in the commit, so
those are where its identity is recorded; the planning side already freezes
into the todo. And the daemon process renders floors for more than one
project, so the prompt library — module state today (`src/template.ts:281`)
— has to become a render parameter before an override can reach a grant
safely.

### The principle's home

The direction derives from the constitution as it stands; nothing here needs
a new principle. It does need P15's letter to say what the enactment will
make true, so the amendment lands with Stage C and is recorded in the
mid-cycle amendment register (`docs/releases.md`) in that change. The
proposed letter, for that slice's review: *the prompt specification is a
layered construction — frame, intent, mode, phase, round, unit — combined
through declared slots under one authority order; every layer's resolved
content carries a content identity, and whatever a composition produces
states it.* P15's known-tension sentence about floating templates is the line
it rewrites.

## The target system

| Part | What it establishes | What it extends |
|---|---|---|
| Model | the layer table (owns, writes, cadence, pinned or floating); the slot table (consumer, providers in order, context); one authority order | `PhaseTypeEntry.dutiesRef`, `planDutyText`'s three tiers, the 0134 map |
| Construction | one gated render exit for every render; one context per layer; the frozen planning document bound by the same slots; round grammar taught from its home | `renderPrompt`, `renderFormulationTodo`, `renderAgentsBlock` |
| Identity | per-layer digests over resolved content; the composition identity; selection stamps for built-ins chosen by name | `src/provenance.ts` (`sha256Text`, the sidecar), the build line |
| Record | layer stamps in the todo; the commit trailer; `policy` on grants and the menu; drift rows | `Floor-Digest`, `src/git.ts` `message()`, the `ready` envelope |
| Evolution | the per-layer evolution rules; `sync` the one upgrade act; `init --intent` consulting the stamp | `src/sync.ts`, the open-round warning |
| Gates | a composition census over every built-in combination; assert-target validation at the policy read; template-name tombstones | `test/intent-guarantees.test.ts`, the goldens |

## The program

Five stages, each gated on a measured outcome. Slice numbers are not
pre-assigned: each slice takes the next free number at its landing and
carries its own Category scope, code homes and test homes.

### Stage A — the census and the hygiene it exposes

- **A1 — the composition census.** A test renders every live surface —
  `whole`, `wrapup`, `fix`, `phase-handover`, `formulate-synthesize`,
  `park-release`, `digest-index`, `close-audit`, the formulation floor, the
  AGENTS.md block — over every built-in combination: the default pack and
  each bundle's pack, each under the modes a project may select, for every
  phase type the combination declares. Per render it records which layer
  sections bound and under which context keys, flags a variable the context
  does not supply and a tag left in the output, and pins the inventory as a
  committed file. Its first consumer is the census itself; Stage B computes
  identity from it. It also settles two readings this census could not:
  whether the measured delta reaches a floor todo (the floor is rendered
  without it, `src/executor-steps.ts:663`, where 0244 D1 says every planning
  input), and whether any executor render sees a prompt overlay.
  **Enacted by plans/0322** (2026-11-26): the census, its inventory and
  eight path witnesses over the real derivations landed. The readings
  settled — the delta reaches no floor todo (a regression 0282 introduced:
  the landed floor is the digest's render; the synthesize settlement alone
  composes it, and nothing does under the default pack), and no grant
  render sees an overlay while the daemon's in-process renders do once its
  config operation has loaded a library. Both docketed there for a ruling;
  A2 stands as written, its `blocked` `config` answer measured to cover a
  wider surface (the follow-up grants are refused through an execute prompt
  they render and discard).
- **A2 — the hygiene defects, each a ruled defect with its exemption said
  (P10).** The fix grant carries the mode's `exec` notes
  (`templates/prompts/fix.md`). Mode prose names only surfaces the executor
  owns — the built-in lines that send statements to `report.md`, the
  verification's alone, and commit hygiene to a session that never commits
  (`templates/modes/fix.md:15-16`, `debug.md:16-17`, `pr.md:14-15`). A pack
  that fails its grammar, or a composed prompt that violates its charter,
  answers `blocked` `config` to the person instead of HTTP 500
  (`src/executor-steps.ts:371-374`;
  `../auto-server/src/executor-worker.ts:138-144`) — `guaranteesProblem`,
  whose only caller is the bundle parse (`src/bundle.ts:171`), runs at the
  policy read. The doc-lane render fact and `## doc-parallelism` are fed for
  doc-scoped work. **Enacted by plans/0323** (2026-11-26; completed at its
  review, 2026-11-27): the four, with their code homes and test homes.
  Measured at the enactment: the pack's file grammar was already the config
  read's — its nested grammars and the charter violation were what reached
  the 500; at the review two routes more, the snapshot read's own floor
  render and a template tag the engine cannot read in the project's
  declared text, both answered the same step; the doc-lane fact's thread
  under the executor is the same-tree scoped route over a doc-eligible
  unit, fed to the execute and the verify renders alone;
  `## doc-parallelism` keys on the phase kind, no width existing to feed;
  the wrap-up's obligations ledger is fed from the formulation unit's own
  todo, and its proxy-answer list has no producer under the executor —
  docketed there, not fed.

**Gate:** the census reviewed by the maintainer; A2's goldens regenerated
only where a ruling changed the bytes.

### Stage B — identity

- **B1 — layer identities** in `src/provenance.ts`, the digest home that
  already exists; the unit digest gains its reader or is retired.
  **Enacted by plans/0334** (2026-11-29): `IdentityLayer`,
  `layerIdentity`, `compositionIdentity` — pure digests over handed-in
  resolved texts; the unit digest retired (its reader died with the push
  collect — the write drops, a stored value sheds at the sanitizer).
- **B2 — selection stamps.** The sidecar records the built-ins a project
  selects by name — written by init/amend, one writer — so a later binary can
  compare and name a changed built-in.
  **Enacted by plans/0335** (2026-11-29): the additive `selection` field —
  the standing mode's identity at the materialization, digested by the one
  writer after the files land; `selectionDriftRows` the pure named-drift
  comparison.
- **B3 — the census carries identities** and becomes the ratchet;
  `init --intent` consults the stamp before re-materializing.
  **Enacted by plans/0336** (2026-11-29): the inventory's `identities`
  block (0322's scope amended — the census now pins content too), the init
  consult, and the status drift row.

**Gate:** a project can state which content it runs under, and `status`
names a built-in that changed since it was selected.
**Measured 2026-11-29 — the gate passes:** the sidecar states the content
from the repository alone (bundle name, digest, the mode selection with
its identity); the aged stamp rendered exactly the two changed-built-in
rows on `status`, quiet at fresh and after the consult re-materialized;
the consult named the drift in init's output. Plans/0336 §the stage gate
carries the counts.

### Stage C — the record

- **C1 — todo stamps:** per-layer identities in the formulation todo's field
  block, additive.
- **C2 — the commit trailer** beside `Auto-Stage`, on every coordinator
  commit.
- **C3 — the wire:** `policy` identities on grants and the `ready` menu —
  `docs/protocol.md`, the protocol-doc ratchet, `prompts/executor.md` and its
  ratchet, the wire pins, all in one lockstep.
- **C4 — drift rows** on `status`, `driver-helper` and `fix`.
- **C5 — the P15 amendment** with its register row.

**Gate:** a person can answer "which content produced this unit" from the
repository alone.

### Stage D — one construction

- **D1 — the slot table**, one home (where, the slice measures —
  `src/prompt.ts` is the assembly point today).
- **D2 — one gated exit** for every render, the two ungated ones included.
- **D3 — one context per layer.**
- **D4 — the authority order pinned** from one source.
- **D5 — the prompt library as a render parameter.**
- **D6 — the frozen planning document and the AGENTS.md block** bound by the
  same slots; round grammar taught from its home. (The block's working model
  — 0318's deferred rows — was re-authored under pull by plans/0320, landed
  ahead of this program by the maintainer's decision of 2026-11-26: a text
  change cannot meet this stage's byte-identical gate, so this slice binds
  text that is already true.)

**Gate:** byte-identical goldens — the development convention for
behavior-preserving change — one slot at a time.

### Stage E — evolution and coherence

- **E1 — the per-layer invalidation rules enacted:** the digest-keep keyed
  per layer, the reconstruct stop naming which layer changed.
- **E2 — `sync` extended:** built-in selection drift, overlay drift, retired
  template names.
- **E3 — the bundle as the coherence unit:** a mixed composition is named at
  init, amend and `sync` — detection, P8 — closing 0031's open question 1: a
  mode references no other layer's content; coherence is the bundle's.
  Plans/0333 enacts the shared mode selection check with 0321 A5. It uses
  the mode stamp from the bundle that supplies the selected intent pack.
  [0364](0364-bundle-mode-provenance.md) carries that stamp through
  materialization and sync, including bundles installed from a directory.
- **E4 — retire the push verifier template and its assertions:** [0365](0365-retire-plan-verify.md)
  reserves the `plan-verify` template name and gives older packs a migration
  diagnostic. The live `verify-plan` charter sections still supply their consumers.

**Gate:** a field round run under an upgraded binary, recorded under 0255's
instrument.

## The disposition table

| Residue (source) | Disposition | Stage |
|---|---|---|
| the fix grant without the mode's `exec` notes (`templates/prompts/fix.md`; `renderFix` passes the context) | ruled defect — the block joins | A |
| mode prose outside the executor's write contract (`templates/modes/fix.md:15-16`, `debug.md:16-17`, `pr.md:14-15`) | ruled defect — prose names the executor's surfaces | A |
| a broken pack grammar or a charter violation answering HTTP 500 | ruled defect — `blocked` `config`, actor `person` | A |
| `docLane` and `## doc-parallelism` unfed; the wrap-up without `ledger` or `resolves` | ruled defect — the render facts fed; doc-phase goldens regenerate | A |
| prompt overlays absent from the executor path (`src/config-op.ts:249`, `src/driver-helper.ts:210` the only loaders) | the census settles it; the library as a render parameter | A, D |
| `guaranteesProblem` called only by the bundle parse (`src/bundle.ts:171`) | run at the policy read | A |
| `bundleDigest` read by nothing | the coherence identity's primitive | B |
| `Runtime.todoDigest` read by nothing | the unit layer's identity, or retired — the slice's call | B |
| `init --intent` re-materializing without the stamp (`src/config-op.ts:304-312`) | consults the stamp as `sync` does | B |
| `Floor-Digest` opaque | kept as the idempotence key; per-layer stamps beside it | C |
| commit trailers and `ready.build` carrying no content identity | the trailer and the wire field | C |
| `provenanceNoticeLine` callerless (`src/provenance.ts:257`) | re-homed as the drift row's text, or retired | C |
| retired template names loading silently (`src/template.ts:246-277`) | template-name tombstones | E |
| `plan-verify` asserts pinning a surface no production render evaluates (`templates/bundles/cleanroom/intents/cleanroom.md:328-330`) | retired with the asserts by plans/0365 | E4 |
| `POST /projects` unable to select a bundle (`../auto-server/src/project-creation.ts:134-140`) | the lifecycle's amendment | E |
| `## parallelism` and the `parallel` key with no reader on the pull path | a conscious prune or a re-key to the worktree tier — its own ruling | docketed |
| the regression-lane promise (`_partials.md:106`) beside a production-callerless `ensureRegressionGreen` (`src/regression.ts:335`) | restore the phase-close hold at the transfer operation, or reword — its own ruling (P4: who runs a long lane inside an HTTP operation) | docketed |
| the AGENTS.md block's working model naming retired channels (`src/agents-block.ts:123-185`) | re-authored under pull by plans/0320, ahead of the program; bound as a frame surface by Stage D | 0320 for the text, D for the binding |
| `workOrder` rendering under the default pack (`src/work-order.ts:77`) | rides the work-order module's retirement (0283) | kept |
| m mode under pull: no formulation constructs | the compatibility floor stands (0137 D3) | kept |
| bundles unable to shadow built-in types (`src/phases/custom.ts:202`) | kept — re-voicing rides the pack's slot | kept |

## Premise guard

premises this ruling changes: **plans/0031 D2** (the cross-layer order
"recorded but not implemented" — Stage D declares and pins it; open question
1 closes at Stage E), **plans/0100 D6** (the accepted float — "embedded
prompt templates float because they were never committed project state": the
float stands, its invisibility does not; Stage B's selection stamps and Stage
C's record give floating content an identity in the project, and runtime
layering stays rejected), **plans/0134 D3** (the authority map, "no mechanism
change" with each surface its own teacher — Stage D moves it to a pinned
source; until then it stands as written), **plans/0221 D2** (the formulation
todo as renderer-owned grammar teaching — it stands; Stage D binds its
pack-carried channels through the slot table), **plans/0243 A** (the mode's
injection points — Stage A adds the fix brief), **plans/0281** (the
executor-neutral render defaults — Stage A feeds the facts for which the pull
path has a consumer). Re-read, each standing as written: **0079 §1 and §5**
(the runtime never interprets intent; a scenario is not a work shape),
**0033 D4–D6** (the marker tiers; override precedence per surface),
**0095 D1** (the todo the single input, its precedence block the resolved
record — it becomes the stamped resolved record), **0097 D3** (the frame
driver-owned), **0080 §2 and §3** (the render gate and its single exit —
Stage D completes the exit), **0214 D1** (direction cannot come from content —
the reason ordering is supplied by the build line), **0244 D7** (the mode
files stay prose).

## Residuals

- Ordering across two binaries needs both commits in the tool's history or a
  release stamp in the build line. 0110 D14's no-package-versioning stands;
  the stamp's shape is Stage B's measurement.
- An identity on every wire act costs a digest pass per render. Measured at
  Stage C against the 256 KiB grant bound (0267) and the per-heartbeat menu
  renders.
- A stamp says which content produced a document, not why its author chose
  it. Prose stays the person's.
- The two readings A1 must settle come first; the doc-lane half of A2 waits
  on the second. — Both settled by plans/0322: the delta reaches no floor
  todo, and no grant render sees an overlay; each docketed there for a
  ruling, and the wait is over.
- Bundles stay unable to shadow built-in types.
- Stage D is the program's risk. It is held to byte-identical goldens and
  lands one slot at a time.
- The identity organs the census found disconnected stay disconnected until
  their stage; nothing here licenses a temporary wiring.

---

## To land in INDEX.md with this change (exact row, 6 columns)

    | 0319-prompt-spec-system-direction | the maintainer's direction ruling (2026-11-26), no code: the prompt specification system — intent, mode, phase and round as the high-level skeleton whose core is the construction mechanism, the first three predefined in the tool and the round evolving with the project, combining self-consistently under an intrinsic versioning system; two censuses measured at 8a8abf4f9 — (A) how a prompt is built: the layering real by file and cadence, but three constructions (a live render, the code-assembled planning document, the re-wrap at dispatch), three render exits (two ungated — the close-audit body and the digest index), contexts by accident (mode text always empty, one duty text under three contexts), phase content owned by the pack through an undeclared slot, coherence holding only inside a bundle with no cross-layer authority order in code (0031 D2 "recorded but not implemented", the 0134 map documentation-only and incomplete, the local restatements disagreeing), round grammar taught from three predefined homes; (B) the identity organs present and disconnected — per-file sha256 and a bundleDigest nothing reads, an opaque Floor-Digest, a write-only todoDigest, commit trailers and a build line carrying no content identity, the default pack, five modes, six phase types and every template floating with no digest anywhere, nothing in a committed document saying which content produced it; the principle rationalized — declared layers (frame, intent, mode, phase, round, unit), one home, writer and cadence each, combined through declared slots under one authority order and one gated exit, every layer's resolved content carrying a content-derived identity and every composition's product stating it; identity derived never authored (a version field declined — a second source of truth; ordering supplied by the build line and git history, per 0214 D1); the target system in six parts (model, construction, identity, record, evolution, gates), each extending an existing organ; five gated stages — A the composition census and the hygiene defects it exposes, B identity (layer digests, selection stamps for built-ins chosen by name), C the record (todo stamps, an Auto-Policy trailer, policy on the wire, drift rows — the P15 amendment landing here with the enactment it describes), D one construction (the slot table, a single gated exit, one context per layer, the authority order pinned, the prompt library as a render parameter; byte-identical goldens), E evolution and coherence (invalidation per layer, sync extended, the bundle the coherence unit — 0031's open question 1 closed); the disposition table mapping every measured residue to a stage or to an explicit keep | active-authority | P2, P5, P6, P7, P8, P10, P12, P13, P15, P18, P19, P20, P21 | plans/0319-prompt-spec-system-direction.md (this ruling) + plans/INDEX.md (this row and the amendment pointers on rows 0031, 0100 and 0134) + AGENTS.md (the navigation line) — no code homes | (open — ships with the next release) |
