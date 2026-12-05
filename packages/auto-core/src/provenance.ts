// Bundle provenance (plans/0100 D1–D2): the committed sidecar
// .opencode/auto/provenance.json records what init's bundle materialization
// wrote — per managed file the sha256 of the bytes and the file's heading
// lines — so any later tool can compute the three-state truth against the
// files on disk and the bundle the running binary resolves by name:
//
//   current        file bytes = the stamp, and the binary's bundle = the stamp
//   stale          file bytes = the stamp, the binary differs
//                  (fast-forwardable; the direction is named)
//   person-edited  file bytes ≠ the stamp (authoritative, never written)
//
// The incident this closes: a committed, semantic, never-resynced surface
// (the pack's `### verify-plan-test` charter) can silently predate the
// running binary — materialization records nothing about itself, so no gate
// could say so. The stamp is detection state, never a gate: a stale pack
// still loads and still runs.
//
// This module is the pure half (the D2 comparison and the stamp's
// build/serialize/parse): nothing here writes, spawns, or reads env; callers
// read the sidecar and the managed files and hand the texts in. The writer
// is materialization itself (src/bundle.ts writes the sidecar beside the
// files it lands, and derives the bundle's file map); `sync` (src/sync.ts)
// is the person's upgrade command. A hand-written pack with no stamp is
// person-owned by construction and produces no findings.

// The sidecar's repository-relative home: beside the materialized files,
// inside .opencode/auto/ but committed state (a .auto/ home would be
// local-only — a second checkout on a machine running a different binary
// must detect the same gap, which is the stamp's whole point).
export const PROVENANCE_FILE = ".opencode/auto/provenance.json"

// One managed file's record: the sha256 of the bytes written plus the file's
// heading lines (`^## ` / `^### `, trimmed, in order) — the cheap
// human-readable delta every message reports ("your pack lacks
// `### verify-plan-test`", never "digest mismatch").
export type ProvenanceFile = { sha256: string; headings: string[] }

// The selection stamp (plans/0319 Stage B2, plans/0335): the built-ins the
// project selected by name at the materialization, with the identity each
// had at that moment — so a later binary can digest its own built-ins for
// the same names and name which one changed since the selection. Additive
// to the sidecar's shape (P13): a stamp without it parses unchanged, and
// the comparison never requires it. The bundle side of the selection is
// the stamp's own `bundle`/`bundleDigest` (the materialization IS the
// bundle selection); the mode side — the standing mode, the one other
// named built-in selection, its content identity at selection — rides
// here. Identity is derived (P5, P6): the digest of the resolved text, no
// version field.
export type SelectionStamp = { mode: string; modeIdentity: string }

// The sidecar's shape. bundle names the materialized bundle (the key the
// running shell re-resolves it by); bundleDigest digests the managed set
// (sorted path + per-file sha256), so one comparison names a bundle-level
// change before any per-file walk.
type ProvenanceStamp = { bundle: string; bundleDigest: string; files: Record<string, ProvenanceFile>; selection?: SelectionStamp }

export function sha256Text(text: string): string {
  return new Bun.CryptoHasher("sha256").update(text).digest("hex")
}

// —— Layer identities (plans/0319 Stage B1, plans/0334) ——
//
// The prompt specification's identity rule (plans/0319, "Identity is
// content-derived; ordering is supplied"): every layer's resolved content —
// after override resolution — has a content identity, a sha256 over its
// text; a composition identity digests the ordered (layer, identity) pairs
// one artifact actually bound. Identity is derived, never authored: no
// version field enters any content grammar (P5 — an authored version is a
// second source of truth; P6 — derived state re-derives and persists
// nothing). This module is the digest home (it already owned the sidecar's
// sha256); the per-layer resolution lives above and hands resolved texts
// in — these functions stay pure like the rest of the file. The consumers
// land with their slices: selection stamps (B2), the census's carried
// identities (B3), the record stamps (Stage C).

// The prompt layers whose resolved content carries an identity. Frozen
// additive-only (P13): Stage D's slot table names the same six.
export type IdentityLayer = "frame" | "intent" | "mode" | "phase" | "round" | "unit"

