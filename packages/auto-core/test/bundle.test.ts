// Intent bundles (plans/0079 §3): the named policy bundle — parse through
// the existing per-surface parsers, materialize into the target's
// .opencode/auto/ surfaces, resolve from a registered name or a bundle.json
// directory. The fixture is the Clean-Room Redesign bundle (§1.1's mapping):
// the concrete instance that validates the general mechanism.
import { describe, expect, test } from "bun:test"
import { existsSync, mkdtempSync, rmSync } from "node:fs"
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { materializeIntentBundle, bundleFileMap, parseIntentBundle, registerIntentBundle, registeredIntentBundles, resolveIntentBundle, type IntentBundleFiles } from "../src/bundle"
import { dueSet, readAssuranceTable } from "../src/assurance"
import { DEMAND_COLUMNS, parseDemandTable, type DemandRow } from "../src/demands"
import { DEMANDS_DOC } from "../src/docpaths"
import { loadIntents, packSubsection, parseIntentFile, planningInputScaffold } from "../src/intent/load"
import { guaranteesProblem, parseGuaranteeAsserts } from "../src/intent/guarantees"
import { parseTestLanes, testLanesProblem } from "../src/intent/test-lanes"
import { loadModes, parseModeFile } from "../src/mode"
import { loadPhaseTypes } from "../src/phases/custom"
import { resolvePhases } from "../src/phases/registry"
import { promptFacts } from "../src/prompt-facts"
import { renderText } from "../src/template"

// The Clean-Room fixture (plans/0079 §1.1): spec-read and audit custom types
// around the builtins, the cleanroom pack (with the repair duties the
// mechanism's bounded loop consumes as content), the cleanroom mode.
const CLEANROOM: IntentBundleFiles = {
  "bundle.json": JSON.stringify({ name: "cleanroom", phases: "spec-read,design,implement,test,audit" }, null, 2) + "\n",
  "phases/spec-read.md": [
    "# Spec read",
    "",
    "Phase-artifacts: spec-notes.md",
    "",
    "## plan duties",
    "",
    "Plan one task per specification concern: functional scope, public interface,",
    "error semantics, acceptance criteria. Documents only, no code.",
    "",
    "<!-- auto: eof -->",
    "",
  ].join("\n"),
  "phases/audit.md": [
    "# Spec-compliance audit",
    "",
    "Gate: verdict",
    "Reasoning: deep",
    "Phase-artifacts: audit.md",
    "",
    "## plan duties",
    "",
    "Plan one audit task per compliance dimension (coverage, behavioral,",
    "interface, scope, clean-room independence). Findings go to audit.md; the",
    "closing task writes the verdict from the findings, never from optimism.",
    "",
    "<!-- auto: eof -->",
    "",
  ].join("\n"),
  "intents/cleanroom.md": [
    "# cleanroom",
    "",
    "## quality",
    "",
    "### decompose",
    "",
    "One requirement per item; every item declares its artifact and its acceptance evidence.",
    "",
    "### self-check-whole",
    "",
    "The work satisfies the specification's external contracts, not its own description of them.",
    "",
    "## phase duties",
    "",
    "### test",
    "",
    "Verify in three layers: build, functional tests, black-box acceptance per criterion.",
    "",
    "## governance",
    "",
    "### repair",
    "",
    "A repair task fixes the finding it is named for, adds a regression check, and re-runs",
    "the verification that produced the finding; it touches nothing the finding does not name.",
    "",
  ].join("\n"),
  "modes/cleanroom.md": ["# cleanroom", "", "## init", "", "Independent implementation from the specification alone.", "", "## exec", "", "Never access, search for, reconstruct or request the reference implementation.", ""].join("\n"),
}

function tempDir() {
  return mkdtempSync(join(tmpdir(), "auto-bundle-"))
}

// The pack's nested semantic grammars ride the bundle parse (plans/0221 D1):
// a pack carrying a malformed asserts line, an unknown phase qualifier, a
// bogus verify-plan key or a malformed lane row previously materialized
// clean and failed only at every later run's preflight — the finding's own
// deferred-failure scene. The helpers append a `## guarantees` body (or a
// lane table under the fixture's existing `## quality`) to the fixture pack.
const withGuarantees = (body: string): IntentBundleFiles => ({
  ...CLEANROOM,
  "intents/cleanroom.md": [CLEANROOM["intents/cleanroom.md"]!, "", "## guarantees", "", body, ""].join("\n"),
})
const withTestLanes = (body: string): IntentBundleFiles => ({
  ...CLEANROOM,
  // The lane table lives under `## quality` (packSubsection's home), so the
  // rows are spliced in ahead of the next section rather than appended.
  "intents/cleanroom.md": CLEANROOM["intents/cleanroom.md"]!.replace("## phase duties", ["### test-lanes", "", body, "", "## phase duties"].join("\n")),
})

// A copy of the fixture without one file (the replace-a-name cases need the
// original gone, not overridden beside).
const without = (files: IntentBundleFiles, key: string): IntentBundleFiles =>
  Object.fromEntries(Object.entries(files).filter(([k]) => k !== key)) as IntentBundleFiles

