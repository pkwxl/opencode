// The test-lane table (plans/0096 D3/D4, Stage 2): the intent pack's optional
// `### test-lanes` subsection — the project's declared suite table (one field
// block per suite: name, command, cost class, surfaces, exclusivity), parsed
// strictly, resolved per project, and rendered into the execution prompts
// beside the self-checks with the channel clause. Stage 3's driver-side
// extensions (the carry-forward intersection, exclusivity serialization, the
// anchor pre-gate) land in this file beside these cases.
import { describe, expect, test } from "bun:test"
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { loadIntents, parseIntentFile, resolveIntent } from "../src/intent/load"
import { laneTouches, parseLaneReceipt, parseTestLanes, testLanesProblem, type TestLane } from "../src/intent/test-lanes"
import { DEFAULT_INTENT } from "../src/intent/types"
import { taskDocPaths } from "../src/docpaths"
import { EOF_MARK } from "../src/doccheck"
import { laneReceiptDoc } from "../src/docpaths"
import { rangeChangedFiles } from "../src/git"
import { promptFacts } from "../src/prompt-facts"
import { renderFanout, renderSubtask, renderWhole, renderWrapup, type PromptFacts } from "../src/prompt"
import { laneBatches } from "../src/script"
import { promptViews } from "../src/tasks"
import { plan, task } from "./fixtures/prompt"
import { freshRepo, git } from "./fixtures/runner"

// A pack whose `## quality` carries only the lane table — enough for the
// parse; the render cases below splice the section into the real built-in
// pack so the goldens' basis stays comparable.
const lanePack = (rows: string) => parseIntentFile("default", `# default\n\n## quality\n\n### test-lanes\n\n${rows}\n`)
const laneFacts = (rows: string): PromptFacts => ({ ...promptFacts(), pack: lanePack(rows) })

const ROWS = [
  "lint:",
  "Command: make lint",
  "Cost: cheap",
  "Surfaces: src/, test/",
  "Exclusive: no",
  "",
  "gate:",
  "Command: ./scripts/gate.sh full",
  "Cost: anchor",
  "Surfaces: src/, include/",
  "Exclusive: yes",
].join("\n")

