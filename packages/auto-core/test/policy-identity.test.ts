// Policy identity (plans/0319 Stage C1, plans/0351): the per-layer resolution
// of a composition and the record of its identities, and the formulation
// todo's stamps over a real project — the home's pure half (the record, the
// frame's texts off the engine's events, the registry layers' resolved
// texts, the round layer's documents and their absence when one cannot be
// read back), then the stamps the construction lands: determinism, layer
// independence, the absent layer, a tree changing under the operation, the
// additive floor (a pre-0351 todo parses and is kept), the refusal of a
// stamp on a planned task, the synthesized construction's own stamps, and
// the pin that no stamp reaches a grant's prompt.
import { afterEach, describe, expect, spyOn, test } from "bun:test"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { BRIEF_FILE } from "../src/brief"
import { CONFIG_FILE } from "../src/config"
import { applyFix, formatFixPlan, planFix } from "../src/config-fix"
import { renderHelperBrief } from "../src/driver-helper"
import { renderStatus } from "../src/status"
import { parseUnitDoc, UNIT_FIELD_LINE } from "../src/document/unit"
import { composeSynthesizedTodo, constructPhaseFloor, readExecutorPreview, readFormulationBaseInput, readSynthesisAssembly } from "../src/executor-steps"
import { openExecutorCoordinator } from "../src/executor-coordinator"
import { constructFormulation } from "../src/formulate"
import { resolvedIntentText } from "../src/intent/load"
import { resolvedModeText } from "../src/mode"
import { loadPhaseTypes } from "../src/phases/custom"
import { builtinTypeText, phaseType } from "../src/phases/registry"
import {
  LAYER_ORDER,
  POLICY_FIELD_LAYERS,
  POLICY_FIELD_NAMES,
  comparePolicy,
  compositionOf,
  frameTextsOf,
  policyFieldLines,
  policyFieldName,
  policyRecord,
  readRoundTexts,
  registryTexts,
  type PolicyRecord,
  type RoundSource,
} from "../src/policy-identity"
import { boundTextsIdentity, compositionIdentity, layerIdentity, sha256Text } from "../src/provenance"
import { loadPlan, newTaskProblems, renderTaskTodo, taskBody, taskIndexPath, taskStatePaths, type PlanPhase } from "../src/tasks"
import { collectRenders, parsePartials, renderTemplate, renderText, loadPromptLibrary } from "../src/template"
import { transferDeterministic } from "../src/transfer"
import { captureRun } from "./fixtures/capture"

const HEX64 = /^[0-9a-f]{64}$/
const IMPLICIT: PlanPhase = { round: "R-01", id: "P01", dir: "docs/R-01/P01-implement" }
// The built-in shared partials as the library loads them (readTemplate trims
// the file): the frame texts a built-in render reads.
const BUILTIN_PARTIALS = parsePartials(readFileSync(join(import.meta.dir, "..", "templates", "prompts", "_partials.md"), "utf8").trim())

// —— fixtures ——

const projects: string[] = []
const undoers: Array<() => void> = []
afterEach(() => {
  for (const undo of undoers.splice(0).reverse()) undo()
  for (const dir of projects.splice(0)) rmSync(dir, { recursive: true, force: true })
})