describe("parseIntentBundle", () => {
  test("the Clean-Room fixture parses: name, comma-form phases, stamps, one pack and mode named like the bundle", () => {
    const bundle = parseIntentBundle(CLEANROOM)
    expect(bundle.name).toBe("cleanroom")
    expect(bundle.phases).toBe("spec-read,design,implement,test,audit")
    expect(bundle.stamps).toEqual({})
    expect(bundle.mode).toBe("cleanroom")
    expect(Object.keys(bundle.files.phases).sort()).toEqual(["audit", "spec-read"])
    expect(bundle.files.pack).toBeDefined()
    expect(bundle.files.mode).toBeDefined()
  })

  // plans/0325 D2: the `subtask` stamp retires with the config key it
  // stamped — the bundle grammar's own tombstone. A manifest carrying it
  // fails its parse naming the retirement whatever the value (the arm sits
  // ahead of the unknown-field line, so it is no spelling lesson). plans/0328:
  // the `wrapup` stamp likewise, with the config key it stamped — the stamp
  // vocabulary that remains is parallel alone.
  test("a manifest carrying subtask or wrapup fails its parse naming the retirement; the stamps are parallel alone (plans/0325, plans/0328)", async () => {
    const manifest = (fields: Record<string, unknown>): IntentBundleFiles => ({
      ...CLEANROOM,
      "bundle.json": JSON.stringify({ name: "cleanroom", phases: "spec-read,implement", ...fields }),
    })
    expect(Object.keys(parseIntentBundle(manifest({ parallel: "high" })).stamps)).toEqual(["parallel"])
    expect(parseIntentBundle(manifest({})).stamps).toEqual({})
    for (const value of ["off", "ondemand", "auto", "true", true]) {
      expect(() => parseIntentBundle(manifest({ subtask: value }))).toThrow(
        "bundle.json subtask is retired (plans/0325): whole-task sessions are the only mode — remove the stamp",
      )
    }
    for (const value of [true, false, "true", "yes", 1, null]) {
      expect(() => parseIntentBundle(manifest({ wrapup: value })), JSON.stringify(value)).toThrow(
        "bundle.json wrapup is retired (plans/0321 B2): the wrap-up grant always renders — remove the stamp",
      )
    }
    // The shipped manifests carry no wrapup stamp (the three built-ins, read
    // through the resolver the CLI's init --intent and the daemon's creation
    // use).
    for (const name of ["cleanroom", "faithful", "faithful-lean"]) {
      const files = await resolveIntentBundle(name)
      expect(JSON.parse(files!["bundle.json"]!), name).not.toHaveProperty("wrapup")
    }
  })

  test("invalid bundles throw naming the offending part, writing nothing", () => {
    const cases: Array<[IntentBundleFiles, RegExp]> = [
      [{ "phases/spec-read.md": CLEANROOM["phases/spec-read.md"]! }, /needs a bundle\.json manifest/],
      [{ ...CLEANROOM, "bundle.json": "{ nope" }, /not valid JSON/],
      [{ ...CLEANROOM, "bundle.json": "[]" }, /must be a JSON object/],
      [{ ...CLEANROOM, "bundle.json": JSON.stringify({ phases: "spec-read,implement" }) }, /name must be a lowercase letter/],
      [{ ...CLEANROOM, "bundle.json": JSON.stringify({ name: "cleanroom", phases: "adm" }) }, /is a letter preset; a bundle manifest uses the comma form/],
      [{ ...CLEANROOM, "bundle.json": JSON.stringify({ name: "cleanroom", phases: "review,implement" }) }, /phases is invalid/],
      [{ ...CLEANROOM, "bundle.json": JSON.stringify({ name: "cleanroom", phases: "design,implement", extra: 1 }) }, /unknown field\(s\) extra/],
      [{ ...CLEANROOM, "bundle.json": JSON.stringify({ name: "cleanroom", phases: "spec-read,implement", subtask: "sometimes" }) }, /subtask is retired \(plans\/0325\): whole-task sessions are the only mode — remove the stamp/],
      [{ ...CLEANROOM, "bundle.json": JSON.stringify({ name: "cleanroom", phases: "spec-read,implement", wrapup: "yes" }) }, /wrapup is retired \(plans\/0321 B2\): the wrap-up grant always renders — remove the stamp/],
      [{ ...without(CLEANROOM, "intents/cleanroom.md"), "intents/other.md": CLEANROOM["intents/cleanroom.md"]!.replace("# cleanroom", "# other") }, /must be named like the bundle/],
      [{ ...without(CLEANROOM, "modes/cleanroom.md"), "modes/other.md": CLEANROOM["modes/cleanroom.md"]!.replace("# cleanroom", "# other") }, /must be named like the bundle/],
      [{ ...CLEANROOM, "intents/second.md": CLEANROOM["intents/cleanroom.md"]!.replace(/cleanroom/g, "second") }, /exactly one intent pack/],
      [{ ...CLEANROOM, "notes.md": "stray" }, /outside the bundle layout/],
      // The per-surface parsers still rule their own files: a phase type
      // with an unknown field fails through parsePhaseTypeFile.
      [{ ...CLEANROOM, "phases/spec-read.md": "# Spec read\n\nOwner: me\n\n## plan duties\n\nx\n" }, /unknown field\(s\) owner/],
      // The pack's nested semantic grammars judge at the same moment
      // (plans/0221 D1, 0165-159): each malformed body previously parsed
      // clean here and failed only at a materialized project's preflight.
      [withGuarantees("### asserts\n\nwhole: must nope"), /asserts literals must be double-quoted and comma-separated; got: nope/],
      [withGuarantees("### asserts\n\nphase-plan(nosuch): must \"spec-notes.md\""), /unknown phase qualifier "nosuch"/],
      [withGuarantees("### verify-plan-nosuch\n\nThe verdict comes from the findings."), /declares "### verify-plan-nosuch"/],
      [withTestLanes("lint:\nCommand: make lint\nCost: cheap\nSurfaces: src/\nExclusive: yes\nBogus: x"), /malformed test-lanes line: Bogus: x/],
      [withTestLanes("lint:\nCost: cheap\nSurfaces: src/\nExclusive: yes"), /missing its Command line/],
    ]
    for (const [files, pattern] of cases) expect(() => parseIntentBundle(files)).toThrow(pattern)
  })

  test("a pack's nested grammars validate against the bundle's own vocabulary: the own-type qualifier and key parse clean, the template half stays with preflight (plans/0221 D1)", () => {
    // spec-read and audit are the bundle's own custom types — the qualifiers
    // and the verify-plan key resolve through them; the asserts' template
    // targets are NOT judged here (no library exists at the bundle layer;
    // preflight holds that half over the materialized project, the split
    // plans/0220 D3 ruled).
    const files = withGuarantees([
      "### asserts",
      "",
      "phase-plan(spec-read): must \"spec-notes.md\"",
      "",
      "### verify-plan-audit",
      "",
      "The audit verdict comes from the findings, never from optimism.",
    ].join("\n"))
    const bundle = parseIntentBundle(files)
    expect(bundle.name).toBe("cleanroom")
    expect(bundle.files.pack).toContain("### asserts")
  })

  test("the shipped family's nested grammars pass the parse's own validators: cleanroom's own-type qualifiers, the family's builtin letters, the lane table's taught floor (plans/0221 D1)", async () => {
    for (const name of ["cleanroom", "faithful", "faithful-lean"] as const) {
      const files = await resolveIntentBundle(name)
      const pack = parseIntentFile(name, files![`intents/${name}.md`]!)
      const types = parseIntentBundle(files!).types.map((entry) => entry.type)
      expect(guaranteesProblem(pack, types), name).toBeUndefined()
      expect(testLanesProblem(pack), name).toBeUndefined()
      // And the parse itself — the validators ride it, so a shipped typo
      // would throw here, not only at a materialized project's preflight.
      expect(() => parseIntentBundle(files!), name).not.toThrow()
    }
  })
})