// One layer's content identity: a sha256 hex over the layer's resolved text.
export function layerIdentity(resolvedText: string): string {
  return sha256Text(resolvedText)
}

// The composition identity: a sha256 hex over the ordered (layer, identity)
// pairs one artifact bound. Order is supplied by the caller — the digest
// over the pairs as bound, never a canonical reorder (the same pairs in a
// different binding order compose differently; a composition identity names
// one artifact's actual construction).
export function compositionIdentity(pairs: readonly (readonly [IdentityLayer, string])[]): string {
  return sha256Text(pairs.map(([layer, identity]) => `${layer}\0${identity}`).join("\n"))
}

// The identity of one layer that binds several texts (plans/0319 Stage C1,
// plans/0351): a sha256 over the ordered (source id, content identity) pairs
// — a layer's stamp is one value, so a layer of many sources (the frame's
// partials, the round's documents) composes its sources' identities under
// their names. Order is supplied by the caller as with the composition
// identity: the pairs as the artifact bound them. The caller hands in at
// least one pair — a layer that resolved nothing carries no identity at all
// (an absent stamp, never a digest of nothing; P12).
export function boundTextsIdentity(texts: readonly (readonly [id: string, text: string])[]): string {
  return sha256Text(texts.map(([id, text]) => `${id}\0${layerIdentity(text)}`).join("\n"))
}

// A text's heading lines, trimmed, in order — the delta vocabulary. Only the
// two pack-grammar levels count (`## sections`, `### subsections`); deeper
// headings are body prose.
export function headingLines(text: string): string[] {
  const headings: string[] = []
  for (const raw of text.split("\n")) {
    if (/^##\s/.test(raw) || /^###\s/.test(raw)) headings.push(raw.trim())
  }
  return headings
}

// The headings delta from one heading list to another (order-insensitive:
// sections move, and a move is not a semantic change worth reporting).
export function headingsDelta(from: readonly string[], to: readonly string[]): { added: string[]; removed: string[] } {
  const a = new Set(from)
  const b = new Set(to)
  return {
    added: to.filter((heading) => !a.has(heading)),
    removed: from.filter((heading) => !b.has(heading)),
  }
}

// Build a stamp from the bytes a materialization wrote (or would write):
// files maps repository-relative path → text, exactly the managed set.
// selection carries the standing-mode selection when the caller resolved it.
export function provenanceStampOf(bundle: string, files: Record<string, string>, selection?: SelectionStamp): ProvenanceStamp {
  const out: Record<string, ProvenanceFile> = {}
  for (const path of Object.keys(files).sort()) {
    const text = files[path]!
    out[path] = { sha256: sha256Text(text), headings: headingLines(text) }
  }
  return provenanceStampOfEntries(bundle, out, selection)
}

// The same stamp from pre-digested entries (sync's shape: a person-edited
// path keeps its original stamp entry — the tool's last-written bytes —
// which no text map holds anymore).
export function provenanceStampOfEntries(bundle: string, files: Record<string, ProvenanceFile>, selection?: SelectionStamp): ProvenanceStamp {
  const out: Record<string, ProvenanceFile> = {}
  for (const path of Object.keys(files).sort()) {
    out[path] = files[path]!
  }
  const bundleDigest = sha256Text(
    Object.keys(out)
      .sort()
      .map((path) => `${path}\0${out[path]!.sha256}`)
      .join("\n"),
  )
  return { bundle, bundleDigest, files: out, ...(selection !== undefined ? { selection } : {}) }
}

// Serialize the sidecar (stable key order, trailing newline — house style).
export function renderProvenanceStamp(stamp: ProvenanceStamp): string {
  const files: Record<string, ProvenanceFile> = {}
  for (const path of Object.keys(stamp.files).sort()) files[path] = stamp.files[path]!
  return `${JSON.stringify({ bundle: stamp.bundle, bundleDigest: stamp.bundleDigest, files, ...(stamp.selection !== undefined ? { selection: stamp.selection } : {}) }, null, 2)}\n`
}

// Parse the sidecar; undefined when the text is not a stamp (an unparsable
// or hand-mangled sidecar degrades to the unstamped floor — report-only,
// never a failure: the pack itself stays loadable).
export function parseProvenanceStamp(text: string): ProvenanceStamp | undefined {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return undefined
  }
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return undefined
  const record = raw as Record<string, unknown>
  if (typeof record.bundle !== "string" || !record.bundle.trim()) return undefined
  if (typeof record.bundleDigest !== "string" || !record.bundleDigest) return undefined
  if (typeof record.files !== "object" || record.files === null || Array.isArray(record.files)) return undefined
  const files: Record<string, ProvenanceFile> = {}
  for (const [path, entry] of Object.entries(record.files as Record<string, unknown>)) {
    if (typeof entry !== "object" || entry === null || Array.isArray(entry)) return undefined
    const file = entry as Record<string, unknown>
    if (typeof file.sha256 !== "string" || !file.sha256) return undefined
    if (!Array.isArray(file.headings) || file.headings.some((heading) => typeof heading !== "string")) return undefined
    files[path] = { sha256: file.sha256, headings: file.headings as string[] }
  }
  // The selection stamp: absent on pre-0335 sidecars (the floor), present
  // and well-formed on newer ones — a malformed selection fails the whole
  // parse like any other mangled field (the unparsable sidecar degrades to
  // the unstamped floor, report-only).
  let selection: SelectionStamp | undefined
  if (record.selection !== undefined) {
    if (typeof record.selection !== "object" || record.selection === null || Array.isArray(record.selection)) return undefined
    const candidate = record.selection as Record<string, unknown>
    if (typeof candidate.mode !== "string" || !candidate.mode.trim()) return undefined
    if (typeof candidate.modeIdentity !== "string" || !candidate.modeIdentity) return undefined
    selection = { mode: candidate.mode, modeIdentity: candidate.modeIdentity }
  }
  return { bundle: record.bundle, bundleDigest: record.bundleDigest, files, ...(selection !== undefined ? { selection } : {}) }
}

