// Custom phase types (M3.6, plans/0047 §5): the per-type definition file
// .opencode/auto/phases/<type>.md (parsePhaseTypeFile / loadPhaseTypes) and the
// two forms of the phases value (resolvePhases / phasesProblem).
import { describe, expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { loadPhaseTypes, parsePhaseTypeFile, PHASE_TYPE_DIR, resolvedPhaseTypeText, typeNameProblem } from "../src/phases/custom"
import { BUILTIN_PHASE_TYPES, builtinTypeText, phasesProblem, resolvePhases } from "../src/phases/registry"
import { phaseTypeRoleProblems } from "../src/switches"

const FULL = [
  "# Security review",
  "",
  "Tasks: yes",
  "Gate: verdict",
  "Reasoning: simple",
  "Phase-artifacts: threat-model.md, `notes/scope.md`",
  "Task-artifacts: review.md",
  "",
  "## plan duties",
  "",
  "Plan one review task per trust boundary.",
  "",
  "## decompose duties",
  "",
  "Split by attack surface.",
  "",
  "<!-- auto: eof -->",
  "",
].join("\n")

const MINIMAL = "# Review\n\n## plan duties\n\nPlan the review.\n"

describe("parsePhaseTypeFile", () => {
  test("full file → a project entry with fields, both duty sections and generic decompose", () => {
    expect(parsePhaseTypeFile("security-review", FULL)).toEqual({
      type: "security-review",
      name: "Security review",
      dutiesRef: "security-review",
      planDuties: "Plan one review task per trust boundary.",
      decomposeDuties: "Split by attack surface.",
      decomposeTemplate: "decompose-m",
      phaseArtifacts: [
        { path: "threat-model.md", label: "threat-model.md", role: "artifact" },
        { path: "notes/scope.md", label: "notes/scope.md", role: "artifact" },
      ],
      taskArtifacts: [{ path: "review.md", label: "review.md", role: "artifact" }],
      hasTasks: true,
      gates: ["verdict"],
      reasoning: "simple",
      origin: "project",
    })
  })

  test("Gate takes a comma list (plans/0049 G7)", () => {
    const entry = parsePhaseTypeFile("review", "# Review\n\nGate: verdict, acceptance\n\n## plan duties\n\nx\n")
    expect(entry.gates).toEqual(["verdict", "acceptance"])
    expect(parsePhaseTypeFile("review", "# Review\n\nGate: none\n\n## plan duties\n\nx\n").gates).toEqual([])
  })

  test("Reasoning takes deep or simple, case-insensitively (plans/0055 §5)", () => {
    expect(parsePhaseTypeFile("review", "# Review\n\nReasoning: deep\n\n## plan duties\n\nx\n").reasoning).toBe("deep")
    expect(parsePhaseTypeFile("review", "# Review\n\nReasoning: simple\n\n## plan duties\n\nx\n").reasoning).toBe("simple")
    expect(parsePhaseTypeFile("review", "# Review\n\nreasoning: Simple\n\n## plan duties\n\nx\n").reasoning).toBe("simple")
  })

  test("Code-work takes yes or no, case-insensitively; absent = not declared (plans/0083 D9)", () => {
    expect(parsePhaseTypeFile("review", "# Review\n\nCode-work: yes\n\n## plan duties\n\nx\n").codeWork).toBe(true)
    expect(parsePhaseTypeFile("review", "# Review\n\nCode-work: no\n\n## plan duties\n\nx\n").codeWork).toBe(false)
    expect(parsePhaseTypeFile("review", "# Review\n\ncode-work: YES\n\n## plan duties\n\nx\n").codeWork).toBe(true)
    expect(parsePhaseTypeFile("review", MINIMAL).codeWork).toBeUndefined()
  })

  test("minimal file → defaults: tasks, no gate, deep reasoning, no artifacts, no decompose duties", () => {
    const entry = parsePhaseTypeFile("review", MINIMAL)
    expect(entry).toMatchObject({ hasTasks: true, gates: [], reasoning: "deep", phaseArtifacts: [], taskArtifacts: [] })
    expect(entry.decomposeDuties).toBeUndefined()
    expect(entry.letter).toBeUndefined()
  })

  test("invalid files throw naming the file and the offending part", () => {
    const cases: Array<[string, RegExp]> = [
      ["no title\n\n## plan duties\n\nx\n", /must start with a title line/],
      ["# R\n\nTasks: no\n\n## plan duties\n\nx\n", /Tasks: no is not supported/],
      ["# R\n\nTasks: maybe\n\n## plan duties\n\nx\n", /Tasks must be yes/],
      ["# R\n\nGate: strict\n\n## plan duties\n\nx\n", /Gate must be none or a comma list/],
      ["# R\n\nGate: verdict, verdict\n\n## plan duties\n\nx\n", /Gate must be none or a comma list/],
      ["# R\n\nReasoning: medium\n\n## plan duties\n\nx\n", /Reasoning must be deep or simple; got "medium"/],
      ["# R\n\nCode-work: sometimes\n\n## plan duties\n\nx\n", /Code-work must be yes or no; got "sometimes"/],
      ["# R\n\nCode-work:\n\n## plan duties\n\nx\n", /Code-work must be yes or no; got ""/],
      ["# R\n\nTask-artifacts: gaps.md\n\n## plan duties\n\nx\n", /driver-owned file name/],
      ["# R\n\nReasoning:\n\n## plan duties\n\nx\n", /Reasoning must be deep or simple; got ""/],
      ["# R\n\nOwner: me\n\n## plan duties\n\nx\n", /unknown field\(s\) owner \(available: Tasks, Gate, Reasoning, Code-work, Wall, Phase-artifacts, Task-artifacts\)/],
      ["# R\n\nPhase-artifacts: ../out.md\n\n## plan duties\n\nx\n", /must be relative to the unit directory/],
      ["# R\n\nPhase-artifacts: /abs.md\n\n## plan duties\n\nx\n", /must be relative/],
      ["# R\n\nPhase-artifacts: handover.md\n\n## plan duties\n\nx\n", /driver-owned file name/],
      ["# R\n\nTask-artifacts: report.md\n\n## plan duties\n\nx\n", /driver-owned file name/],
      ["# R\n\n## plan duties\n\n<!-- auto: eof -->\n", /non-empty "## plan duties"/],
      ["# R\n\n## plan duties\n\nx\n\n## notes\n\ny\n", /unknown section "## notes"/],
      ["# R\n\n## plan duties\n\nx\n\n## plan duties\n\ny\n", /repeats section/],
    ]
    for (const [text, pattern] of cases) {
      expect(() => parsePhaseTypeFile("review", text)).toThrow(pattern)
      expect(() => parsePhaseTypeFile("review", text)).toThrow(join(PHASE_TYPE_DIR, "review.md"))
    }
  })

  // The field block's near-miss scan (ruling 0228 D2, enacting 0165-077 /
  // S04-08): the file is hand-edited by design (0132 D1's person-owned fill),
  // and a near-miss that ends the block silently dropped `Wall:` (the
  // cleanroom boundary) or `Gate:` (the person's gate) — the load now throws
  // with the line, instead of strictness covering only a misspelt key inside
  // the contiguous block.
  test("a near-miss that would silently drop a field throws naming the file and the line (0228 D2)", () => {
    const cases: Array<[string, RegExp]> = [
      // a blank line between fields: Wall never parsed
      ["# R\n\nGate: none\n\nWall: seal linux\n\n## plan duties\n\nx\n", /line 5 names the field `Wall:` outside the field block/],
      // a comment after the title: the block never started, Gate and Wall dropped
      ["# R\n\n<!-- doors are the person's fill -->\nWall: seal linux\n\n## plan duties\n\nx\n", /line 4 names the field `Wall:` outside the field block/],
      // near-miss colon forms: space before the colon, bold key
      ["# R\n\nWall : seal linux\n\n## plan duties\n\nx\n", /line 3 names the field `Wall:` outside the field block/],
      ["# R\n\n**Wall:** seal linux\n\n## plan duties\n\nx\n", /line 3 names the field `Wall:` outside the field block/],
      // a repeated key: last-wins is no longer silent
      ["# R\n\nGate: none\nGate: human\n\n## plan duties\n\nx\n", /line 3's `gate:` is repeated at line 4/],
    ]
    for (const [text, pattern] of cases) {
      expect(() => parsePhaseTypeFile("review", text)).toThrow(pattern)
      expect(() => parsePhaseTypeFile("review", text)).toThrow(join(PHASE_TYPE_DIR, "review.md"))
    }
  })

  // The colon tolerance's floor (0228 D2): the fullwidth form inside the block
  // parses like every other driver protocol line — same entry, no throw.
  test("`Wall：` in block position parses — the `：` tolerance, not a near-miss", () => {
    const entry = parsePhaseTypeFile("review", "# R\n\nWall： seal linux\n\n## plan duties\n\nx\n")
    expect(entry.wall).toEqual({ doors: ["linux"] })
  })
})

describe("typeNameProblem", () => {
  test("accepts directory-grammar names that are not builtin or preset-shaped", () => {
    for (const name of ["review", "security-review", "x", "p2-check"]) expect(typeNameProblem(name)).toBeUndefined()
  })

  test("rejects bad shape, builtin ids and preset-shaped names", () => {
    expect(typeNameProblem("Review")).toContain("lowercase")
    expect(typeNameProblem("2nd")).toContain("lowercase")
    expect(typeNameProblem("implement")).toContain("builtin")
    expect(typeNameProblem("mad")).toContain("letter preset")
    // plans/0100 D13: a custom type whose id equals a preset letter (phases/t.md)
    // is ambiguous against --phases letter expansion and the charter fallback
    // resolution — rejected as strictly as any preset-shaped name.
    expect(typeNameProblem("t")).toContain("letter preset")
    expect(typeNameProblem("ad")).toContain("letter preset")
  })

  test("retired role words are rejected for project types (phaseTypeRoleProblems); the route vocabulary's live words are free again (plans/0317)", () => {
    expect(phaseTypeRoleProblems(["review", "wrapup", "final-plan"])).toHaveLength(1)
    expect(phaseTypeRoleProblems(["review", "wrapup"])).toEqual([])
  })

  test("retired role words are tombstones a project type cannot take either (plans/0231, 0165-134)", () => {
    // The custom-type door is the id-reuse door: a phase type named after a
    // retired word would resurrect it into the routing grammar (P13 — a
    // tombstoned id never returns). Pre-0231 the five words M3.6's table missed
    // (understand, verify-generate, verify-exec, review-planfix, number-recovery)
    // were accepted here.
    expect(phaseTypeRoleProblems(["understand", "number-recovery"])).toEqual([
      'phase type "understand" is a retired model-routing role word (plans/0030 D12 — the understand session merged into decompose); rename .opencode/auto/phases/understand.md',
      'phase type "number-recovery" is a retired model-routing role word (plans/0150 D2 — the numbering recovery session was removed; task numbers are derived from the surviving artifacts); rename .opencode/auto/phases/number-recovery.md',
    ])
    for (const role of ["verify-generate", "verify-exec", "review-planfix", "verify-judge", "review-fixrun", "final-plan"]) {
      expect(phaseTypeRoleProblems([role])).toHaveLength(1)
      expect(phaseTypeRoleProblems([role])[0]).toMatch(/is a retired model-routing role word \(plans\/0044 D1/)
    }
  })
})

describe("loadPhaseTypes", () => {
  test("no dir / no directory → builtins only; project files append in name order", () => {
    expect(loadPhaseTypes()).toEqual([...BUILTIN_PHASE_TYPES])
    const dir = mkdtempSync(join(tmpdir(), "auto-phase-types-"))
    try {
      expect(loadPhaseTypes(dir)).toEqual([...BUILTIN_PHASE_TYPES])
      mkdirSync(join(dir, PHASE_TYPE_DIR), { recursive: true })
      writeFileSync(join(dir, PHASE_TYPE_DIR, "security-review.md"), FULL)
      writeFileSync(join(dir, PHASE_TYPE_DIR, "review.md"), MINIMAL)
      writeFileSync(join(dir, PHASE_TYPE_DIR, "README.txt"), "not a type")
      const types = loadPhaseTypes(dir)
      expect(types.map((entry) => entry.type)).toEqual([...BUILTIN_PHASE_TYPES.map((entry) => entry.type), "review", "security-review"])
      writeFileSync(join(dir, PHASE_TYPE_DIR, "design.md"), MINIMAL)
      expect(() => loadPhaseTypes(dir)).toThrow(/builtin phase type/)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe("resolvePhases / phasesProblem", () => {
  const types = [...BUILTIN_PHASE_TYPES, parsePhaseTypeFile("review", MINIMAL)]
  const ids = (raw: string) => resolvePhases(raw, types)?.map((entry) => entry.type)

  test("preset form keeps the whitelist rule; list form is ordered, repeatable, must contain implement", () => {
    expect(ids("amt")).toEqual(["analysis", "implement", "test"])
    expect(ids("tma")).toBeUndefined()
    expect(ids("review,implement,review")).toEqual(["review", "implement", "review"])
    expect(ids("implement")).toEqual(["implement"])
    expect(ids("review")).toBeUndefined()
    expect(resolvePhases("review,implement")).toBeNull() // builtins only by default
  })

  test("phasesProblem names the failing rule", () => {
    expect(phasesProblem("tma", types)).toContain("subsequence of admtvk")
    expect(phasesProblem("review,nope,implement", types)).toContain("unknown phase type(s) nope (known: analysis")
    expect(phasesProblem("review,,implement", types)).toContain("without empty items")
    expect(phasesProblem("review,test", types)).toContain("must contain implement")
  })
})

// The resolved raw text of one registered phase type (plans/0351, the
// formulation todo's phase stamp): a project type's file, or a built-in's
// canonical entry text.
describe("resolvedPhaseTypeText / builtinTypeText", () => {
  test("a project type resolves to its file's bytes — undefined without a directory or once the file is gone", () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-phase-type-"))
    try {
      mkdirSync(join(dir, PHASE_TYPE_DIR), { recursive: true })
      writeFileSync(join(dir, PHASE_TYPE_DIR, "review.md"), MINIMAL)
      const [entry] = loadPhaseTypes(dir).filter((type) => type.type === "review")
      expect(resolvedPhaseTypeText(dir, entry!)).toBe(MINIMAL)
      expect(resolvedPhaseTypeText(undefined, entry!)).toBeUndefined()
      rmSync(join(dir, PHASE_TYPE_DIR, "review.md"))
      // The document the composition rendered cannot be read back: no text, no stamp.
      expect(resolvedPhaseTypeText(dir, entry!)).toBeUndefined()
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("a built-in resolves to its entry's canonical text — deterministic, independent of the literal's key order, moved by any field", () => {
    const implement = BUILTIN_PHASE_TYPES.find((entry) => entry.type === "implement")!
    const text = builtinTypeText(implement)
    expect(text).toBe(builtinTypeText(implement))
    expect(resolvedPhaseTypeText(undefined, implement)).toBe(text)
    // Keys sorted at every depth, in code-unit order: a literal declaring the
    // same entry in another order is the same text.
    const reordered = { origin: "builtin" as const, codeWork: true, reasoning: "simple" as const, gates: [], hasTasks: true, taskArtifacts: [], phaseArtifacts: [], decomposeTemplate: "decompose-m", dutiesRef: "m", name: "Implementation", letter: "m" as const, type: "implement" }
    expect(builtinTypeText(reordered)).toBe(text)
    expect(JSON.parse(text)).toEqual(implement)
    expect(text.startsWith('{"codeWork":true,"decomposeTemplate":"decompose-m","dutiesRef":"m"')).toBe(true)
    // Any field of the entry moves its text (structure and duty slots both).
    expect(builtinTypeText({ ...implement, gates: ["verdict"] })).not.toBe(text)
    expect(builtinTypeText(BUILTIN_PHASE_TYPES.find((entry) => entry.type === "test")!)).not.toBe(text)
  })
})
