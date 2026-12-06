# 0364 — Bundle mode provenance

Stage E3 of [0319](0319-prompt-spec-system-direction.md#stage-e--evolution-and-coherence).

## Category scope

Bundle coherence at the person's selection and upgrade boundaries.
Derives P2, P8 and P12 (operating) through advisory diagnostics at those
boundaries. Derives P5, P6, P10 and P15 (operating) through the existing
bundle manifest, provenance sidecar and shared comparison. Derives P13
(operating) through the additive sidecar field and P19 (operating) through
the configuration, sync and roadmap tests.

Premises this ruling changes: 0333's directory-bundle limit and 0100
D1 and D5's sidecar contents. The selection record from 0335 still
describes the selected mode's resolved text. The sync plan and its
stamp-last application from 0363 still govern writes.

| Home | Disposition |
| --- | --- |
| Bundle parser and provenance | Materialization records the parsed bundle mode in `bundleMode`. A null records a bundle without a mode recommendation. An omitted field is the legacy format. |
| Init, amend, and roadmap review and release | Compare with the parsed install source or the materialized bundle for the active intent. Older projects use a matching named bundle definition when available. |
| Sync | Compare with the incoming recommendation for the active intent when the bundle resolves. If its source is unavailable, report from matching provenance. A recommendation change can update the sidecar alone. |
| Prompt rendering, config and wire schemas | Rendering continues to load each layer independently from the selected surfaces. The recommendation is advisory and lives in provenance. |
| Tests | The CLI exercises a directory bundle through init, amend, and a read-only sync after removal of the source. Changing the active intent clears that bundle's warning. Core exercises analysis release and a manifest-only sync update. |

## Decision

The bundle owns the mode recommendation. The composition keeps the mode
the person selected. This closes 0031's first open question: mode prose
references no other prompt layer. Runtime composition continues to use
the materialized intent, mode and phase files.

The managed-file digest still measures managed file bytes. A manifest-only
recommendation change is reported by name, and applying it updates
`bundleMode` in the sidecar. Legacy sidecars remain readable. A legacy
directory bundle whose source is unavailable has no recoverable mode
recommendation, since a manifest can override the bundled mode file name.

## Verification

All three packages typechecked. Core passed 2,020 tests, CLI passed 143
with one opt-in skip, and the daemon passed 149. The compiled daemon
also completed the open-round fixture with separate producer and verifier
tokens, including close audit and final transfer to a clean, closed
round. This was a disposable test project. The Stage E adoption-site
round under 0255's field instrument is still open.

<!-- auto: eof -->