// The three-state truth for one managed file (plans/0100 D2). The direction
// is named from the headings delta and both directions carry: binary-newer
// (the running bundle carries sections the stamped pack lacks — the
// fast-forward case), binary-older (the stamped pack carries sections the
// running bundle does not — a binary predating the materialization disables
// features just as silently), diverged (both). A sha-differing file whose
// headings are identical carries body-only: the difference lives in body
// prose alone and the delta names no direction — either binary may be the
// newer one, and the label says the evidence's shape, never a guess
// (plans/0214 D1). inBinary: false marks a file the running bundle no
// longer ships at all.
type ProvenanceFileState =
  | { state: "current" }
  | { state: "stale"; direction: "binary-newer" | "binary-older" | "diverged" | "body-only"; inBinary: boolean; added: string[]; removed: string[] }
  // added/removed: what the running bundle would change vs the on-disk file
  // (the upgrade story every message tells). stampAdded/stampRemoved: the
  // person's own edit vs the stamp. onDisk: false = deleted since
  // materialization — an edit of the strongest kind.
  | { state: "person-edited"; onDisk: boolean; added: string[]; removed: string[]; stampAdded: string[]; stampRemoved: string[] }

export type ProvenanceComparison = {
  bundle: string
  // Exactly the stamp's files, keyed repository-relative.
  files: Record<string, ProvenanceFileState>
  // The running bundle's own stamp over the same managed set (the
  // bundle-level counterpart the direction story reads from).
  binaryStamp: ProvenanceStamp
}

