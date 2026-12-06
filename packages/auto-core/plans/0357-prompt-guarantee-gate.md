# 0357 — Shared prompt guarantee gate

Stage D2 of [0319](0319-prompt-spec-system-direction.md#stage-d--one-construction).

## Category scope

Derives: P5 and P15 (operating) through one home for evaluating the active
intent pack's prompt assertions. Derives P14 (operating) through a prompt
rendering entry that takes resolved policy and render inputs from the
caller. Derives P10 and P19 (operating) through the golden and census
comparisons. Derives P12 (operating) through named refusals before a
close-audit construction writes or a synthesis settlement judges a reply.

Premises this ruling changes: 0319 D2 and 0322's finding of two ungated
template renders, and the separate implementation of the Scope check in
0095 D4. The Scope and its legacy `phase-plan` assertion key keep the
meaning established by 0095. The rules for evaluating literals and the
scope of the gate in 0080 §§2–3 and §8 still apply.

## Decision

`renderPromptTemplate` is the registered-template exit in `src/prompt.ts`.
It renders the selected template and passes the result to `gatePrompt`.
Ordinary session prompts complete their context as before. Formulation
hands its assembled Scope to the same gate under `phase-plan`. Component
text and partials supply the compositions that the gate checks.

The digest index uses the active formulation pack and the phase for which
the digest is prepared. The close-audit body uses the project's active
pack and the terminal phase in which the unit will land. Both pass their
phase tag to the gate separately from the template context. This lets a
qualified assertion apply without changing what an existing overlay
renders. The audit checks the full body before splitting it into task
sections or removing a stale handover. A digest index assertion refusal
surfaces through the executor's configuration block, the floor
construction's failure result or the person's synthesis settlement
refusal, according to the entry point.

## Evidence

The 1,468 engine-render outcomes captured by the composition census had
matching fingerprints before and after the change, including rendered
text and refusal messages. The census inventory and prompt goldens also
matched. The import-direction test pins the engine's registered-template
caller. The close-audit and synthesis tests exercise matching and
nonmatching phase qualifiers and verify the construction and settlement
refusals.

<!-- auto: eof -->