function git(dir: string, ...args: string[]) {
  const result = Bun.spawnSync(["git", "-C", dir, ...args], { env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" } })
  if (result.exitCode) throw new Error(result.stderr.toString())
  return result.stdout.toString()
}
function write(dir: string, path: string, text: string) {
  const file = join(dir, path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text)
}
function commit(dir: string, message = "Fixture") {
  git(dir, "add", ".")
  git(dir, "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-qm", message)
}
function project(config: Record<string, unknown> = {}) {
  const dir = mkdtempSync(join(tmpdir(), "policy-identity-"))
  projects.push(dir)
  git(dir, "init")
  write(dir, ".gitignore", ".auto/\ntmp/\n")
  write(dir, CONFIG_FILE, JSON.stringify({ ...config }))
  return dir
}
// An open round over the given phase types, its index uncommitted; the units
// carry their resolved entries (a project type read from the directory).
async function phased(dir: string, types: string[]) {
  write(dir, "docs/R-01/phases.md", `# Phases\n\n${types.map((type, i) => `- [ ] P0${i + 1} ${type}`).join("\n")}\n`)
  const entries = await loadPhaseTypes(dir)
  return types.map((type, i) => {
    const path = `docs/R-01/P0${i + 1}-${type}`
    write(dir, `${path}/todo.md`, "# Phase\n")
    return { round: "R-01", id: `P0${i + 1}`, type, entry: entries.find((entry) => entry.type === type)!, dir: path }
  })
}

// A project mode and pack of the test's own (no real project's words): the
// floor renders the mode's init alone and one pack section it never binds.
const MODE_ONE = "# probe\n\n## init\n\nPROBE-MODE-INIT: arrange the work in one wave.\n\n## exec\n\nPROBE-MODE-EXEC: judge it by the specification.\n"
const MODE_TWO_EXEC = MODE_ONE.replace("judge it by the specification", "judge it by the specification and the fixtures")
const PACK_ONE = "# probe\n\n## quality\n\n### unbound\n\nPROBE-PACK-ONE: a section no floor renders.\n"
const PACK_TWO = PACK_ONE.replace("PROBE-PACK-ONE", "PROBE-PACK-TWO")
const TYPE_ONE = "# Probe phase\n\n## plan duties\n\nPROBE-DUTIES: plan the probe.\n"
const TYPE_TWO_DECOMPOSE = `${TYPE_ONE}\n## decompose duties\n\nPROBE-DECOMPOSE: split by surface.\n`
const ROUND = "# Round R-01\n\n## Goal\n\nPROBE-ROUND: ship the widget.\n"
const PLAN_INPUT = "Reimplement the widget from the specification alone."
const BRIEF = "The reference implementation lives at ../legacy.\n"

// The stamps of a todo document, keyed by layer (undefined where absent).
function stamps(todo: string): Record<string, string | undefined> {
  const { fields } = parseUnitDoc(todo)
  return Object.fromEntries(POLICY_FIELD_LAYERS.map((layer) => [layer, fields[policyFieldName(layer).toLowerCase()]]))
}
// The layers whose identity differs between two records.
const moved = (a: PolicyRecord, b: PolicyRecord): string[] => LAYER_ORDER.filter((layer) => a.layers[layer] !== b.layers[layer])
const strip = (todo: string): string => todo.replace(/^Policy-[A-Za-z]+: [0-9a-f]{64}\n/gm, "")

// Every layer a floor can bind: the default pack, a project mode, a project
// phase type, the brief, the round brief and the planning input.
async function everyLayerProject() {
  const dir = project({ mode: "probe", intent: "probe" })
  write(dir, ".opencode/auto/modes/probe.md", MODE_ONE)
  write(dir, ".opencode/auto/intents/probe.md", PACK_ONE)
  write(dir, ".opencode/auto/phases/probe.md", TYPE_ONE)
  const [phase] = await phased(dir, ["probe", "implement"])
  write(dir, "docs/R-01/round.md", ROUND)
  write(dir, `${phase.dir}/plan-input.md`, `${PLAN_INPUT}\n`)
  write(dir, BRIEF_FILE, BRIEF)
  commit(dir, "round setup")
  return { dir, phase }
}

// The tree changes under the operation (plans/0351): the brief is removed
// between the read that fed the floor's render and the identity home's
// read-back. The hook is the render's own read — `Bun.file` on the brief's
// path, called under readFormulationBaseInput (the stack names it; the
// synthesize assembly's own earlier read of the brief stands): the read
// hands the render its text and removes the file. `back`, when given, runs
// at the first read under constructFormulation — the document is back before
// the unit's clean-tree gate (a transient unreadability waited out).
function briefVanishesUnderTheBaseInput(dir: string, back?: () => void) {
  const target = join(dir, BRIEF_FILE)
  const real = Bun.file
  let restored = false
  const spy = spyOn(Bun, "file").mockImplementation((path) => {
    const stack = new Error().stack ?? ""
    if (back !== undefined && !restored && stack.includes("at constructFormulation (")) {
      restored = true
      back()
    }
    const file = real(path as string)
    if (path !== target || !stack.includes("at readFormulationBaseInput (")) return file
    return Object.create(file, {
      text: {
        value: async () => {
          const text = await file.text()
          rmSync(target)
          return text
        },
      },
    })
  })
  // The real `Bun.file` back however the test ends — the caller's restore,
  // or the afterEach undoers when a read under the hook throws.
  let live = true
  const restore = () => {
    if (live) {
      live = false
      spy.mockRestore()
    }
  }
  undoers.push(restore)
  return { restore }
}

// —— the home's pure half ——

describe("the record (plans/0351)", () => {
  test("one identity per resolved layer — a single text is the layer identity, several texts compose under their ids; an unresolved layer is absent; nothing resolved is no record", () => {
    const record = policyRecord({
      frame: [["partial/a", "frame text a"], ["partial/b", "frame text b"]],
      intent: "pack text",
      mode: "mode text",
      phase: "type text",
      round: [["docs/R-01/round.md", "round text"], [BRIEF_FILE, "brief text"]],
      unit: "the todo",
    })!
    expect(record.layers).toEqual({
      frame: boundTextsIdentity([["partial/a", "frame text a"], ["partial/b", "frame text b"]]),
      intent: layerIdentity("pack text"),
      mode: layerIdentity("mode text"),
      phase: layerIdentity("type text"),
      round: boundTextsIdentity([["docs/R-01/round.md", "round text"], [BRIEF_FILE, "brief text"]]),
      unit: layerIdentity("the todo"),
    })
    // A layer that resolved nothing — an empty many-text layer as much as an
    // absent one — is absent from the record: never a digest of nothing.
    const partial = policyRecord({ intent: "pack text", frame: [], round: [] })!
    expect(partial.layers).toEqual({ intent: layerIdentity("pack text") })
    expect(policyRecord({})).toBeUndefined()
    expect(policyRecord({ frame: [], round: [] })).toBeUndefined()
  })

  test("compositionOf is 0334's primitive over the ordered (layer, identity) pairs the record holds — the order supplied, an absent layer no pair; no layer, no composition", () => {
    const record = policyRecord({ intent: "pack text", round: [["a", "b"]], frame: [["partial/a", "text"]] })!
    const expected = compositionIdentity([
      ["frame", boundTextsIdentity([["partial/a", "text"]])],
      ["intent", layerIdentity("pack text")],
      ["round", boundTextsIdentity([["a", "b"]])],
    ])
    expect(compositionOf(record)).toBe(expected)
    // The supplied order, not the record's key order or a canonical sort.
    const scrambled = { layers: { round: record.layers.round, intent: record.layers.intent, frame: record.layers.frame } } as PolicyRecord
    expect(compositionOf(scrambled)).toBe(expected)
    expect(compositionOf(policyRecord({ intent: "pack text", mode: "mode text" })!)).toBe(compositionIdentity([["intent", layerIdentity("pack text")], ["mode", layerIdentity("mode text")]]))
    expect(compositionOf({ layers: {} })).toBeUndefined()
  })

  test("the field grammar: the order names each layer once; the todo stamps every layer but the unit, one `Policy-<Layer>:` line each after the digest, a line the unit grammar parses", () => {
    expect(LAYER_ORDER).toEqual(["frame", "intent", "mode", "phase", "round", "unit"])
    expect(new Set(LAYER_ORDER).size).toBe(LAYER_ORDER.length)
    // The formulation todo IS the unit: a document cannot carry its own digest.
    expect(POLICY_FIELD_LAYERS).toEqual(["frame", "intent", "mode", "phase", "round"])
    expect(POLICY_FIELD_NAMES).toEqual(["Policy-Frame", "Policy-Intent", "Policy-Mode", "Policy-Phase", "Policy-Round"])
    expect(policyFieldName("unit")).toBe("Policy-Unit")
    const record = policyRecord({ frame: [["partial/a", "t"]], intent: "i", mode: "m", phase: "p", round: [["r", "t"]], unit: "u" })!
    expect(policyFieldLines(record)).toEqual([
      `Policy-Frame: ${record.layers.frame}`,
      `Policy-Intent: ${record.layers.intent}`,
      `Policy-Mode: ${record.layers.mode}`,
      `Policy-Phase: ${record.layers.phase}`,
      `Policy-Round: ${record.layers.round}`,
    ])
    // Every line is a field of the unit grammar's own shape and reads back under its key.
    for (const line of policyFieldLines(record)) {
      expect(UNIT_FIELD_LINE.test(line)).toBe(true)
      expect(line).toMatch(/^Policy-[A-Za-z]+: [0-9a-f]{64}$/)
    }
    expect(policyFieldLines(policyRecord({ mode: "m" })!)).toEqual([`Policy-Mode: ${layerIdentity("m")}`])
    expect(policyFieldLines({ layers: { unit: "u" } })).toEqual([])
  })
})

describe("what a composition reads — the frame layer off the engine's events", () => {
  test("every partial a render reached and every template it rendered, by name with the library's effective text, in read order; a name read twice is one text", () => {
    const builtin = collectRenders(() => [renderText("{{> task-depends}}", {}), renderText("{{> doc-layout}}", {}), renderText("{{> task-depends}}", {})].join("\n"))
    expect(frameTextsOf(builtin.events)).toEqual([
      ["partial/task-depends", BUILTIN_PARTIALS["task-depends"]],
      ["partial/doc-layout", BUILTIN_PARTIALS["doc-layout"]],
    ])
    // A registry template is frame content by its name, with the text it rendered.
    const template = collectRenders(() => renderText("{{> task-decompose}}", {}) + renderTemplate("digest-index", { total: "10", cap: "20", index: "- docs/R-01/prior-kb.md" }))
    expect(template.events.map((event) => event.kind)).toEqual(["text", "template"])
    expect(template.events[1]!.text).toContain("{{index}}")
    expect(frameTextsOf(template.events)).toEqual([["partial/task-decompose", BUILTIN_PARTIALS["task-decompose"]], ["template/digest-index", template.events[1]!.text]])
    expect(frameTextsOf([])).toEqual([])
  })

  test("the frame's stamp follows the library: a project's partial overlay is the text the render read", () => {
    const dir = project()
    write(dir, ".opencode/auto/prompts/_partials.md", `# Shared prompt partials\n\n## doc-layout\n\n${BUILTIN_PARTIALS["doc-layout"]}\nSTAMP-PROBE: the project's own line.\n`)
    const library = loadPromptLibrary(dir)
    const overlay = collectRenders(() => renderText("{{> doc-layout}}", {}, library))
    write(dir, ".opencode/auto/prompts/_partials.md", "## doc-layout\nNEWER OVERLAY")
    expect(renderText("{{> doc-layout}}", {}, loadPromptLibrary(dir))).toBe("NEWER OVERLAY")
    expect(frameTextsOf(overlay.events)).toEqual([["partial/doc-layout", `${BUILTIN_PARTIALS["doc-layout"]}\nSTAMP-PROBE: the project's own line.`]])
  })
})

describe("what a composition renders under — the registry layers' resolved texts", () => {
  test("intent, mode and phase resolve through the loaders' own order — a built-in to its file's bytes, an overlay over it; what the composition does not render under is absent", async () => {
    const dir = project()
    const templates = join(import.meta.dir, "..", "templates")
    // The built-in floor: the file's bytes — the identity equals `sha256sum` of the file.
    const builtins = registryTexts({ pack: "default", mode: "migrate", entry: phaseType("implement")! })
    expect(builtins).toEqual({
      intent: readFileSync(join(templates, "intents", "default.md"), "utf8"),
      mode: readFileSync(join(templates, "modes", "migrate.md"), "utf8"),
      phase: builtinTypeText(phaseType("implement")!),
    })
    expect(layerIdentity(builtins.intent!)).toBe(sha256Text(readFileSync(join(templates, "intents", "default.md"), "utf8")))
    // The sidecar's selection stamp and the todo's mode stamp digest one text (0335 and 0351).
    expect(layerIdentity(builtins.mode!)).toBe(layerIdentity(resolvedModeText(undefined, "migrate")!))
    expect(layerIdentity(builtins.intent!)).toBe(layerIdentity(resolvedIntentText(undefined, "default")!))
    // The overlay wins; a project type is its file.
    write(dir, ".opencode/auto/intents/default.md", PACK_ONE.replace("# probe", "# default"))
    write(dir, ".opencode/auto/modes/migrate.md", MODE_ONE.replace("# probe", "# migrate"))
    write(dir, ".opencode/auto/phases/probe.md", TYPE_ONE)
    const [probe] = await phased(dir, ["probe", "implement"])
    expect(registryTexts({ dir, pack: "default", mode: "migrate", entry: probe.entry })).toEqual({
      intent: PACK_ONE.replace("# probe", "# default"),
      mode: MODE_ONE.replace("# probe", "# migrate"),
      phase: TYPE_ONE,
    })
    // Absent: a composition rendering under no mode or no entry, a name nothing resolves.
    expect(registryTexts({ pack: "default" })).toEqual({ intent: readFileSync(join(templates, "intents", "default.md"), "utf8") })
    expect(registryTexts({ dir, pack: "never-registered", mode: "never-registered" })).toEqual({})
  })
})

describe("what a composition binds — the round layer's documents", () => {
  const SOURCES: RoundSource[] = [
    { id: BRIEF_FILE, path: BRIEF_FILE },
    { id: "docs/R-01/round.md", path: "docs/R-01/round.md" },
    { id: "prior-round digest", text: "the block as handed" },
  ]
  // What `sha256sum <file>` answers: the hash of the file's own bytes.
  const sha256OfFile = (file: string) => new Bun.CryptoHasher("sha256").update(readFileSync(file)).digest("hex")

  test("a file-backed source is the document's bytes — a comment the readers strip and a byte order mark included; a derived text is the composition's own; the binding order stands", () => {
    const dir = project()
    write(dir, "docs/R-01/round.md", "<!-- a hint the readers strip -->\n" + ROUND)
    write(dir, BRIEF_FILE, `\uFEFF${BRIEF}`)
    expect(readRoundTexts(dir, SOURCES)).toEqual([
      [BRIEF_FILE, `\uFEFF${BRIEF}`],
      ["docs/R-01/round.md", "<!-- a hint the readers strip -->\n" + ROUND],
      ["prior-round digest", "the block as handed"],
    ])
    // The layer's stamp composes what `sha256sum` answers per file: the
    // document's own bytes, the mark and the comment included — the same
    // read as every file-backed layer.
    const files = [
      [BRIEF_FILE, sha256OfFile(join(dir, BRIEF_FILE))],
      ["docs/R-01/round.md", sha256OfFile(join(dir, "docs/R-01/round.md"))],
    ]
    expect(boundTextsIdentity(readRoundTexts(dir, SOURCES.slice(0, 2))!)).toBe(sha256Text(files.map(([id, sha]) => `${id}\0${sha}`).join("\n")))
    expect(readRoundTexts(dir, [])).toEqual([])
  })

  test("a bound document that cannot be read back leaves the round layer absent — the whole layer, never a shorter list, never a throw", () => {
    const dir = project()
    write(dir, BRIEF_FILE, BRIEF)
    write(dir, "docs/R-01/round.md", ROUND)
    expect(readRoundTexts(dir, SOURCES)).toEqual([[BRIEF_FILE, BRIEF], ["docs/R-01/round.md", ROUND], ["prior-round digest", "the block as handed"]])
    // The tree changed under the operation: a document removed after the
    // render read it, then a directory in its place.
    rmSync(join(dir, "docs/R-01/round.md"))
    expect(readRoundTexts(dir, SOURCES)).toBeUndefined()
    mkdirSync(join(dir, "docs/R-01/round.md"))
    expect(readRoundTexts(dir, SOURCES)).toBeUndefined()
    rmSync(join(dir, "docs/R-01/round.md"), { recursive: true })
    write(dir, "docs/R-01/round.md", ROUND)
    expect(readRoundTexts(dir, SOURCES)).toHaveLength(3)
    // The first of the list gone — the documents beside it still resolve,
    // and the layer is absent as a whole.
    rmSync(join(dir, BRIEF_FILE))
    const round = readRoundTexts(dir, SOURCES)
    expect(round).toBeUndefined()
    // The record the derivation builds from it: the other four layers land,
    // the round absent, no Policy-Round line.
    const record = policyRecord({ frame: [["partial/task-depends", "t"]], intent: "i", mode: "m", phase: "p", ...(round !== undefined ? { round } : {}) })!
    expect(Object.keys(record.layers)).toEqual(["frame", "intent", "mode", "phase"])
    expect(policyFieldLines(record).map((line) => line.split(":")[0])).toEqual(["Policy-Frame", "Policy-Intent", "Policy-Mode", "Policy-Phase"])
  })
})

// —— the formulation todo's stamps ——

test("policy comparison distinguishes equal, absent and unavailable records and names added or removed layers", () => {
  const recorded = policyRecord({ mode: "old mode", unit: "task text" })
  expect(comparePolicy(undefined, recorded)).toBeUndefined()
  expect(comparePolicy(recorded, recorded)).toBeUndefined()
  expect(comparePolicy(recorded, undefined)).toEqual({ unavailable: true })
  expect(comparePolicy(recorded, policyRecord({ frame: [["whole", "new frame"]], mode: "old mode" })))
    .toEqual({ layers: ["frame", "unit"] })
})

describe("the formulation todo's stamps (plans/0319 Stage C1)", () => {
  test("determinism: the same tree derives the same record, and the landed todo carries it — five fields after the digest, each the record's own value", async () => {
    const { dir, phase } = await everyLayerProject()
    const first = (await readFormulationBaseInput(dir, { phase })).policy!
    const second = (await readFormulationBaseInput(dir, { phase })).policy!
    expect(second).toEqual(first)
    expect(Object.keys(first.layers)).toEqual(["frame", "intent", "mode", "phase", "round"])
    // Each layer is the identity of its resolved content, derived here the way the home documents it.
    expect(first.layers.frame).toBe(boundTextsIdentity([["partial/task-depends", BUILTIN_PARTIALS["task-depends"]!], ["partial/task-decompose", BUILTIN_PARTIALS["task-decompose"]!], ["partial/doc-layout", BUILTIN_PARTIALS["doc-layout"]!]]))
    expect(first.layers.intent).toBe(sha256Text(PACK_ONE))
    expect(first.layers.mode).toBe(sha256Text(MODE_ONE))
    expect(first.layers.phase).toBe(sha256Text(TYPE_ONE))
    expect(first.layers.round).toBe(boundTextsIdentity([[BRIEF_FILE, BRIEF], ["docs/R-01/round.md", ROUND], [`${phase.dir}/plan-input.md`, `${PLAN_INPUT}\n`]]))
    const landed = await constructPhaseFloor(dir, phase)
    if (landed.type !== "constructed") throw new Error(JSON.stringify(landed))
    const todo = readFileSync(join(dir, `docs/${landed.id}/todo.md`), "utf8")
    expect(stamps(todo)).toEqual(first.layers)
    // The block: the digest, then the stamps in the order's layers.
    const block = todo.split("\n\n## Goal")[0]!.split("\n")
    expect(block.slice(-6).map((line) => line.split(":")[0])).toEqual(["Floor-Digest", ...POLICY_FIELD_NAMES])
    expect(block.slice(-5).join("\n")).toBe(policyFieldLines(first).join("\n"))
    for (const value of Object.values(first.layers)) expect(value).toMatch(HEX64)
  })

  test("status, driver-helper and fix name the same floor drift and leave its stamps intact", async () => {
    const { dir, phase } = await everyLayerProject()
    const landed = await constructPhaseFloor(dir, phase)
    if (landed.type !== "constructed") throw new Error(JSON.stringify(landed))
    const path = `docs/${landed.id}/todo.md`
    const todo = readFileSync(join(dir, path), "utf8")
    const rows = async () => [
      (await renderStatus(dir)).join("\n"),
      (await renderHelperBrief(dir, { phases: "probe" })).join("\n"),
      formatFixPlan(await planFix(dir)),
    ]
    for (const view of await rows()) expect(view).not.toContain("policy drift")
    write(dir, ".opencode/auto/modes/probe.md", MODE_TWO_EXEC)
    write(dir, ".opencode/auto/prompts/_partials.md", `# Shared prompt partials\n\n## doc-layout\n\n${BUILTIN_PARTIALS["doc-layout"]}\nC4: project overlay.\n`)
    for (const view of await rows()) expect(view).toContain(`${path}: policy drift in frame, mode`)
    const fix = await planFix(dir)
    expect(fix.findings.find((finding) => finding.policyDrift)?.class).toBe("info")
    await applyFix(fix)
    expect(readFileSync(join(dir, path), "utf8")).toBe(todo)
    write(dir, path, strip(todo))
    for (const view of await rows()) expect(view).not.toContain("policy drift")
  })

  test("layer independence: an edit of one layer's content moves that layer's stamp alone", async () => {
    const { dir, phase } = await everyLayerProject()
    const derive = async () => {
      const base = await readFormulationBaseInput(dir, { phase })
      return { policy: base.policy!, digest: base.digest }
    }
    const before = await derive()
    // The mode file's exec section: the floor renders init alone — the floor
    // digest stands, the layer's file moved.
    write(dir, ".opencode/auto/modes/probe.md", MODE_TWO_EXEC)
    commit(dir, "edit the mode's exec section")
    const mode = await derive()
    expect(moved(before.policy, mode.policy)).toEqual(["mode"])
    expect(mode.digest).toBe(before.digest)
    // The pack: a section no floor renders.
    write(dir, ".opencode/auto/intents/probe.md", PACK_TWO)
    commit(dir, "edit an unbound pack section")
    const intent = await derive()
    expect(moved(mode.policy, intent.policy)).toEqual(["intent"])
    expect(intent.digest).toBe(before.digest)
    // The phase type file: a section the floor never renders.
    write(dir, ".opencode/auto/phases/probe.md", TYPE_TWO_DECOMPOSE)
    commit(dir, "add the type's decompose duties")
    const phaseType_ = await derive()
    expect(moved(intent.policy, phaseType_.policy)).toEqual(["phase"])
    expect(phaseType_.digest).toBe(before.digest)
    // A round document: a comment the brief reader strips — the fed text and
    // the floor stand, the document's bytes moved.
    write(dir, "docs/R-01/round.md", `<!-- a hint, never content -->\n${ROUND}`)
    commit(dir, "comment in the round brief")
    const round = await derive()
    expect(moved(phaseType_.policy, round.policy)).toEqual(["round"])
    expect(round.digest).toBe(before.digest)
    // The frame: a project's partial overlay — the one edit that reaches the
    // document, and still its layer's stamp alone.
    write(dir, ".opencode/auto/prompts/_partials.md", `# Shared prompt partials\n\n## doc-layout\n\n${BUILTIN_PARTIALS["doc-layout"]}\nSTAMP-PROBE: the project's own line.\n`)
    commit(dir, "overlay a shared partial")
    const frame = await derive()
    expect(moved(round.policy, frame.policy)).toEqual(["frame"])
    expect(frame.digest).not.toBe(before.digest)
    // The composition identity moved with each of them, and tracks the record.
    expect(new Set([before, mode, intent, phaseType_, round, frame].map((state) => compositionOf(state.policy))).size).toBe(6)
    expect(compositionOf(frame.policy)).toBe(compositionIdentity(LAYER_ORDER.flatMap((layer) => (frame.policy.layers[layer] === undefined ? [] : [[layer, frame.policy.layers[layer]!]]))))
  })

  test("the absent layer: a floor binding no round document carries no Policy-Round — absent, never a digest of nothing", async () => {
    const dir = project()
    const [phase] = await phased(dir, ["implement"])
    commit(dir, "round setup")
    const base = await readFormulationBaseInput(dir, { phase })
    expect(Object.keys(base.policy!.layers)).toEqual(["frame", "intent", "mode", "phase"])
    const landed = await constructPhaseFloor(dir, phase)
    if (landed.type !== "constructed") throw new Error(JSON.stringify(landed))
    const todo = readFileSync(join(dir, `docs/${landed.id}/todo.md`), "utf8")
    expect(todo).not.toContain("Policy-Round:")
    expect(stamps(todo)).toEqual({ frame: base.policy!.layers.frame, intent: base.policy!.layers.intent, mode: base.policy!.layers.mode, phase: base.policy!.layers.phase, round: undefined })
  })

  test("the tree changes under the operation: a bound document vanishing before the read-back leaves the round layer absent — the derivation, the floor construction and the wire's preview resolve, four stamps landing, nothing thrown", async () => {
    const { dir, phase } = await everyLayerProject()
    // The synthesize assembly derives only under a charter: the probe pack
    // gains the verify-plan guarantee (the other layers stand).
    write(dir, ".opencode/auto/intents/probe.md", `${PACK_ONE}\n## guarantees\n\n### verify-plan\n\nThe charter bar the plan must serve: every obligation the sources name becomes a planned task.\n`)
    commit(dir, "the charter")
    const target = join(dir, BRIEF_FILE)
    // The brief back as committed: the tree clean again.
    const restore = () => write(dir, BRIEF_FILE, BRIEF)
    // The derivation: the render bound the brief (its text is in the floor
    // body), the round layer is absent, the other four resolve.
    const derivation = briefVanishesUnderTheBaseInput(dir)
    const base = await readFormulationBaseInput(dir, { phase })
    derivation.restore()
    expect(existsSync(target)).toBe(false)
    expect(base.input.brief).toBe(BRIEF.trim())
    expect(JSON.stringify(base.todo)).toContain("reference implementation")
    expect(Object.keys(base.policy!.layers)).toEqual(["frame", "intent", "mode", "phase"])
    expect(policyFieldLines(base.policy!)).toHaveLength(4)
    restore()
    // The floor construction: the document back before the unit's gate, the
    // todo lands with four stamps and the brief's text in its body.
    const construction = briefVanishesUnderTheBaseInput(dir, restore)
    const landed = await constructPhaseFloor(dir, phase)
    construction.restore()
    if (landed.type !== "constructed") throw new Error(JSON.stringify(landed))
    const todo = readFileSync(join(dir, `docs/${landed.id}/todo.md`), "utf8")
    expect(existsSync(target)).toBe(true)
    expect(git(dir, "status", "--short")).toBe("")
    expect(stamps(todo)).toEqual({ ...base.policy!.layers, round: undefined })
    expect(taskBody(todo)).toContain("reference implementation")
    // The wire path answers over such a tree: the preview's synthesize step
    // (the claimable re-voicing over the landed floor), its sources carrying
    // the brief the assembly read before the base input did; and the
    // assembly the snapshot reads — the same four-layer record.
    const wire = briefVanishesUnderTheBaseInput(dir)
    const preview = await readExecutorPreview(dir)
    wire.restore()
    restore()
    if (preview.kind !== "synthesize") throw new Error(JSON.stringify(preview))
    expect(preview.prompt).toContain("reference implementation")
    const snapshot = briefVanishesUnderTheBaseInput(dir)
    const assembly = await readSynthesisAssembly(dir)
    snapshot.restore()
    restore()
    expect(Object.keys(assembly!.policy!.layers)).toEqual(["frame", "intent", "mode", "phase"])
    expect(assembly!.baseInput.brief).toBe(BRIEF.trim())
  })

  test("the additive floor: a pre-0351 todo parses, loads and is kept byte-for-byte by the digest-keep; a reconstruct alone writes the stamps", async () => {
    const dir = project()
    await phased(dir, ["implement"])
    write(dir, "docs/R-01/round.md", ROUND)
    commit(dir, "round setup")
    expect(await transferDeterministic(dir, { phases: "implement" })).toBe(0)
    const todoPath = "docs/T-001/todo.md"
    const stamped = readFileSync(join(dir, todoPath), "utf8")
    expect(Object.values(stamps(stamped)).every((value) => value !== undefined && HEX64.test(value))).toBe(true)
    // The todo a binary before plans/0351 landed: the same floor, no stamps.
    const legacy = strip(stamped)
    expect(legacy.split("\n\n## Goal")[0]!.split("\n").at(-1)).toMatch(/^Floor-Digest: [0-9a-f]{16}$/)
    write(dir, todoPath, legacy)
    commit(dir, "a pre-0351 todo")
    const head = git(dir, "rev-parse", "HEAD").trim()
    expect(await transferDeterministic(dir, { phases: "implement" })).toBe(0)
    // Kept as written — not rewritten to gain its stamps — and nothing committed.
    expect(readFileSync(join(dir, todoPath), "utf8")).toBe(legacy)
    expect(git(dir, "rev-parse", "HEAD").trim()).toBe(head)
    // It parses and loads as the formulation unit, its body without any stamp.
    const plan = await loadPlan(dir, IMPLICIT)
    expect(plan.tasks.map((task) => [task.id, task.formulate])).toEqual([["T-001", "R-01.P01"]])
    expect(taskBody(legacy)).not.toContain("Policy-")
    expect(taskBody(stamped)).toBe(taskBody(legacy))
    expect(parseUnitDoc(stamped).fields["policy-frame"]).toMatch(HEX64)
    // A reconstruct bypasses the keep: fresh stamps, the same digest line, the
    // document the first construction landed.
    expect(await transferDeterministic(dir, { phases: "implement", resynthesize: true })).toBe(0)
    expect(readFileSync(join(dir, todoPath), "utf8")).toBe(stamped)
  })

  test("a planned task carrying a stamp is refused — each field in the marker guards' own voice, the near-miss shapes in the scan's", async () => {
    const dir = project()
    const [phase] = await phased(dir, ["implement"])
    write(dir, taskIndexPath(IMPLICIT), "# Tasks\n\n- [ ] T-001 Formulate the Implementation tasks\n")
    commit(dir, "round setup")
    for (const [i, layer] of POLICY_FIELD_LAYERS.entries()) {
      const id = `T-00${i + 2}`
      const field = policyFieldName(layer)
      const task = renderTaskTodo({ id, title: `The ${id} deliverable`, phase: "R-01.P01", depends: "none", goal: "Deliver the named module.", scope: "The module and its fixtures.", acceptance: "The module reads back with the declared behavior." })
      // A session copying its own todo's field block onto a task it planned.
      write(dir, `docs/${id}/todo.md`, task.replace("Phase: R-01.P01\n", `Phase: R-01.P01\n${field}: ${"0".repeat(64)}\n`))
      const checked = await newTaskProblems(dir, { round: "R-01", id: "P01", dir: phase.dir }, id, { before: new Set(), numberStart: 2 })
      expect(checked.problems).toEqual([`docs/${id}/todo.md carries a \`${field}:\` field — the driver's record of which content produced the formulation unit (plans/0351); remove the field line`])
    }
    // The near-miss scan's vocabulary: a stamp in near-miss shape, outside
    // the block, is named with the contiguity remedy (0228 D2's home).
    const task = renderTaskTodo({ id: "T-009", title: "The T-009 deliverable", phase: "R-01.P01", depends: "none", goal: "Deliver the named module.", scope: "The module and its fixtures.", acceptance: "The module reads back with the declared behavior." })
    write(dir, "docs/T-009/todo.md", task.replace("Depends: none\n", "Depends: none\n\n**Policy-Mode:** copied\n"))
    const nearMiss = await newTaskProblems(dir, { round: "R-01", id: "P01", dir: phase.dir }, "T-009", { before: new Set(), numberStart: 2 })
    expect(nearMiss.problems).toContain("docs/T-009/todo.md line 5 names the field `Policy-Mode:` outside the field block (a blank line, a comment or a near-miss colon form ended the block early) — keep the field lines contiguous right after the title line")
  })

  test("a synthesized construction carries the settlement's own stamps beside the floor's digest — the document it renders is the one they describe", async () => {
    const dir = project({ mode: "probe", intent: "verify" })
    write(dir, ".opencode/auto/modes/probe.md", MODE_ONE)
    write(dir, ".opencode/auto/intents/verify.md", "# verify\n\n## guarantees\n\n### verify-plan\n\nThe charter bar the plan must serve: every obligation the sources name becomes a planned task.\n")
    const [phase] = await phased(dir, ["implement"])
    write(dir, `${phase.dir}/plan-input.md`, `${PLAN_INPUT}\n`)
    commit(dir, "round setup")
    const landed = await constructPhaseFloor(dir, phase)
    if (landed.type !== "constructed") throw new Error(JSON.stringify(landed))
    const todoPath = `docs/${landed.id}/todo.md`
    const floor = readFileSync(join(dir, todoPath), "utf8")
    const floorStamps = stamps(floor)
    const floorDigest = parseUnitDoc(floor).fields["floor-digest"]!
    // The assembly reads the floor's records off the standing todo and its
    // policy beside the base it derived.
    const assembly = (await readSynthesisAssembly(dir))!
    expect(assembly.floorFields.digest).toBe(floorDigest)
    expect(assembly.policy!.layers).toEqual(floorStamps)
    const reply = (quote: string) => ["<<<SOURCES-BRIEF", `The input demands the widget's reimplementation: ${quote}`, "SOURCES-BRIEF>>>", "<<<LEDGER", `- O-01 | ${phase.dir}/plan-input.md | "${quote}" | a task that reimplements the widget from the specification alone`, "LEDGER>>>", "Rationale: the sources demand a specification-only reimplementation", ""].join("\n")
    const same = await composeSynthesizedTodo(dir, reply(PLAN_INPUT))
    if (same.kind !== "ok") throw new Error(JSON.stringify(same))
    expect(same.construction.record).toEqual({ digest: floorDigest, policy: { layers: floorStamps }, stage: "phase-synthesize" })
    // The mode file changes between the floor and the settlement — a section
    // the floor never renders: the floor's digest stands as the keep's key,
    // and the synthesized document, rendered now, carries the stamp of the
    // content that produced it.
    write(dir, ".opencode/auto/modes/probe.md", MODE_TWO_EXEC)
    commit(dir, "edit the mode's exec section")
    const edited = await composeSynthesizedTodo(dir, reply(PLAN_INPUT))
    if (edited.kind !== "ok") throw new Error(JSON.stringify(edited))
    expect(edited.construction.record.digest).toBe(floorDigest)
    expect(moved(same.construction.record.policy!, edited.construction.record.policy!)).toEqual(["mode"])
    expect(edited.construction.record.policy!.layers.mode).toBe(layerIdentity(MODE_TWO_EXEC))
    // The landing through the standing construction path writes them.
    const landedSynthesis = await constructFormulation(dir, phase, edited.construction.todo, edited.construction.record)
    expect(landedSynthesis.type).toBe("current")
    const todo = readFileSync(join(dir, todoPath), "utf8")
    expect(todo).toContain("## Sources brief (constructor session, under the charter)")
    expect(stamps(todo)).toEqual(edited.construction.record.policy!.layers)
    expect(parseUnitDoc(todo).fields["floor-digest"]).toBe(floorDigest)
    // Matching policy and digest keep the synthesized todo verbatim.
    const head = git(dir, "rev-parse", "HEAD").trim()
    expect(await transferDeterministic(dir, { phases: "implement" })).toBe(0)
    expect(readFileSync(join(dir, todoPath), "utf8")).toBe(todo)
    expect(git(dir, "rev-parse", "HEAD").trim()).toBe(head)

    // A new mode identity triggers reconstruction even with the same floor
    // digest. Transfer names it and makes the floor eligible for synthesis.
    write(dir, ".opencode/auto/modes/probe.md", MODE_ONE)
    commit(dir, "restore the original mode text")
    const transfer = await captureRun(() => transferDeterministic(dir, { phases: "implement" }))
    expect(transfer.code).toBe(0)
    expect(transfer.lines).toContain("✓ reconstructed the formulation floor after policy changes in mode")
    expect(readFileSync(join(dir, todoPath), "utf8")).toBe(floor)
    expect(git(dir, "show", "HEAD^:" + todoPath)).toBe(todo)
    expect((await readSynthesisAssembly(dir))?.unit).toBe(landed.id)
  })

  test("the synthesize settlement lands a stamped todo through the coordinator, under the synthesize stage", async () => {
    const dir = project({ mode: "probe", intent: "verify" })
    write(dir, ".opencode/auto/modes/probe.md", MODE_ONE)
    write(dir, ".opencode/auto/intents/verify.md", "# verify\n\n## guarantees\n\n### verify-plan\n\nThe charter bar the plan must serve: every obligation the sources name becomes a planned task.\n")
    const [phase] = await phased(dir, ["implement"])
    write(dir, `${phase.dir}/plan-input.md`, `${PLAN_INPUT}\n`)
    commit(dir, "round setup")
    const landed = await constructPhaseFloor(dir, phase)
    if (landed.type !== "constructed") throw new Error(JSON.stringify(landed))
    const floorStamps = stamps(readFileSync(join(dir, `docs/${landed.id}/todo.md`), "utf8"))
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const worker = { token: "worker-1", channel: "solo" }
      const grant = await coordinator.claim(worker)
      if (grant.kind !== "synthesize") throw new Error(JSON.stringify(grant))
      write(dir, `docs/${landed.id}/todo.md`, ["<<<SOURCES-BRIEF", `The input demands the widget's reimplementation: ${PLAN_INPUT}`, "SOURCES-BRIEF>>>", "<<<LEDGER", `- O-01 | ${phase.dir}/plan-input.md | "${PLAN_INPUT}" | a task that reimplements the widget from the specification alone`, "LEDGER>>>", "Rationale: the sources demand a specification-only reimplementation", ""].join("\n"))
      const receipt = await coordinator.report(worker, grant.id, grant.lease, "ended")
      expect(receipt).toMatchObject({ kind: "landed" })
      if (receipt.kind !== "landed") throw new Error(JSON.stringify(receipt))
      expect(git(dir, "show", "-s", "--format=%B", receipt.commit)).toContain("Auto-Stage: phase-synthesize")
      const todo = readFileSync(join(dir, `docs/${landed.id}/todo.md`), "utf8")
      expect(todo).toContain("## Obligations ledger")
      // Nothing moved between the floor and the settlement: the landed
      // document's stamps are the floor's.
      expect(stamps(todo)).toEqual(floorStamps)
    } finally {
      await coordinator.close()
    }
  })

  test("no stamp reaches a grant: the formulate prompt is byte-identical with and without the stamps in the tree", async () => {
    const { dir, phase } = await everyLayerProject()
    const landed = await constructPhaseFloor(dir, phase)
    if (landed.type !== "constructed") throw new Error(JSON.stringify(landed))
    const todoPath = `docs/${landed.id}/todo.md`
    const stamped = readFileSync(join(dir, todoPath), "utf8")
    const withStamps = await readExecutorPreview(dir)
    if (withStamps.kind !== "formulate") throw new Error(JSON.stringify(withStamps))
    expect(withStamps.prompt).toContain(ROUND)
    expect(withStamps.prompt).not.toContain("Policy-")
    // The same floor without its stamp lines — the todo a pre-0351 binary landed.
    write(dir, todoPath, strip(stamped))
    commit(dir, "the same floor without its stamps")
    const without = await readExecutorPreview(dir)
    if (without.kind !== "formulate") throw new Error(JSON.stringify(without))
    expect(without.prompt).toBe(withStamps.prompt)
  })
})