describe("the lane-table grammar (parseTestLanes / testLanesProblem, plans/0096 D3)", () => {
  test("a pack without the section is the zero-intent floor", () => {
    expect(parseTestLanes(parseIntentFile("default", "# default\n\n## quality\n\n### decompose\n\nsplit rules.\n"))).toBeUndefined()
    // The loader's absent-section shape and the empty one agree.
    expect(parseTestLanes(parseIntentFile("default", "# default\n"))).toBeUndefined()
  })

  test("a section of comments and blanks only is the floor too", () => {
    expect(parseTestLanes(lanePack("# suites land here once the project declares them\n\n   \n"))).toBeUndefined()
  })

  test("rows parse with all five fields; comment lines between blocks are skipped", () => {
    const withComment = ROWS.replace("gate:", "# the expensive one\ngate:")
    expect(parseTestLanes(lanePack(withComment))).toEqual([
      { name: "lint", command: "make lint", cost: "cheap", surfaces: ["src/", "test/"], exclusive: false },
      { name: "gate", command: "./scripts/gate.sh full", cost: "anchor", surfaces: ["src/", "include/"], exclusive: true },
    ])
  })

  // The third cost class (plans/0098 D1): the project's full-gate regression,
  // the row the driver's background slot owns — parsed by the same grammar,
  // excluded from the wrap-up's set and the anchor resolution below. The
  // strict option (D7) is the one optional field, regression rows only.
  test("the Evidence channel (plans/0177 D2): parses with the Surfaces path discipline, the undeclared floor keeps no key", () => {
    const withChannel = parseTestLanes(
      lanePack(["scan:", "Command: scanner", "Cost: regression", "Surfaces: .", "Exclusive: no", "Evidence: tmp/scan-evidence.md"].join("\n")),
    )!
    expect(withChannel[0]!.evidence).toBe("tmp/scan-evidence.md")
    // The floor: a row without the line keeps no key (today's raw-log tail).
    expect(parseTestLanes(lanePack(ROWS))!.every((lane) => lane.evidence === undefined)).toBe(true)
    // The path discipline: never absolute, never `..` — the Surfaces rule.
    for (const bad of ["/tmp/evidence.md", "../outside.md"]) {
      const rows = ["scan:", "Command: scanner", "Cost: regression", "Surfaces: .", "Exclusive: no", `Evidence: ${bad}`].join("\n")
      expect(() => parseTestLanes(lanePack(rows))).toThrow(/Evidence must be a repository-relative path/)
    }
    expect(() => parseTestLanes(lanePack(["scan:", "Command: scanner", "Cost: regression", "Surfaces: .", "Exclusive: no", "Evidence:"].join("\n")))).toThrow(/Evidence must name a path/)
  })

  test("a regression-cost row parses beside its peers, its Strict option with it", () => {
    const rows = [ROWS, "", "regress:", "Command: bash test/verify_full.sh", "Cost: regression", "Surfaces: src/, include/, test/", "Exclusive: yes", "Strict: yes"].join("\n")
    const parsed = parseTestLanes(lanePack(rows))
    expect(parsed).toHaveLength(3)
    expect(parsed![2]).toEqual({ name: "regress", command: "bash test/verify_full.sh", cost: "regression", surfaces: ["src/", "include/", "test/"], exclusive: true, strict: true })
    expect(testLanesProblem(lanePack(rows))).toBeUndefined()
    // Absent Strict, or `no`, is the wave-scoped standard.
    const plain = parseTestLanes(lanePack(rows.replace("\nStrict: yes", "")))
    expect(plain![2]!.strict).toBeUndefined()
    expect(parseTestLanes(lanePack(rows.replace("Strict: yes", "Strict: no")))![2]!.strict).toBeUndefined()
    // Strict on a non-regression row and a bad value fail strictly.
    expect(() => parseTestLanes(lanePack("lint:\nCommand: x\nCost: cheap\nSurfaces: src/\nExclusive: no\nStrict: yes"))).toThrow(/Strict is a regression-row option/)
    expect(() => parseTestLanes(lanePack("regress:\nCommand: x\nCost: regression\nSurfaces: src/\nExclusive: no\nStrict: maybe"))).toThrow(/Strict must be yes or no/)
  })

  test("malformed rows fail strictly, naming the pack and the offending line", () => {
    const cases: Array<[string, RegExp]> = [
      ["lint: make lint\nCommand: make lint\nCost: cheap\nSurfaces: src/\nExclusive: no", /malformed test-lanes line: lint: make lint/],
      ["Lint:\nCommand: x\nCost: cheap\nSurfaces: src/\nExclusive: no", /malformed test-lanes line: Lint:/],
      ["Command: make lint", /malformed test-lanes line: Command: make lint/],
      ["lint:\nRunner: make lint\nCost: cheap\nSurfaces: src/\nExclusive: no", /malformed test-lanes line: Runner: make lint/],
      ["lint:\nCommand: make lint\nCost: quick\nSurfaces: src/\nExclusive: no", /suite "lint" Cost must be cheap, anchor or regression, got: quick/],
      ["lint:\nCommand: make lint\nCost: cheap\nSurfaces: src/\nExclusive: maybe", /suite "lint" Exclusive must be yes or no, got: maybe/],
      ["lint:\nCommand: \nCost: cheap\nSurfaces: src/\nExclusive: no", /suite "lint" Command must not be empty/],
      ["lint:\nCost: cheap\nSurfaces: src/\nExclusive: no", /suite "lint" is missing its Command line/],
      ["lint:\nCommand: make lint\nSurfaces: src/\nExclusive: no", /suite "lint" is missing its Cost line/],
      ["lint:\nCommand: make lint\nCost: cheap\nExclusive: no", /suite "lint" is missing its Surfaces line/],
      ["lint:\nCommand: make lint\nCost: cheap\nSurfaces: src/", /suite "lint" is missing its Exclusive line/],
      ["lint:\nCommand: make lint\nCost: cheap\nSurfaces: /abs, ../x\nExclusive: no", /no absolute paths, no \.\./],
      ["lint:\nCommand: make lint\nCost: cheap\nSurfaces: src/..\nExclusive: no", /no absolute paths, no \.\./],
      ["lint:\nCommand: make lint\nCost: cheap\nSurfaces: \nExclusive: no", /must name at least one path/],
      ["lint:\nCommand: make lint\nCommand: make lint2\nCost: cheap\nSurfaces: src/\nExclusive: no", /suite "lint" repeats its Command line/],
      [`${ROWS}\n\nlint:\nCommand: x\nCost: cheap\nSurfaces: src/\nExclusive: no`, /declares test-lanes suite "lint" twice/],
    ]
    for (const [rows, pattern] of cases) expect(() => parseTestLanes(lanePack(rows)), rows).toThrow(pattern)
  })

  test("testLanesProblem round-trips the parse, and the section addresses beside its quality siblings", () => {
    expect(testLanesProblem(lanePack(ROWS))).toBeUndefined()
    expect(testLanesProblem(lanePack("lint:\nCost: cheap\n"))).toMatch(/intent pack "default" test-lanes suite "lint" is missing its Command line/)
    expect(testLanesProblem(parseIntentFile("default", "# default\n"))).toBeUndefined()
    // Through the full file protocol the subsection sits under `## quality`
    // beside the self-check sections; both address cleanly.
    const full = parseIntentFile(
      "default",
      ["# default", "", "## quality", "", "### self-check-whole", "", "check the whole task.", "", "### test-lanes", "", ...ROWS.split("\n"), ""].join("\n"),
    )
    expect(testLanesProblem(full)).toBeUndefined()
    expect(parseTestLanes(full)).toHaveLength(2)
  })
})

