// Policy identity (plans/0319 Stage C1, plans/0351; Stage C2, plans/0352):
// the one production home of a composition's per-layer resolution — which
// resolved text each of the six layers contributed — and of the record of
// their identities. The prompt specification's identity rule (plans/0319,
// "Identity is content-derived; ordering is supplied"; the primitives in
// src/provenance.ts, plans/0334): every layer's RESOLVED content has a
// content identity, a sha256 over its text; a composition identity digests
// the ordered (layer, identity) pairs one artifact actually bound. Identity
// is derived, never authored — no version field enters any content grammar
// (P5, P6). The digest home stays pure (the resolved texts handed in); the
// resolution is this module's, one home so no call site resolves a layer for
// itself (P5) and the Stage C slices compose what stands here rather than
// re-deciding it: the todo's field stamps (C1) and the coordinator commit's
// trailer lines (C2) render one vocabulary from here, and the wire's
// `policy` field (C3, plans/0353) carries this module's record itself — the
// coordinator's menu rows and the daemon's serializer pass the grant's own
// object through untouched. C4 compares the record with live content here.
//
// What a layer's text is (0319's list, ruled for the record in plans/0351):
//
//   frame   the prompt-library texts the composition read through the engine
//           — every partial it reached and every template it rendered, each
//           under its name, in read order (the engine alone knows which they
//           were: `frameTextsOf` over the events `collectRenders` returned);
//           the library's EFFECTIVE texts — built-in, registration or the
//           loaded overlay, whatever the render read.
//   intent  the resolved pack file, whole (src/intent/load.ts
//           resolvedIntentText — the overlay wins over the built-in).
//   mode    the resolved mode file, whole (src/mode.ts resolvedModeText —
//           the sidecar's selection stamp digests the same text, plans/0335).
//   phase   the project type's file, or a built-in's canonical entry text
//           (src/phases/custom.ts resolvedPhaseTypeText).
//   round   the source documents the composition bound, per document (a
//           file's bytes by path; a derived text as handed), in binding
//           order — the layer absent when any bound document cannot be read
//           back (never a shorter list, never a throw).
//   unit    the unit's own document, as the composition handed it. Never
//           the formulation todo's own stamp: a document cannot carry its
//           own digest (plans/0351 — the todo says nothing of `unit`); a
//           grant's composition hands the unit's body to its prompt, so the
//           record a grant's commits carry names it (plans/0352).
//
// A layer that resolved nothing carries no identity: absent from the record,
// never a digest of nothing and never a guess (P12) — one rule for every
// layer, a document that cannot be read back the same as a name that
// resolves to nothing. The record this module
// builds is the durable form — the per-layer identities keyed by layer; the
// composition identity is derived from them on demand (`compositionOf`),
// never a second stored value (P6). The todo's field grammar lives here too
// (`Policy-<Layer>:`), so the document and every later carrier render one
// vocabulary.
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { resolvedPhaseTypeText } from "./phases/custom"
import type { PhaseTypeEntry } from "./phases/registry"
import { resolvedIntentText } from "./intent/load"
import { resolvedModeText } from "./mode"
import { boundTextsIdentity, compositionIdentity, layerIdentity, type IdentityLayer } from "./provenance"
import { resolvedPartialText, type RenderEvent } from "./template"

// One bound text: its source id under the layer, and the resolved text. A
// layer of several texts (the frame, the round) composes these.
export type BoundText = readonly [id: string, text: string]

// The binding order of the six layers — the order every composition identity
// is derived in and the todo's stamps render in: the direction's own (the
// layer table of plans/0319 — the frame beneath, the specification layers,
// the unit the product at the end). Supplied here, never an accident of
// object iteration (0334's rule: the pairs as bound). The annotation is the
// compile-time witness that the order names every layer of the vocabulary —
// a layer added to IdentityLayer without its place here fails the build.
const order = ["frame", "intent", "mode", "phase", "round", "unit"] as const
type EveryLayer<T extends readonly IdentityLayer[]> = IdentityLayer extends T[number] ? T : never
export const LAYER_ORDER: EveryLayer<typeof order> = order

