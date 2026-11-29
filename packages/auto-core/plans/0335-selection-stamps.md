# 0335 — Selection stamps

Stage B2 of [0319](0319-prompt-spec-system-direction.md#stage-b--identity):
the sidecar records the built-ins a project selects by name, with each one's
identity at the selection — so a later binary can digest its own built-ins
for the same names and name which one changed.

Derives P5, P6, P8, P13, and P19. Tier touched is operating.

Premises this ruling changes: none — 0100 D1's sidecar shape extends
additively (P13), the comparison's contract untouched, the three-state
walk byte-identical for sidecars without the new field.

## The ruling

**The sidecar gains an additive `selection` field.** `SelectionStamp` —
the standing mode (`config.mode`, the one other named built-in selection)
with its content identity at the materialization, digested over the
mode's resolved text (the same override resolution `loadModes` applies —
0319's identity rule: the resolved content's identity). The bundle side
of the selection needs no new field: the sidecar's own `bundle` and
`bundleDigest` ARE that selection's record (the materialization is the
selection). Parse tolerance floors the field: a pre-0335 sidecar parses
unchanged; a malformed selection fails the whole parse into the existing
unstamped floor (report-only — the pack stays loadable).

**One writer.** `materializeIntentBundle` — the function init and amend
both reach for every materialization — is the selection record's only
writer; the caller names the mode, the writer digests the resolved text
itself. The digest happens inside the writer, after the bundle's files
land and before the sidecar writes: a bundle-supplied mode (e.g.
`faithful`'s own mode stamp) resolves to its landed overlay file, which
does not exist before the materialization runs — the caller-side digest
this slice first drafted stamped the pre-materialization tree and refused
every bundle-supplied mode. The landed order is also the honest "at
selection" state: the identity is of exactly what the materialized tree
now governs with. A mode that passed the registered check but still
resolves to no text fails the materialization loudly (P12 — never a
stamp over nothing).

**The named-drift comparison.** `selectionDriftRows` — pure, texts handed
in (the module's own discipline): the running binary re-digests its
managed set for the selected bundle name and its resolved mode text for
the selected mode name; each row names the built-in by its selection name
(`intent bundle "cleanroom"`, `mode "migrate"`), never a digest (P7 —
grammars and names, the deltas the messages tell). An unresolvable
selection contributes no row — the quiet floor, never a guess; a
pre-0335 stamp names no mode row (no record, not a false "unchanged").
Detection state only (P8): the rows are what status renders and sync
teaches — that wiring is B3's slice, with the census's carried identities.

**The scoping recorded.** A default-only project (no `--intent`) selects
no bundle by name (`config.intent` stays absent — 0079's own rule) and
materializes no sidecar; its built-in content states through the running
binary's embedded defaults, and the selection stamp begins with the first
named selection. The gate's "a project can state which content it runs
under" is measured (B3) over named-selection projects.

## Category scope

| Home | Disposition |
| --- | --- |
| `src/provenance.ts` | `SelectionStamp`, the stamp builders'/render's/parse's additive selection handling, `selectionDriftRows`. |
| `src/mode.ts` | `resolvedModeText` — the resolved raw text of one registered mode (overlay precedence, built-in floor), undefined when nothing resolves. |
| `src/bundle.ts` | `materializeIntentBundle` names the selection, digests the resolved mode text after the files land, writes it into the sidecar — the one writer. |
| `src/config-op.ts` | The init/amend materialization names the standing mode; no digest at the call site. |
| `test/provenance.test.ts` | The additive round-trip, the pre-0335 floor, the malformed-parse refusal, the drift rows' naming and quiet floors. |
| `test/bundle.test.ts` | The materialization writes the selection when the caller names a mode; omits the field when it does not; the identity is the landed text's. |

## Measurement

The core suite passed 1,828 tests (1,824 + 4 new), the CLI 141 and the
daemon 129 — all green after the writer-side fix; the first draft's
caller-side digest broke four CLI sync fixtures and nine daemon fixtures
(`init --intent faithful` refused: the bundle-supplied mode has no
pre-materialization text) — the ordering the slice's own first measurement
caught, ruled above.