// The pure three-state comparison (plans/0100 D2). stamp is the parsed
// sidecar; disk maps the repository-relative paths present on disk to their
// texts (a stamp file missing from disk is person-edited/deleted); binary
// maps the paths the running shell's bundle carries to their texts (from
// resolveIntentBundle + bundleFileMap, never git). The stamp-vs-binary
// comparison is symmetric: a project materialized from a newer bundle than
// the running binary names the binary-older direction, not a false stale.
export function compareProvenance(stamp: ProvenanceStamp, disk: Record<string, string>, binary: Record<string, string>): ProvenanceComparison {
  const files: Record<string, ProvenanceFileState> = {}
  for (const path of Object.keys(stamp.files).sort()) {
    const record = stamp.files[path]!
    const onDiskText = disk[path]
    const binaryText = binary[path]
    if (onDiskText !== undefined && sha256Text(onDiskText) === record.sha256) {
      if (binaryText !== undefined && sha256Text(binaryText) === record.sha256) {
        files[path] = { state: "current" }
        continue
      }
      const { added, removed } = headingsDelta(record.headings, binaryText === undefined ? [] : headingLines(binaryText))
      files[path] = {
        state: "stale",
        direction: !binaryText ? "binary-older" : added.length === 0 && removed.length === 0 ? "body-only" : removed.length === 0 ? "binary-newer" : added.length === 0 ? "binary-older" : "diverged",
        inBinary: binaryText !== undefined,
        added,
        removed,
      }
      continue
    }
    const diskHeadings = onDiskText === undefined ? [] : headingLines(onDiskText)
    const binaryHeadings = binaryText === undefined ? [] : headingLines(binaryText)
    const { added, removed } = headingsDelta(diskHeadings, binaryHeadings)
    const stampDelta = headingsDelta(record.headings, diskHeadings)
    files[path] = {
      state: "person-edited",
      onDisk: onDiskText !== undefined,
      added,
      removed,
      stampAdded: stampDelta.added,
      stampRemoved: stampDelta.removed,
    }
  }
  return { bundle: stamp.bundle, files, binaryStamp: provenanceStampOf(stamp.bundle, binary) }
}

// —— The selection drift (plans/0319 Stage B2, plans/0335) ——
//
// The named-drift comparison the selection stamp exists for: a later binary
// digests its own built-ins for the names the project selected and the rows
// say which one changed since the selection. Pure over handed-in resolved
// content — the caller resolves (bundleFileMap, resolvedModeText) and hands
// the texts in. Each row names the built-in by its selection name, never a
// digest; an unresolvable selection contributes no row (nothing to compare
// against — the quiet floor, never a guess). Detection state only (P8):
// rows are what status renders and sync teaches, never a refusal.

export type SelectionDriftRow = { name: string; changed: boolean }

export function selectionDriftRows(
  stamp: ProvenanceStamp,
  resolved: { bundleFiles?: Record<string, string>; modeText?: string },
): SelectionDriftRow[] {
  const rows: SelectionDriftRow[] = []
  // The bundle side: the running binary re-digests its own managed set for
  // the selected name; a digest difference names the bundle as changed
  // (the same bundle-level comparison the three-state walk starts from).
  if (resolved.bundleFiles !== undefined) {
    const now = provenanceStampOfEntries(stamp.bundle, Object.fromEntries(Object.entries(resolved.bundleFiles).map(([path, text]) => [path, { sha256: sha256Text(text), headings: headingLines(text) }])))
    rows.push({ name: `intent bundle "${stamp.bundle}"`, changed: now.bundleDigest !== stamp.bundleDigest })
  }
  // The mode side: only a selection stamp carries it (pre-0335 sidecars
  // name no mode selection — no row, not a false "unchanged").
  if (stamp.selection !== undefined && resolved.modeText !== undefined) {
    rows.push({ name: `mode "${stamp.selection.mode}"`, changed: layerIdentity(resolved.modeText) !== stamp.selection.modeIdentity })
  }
  return rows
}

// —— the detection messages (plans/0100 D3) ——
//
// Pure formatters over one comparison: the single ⚠ line the preflight log
// gains beside the intent-pack line (stale files only — either direction;
// the person's own edits are theirs, fix and status report those), and one
// finding text per non-current managed file for fix's manual findings and
// status's rows. Every message names the headings delta, never a digest.