// The record of a composition: each layer's content identity, a layer absent
// exactly when its text could not be resolved.
export type PolicyRecord = Readonly<{ layers: Readonly<Partial<Record<IdentityLayer, string>>> }>

// The resolved texts a composition bound, per layer. `frame` and `round` are
// many-text layers; the rest hand their one text. Every field optional: a
// composition binds the layers it binds.
export type LayerTexts = {
  frame?: readonly BoundText[]
  intent?: string
  mode?: string
  phase?: string
  round?: readonly BoundText[]
  unit?: string
}

// How each layer's identity derives from its texts: a single text is the
// layer identity itself (0334's primitive — the same value the sidecar's
// selection stamp records for a mode); several texts compose their
// identities under their source ids (provenance's boundTextsIdentity).
// Keyed by every layer of the order, so the mapping cannot lag behind it.
const identityOf: Record<(typeof LAYER_ORDER)[number], (texts: LayerTexts) => string | undefined> = {
  frame: (texts) => (texts.frame?.length ? boundTextsIdentity(texts.frame) : undefined),
  intent: (texts) => (texts.intent === undefined ? undefined : layerIdentity(texts.intent)),
  mode: (texts) => (texts.mode === undefined ? undefined : layerIdentity(texts.mode)),
  phase: (texts) => (texts.phase === undefined ? undefined : layerIdentity(texts.phase)),
  round: (texts) => (texts.round?.length ? boundTextsIdentity(texts.round) : undefined),
  unit: (texts) => (texts.unit === undefined ? undefined : layerIdentity(texts.unit)),
}

// The record of the texts a composition bound: one identity per resolved
// layer, in the order's keys. Undefined when no layer resolved at all — a
// record of nothing is no record (P12: never a digest of nothing).
export function policyRecord(texts: LayerTexts): PolicyRecord | undefined {
  const layers: Partial<Record<IdentityLayer, string>> = {}
  for (const layer of LAYER_ORDER) {
    const identity = identityOf[layer](texts)
    if (identity !== undefined) layers[layer] = identity
  }
  return Object.keys(layers).length ? { layers } : undefined
}

// The composition identity of a record: 0334's primitive over the ordered
// (layer, identity) pairs the record holds — LAYER_ORDER supplying the
// order, an absent layer contributing no pair. Derived on demand, never
// stored beside the identities it derives from (P6). Undefined for a record
// holding no layer.
export function compositionOf(record: PolicyRecord): string | undefined {
  const pairs = LAYER_ORDER.flatMap((layer) => {
    const identity = record.layers[layer]
    return identity === undefined ? [] : [[layer, identity] as const]
  })
  return pairs.length ? compositionIdentity(pairs) : undefined
}

// —— what a composition read: the frame layer ——
//
// The engine events of a composition (src/template.ts collectRenders — read
// in the same tick as the render, before any library switch) named as the
// library texts they read: a registry template render by its name and the
// text it rendered, every partial any call reached by its name and the
// library's effective text under it. A name read twice is one text (its
// first read's place). An inline `{{> partial}}` reference is the caller's
// glue, not library content — the partial it reaches is.
export function frameTextsOf(events: readonly RenderEvent[]): BoundText[] {
  const texts = new Map<string, string>()
  for (const event of events) {
    if (event.kind === "template" && !texts.has(`template/${event.name}`)) texts.set(`template/${event.name}`, event.text)
    for (const name of event.partials) {
      const id = `partial/${name}`
      if (texts.has(id)) continue
      const text = resolvedPartialText(name)
      if (text !== undefined) texts.set(id, text)
    }
  }
  return [...texts].map(([id, text]) => [id, text])
}

