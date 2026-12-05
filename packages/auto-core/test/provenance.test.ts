// Bundle provenance (plans/0100 D1–D2): the sidecar materialization writes,
// the pure three-state comparison over stamp/disk/binary, and the named
// directions. The incident shape is the fixture story: a materialized pack
// that predates the running binary's charter family reports stale with the
// headings delta naming exactly the missing section — never a digest
// complaint.
import { describe, expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, rmSync } from "node:fs"
import { readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { bundleFileMap, materializeIntentBundle, parseIntentBundle, resolveIntentBundle, type IntentBundleFiles } from "../src/bundle"
import {
  PROVENANCE_FILE,
  compareProvenance,
  compositionIdentity,
  boundTextsIdentity,
  headingLines,
  headingsDelta,
  layerIdentity,
  parseProvenanceStamp,
  provenanceStampOf,
  renderProvenanceStamp,
  selectionDriftRows,
  sha256Text,
} from "../src/provenance"

// The shipped faithful bundle's files, mutably: the test's "running binary".
async function binaryFiles(mutate: (files: IntentBundleFiles) => void = () => {}): Promise<IntentBundleFiles> {
  const files = { ...(await resolveIntentBundle("faithful"))! }
  mutate(files)
  return files
}

// Materialize the (possibly mutated) bundle into a fresh directory and read
// back the stamp + the on-disk managed files.
async function materialized(mutate: (files: IntentBundleFiles) => void = () => {}) {
  const dir = mkdtempSync(join(tmpdir(), "auto-provenance-"))
  const files = await binaryFiles(mutate)
  await materializeIntentBundle(dir, parseIntentBundle(files))
  return { dir, files }
}

function readStamp(dir: string) {
  return parseProvenanceStamp(readFileSync(join(dir, PROVENANCE_FILE), "utf8"))!
}

// The on-disk managed texts of a materialized directory (the comparison's
// disk input).
function diskOf(dir: string, stampFiles: Record<string, unknown>): Record<string, string> {
  const disk: Record<string, string> = {}
  for (const path of Object.keys(stampFiles)) disk[path] = readFileSync(join(dir, path), "utf8")
  return disk
}

describe("the stamp (plans/0100 D1)", () => {  test("materialization writes the sidecar beside the files: bundle name, per-file sha256 and heading lines", async () => {
    const { dir } = await materialized()
    try {
      const stamp = readStamp(dir)
      expect(stamp.bundle).toBe("faithful")
      const packPath = ".opencode/auto/intents/faithful.md"
      expect(Object.keys(stamp.files).sort()).toEqual([".opencode/auto/intents/faithful.md", ".opencode/auto/modes/faithful.md", ".opencode/auto/phases/survey.md"])
      const pack = readFileSync(join(dir, packPath), "utf8")
      expect(stamp.files[packPath]!.sha256).toBe(sha256Text(pack))
      // The headings are the file's `##`/`###` lines, trimmed, in order —
      // including the canonical id-keyed charter (stage A's rename).
      expect(stamp.files[packPath]!.headings).toEqual(headingLines(pack))
      expect(stamp.files[packPath]!.headings).toContain("### verify-plan-test")
      // The bundle-level digest covers exactly the managed set.
      expect(stamp.bundleDigest).toBe(provenanceStampOf("faithful", bundleFileMap(parseIntentBundle(await binaryFiles()))).bundleDigest)
      // Round-trip: render → parse is the identity.
      expect(parseProvenanceStamp(renderProvenanceStamp(stamp))).toEqual(stamp)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("re-materializing the same bundle rewrites the same stamp (init's idempotence)", async () => {
    const { dir } = await materialized()
    try {
      const before = readFileSync(join(dir, PROVENANCE_FILE), "utf8")
      await materializeIntentBundle(dir, parseIntentBundle(await binaryFiles()))
      expect(readFileSync(join(dir, PROVENANCE_FILE), "utf8")).toBe(before)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("parseProvenanceStamp: garbage and wrong shapes degrade to undefined, never throw", () => {
    expect(parseProvenanceStamp("not json")).toBeUndefined()
    expect(parseProvenanceStamp("{}")).toBeUndefined()
    expect(parseProvenanceStamp(JSON.stringify({ bundle: "x", bundleDigest: "y", files: { p: { sha256: 1 } } }))).toBeUndefined()
    expect(parseProvenanceStamp(JSON.stringify({ bundle: "x", bundleDigest: "y", files: [] }))).toBeUndefined()
  })
})

describe("the three-state comparison (plans/0100 D2)", () => {
  test("a fresh materialization against the same binary: every managed file current", async () => {
    const { dir } = await materialized()
    try {
      const stamp = readStamp(dir)
      const comparison = compareProvenance(stamp, diskOf(dir, stamp.files), bundleFileMap(parseIntentBundle(await binaryFiles())))
      for (const state of Object.values(comparison.files)) expect(state.state).toBe("current")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("the binary gains a charter section: stale, binary-newer, the delta naming the missing heading", async () => {
    // Materialize from the older binary (the pack lacks the charter), then
    // run the comparison against the current binary (which has it) — the
    // incident's exact shape, reversed in time. The older binary's spelling
    // is the legacy preset letter (plans/0100 D9) — a historically real pack
    // the parse's nested validators accept (an invented key like
    // verify-plan-OLD is a strict parse error since plans/0221 D1, so the
    // fixture can no longer simulate one).
    const { dir } = await materialized((files) => {
      files["intents/faithful.md"] = files["intents/faithful.md"]!.replace("### verify-plan-test\n", "### verify-plan-t\n")
    })
    try {
      const stamp = readStamp(dir)
      const comparison = compareProvenance(stamp, diskOf(dir, stamp.files), bundleFileMap(parseIntentBundle(await binaryFiles())))
      const state = comparison.files[".opencode/auto/intents/faithful.md"]!
      expect(state.state).toBe("stale")
      if (state.state === "stale") {
        expect(state.direction).toBe("diverged")
        expect(state.inBinary).toBe(true)
        expect(state.added).toContain("### verify-plan-test")
        expect(state.removed).toContain("### verify-plan-t")
      }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("a purely additive newer binary: stale, binary-newer, nothing removed", async () => {
    const { dir } = await materialized()
    try {
      const stamp = readStamp(dir)
      const newer = await binaryFiles((files) => {
        files["intents/faithful.md"] = `${files["intents/faithful.md"]!.trimEnd()}\n\n### extra-section\n\nAdded later.\n`
      })
      const comparison = compareProvenance(stamp, diskOf(dir, stamp.files), bundleFileMap(parseIntentBundle(newer)))
      const state = comparison.files[".opencode/auto/intents/faithful.md"]!
      expect(state.state).toBe("stale")
      if (state.state === "stale") {
        expect(state.direction).toBe("binary-newer")
        expect(state.added).toEqual(["### extra-section"])
        expect(state.removed).toEqual([])
      }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("the binary predates the stamp: the binary-older direction is named, not a false stale-newer", async () => {
    const { dir } = await materialized()
    try {
      const stamp = readStamp(dir)
      // The running binary is the older one: the pack on disk (and the
      // stamp) carry a section it does not know.
      const older = await binaryFiles((files) => {
        files["intents/faithful.md"] = files["intents/faithful.md"]!.replace("### verify-plan-test\n\n", "")
      })
      const comparison = compareProvenance(stamp, diskOf(dir, stamp.files), bundleFileMap(parseIntentBundle(older)))
      const state = comparison.files[".opencode/auto/intents/faithful.md"]!
      expect(state.state).toBe("stale")
      if (state.state === "stale") {
        expect(state.direction).toBe("binary-older")
        expect(state.removed).toContain("### verify-plan-test")
        expect(state.added).toEqual([])
      }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // Plans/0214 D1: a sha-differing, heading-identical file names NO
  // direction — the grammar's evidence (sha equality, heading lines) cannot
  // tell which binary is newer, and both time-directions of the scene
  // produce byte-identical evidence. The comparator says so instead of
  // guessing binary-newer (the pre-fix label whose advice downgraded the
  // newer committed pack). The oracle gap behind it (0165-158): every
  // pre-existing direction case mutated a heading.
  test("a body-only difference is direction-unknown at every surface: the comparator, the finding, the notice (plans/0214 D1)", async () => {
    const reword = (text: string) => text.replace("never invent them.", "never invent them — the artifacts on disk are the only source.")
    const packPath = ".opencode/auto/intents/faithful.md"
    const assertHonest = (dir: string, binary: IntentBundleFiles) => {
      const stamp = readStamp(dir)
      const comparison = compareProvenance(stamp, diskOf(dir, stamp.files), bundleFileMap(parseIntentBundle(binary)))
      const state = comparison.files[packPath]!
      expect(state.state).toBe("stale")
      if (state.state !== "stale") throw new Error("unreachable")
      expect(state.direction).toBe("body-only")
      expect(state.inBinary).toBe(true)
      expect(state.added).toEqual([])
      expect(state.removed).toEqual([])
      const finding = provenanceFindings(comparison).find((item) => item.path === packPath)!
      expect(finding.problem).toContain("differs in body only")
      expect(finding.problem).toContain("either binary may be newer")
      expect(finding.problem).not.toContain("the running bundle is newer")
      expect(finding.problem).toContain("sync")
      const line = provenanceNoticeLine(comparison)!
      expect(line).toContain("the running bundle differs in body only")
      expect(line).toContain("a body-only difference cannot name the newer side")
      expect(line).not.toContain("can fast-forward to the running binary's bundle")
    }
    // Scene A: the running binary is really the NEWER one — the project was
    // materialized from a body-reworded older bundle.
    const a = await materialized((files) => {
      files["intents/faithful.md"] = reword(files["intents/faithful.md"]!)
    })
    // Scene B: the running binary is really the OLDER one — the finding's
    // downgrade scene (materialized from the current bundle, compared
    // against a body-reworded binary that predates the rewording).
    const b = await materialized()
    try {
      assertHonest(a.dir, await binaryFiles())
      assertHonest(b.dir, await binaryFiles((files) => {
        files["intents/faithful.md"] = reword(files["intents/faithful.md"]!)
      }))
    } finally {
      rmSync(a.dir, { recursive: true, force: true })
      rmSync(b.dir, { recursive: true, force: true })
    }
  })

  test("a file the binary no longer ships: stale, inBinary false, its headings all removed", async () => {
    const { dir } = await materialized()
    try {
      const stamp = readStamp(dir)
      const dropped = await binaryFiles((files) => {
        delete files["modes/faithful.md"]
      })
      const comparison = compareProvenance(stamp, diskOf(dir, stamp.files), bundleFileMap(parseIntentBundle(dropped)))
      const state = comparison.files[".opencode/auto/modes/faithful.md"]!
      expect(state.state).toBe("stale")
      if (state.state === "stale") {
        expect(state.inBinary).toBe(false)
        expect(state.direction).toBe("binary-older")
        expect(state.removed.length).toBeGreaterThan(0)
      }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // Plans/0158: the notice's aggregate advice must match the divergence it
  // names — a file the running bundle no longer ships is a divergence in
  // either direction (a newer binary may have retired it deliberately), so
  // it never draws the "upgrade the tool" teaching; a file the bundle still
  // ships without the stamped sections keeps it.
  test("the notice over a no-longer-shipped file names the divergence, never prescribes an upgrade (plans/0158)", async () => {
    const { dir } = await materialized()
    try {
      const stamp = readStamp(dir)
      const disk = diskOf(dir, stamp.files)
      const dropped = await binaryFiles((files) => {
        delete files["modes/faithful.md"]
      })
      const line = provenanceNoticeLine(compareProvenance(stamp, disk, bundleFileMap(parseIntentBundle(dropped))))!
      expect(line).toContain("no longer shipped by the running bundle")
      expect(line).toContain("sync")
      expect(line).not.toContain("upgrade the tool")
      const older = await binaryFiles((files) => {
        files["intents/faithful.md"] = files["intents/faithful.md"]!.replace("### verify-plan-test\n\n", "")
      })
      const olderLine = provenanceNoticeLine(compareProvenance(stamp, diskOf(dir, stamp.files), bundleFileMap(parseIntentBundle(older))))!
      expect(olderLine).toContain("a stale binary disables sections just as silently — upgrade the tool")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("a touched on-disk file: person-edited, the person's own edit and the binary's offer both named", async () => {
    const { dir } = await materialized()
    try {
      const stamp = readStamp(dir)
      const disk = diskOf(dir, stamp.files)
      const packPath = ".opencode/auto/intents/faithful.md"
      disk[packPath] = disk[packPath]!.replace("## guarantees", "## guarantees\n\n### my-own-section\n\nOurs.")
      const comparison = compareProvenance(stamp, disk, bundleFileMap(parseIntentBundle(await binaryFiles())))
      const state = comparison.files[packPath]!
      expect(state.state).toBe("person-edited")
      if (state.state === "person-edited") {
        expect(state.onDisk).toBe(true)
        expect(state.stampAdded).toEqual(["### my-own-section"])
        expect(state.stampRemoved).toEqual([])
        // The binary's offer stays computable beside the edit.
        expect(state.added).toEqual([])
        expect(state.removed).toEqual(["### my-own-section"])
      }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("a deleted on-disk file: person-edited, onDisk false", async () => {
    const { dir } = await materialized()
    try {
      const stamp = readStamp(dir)
      const disk = diskOf(dir, stamp.files)
      delete disk[".opencode/auto/phases/survey.md"]
      const comparison = compareProvenance(stamp, disk, bundleFileMap(parseIntentBundle(await binaryFiles())))
      const state = comparison.files[".opencode/auto/phases/survey.md"]!
      expect(state.state).toBe("person-edited")
      if (state.state === "person-edited") expect(state.onDisk).toBe(false)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe("headingsDelta", () => {
  test("order-insensitive: a move is not a change", () => {
    expect(headingsDelta(["## a", "### b"], ["### b", "## a"])).toEqual({ added: [], removed: [] })
    expect(headingsDelta(["## a"], ["## a", "### new"])).toEqual({ added: ["### new"], removed: [] })
    expect(headingsDelta(["## a", "## b"], ["## a"])).toEqual({ added: [], removed: ["## b"] })
  })
})

// The layer identities (plans/0319 Stage B1, plans/0334): derived, never
// authored — a digest over the resolved text, a composition digest over the
// ordered pairs one artifact bound.
describe("layer identities (plans/0334)", () => {
  test("layerIdentity is the sha256 of the resolved text — derived, content-addressed", () => {
    expect(layerIdentity("resolved pack text")).toBe(sha256Text("resolved pack text"))
    expect(layerIdentity("a")).not.toBe(layerIdentity("b"))
    // The same resolved content carries the same identity wherever it
    // resolves — no version field, no authoring (P5, P6).
    expect(layerIdentity("same bytes")).toBe(layerIdentity("same bytes"))
  })

  test("compositionIdentity digests the ordered (layer, identity) pairs", () => {
    const a = compositionIdentity([["frame", "f1"], ["intent", "i1"]])
    // Deterministic over the same binding.
    expect(a).toBe(compositionIdentity([["frame", "f1"], ["intent", "i1"]]))
    // Order is supplied: the same pairs in a different binding order
    // compose differently.
    expect(a).not.toBe(compositionIdentity([["intent", "i1"], ["frame", "f1"]]))
    // Any pair difference changes the composition.
    expect(a).not.toBe(compositionIdentity([["frame", "f2"], ["intent", "i1"]]))
    expect(a).not.toBe(compositionIdentity([["frame", "f1"]]))
    // The digest covers every pair (a superset binds differently).
    expect(a).not.toBe(compositionIdentity([["frame", "f1"], ["intent", "i1"], ["mode", "m1"]]))
  })

  test("compositionIdentity is anchored per layer — the layer name enters the digest", () => {
    // The same identity bytes under two layer names compose differently.
    expect(compositionIdentity([["intent", "x"]])).not.toBe(compositionIdentity([["mode", "x"]]))
  })

  // The identity of one layer that binds several texts (plans/0319 Stage C1,
  // plans/0351): the frame's partials, the round's documents.
  test("boundTextsIdentity digests the ordered (source id, content identity) pairs of one layer", () => {
    const a = boundTextsIdentity([["partial/a", "text a"], ["partial/b", "text b"]])
    // Deterministic, and exactly the composition of the sources' identities.
    expect(a).toBe(boundTextsIdentity([["partial/a", "text a"], ["partial/b", "text b"]]))
    expect(a).toBe(sha256Text(`partial/a\0${layerIdentity("text a")}\npartial/b\0${layerIdentity("text b")}`))
    // Order is supplied: the same texts bound in another order are another identity.
    expect(a).not.toBe(boundTextsIdentity([["partial/b", "text b"], ["partial/a", "text a"]]))
    // Anchored per source: the same text under another id, and any text's change, moves it.
    expect(a).not.toBe(boundTextsIdentity([["partial/a", "text a"], ["partial/c", "text b"]]))
    expect(a).not.toBe(boundTextsIdentity([["partial/a", "text a"], ["partial/b", "text b2"]]))
    // One text is its layer identity under its name; a source added binds differently.
    expect(boundTextsIdentity([["partial/a", "text a"]])).not.toBe(layerIdentity("text a"))
    expect(a).not.toBe(boundTextsIdentity([["partial/a", "text a"], ["partial/b", "text b"], ["partial/c", "text c"]]))
  })
})

// The selection stamp (plans/0319 Stage B2, plans/0335): the sidecar records
// the built-ins the project selected by name, with each one's identity at
// the selection — a later binary names which one changed.
describe("the selection stamp (plans/0335)", () => {
  const files = { ".opencode/auto/intents/cleanroom.md": "pack text", ".opencode/auto/modes/cleanroom.md": "mode text" }
  const selection = { mode: "migrate", modeIdentity: layerIdentity("migrate resolved text") }

  test("additive: a stamp with the selection round-trips; the pre-0335 shape parses unchanged", () => {
    const withSelection = parseProvenanceStamp(renderProvenanceStamp(provenanceStampOf("cleanroom", files, selection)))
    expect(withSelection?.selection).toEqual(selection)
    // The floor: an old sidecar carries no selection and parses identically.
    const without = parseProvenanceStamp(renderProvenanceStamp(provenanceStampOf("cleanroom", files)))
    expect(without?.selection).toBeUndefined()
    expect(without?.bundleDigest).toBe(withSelection?.bundleDigest)
  })

  test("a malformed selection fails the whole parse (the unstamped floor, never a half stamp)", () => {
    const stamp = JSON.parse(renderProvenanceStamp(provenanceStampOf("cleanroom", files, selection)))
    expect(parseProvenanceStamp(JSON.stringify({ ...stamp, selection: { mode: "" } }))).toBeUndefined()
    expect(parseProvenanceStamp(JSON.stringify({ ...stamp, selection: { mode: "fix" } }))).toBeUndefined()
    expect(parseProvenanceStamp(JSON.stringify({ ...stamp, selection: "fix" }))).toBeUndefined()
  })

  test("selectionDriftRows names the bundle and the mode, each by its selection name", () => {
    const stamp = provenanceStampOf("cleanroom", files, selection)!
    // Unchanged content: both rows false.
    const quiet = selectionDriftRows(stamp, { bundleFiles: files, modeText: "migrate resolved text" })
    expect(quiet).toEqual([
      { name: 'intent bundle "cleanroom"', changed: false },
      { name: 'mode "migrate"', changed: false },
    ])
    // A changed mode text flips only the mode row.
    const modeDrift = selectionDriftRows(stamp, { bundleFiles: files, modeText: "migrate text, edited" })
    expect(modeDrift.find((row) => row.name === 'mode "migrate"')?.changed).toBe(true)
    expect(modeDrift.find((row) => row.name === 'intent bundle "cleanroom"')?.changed).toBe(false)
    // A changed bundle file flips only the bundle row.
    const bundleDrift = selectionDriftRows(stamp, { bundleFiles: { ...files, ".opencode/auto/intents/cleanroom.md": "pack text, edited" }, modeText: "migrate resolved text" })
    expect(bundleDrift.find((row) => row.name === 'intent bundle "cleanroom"')?.changed).toBe(true)
    expect(bundleDrift.find((row) => row.name === 'mode "migrate"')?.changed).toBe(false)
  })

  test("the unresolvable selections contribute no row — the quiet floor, never a guess", () => {
    const stamp = provenanceStampOf("cleanroom", files, selection)!
    expect(selectionDriftRows(stamp, {})).toEqual([])
    // A pre-0335 stamp with a resolvable mode text names no mode row.
    const old = provenanceStampOf("cleanroom", files)!
    expect(selectionDriftRows(old, { bundleFiles: files, modeText: "migrate resolved text" })).toEqual([
      { name: 'intent bundle "cleanroom"', changed: false },
    ])
  })
})

// The pure module stays pure: no managed-home writes happen outside
// materialization/sync (pinned by the module having no fs imports — the
// import-direction suite's domain; here the behavioral pin is that a
// comparison over equal inputs changes nothing on disk).
describe("purity", () => {
  test("compareProvenance over a fresh materialization leaves the directory byte-identical", async () => {
    const { dir } = await materialized()
    try {
      const before = readFileSync(join(dir, PROVENANCE_FILE), "utf8")
      mkdirSync(join(dir, ".opencode/auto/intents"), { recursive: true })
      const stamp = readStamp(dir)
      compareProvenance(stamp, diskOf(dir, stamp.files), bundleFileMap(parseIntentBundle(await binaryFiles())))
      expect(readFileSync(join(dir, PROVENANCE_FILE), "utf8")).toBe(before)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

// —— the detection sites (plans/0100 D3) ——
//
// One stale project drives both: fix's manual finding (report-only — the
// write list stays empty for the pack), status's row (the run-start
// preflight clause that drove the third retired with plans/0317). The staleness is built exactly as the incident
// left it: the on-disk pack and the sidecar predate the charter family, the
// running binary ships it — and no site blocks, exits nonzero, or writes.
import { ensurePointer } from "../src/agents-block"
import { planFix } from "../src/config-fix"
import { CONFIG_DEFAULTS } from "../src/config"
import { provenanceComparison } from "../src/bundle"
import { provenanceFindings, provenanceNoticeLine } from "../src/provenance"
import { renderStatus } from "../src/status"
import { freshRepo, git } from "./fixtures/runner"

// An initialized, committed project with the faithful bundle materialized;
// `stale` rewrites the pack and the sidecar to the pre-charter-family bytes
// an older binary would have written (the incident's exact shape).
async function bundleProject(stale: boolean): Promise<string> {
  const dir = await freshRepo()
  const files = await resolveIntentBundle("faithful")
  await materializeIntentBundle(dir, parseIntentBundle(files!))
  if (stale) {
    const packRel = ".opencode/auto/intents/faithful.md"
    const current = readFileSync(join(dir, packRel), "utf8")
    const old = `${current.slice(0, current.indexOf("### verify-plan-test")).trimEnd()}\n`
    await Bun.write(join(dir, packRel), old)
    const map = bundleFileMap(parseIntentBundle(files!))
    map[packRel] = old
    await Bun.write(join(dir, PROVENANCE_FILE), renderProvenanceStamp(provenanceStampOf("faithful", map)))
  }
  await Bun.write(join(dir, ".gitignore"), "tmp/\n.auto/\n")
  await Bun.write(join(dir, ".opencode/auto/config.json"), `${JSON.stringify({ ...CONFIG_DEFAULTS, intent: "faithful", phases: "survey,analysis,design,implement,test,acceptance" }, null, 2)}\n`)
  await ensurePointer(dir)
  await git(dir, "add", "-A")
  await git(dir, "commit", "-qm", "init")
  return dir
}

describe("the detection sites (plans/0100 D3)", () => {
  test("a current stamp stays silent everywhere: no line, no finding, no row", async () => {
    const dir = await bundleProject(false)
    try {
      const comparison = await provenanceComparison(dir)
      expect(comparison).toBeDefined()
      expect(provenanceNoticeLine(comparison!)).toBeUndefined()
      expect(provenanceFindings(comparison!)).toEqual([])
      const plan = await planFix(dir)
      expect(plan.findings.filter((finding) => finding.path.startsWith(".opencode/auto/intents") || finding.path.startsWith(".opencode/auto/modes") || finding.path.startsWith(".opencode/auto/phases"))).toEqual([])
      expect(await renderStatus(dir)).not.toContain("stale")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("the stale pack: the comparison names the missing charter and the notice line teaches sync", async () => {
    const dir = await bundleProject(true)
    try {
      const comparison = await provenanceComparison(dir)!
      expect(comparison).toBeDefined()
      const state = comparison!.files[".opencode/auto/intents/faithful.md"]!
      expect(state.state).toBe("stale")
      if (state.state === "stale") {
        expect(state.direction).toBe("binary-newer")
        // The aged pack predates the whole per-phase charter family: the
        // running binary's bundle carries both closing-phase sections.
        expect(state.added).toEqual(["### verify-plan-test", "### verify-plan-acceptance"])
      }
      const line = provenanceNoticeLine(comparison!)
      expect(line).toContain("intent bundle faithful")
      expect(line).toContain("### verify-plan-test")
      expect(line).toContain("sync")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("fix reports the stale pack as a manual finding and writes nothing for it", async () => {
    const dir = await bundleProject(true)
    try {
      const plan = await planFix(dir)
      const finding = plan.findings.find((item) => item.path === ".opencode/auto/intents/faithful.md")
      expect(finding).toBeDefined()
      expect(finding!.class).toBe("manual")
      expect(finding!.problem).toContain("### verify-plan-test")
      expect(finding!.problem).toContain("sync")
      // Report-only: no write touches any managed file.
      expect(plan.writes.map((write) => write.path)).not.toContain(".opencode/auto/intents/faithful.md")
      // The pack on disk is untouched by planning alone.
      const before = readFileSync(join(dir, ".opencode/auto/intents/faithful.md"), "utf8")
      for (const write of plan.writes) await write.apply()
      expect(readFileSync(join(dir, ".opencode/auto/intents/faithful.md"), "utf8")).toBe(before)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("status carries the row in the fix finding's shape, person-edited included", async () => {
    const dir = await bundleProject(true)
    try {
      const lines = await renderStatus(dir)
      expect(lines.some((line) => line.includes("⚠ .opencode/auto/intents/faithful.md: stale") && line.includes("### verify-plan-test"))).toBe(true)
      // A person-edited managed file is a row too (stale files are not the
      // only finding class fix and status share).
      const packPath = join(dir, ".opencode/auto/intents/faithful.md")
      await Bun.write(packPath, `${readFileSync(packPath, "utf8").trimEnd()}\n\n### my-own-section\n\nOurs.\n`)
      const edited = await renderStatus(dir)
      expect(edited.some((line) => line.includes("edited after materialization") && line.includes("### my-own-section"))).toBe(true)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
