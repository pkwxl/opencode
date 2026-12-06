// The composition census's measuring helpers (plans/0319 Stage A1;
// plans/0322), shared by the matrix (test/composition-census.test.ts) and
// the path witnesses (test/composition-census-paths.test.ts). Under
// `bun test --parallel` each test file runs in its own worker and the two
// share code, never state; in a plain run they may share a worker, so the
// one piece of module state here — the context map — is read by reference:
// the matrix lists the contexts its rows name, never every shape the map
// saw. The matrix pins each witnessed composition's id in the inventory,
// and the paths test holds its production renders to those ids.
// Lives under helpers/ — bun test collects *.test.ts alone; this file is
// never run as a test.
import { mkdtempSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { dueSet, parseAssuranceTable, renderDeltaBlock, type CoverRow } from "../../src/assurance"
import { materializeIntentBundle, parseIntentBundle, resolveIntentBundle } from "../../src/bundle"
import { PromptGuaranteeError, resolvedVerifyPlan, verifyPlanCharterText } from "../../src/intent/guarantees"
import { packSubsection } from "../../src/intent/load"
import { DEFAULT_INTENT, INTENT_SECTIONS, type IntentPack, type IntentSection } from "../../src/intent/types"
import { loadModes, type ModeSpec } from "../../src/mode"
import { compositionIdentity, layerIdentity, type IdentityLayer } from "../../src/provenance"
import { loadPhaseTypes } from "../../src/phases/custom"
import { BUILTIN_PHASE_TYPES, type PhaseTypeEntry } from "../../src/phases/registry"
import { type PromptFacts } from "../../src/prompt"
import { promptFacts } from "../../src/prompt-facts"
import { observeRenders, type Ctx, type RenderEvent } from "../../src/template"

// —— what one engine call read ——

// The observer's bracket: the engine calls of one surface render, in call
// order. The guarantees gate's refusal is an outcome, not an error of the
// census — a composition the pack's own asserts reject is recorded as
// refused, with the calls that preceded the refusal.
export type Traced = { output?: string; refusal?: string; events: RenderEvent[] }
export async function traced(fn: () => string | Promise<string>): Promise<Traced> {
  const events: RenderEvent[] = []
  observeRenders((event) => events.push(event))
  try {
    return { output: await fn(), events }
  } catch (error) {
    if (error instanceof PromptGuaranteeError) return { refusal: error.message, events }
    throw error
  } finally {
    observeRenders(undefined)
  }
}

// The kind of a context value: a non-empty string, an empty value (an
// empty string or undefined), true, false.
export function kindOf(value: string | boolean | undefined): string {
  return typeof value === "string" ? (value ? "s" : "e") : value === true ? "b" : value === false ? "f" : "e"
}

// A context's identity: its sorted key=kind pairs — content-addressed, so
// the inventory names a context shape once and the rows reference it.
export const contexts = new Map<string, string[]>()
export function contextId(ctx: Ctx): string {
  const pairs = Object.keys(ctx)
    .sort()
    .map((key) => `${key}=${kindOf(ctx[key])}`)
  const id = `x${new Bun.CryptoHasher("sha256").update(pairs.join(" ")).digest("hex").slice(0, 10)}`
  contexts.set(id, pairs)
  return id
}

// A tag left in a composed output: an unresolved variable or block marker.
export const leftoverTags = (output: string) => output.match(/\{\{[^{}]*\}\}|\{\{|\}\}/g) ?? []

// —— the combinations ——

const SECTION_IDS: Record<IntentSection, string> = {
  quality: "quality",
  phaseDuties: "phase-duties",
  acceptance: "acceptance",
  governance: "governance",
  artifactSpec: "artifact-spec",
  parallelism: "parallelism",
  docParallelism: "doc-parallelism",
  guarantees: "guarantees",
  planningInput: "planning-input",
}

// One built-in combination: a pack (the default, or a bundle materialized
// the way init --intent materializes it), the modes a project stamped with
// it may select, and every phase type the project carries — the six
// builtins plus the bundle's own. `stamped` is the bundle manifest's own
// phase sequence; a roadmap line may still reshape a round to any type on
// disk, so the census covers them all.
export type Combo = {
  pack: string
  dir?: string
  facts: PromptFacts
  modes: Record<string, ModeSpec>
  types: PhaseTypeEntry[]
  stamped: string[]
  // The layer sections a render can bind, by content: text → ids.
  index: Map<string, string[]>
  sources: string[]
  // The carried identities (plans/0319 Stage B3, plans/0336): the
  // composition identity over the resolved (layer, identity) pairs the
  // combination binds — the section set `index` holds, ordered by section
  // id (the order supplied by the census, never canonicalized away) — and
  // the per-layer digests beneath it. The inventory pins them: a wording
  // change in any bound section moves the identity rows (the ratchet
  // reading them sees the content change as such), a pure re-composition
  // moves only the structure rows.
  identity: { composition: string; layers: Record<string, string> }
}

export async function combo(name: string): Promise<Combo> {
  let dir: string | undefined
  let facts: PromptFacts
  let modes: Record<string, ModeSpec>
  let types: PhaseTypeEntry[]
  let stamped: string[] = []
  if (name === DEFAULT_INTENT) {
    facts = promptFacts()
    modes = loadModes()
    types = [...BUILTIN_PHASE_TYPES]
  } else {
    const bundle = parseIntentBundle((await resolveIntentBundle(name))!)
    dir = mkdtempSync(join(tmpdir(), "auto-census-"))
    await materializeIntentBundle(dir, bundle)
    facts = promptFacts({ dir, intent: name })
    modes = loadModes(dir)
    types = loadPhaseTypes(dir)
    stamped = bundle.phases.split(",").map((type) => type.trim())
  }
  const index = new Map<string, string[]>()
  const add = (id: string, text: string) => index.set(text, [...(index.get(text) ?? []), id])
  for (const section of INTENT_SECTIONS) {
    const body = (facts.pack as IntentPack)[section]
    if (body === undefined) continue
    // The subsection keys the loader addresses (its own heading rule).
    const keys = [...body.matchAll(/^###\s+(\S+)/gm)].map((match) => match[1]!)
    if (!keys.length) {
      add(`intent:pack/${SECTION_IDS[section]}`, body)
      continue
    }
    for (const key of keys) {
      // The pack's duty subsections are phase-layer content by the
      // direction's layer table; every other section is intent.
      add(section === "phaseDuties" ? `phase:pack/phase-duties/${key}` : `intent:pack/${SECTION_IDS[section]}/${key}`, packSubsection(facts.pack, section, key)!)
    }
  }
  for (const [modeName, mode] of Object.entries(modes)) {
    add(`mode:${modeName}/init`, mode.init)
    add(`mode:${modeName}/exec`, mode.exec)
  }
  for (const entry of types) {
    if (entry.origin !== "project") continue
    add(`phase:type/${entry.type}/plan-duties`, entry.planDuties!)
    if (entry.decomposeDuties !== undefined) add(`phase:type/${entry.type}/decompose-duties`, entry.decomposeDuties)
  }
  // The carried identities: per layer, a digest over the layer's bound
  // sections' (id, content identity) pairs in id order; the composition
  // over the ordered (layer, layer digest) pairs (0334's rule — the pairs
  // one artifact actually bound, the census the supplier of the order).
  const layerPairs = new Map<IdentityLayer, [string, string][]>()
  for (const [text, ids] of index) {
    const identity = layerIdentity(text)
    for (const id of ids) {
      const layer = id.split(":")[0]! as IdentityLayer
      layerPairs.set(layer, [...(layerPairs.get(layer) ?? []), [id, identity]])
    }
  }
  const layers: Record<string, string> = {}
  for (const [layer, pairs] of [...layerPairs.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    // The layer's own digest: over its sections' (id, content identity)
    // pairs in id order — a section is not a layer, so this is the raw
    // digest, compositionIdentity reserved for the (layer, identity) pairs
    // at the top.
    layers[layer] = new Bun.CryptoHasher("sha256").update(pairs.sort(([a], [b]) => a.localeCompare(b)).map(([id, identity]) => `${id}\0${identity}`).join("\n")).digest("hex")
  }
  const layerOrder = Object.keys(layers).sort() as IdentityLayer[]
  const composition = compositionIdentity(layerOrder.map((layer) => [layer, layers[layer]!] as const))
  return { pack: name, ...(dir !== undefined ? { dir } : {}), facts, modes, types, stamped, index, sources: [...index.values()].flat().sort(), identity: { composition, layers } }
}

// A layer section's id for one engine call: a registry template by name, an
// inline partial reference by its name, any other text by its content
// against the combination's index — unmatched text is a flag, never a guess.
export function sourceOf(c: Combo, event: RenderEvent): string {
  if (event.kind === "template") return `frame:template/${event.name}`
  const inline = /^\s*\{\{>\s*(\S+)\s*\}\}\s*$/.exec(event.text)
  if (inline) return `frame:inline/${inline[1]}`
  return c.index.get(event.text)?.join("|") ?? "text:unidentified"
}

// One engine call as the census records it: the section that bound, the
// partials it reached, its context, and what it read there — the reads
// absent from the context named apart.
export type EventSig = { src: string; partials: string[]; ctx: string; reads: string[]; unsupplied: string[] }

export function signature(c: Combo, events: RenderEvent[]): EventSig[] {
  return events.map((event) => ({
    src: sourceOf(c, event),
    partials: event.partials.map(([name]) => `frame:partial/${name}`),
    ctx: contextId(event.ctx),
    reads: event.reads.map((read) => read.name),
    unsupplied: event.reads.filter((read) => !read.supplied).map((read) => read.name),
  }))
}

// A composition's key: its events with the mode's name erased — what lets
// the modes whose renders differ by nothing but which mode text bound share
// a row, and what a path witness holds its production derivation to.
export function rowKey(events: EventSig[]): string {
  return JSON.stringify(events.map((sig) => ({ ...sig, src: sig.src.replace(/^mode:[^/]+\//, "mode:*/") })))
}
export const rowKeyId = (key: string) => `k${new Bun.CryptoHasher("sha256").update(key).digest("hex").slice(0, 12)}`

// The row form an event takes in the inventory (empty lists elided), and
// its reading back.
export type EventRow = { src: string; partials?: string[]; ctx: string; reads?: string[]; unsupplied?: string[] }
export function eventRow(sig: EventSig): EventRow {
  return {
    src: sig.src,
    ...(sig.partials.length ? { partials: sig.partials } : {}),
    ctx: sig.ctx,
    ...(sig.reads.length ? { reads: sig.reads } : {}),
    ...(sig.unsupplied.length ? { unsupplied: sig.unsupplied } : {}),
  }
}
export function eventSigOf(event: EventRow): EventSig {
  return { src: event.src, partials: event.partials ?? [], ctx: event.ctx, reads: event.reads ?? [], unsupplied: event.unsupplied ?? [] }
}

// The (surface, pack, type) compositions the path witnesses hold their
// production derivations to; the matrix pins each one's id in the
// inventory's `witnesses` block.
export const WITNESSED = [
  // The execute, the formulate and the audit grant — one render, three claims.
  `whole|${DEFAULT_INTENT}|implement`,
  `wrapup|${DEFAULT_INTENT}|implement`,
  `fix|${DEFAULT_INTENT}|implement`,
  // The doc lane's execute and verify grants; the execute-shaped render over
  // a phase's standing formulation unit (the formulate grant's brief, the
  // follow-up's discarded execute step) and the verify grant over it when
  // its todo carries a ledger (plans/0319 Stage A2).
  `whole|${DEFAULT_INTENT}|implement|doc-lane`,
  `wrapup|${DEFAULT_INTENT}|implement|doc-lane`,
  `whole|${DEFAULT_INTENT}|implement|standing`,
  `wrapup|${DEFAULT_INTENT}|implement|ledger`,
  `phase-handover|${DEFAULT_INTENT}|implement`,
  "formulate-synthesize|cleanroom|implement",
  `formulation-floor|${DEFAULT_INTENT}|implement`,
  "formulation-floor|cleanroom|implement",
]

export const hasCharter = (c: Combo, entry: PhaseTypeEntry) => verifyPlanCharterText(resolvedVerifyPlan(c.facts.pack, entry)) !== undefined

// —— fixed inputs ——

// One due assurance row through the table's own grammar (the close-audit
// unit's input; a synthetic id and phrase, P16).
export const DUE = dueSet(
  parseAssuranceTable([
    "| id | invariant | kind | watched surface | cadence | close | baseline |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    "| S-20 | suite green at close | mechanical | src/, test/ | every-round | close-due | R-01 audit @abc1234 |",
    "",
  ].join("\n")),
).map((due): CoverRow => ({ due, state: "uncovered" }))

// A measured delta block through its own renderer — the input every
// planning surface is fed, and the heading it carries into a document.
export const DELTA = renderDeltaBlock({ round: 1, roots: [{ label: "the target repository", prefix: "", anchor: "a1b2c3d", head: "e4f5a6b", commits: 2, files: [] }] })!
export const DELTA_HEADING = "## Input: the round's measured delta (driver-measured)"