describe("per-project overlay resolution (the table is versioned in the pack)", () => {
  const dir = () => {
    const d = mkdtempSync(join(tmpdir(), "auto-lanes-"))
    mkdirSync(join(d, ".opencode", "auto", "intents"), { recursive: true })
    return d
  }

  test("a project pack declaring its suites resolves as the active pack; sessions and driver read the same parse", () => {
    const d = dir()
    try {
      writeFileSync(join(d, ".opencode", "auto", "intents", `${DEFAULT_INTENT}.md`), `# default\n\n## quality\n\n### test-lanes\n\n${ROWS}\n`)
      const pack = resolveIntent(loadIntents(d))
      expect(parseTestLanes(pack)).toEqual([
        { name: "lint", command: "make lint", cost: "cheap", surfaces: ["src/", "test/"], exclusive: false },
        { name: "gate", command: "./scripts/gate.sh full", cost: "anchor", surfaces: ["src/", "include/"], exclusive: true },
      ])
    } finally {
      rmSync(d, { recursive: true, force: true })
    }
  })

  test("a malformed project table surfaces through testLanesProblem (the preflight check's input)", () => {
    const d = dir()
    try {
      writeFileSync(join(d, ".opencode", "auto", "intents", `${DEFAULT_INTENT}.md`), `# default\n\n## quality\n\n### test-lanes\n\nlint:\nCost: cheap\nSurfaces: src/\nExclusive: no\n`)
      expect(testLanesProblem(resolveIntent(loadIntents(d)))).toMatch(/suite "lint" is missing its Command line/)
    } finally {
      rmSync(d, { recursive: true, force: true })
    }
  })
})

