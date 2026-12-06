# 0360 — Project prompt library

Stage D5 of [0319](0319-prompt-spec-system-direction.md#stage-d--one-construction).

## Category scope

Derives P5 and P14 (operating) through one library resolution per
composition and explicit inputs to the engine and slot bindings. Derives
P15 (operating) through frame identities based on the text the engine read.
Derives P12 (operating) through the existing configuration and construction
refusals for invalid overlays. Derives P10 and P19 (operating) through
byte comparisons and production-path tests.

Premises this ruling changes are 0322's second reading, 0323's
process-library validation, and 0351's partial-text lookup after the
render. The tier-1 markers and overlay precedence in 0033 still apply.

## Decision

A project's prompt facts carry the effective templates and shared partials
resolved for its directory. The project overlay takes precedence over shell
registrations and embedded text. Template lookup, inline layer text and
nested partials use the same library. The capped digest index and the
close-audit body use the library of their enclosing construction. Config
operations validate the target library, and every later composition reads
the target's current files.

The render events carry each partial's resolved text alongside its name.
The frame identity derives from those reads and the template text, keeping
the first read of each name. This lets overlapping project reads use their
own content and ties the stamp to the rendered bytes when a file changes.
The coordinator retains the record it booked at the claim.

## Evidence

All 1,500 built-in census output and refusal fingerprints match
`637914fb1`. The inventory and prompt goldens match. The production-path
tests cover overlapping grant and floor reads, invalid overlays and repair,
the capped digest index, close-audit assertions and live lease frame drift.
Typechecks passed in core, server and CLI. Core passed 2,015 tests,
the server passed 149, and the CLI passed 141 with one opt-in test skipped.

<!-- auto: eof -->
