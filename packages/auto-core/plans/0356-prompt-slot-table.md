# 0356 — Prompt slot table

Stage D1 of [0319](0319-prompt-spec-system-direction.md#stage-d--one-construction).

## Category scope

Derives: P5 and P15 (operating) through one home for the prompts' content
providers and their consumers. Derives P10 and P19 (operating) through the
comparison of rendered bytes, refusals and binding traces. Derives P14 and
P21 (operating) through a table used by the existing render paths with
their established inputs and no new render engine.

The providers are shared by the template-facing `src/prompt.ts`, the
formulation todo in `src/prompt-plan.ts`, and the synthesis assembly in
`src/executor-steps.ts` and `src/formulate-synthesis.ts`. The table lives
in `src/prompt-slots.ts` in the intent domain. This lets the formulation
and synthesis consumers share a provider without depending on either
assembly. The charter's policy lookup still lives in
`src/intent/guarantees.ts`, and `src/phases/registry.ts` supplies the
partial name for the default plan-duty provider.

Premises this ruling changes: 0319's undeclared binding seats and 0080 §4's
inline assembly of the duty fallback. The duty order in 0080 §4, the
renderer-owned document teaching in 0221 D2, the mode inputs in 0243 A,
and the synthesis inputs in 0281 retain their standing rules.

## Bindings

The table records a shipped template and its context key, a partial and
its key, or a formulation document block. Each resolver expresses the
provider lookup and pre-render context. In particular:

- The plan-duty slot tries the phase file, then the active pack's
  `dutiesRef` subsection, then the effective `plan-duties-<ref>` partial.
  The todo passes `phaseName` and optional `delta`. Synthesis passes only
  `phaseName`. Decomposition retains its separate duty slot, with its
  own file and pack providers under the task context.
- Self-check, process references, report form, audit scope, verdict and
  repair text retain the task base context. Question rules receive the
  completed prompt context with the ask flag, marker formats and caller
  overrides. The optional handover acceptance text sees only
  `acceptance`. Precedence, mode notes and the pack's round and
  parallelism guidance render under an empty context.
- The plan charter is carried as text in the synthesis brief and the
  formulation todo's Acceptance. The unit block and synthesis sources
  likewise carry text rather than re-rendering embedded document tags.
  The wrap-up ledger still arrives as the unit's own document excerpt.
  Park release, the digest index and the close-audit body interpolate
  their existing facts directly into the selected frame.

The table accounts for the existing policy bindings. D2 takes up the
render exits, D3 the context unification, D4 the authority statement, D5
the render library parameter, and D6 the document block assembly and the
`AGENTS.md` guidance. Registered templates and overlays still receive
the context keys that the built-in templates leave unread.

## Evidence

Starting at `4d5f2a86a`, captured a SHA-256 fingerprint of each census
output or refusal, including the generated `AGENTS.md` block. The 1,500
fingerprints compared equal in order after the slot moves, including
300 refused renders. The committed composition census inventory and
prompt goldens held their existing values. The census now also checks
that each declared template and partial consumer reads its recorded key.