describe("materializeIntentBundle", () => {
  test("writes the ordinary surfaces; the materialized project resolves the pack by the selection key and the phases by the custom types", async () => {
    const dir = tempDir()
    try {
      const bundle = parseIntentBundle(CLEANROOM)
      const written = await materializeIntentBundle(dir, bundle)
      expect(written.sort()).toEqual(
        [".opencode/auto/intents/cleanroom.md", ".opencode/auto/modes/cleanroom.md", ".opencode/auto/phases/audit.md", ".opencode/auto/phases/spec-read.md", ".opencode/auto/provenance.json"].sort(),
      )
      // The pack: loadIntents resolves it by name, the render facts select
      // it by the config's intent key (§2), and its subsections address.
      const packs = loadIntents(dir)
      expect(packs.cleanroom).toBeDefined()
      expect(packSubsection(packs.cleanroom!, "governance", "repair")).toContain("re-runs")
      expect(promptFacts({ dir, intent: "cleanroom" }).pack.name).toBe("cleanroom")
      expect(promptFacts({ dir }).pack.name).toBe("default")
      // The mode and the phase types land as any hand-dropped file would.
      expect(loadModes(dir).cleanroom?.exec).toContain("Never access")
      const types = loadPhaseTypes(dir)
      const audit = types.find((entry) => entry.type === "audit")
      expect(audit).toMatchObject({ gates: ["verdict"], reasoning: "deep", origin: "project" })
      expect(resolvePhases("spec-read,design,implement,test,audit", types)).not.toBeNull()
      // Idempotent re-materialization: the same bytes, no drift copy.
      await materializeIntentBundle(dir, bundle)
      expect(existsSync(join(dir, ".opencode/auto/phases/spec-read.md"))).toBe(true)
      // The selection stamp (plans/0335, 0319 B2): the sidecar the
      // materialization writes records the standing mode's selection when
      // the caller resolved it — and omits the field when it did not (the
      // pre-0335 floor, byte-shaped like the old sidecar).
      const sidecar = JSON.parse(await Bun.file(join(dir, ".opencode/auto/provenance.json")).text())
      expect(sidecar.selection).toBeUndefined()
      // The writer digests the mode's resolved text itself (the cleanroom
      // mode file landed above) — the selection names the mode; the
      // identity is the landed text's.
      await materializeIntentBundle(dir, bundle, { mode: "cleanroom" })
      const stamped = JSON.parse(await Bun.file(join(dir, ".opencode/auto/provenance.json")).text())
      expect(stamped.selection.mode).toBe("cleanroom")
      expect(stamped.selection.modeIdentity).toMatch(/^[0-9a-f]{64}$/)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // Plans/0215 D3 (0165-157): materialization's writes are
  // write-tmp-then-rename (the init-time twin of applySync's writes — the
  // killed-materialization window 0214 D2 named). The read-only pack (a
  // killed run's stale protect bit) is the deterministic stand-in for the
  // crash mid-write: the pre-fix in-place Bun.write answers EACCES, the
  // rename replaces the entry and re-materialization heals.
  test("the files are replaced, not written in place: a read-only materialized pack is healed, not EACCES (plans/0215 D3)", async () => {
    const dir = tempDir()
    try {
      const bundle = parseIntentBundle(CLEANROOM)
      await materializeIntentBundle(dir, bundle)
      const pack = join(dir, ".opencode/auto/intents/cleanroom.md")
      chmodSync(pack, 0o444)
      try {
        await materializeIntentBundle(dir, bundle)
      } finally {
        chmodSync(pack, 0o644)
      }
      expect(readFileSync(pack, "utf8")).toBe(CLEANROOM["intents/cleanroom.md"]!)
      // The tmp rode .auto/ and was consumed by the rename; the workdir's
      // directory is not left behind (the lock's own discipline).
      expect(existsSync(join(dir, ".auto"))).toBe(false)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe("bundle sources", () => {
  test("a registered name resolves; a directory holding bundle.json resolves; neither names a bundle", async () => {
    registerIntentBundle("cleanroom-fixture", CLEANROOM)
    const dir = tempDir()
    try {
      mkdirSync(join(dir, "my-bundle", "phases"), { recursive: true })
      mkdirSync(join(dir, "my-bundle", "intents"), { recursive: true })
      writeFileSync(join(dir, "my-bundle", "bundle.json"), CLEANROOM["bundle.json"]!)
      writeFileSync(join(dir, "my-bundle", "phases", "audit.md"), CLEANROOM["phases/audit.md"]!)
      writeFileSync(join(dir, "my-bundle", "phases", "spec-read.md"), CLEANROOM["phases/spec-read.md"]!)
      writeFileSync(join(dir, "my-bundle", "intents", "cleanroom.md"), CLEANROOM["intents/cleanroom.md"]!)
      const registered = await resolveIntentBundle("cleanroom-fixture")
      expect(registered).toEqual(CLEANROOM)
      expect(parseIntentBundle(registered!)).toBeDefined()
      const fromDir = await resolveIntentBundle(join(dir, "my-bundle"))
      expect(Object.keys(fromDir!).sort()).toEqual(["bundle.json", "intents/cleanroom.md", "phases/audit.md", "phases/spec-read.md"])
      expect(parseIntentBundle(fromDir!).phases).toBe("spec-read,design,implement,test,audit")
      // A value that is neither: undefined (the plain pack-name path).
      expect(await resolveIntentBundle(join(dir, "nope"))).toBeUndefined()
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("the shipped survey duties carry the 0085 decision discipline: the analysis first, Settled lines, the Recommend-default fork bar", async () => {
    for (const name of ["cleanroom", "faithful", "faithful-lean"] as const) {
      const files = await resolveIntentBundle(name)
      // Wrap-insensitive: the same paragraph wraps differently per bundle.
      const duties = files!["phases/survey.md"]!.replace(/\n+/g, " ")
      // The approved analysis is the first source; its decisions land as
      // Settled lines, never re-raised as forks.
      expect(duties).toContain("docs/analysis.md")
      expect(duties).toContain("`Settled:`")
      expect(duties).toContain("already made")
      // The fork bar: project-level consequences and one Recommend: default,
      // decidable from the line alone; no person-needed item outside the
      // fork list (the depth/grading question category is retired). The
      // default's placement is part of the bar: it sits on the `Fork:` line
      // itself — one physical line, the one the release prints as the
      // person's review — with detail beneath as prose, never a separate
      // `Recommend:` item (a survey that wrote its defaults as sub-items
      // held its release: the gate scans whole lines).
      expect(duties).toContain("`Recommend:`")
      expect(duties).toContain("project's terms, not the technique's")
      expect(duties).toContain("one default, written on the `Fork:` line itself")
      expect(duties).toContain("without its `Recommend:` on it holds the release")
      expect(duties).toContain("never as a separate `Recommend:` item")
      expect(duties).toContain("no separate depth/grading question list")
      expect(duties).toContain("The survey decides what the person's approved decisions already decide")
    }
  })

  test("the built-in cleanroom bundle ships: it lists, resolves, parses, and materializes into a working project", async () => {
    expect(registeredIntentBundles()).toContain("cleanroom")
    const files = await resolveIntentBundle("cleanroom")
    expect(files).toBeDefined()
    const bundle = parseIntentBundle(files!)
    // plans/0325 D2: the shipped manifest carries no `subtask` stamp (the
    // field is the bundle grammar's tombstone).
    expect(JSON.parse(files!["bundle.json"]!)).not.toHaveProperty("subtask")
    expect(bundle).toMatchObject({ name: "cleanroom", phases: "survey,spec-read,design,implement,test,audit", mode: "cleanroom" })
    expect(bundle.stamps).toEqual({})
    // The leading survey phase (plans/0081 D14): the human clarification gate
    // over the phase directory's survey.md, survey.md its standard artifact.
    const survey = bundle.types.find((entry) => entry.type === "survey")
    expect(survey).toMatchObject({ gates: ["human"] })
    expect(survey!.phaseArtifacts.map((spec) => spec.path)).toEqual(["survey.md"])
    // The load-bearing pack subsections survive wholesale pack replacement:
    // the result line (the verdict the driver parses), the process-reference
    // rule (the P1 scan's explanation), and the repair duties the bounded
    // repair loop consumes as content.
    const dir = tempDir()
    try {
      await materializeIntentBundle(dir, bundle)
      const packs = loadIntents(dir)
      const pack = packs.cleanroom!
      expect(packSubsection(pack, "acceptance", "result-line")).toContain("Result: PASS")
      expect(packSubsection(pack, "governance", "process-references")).toContain("DRIVER")
      expect(packSubsection(pack, "governance", "repair")).toContain("regression check")
      expect(packSubsection(pack, "phaseDuties", "spec-read")).toBeDefined()
      expect(packSubsection(pack, "phaseDuties", "audit")).toBeDefined()
      expect(loadModes(dir).cleanroom?.exec).toContain("never access")
      expect(loadPhaseTypes(dir).find((entry) => entry.type === "audit")).toMatchObject({ gates: ["verdict"] })
      // The generalized wall (plans/0081 D8): both wall kinds named in the
      // mode, the verify-plan charter judging prompts against the declared
      // kind. The scaling clause (D9) floors the spec-read concerns in both
      // carriers (the pack's section and the phase file's duties).
      // Line-wrap-independent: the init names both wall kinds and the
      // platform boundary clause (D8).
      const modeInit = loadModes(dir).cleanroom!.init.replaceAll("\n", " ")
      expect(modeInit).toContain("layout separation (the reference lives outside the worktrees the clean rooms use)")
      expect(modeInit).toContain("rule separation (a shared tree, with the reference's paths quarantined")
      expect(modeInit).toContain("names the platform boundary — the parts of the shared tree the clean rooms may still read")
      const modeExec = loadModes(dir).cleanroom!.exec.replaceAll("\n", " ")
      expect(modeExec).toContain("Layout separation")
      expect(modeExec).toContain("Rule separation")
      expect(modeExec).toContain("platform boundary")
      expect(packSubsection(pack, "guarantees", "verify-plan")).toContain("wall kind")
      expect(packSubsection(pack, "guarantees", "verify-plan")).toContain("quarantined")
      for (const carrier of [packSubsection(pack, "phaseDuties", "spec-read")!, loadPhaseTypes(dir).find((entry) => entry.type === "spec-read")!.planDuties!]) {
        const flat = carrier.replaceAll("\n", " ").replace(/  +/g, " ")
        expect(flat).toContain("a floor, not a ceiling")
        expect(flat).toContain("every feature area of the reference is assigned to exactly one task")
        expect(flat).toContain("coverage/accounting task")
      }
      // The pack ships its own planning-input scaffold (D12.1): the fallback
      // never needs the default pack's.
      expect(planningInputScaffold(loadIntents(dir), "cleanroom")).toContain("The reference and its wall")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // The phase-document contract (plans/0124): every shipped phase type
  // declares its task documents in the one grammar — `Task-artifacts:`,
  // consumed by the formulation's seeded obligation rows — and the packs'
  // implement-phase item criteria defer to it: report.md is the
  // verification child's alone (0120's reservation), never an item's
  // declared artifact. The 0120 enactment enumerated the incident's
  // surfaces alone and missed these same-family copy sites; this pin holds
  // the whole family (the 0123 category-scope discipline's first fruit).
  test("the shipped family declares its task documents and the implement criteria reserve report.md (plans/0124)", async () => {
    const files = await resolveIntentBundle("cleanroom")
    const bundle = parseIntentBundle(files!)
    const audit = bundle.types.find((entry) => entry.type === "audit")!
    expect(audit.phaseArtifacts.map((spec) => spec.path)).toEqual(["audit.md", "verdict.md"])
    expect(audit.taskArtifacts.map((spec) => spec.path)).toEqual(["findings.md"])
    // plans/0177 D1 (0165-051): the charter's audit-plan text joins the
    // declared owners — the per-dimension findings document, the closing
    // consolidation — never the shared audit.md wording that contradicted
    // the phase's declaration. And D2 (0165-052): the source-free receipt
    // rule's mechanism is taught (the Evidence channel) and declared by the
    // divergence example row.
    const charter = files!["intents/cleanroom.md"]!
    expect(charter).toContain("its own findings document (`docs/T-NNN/findings.md`")
    expect(charter).not.toContain("with its findings written to audit.md")
    expect(charter).toContain("`Evidence:` channel")
    expect(charter).toContain("# Evidence: tmp/divergence-evidence.md")
    const specRead = bundle.types.find((entry) => entry.type === "spec-read")!
    expect(specRead.phaseArtifacts.map((spec) => spec.path)).toEqual(["spec-notes.md"])
    expect(specRead.taskArtifacts.map((spec) => spec.path)).toEqual(["notes.md"])
    expect(specRead.planDuties).toContain("`notes.md` in its own task directory")
    for (const name of ["cleanroom", "faithful", "faithful-lean"]) {
      const shipped = await resolveIntentBundle(name)
      const pack = parseIntentFile(name, shipped![`intents/${name}.md`]!)
      const m = packSubsection(pack, "phaseDuties", "m")!.replaceAll("\n", " ").replace(/  +/g, " ")
      expect(m).toContain("a document deliverable carries its own name")
      expect(m).toContain("`docs/T-NNN/report.md` is never one (the verification child's wrap-up report, reserved)")
      expect(m).not.toContain("plus its task report")
    }
  })

  // The sealed reference wall (plans/0132 D1): the shipped cleanroom bundle
  // carries the sealing semantics on the spec-read type — `Wall: seal` with
  // no door named (the universality floor: no project's path rides the
  // template; the concrete door path is the person-owned fill at
  // materialization). The survey proposes the door; the spec-read duties
  // teach the wall and the evidence layer; the audit type stays untouched
  // (the audit is a clean room under 0121).
  test("the shipped cleanroom bundle declares the wall: spec-read seals, no door named, the duties teach the evidence layer (plans/0132)", async () => {
    const files = await resolveIntentBundle("cleanroom")
    const bundle = parseIntentBundle(files!)
    const specRead = bundle.types.find((entry) => entry.type === "spec-read")!
    expect(specRead.wall).toEqual({ doors: [] })
    expect(specRead.planDuties).toContain("this phase's close seals the reference wall")
    expect(specRead.planDuties).toContain("out-of-tree compliance home")
    expect(specRead.planDuties).toContain("Commit messages are covered by the same rule")
    const survey = bundle.types.find((entry) => entry.type === "survey")!
    expect(survey.gates).toEqual(["human"])
    expect(survey.planDuties).toContain("the reference door")
    const audit = bundle.types.find((entry) => entry.type === "audit")!
    expect(audit.wall).toBeUndefined()
    // The other two postures declare no wall at all.
    for (const name of ["faithful", "faithful-lean"]) {
      const shipped = await resolveIntentBundle(name)
      const other = parseIntentBundle(shipped!)
      expect(other.types.every((entry) => entry.wall === undefined)).toBe(true)
    }
  })

  // The enumeration and provenance discipline (plans/0153): the shipped
  // cleanroom survey enumerates against the closed observable surface the
  // brief's methodology names (the source tree never the enumeration
  // instrument), lands the standing capability catalog with its status
  // semantics and completeness criterion, and teaches the pair-diff /
  // delta-round rule; the spec-read duties carry per-entry provenance and
  // the property-first clause for internal enablers. The other two
  // postures keep their survey shapes (the discipline is cleanroom's).
  test("the shipped cleanroom duties carry the enumeration and provenance discipline (plans/0153)", async () => {
    const files = await resolveIntentBundle("cleanroom")
    const bundle = parseIntentBundle(files!)
    const survey = bundle.types.find((entry) => entry.type === "survey")!
    const duties = survey.planDuties!.replaceAll("\n", " ")
    expect(duties).toContain("closed observable surface the brief's methodology names")
    expect(duties).toContain("never the enumeration instrument")
    expect(duties).toContain("docs/capability-catalog.md")
    expect(duties).toContain("Unresolved is never silently treated as Optional")
    expect(duties).toContain("every anchor of the closed set has its row")
    expect(duties).toContain("diffed id by id")
    expect(duties).toContain("recorded baseline change")
    // The review completion's additions: the small posture carries the catalog
    // too, the layering assignments cite their evidence (the criteria riding
    // the brief's methodology, never the template), and the rows stay
    // identifier-clean — the evidence column is kinds and public anchors
    // alone, never a path for reference internals past the wall.
    expect(duties).toContain("bind at every scale")
    expect(duties).toContain("names its evidence in its row")
    expect(duties).toContain("never the reference's private identifiers")
    const specRead = bundle.types.find((entry) => entry.type === "spec-read")!
    const extraction = specRead.planDuties!.replaceAll("\n", " ")
    expect(extraction).toContain("evidence kind")
    expect(extraction).toContain("never mechanism narration")
  })

  // The widened consistency gate (plans/0154): the survey's pair diff
  // covers what propagates — the decisions ledger by subject and the
  // closed anchor set itself beside the catalog rows, resolving at the
  // survey's close before anything builds on it — and the spec-read
  // duties gain sampled accuracy verification over the riskiest
  // contract classes plus the pair clause for comparative arrangements.
  // The other two postures keep their shapes (cleanroom's discipline).
  test("the shipped cleanroom duties carry the widened consistency gate and sampled verification (plans/0154)", async () => {
    const files = await resolveIntentBundle("cleanroom")
    const bundle = parseIntentBundle(files!)
    const survey = bundle.types.find((entry) => entry.type === "survey")!
    const duties = survey.planDuties!.replaceAll("\n", " ")
    expect(duties).toContain("the decision records (`Fork:` and `Settled:` lines, recorded gaps) diffed by their subject")
    expect(duties).toContain("the closed anchor set itself")
    expect(duties).toContain("resolves before the phase closes")
    const specRead = bundle.types.find((entry) => entry.type === "spec-read")!
    const extraction = specRead.planDuties!.replaceAll("\n", " ")
    expect(extraction).toContain("riskiest distilled contracts")
    expect(extraction).toContain("the wall's silent failure")
    expect(extraction).toContain("binding on the consolidated document")
    expect(extraction).toContain("never one run silently kept")
  })

  // The capability duty (plans/0324 D1, S1): the generic half of the rule a
  // cleanroom workspace's playbook asked the tool for — a consumed outside
  // capability has one seat, and one the shared home does not publish at
  // the pin is a recorded demand, never code — shipped in the bundle where
  // renders bind: policy in the bundle's own files, never a per-project
  // pack edit (P15), naming no workspace (P16: the brief names the home and
  // the pin). Six passages, one anchor each, read through the carrier its
  // render reads: the pack tier for the two built-in phases, the phase
  // file's own duties for the two custom types (a custom type never reads
  // the pack tier), and the mode's two blocks — `## init` in every
  // formulation floor, `## exec` in every execute, verify and fix render.
  // Wrap-insensitive.
  test("the shipped cleanroom bundle carries the capability duty: six passages where renders bind (plans/0324 D1)", async () => {
    const files = await resolveIntentBundle("cleanroom")
    const bundle = parseIntentBundle(files!)
    const pack = parseIntentFile("cleanroom", files!["intents/cleanroom.md"]!)
    const mode = parseModeFile("cleanroom", files!["modes/cleanroom.md"]!)
    const flat = (text: string) => text.replace(/\s+/g, " ")
    const duties = (id: string) => flat(bundle.types.find((entry) => entry.type === id)!.planDuties!)
    // 1. Design: a capability the home does not publish is a demand, never
    //    designed around — the seam designed, the unwired leg's refusal stated.
    expect(flat(packSubsection(pack, "phaseDuties", "d")!)).toContain("recorded as a demand, never designed around: the design lands the seam and states how the unwired leg refuses")
    // 2. Implementation: an open demand leaves its leg unwired and is no
    //    park — the slice ends a continuation, never the dependency park.
    expect(flat(packSubsection(pack, "phaseDuties", "m")!)).toContain("A demand is no park — its blocker is no task of this phase's index: the slice ends `Status: continue`")
    // 3. The survey's catalog: each consumed capability's row names its seat.
    expect(duties("survey")).toContain("each such row names its seat — the platform's own, the shared home the brief declares, or this project's — and a capability the pinned home does not publish is recorded as a demand")
    // 4. The audit: the seat check sits inside scope discipline, an existing
    //    dimension — never a ninth dimension and a ninth assurance row.
    expect(duties("audit")).toContain("scope discipline (nothing the specification does not ask for — and, where the brief names a shared home, no private copy of a capability seated there beside the home's published surface")
    // 5. The brief's declarations: the shared home and the pin are the
    //    brief's to name — the clause inside the declarations sentence (its
    //    subject the brief, never the deliverable).
    expect(flat(mode.init)).toContain("its interface shapes; where the deliverable consumes capabilities from a home it does not own, the brief names that home and the pin; and it never states the divergence corpus location")
    // 6. The phase-neutral half, for every grant that writes code.
    expect(flat(mode.exec)).toContain("One the home does not publish at the pin is a recorded demand, never code: the consuming site lands the seam and leaves the leg unwired, refusing loudly")
  })

  // The survey teaches the header (plans/0324 D2, S2): a grammar the tool
  // defines is taught where the tool teaches its document grammars. The
  // catalog paragraph names the demand table's path and its header, and
  // this pin holds the taught header to the code's own columns, both
  // directions (P13): the survey cannot teach a column the reader refuses,
  // and the reader cannot grow a column the survey does not teach.
  test("the shipped survey teaches the demand table's header exactly as the code reads it (plans/0324 D2)", async () => {
    const files = await resolveIntentBundle("cleanroom")
    const bundle = parseIntentBundle(files!)
    const duties = bundle.types.find((entry) => entry.type === "survey")!.planDuties!
    const header = duties.split("\n").find((line) => line.trim().startsWith("|"))!
    expect(header.split("|").slice(1, -1).map((cell) => cell.trim())).toEqual([...DEMAND_COLUMNS])
    // The path and the header's cell rules, the ruling's clause verbatim;
    // the header it points at stands above it, and the path taught is the
    // path read.
    const clause = "recorded as a demand — one row of the demand table `docs/demands.md` (the header above; ids `D-NN`, stable and never renumbered; `state` `open` until a ruling routes it; `blocking` `soft` unless the brief's methodology makes the round depend on it): never a private copy, never a park."
    expect(duties.replace(/\s+/g, " ")).toContain(clause)
    expect(duties.indexOf(clause.slice(0, 60))).toBeGreaterThan(duties.indexOf(header))
    expect(clause).toContain(`\`${DEMANDS_DOC}\``)
    // The taught grammar parses under the reader: the taught id shape, the
    // taught first state and the taught first blocking are the reader's own.
    const separator = `| ${DEMAND_COLUMNS.map(() => "---").join(" | ")} |`
    const taught = parseDemandTable([header, separator, "| D-01 | a capability | a seam | its consumers | open | soft | — | — |", ""].join("\n")) as DemandRow[]
    expect(taught).toEqual([{ id: "D-01", capability: "a capability", consumedAt: "a seam", consumers: "its consumers", state: "open", blocking: "soft", homeRound: "", ruling: "" }])
  })

  // No seed (plans/0324 D2): the table is the project's own data — a
  // project with no demand has no file — and the bundle layout's one
  // document seed (the assurance table) stands.
  test("no shipped bundle seeds a demand table: the bundle layout keeps its one document seed (plans/0324 D2)", async () => {
    for (const name of ["cleanroom", "faithful", "faithful-lean"]) {
      expect(Object.keys((await resolveIntentBundle(name))!), name).not.toContain(DEMANDS_DOC)
    }
    expect(() => parseIntentBundle({ ...CLEANROOM, [DEMANDS_DOC]: "# Demands\n" })).toThrow("outside the bundle layout")
  })

  // The two-lane concurrency model (plans/0126 D1): every shipped pack — the
  // builtin default and the three bundles — carries the width-keyed
  // doc-concurrency teaching, level-free; the bundles' code-depth
  // `## parallelism` stays deferred (0125 D7's remaining half).
  test("the shipped family carries ## doc-parallelism; no bundle ships ## parallelism (plans/0126 D1)", async () => {
    for (const name of ["cleanroom", "faithful", "faithful-lean"]) {
      const shipped = await resolveIntentBundle(name)
      const pack = parseIntentFile(name, shipped![`intents/${name}.md`]!)
      expect(pack.docParallelism).toContain("same-tree concurrency admits on")
      expect(pack.docParallelism).toContain("give every doc task `Touches: docs/T-NNN/`")
      expect(pack.parallelism).toBeUndefined()
    }
    const plain = tempDir()
    try {
      expect(promptFacts({ dir: plain }).pack.docParallelism).toContain("same-tree concurrency admits on")
    } finally {
      rmSync(plain, { recursive: true, force: true })
    }
  })

  // The lane table ships as the floor (plans/0121 D7): comments-only in the
  // shipped pack, so a project declaring no lanes is byte-identically
  // unaffected; the comments teach the shape with the five example rows a
  // cleanroom project owes, each a commented-out field block in the exact
  // grammar parseTestLanes accepts once uncommented.
  test("the shipped cleanroom lane section is the comments-only floor: no lanes parsed, the five rows taught, the examples parse once uncommented (plans/0121 D7)", async () => {
    const files = await resolveIntentBundle("cleanroom")
    const pack = parseIntentFile("cleanroom", files!["intents/cleanroom.md"]!)
    // The floor: a section of comments and blanks parses to undefined — no
    // table renders anywhere (P10).
    expect(parseTestLanes(pack)).toBeUndefined()
    const section = packSubsection(pack, "quality", "test-lanes")!
    expect(section).toBeDefined()
    // The commented examples name the five rows the declarations owe.
    for (const name of ["build", "paradigm-constraints", "properties", "divergence", "acceptance"]) {
      expect(section).toContain(`# ${name}:`)
    }
    // Uncommented into a scratch pack: each commented line whose stripped form
    // already matches the row grammar (a suite header or a field line)
    // activates, the teaching prose and the per-row descriptions staying
    // comments — and the five example rows parse clean, every command a bare
    // neutral token, the divergence row the regression-cost row whose command
    // carries no path and no corpus location (D5's shape).
    const rowHead = /^([a-z][a-z0-9-]*):\s*$/
    const rowField = /^(Command|Cost|Surfaces|Exclusive|Strict):/
    const active = section
      .split("\n")
      .map((line) => {
        const marked = /^# (.*)$/.exec(line)
        if (!marked) return line
        return rowHead.test(marked[1]!) || rowField.test(marked[1]!) ? marked[1]! : line
      })
      .join("\n")
    const scratch = parseIntentFile("cleanroom", `# cleanroom\n\n## quality\n\n### test-lanes\n\n${active}\n`)
    expect(testLanesProblem(scratch)).toBeUndefined()
    const lanes = parseTestLanes(scratch)!
    expect(lanes.map((lane) => [lane.name, lane.cost])).toEqual([
      ["build", "cheap"],
      ["paradigm-constraints", "cheap"],
      ["properties", "cheap"],
      ["divergence", "regression"],
      ["acceptance", "anchor"],
    ])
    // Bare commands: a single token each — no whitespace, no path separator,
    // nothing a clean-room session could read a corpus location from.
    for (const lane of lanes) expect(lane.command).toMatch(/^[a-z0-9-]+$/)
    expect(lanes.find((lane) => lane.name === "divergence")!.command).toBe("divergence-scan")
  })

  // The intent family's faithful postures (0080 §6): the builtin admtv
  // skeleton with no custom types — the pack re-voices all five phase duties,
  // so the `### m` tier replaces the core "code migration" partial in every
  // phase-plan/implement render, and the guarantees subsections ride along.
  const FAITHFUL_ANCHORS = {
    faithful: { m: "the reference implementation is the working input", mode: "Faithful parity rule", charter: "parity with the reference's observed" },
    "faithful-lean": { m: "remove legacy debt deliberately", mode: "Lean boundary", charter: "debt-removal accounting" },
  } as const

  test("the built-in faithful and faithful-lean bundles ship: they list, resolve, parse, and materialize with the pack tier and guarantees intact", async () => {
    expect(registeredIntentBundles()).toEqual(expect.arrayContaining(["cleanroom", "faithful", "faithful-lean"]))
    for (const name of ["faithful", "faithful-lean"] as const) {
      const files = await resolveIntentBundle(name)
      expect(files).toBeDefined()
      expect(Object.keys(files!).sort()).toEqual(["bundle.json", `intents/${name}.md`, `modes/${name}.md`, "phases/survey.md"])
      const bundle = parseIntentBundle(files!)
      // The builtin skeleton: the comma form of the five builtin ids, no
      // custom phase types shipped, no stamp (the subtask stamp retired with
      // its key, plans/0325), the mode named like the bundle.
      expect(JSON.parse(files!["bundle.json"]!)).not.toHaveProperty("subtask")
      expect(bundle).toMatchObject({ name, phases: "survey,analysis,design,implement,test,acceptance", mode: name })
      expect(bundle.stamps).toEqual({})
      expect(bundle.types.map((entry) => entry.type)).toEqual(["survey"])
      expect(bundle.files.phases).toEqual({ survey: expect.stringContaining("Fork:") })
      const dir = tempDir()
      try {
        const written = await materializeIntentBundle(dir, bundle)
        expect(written.sort()).toEqual([`.opencode/auto/intents/${name}.md`, `.opencode/auto/modes/${name}.md`, ".opencode/auto/phases/survey.md", ".opencode/auto/provenance.json"].sort())
        // The pack resolves by the config's intent selection key.
        expect(promptFacts({ dir, intent: name }).pack.name).toBe(name)
        const pack = loadIntents(dir)[name]!
        // The implement duties are the pack's own tier (the anchor), not the
        // core partial's migration framing.
        const m = packSubsection(pack, "phaseDuties", "m")
        expect(m).toContain(FAITHFUL_ANCHORS[name].m)
        expect(m).not.toContain("code migration")
        for (const key of ["a", "d", "t", "v"]) expect(packSubsection(pack, "phaseDuties", key)).toBeDefined()
        // The guarantees subsections survive: the precedence authority order,
        // the parseable asserts (with the implement must-not), the charter.
        expect(packSubsection(pack, "guarantees", "precedence")).toContain("outrank the planning input")
        const asserts = parseGuaranteeAsserts(pack)!
        expect(asserts).toBeDefined()
        expect(asserts.some((assert) => assert.template === "phase-plan" && assert.phase === "m" && assert.kind === "must-not" && assert.literals.includes("code migration"))).toBe(true)
        expect(packSubsection(pack, "guarantees", "verify-plan")).toContain(FAITHFUL_ANCHORS[name].charter)
        // The acceptance and governance semantics ride with the pack.
        expect(packSubsection(pack, "acceptance", "result-line")).toContain("Result: PASS")
        expect(packSubsection(pack, "governance", "repair")).toContain("regression check")
        // The mode lands as any hand-dropped file would: the exec anchor the
        // whole/subtask asserts pin.
        expect(loadModes(dir)[name]?.exec).toContain(FAITHFUL_ANCHORS[name].mode)
        // A materialized project adds exactly the survey type (plans/0081
        // D14); the builtin registry resolves the rest.
        expect(loadPhaseTypes(dir).filter((entry) => entry.origin === "project").map((entry) => entry.type)).toEqual(["survey"])
        expect(resolvePhases("survey,analysis,design,implement,test,acceptance", loadPhaseTypes(dir))).not.toBeNull()
      } finally {
        rmSync(dir, { recursive: true, force: true })
      }
    }
  })
})

// The 0244 data family (plans/0244 D7, S5): the bundle duty copy re-keys from
// the standing surface to the due set — the cleanroom audit duty's
// delta-keyed mandate and carried-dimension grammar, the assurance-table
// seed (D2: the eight standing dimensions as rows, installed create-only
// with the bundle), the faithful family's t/v duties split by the delta's
// changed families with the standing suite once per tree state, and the
// packs' round-brief rules keying proposed verification to what the delta
// reaches. The mode files stay prose and gain nothing (0243 A; D7's last
// sentence — the due set owns owed verification, rhetoric cannot buy or
// waive evidence).
describe("the 0244 data family (plans/0244 D7)", () => {
  test("a malformed or rowless assurance seed is refused at the bundle parse, never materialized", () => {
    const header = `${["| id | invariant | kind | watched surface | cadence | close | baseline |", "| --- | --- | --- | --- | --- | --- | --- |"].join("\n")}\n`
    const cases: Array<[IntentBundleFiles, RegExp]> = [
      [{ ...CLEANROOM, "docs/assurance.md": `${header}| S-01 | x | vibes | src | on-reach | accrue |  |\n` }, /seed does not parse: .*kind must be judgment or mechanical/],
      [{ ...CLEANROOM, "docs/assurance.md": "# no table here\n" }, /seed does not parse: .*declares no rows/],
    ]
    for (const [files, pattern] of cases) expect(() => parseIntentBundle(files)).toThrow(pattern)
  })

  test("the cleanroom assurance seed ships, parses under the landed table grammar, and installs create-only", async () => {
    const files = await resolveIntentBundle("cleanroom")
    const bundle = parseIntentBundle(files!)
    // The seed rides the bundle (the registration law: the template file and
    // its table entry in the same change).
    expect(bundle.files.docs?.["docs/assurance.md"]).toBeDefined()
    // The provenance sidecar covers the tool-owned .opencode/auto surfaces
    // alone: the table is the target's living data (the audits cite it, the
    // close-audit rewrites its baselines) — sync must never be taught to
    // revert it.
    expect(bundleFileMap(bundle)).not.toHaveProperty("docs/assurance.md")
    const dir = tempDir()
    try {
      const written = await materializeIntentBundle(dir, bundle)
      expect(written).toContain("docs/assurance.md")
      // The eight standing dimensions as rows, each judged from how the
      // audits actually ran: judgment work throughout, on-reach wherever the
      // dimension's findings walk a named surface (the catalog, the
      // deliverable root — the neutral `src` placeholder the seed's prose
      // teaches the person to re-point), accrue for the repair-routed
      // findings, and clean-room independence the one every-round close-due
      // row — its evidence is round-process (crossing events, similarity
      // flags), not a reachable path.
      const rows = (await readAssuranceTable(dir))!
      expect(rows.map((row) => [row.id, row.kind, row.cadence, row.close])).toEqual([
        ["S-01", "judgment", "on-reach", "accrue"],
        ["S-02", "judgment", "on-reach", "accrue"],
        ["S-03", "judgment", "on-reach", "accrue"],
        ["S-04", "judgment", "on-reach", "accrue"],
        ["S-05", "judgment", "on-reach", "accrue"],
        ["S-06", "judgment", "every-round", "close-due"],
        ["S-07", "judgment", "on-reach", "accrue"],
        ["S-08", "judgment", "on-reach", "accrue"],
      ])
      expect(rows.find((row) => row.id === "S-06")!.facts.sort()).toEqual(["crossing events", "similarity flags"])
      expect(rows.find((row) => row.id === "S-01")!.paths).toContain("docs/capability-catalog.md")
      expect(rows.every((row) => row.baseline === "")).toBe(true)
      // The seed's own prose teaches the existing-project act (the person's
      // manual transcription) and the create-only discipline. Wrap-insensitive.
      const seed = (await Bun.file(join(dir, "docs", "assurance.md")).text()).replace(/\s+/g, " ")
      expect(seed).toContain("transcribes its last audit's conclusions into rows by hand")
      expect(seed).toContain("never overwrites a table that stands")
      // Create-only: a table that stands is the target's — re-materialization
      // (or a bundle arriving at an existing project) forces nothing.
      const raw = await Bun.file(join(dir, "docs", "assurance.md")).text()
      const edited = raw.replace("| S-01 |", "| S-01x |")
      writeFileSync(join(dir, "docs", "assurance.md"), edited)
      await materializeIntentBundle(dir, bundle)
      expect(await Bun.file(join(dir, "docs", "assurance.md")).text()).toBe(edited)
      // And the keying the seed buys (the R-07 census shape): a test-only
      // delta owes exactly the every-round row; a code delta owes the
      // code-reached dimensions — never the standing shell for its own sake.
      const testOnly = { round: 1, roots: [{ label: "the target repository", prefix: "", anchor: "a", head: "b", commits: 1, files: [{ path: "test/one.test.ts", status: "M", added: 72, removed: 9 }] }] }
      expect(dueSet(rows, { delta: testOnly }).map((due) => due.row.id)).toEqual(["S-06"])
      const codeDelta = { round: 1, roots: [{ label: "the target repository", prefix: "", anchor: "a", head: "b", commits: 2, files: [{ path: "src/impl.ts", status: "M", added: 5, removed: 0 }] }] }
      expect(dueSet(rows, { delta: codeDelta }).map((due) => due.row.id)).toEqual(["S-01", "S-02", "S-03", "S-04", "S-06", "S-07", "S-08"])
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("the cleanroom audit duty is delta-keyed: the due set reaches, carried dimensions adjudicated, row ids named (plans/0244 D7)", async () => {
    const files = await resolveIntentBundle("cleanroom")
    const bundle = parseIntentBundle(files!)
    const pack = parseIntentFile("cleanroom", files!["intents/cleanroom.md"]!)
    // The phase file's own duties (the tier that wins for a custom type) and
    // the pack's `### audit` subsection carry the same re-keying —
    // wrap-insensitive pins over both carriers.
    const flat = (text: string) => text.replace(/\s+/g, " ")
    for (const carrier of [bundle.types.find((entry) => entry.type === "audit")!.planDuties!, packSubsection(pack, "phaseDuties", "audit")!]) {
      const text = flat(carrier)
      // The mandate re-keys from the standing surface to the due set, with
      // the floor: a dimension no due row covers keeps the standing mandate
      // (a project with no table audits as before, P10).
      expect(text).toContain("compliance dimension the due set reaches")
      expect(text).toContain("keeps the standing mandate")
      // The carried-dimension grammar: adjudicated in the closing task
      // against the cited baseline, the carry argument recorded, every
      // dimension named either way.
      expect(text).toContain("carry argument recorded")
      expect(text).toContain("names every dimension either way")
    }
    // The phase file spells the due set's derivation and the carried arm in
    // full; the S4 linkage is taught as data there (the findings documents
    // NAME the row ids they adjudicate — only a PASS names-covered row
    // adjudicates) beside the once-per-tree-state discipline.
    const duties = flat(bundle.types.find((entry) => entry.type === "audit")!.planDuties!)
    expect(duties).toContain("measured delta block and the assurance table")
    expect(duties).toContain("carried, never skipped")
    expect(duties).toContain("names the assurance row id")
    expect(duties).toContain("only a findings document that names the row id and carries `Result: PASS` adjudicates it")
    expect(duties).toContain("once per tree state")
    expect(duties).toContain("`Tree:`")
    expect(duties).toContain("`Decides:`")
    expect(duties).toContain("determinism of changed sections is proven by running them twice")
    // The charter reconciles with the duty (the plan-step verifier judges the
    // composed prompt against it): the due-set reach and the carried
    // adjudication named there too, beside the once-per-tree-state citation
    // rule that replaced the unconditional re-run.
    const charter = flat(packSubsection(pack, "guarantees", "verify-plan-audit")!)
    expect(charter).toContain("the due set reaches")
    expect(charter).toContain("carry argument recorded")
    expect(charter).toContain("once per tree state")
    expect(charter).toContain("`Tree:`")
    // The load-bearing protocol phrases the asserts pin survive the rewrite.
    for (const phrase of ["verdict.md", "Result: PASS", "paradigm conformance", "contract coverage"]) expect(duties).toContain(phrase)
  })

  test("the bundles' t/v duties are delta-keyed with a byte-identical floor (plans/0244 D7)", async () => {
    // The pre-0244 duty bodies, pinned as the floor: rendered without the
    // delta fact (planDutyText's trimEnd contract) the sections keep exactly
    // these bytes — the `{{#if delta}}` clauses vanish whole, a tag alone on
    // its line swallowing its line.
    const faithfulT = [
      "4. Splitting and artifact criteria for this phase: verify parity against the behavior baseline —",
      "split by verification layer or scenario family (build checks, functional tests, black-box",
      "acceptance against the baseline, one item per baseline behavior family); every item names the",
      "behavior proven and records the observed evidence, never a bare \"tests passed\"; keep writing checks",
      "apart from fixing defects — defects the checks expose are appended as separate fix items, not mixed",
      "into the check-writing item.",
    ].join("\n")
    const cleanroomT = [
      "4. Splitting and artifact criteria for this phase: split by verification layer or scenario",
      "family — build checks, functional tests, and black-box acceptance (one item per",
      "acceptance criterion family, each verifying Given/When/Then against the specification)",
      "each become an item; every acceptance item maps the criterion to the check that proves",
      "it and records the observed evidence, never a bare \"tests passed\"; keep writing checks",
      "apart from fixing defects — defects the checks expose are appended as separate fix",
      "items, not mixed into the check-writing item.",
    ].join("\n")
    const faithfulV = [
      "4. Splitting and artifact criteria for this phase:",
      "   - One item per parity dimension (external behavior, interface contracts, state and",
      "     lifecycle, error semantics, structural fidelity); each item verifies the implementation",
      "     against the reference's behavior baseline and writes its findings with evidence;",
      "   - The closing item consolidates the findings into the verdict document verdict.md in this",
      "     phase directory, ending with the result line `Result: PASS` or `Result: FAIL <reason>` —",
      "     a driver protocol string, written verbatim: the verdict judges parity and follows the",
      "     findings, never optimism;",
    ].join("\n")
    const leanV = [
      "4. Splitting and artifact criteria for this phase:",
      "   - One item per verification dimension (external behavior, interface contracts, state and",
      "     lifecycle, error semantics, debt-removal accounting); each item verifies the",
      "     implementation against the reference's behavior baseline and writes its findings with",
      "     evidence — the debt-removal accounting item lists every internal removal the work made",
      "     and where its justification lives;",
      "   - The closing item consolidates the findings into the verdict document verdict.md in this",
      "     phase directory, ending with the result line `Result: PASS` or `Result: FAIL <reason>` —",
      "     a driver protocol string, written verbatim: the verdict judges external parity plus the",
      "     debt-removal accounting and follows the findings, never optimism;",
    ].join("\n")
    const floors = { cleanroom: { t: cleanroomT }, faithful: { t: faithfulT, v: faithfulV }, "faithful-lean": { t: faithfulT, v: leanV } }
    for (const name of ["cleanroom", "faithful", "faithful-lean"] as const) {
      const files = await resolveIntentBundle(name)
      const pack = parseIntentFile(name, files![`intents/${name}.md`]!)
      const t = packSubsection(pack, "phaseDuties", "t")!
      // The floor: no measured delta renders the pre-0244 bytes exactly.
      expect(renderText(t, {}).trimEnd(), name).toBe(floors[name].t)
      if (name === "cleanroom") continue
      const v = packSubsection(pack, "phaseDuties", "v")!
      expect(renderText(v, {}).trimEnd(), name).toBe(floors[name].v)
      // The keyed copy: split by the delta's changed families, the standing
      // baseline suite once per tree state as the regression bound (receipt
      // validity carried by `Tree:`/`Decides:`), determinism ×2 on changed
      // sections — and the v side keys the dimensions' depth the same way.
      const keyed = renderText(t, { delta: true }).replace(/\s+/g, " ")
      expect(keyed).toContain("changed families")
      expect(keyed).toContain("code, test, docs")
      expect(keyed).toContain("once per tree state as the regression bound")
      expect(keyed).toContain("`Tree:`")
      expect(keyed).toContain("`Decides:`")
      expect(keyed).toContain("prove determinism by running twice")
      const keyedV = renderText(v, { delta: true }).replace(/\s+/g, " ")
      expect(keyedV).toContain("delta block keys the dimensions' depth")
      expect(keyedV).toContain("cites the round's standing evidence")
    }
  })

  test("every bundle pack declares the round-brief rules; the mode files gain nothing (plans/0244 D7, 0243 A)", async () => {
    for (const name of ["cleanroom", "faithful", "faithful-lean"] as const) {
      const files = await resolveIntentBundle(name)
      const pack = parseIntentFile(name, files![`intents/${name}.md`]!)
      // The pack's `### round-brief` rules: the measured delta is the
      // standing input, the verification the brief demands keys to what it
      // reaches (the due rows when a table stands), and the brief stays the
      // person's. Wrap-insensitive.
      const rules = packSubsection(pack, "acceptance", "round-brief")!.replace(/\s+/g, " ")
      expect(rules, name).toContain("measured delta block")
      expect(rules).toContain("due rows")
      expect(rules).toContain("never a re-run of the standing surface for its own sake")
      expect(rules).toContain("never edit round.md")
      // 0243 A / D7's last sentence: the mode layer stays prose — no owed
      // verification vocabulary may leak into it (the due set owns what a
      // round owes; rhetoric cannot buy or waive evidence).
      const mode = files![`modes/${name}.md`]!
      for (const word of ["due set", "due rows", "measured delta", "assurance"]) expect(mode, name).not.toContain(word)
    }
  })
})
