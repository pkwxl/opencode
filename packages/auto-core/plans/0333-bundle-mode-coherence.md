# 0333 — Bundle mode coherence at selection

Stage A5 of [0321](0321-target-directory-surfaces-direction.md) and the
shared mode selection check of
[0319 E3](0319-prompt-spec-system-direction.md#stage-e--evolution-and-coherence).

Derives P2, P5, P6, P8, P10, P15, and P19. Tier touched is operating.

Premises this ruling changes: 0079 §3, 0100 D6, and 0332. The bundle's
stamp still supplies the init default and init keeps its explicit
override. Boundary diagnostics now name a difference in the selection.
The roadmap and index retain their existing selection and record rules.

## Category scope

| Home | Disposition |
| --- | --- |
| `src/bundle.ts` | Compare the selected mode with the bundle's mode stamp. An explicit manifest stamp takes precedence over the bundled mode file name. A bundle with no stamp makes no mode claim. |
| `src/config-op.ts` and `src/sync.ts` | Report a standing mismatch at init, amend, and sync, including a sync with every materialized file current. A provenance stamp still enables sync when config is unreadable. |
| `src/roadmap.ts`, `src/clarify.ts`, `src/driver-helper.ts`, and `src/plan.ts` | Review explicit choices in the analysis and report the selected line when a round opens. The warning identifies the document, round, selected mode, and bundle's mode. |
| `src/transfer.ts`, `../auto-server/src/ops.ts`, and `../auto/src/index.ts` | Carry the selected intent into the shared checks and surface the result through the existing output. |
| Tests | Analysis review and release distinguish a mismatched line, a matching one, and a line with no mode. The two-round transfer fixture exercises hand release and pinning. The CLI fixture checks successful init, amend, and no-op sync with a standing mismatch. |

Named checks use built-in and shell-registered bundle definitions. Init
also has the parsed definition when installing a bundle from a directory.
Later checks need a resolvable definition to know the stamp. For an
unregistered directory bundle, the existing provenance sidecar records
file digests and the bundle name. That evidence cannot recover a manifest
override. The check makes no comparison in that case.

Findings are advisory. The round index records the declared mode, and
prompt rendering still uses the project's materialized files. The check
adds no persistent fields.

All three packages typechecked. The core suite passed 1,820 tests, the
CLI passed 140 with one opt-in skip, and the daemon passed 129. The
two-round fixture covers the selection and render path. The Stage A
field gate passed on 2026-11-29 — measured on the person's real target
under the merged binary (plans/0321 Stage A's recorded measurement: two
consecutive rounds under two modes, no amend, the line-edit render
byte-identical).
