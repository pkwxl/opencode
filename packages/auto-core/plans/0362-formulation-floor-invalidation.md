# 0362 — Formulation floor invalidation

Stage E1 of [0319](0319-prompt-spec-system-direction.md#stage-e--evolution-and-coherence).

## Category scope

Derives P2 (constitutional), P8 and P20 (operating) through the person's
transfer boundary, the named reconstruction review and the existing active
work guards. Derives P5, P6 and P15 (operating) through one comparison of the
formulation todo's recorded and live layer identities. Derives P10 (operating)
through reuse of the existing digest check for unstamped todos, and P19
(operating) through tests that compare the stored bytes and commit history.

Premises this ruling changes are 0097 D6, 0205 D3 and 0351's digest-keep
decision. The floor digest still covers the rendered input and fixed prefix.
The digest now has a second check when the todo carries policy identities.
0354's read-only drift findings and live lease comparison continue to apply.

## Decision

At transfer, an intent, mode, phase or round identity change invalidates a
standing floor, including the addition or removal of a resolved layer.
Frame identity drift alone leaves a matching floor digest reusable.
Changes to the rendered floor continue to be checked through the existing
digest, which also covers material outside the policy stamps, such as the
prefix and numbering. An unstamped todo uses that digest alone, including
its existing fallback for an older runtime record. A kept todo retains its
bytes and stamps. Explicit resynthesis still bypasses the reuse check.

A reconstruction writes the current floor under the same formulation unit
and reports detected policy changes in authority order. The daemon includes
that line in the successful transfer reply and in the operation journal.
The existing run lock and in-progress guard protect claimed work.

## Evidence

An edit to a mode's execution text leaves the floor digest unchanged but
rebuilds a synthesized todo and makes synthesis claimable again. The
previous synthesized bytes remain available in Git. The tests also cover
frame drift with a matching digest, unstamped todos, and an in-progress
formulation. A daemon test asserts that the round layer is named in the
transfer reply and that the next transfer keeps the new floor.

Typechecks passed in core, server and CLI. Core passed 2,016 tests,
server passed 149, and CLI passed 141 with one opt-in test skipped.

<!-- auto: eof -->