// —— what a composition renders under: the three registry layers ——
//
// The resolved texts of intent, mode and phase for a composition that
// renders under a pack, a mode and a phase entry — the names the composition
// already resolved through (the facts' pack name, the round mode's name, the
// phase unit's entry), read back here through the loaders' own resolution
// order (the overlay wins over the built-in). A layer the composition does
// not render under, or whose text resolves to nothing, is absent from the
// result.
export function registryTexts(input: { dir?: string; pack: string; mode?: string; entry?: PhaseTypeEntry }): Pick<LayerTexts, "intent" | "mode" | "phase"> {
  const intent = resolvedIntentText(input.dir, input.pack)
  const mode = input.mode === undefined ? undefined : resolvedModeText(input.dir, input.mode)
  const phase = input.entry === undefined ? undefined : resolvedPhaseTypeText(input.dir, input.entry)
  return {
    ...(intent !== undefined ? { intent } : {}),
    ...(mode !== undefined ? { mode } : {}),
    ...(phase !== undefined ? { phase } : {}),
  }
}

// —— what a composition binds: the round layer ——
//
// One round source a composition bound: a file-backed document by its
// repository-relative path (its id), or a derived text as the composition
// holds it (its id the name the composition gives it).
export type RoundSource = { id: string; path: string } | { id: string; text: string }

// The round layer's texts over the sources a composition bound, in the order
// the composition bound them. A file-backed source is read for its document
// through the same read as every file-backed layer (the registry readers'):
// the bytes decoded as UTF-8, a byte order mark kept as content, so the
// identity is what `sha256sum <file>` answers for every valid UTF-8 document
// (one with invalid bytes is identified by its replacement text — the
// primitives digest strings). A derived text is the composition's own.
//
// A bound document that cannot be read back leaves the WHOLE layer without
// an identity: undefined, never a shorter list (never an identity over less
// than the composition bound) and never a throw. The derivation this feeds
// runs at every wire act while a formulation unit stands
// (src/executor-steps.ts readFormulationBaseInput, under the snapshot's
// read), at the transfer's floor construction and at the synthesize
// settlement — so the tree may change under the operation, a document
// removed between the read that fed the render and this one. That is a
// transient state the act waits out (P20): the other stamps land and the
// next act re-derives, where a throw would be the wire's 500 and an unshaped
// transfer failure — the class plans/0345 ruled a defect. The absent line is
// the degradation's own surface (P12: a person sees four stamps where five
// belong); nothing is logged for it.
export function readRoundTexts(dir: string, sources: readonly RoundSource[]): BoundText[] | undefined {
  const texts: BoundText[] = []
  for (const source of sources) {
    if ("path" in source) {
      let text: string
      try {
        text = readFileSync(join(dir, source.path), "utf8")
      } catch {
        return undefined
      }
      texts.push([source.id, text])
    } else {
      texts.push([source.id, source.text])
    }
  }
  return texts
}

// —— the record's document grammar: the formulation todo's field stamps ——
//
// Per-layer identities in the formulation todo's field block beside
// `Floor-Digest`, which stays the idempotence key (plans/0319 "The record
// carries it"; plans/0351). One field per layer, `Policy-<Layer>: <hex>` —
// the unit grammar's own `Key: value` line (document/unit parses it, taskBody
// strips it, newTaskProblems refuses it on a planned task), greppable by a
// person and comparable with `sha256sum` for a file-backed layer: the full
// sha256, the identity primitives' own width (the sidecar's selection stamp's
// — the same value for the same mode text, so a todo and its sidecar compare
// directly; `Floor-Digest` keeps its 16 hex: it is the idempotence key, a
// different organ). Additive (P13): a todo written before plans/0351 parses
// unchanged and is never rewritten to gain its stamps. The stamps render
// after `Floor-Digest:`, in the order's layers — every layer but `unit`: the
// formulation todo IS the unit, and a document cannot carry its own digest
// (the unit's identity is the committed file itself, git-addressable — P18).
export const POLICY_FIELD_PREFIX = "Policy-"
export const POLICY_FIELD_LAYERS: readonly IdentityLayer[] = LAYER_ORDER.filter((layer) => layer !== "unit")

// The layer's word in both carriers' names: the capitalized layer name.
const layerWord = (layer: IdentityLayer): string => `${layer.charAt(0).toUpperCase()}${layer.slice(1)}`
export const policyFieldName = (layer: IdentityLayer): string => `${POLICY_FIELD_PREFIX}${layerWord(layer)}`