describe("session-side rendering (plans/0096 D4 — no driver machinery)", () => {
  const views = promptViews(plan, task)
  const docs = taskDocPaths(task.id)
  const lanes = laneFacts(ROWS)
  const plain = promptFacts()

  test("the whole-task prompt carries the lane protocol and the table beside the self-check constraint", () => {
    const text = renderWhole(lanes, views.plan, views.task, docs, { budget: true, testByDriver: true })
    expect(text).toContain("Test lanes (this project's suites")
    expect(text).toContain("docs/T-002/testplan.md")
    expect(text).toContain("docs/T-002/testhands/<lane id>.md")
    expect(text).toContain("LANE_RC=$? >> <log>")
    expect(text).toContain("Never end a session with a lane process in flight")
    // The joined table rows carry every field: name, command, cost class,
    // surfaces, exclusivity.
    expect(text).toContain("- lint (cheap): `make lint` — surfaces: src/, test/")
    expect(text).toContain("- gate (anchor, exclusive): `./scripts/gate.sh full` — surfaces: src/, include/")
    expect(text).not.toMatch(/\{\{|\}\}/)
  })

  test("the channel clause renders only when both the lane table and the driver channel are in play", () => {
    const withChannel = renderWhole(lanes, views.plan, views.task, docs, { testByDriver: true })
    expect(withChannel).toContain("your lanes run only what the task's acceptance names beyond that channel")
    expect(withChannel).toContain("never both channels running the anchor")
    const withoutChannel = renderWhole(lanes, views.plan, views.task, docs, {})
    expect(withoutChannel).toContain("Test lanes (this project's suites")
    expect(withoutChannel).not.toContain("both channels running the anchor")
    // A lane table without the driver channel switch renders no test-protocol
    // block either — the channels never blur.
    expect(withoutChannel).not.toContain("Test execution protocol")
  })

  test("the subtask and stream prompts carry the protocol beside their Verification line", () => {
    const subtask = renderSubtask(lanes, views.plan, views.task, docs, "write the execution logic", { index: 2, testByDriver: true })
    expect(subtask.indexOf("Test lanes")).toBeGreaterThan(subtask.indexOf("Verification: run the checks that target this subtask's own changes"))
    expect(subtask).toContain("docs/T-002/testplan.md")
    expect(subtask).toContain("never both channels running the anchor")
    const stream = renderFanout(lanes, views.plan, views.task, docs, "write the execution logic: src/exec.ts Depends: S01 Artifacts: src/exec.ts", 2, { siblings: ["S01 write the schema part (done)"] })
    expect(stream.indexOf("Test lanes")).toBeGreaterThan(stream.indexOf("Verification: run the checks that target this stream's own changes"))
    expect(stream).toContain("docs/T-002/testhands/")
    // The stream render carries no driver channel (fanout never renders the
    // test protocol), so no channel clause.
    expect(stream).not.toContain("both channels running the anchor")
  })

  test("the wrap-up charter accepts inspected receipts only under a lane table (0083's principle: judged, never re-run)", () => {
    // The charter's verify item rides the pack's result-line subsection
    // (0083 D6), so the clause's pack carries both sections.
    const wrapLanes: PromptFacts = {
      ...plain,
      pack: parseIntentFile("default", `# default\n\n## quality\n\n### test-lanes\n\n${ROWS}\n\n## acceptance\n\n### result-line\n\nWrite the line when this task asked you to check work.\n`),
    }
    const withLanes = renderWrapup(wrapLanes, views.plan, views.task, docs, {})
    expect(withLanes).toContain("a green lane receipt under docs/T-002/testhands/ counts as evidence of such a run — inspect the receipt, never re-run its lane")
    for (const text of [renderWrapup(plain, views.plan, views.task, docs, {}), renderWrapup(plain, views.plan, views.task, docs, { solo: true })]) {
      expect(text).not.toContain("testhands")
      expect(text).not.toContain("receipt")
    }
  })

  test("the floor: without the pack section every execution render stays free of the lane anchors", () => {
    for (const text of [
      renderWhole(plain, views.plan, views.task, docs, { budget: true, adaptive: true, testByDriver: true }),
      renderSubtask(plain, views.plan, views.task, docs, "write the execution logic", { index: 2, testByDriver: true }),
      renderFanout(plain, views.plan, views.task, docs, "write the execution logic", 2, { siblings: ["S01 write the schema part (done)"] }),
    ]) {
      expect(text).not.toContain("Test lanes")
      expect(text).not.toContain("testplan.md")
      expect(text).not.toContain("testhands")
    }
  })
})

// —— Stage 3, the driver's half (plans/0096 D5) ——

