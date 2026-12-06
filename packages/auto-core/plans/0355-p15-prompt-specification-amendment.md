# 0355 — P15 prompt specification amendment

Stage C5 of [0319](0319-prompt-spec-system-direction.md#stage-c--the-record).

## Category scope

Amends: P15 (Tier II, operating), as of design release v0.5.0. The prompt
specification combines frame, intent, mode, phase, round and unit through
declared slots under one authority order. Each resolved layer has a
content-derived identity, and each composition records the identities of
the layers it resolved. Derives the repository evidence from P18 (plain
files and Git history) and P19 (read the records at the committed tree).

The ruling changes P15 in [the constitution](../docs/principles.md#p15--policy-is-data-renderers-assemble-governance-text-stays-pinned-in-committed-state)
and adds its row to [the mid-cycle amendment register](../docs/releases.md#the-mid-cycle-amendment-register-0225).
The constitution and release documentation pins cover the new letter and
the historical consumption of the previous register. The amendment ships
with the next cut.

Premises this ruling changes (in letter): 0100 D6. The embedded frame may
vary between builds, and its content identity is now recorded. The ban on
runtime bundle layering and the pin on materialized governance text still
apply. The renderer-owned boundary from 0221 and the mid-cycle procedure
from 0225 D6 still apply.

## Stage C gate

The policy identity home is `src/policy-identity.ts`. The formulation todo
records its construction (0351). The coordinator's commit records the grant
as it stood at claim (0352). A person can inspect the todo at the commit with
`git show <commit>:docs/<unit>/todo.md` and the grant record with
`git show -s --format=%B <commit>`.

The synthesize fixture in `test/policy-trailer.test.ts` reads both from
the same commit. The todo's `Policy-Mode` identifies the mode used in its
construction. The trailer identifies the synthesize grant, which resolves
no mode. The two frames differ, and the round identity agrees. The execute
fixture also verifies that a mode edit between claim and landing leaves the
claimed mode identity in the share's Git trailer.

These records answer which layer identities produced the unit and which
ones governed the grant. A digest can verify candidate source text.
Recovering the exact bytes of a built-in requires the source for the
corresponding tool revision. Legacy unstamped records carry no such
evidence. The wire record (0353) and the drift findings (0354) serve live
inspection. The shared slot table, render exit and authority order are
Stage D's implementation work.
