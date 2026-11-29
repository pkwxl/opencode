# 0336 — Census identities, the init consult, and the status drift row

Stage B3 of [0319](0319-prompt-spec-system-direction.md#stage-b--identity):
the census carries identities and becomes the ratchet; `init --intent`
consults the stamp before re-materializing; `status` names a built-in that
changed since it was selected.

Derives P7, P8, P13, P15, and P19. Tier touched is operating.

Premises this ruling changes: 0322's inventory scope. The composition
census's committed inventory pinned structure — which sections bind, under
which context keys — never wording; with this slice it also pins the
carried identities, so a wording change moves the identity rows (the
ratchet sees the content change as such) while a pure re-composition moves
only the structure rows. The regeneration rule extends accordingly: the
`UPDATE_GOLDEN=1` diff is reviewed as the composition or content change it
is.

## The ruling

**The census carries identities.** Each built-in combination's `Combo`
gains its identity: per layer (`intent`, `mode`, `phase` — the layers the
census resolves), a digest over the layer's bound sections' (id, content
identity) pairs in id order; the composition identity
(`compositionIdentity`, 0334's primitive) over the ordered
(layer, layer-digest) pairs. The order is supplied by the census — section
ids and layer names sorted, never canonicalized away (0334's rule: the
pairs one artifact actually bound). The inventory's new `identities`
block pins them beside the structure rows. A section is not a layer, so
the per-layer digest is the raw sha over the section pairs —
`compositionIdentity` reserved for the layer pairs at the top.

**`init --intent` consults the stamp.** Before a re-materialization, an
existing sidecar naming the same bundle is read and the incoming bundle's
digest compared; a change is named in the init output (`ℹ … the built-in
changed since this project selected it — materializing the current bytes;
person-edited files stay untouched`). The consult is the person's
informed moment and nothing more: idempotent re-init stays, no refusal
(P8 — detection where it happens; P10 — the byte-identical floor is every
consult-quiet path). A different bundle name is a fresh selection, not a
drift — no line.

**The status drift row.** `selectionDrift` (the read side over the
sidecar, the running binary's managed set, and the resolved mode text)
feeds `status`'s existing provenance block: one `⚠` line per changed
built-in, named by its selection name, the remedy sync's own — the stage
gate's "status names a built-in that changed since it was selected".
Empty on every floor: no sidecar, an unparsable one, an unresolvable
bundle, a pre-0335 stamp.

## The stage gate, measured

Measured 2026-11-29 on a throwaway real project through the development
CLI (the merged snapshot predates this slice — the measurement runs the
code the stage gate gates):

- A project states which content it runs under: the sidecar at
  `.opencode/auto/provenance.json` names `bundle: "faithful"`,
  `bundleDigest: 06325ee3…`, and the selection `mode: "faithful"`,
  `modeIdentity: 4b18c11c…` — from the repository alone, no tool needed.
- `status` names a changed built-in: the aged stamp (the selection's
  identities hand-moved, as an older binary's would differ) rendered
  exactly two rows — `⚠ intent bundle "faithful" changed since it was
  selected…` and `⚠ mode "faithful" changed since it was selected…` — and
  rendered none on the fresh project; after the consult re-materialized,
  quiet again.
- The consult: `init --intent faithful` over the aged stamp printed the
  `ℹ` line and materialized the current bytes.

**Stage B's gate: passes.** The direction doc's Stage B section records
the state; Stage C (the record — todo stamps, the commit trailer, the
wire) consumes these identities next.

## Category scope

| Home | Disposition |
| --- | --- |
| `test/helpers/census.ts` | `Combo.identity` — the per-layer digests and the composition identity over the bound section pairs; the census supplies the order. |
| `test/composition-census.test.ts` | The inventory's `identities` block, serialized per combination beside the structure rows. |
| `test/golden/composition-census.inventory.json` | Regenerated: the identities pinned (the content ratchet). |
| `src/bundle.ts` | `selectionDrift` — the read side over sidecar/binary/mode text. |
| `src/status.ts` | The provenance block renders one `⚠` per changed built-in, the remedy sync's own. |
| `src/config-op.ts` | The init consult: the same-name sidecar read before re-materialization, the drift named, never a refusal. |
| `../auto/test/e2e.test.ts` | The aged-selection fixture: both drift rows on status, the consult line on re-init, quiet after. |

## Measurement

The core suite passed 1,828 tests, the CLI 142 (141 + 1 new), the daemon
129 — all green. The gate measured as above; the census suites (matrix +
path witnesses) green with the regenerated golden, the identity rows
reviewed as the content-pinning change 0322's amended scope makes them.