// A receipt as the driver writes it (script.ts writeLaneReceipt): the three
// machine fields plus the times, the log path, the terminator — and, since
// plans/0244 D3, the two validity fields (`Tree:` after `Heads:`, `Decides:`
// after `Verdict:`), rendered only when the caller passes them so the
// default fixture stays the pre-0244 shape below.
const receipt = (over: Record<string, string> = {}) =>
  [
    "# Lane lint",
    "",
    `Lane: ${over.lane ?? "lint"}`,
    `Heads: ${over.heads ?? ".=abc1234"}`,
    ...(over.tree ? [`Tree: ${over.tree}`] : []),
    "Start: 2026-10-15T10:00:00.000Z",
    `End: ${over.end ?? "2026-10-15T10:03:12.123Z"}`,
    `Verdict: ${over.verdict ?? "green"}`,
    ...(over.decides ? [`Decides: ${over.decides}`] : []),
    ...(over.carried ? [`Carried: ${over.carried}`] : []),
    ...(over.carried ? [] : [`Log: ${over.log ?? "/tmp/auto/T-001-lint-1.log"}`]),
    "",
    ...(over.verdict === "red" ? ["```", "the failure region's ends", "```", ""] : []),
    EOF_MARK,
    "",
  ].join("\n")

describe("the receipt parse (parseLaneReceipt — the driver reads its own receipts and the sessions' alike)", () => {
  test("parses the three machine fields; heads split per repository", () => {
    expect(parseLaneReceipt(receipt())).toEqual({
      lane: "lint",
      heads: [{ root: ".", sha: "abc1234" }],
      verdict: "green",
      end: "2026-10-15T10:03:12.123Z",
    })
    const nested = parseLaneReceipt(receipt({ heads: ".=abc1234; sub/deep=def9" }))
    expect(nested?.heads).toEqual([
      { root: ".", sha: "abc1234" },
      { root: "sub/deep", sha: "def9" },
    ])
  })

  test("a red receipt parses red; an empty Heads value parses headless (carry refuses it later)", () => {
    expect(parseLaneReceipt(receipt({ verdict: "red" }))?.verdict).toBe("red")
    expect(parseLaneReceipt(receipt({ heads: "" }))?.heads).toEqual([])
  })

  test("unparsable receipts are absent: a lane without a readable green receipt re-runs", () => {
    expect(parseLaneReceipt("prose the session wrote with no fields\n")).toBeUndefined()
    expect(parseLaneReceipt(receipt({ verdict: "yellow" }))).toBeUndefined()
    expect(parseLaneReceipt(receipt({ heads: "no-sha-here" }))).toBeUndefined()
    expect(parseLaneReceipt("Lane: lint\nHeads: .=abc1234\nVerdict: green")).toEqual({
      lane: "lint",
      heads: [{ root: ".", sha: "abc1234" }],
      verdict: "green",
    })
  })

  // plans/0244 D3 (enacting S2): the two validity fields. Tree splits per
  // root exactly like Heads (the same root spelling), Decides is the
  // Surfaces grammar (comma-separated paths).
  test("the validity fields parse: Tree per-root ranges, Decides the decided paths (plans/0244 D3)", () => {
    expect(parseLaneReceipt(receipt({ tree: ".=abc1234..def5678; sub/deep=0001111..beef000", decides: "src/, include/" }))).toEqual({
      lane: "lint",
      heads: [{ root: ".", sha: "abc1234" }],
      tree: [
        { root: ".", base: "abc1234", head: "def5678" },
        { root: "sub/deep", base: "0001111", head: "beef000" },
      ],
      verdict: "green",
      end: "2026-10-15T10:03:12.123Z",
      decides: ["src/", "include/"],
    })
  })

  // The compatibility arm D3's additive grammar stands on (P10's floor at
  // the receipt reader): every receipt written before the fields parses
  // unchanged, claiming neither a range nor decided paths.
  test("a pre-0244 receipt (Lane/Heads/Verdict/End alone) parses unchanged: no tree, no decides (plans/0244 D3)", () => {
    const parsed = parseLaneReceipt("Lane: lint\nHeads: .=abc1234\nVerdict: green\nEnd: 2026-10-15T10:03:12.123Z")
    expect(parsed).toEqual({
      lane: "lint",
      heads: [{ root: ".", sha: "abc1234" }],
      verdict: "green",
      end: "2026-10-15T10:03:12.123Z",
    })
    expect(parsed?.tree).toBeUndefined()
    expect(parsed?.decides).toBeUndefined()
  })

  // A malformed Tree token makes the whole field absent — the receipt claims
  // no range (the no-reuse direction, P12): a later reader re-verifies
  // rather than trusting an unreadable claim. An empty Decides value claims
  // no paths the same way.
  test("a malformed Tree token or an empty Decides claims nothing: the field reads absent (plans/0244 D3, P12)", () => {
    const fields = (extra: string) => `Lane: lint\nHeads: .=abc1234\n${extra}Verdict: green`
    for (const bad of ["Tree: .=not-a-range\n", "Tree: .\n"]) {
      const parsed = parseLaneReceipt(fields(bad))
      expect(parsed).toEqual({ lane: "lint", heads: [{ root: ".", sha: "abc1234" }], verdict: "green" })
      expect(parsed?.tree).toBeUndefined()
    }
    const noPaths = parseLaneReceipt(fields("Decides: \n"))
    expect(noPaths).toEqual({ lane: "lint", heads: [{ root: ".", sha: "abc1234" }], verdict: "green" })
    expect(noPaths?.decides).toBeUndefined()
  })
})