function deltaText(added: readonly string[], removed: readonly string[]): string {
  const parts: string[] = []
  if (added.length) parts.push(`adds ${added.join(", ")}`)
  if (removed.length) parts.push(`drops ${removed.join(", ")}`)
  return parts.join(", ")
}

function editText(added: readonly string[], removed: readonly string[]): string {
  const parts: string[] = []
  if (added.length) parts.push(`adds ${added.join(", ")}`)
  if (removed.length) parts.push(`removes ${removed.join(", ")}`)
  return parts.join(", ")
}

// One finding per stale or person-edited managed file (fix's manual class,
// status's rows); empty when everything is current — the quiet floor.
export function provenanceFindings(comparison: ProvenanceComparison): { path: string; problem: string }[] {
  const findings: { path: string; problem: string }[] = []
  for (const [path, state] of Object.entries(comparison.files)) {
    if (state.state === "stale") {
      const direction = !state.inBinary
        ? "the running bundle no longer ships this file"
        : state.direction === "binary-newer"
          ? "the running bundle is newer"
          : state.direction === "binary-older"
            ? "the running binary's bundle predates your materialized pack"
            : state.direction === "body-only"
              ? "the running bundle differs in body only (either binary may be newer)"
              : "the running bundle diverged from your materialized pack"
      findings.push({ path, problem: `stale — ${direction} (${deltaText(state.added, state.removed)}); run sync to fast-forward the unedited files` })
    } else if (state.state === "person-edited") {
      const own = state.onDisk ? editText(state.stampAdded, state.stampRemoved) : "the file was deleted"
      const offer = deltaText(state.added, state.removed)
      findings.push({
        path,
        problem: `edited after materialization (${own}${offer ? `; the running bundle ${offer}` : ""}) — person-owned, sync never writes it`,
      })
    }
  }
  return findings
}

// The preflight clause: one line when any managed file is stale (either
// direction), undefined on the quiet floor. Names the direction and the
// headings delta; a fast-forwardable pack says so.
export function provenanceNoticeLine(comparison: ProvenanceComparison): string | undefined {
  const stale = Object.entries(comparison.files).filter(([, state]) => state.state === "stale")
  if (!stale.length) return undefined
  // The aggregate clause's advice must match the divergence it names: only a
  // file the running bundle still ships without the stamped sections says
  // the binary is older than the pack ("upgrade the tool"). A file the
  // bundle no longer ships is a divergence in either direction — a newer
  // binary may have retired it deliberately — so that shape names the gap
  // and leaves the direction to the per-file part (plans/0158). A body-only
  // difference names no direction at all, so it never draws the
  // unqualified fast-forward advice either (plans/0214 D1).
  const predates = stale.some(([, state]) => state.state === "stale" && state.inBinary && state.direction === "binary-older")
  const retired = stale.some(([, state]) => state.state === "stale" && !state.inBinary)
  const bodyOnly = stale.some(([, state]) => state.state === "stale" && state.inBinary && state.direction === "body-only")
  const parts = stale.map(([path, state]) => {
    if (state.state !== "stale") return ""
    const delta = deltaText(state.added, state.removed)
    return `${path}: ${!state.inBinary ? "no longer shipped by the running bundle" : state.direction === "binary-older" ? "your pack predates it, the running bundle lacks sections you have" : state.direction === "body-only" ? "the running bundle differs in body only — either side may be newer" : delta ? `the running bundle ${delta}` : "the running bundle differs"}`
  })
  const aggregate = predates
    ? "differ from the running binary's bundle (a stale binary disables sections just as silently — upgrade the tool)"
    : retired
      ? "differ from the running binary's bundle (a file it no longer ships is a divergence in either direction — sync names each; remove a retired file by hand if the retirement is intended)"
      : bodyOnly
        ? "differ from the running binary's bundle (a body-only difference cannot name the newer side — sync names each; upgrade the tool if your binary is not the newer one)"
        : "can fast-forward to the running binary's bundle (sync)"
  return `⚠ intent bundle ${comparison.bundle}: ${stale.length} materialized file(s) ${aggregate} — ${parts.join("; ")}`
}
