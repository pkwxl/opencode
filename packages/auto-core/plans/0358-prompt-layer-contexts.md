# 0358 — Prompt layer contexts

Stage D3 of [0319](0319-prompt-spec-system-direction.md#stage-d--one-construction).

## Category scope

Derives P5 and P15 (operating) through a shared context contract at the
slot bindings. Derives P14 (operating) through typed facts passed to the
bindings. Derives P10 and P19 (operating) through byte comparisons and the
composition census.

Premises this ruling changes: 0319 D3 and 0356's caller-assembled phase
duty contexts. The provider tiers of 0080 §4 and the delta condition of
0244 D7 still apply. Synthesis keeps the input set established by 0281.

## Decision

The slot table owns the context for rendering phase duties. Formulation and
synthesis supply the resolved phase entry. The slot supplies `phaseName`
from that entry, with `delta` present only in a composition that includes
the measured-delta block. The decompose binding uses the same phase name
and keeps the task variables available to existing phase files and packs.

Intent's task hooks read the typed task context assembled once per call.
Its question hooks read the session context, including the caller's frame
variables and overrides. Handover acceptance receives its path from the
handover binding. Mode notes, static intent guidance and standalone frame
partials render without input variables. Registered frame templates retain
their own input keys. Round sources and unit text enter as data.

## Evidence

All 1,500 output and refusal fingerprints matched the baseline at
`37efe848f`, including the generated AGENTS.md blocks. The checked-in
census inventory and prompt goldens matched. The custom phase test
exercises the entry's display name, the optional delta and the absence of
task variables when rendering plan duties.

<!-- auto: eof -->
