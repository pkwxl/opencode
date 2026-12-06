# 0363 — Sync prompt drift

Stage E2 of [0319](0319-prompt-spec-system-direction.md#stage-e--evolution-and-coherence).

## Category scope

Derives P2 (constitutional) and P8 (operating) through the explicit sync
plan and apply boundary. Derives P5, P6 and P15 (operating) through the
existing provenance stamp, mode resolver and prompt library. Derives P10
and P12 (operating) through byte comparisons and review lines on plans
without managed writes. Derives P13 (operating) through the retired name
refusals and P19 (operating) through the core and CLI tests.

Premises this ruling changes are 0100 D4–D5's stamp rewrite, 0335's selection
writer, 0336's sync remedy and the residual in 0351. The extension rules
of 0033 and the project-library resolution of 0360 still apply to live
names and project-defined names.

## Decision

Sync shows changed bundle and mode selections by name. It carries the mode
selection through a bundle upgrade and can refresh it with a stamp-only
write. A refresh uses the built-in mode or the exact bundle-managed bytes
that will resolve after apply. A person-edited or unresolved mode retains
its previous selection. Older stamps without a mode selection remain
readable, and sync derives no historical selection for them.

Project prompt overlays are compared to the running shell's base library
using the loader's text normalization. A changed template or partial
section is a review item. Custom names and new sections have no base for
comparison. Sync reports retired files and leaves all prompt overlays
under the person's control. A retired name refuses overlay loading,
registration and explicit rendering. The registry covers deleted built-in
template names in the core's history and excludes names that have since
returned to the current registry.

Dry-run prints the findings even when a project has no materialized bundle
or the bundle is current. Its exit status continues to reflect planned
writes. The stamp remains the last write on apply.

## Evidence

The CLI fixture ages a built-in mode digest on an otherwise current
bundle. Dry-run returns 1 and preserves the stamp. Apply restores the
current stamp, and a second dry-run returns 0 while still listing the
project's prompt overrides. A bundle upgrade stamps the mode bytes it
writes and retains the previous selection for a person-edited mode.
A project with no bundle reports the changed template, changed partial
and retired file. The tombstone set matches the 30 deleted built-in
names that are absent from the current registry.

Typechecks passed in core, server and CLI. Core passed 2,018 tests,
server passed 149, and CLI passed 142 with one opt-in test skipped.

<!-- auto: eof -->
