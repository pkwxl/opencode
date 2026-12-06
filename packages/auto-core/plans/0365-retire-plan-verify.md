# 0365 — Retire the plan verifier template

Stage E4 of [0319](0319-prompt-spec-system-direction.md#stage-e--evolution-and-coherence).

## Category scope

Derives P5 and P13 (operating) through the existing prompt name tombstones.
Derives P8 and P12 (operating) through the migration diagnostic at the pack
read, and P15 and P21 (operating) through the charter's live consumers and
retirement of a template with no production caller. Derives P19 (operating)
through the production reference search, composition census, and upgrade tests.

Premises this ruling changes are 0080 §5's verifier template and 0121 wave 2's
assertions on that template. 0314 already retired the push verifier. 0097
and 0281 still govern the per-phase charter and its use by synthesis.
0363 still governs retired template names, overlay diagnostics, and sync.

## Decision

The only remaining render of the `plan-verify` template was a test that
assembled a stand-in for the retired verifier. The template, its output
markers, that test render, and the three assertions that only it evaluated
retire together. The template name is reserved against rendering, overlay
loading, and registration. Sync lists any overlay at that name.

The executor's policy read reports a configuration stop when a pack still
carries a `plan-verify` assertion. Sync fast-forwards a managed, unedited pack.
For project-edited packs, remove the retired assertions from `### asserts`.
Keep the `### verify-plan` and `### verify-plan-<phase>` charter sections
used by the pull workflow.

## Verification

Core, CLI, and daemon typechecked. Core passed 2,019 tests. The CLI
passed 143 with one opt-in skip, and the daemon passed 149.

The bundle self-ratchet checks the surviving assertions through their
existing renders. The executor tests the migration diagnostic in both the
menu and claim. The sync tests cover unedited pack upgrades, preservation of
edited packs, and the overlay tombstone. The census changes only the
cleanroom intent and composition digests. A comparison against the prior
pack shows that only the three assertion lines were removed.

The compiled daemon reported the configuration stop on a disposable
project carrying the exact previous cleanroom pack. Compiled CLI sync
upgraded the pack, and the restarted daemon issued an execute grant under
cleanroom mode. A separate disposable open round completed execution,
verification, close audit, and final transfer with a clean Git tree.

The broader Stage E gate remains open for an adoption-site round under the
upgraded binary, recorded under 0255.

<!-- auto: eof -->