// The stamps' field names — the near-miss scan's vocabulary beside the
// marker guards' own (src/tasks.ts TASK_FIELD_SCAN, 0228 D2's home).
export const POLICY_FIELD_NAMES: readonly string[] = POLICY_FIELD_LAYERS.map(policyFieldName)

// The field lines of a record — one per stamped layer the record holds, in
// the order's layers; none for a record of no stamped layer.
export function policyFieldLines(record: PolicyRecord): string[] {
  return POLICY_FIELD_LAYERS.flatMap((layer) => {
    const identity = record.layers[layer]
    return identity === undefined ? [] : [`${policyFieldName(layer)}: ${identity}`]
  })
}

// —— the record's commit grammar: the coordinator's trailer lines ——
//
// Per-layer identities on every commit the coordinator makes over a grant —
// a sibling of the `Auto-Stage` family (plans/0319 Stage C2 "The record
// carries it"; plans/0352): `Auto-Policy-<Layer>: <hex>`, one line per
// resolved layer, in the order's layers, each carrying the full identity
// exactly as the todo's stamp carries it for the same text — one home renders
// both carriers, so no truncation rule is kept in sync and no second grammar
// hides inside a value (0351's reasons for one field per layer apply: a
// person greps a layer by name, `git log --format='%(trailers:key=Auto-Policy-Mode,valueonly)'`).
// The line is the trailer block's own `Key: value` shape, which the block's
// reader (src/git.ts trailerBlock) parses beside Auto-Task, Auto-Stage and
// Auto-Nested. Every layer rides here, the unit's included: a commit is not
// the unit's document, so it can name it. Additive (P13): a grant without a
// record renders no line and its commits' messages are byte-identical to
// before — an entry the ledger holds from before this ruling (a lease in
// flight across a daemon upgrade, P20), a composition that resolved no layer
// (P12: never a digest of nothing).
export const POLICY_TRAILER_PREFIX = "Auto-Policy-"
export const policyTrailerKey = (layer: IdentityLayer): string => `${POLICY_TRAILER_PREFIX}${layerWord(layer)}`

// The trailer lines of a grant's record — one per resolved layer, in the
// order's layers; none for no record. Plain lines for the commit message's
// writer (src/git.ts message): that layer imports nothing from here, so the
// caller hands it what this home rendered.
export function policyTrailerLines(record: PolicyRecord | undefined): string[] {
  if (record === undefined) return []
  return LAYER_ORDER.flatMap((layer) => {
    const identity = record.layers[layer]
    return identity === undefined ? [] : [`${policyTrailerKey(layer)}: ${identity}`]
  })
}

// An older artifact without stamps has no comparison. An unreadable live
// composition is distinct from a readable composition with changed layers.
export type PolicyDrift = { layers: readonly IdentityLayer[] } | { unavailable: true }
export type PolicyDriftNotice = { policyDrift?: PolicyDrift }

export function comparePolicy(recorded: PolicyRecord | undefined, live: PolicyRecord | undefined): PolicyDrift | undefined {
  if (recorded === undefined) return undefined
  if (live === undefined) return { unavailable: true }
  const layers = LAYER_ORDER.filter((layer) => recorded.layers[layer] !== live.layers[layer])
  return layers.length ? { layers } : undefined
}

export function policyFieldRecord(fields: Readonly<Record<string, string>>): PolicyRecord | undefined {
  const layers: Partial<Record<IdentityLayer, string>> = {}
  for (const layer of POLICY_FIELD_LAYERS) {
    const value = fields[policyFieldName(layer).toLowerCase()]
    if (value !== undefined) layers[layer] = value
  }
  return Object.keys(layers).length ? { layers } : undefined
}

export function policyDriftText(drift: PolicyDrift): string {
  return "layers" in drift ? `policy drift in ${drift.layers.join(", ")}` : "policy comparison unavailable for the live composition"
}
