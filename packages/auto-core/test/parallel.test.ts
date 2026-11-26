// MP.1 parallel declaration surface (plans/0046 D8–D12): the planning
// guidance block follows the config level (its width-side reservation
// lifted by plans/0068 S3 and the activation decoupled by plans/0125 —
// width alone runs the scheduler; the preflight note and the truth tables
// carry that behavior in their own homes).
import { afterEach, describe, expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { phaseTypeOfLetter } from "../src/phases/registry"
import { promptFacts } from "../src/prompt-facts"
import { renderFormulationTodo } from "../src/prompt-plan"

const dirs: string[] = []
function tempDir() {
  const dir = mkdtempSync(join(tmpdir(), "auto-parallel-"))
  dirs.push(dir)
  return dir
}

// The render facts build per render call (E2), so the overlay a test plants
// is read through the facts' dir at the next render — no global to reset.
let factsDir: string | undefined
afterEach(() => {
  factsDir = undefined
  for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true })
})

const phasePlan = (parallel?: "low" | "medium" | "high") =>
  renderFormulationTodo(promptFacts({ dir: factsDir }), { phase: phaseTypeOfLetter("m"), phaseId: "R-01.P01", taskIndex: "docs/R-01/P01-implement/tasks.md", parallel, numberStart: 2, charter: "" }).scope
const implementPlan = (parallel?: "low" | "medium" | "high") =>
  renderFormulationTodo(promptFacts({ dir: factsDir }), { phaseId: "R-01.P01", taskIndex: "docs/R-01/P01-implement/tasks.md", parallel, numberStart: 2, input: "prompt.", charter: "" }).scope

describe("planning guidance block (D10/D11)", () => {
  test("each level injects its own subsection into both formulation variants; none injects nothing", () => {
    expect(phasePlan()).not.toContain("## Parallelism")
    expect(implementPlan()).not.toContain("## Parallelism")
    expect(phasePlan("low")).toContain("## Parallelism (low)")
    expect(phasePlan("low")).toContain("do not restructure the plan")
    expect(phasePlan("medium")).toContain("split work along file and module boundaries")
    expect(implementPlan("high")).toContain("## Parallelism (high)")
    expect(implementPlan("high")).toContain("split aggressively")
    // The code-only texts since plans/0126 D2: the doc paragraphs moved to
    // ## doc-parallelism, and no level text carries them.
    for (const level of ["low", "medium", "high"] as const) {
      expect(phasePlan(level)).not.toContain("In doc-writing phases")
    }
  })

  test("a project pack without the level's subsection renders the plain prompt", () => {
    const dir = tempDir()
    const overlay = join(dir, ".opencode", "auto", "intents")
    mkdirSync(overlay, { recursive: true })
    writeFileSync(join(overlay, "default.md"), "# default\n\n## parallelism\n\n### low\n\nProject low guidance.\n")
    factsDir = dir
    expect(phasePlan("low")).toContain("Project low guidance.")
    expect(phasePlan("high")).toBe(phasePlan())
  })
})

// The doc-concurrency block (plans/0126 D1): the pack's `## doc-parallelism`
// teaching, keyed on the phase's kind alone — doc phases — the level block
// being the code-phase counterpart. The width that once keyed it went with
// the push run: the executor admits doc lanes by declaration and names none
// (plans/0319 Stage A2).
const docPlan = (parallel?: "low" | "medium" | "high") =>
  renderFormulationTodo(promptFacts({ dir: factsDir }), { phase: phaseTypeOfLetter("a"), phaseId: "R-01.P01", taskIndex: "docs/R-01/P01-analysis/tasks.md", parallel, numberStart: 2, charter: "" }).scope

describe("doc-concurrency block (plans/0126 D1/D2)", () => {
  test("a doc phase renders the teaching; code phases and m mode render nothing (the floor)", () => {
    expect(docPlan()).toContain("## Doc concurrency")
    expect(docPlan()).toContain("In doc-writing phases the declarations are what same-tree concurrency admits on")
    expect(docPlan()).toContain("give every doc task `Touches: docs/T-NNN/`")
    expect(docPlan()).toContain("chains after its predecessor and spends the width")
    // No session count: the executor's width is its claimed grants.
    expect(docPlan()).not.toMatch(/width \d/)
    expect(phasePlan()).not.toContain("## Doc concurrency")
    expect(implementPlan()).not.toContain("## Doc concurrency")
  })

  test("the two blocks split by phase kind: a doc phase under a level gets the doc block alone; code phases and m mode get the level block alone", () => {
    const leveledDoc = docPlan("high")
    expect(leveledDoc).not.toContain("## Parallelism (high)")
    expect(leveledDoc).toContain("## Doc concurrency")
    expect(phasePlan("high")).toContain("## Parallelism (high)")
    expect(phasePlan("high")).not.toContain("## Doc concurrency")
    const mMode = renderFormulationTodo(promptFacts({ dir: factsDir }), { phaseId: "R-01.P01", taskIndex: "docs/R-01/P01-implement/tasks.md", numberStart: 2, input: "prompt.", charter: "" }).scope
    expect(mMode).not.toContain("## Doc concurrency")
  })

  test("a project pack without the section renders no doc-concurrency block for a doc phase (the pack-less floor)", () => {
    const dir = tempDir()
    const overlay = join(dir, ".opencode", "auto", "intents")
    mkdirSync(overlay, { recursive: true })
    writeFileSync(join(overlay, "default.md"), "# default\n\n## quality\n\nQ.\n")
    factsDir = dir
    for (const plan of [docPlan(), docPlan("high")]) {
      expect(plan).not.toContain("## Doc concurrency")
      expect(plan).not.toContain("run side by side in this tree")
    }
  })
})
