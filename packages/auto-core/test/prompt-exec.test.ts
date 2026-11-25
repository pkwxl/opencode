// Unit tests for the src/prompt.ts execution-family renders: merged understand+decompose / wrap-up / repair / whole task / dryrun (the subtask, stream, stuck-hint, handoff-steer and usage-note renders retired with the push session layer, plans/0317).
// Split out of test/prompt.test.ts (plans/0024-module-split-plan.md S19, pure move).

import { describe, expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { parsePhaseTypeFile } from "../src/phases/custom"
import { phaseTypeOfLetter, type PhaseLetter } from "../src/phases/registry"

const key = (letter: PhaseLetter) => ({ id: "R-01.P01", entry: phaseTypeOfLetter(letter) })
import { renderAgentsBlock } from "../src/agents-block"
import { PromptGuaranteeError } from "../src/intent/guarantees"
import { usePromptLibrary } from "../src/template"
import {
  decomposeTemplateName,
  renderDecompose,
  renderDryrun,
  renderWhole,
  renderWrapup,
} from "../src/prompt"
import { promptFacts } from "../src/prompt-facts"
import { taskDocPaths, testHandoffFile } from "../src/docpaths"
import { prerequisites, promptViews, type Plan, type Task } from "../src/tasks"
import { groundPlan, groundTask, listPlan, listTask, plan, resolveItem, task } from "./fixtures/prompt"
import { planOf } from "./fixtures/units"

// E2 render inputs: the render* functions take the facts, the plan/task views
// and the task's document paths as data. The facts build per call, so an
// intent-overlay test only points factsDir at its directory (the old
// useIntentPacks global of the pre-E2 era); the task-family shims build the views around the
// fixtures the assertions pass.
let factsDir: string | undefined
const facts = () => promptFacts({ dir: factsDir })
const docs = taskDocPaths(task.id)
const decOf = (p: Plan, t: Task, opts?: Parameters<typeof renderDecompose>[4]) => {
  const v = promptViews(p, t)
  return renderDecompose(facts(), v.plan, v.task, taskDocPaths(t.id), opts)
}
const wholeOf = (p: Plan, t: Task, opts?: Parameters<typeof renderWhole>[4]) => {
  const v = promptViews(p, t)
  return renderWhole(facts(), v.plan, v.task, taskDocPaths(t.id), opts)
}
const wrapOf = (p: Plan, t: Task, opts?: Parameters<typeof renderWrapup>[4]) => {
  const v = promptViews(p, t)
  return renderWrapup(facts(), v.plan, v.task, taskDocPaths(t.id), opts)
}

describe("renderDecompose", () => {
  test("merged session (M1.0): the four understand sections + the shared context index + the subtasks.md checklist + each subtask's todo.md", () => {
    const text = decOf(plan, task)
    expect(text).toContain("This session completes the task-background understanding and the subtask decomposition; it writes no implementation code")
    expect(text).toContain("docs/T-002/context.md")
    expect(text).toContain("## Relevant files and key symbols")
    expect(text).toContain("## Constraints and premises")
    expect(text).toContain("## Existing decisions and current state")
    expect(text).toContain("## Risks and unknowns")
    expect(text).toContain("docs/T-002/shared.md")
    expect(text).toContain("prefetch by reference")
    expect(text).toContain("docs/T-002/subtasks.md")
    expect(text).toContain("- [ ] <short title>: <subtask description; ends with Artifacts: <path list>>")
    expect(text).toContain("docs/T-002/S<two-digit zero-padded index>/todo.md")
    expect(text).toContain("## Scope")
    expect(text).toContain("## Artifacts")
    expect(text).toContain("modify no implementation code")
    expect(text).toContain("question tool")
    // The decompose session writes each subtask's todo.md only (0072 U-B/T-131
    // slimmed the DRIVER-ownership restatement; the block owns the rule)
    expect(text).toContain("You write each subtask's todo.md only — never done.md")
    expect(text).toContain("blocks the task and stops the run")
    expect(text).toContain("End the session as soon as the files are written")
  })

  test("the digest's suggested line count is fixed at 200 (the wording knob was retired, ruling P-2 of plans/0070)", () => {
    expect(decOf(plan, task)).toContain("aim for 200 lines or fewer")
  })

  test("D18 (plans/0068 S5): a level injects the decompose-side parallelism guidance beside the checklist; none stays byte-identical", () => {
    const plain = decOf(plan, task)
    const wide = decOf(plan, task, { parallel: "high" })
    expect(wide).toContain("Subtask parallelism (high): this project runs independent subtasks side by side")
    // The level's own subsection text (the default pack's `## parallelism` /
    // `### high`), framed onto the checklist items.
    expect(wide).toContain("Optimize for the largest number of tasks that can proceed side by side")
    expect(wide).not.toContain("## Parallelism (high)")
    // The block sits between the checklist's format example and the scope-file
    // step, so the framing reads as part of the checklist discipline.
    expect(wide.indexOf("Subtask parallelism")).toBeGreaterThan(wide.indexOf("- [ ] <short title>"))
    expect(wide.indexOf("Subtask parallelism")).toBeLessThan(wide.indexOf("Write a scope file for each subtask"))
    // Without a level the prompt keeps its exact pre-S5 bytes.
    expect(decOf(plan, task, { parallel: undefined })).toBe(plain)
    expect(plain).not.toContain("parallelism")
  })

  // The block's field homes (ruling 0228 D3, enacting 0165-153/S21-05): the
  // old wording taught `Depends:` "to the checklist items" — a decompose
  // session following it wrote the line-level form the pipeline never reads
  // (silently serial). The reworded block says where each field goes:
  // `Depends:` in the S<nn>/todo.md field block, only `Artifacts:` on the
  // checklist item line.
  test("the parallelism block names each field's home: Depends in the todo.md field block, only Artifacts on the line (0228 D3)", () => {
    const wide = decOf(plan, task, { parallel: "high" })
    expect(wide).toContain("each S<nn>/todo.md's field block (its first lines, before `## Scope`) carries `Depends:` naming only")
    expect(wide).toContain("the checklist item line carries only")
    expect(wide).toContain("`Artifacts:`, listing every file the subtask will change")
    // the retired mis-teaching is gone
    expect(wide).not.toContain("level's discipline below to the checklist items — `Depends:` names only real prerequisites")
  })

  test("includes the already-done tasks, the current task and the state-file read-only rules; no longer restates PLAN.md blockage notes", () => {
    const text = decOf(plan, task)
    expect(text).toContain("[done] T-001: build the schema")
    expect(text).toContain("you do not need to know anything about the other tasks")
    expect(text).toContain("T-002: implement the migration")
    expect(text).toContain("Write the migration script.")
    // The blocked reason/answer is retired: no longer read out of PLAN.md into the prompt
    expect(text).not.toContain("strategy A or B?")
    expect(text).not.toContain("previously blocked")
    // 0072 U-B/T-131: the state-rule restatement retired; the block owns it
    expect(text).not.toContain("maintained by the DRIVER alone")
    // A proxy answer must record the decision process and label it AUTO-DECISION
    expect(text).toContain("must leave a record of how it was made")
    expect(text).toContain("AUTO-DECISION")
  })

  test("closed task (plans/0053 D16): the done list labels it [closed] with its reason, still under already done", () => {
    const closedPlan = {
      ...plan,
      tasks: plan.tasks.map((t) => (t.id === "T-001" ? { ...t, closed: "superseded" } : t)),
      closed: new Map([["T-001", "superseded"]]),
    }
    const text = decOf(closedPlan, closedPlan.tasks[1]!)
    const line = "- [closed] T-001: build the schema (closed without completing: superseded)"
    expect(text).toContain(line)
    expect(text).not.toContain("[done] T-001")
    expect(text.indexOf("These tasks are already done, do not redo them:")).toBeLessThan(text.indexOf(line))
    // The original fixture without closures still renders the [done] line
    expect(decOf(plan, task)).toContain("- [done] T-001: build the schema")
    expect(decOf(plan, task)).not.toContain("[closed]")
  })

  // Closed-prerequisite notes in the task block (plans/0053 D16): one DRIVER line per closed
  // effective prerequisite (explicit or implicit).
  const note = (id: string, reason: string) =>
    `[DRIVER] Prerequisite ${id} was closed without completing (${reason}); do not assume its deliverables exist.`

  test("closed-prerequisite note: a closed implicit prerequisite (no Depends:, the previous task) → note after the body and a blank line", () => {
    const closedPlan = {
      ...plan,
      tasks: plan.tasks.map((t) => (t.id === "T-001" ? { ...t, closed: "superseded" } : t)),
      closed: new Map([["T-001", "superseded"]]),
    }
    const current = closedPlan.tasks[1]!
    expect(prerequisites(closedPlan, current.id)).toEqual(["T-001"])
    const text = decOf(closedPlan, current)
    expect(text).toContain(`# T-002: implement the migration\n\n${current.body}\n\n${note("T-001", "superseded")}`)
    expect(text.split("[DRIVER] Prerequisite").length - 1).toBe(1)
  })

  test("closed-prerequisite note: closed explicit external prerequisites → one line each in Depends: order; a closed non-prerequisite gets none", () => {
    const closedPlan = {
      ...plan,
      tasks: plan.tasks.map((t) => (t.id === "T-003" ? { ...t, depends: ["T-050", "T-060", "T-001"] } : t)),
      closed: new Map([
        ["T-050", "scope dropped"],
        ["T-001", "superseded"],
      ]),
    }
    const current = closedPlan.tasks[2]!
    const text = decOf(closedPlan, current)
    // T-060 is a prerequisite but not closed: no note
    expect(text).toContain(`${current.body}\n\n${note("T-050", "scope dropped")}\n${note("T-001", "superseded")}`)
    expect(text).not.toContain("Prerequisite T-060")
    // T-002's only effective prerequisite is the implicit T-001; T-050 is closed but not its prerequisite
    const other = decOf(closedPlan, closedPlan.tasks[1]!)
    expect(other).toContain(note("T-001", "superseded"))
    expect(other).not.toContain("Prerequisite T-050")
  })

  test("closed-prerequisite note: a closed task that is not a prerequisite → no note; without closures the task block is byte-identical", () => {
    // T-003 has no Depends:; its implicit prerequisite is T-002 (not closed); the closed T-001 is not its prerequisite
    const closedPlan = {
      ...plan,
      tasks: plan.tasks.map((t) => (t.id === "T-001" ? { ...t, closed: "superseded" } : t)),
      closed: new Map([["T-001", "superseded"]]),
    }
    expect(prerequisites(closedPlan, "T-003")).toEqual(["T-002"])
    expect(decOf(closedPlan, closedPlan.tasks[2]!)).not.toContain("[DRIVER] Prerequisite")
    // The first task has no prerequisites
    expect(prerequisites(closedPlan, "T-001")).toEqual([])
    expect(decOf(closedPlan, closedPlan.tasks[0]!)).not.toContain("[DRIVER] Prerequisite")
    // No closures: the task block is the title plus the body, with nothing appended
    const text = decOf(plan, task)
    expect(text).not.toContain("[DRIVER] Prerequisite")
    expect(text).toContain(`# T-002: implement the migration\n\n${task.body}`)
    expect(text).not.toContain(`${task.body}\n\n[DRIVER]`)
  })
})

describe("renderDecompose (per-phase templates decompose-<phase>)", () => {
  const phaseCases: Array<[PhaseLetter, string, string]> = [
    ["a", "Analysis", "Split by problem/open question/subsystem/risk surface"],
    ["d", "Design", "Split by design concern"],
    ["m", "Implementation", "Vertical thin slices first"],
    ["t", "Testing", "Split by test surface / scenario family"],
    ["v", "Acceptance", "Split by acceptance dimension"],
    ["k", "Knowledge distillation", "Split by knowledge artifact"],
  ]

  test("each phase renders: injects the phase name and that phase's splitting-criteria paragraph", () => {
    for (const [phase, name, rule] of phaseCases) {
      const text = decOf(plan, task, { phase: key(phase) })
      expect(text).toContain(`The current phase is ${name}`)
      expect(text).toContain(rule)
      // The shared granularity-criteria paragraph (decompose-rule) and the checklist protocol
      expect(text).toContain("Decomposition granularity criteria")
      expect(text).toContain("measured against the task description")
      expect(text).toContain("- [ ]")
    }
  })

  test("custom type (M3.6): the phase-generic body with the file's decompose duties, or none", () => {
    const withDuties = parsePhaseTypeFile("security-review", "# Security review\n\n## plan duties\n\nx\n\n## decompose duties\n\nSplit by attack surface.\n")
    const text = decOf(plan, task, { phase: { id: "R-01.P02", entry: withDuties } })
    expect(text).toContain("The current phase is Security review")
    expect(text).toContain("Split by attack surface.")
    expect(text).not.toContain("Vertical thin slices first")
    expect(text).toContain("- [ ]")
    const bare = parsePhaseTypeFile("review", "# Review\n\n## plan duties\n\nx\n")
    const plain = decOf(plan, task, { phase: { id: "R-01.P02", entry: bare } })
    expect(plain).toContain("The current phase is Review")
    expect(plain).not.toContain("Vertical thin slices first")
    expect(plain).not.toMatch(/\{\{|\}\}/)
  })

  test("m default: decompose-m is chosen when no phase is passed", () => {
    const text = decOf(plan, task)
    expect(text).toContain("The current phase is Implementation")
    expect(text).toContain("Vertical thin slices first")
  })

  test("fine two states: the fine-grained paragraph appears/disappears with the switch; contextBudget injects the half budget", () => {
    const off = decOf(plan, task, { contextLimit: 100_000 })
    expect(off).toContain("on the order of 50.0k tokens")
    expect(off).not.toContain("Fine-grained mode")
    const on = decOf(plan, task, { fine: true })
    expect(on).toContain("Fine-grained mode")
    expect(on).toContain("prefer finer over coarser")
    expect(on).toContain("on the order of 32.0k tokens")
  })

  test("fallback: with no decompose-<phase> in the library, fall back to the generic decompose (the default looks the name up by m)", () => {
    expect(decomposeTemplateName(phaseTypeOfLetter("m"), ["decompose"])).toBe("decompose")
    expect(decomposeTemplateName(phaseTypeOfLetter("m"), ["decompose"])).toBe("decompose")
    expect(decomposeTemplateName(phaseTypeOfLetter("v"), ["decompose", "decompose-v"])).toBe("decompose-v")
    expect(decomposeTemplateName(phaseTypeOfLetter("m"), ["decompose", "decompose-m"])).toBe("decompose-m")
  })

  test("target-directory override decompose-m.md: missing the checklist-protocol lines fails naming the file; keeping them makes it take effect", () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-prompt-"))
    try {
      const overlay = join(dir, ".opencode", "auto", "prompts")
      mkdirSync(overlay, { recursive: true })
      writeFileSync(join(overlay, "decompose-m.md"), "Custom decompose prompt that lost the checklist protocol")
      expect(() => usePromptLibrary(dir)).toThrow(/decompose-m\.md is missing required protocol content/)
      expect(() => usePromptLibrary(dir)).toThrow(/- \[ \]/)
      // 0220 D1 (0165-044): the old fixture ("artifacts context.md") blessed
      // an overlay with no `Artifacts:` token and no scope-file headings as
      // protocol-complete — the guard's own gap. The protocol-keeping fixture
      // carries the real grammar, and its render (through decOf, the render
      // exit) shows the grammar reaching the session.
      writeFileSync(
        join(overlay, "decompose-m.md"),
        "Custom decompose prompt keeping the protocol: checklist items `- [ ]` each ending with `Artifacts: <path list>`, the context.md digest, each subtask's todo.md carrying ## Scope and ## Artifacts sections",
      )
      usePromptLibrary(dir)
      expect(decOf(plan, task)).toBe(
        "Custom decompose prompt keeping the protocol: checklist items `- [ ]` each ending with `Artifacts: <path list>`, the context.md digest, each subtask's todo.md carrying ## Scope and ## Artifacts sections",
      )
      for (const anchor of ["- [ ]", "Artifacts:", "context.md", "todo.md", "## Scope", "## Artifacts"]) {
        expect(decOf(plan, task)).toContain(anchor)
      }
      // Phase templates not overridden still come from the built-ins
      expect(decOf(plan, task, { phase: key("a") })).toContain("Split by problem/open question/subsystem/risk surface")
    } finally {
      usePromptLibrary(undefined)
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("intent packs externalized (M1.2): a project override of the default pack replaces the decompose intent; the facts load it", () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-intent-"))
    try {
      const overlay = join(dir, ".opencode", "auto", "intents")
      mkdirSync(overlay, { recursive: true })
      writeFileSync(
        join(overlay, "default.md"),
        "# default\n\n## quality\n\n### decompose\n\nCUSTOM-RULE {{contextBudget}}\n\n## phase duties\n\n### m Implementation\n\nCUSTOM-DUTIES {{phaseName}}\n",
      )
      factsDir = dir
      const text = decOf(plan, task)
      expect(text).toContain("CUSTOM-RULE 32.0k")
      expect(text).toContain("CUSTOM-DUTIES Implementation")
      // Whole-pack replacement (no merging): the built-in criteria disappear
      expect(text).not.toContain("Decomposition granularity criteria")
      expect(text).not.toContain("Vertical thin slices first")
    } finally {
      factsDir = undefined
      rmSync(dir, { recursive: true, force: true })
    }
    // After the reset the built-in pack takes effect again
    expect(decOf(plan, task)).toContain("Vertical thin slices first")
  })

  test("zero-intent baseline: an empty default pack override drops the criteria paragraph entirely; the core protocol stays", () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-intent-"))
    try {
      const overlay = join(dir, ".opencode", "auto", "intents")
      mkdirSync(overlay, { recursive: true })
      writeFileSync(join(overlay, "default.md"), "# default\n\n## quality\n\n## phase duties\n")
      factsDir = dir
      const text = decOf(plan, task)
      expect(text).not.toContain("Decomposition granularity criteria")
      expect(text).not.toContain("Splitting and artifact criteria for this phase (Implementation)")
      // The core template still carries the role boundary and the format protocol
      expect(text).toContain("This session completes the task-background understanding and the subtask decomposition; it writes no implementation code")
      expect(text).toContain("- [ ] <short title>: <subtask description; ends with Artifacts: <path list>>")
      expect(text).not.toMatch(/\{\{|\}\}/)
    } finally {
      factsDir = undefined
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe("renderWhole closing self-check sentence intent externalization (M1.3)", () => {
  test("built-in pack: the whole-task template injects its self-check sentence", () => {
    expect(wholeOf(plan, task)).toContain("once the whole task is complete, check for yourself whether it is genuinely complete")
  })

  test("a project override of the default pack replaces the self-check sentence; the facts load it", () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-intent-"))
    try {
      const overlay = join(dir, ".opencode", "auto", "intents")
      mkdirSync(overlay, { recursive: true })
      writeFileSync(
        join(overlay, "default.md"),
        "# default\n\n## quality\n\n### self-check-whole\n\nCUSTOM-WHOLE-CHECK\n",
      )
      factsDir = dir
      const whole = wholeOf(plan, task)
      expect(whole).toContain("CUSTOM-WHOLE-CHECK")
      expect(whole).not.toContain("once the whole task is complete, check for yourself whether it is genuinely complete")
    } finally {
      factsDir = undefined
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("zero-intent baseline: an empty default pack override drops the self-check line entirely; the core protocol stays with no residue", () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-intent-"))
    try {
      const overlay = join(dir, ".opencode", "auto", "intents")
      mkdirSync(overlay, { recursive: true })
      writeFileSync(join(overlay, "default.md"), "# default\n\n## quality\n")
      factsDir = dir
      const whole = wholeOf(plan, task)
      expect(whole).not.toContain("check for yourself")
      expect(whole).toContain("Constraints:")
      expect(whole).not.toMatch(/\{\{|\}\}/)
      expect(whole).not.toMatch(/\n\n\n/)
    } finally {
      factsDir = undefined
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe("renderWrapup", () => {
  test("wrap-up only: docs, report.md; no marking done, no committing", () => {
    const text = wrapOf(plan, task)
    expect(text).toContain("All subtasks of this task were completed one by one in earlier sessions; do not redo them")
    expect(text).toContain("docs/T-002/report.md")
    expect(text).not.toContain("git commit all uncommitted changes")
    // 0072 U-B/T-131: the state-rule restatement retired — the status line
    // (role-specific) stays, the commit/state-file principles (the block's)
    // no longer reach the render.
    expect(text).toContain("The task status is recorded by the DRIVER in one pass after the session ends")
    expect(text).not.toContain("any other commit command")
    expect(text).not.toContain("change the current task's status mark to [done]")
  })

  test("wrap-up: the task status is recorded by the DRIVER; the result-line protocol (Result: PASS|FAIL) lands in report.md; writing discipline comes from the intent pack", () => {
    const text = wrapOf(plan, task)
    expect(text).toContain("The task status is recorded by the DRIVER in one pass after the session ends")
    expect(text).toContain("`Result: PASS` ends the report (docs/T-002/report.md, the last line of body text before the terminator)")
    expect(text).toContain("`Result: FAIL <one-sentence reason>` ends the gap list (docs/T-002/gaps.md, the last line of body text, no terminator)")
    expect(text).toContain("docs/T-002/gaps.md (overwriting whatever is there)")
    expect(text).toContain("two consecutive fix rounds close no gap")
    // (b)-class discipline comes from the built-in intent pack ## acceptance / ### result-line
    expect(text).toContain("Never write PASS for a check you did not run or observe")
    // The charter's own wording is English; the retired Chinese verdict never returns.
    expect(text).toContain("a compact summary of what you verified as OK")
    expect(text).not.toContain("结论: 通过")
  })

  test("zero-intent baseline: without ### result-line the result-line instruction disappears entirely (never halts over a verdict)", () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-intent-"))
    try {
      const overlay = join(dir, ".opencode", "auto", "intents")
      mkdirSync(overlay, { recursive: true })
      writeFileSync(join(overlay, "default.md"), "# default\n\n## acceptance\n")
      factsDir = dir
      const text = wrapOf(plan, task)
      expect(text).not.toContain("Result:")
      expect(text).toContain("The task status is recorded by the DRIVER in one pass after the session ends")
      expect(text).not.toMatch(/\{\{|\}\}/)
    } finally {
      factsDir = undefined
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("solo mode (off/ondemand) does not mention subtasks", () => {
    expect(wrapOf(plan, task, { solo: true })).toContain("The implementation of this task was completed in earlier sessions")
    expect(wrapOf(plan, task, { solo: true })).not.toContain("All subtasks")
    expect(wrapOf(plan, task)).toContain("All subtasks of this task were completed one by one")
  })

  test("D11 (plans/0099): a doc lane's wrap-up prompt carries the concurrency clause; a serial wrap-up renders byte-identically without the fact", () => {
    const plain = wrapOf(plan, task, { solo: true })
    const lane = wrapOf(plan, task, { solo: true, docLane: true })
    // The verification session learns the same write fence — it updates this
    // task's documents only (the report and gap list live in the unit's own
    // docs/T-NNN/); sibling documents stay readable for cross-checks.
    expect(lane).toContain("Sibling doc units run beside you in this tree: write only inside this task's declared `Touches` (your own docs/T-002/ included — the report and any gap list live there); the phase index and every other task's documents are read-only to you; reads of sibling documents are fine.")
    expect(lane.indexOf("Sibling doc units")).toBeGreaterThan(lane.indexOf("This session only performs the wrap-up:"))
    expect(lane.indexOf("Sibling doc units")).toBeLessThan(lane.indexOf("1. Update the documents"))
    expect(lane).not.toMatch(/\{\{|\}\}/)
    expect(plain).not.toContain("Sibling doc units")
    expect(wrapOf(plan, task, { solo: true, docLane: false })).toBe(plain)
  })

  test("indexed report (auto mode): one line per subtask referencing artifact paths, no copying artifact content", () => {
    const text = wrapOf(plan, task)
    expect(text).toContain("an indexed report")
    expect(text).toContain("one line per subtask")
    expect(text).toContain("docs/T-002/S<NN>/index.md or code location")
    expect(text).toContain("do not copy or rewrite the content of the subtask artifacts")
    expect(text).toContain("overall conclusion and open issues, so that later sessions")
  })

  test("solo mode keeps the summary-style report, without the indexed protocol", () => {
    const text = wrapOf(plan, task, { solo: true })
    expect(text).not.toContain("indexed")
    expect(text).toContain("a summary of the output (what changed, key decisions and open items), so that later sessions")
    expect(text).not.toContain("S<NN>")
  })

  // Wrap-up closed loop H7 (plans/0020-auto-resolve-design.md §I): the proxy-answer list the
  // DRIVER observed is injected into the wrap-up prompt, requiring report.md to carry a
  // standalone "Proxy-answered questions" section.
  test("with no proxy answers (default / empty list) the proxy-answer block disappears entirely", () => {
    for (const text of [wrapOf(plan, task), wrapOf(plan, task, { resolves: [] })]) {
      expect(text).not.toContain("auto-answered")
      expect(text).not.toContain("Proxy-answered")
      expect(text).not.toContain("AUTO-RESOLVE")
      expect(text).not.toContain("resolveList")
    }
  })

  test("with proxy answers each original question is listed, and report.md is required to carry a standalone Proxy-answered questions section", () => {
    const text = wrapOf(plan, task, { resolves: [resolveItem("Should the third formatTokens copy be closed out as well?")] })
    expect(text).toContain("the DRIVER auto-answered the following questions that you should have asked the user")
    expect(text).toContain("   - Should the third formatTokens copy be closed out as well?")
    expect(text).toContain('In docs/T-002/report.md give these their own section, "Proxy-answered questions"')
    expect(text).toContain("AUTO-RESOLVE: <original question> -> <chosen option> (<reason>)")
    expect(text).toContain("Every item above must appear")
    // Placed after the three fixed wrap-up requirements and before "Do not end the session before all of the above is done"
    expect(text.indexOf("auto-answered")).toBeGreaterThan(text.indexOf("report.md:"))
    expect(text.indexOf("auto-answered")).toBeLessThan(text.indexOf("Do not end the session before all of the above is done"))
  })

  test("the list carries DRIVER-source items only (agent-source ones are already labeled by the session itself); unpaired ones come first", () => {
    const text = wrapOf(plan, task, {
      resolves: [
        { ...resolveItem("the paired question"), matched: true },
        { ...resolveItem("one the session itself labeled"), source: "agent", option: "option A", reason: "rationale" },
        resolveItem("the unpaired question"),
      ],
    })
    expect(text).not.toContain("one the session itself labeled")
    expect(text.indexOf("the unpaired question")).toBeLessThan(text.indexOf("the paired question"))
  })

  test("multi-line questions are squeezed to one line; empty questions take no slot", () => {
    const text = wrapOf(plan, task, {
      resolves: [resolveItem("Book depreciation\ninto the same   cap?"), resolveItem("   ")],
    })
    expect(text).toContain("   - Book depreciation into the same cap?")
    expect(text).not.toContain("   - \n")
  })
})

describe("renderWhole", () => {
  test("off mode: one session completes the whole task, without the handover clause — but with the park paragraph (plans/0096 D7: the park covers off mode's whole-task sessions)", () => {
    const text = wholeOf(plan, task)
    expect(text).toContain("You are responsible for the whole task this time, completed within a single session, without decomposing it into subtasks")
    expect(text).toContain("T-002: implement the migration")
    // The park paragraph is the handoff channel off mode does carry (a park
    // is a blockage signal, not context management); the context-budget
    // protocol and its continue/done handover grammar stay absent.
    expect(text).toContain("Dependency park:")
    expect(text).toContain("Status: park <blocker task id>")
    expect(text).not.toContain("Context-budget protocol")
    expect(text).not.toContain("git commit all uncommitted changes")
  })

  test("ondemand mode: the context-budget protocol rides on the steer (budget), without it no protocol; continuation demands reading the handover document first", () => {
    const text = wholeOf(plan, task, { budget: true })
    expect(text).toContain("docs/T-002/handoff.md")
    expect(text).toContain("Context-budget protocol")
    expect(text).toContain("[DRIVER] This session's context has reached the wall")
    // The protocol block rides on budget (the steer built), not on ondemand
    // itself: with OPENCODE_AUTO_STEER=off the session gets no protocol.
    expect(wholeOf(plan, task, {})).not.toContain("Context-budget protocol")
    expect(text).not.toContain("First read docs/T-002/handoff.md")
    const cont = wholeOf(plan, task, { budget: true, continuation: true })
    expect(cont).toContain("First read docs/T-002/handoff.md")
    expect(cont).toContain("then carry on from there")
  })

  test("auto's lead (adaptive): the split clause with its three criteria and the line format, in place of the single-session sentence", () => {
    const text = wholeOf(plan, task, { budget: true, adaptive: true })
    expect(text).toContain("You are the lead session of this task")
    expect(text).not.toContain("without decomposing it into subtasks")
    expect(text).toContain("Split rule (adaptive decomposition)")
    expect(text).toContain("(a) the remaining work is 2 to 5 streams that each change their own files")
    expect(text).toContain("(b) each stream is substantial")
    expect(text).toContain("(c) the DRIVER's first `[DRIVER] context: …` notice")
    expect(text).toContain("write docs/T-002/subtasks.md with one checklist line per stream")
    expect(text).toContain("- [ ] <title>: <what to do, where, and how to verify it> Depends: S01 Artifacts: <file paths>")
    expect(text).toContain("without writing docs/T-002/handoff.md or any S<nn>/todo.md")
    // The clause follows the context-budget protocol it builds on.
    expect(text.indexOf("Split rule")).toBeGreaterThan(text.indexOf("Context-budget protocol"))
    // Without the flag (ondemand, off, a lead after a rejected split) the
    // prompt is the single-session one, byte for byte.
    expect(wholeOf(plan, task, { budget: true, adaptive: false })).toBe(wholeOf(plan, task, { budget: true }))
    expect(wholeOf(plan, task, { budget: true })).not.toContain("Split rule")
  })

  test("D18 (plans/0068 S5): a level injects the split clause's parallelism guidance; without one the prompt is byte-identical", () => {
    const plain = wholeOf(plan, task, { budget: true, adaptive: true })
    const wide = wholeOf(plan, task, { budget: true, adaptive: true, parallel: "medium" })
    expect(wide).toContain("The streams run side by side under this project's parallel level medium")
    // The level's own subsection text (the default pack's `## parallelism` /
    // `### medium`) rides inside the clause, framed onto the streams.
    expect(wide).toContain("Prefer arrangements whose tasks are independent of each other")
    expect(wide.indexOf("parallel level medium")).toBeGreaterThan(wide.indexOf("Split rule"))
    expect(wide.indexOf("parallel level medium")).toBeLessThan(wide.indexOf("Before splitting"))
    // None (or the serial run that never carried the level): the clause keeps
    // its exact pre-S5 bytes.
    expect(wholeOf(plan, task, { budget: true, adaptive: true, parallel: undefined })).toBe(plain)
    expect(plain).not.toContain("parallel level")
  })

  test("D11 (plans/0099): a doc lane's whole-task prompt carries the concurrency clause as a constraint; a serial unit renders byte-identically without the fact", () => {
    const plain = wholeOf(plan, task, {})
    const lane = wholeOf(plan, task, { docLane: true })
    // The write fence, fourth constraint: only the declared Touches (the
    // unit's own docs/T-NNN/ included); sibling documents stay readable.
    expect(lane).toContain("4. Sibling doc units run beside you in this tree: write only inside your declared `Touches` (your own docs/T-002/ included); the phase index and every other task's documents are read-only to you; reads of sibling documents are fine.")
    expect(lane.indexOf("4. Sibling doc units")).toBeGreaterThan(lane.indexOf("3. You may add to the content of docs/"))
    expect(lane.indexOf("4. Sibling doc units")).toBeLessThan(lane.indexOf("Dependency park:"))
    expect(lane).not.toMatch(/\{\{|\}\}/)
    // Without the fact (every serial or solo unit): the constraint list and
    // the whole prompt keep their exact pre-0099 bytes.
    expect(plain).not.toContain("Sibling doc units")
    expect(wholeOf(plan, task, { docLane: false })).toBe(plain)
  })

  test("no in-session commit demand (the commit principle travels in the AGENTS.md constitution, not the prompt)", () => {
    expect(wholeOf(plan, task)).not.toContain("git commit all uncommitted changes")
    // 0072 U-B/T-131: the state-rule partial (which restated the commit and
    // state-file principles into 14 templates) retired — the block owns both
    // wordings and the rendered prompt carries no restatement of either.
    // (whole's ground-state names "git commit records" as a thing not to
    // infer progress from — a keep, not a restatement.)
    expect(wholeOf(plan, task)).not.toContain("any other commit command")
    expect(wholeOf(plan, task)).not.toContain("do not make them yourself")
  })

  test("test-by-DRIVER: the test execution protocol is injected (can coexist with the ondemand context-budget protocol)", () => {
    const text = wholeOf(plan, task, { budget: true, testByDriver: true, handoverTest: true })
    expect(text).toContain("Test execution protocol (--test-by-driver, compilation and test runs only")
    expect(text).toContain("tmp/test.sh")
    expect(text).toContain("docs/T-002/handoff.md")
    expect(text).toContain("docs/T-002/testhandoff.md")
    expect(wholeOf(plan, task)).not.toContain("Test execution protocol")
  })
})

describe("Test execution protocol (--test-by-driver, compilation and test runs only", () => {
  test("testHandoffFile paths are named separately from the ondemand handoff; subtask-level directories (two-digit zero-padded)", () => {
    expect(testHandoffFile(task)).toBe("docs/T-002/testhandoff.md")
    expect(testHandoffFile(task)).not.toBe("docs/T-002/handoff.md")
    expect(testHandoffFile(task, 2)).toBe("docs/T-002/S02/testhandoff.md")
    expect(testHandoffFile(task, 12)).toBe("docs/T-002/S12/testhandoff.md")
    expect(testHandoffFile(task, 123)).toBe("docs/T-002/S123/testhandoff.md")
  })
})

describe("renderDryrun", () => {
  test("permission pre-check: lists out-of-grant accesses and probes each read-only; the report goes to .auto/dryrun.md", () => {
    const text = renderDryrun(facts())
    expect(text).toContain("permission pre-check")
    expect(text).toContain("permission configuration")
    expect(text).toContain("read-only probes")
    expect(text).toContain(".auto/dryrun.md")
    expect(text).toContain("do not modify any implementation code")
  })
})

describe("intent externalization, understand/wrap-up/knowledge family (M2.1)", () => {
  const driverResolve = resolveItem("strategy A or B?")

  function withPack(text: string, fn: () => void) {
    const dir = mkdtempSync(join(tmpdir(), "auto-intent-"))
    try {
      const overlay = join(dir, ".opencode", "auto", "intents")
      mkdirSync(overlay, { recursive: true })
      writeFileSync(join(overlay, "default.md"), text)
      factsDir = dir
      fn()
    } finally {
      factsDir = undefined
      rmSync(dir, { recursive: true, force: true })
    }
  }

  test("built-in pack: every moved segment reaches its session", () => {
    expect(decOf(plan, task)).toContain("in four sections:")
    const wrapup = wrapOf(plan, task, { resolves: [driverResolve] })
    expect(wrapup).toContain("an indexed report")
    expect(wrapup).toContain("Every item above must appear; also list any other proxy decisions you identified on your own")
    expect(wrapOf(plan, task, { solo: true })).toContain("a summary of the output (what changed, key decisions and open items), so that later sessions")
    // The AGENTS.md block carries no maintenance rules any more (plans/0054 D2).
    expect(renderAgentsBlock()).not.toContain("maintenance rules")
  })

  test("the AGENTS.md block's reference paragraphs promise no checking (the reference checker is retired)", () => {
    const block = renderAgentsBlock()
    // Paragraph 2: the @<sha> version marker is described without the retired
    // line-number-exemption clause.
    expect(block).toContain("meaning that range is valid only for that historical revision)")
    expect(block).not.toContain("exempt from line-number checking")
    // Paragraph 3: the DRIVER neither checks nor rewrites references; the
    // retired subcommand and the exemption markers are not named.
    expect(block).toContain(
      "3. Checking: DRIVER neither checks nor rewrites references. Confirm that a path exists before you write it, and keep the references your task touches valid — that is part of the task's own work and of its acceptance.",
    )
    expect(block).not.toContain("full scan of all live documents")
    expect(block).not.toContain("deleted/archived/historical")
    // The wrap-up report no longer restates the conventions (0072 U-B/T-131,
    // K10): the instruction points at the AGENTS.md block, whose paragraph 3
    // (pinned above) carries the no-checking statement alone.
    for (const text of [wrapOf(plan, task), wrapOf(plan, task, { solo: true, resolves: [driverResolve] })]) {
      expect(text).toContain("follows the directory's reference conventions as the AGENTS.md block states them")
      expect(text).not.toContain("DRIVER does not check references afterwards")
      expect(text).not.toContain("DRIVER's reference check")
      expect(text).not.toContain("carry a marker yourself")
    }
  })

  test("zero-intent baseline: an empty pack drops each segment cleanly, core protocol stays", () => {
    withPack("# default\n", () => {
      const decompose = decOf(plan, task)
      expect(decompose).not.toContain("four sections")
      expect(decompose).toContain("docs/T-002/context.md\n   Keep it compact")
      const wrapup = wrapOf(plan, task, { resolves: [driverResolve] })
      expect(wrapup).not.toContain("an indexed report")
      expect(wrapup).toContain("docs/T-002/report.md: so that later sessions")
      expect(wrapup).toContain("Every item above must appear.")
      expect(wrapOf(plan, task, { solo: true })).toContain("report.md: so that later sessions")
      const block = renderAgentsBlock()
      expect(block).not.toContain("maintenance rules")
      expect(block).toContain("Summary principle")
      // question-rule falls back to the core minimum: protocol + marker formats
      const whole = wholeOf(plan, task)
      expect(whole).not.toContain("The call should have been the user's")
      expect(whole).toContain("AUTO-RESOLVE: <original question> -> <chosen option> (<reason>)")
      for (const text of [decompose, wrapup, whole]) expect(text).not.toMatch(/\{\{|\}\}/)
    })
  })

  test("a project pack replaces the governance catalog; marker formats stay core-owned", () => {
    withPack(
      "# default\n\n## governance\n\n### decisions-unattended\n\n   CUSTOM-CATALOG: mark user-owned calls with {{resolveFormat}}.\n\n### agents-maintenance\n\nCUSTOM-MAINT\n",
      () => {
        const whole = wholeOf(plan, task)
        expect(whole).toContain("   CUSTOM-CATALOG: mark user-owned calls with `AUTO-RESOLVE: <original question> -> <chosen option> (<reason>)`.")
        expect(whole).not.toContain("A decision of your own must leave a record in the relevant document")
        // A leftover `### agents-maintenance` subsection has no consumer (plans/0054 D2).
        expect(renderAgentsBlock()).not.toContain("CUSTOM-MAINT")
      },
    )
  })
})

describe("intent externalization, P1 and test-handover discipline (M2.3)", () => {
  function withPack(text: string, fn: () => void) {
    const dir = mkdtempSync(join(tmpdir(), "auto-intent-"))
    try {
      const overlay = join(dir, ".opencode", "auto", "intents")
      mkdirSync(overlay, { recursive: true })
      writeFileSync(join(overlay, "default.md"), text)
      factsDir = dir
      fn()
    } finally {
      factsDir = undefined
      rmSync(dir, { recursive: true, force: true })
    }
  }

  test("built-in pack: the P1 discipline reaches whole sessions (the subtask surface retired with plans/0317)", () => {
    const text = wholeOf(plan, task)
    expect(text).toContain("Process documents are the DRIVER's record of this long-running work")
    expect(text).toContain("each line carries its own question, decision and reason and never points at a process document")
  })

  test("zero-intent baseline: the discipline drops out", () => {
    withPack("# default\n", () => {
      expect(wholeOf(plan, task)).not.toContain("Process documents are")
    })
  })
})

// The render gate (plans/0080 §3): the active pack's `### asserts` lines are
// evaluated against every composed prompt at the single render exit — a
// violation throws PromptGuaranteeError (the run boundary, loop.ts, maps it
// to a blocked exit 2), and a pack without the section renders
// byte-identically (the zero-intent floor).
describe("the render gate (plans/0080 §3, `## guarantees` / `### asserts`)", () => {
  function withGuarantees(section: string | undefined, fn: () => void) {
    const dir = mkdtempSync(join(tmpdir(), "auto-intent-"))
    try {
      const overlay = join(dir, ".opencode", "auto", "intents")
      mkdirSync(overlay, { recursive: true })
      writeFileSync(join(overlay, "default.md"), section === undefined ? "# default\n" : `# default\n\n## guarantees\n\n${section}\n`)
      factsDir = dir
      fn()
    } finally {
      factsDir = undefined
      rmSync(dir, { recursive: true, force: true })
    }
  }

  test("must passes through when the literal is present; a missing literal throws PromptGuaranteeError carrying the violation text", () => {
    withGuarantees('### asserts\n\nwhole: must "Constraints:"', () => {
      const text = wholeOf(plan, task)
      expect(text).toContain("Constraints:")
      // The gate holds on every render of the named template — and leaves
      // renders of other templates alone (applicability is by template; the
      // wrap-up render carries no such assert and must simply pass).
      expect(() => wrapOf(plan, task)).not.toThrow()
    })
    withGuarantees('### asserts\n\nwhole: must "NO SUCH LITERAL"', () => {
      expect(() => wholeOf(plan, task)).toThrow(PromptGuaranteeError)
      expect(() => wholeOf(plan, task)).toThrow(/intent pack "default" guarantees this prompt and it failed: whole must contain "NO SUCH LITERAL"/)
    })
  })

  test("must-not with the literal present blocks naming where it was found", () => {
    withGuarantees('### asserts\n\nwhole: must-not "Constraints:"', () => {
      expect(() => wholeOf(plan, task)).toThrow(PromptGuaranteeError)
      expect(() => wholeOf(plan, task)).toThrow(/whole must not contain "Constraints:" — found in the composed prompt/)
    })
  })

  test("phase-qualified lines apply only to renders whose ctx carries that phase; unqualified lines apply to every render of the template", () => {
    withGuarantees('### asserts\n\nwhole(v): must "NO SUCH LITERAL"', () => {
      // The default whole render runs under phase m: the v-qualified line
      // does not apply, the render passes.
      expect(wholeOf(plan, task)).toContain("Constraints:")
      // The same template rendered under the acceptance phase trips it.
      expect(() => wholeOf(plan, task, { phase: key("v") })).toThrow(/whole \(v\) must contain "NO SUCH LITERAL"/)
    })
    withGuarantees('### asserts\n\nwhole: must "NO SUCH LITERAL"', () => {
      expect(() => wholeOf(plan, task)).toThrow(PromptGuaranteeError)
      expect(() => wholeOf(plan, task, { phase: key("v") })).toThrow(PromptGuaranteeError)
    })
  })

  test("the zero-intent floor: a pack without the section — or with an empty asserts subsection — renders byte-identically (the gate adds no bytes while it holds)", () => {
    // Two packs whose only difference is the guarantees section: while the
    // asserts hold, the gate contributes nothing to the composed prompt.
    withGuarantees('### asserts\n\nwhole: must "Constraints:"', () => {
      const gated = wholeOf(plan, task)
      expect(gated).toContain("Constraints:")
      withGuarantees(undefined, () => {
        expect(wholeOf(plan, task)).toBe(gated)
      })
    })
    withGuarantees("### asserts\n\n# nothing declared, comments only\n", () => {
      withGuarantees(undefined, () => {
        expect(wrapOf(plan, task)).toBe(wrapOf(plan, task))
      })
    })
    // The built-in default pack itself declares no guarantees (the floor a
    // project without an intent bundle runs on).
    expect(wholeOf(plan, task)).not.toContain("Authority order")
  })
})


// The test channel's per-phase-type scope (plans/0083 D9): the derived
// condition `testByDriver && codeWork(phase)` gates the test-protocol block
// of the execution templates — implement and test render it, the reasoning
// types do not, a custom type declares it with `Code-work:` beside
// `Reasoning:`, and a phase-less render falls back to implement (the
// no-phase mode's definition), keeping every bare render byte-identical.
describe("the test protocol's per-phase-type scope (0083 D9)", () => {
  const PROTOCOL = "Test execution protocol (--test-by-driver, compilation and test runs only"
  const entry = (letter: PhaseLetter) => phaseTypeOfLetter(letter)

  test("the whole-task render: implement and test carry the protocol; analysis, design, acceptance, knowledge do not", () => {
    for (const letter of ["m", "t"] as PhaseLetter[]) {
      const text = wholeOf(plan, task, { testByDriver: true, phase: { id: "R-01.P01", entry: entry(letter) } })
      expect(text).toContain(PROTOCOL)
    }
    for (const letter of ["a", "d", "v", "k"] as PhaseLetter[]) {
      const text = wholeOf(plan, task, { testByDriver: true, phase: { id: "R-01.P01", entry: entry(letter) } })
      expect(text, letter).not.toContain("Test execution protocol")
    }
  })

  test("a custom type declares the scope with Code-work beside Reasoning; the flag alone is inert without it", () => {
    const base = ["# Spec read", "", "Reasoning: deep", "", "## plan duties", "", "Read the specification.", ""].join("\n")
    const code = parsePhaseTypeFile("spec-read", base.replace("Reasoning: deep", "Reasoning: deep\nCode-work: yes"))
    const noCode = parsePhaseTypeFile("spec-read", base)
    expect(code.codeWork).toBe(true)
    expect(noCode.codeWork).toBeUndefined()
    const withFlag = wholeOf(plan, task, { testByDriver: true, phase: { id: "R-01.P01", entry: code } })
    const withoutFlag = wholeOf(plan, task, { testByDriver: true, phase: { id: "R-01.P01", entry: noCode } })
    expect(withFlag).toContain(PROTOCOL)
    expect(withoutFlag).not.toContain("Test execution protocol")
  })

  test("a phase-less render falls back to implement (the no-phase mode by definition): the raw-flag behavior is unchanged", () => {
    expect(wholeOf(plan, task, { testByDriver: true })).toContain(PROTOCOL)
    expect(wholeOf(plan, task, {})).not.toContain("Test execution protocol")
  })
})
