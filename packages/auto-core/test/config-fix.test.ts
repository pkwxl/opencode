import { afterEach, beforeEach, describe, expect, test } from "bun:test"
import { chmod, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { ensurePointer } from "../src/agents-block"
import { appendToSection, briefProposal, projectBriefText } from "../src/brief"
import { CONFIG_DEFAULTS, loadProjectConfig, saveConfigRecord } from "../src/config"
import { applyFix, fixHint, formatFixPlan, planFix, type FixPlan } from "../src/config-fix"
import { seedUnits } from "./fixtures/units"

const CONFIG = ".opencode/auto/config.json"
const BRIEF = ".opencode/auto/brief.md"

// What a plain init leaves behind (outside git, so no .gitignore). The stub
// retired (plans/0081 D11): a plain init writes no brief — the seed is
// --brief's, the fixture writes one only where a test needs it.
async function seedInit(dir: string, record: object = CONFIG_DEFAULTS) {
  await saveConfigRecord(dir, record)
  await ensurePointer(dir)
}

const readConfig = async (dir: string) => JSON.parse(await Bun.file(join(dir, CONFIG)).text())
const fixable = (plan: FixPlan) => plan.findings.filter((finding) => finding.class === "fixable")
const manual = (plan: FixPlan) => plan.findings.filter((finding) => finding.class === "manual")
const info = (plan: FixPlan) => plan.findings.filter((finding) => finding.class === "info")

describe("project brief (plans/0052 D9; the stub retired by plans/0081 D11)", () => {
  test("a missing or comment-only brief injects nothing; a seed or a generated brief injects its text", async () => {
    const dir = await mkdtemp(join(tmpdir(), "auto-brief-"))
    try {
      expect(await projectBriefText(dir)).toBeUndefined()
      await Bun.write(join(dir, BRIEF), "<!-- only a comment -->\n")
      expect(await projectBriefText(dir)).toBeUndefined()
      // A seed (--brief's text, verbatim) has no headings at all.
      await Bun.write(join(dir, BRIEF), "migrate legacy to bun\n")
      expect(await projectBriefText(dir)).toBe("migrate legacy to bun")
      // A generated brief (the installed ## Project brief proposal).
      await Bun.write(join(dir, BRIEF), "## Goal\n\nA clean-room reimplementation.\n")
      const text = (await projectBriefText(dir))!
      expect(text).toContain("## Goal")
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  test("briefProposal: the survey's ## Project brief section body, or undefined (plans/0081 D15.1)", () => {
    expect(briefProposal("# Survey\n\nFork: scope?\n")).toBeUndefined()
    expect(briefProposal("# Survey\n\n## Project brief\n\n\n")).toBeUndefined()
    const survey = [
      "# Survey",
      "",
      "Fork: scope — core only?",
      "",
      "## Project brief",
      "",
      "The goal, the reference location and wall kind, the target,",
      "the constraints that bind every round.",
      "",
      "## Environment",
      "",
      "e2fsprogs missing.",
    ].join("\n")
    expect(briefProposal(survey)).toBe("The goal, the reference location and wall kind, the target,\nthe constraints that bind every round.")
    // Document-level punctuation never installs (plans/0133 D8): a survey
    // whose section is the document's last carries the person's release mark
    // and the eof terminator inside the body — the aster-mig baseline's
    // installed brief the field case.
    const last = ["# Survey", "", "## Project brief", "", "The constants.", "", "Clarified: yes", "", "<!-- auto: eof -->", ""].join("\n")
    expect(briefProposal(last)).toBe("The constants.")
    // Plans/0158: comments strip ahead of the extraction — the round-brief
    // extractor's discipline exactly, the two proposal channels one rule (an
    // editorial comment inside the proposal installs without the comment).
    const commented = ["# Survey", "", "## Project brief", "", "The constants.", "", "<!-- an editorial note, never installed -->", "", "<!-- auto: eof -->", ""].join("\n")
    expect(briefProposal(commented)).toBe("The constants.")
    const hinted = "# Survey\n\n## Project brief\n\n<!-- the stub's hint -->\n\n## Environment\n\ngap.\n"
    expect(briefProposal(hinted)).toBeUndefined()
  })

  test("appendToSection: end of the section, before the next heading; heading added when absent", () => {
    const text = "# Brief\n\n## Source\n\n<!-- hint -->\n\n## Target\n\nkeep\n"
    expect(appendToSection(text, "## Source", "- a")).toBe("# Brief\n\n## Source\n\n<!-- hint -->\n\n- a\n\n## Target\n\nkeep\n")
    expect(appendToSection(text, "## Target", "- b")).toBe("# Brief\n\n## Source\n\n<!-- hint -->\n\n## Target\n\nkeep\n\n- b\n")
    expect(appendToSection("migrate it\n", "## Source", "- a")).toBe("migrate it\n\n## Source\n\n- a\n")
    expect(appendToSection("", "## Source", "- a")).toBe("## Source\n\n- a\n")
  })
})

describe("planFix / applyFix (plans/0052 D10)", () => {
  let dir: string
  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "auto-fix-"))
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  test("no config.json: uninitialized, nothing planned", async () => {
    expect(await planFix(dir)).toEqual({ uninitialized: true, findings: [], writes: [] })
  })

  test("a consistent config layer has no findings", async () => {
    await seedInit(dir)
    const plan = await planFix(dir)
    expect(plan.findings).toEqual([])
    expect(plan.skipped).toBeUndefined()
  })

  // The mode's note (plans/0329, re-keyed on the round's record by plans/0321
  // A2): the same facts `status` renders, read here with the index's one
  // reader. No round yet, the note says the establishment will record the
  // line's mode; a round's record says which mode it renders under.
  test("a line naming another mode records the info note — the round's record read beside it; agreement and a mode-less line silent, m mode never consulting (plans/0329, plans/0330)", async () => {
    await seedInit(dir, { ...CONFIG_DEFAULTS, phases: "mt" })
    const analysis = (line: string) => Bun.write(join(dir, "docs/analysis.md"), ["# Project analysis", "", line, "", "Clarified: yes", ""].join("\n"))
    await analysis("- R-01 mt mode fix — port the core")
    const plan = await planFix(dir)
    expect(plan.findings).toEqual([
      {
        class: "info",
        path: CONFIG,
        problem:
          'mode (config "migrate"): R-01\'s line names "fix" under the released roadmap of docs/analysis.md — the round is not established yet; its establishment records the line\'s mode in its index, and the round renders under it; nothing to repair',
      },
    ])
    expect(plan.writes).toEqual([])
    expect(formatFixPlan(plan)).toBe(
      `  info: ${CONFIG}: mode (config "migrate"): R-01's line names "fix" under the released roadmap of docs/analysis.md — the round is not established yet; its establishment records the line's mode in its index, and the round renders under it; nothing to repair`,
    )
    // Both differ: two notes, the phases one first.
    await analysis("- R-01 mtv mode fix — port the core")
    expect(info(await planFix(dir)).map((finding) => finding.problem)).toEqual([
      'phases (config "mt"): R-01\'s line establishes "mtv" under the released roadmap of docs/analysis.md — nothing to repair (reshape the round by moving its line)',
      'mode (config "migrate"): R-01\'s line names "fix" under the released roadmap of docs/analysis.md — the round is not established yet; its establishment records the line\'s mode in its index, and the round renders under it; nothing to repair',
    ])
    // Agreement, a mode-less line and an unreleased roadmap name nothing.
    await analysis("- R-01 mt mode migrate — port the core")
    expect((await planFix(dir)).findings).toEqual([])
    await analysis("- R-01 mt — port the core")
    expect((await planFix(dir)).findings).toEqual([])
    await Bun.write(join(dir, "docs/analysis.md"), ["# Project analysis", "", "- R-01 mt mode fix — port the core", ""].join("\n"))
    expect((await planFix(dir)).findings).toEqual([])
    // m mode never consults the roadmap.
    await seedInit(dir, { ...CONFIG_DEFAULTS, phases: "m" })
    await analysis("- R-01 mt mode fix — port the core")
    expect((await planFix(dir)).findings).toEqual([])
  })

  // The round's record (plans/0321 A2): a round established from a line
  // naming another mode renders under it — the info note, the config value
  // never applying to that round. A record naming a mode the project cannot
  // load is no recorded state: every prompt of the round is refused until it
  // loads again, so it is manual — reported with its remedy, written never,
  // a guess between restoring the mode and correcting the line made by
  // nobody. An index that does not read is no mode finding of fix's.
  test("the round's record records which mode it renders under; a record that does not load is a manual finding naming the remedy, nothing written; an unreadable index records no mode note (plans/0330)", async () => {
    await seedInit(dir, { ...CONFIG_DEFAULTS, phases: "mt" })
    await seedUnits(dir, "## T-001: a [pending]\nA.\n")
    const index = "docs/R-01/phases.md"
    const record = async (mode?: string) => {
      const text = (await Bun.file(join(dir, index)).text()).replace(/^Mode: .*\n/gm, "")
      await Bun.write(join(dir, index), mode === undefined ? text : text.replace(/^(# Phases \(R-01\)\n)/m, `$1Mode: ${mode}\n`))
    }
    await Bun.write(join(dir, "docs/analysis.md"), ["# Project analysis", "", "- R-01 mt mode fix — port the core", "", "Clarified: yes", ""].join("\n"))
    await record("fix")
    const plan = await planFix(dir)
    expect(plan.findings).toEqual([
      {
        class: "info",
        path: CONFIG,
        problem: 'mode (config "migrate"): R-01 renders under "fix", recorded in its index at its establishment — the config value never applies to this round; nothing to repair',
      },
    ])
    expect(plan.writes).toEqual([])
    // The line edited after the establishment: the round stays on its record.
    await Bun.write(join(dir, "docs/analysis.md"), ["# Project analysis", "", "- R-01 mt — port the core", "", "Clarified: yes", ""].join("\n"))
    expect(info(await planFix(dir)).map((finding) => finding.problem)).toEqual([
      'mode (config "migrate"): R-01 renders under "fix", recorded in its index at its establishment — the config value never applies to this round; its line now names no mode — a round reads its line\'s mode at its establishment alone, so a later edit of the line never reaches an open one; nothing to repair',
    ])
    // A record that does not load: manual, the index its path, nothing written.
    await record("gone-since")
    const broken = await planFix(dir)
    expect(manual(broken).map(({ path, problem }) => ({ path, problem }))).toEqual([
      {
        path: index,
        problem:
          'the round\'s phase index (docs/R-01/phases.md) records mode "gone-since" in its `Mode:` line, which this project cannot load: not a registered mode (known: migrate, debug, fix, fork, pr) — restore the mode\'s file (.opencode/auto/modes/gone-since.md), or correct the index\'s `Mode:` line to a registered mode; the round renders under no other mode while the line stands',
      },
    ])
    expect(broken.writes).toEqual([])
    expect(info(broken)).toEqual([])
    // Restored: the mode loads, the note returns.
    await mkdir(join(dir, ".opencode/auto/modes"), { recursive: true })
    await Bun.write(join(dir, ".opencode/auto/modes/gone-since.md"), "# gone-since\n\n## init\nPlan it.\n\n## exec\nOwn notes.\n")
    expect(manual(await planFix(dir))).toEqual([])
    expect(info(await planFix(dir)).map((finding) => finding.problem)).toEqual([
      'mode (config "migrate"): R-01 renders under "gone-since", recorded in its index at its establishment — the config value never applies to this round; its line now names no mode — a round reads its line\'s mode at its establishment alone, so a later edit of the line never reaches an open one; nothing to repair',
    ])
    // m mode: the note is the roadmap's and m mode never consults it, but the
    // record's refusal is not the roadmap's — an m-mode round's unloadable
    // record is refused by the executor, and fix does not fall silent on it.
    await record("gone-since")
    await rm(join(dir, ".opencode/auto/modes/gone-since.md"))
    await seedInit(dir, { ...CONFIG_DEFAULTS, phases: "m" })
    expect(manual(await planFix(dir)).map(({ path }) => path)).toEqual([index])
    await seedInit(dir, { ...CONFIG_DEFAULTS, phases: "mt" })
    // A complete round renders nothing — the executor answers `done` there —
    // so an unloadable record is no finding: history, not a refusal.
    await rm(join(dir, "docs/R-01/P01-implement/todo.md"))
    await Bun.write(join(dir, "docs/R-01/P01-implement/done.md"), "# R-01.P01: Implementation\n\nType: implement\n\n<!-- auto: eof -->\n")
    expect((await planFix(dir)).findings).toEqual([])
    await Bun.write(join(dir, "docs/R-01/P01-implement/todo.md"), "# Phase\n")
    await rm(join(dir, "docs/R-01/P01-implement/done.md"))
    // An index that does not read is plan's to name: no mode note from fix —
    // neither the record's (the line still names a mode) nor a claim that the
    // round is not established, which the unreadable index cannot say.
    await Bun.write(join(dir, "docs/analysis.md"), ["# Project analysis", "", "- R-01 mt mode fix — port the core", "", "Clarified: yes", ""].join("\n"))
    await Bun.write(join(dir, index), "# Phases (R-01)\n\nMode: gone\n\n- [ ] P01 nope\n")
    expect((await planFix(dir)).findings).toEqual([])
  })

  test("a covering roadmap line records an info note only when its phases diverge from the config key's — agreement is silent, nothing written (plans/0114 D2; 0135 the class; 0136 divergence-only)", async () => {
    await seedInit(dir, { ...CONFIG_DEFAULTS, phases: "mt" })
    // A real divergence, both values named: config "mt", the line "mtv".
    await Bun.write(join(dir, "docs/analysis.md"), ["# Project analysis", "", "- R-01 mtv — port the core", "", "Clarified: yes", ""].join("\n"))
    const plan = await planFix(dir)
    // The note is the whole plan: an expected posture with no person act —
    // never a manual finding whose trailer would send the pen after the one
    // key the design forbids amending.
    expect(plan.findings).toEqual([
      {
        class: "info",
        path: CONFIG,
        problem: 'phases (config "mt"): R-01\'s line establishes "mtv" under the released roadmap of docs/analysis.md — nothing to repair (reshape the round by moving its line)',
      },
    ])
    expect(plan.writes).toEqual([])
    expect(formatFixPlan(plan)).toBe(
      `  info: ${CONFIG}: phases (config "mt"): R-01's line establishes "mtv" under the released roadmap of docs/analysis.md — nothing to repair (reshape the round by moving its line)`,
    )
    // Agreement is the designed state — the line establishes exactly what
    // init stamped — and names nothing (the field case behind 0136).
    await Bun.write(join(dir, "docs/analysis.md"), ["# Project analysis", "", "- R-01 mt — port the core", "", "Clarified: yes", ""].join("\n"))
    expect((await planFix(dir)).findings).toEqual([])
    // Spelling equivalence: a letter preset and its type-id list are one
    // value through the establishment registry, never a divergence.
    await Bun.write(join(dir, "docs/analysis.md"), ["# Project analysis", "", "- R-01 implement,test — port the core", "", "Clarified: yes", ""].join("\n"))
    expect((await planFix(dir)).findings).toEqual([])
    // A line value that does not resolve reads as divergent (fail loud): it
    // is the person's word and establishment will judge it.
    await Bun.write(join(dir, "docs/analysis.md"), ["# Project analysis", "", "- R-01 svai — port the core", "", "Clarified: yes", ""].join("\n"))
    expect(info(await planFix(dir)).map((finding) => finding.problem)).toContain(
      `phases (config "mt"): R-01's line establishes "svai" under the released roadmap of docs/analysis.md — nothing to repair (reshape the round by moving its line)`,
    )
    // The note follows the coverage, not the document: a round the
    // released roadmap does not cover keeps the key as its live authority.
    await Bun.write(join(dir, "docs/analysis.md"), ["# Project analysis", "", "- R-02 mtv — later round", "", "Clarified: yes", ""].join("\n"))
    expect((await planFix(dir)).findings).toEqual([])
    // And an unreleased roadmap never rules.
    await Bun.write(join(dir, "docs/analysis.md"), ["# Project analysis", "", "- R-01 mtv — port the core", ""].join("\n"))
    expect((await planFix(dir)).findings).toEqual([])
  })

  test("retired keys are dropped or moved; other keys, unknown keys included, survive", async () => {
    await seedInit(dir, {
      mode: "migrate",
      build: "make",
      commit: false,
      verify: false,
      agent: "build",
      idleMax: 60,
      verifyIdle: 15,
      verifyMax: 30,
      source: { dir: "legacy", path: "pkg" },
      destDir: "app",
      subtask: "off",
      futureKey: "kept",
    })
    await Bun.write(join(dir, BRIEF), "Migrate the parser first.\n")
    const plan = await planFix(dir)
    expect(manual(plan)).toEqual([])
    expect(plan.skipped).toBeUndefined()
    const text = formatFixPlan(plan)
    expect(text).toContain("  fix: .opencode/auto/config.json: commit: false is retired (unified commit is a completion condition) → drop the key")
    expect(text).toContain("verify: false is retired")
    expect(text).toContain(
      'agent: "build" is retired (the tool starts no session under the executor protocol — each agent claiming a grant brings its own host) → drop the key',
    )
    expect(text).toContain('subtask: "off" is retired (whole-task sessions are the only mode) → drop the key')
    expect(text).toContain("idleMax: 60 is retired (the script watchdog left with the push run — the tool's only clock is the lease (`executorLease`)) → drop the key")
    // plans/0328: the watchdog's first spelling is a named discard, never a
    // rename — the rename target left with the watchdog keys.
    expect(text).toContain("verifyIdle: 15 is retired (the script watchdog left with the push run — neither spelling has a reader) → drop the key")
    expect(text).toContain("verifyMax: 30 is retired (the script watchdog left with the push run — neither spelling has a reader) → drop the key")
    expect(text).not.toContain("renamed")
    expect(text).toContain("source is retired (the migration source and target are intent, not configuration) → move its value into .opencode/auto/brief.md under ## Source, then drop the key")
    expect(text).toContain("destDir is retired")
    await applyFix(plan)
    expect(await readConfig(dir)).toEqual({ mode: "migrate", build: "make", futureKey: "kept" })
    const brief = await Bun.file(join(dir, BRIEF)).text()
    // The moved keys append their sections to the plain brief (the empty
    // baseline adds each heading at the end, plans/0081 D11: no stub).
    expect(brief).toContain("Migrate the parser first.\n\n## Source\n\n- Source-system directory (relative to the working directory): `legacy`\n- Source-module path (relative to the source-system directory): `pkg`\n\n## Target")
    expect(brief).toContain("- Migration-target directory (relative to the working directory): `app` — migrated code is written here")
    expect(await loadProjectConfig(dir)).toMatchObject({ build: "make" })
    // Idempotent: a second pass finds nothing.
    expect((await planFix(dir)).findings).toEqual([])
  })

  // plans/0328 (plans/0321 B2): the keys with no reader, the same rule —
  // every stored copy is dropped, the tool's own floors included, named with
  // its value (the five floors every init wrote; `agent: "opencode"` and
  // `lanes: {}`, spellings the loader accepted and no init wrote). The key
  // names once per old project; a failing value's strict refusal carries the
  // fix hint.
  test("fix drops every stored copy of the keys with no reader, named with its value — the tool's own floors and agent \"opencode\" included (plans/0328)", async () => {
    for (const [key, values, why] of [
      ["contextLimit", [64, 128], "a coding agent holding a grant carries its own context window — the tool renders none"],
      ["idleTime", [10, 15], "the script watchdog left with the push run — the tool's only clock is the lease (`executorLease`)"],
      ["idleMax", [0, 30], "the script watchdog left with the push run — the tool's only clock is the lease (`executorLease`)"],
      ["autoNumber", [true, false], "auto numbering is always on — task numbers never repeat (the floor derivation)"],
      ["wrapup", [true, false], "the wrap-up grant always renders"],
      ["lanes", [{}, { treeBudgetMB: 2048 }], 'the tier-1 knobs have no reader; `treeLanes: "on"` adds a plain worktree'],
      ["agent", ["opencode", "claude"], "the tool starts no session under the executor protocol — each agent claiming a grant brings its own host"],
    ] as const) {
      for (const value of values) {
        await seedInit(dir, { ...CONFIG_DEFAULTS, [key]: value })
        const plan = await planFix(dir)
        expect(plan.skipped, `${key}: ${JSON.stringify(value)}`).toBeUndefined()
        expect(fixable(plan).map((finding) => finding.problem), `${key}: ${JSON.stringify(value)}`).toEqual([`${key}: ${JSON.stringify(value)} is retired (${why})`])
        await applyFix(plan)
        expect(await readConfig(dir)).toEqual(CONFIG_DEFAULTS)
        expect((await planFix(dir)).findings).toEqual([])
      }
    }
    // Every floor one old init wrote, named once each in a single pass.
    await seedInit(dir, { ...CONFIG_DEFAULTS, contextLimit: 64, idleTime: 10, idleMax: 0, autoNumber: true, wrapup: true, agent: "opencode" })
    const floors = await planFix(dir)
    expect(fixable(floors).map((finding) => finding.problem)).toEqual([
      "contextLimit: 64 is retired (a coding agent holding a grant carries its own context window — the tool renders none)",
      "idleTime: 10 is retired (the script watchdog left with the push run — the tool's only clock is the lease (`executorLease`))",
      "idleMax: 0 is retired (the script watchdog left with the push run — the tool's only clock is the lease (`executorLease`))",
      "autoNumber: true is retired (auto numbering is always on — task numbers never repeat (the floor derivation))",
      "wrapup: true is retired (the wrap-up grant always renders)",
      'agent: "opencode" is retired (the tool starts no session under the executor protocol — each agent claiming a grant brings its own host)',
    ])
    await applyFix(floors)
    expect(await readConfig(dir)).toEqual(CONFIG_DEFAULTS)
    await seedInit(dir, { ...CONFIG_DEFAULTS, agent: "claude" })
    await expect(loadProjectConfig(dir)).rejects.toThrow('agent: "claude" is retired')
    expect(await fixHint(dir)).toBe(`fix: opencode-auto fix ${dir}`)
  })

  // plans/0328: the watchdog's first spelling takes no RETIRED_KEYS row — the
  // loader ignores it at any value (a working project is never blocked over a
  // key no reader had), and `fix` drops it named where it once renamed it.
  test("the watchdog's first spelling is dropped named, never renamed: the load ignores it, fix names each once and writes no new spelling (plans/0328)", async () => {
    await seedInit(dir, { ...CONFIG_DEFAULTS, verifyIdle: 15, verifyMax: 30, futureKey: "kept" })
    // Not a strict failure: the load is clean while the keys still stand.
    expect(await loadProjectConfig(dir)).toEqual(CONFIG_DEFAULTS)
    const plan = await planFix(dir)
    expect(plan.skipped).toBeUndefined()
    expect(fixable(plan).map((finding) => finding.problem)).toEqual([
      "verifyIdle: 15 is retired (the script watchdog left with the push run — neither spelling has a reader)",
      "verifyMax: 30 is retired (the script watchdog left with the push run — neither spelling has a reader)",
    ])
    expect(await fixHint(dir)).toBe(`fix: opencode-auto fix ${dir}`)
    await applyFix(plan)
    const stored = await readConfig(dir)
    expect(stored).toEqual({ ...CONFIG_DEFAULTS, futureKey: "kept" })
    for (const key of ["verifyIdle", "verifyMax", "idleTime", "idleMax"]) expect(stored, key).not.toHaveProperty(key)
    expect((await planFix(dir)).findings).toEqual([])
  })

  // plans/0325 D1: the retired subtask key is value-sensitive at the load
  // (off and ondemand ignored, the rest strict), and `fix` drops every
  // stored copy all the same, named with its value — the verify rule's
  // shape. The key names once per old project; a failing value's strict
  // refusal carries the fix hint.
  test("fix drops every stored subtask copy, named with its value — the tool's own off included (plans/0325)", async () => {
    for (const value of ["off", "ondemand", "auto", "true", true]) {
      await seedInit(dir, { ...CONFIG_DEFAULTS, subtask: value })
      const plan = await planFix(dir)
      expect(plan.skipped).toBeUndefined()
      expect(fixable(plan).map((finding) => finding.problem)).toEqual([
        `subtask: ${JSON.stringify(value)} is retired (whole-task sessions are the only mode)`,
      ])
      await applyFix(plan)
      expect(await readConfig(dir)).toEqual(CONFIG_DEFAULTS)
      expect((await planFix(dir)).findings).toEqual([])
    }
    await seedInit(dir, { ...CONFIG_DEFAULTS, subtask: "auto" })
    await expect(loadProjectConfig(dir)).rejects.toThrow(
      'subtask: "auto" is retired (whole-task sessions are the only mode, plans/0325): remove the key',
    )
    expect(await fixHint(dir)).toBe(`fix: opencode-auto fix ${dir}`)
  })

  // plans/0321 B3: the refused opt-ins, the same rule — value-sensitive at the
  // load (the tool's own floors ignored, the rest strict), and `fix` drops
  // every stored copy all the same, named with its value. The pair the
  // loader once refused by its own check (handoverTest without testByDriver)
  // is a plain drop now.
  test("fix drops every stored copy of the refused opt-ins, named with its value — the tool's own floors included (plans/0321 B3)", async () => {
    for (const [key, values, why] of [
      ["testByDriver", [false, true, "true"], "no grant hands its tests to a driver under the executor protocol"],
      ["handoverTest", [false, true], "no test handover document is written under the executor protocol"],
      ["acceptanceGate", [[], ["implement"]], "a phase type declares its own gates — `Gate: acceptance` in its .opencode/auto/phases/<type>.md"],
    ] as const) {
      for (const value of values) {
        await seedInit(dir, { ...CONFIG_DEFAULTS, [key]: value })
        const plan = await planFix(dir)
        expect(plan.skipped, `${key}: ${JSON.stringify(value)}`).toBeUndefined()
        expect(fixable(plan).map((finding) => finding.problem)).toEqual([`${key}: ${JSON.stringify(value)} is retired (${why})`])
        await applyFix(plan)
        expect(await readConfig(dir)).toEqual(CONFIG_DEFAULTS)
        expect((await planFix(dir)).findings).toEqual([])
      }
    }
    await seedInit(dir, { ...CONFIG_DEFAULTS, handoverTest: true })
    expect((await planFix(dir)).findings.map((finding) => finding.class)).toEqual(["fixable"])
    await applyFix(await planFix(dir))
    expect(await readConfig(dir)).toEqual(CONFIG_DEFAULTS)
    await seedInit(dir, { ...CONFIG_DEFAULTS, testByDriver: true })
    await expect(loadProjectConfig(dir)).rejects.toThrow("testByDriver: true is retired")
    expect(await fixHint(dir)).toBe(`fix: opencode-auto fix ${dir}`)
  })

  test("moving source into a missing brief starts from empty (plans/0081 D11: no stub, no missing-brief finding)", async () => {
    await seedInit(dir, { ...CONFIG_DEFAULTS, source: { dir: "legacy", path: "pkg" } })
    await rm(join(dir, BRIEF), { force: true })
    const plan = await planFix(dir)
    expect(plan.findings.map((finding) => finding.path)).toEqual([CONFIG])
    await applyFix(plan)
    const brief = await Bun.file(join(dir, BRIEF)).text()
    expect(brief.startsWith("## Source\n")).toBe(true)
    expect(brief).toContain("`legacy`")
    expect(await readConfig(dir)).not.toHaveProperty("source")
  })

  // Plans/0215 D1 (0165-155): applyFix orders the brief write before the
  // config write — correct, the value is never lost — so a kill between the
  // two writes leaves the moved block on disk while the config still holds
  // the retired key. The re-run's re-derivation must recognize its own
  // block, never append it twice.
  test("the source/destDir move is idempotent across the brief→config write gap: the interrupted re-run recognizes its own landed block (plans/0215 D1)", async () => {
    await seedInit(dir, { ...CONFIG_DEFAULTS, source: { dir: "legacy", path: "pkg" }, destDir: "app" })
    await Bun.write(join(dir, BRIEF), "Migrate the parser first.\n")
    const first = await planFix(dir)
    // The crash: only the brief write landed.
    const briefWrite = first.writes.find((write) => write.path === BRIEF)!
    await briefWrite.apply()
    const landed = await Bun.file(join(dir, BRIEF)).text()
    expect(landed).toContain("## Source")
    // The re-run plans the config write alone: the brief already holds the
    // moved blocks, and each finding's remedy states what fix will do.
    const reRun = await planFix(dir)
    expect(reRun.writes.map((write) => write.path)).toEqual([CONFIG])
    expect(formatFixPlan(reRun)).toContain("source is retired (the migration source and target are intent, not configuration) → its value already sits in .opencode/auto/brief.md under ## Source; drop the key")
    expect(formatFixPlan(reRun)).toContain("destDir is retired (the migration source and target are intent, not configuration) → its value already sits in .opencode/auto/brief.md under ## Target; drop the key")
    await applyFix(reRun)
    const brief = await Bun.file(join(dir, BRIEF)).text()
    // Exactly once — the pre-fix re-run appended the same block again (the
    // finding's own repro: "moved line occurrences after re-run: 2").
    expect(brief.match(/Source-system directory/g)).toHaveLength(1)
    expect(brief.match(/Migration-target directory/g)).toHaveLength(1)
    expect(brief).toBe(landed)
    expect(await readConfig(dir)).not.toHaveProperty("source")
    expect(await readConfig(dir)).not.toHaveProperty("destDir")
    expect((await planFix(dir)).findings).toEqual([])
  })

  // The D1 floor: the recognition is byte-exact over the tool's own
  // rendering — a person's differently-worded value never matches and keeps
  // today's append.
  test("a differently-worded moved value never matches — the canonical block still lands beside it (plans/0215 D1)", async () => {
    await seedInit(dir, { ...CONFIG_DEFAULTS, destDir: "app" })
    await Bun.write(join(dir, BRIEF), "## Target\n\n- the deliverable goes to app, I think\n")
    const plan = await planFix(dir)
    expect(formatFixPlan(plan)).toContain("destDir is retired (the migration source and target are intent, not configuration) → move its value into .opencode/auto/brief.md under ## Target, then drop the key")
    expect(plan.writes.map((write) => write.path)).toEqual([BRIEF, CONFIG])
    await applyFix(plan)
    expect(await Bun.file(join(dir, BRIEF)).text()).toBe(
      "## Target\n\n- the deliverable goes to app, I think\n\n- Migration-target directory (relative to the working directory): `app` — migrated code is written here\n",
    )
    expect((await planFix(dir)).findings).toEqual([])
  })

  // Plans/0215 D3 (0165-157): the move's brief write is write-tmp-then-rename
  // — the read-only brief (a killed run's stale protect bit) is the
  // deterministic stand-in for the crash mid-write: the pre-fix in-place
  // Bun.write answers EACCES, the rename replaces the entry and heals.
  test("fix's brief write replaces the file: a read-only brief is healed, not EACCES (plans/0215 D3)", async () => {
    await seedInit(dir, { ...CONFIG_DEFAULTS, source: { dir: "legacy", path: "pkg" } })
    await Bun.write(join(dir, BRIEF), "Migrate the parser first.\n")
    await chmod(join(dir, BRIEF), 0o444)
    try {
      const plan = await planFix(dir)
      await applyFix(plan)
      const brief = await Bun.file(join(dir, BRIEF)).text()
      expect(brief).toContain("`legacy`")
      expect(await readConfig(dir)).not.toHaveProperty("source")
      // The tmp rode .auto/ and was consumed by the rename; the workdir's
      // directory is not left behind (the lock's own discipline).
      expect(await Bun.file(join(dir, ".auto")).exists()).toBe(false)
    } finally {
      await chmod(join(dir, BRIEF), 0o644).catch(() => {})
    }
  })

  // plans/0331 (plans/0321 Stage A3): the legacy fallback is retired — the
  // door that wrote config.json from the pre-0004 .auto/config.json's mode
  // closed with it. A directory holding only the old file is uninitialized to
  // fix: nothing is planned, nothing written, no strict failure points a
  // person at fix for the old file's sake, and the old file is left where it
  // sits (reset alone removes it).
  test("a directory holding only a legacy .auto/config.json is uninitialized: nothing planned, no hint, the old file untouched", async () => {
    await mkdir(join(dir, ".auto"), { recursive: true })
    await writeFile(join(dir, ".auto/config.json"), '{"mode":"migrate"}\n')
    for (const legacy of ['{"mode":"migrate"}\n', '{"mode":"gone-since"}\n', "{ bad json"]) {
      await writeFile(join(dir, ".auto/config.json"), legacy)
      expect(await planFix(dir)).toEqual({ uninitialized: true, findings: [], writes: [] })
      expect(await fixHint(dir)).toBeUndefined()
      expect(await Bun.file(join(dir, ".opencode/auto/config.json")).exists()).toBe(false)
    }
    expect(await Bun.file(join(dir, ".auto/config.json")).text()).toBe("{ bad json")
  })

  test("manual findings are reported only, and the artifact rules are skipped", async () => {
    // (The example was `handoverTest` without `testByDriver` before plans/0321
    // B3 retired both — a fixable drop now; a key outside its range is the
    // manual case: which value was meant is a person's decision.)
    await seedInit(dir, { commit: false, executorLease: 0 })
    const plan = await planFix(dir)
    expect(fixable(plan).map((finding) => finding.problem)).toEqual(["commit: false is retired (unified commit is a completion condition)"])
    expect(manual(plan)).toEqual([
      { class: "manual", path: CONFIG, problem: "executorLease must be an integer in 1..1440 (minutes; the executor lease budget — window and cap derive from it)" },
    ])
    expect(plan.skipped).toBe(".opencode/auto/config.json does not load")
    expect(formatFixPlan(plan)).toContain("  skipped: the AGENTS.md block and .gitignore checks (.opencode/auto/config.json does not load)")
    await applyFix(plan)
    expect(await readConfig(dir)).not.toHaveProperty("commit")
  })

  test("invalid JSON is manual; nothing is written", async () => {
    await seedInit(dir)
    await writeFile(join(dir, CONFIG), "{ not json")
    const plan = await planFix(dir)
    expect(manual(plan)[0]!.problem).toStartWith("not valid JSON")
    expect(plan.writes).toEqual([])
    expect(plan.skipped).toBe(".opencode/auto/config.json does not parse")
  })

  test("artifact rules: missing or stale artifacts are rewritten; the brief is never written (plans/0081 D11)", async () => {
    await seedInit(dir)
    await rm(join(dir, BRIEF), { force: true })
    const agents = await Bun.file(join(dir, "AGENTS.md")).text()
    // A tampered block (the differ arm — before plans/0321 B3 a stored
    // `testByDriver: true` supplied it) beside the stray legacy block.
    await writeFile(
      join(dir, "AGENTS.md"),
      `${agents.replace("Commit principle:", "Commit principle (stale):")}\n<!-- opencode-auto:old:start -->\nstale\n<!-- opencode-auto:old:end -->\n`,
    )
    const plan = await planFix(dir)
    expect(plan.findings.map((finding) => `${finding.path}: ${finding.problem}`)).toEqual([
      "AGENTS.md: the opencode-auto block differs from the current config render; 1 legacy/stray opencode-auto marker block(s)",
    ])
    await applyFix(plan)
    expect(await Bun.file(join(dir, "AGENTS.md")).text()).not.toContain("opencode-auto:old")
    expect(await Bun.file(join(dir, "AGENTS.md")).text()).not.toContain("(stale)")
    // A missing brief is no finding and no write: seed it with init/amend --brief.
    expect(await Bun.file(join(dir, BRIEF)).exists()).toBe(false)
    expect((await planFix(dir)).findings).toEqual([])
  })

  test("inside git, a .gitignore without the driver entries is fixable", async () => {
    await seedInit(dir)
    expect((await Bun.spawn(["git", "-C", dir, "init", "-q"]).exited)).toBe(0)
    const plan = await planFix(dir)
    expect(plan.findings).toEqual([
      { class: "fixable", path: ".gitignore", problem: "lacks the tmp/ or .auto/ entry", change: "append the missing entries" },
    ])
    await applyFix(plan)
    expect(await Bun.file(join(dir, ".gitignore")).text()).toBe("tmp/\n.auto/\n")
  })

  // plans/0138's retirement rules under plans/0296: a pre-0138 .gitignore
  // holds the retired /.gitignore line — stripped by rule. A /opencode.json
  // line is the person's own now (the tool takes no posture on the host's
  // file), kept verbatim like any other person line, never a finding.
  test("an older init's .gitignore: fix strips the retired self-entry; the /opencode.json line is the person's own, no finding", async () => {
    await seedInit(dir, { ...CONFIG_DEFAULTS, executorLease: 90, custom: "kept" })
    expect((await Bun.spawn(["git", "-C", dir, "init", "-q"]).exited)).toBe(0)
    const older = "node_modules/\ntmp/\n.auto/\n/.gitignore\n/.env\n/AGENTS.md\n/opencode.json\n"
    await writeFile(join(dir, ".gitignore"), older)
    const config = await Bun.file(join(dir, CONFIG)).text()
    const plan = await planFix(dir)
    expect(formatFixPlan(plan)).toBe(
      "  fix: .gitignore: holds the retired /.gitignore entry (the ignore set is a tracked project surface since plans/0138 — a self-ignored file never reached git, and every fresh clone lost the whole set) → remove the entry (the file surfaces untracked and lands in git with the next commit)",
    )
    expect(plan.writes.map((write) => write.path)).toEqual([".gitignore"])
    expect(await Bun.file(join(dir, ".gitignore")).text()).toBe(older)
    await applyFix(plan)
    expect(await Bun.file(join(dir, ".gitignore")).text()).toBe("node_modules/\ntmp/\n.auto/\n/.env\n/AGENTS.md\n/opencode.json\n")
    expect(await Bun.file(join(dir, CONFIG)).text()).toBe(config)
    expect((await planFix(dir)).findings).toEqual([])
  })

  // plans/0138: a nested repository that appeared after init (or a pre-0138
  // clone whose partial file never carried the entries) gains its entry — the
  // parent's unified commit would otherwise absorb it as a gitlink.
  test("a nested git repository without its .gitignore entry: fix appends it", async () => {
    await seedInit(dir)
    expect((await Bun.spawn(["git", "-C", dir, "init", "-q"]).exited)).toBe(0)
    await mkdir(join(dir, "vendor"))
    await Bun.spawn(["git", "-C", join(dir, "vendor"), "init", "-q"])
    await writeFile(join(dir, ".gitignore"), "tmp/\n.auto/\n/.env\n/AGENTS.md\n")
    const plan = await planFix(dir)
    expect(formatFixPlan(plan)).toBe("  fix: .gitignore: lacks an entry for a nested git repository in the tree → append the entry (the parent's unified commit would otherwise absorb the repository as a gitlink)")
    await applyFix(plan)
    expect(await Bun.file(join(dir, ".gitignore")).text()).toBe("tmp/\n.auto/\n/.env\n/AGENTS.md\n/vendor/\n")
    expect((await planFix(dir)).findings).toEqual([])
  })

  test("planFix writes nothing", async () => {
    await seedInit(dir, { commit: false })
    const before = await Bun.file(join(dir, CONFIG)).text()
    await planFix(dir)
    expect(await Bun.file(join(dir, CONFIG)).text()).toBe(before)
  })

  test("fixHint names fix only when a key rule applies", async () => {
    await seedInit(dir)
    expect(await fixHint(dir)).toBeUndefined()
    await saveConfigRecord(dir, { ...CONFIG_DEFAULTS, destDir: "app" })
    expect(await fixHint(dir)).toBe(`fix: opencode-auto fix ${dir}`)
    // A live key outside its range is a person's decision — no key rule applies.
    await saveConfigRecord(dir, { ...CONFIG_DEFAULTS, executorLease: 0 })
    expect(await fixHint(dir)).toBeUndefined()
    // A failing value of a key with no reader is a key rule's (plans/0328):
    // the drop applies, so the hint names fix.
    await saveConfigRecord(dir, { ...CONFIG_DEFAULTS, contextLimit: 128 })
    expect(await fixHint(dir)).toBe(`fix: opencode-auto fix ${dir}`)
  })
})
