# 0334 — Layer identities and the unit digest's retirement

Stage B1 of [0319](0319-prompt-spec-system-direction.md#stage-b--identity):
the per-layer content identities land in the digest home that already
exists, and the write-only unit digest retires.

Derives P5, P6, P13, and P21. Tier touched is operating.

Premises this ruling changes: 0171 D6. The landed-todo digest's collect
comparison was a push-session check — the pull protocol's formulation
collect deliberately did not rebuild it (0317's P21 note naming it among
the two checks with no window on the protocol), which left the recorded
field with no reader. The durable half of 0171 D6 stands: the landed
todo's own committed `Floor-Digest:` field remains the digest's durable
home for the floor-assembly identity, read by transfer's preservation
check and the synthesize settlement.

## The ruling

**Layer identities home at `src/provenance.ts`.** The module already owned
the sidecar's sha256 (`sha256Text`); the identity rule's two primitives
join it as pure functions — `layerIdentity` (a sha256 hex over a layer's
resolved text) and `compositionIdentity` (a sha256 hex over the ordered
`(layer, identity)` pairs one artifact bound, the order supplied by the
caller, never canonicalized). The `IdentityLayer` vocabulary names the six
layers 0319's identity section enumerates — `frame`, `intent`, `mode`,
`phase`, `round`, `unit` — frozen additive-only (P13); Stage D's slot
table names the same six. Identity is derived, never authored: no version
field enters any content grammar (P5 — an authored version is a second
source of truth that can disagree with the content it labels; P6 —
derived state re-derives from durable evidence and persists nothing new).
Resolution stays above; these functions stay pure like the rest of the
file, the resolved texts handed in. The consumers arrive with their own
slices: the selection stamps (B2), the census's carried identities (B3),
the record stamps (Stage C). Nothing constructs an identity yet — the
primitives land where the design pins them so the later slices compose
the vocabulary instead of re-deciding it (P21's boundary: the design
ordered this home, the consumers are docketed, the reservation is
recorded, no mechanism is half-built).

**The unit digest retires.** `Runtime.todoDigest` — the landed-todo
digest recorded on every formulation construction — had exactly one
reader, the push collect's landed-todo comparison; 0317 retired the push
session layer and its collect deliberately did not rebuild that check
(the landing fence excludes the unit's own todo, so an edit is an
out-of-scope never-set row — a stronger, grammar-level answer to the same
concern). The write-only field is the "gains its reader or is retired"
arm's retirement: the write drops, the type field drops, and a stored
value sheds at `sanitizedRuntime` — the one home every consumer loads
through — so the registry converges to the field's absence on the
entry's next rewrite (P6: runtime state converges to what has readers;
P13: the retirement is recorded where the field lived, never a silent
dual meaning). Existing sidecar-era `.auto/units.json` files with the
field read correctly immediately; the bytes move out at the entry's next
driver write.

## Category scope

| Home | Disposition |
| --- | --- |
| `src/provenance.ts` | The identity home: `IdentityLayer`, `layerIdentity`, `compositionIdentity` — pure digests, the resolved texts handed in. |
| `src/tasks.ts` | The `Runtime` type loses `todoDigest`; `todoDigest()` and `recordTodoDigest()` are removed; `sanitizedRuntime` strips a stored value (the convergent tombstone). |
| `src/formulate.ts` | The two `recordTodoDigest` calls and the 0171 D6 comment drop; the construction path is otherwise untouched. |
| `test/provenance.test.ts` | The identity primitives: content-addressing, determinism, order-supplied composition, per-layer anchoring. |
| `test/tasks.test.ts` | A stored `todoDigest` sheds at the load and the next write persists its absence. |

## Measurement

The core suite passed 1,824 tests (1,820 + 4 new), the CLI and daemon
suites untouched by the slice and green at the previous counts. The
retirement's field-level behavior is covered by the strip test; the
identity primitives by the three provenance cases. Stage B's gate (a
project can state which content it runs under, and `status` names a
changed built-in) waits on B2 and B3, which consume these primitives.