describe("carry-forward's intersection (laneTouches — the Touches discipline)", () => {
  test("a directory surface contains every path inside it; file surfaces match themselves only", () => {
    expect(laneTouches(["src/"], ["src/a.ts", "README.md"])).toBe(true)
    expect(laneTouches(["src/"], ["test/a.ts"])).toBe(false)
    expect(laneTouches(["src/dma/"], ["src/dma/x/y.c"])).toBe(true)
    expect(laneTouches(["src/dma/"], ["src/other/x.c"])).toBe(false)
    expect(laneTouches(["src/a.ts"], ["src/a.ts"])).toBe(true)
    expect(laneTouches(["src/a.ts"], ["src/b.ts"])).toBe(false)
    expect(laneTouches(["src/"], [])).toBe(false)
  })
})


describe("exclusivity serialization (laneBatches — the set's schedule)", () => {
  const lane = (name: string, exclusive: boolean): TestLane => ({ name, command: name, cost: "cheap", surfaces: ["src/"], exclusive })

  test("the non-exclusive lanes share one concurrent batch, each exclusive lane then runs alone in table order", () => {
    expect(laneBatches([lane("x", true), lane("y", false), lane("z", false)])).toEqual([
      [lane("y", false), lane("z", false)],
      [lane("x", true)],
    ])
    expect(laneBatches([lane("a", true), lane("b", true)])).toEqual([[lane("a", true)], [lane("b", true)]])
    expect(laneBatches([lane("y", false)])).toEqual([[lane("y", false)]])
    expect(laneBatches([])).toEqual([])
  })
})

describe("rangeChangedFiles (the recorded-HEADs diff carry reads)", () => {
  test("empty heads are unreadable (a headless receipt never carries); an unknown sha is unreadable too", async () => {
    const dir = await freshRepo()
    try {
      writeFileSync(join(dir, "a.ts"), "a\n")
      await git(dir, "add", "-A")
      await git(dir, "commit", "-qm", "init")
      expect(await rangeChangedFiles(dir, [])).toBeUndefined()
      expect(await rangeChangedFiles(dir, [{ root: ".", sha: "deadbee" }])).toBeUndefined()
      const head = (await git(dir, "rev-parse", "--short", "HEAD")).trim()
      expect(await rangeChangedFiles(dir, [{ root: ".", sha: head }])).toEqual([])
      writeFileSync(join(dir, "b.ts"), "b\n")
      await git(dir, "add", "-A")
      await git(dir, "commit", "-qm", "b")
      expect(await rangeChangedFiles(dir, [{ root: ".", sha: head }])).toEqual(["b.ts"])
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})