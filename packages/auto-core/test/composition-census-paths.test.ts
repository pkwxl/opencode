// The composition census's path witnesses and its two readings (plans/0319
// Stage A1; plans/0322). The matrix (test/composition-census.test.ts)
// renders each surface the way its production call site does; these
// witnesses hold every mirror to the real derivation over a real project —
// the same bytes, the same engine calls, and the matrix's row (through the
// `witnesses` ids the inventory pins) — so a call site that moves breaks its
// witness before the census can go stale.
//
// The witnesses also measure what a derivation renders before its own prompt
// and throws away — the follow-up grants' execute step, the synthesize
// grant's floor — and what that costs under a mixed composition.
//
// The two readings 0319 left to this census ride at the end, each measured
// on the real path: whether the measured delta reaches a floor todo, and
// whether any executor render sees a prompt overlay.
import { afterAll, describe, expect, test } from "bun:test"
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, relative } from "node:path"
import { BRIEF_FILE } from "../src/brief"
import { materializeIntentBundle, parseIntentBundle, resolveIntentBundle } from "../src/bundle"
import { CONFIG_FILE, loadProjectConfig } from "../src/config"
import { taskDocPaths } from "../src/docpaths"
import {
  composeSynthesizedTodo,
  constructPhaseFloor,
  readExecutorFollowUp,
  readExecutorPreview,
  readFormulationBaseInput,
  readSynthesisAssembly,
} from "../src/executor-steps"
import { ledgerSection, seededLedgerRows, synthesizePromptText } from "../src/formulate-synthesis"
import { packSubsection } from "../src/intent/load"
import { DEFAULT_INTENT } from "../src/intent/types"
import { docEligible } from "../src/lane-scope"
import { resolveRoundMode } from "../src/mode"
import { type PhaseUnit } from "../src/phases"
import { phaseType } from "../src/phases/registry"
import { planDutyText, renderFormulationTodo } from "../src/prompt-plan"
import { renderFix, renderPhaseHandover, renderWhole, renderWrapup } from "../src/prompt"
import { promptFacts } from "../src/prompt-facts"
import { parsePartials, usePromptLibrary } from "../src/template"
import { parkReleaseNote } from "../src/task-handoff"
import { loadPlan, promptViews, renderTaskIndex, renderTaskTodo, setParked, taskIndexPath, taskStatePaths, type PlanPhase } from "../src/tasks"
import { DELTA_HEADING, combo, eventSigOf, rowKeyId, rowKey, signature, traced, type EventRow } from "./helpers/census"

const INVENTORY = join(import.meta.dir, "golden", "composition-census.inventory.json")

type Row = { pack: string; type?: string; shape?: string; events?: EventRow[] }
type Inventory = { witnesses: Record<string, string>; inputs: Record<string, string[]>; surfaces: Record<string, Row[]> }
if (!existsSync(INVENTORY)) throw new Error(`inventory missing: ${INVENTORY} (regenerate with UPDATE_GOLDEN=1 bun test test/composition-census.test.ts)`)
const inventory = JSON.parse(readFileSync(INVENTORY, "utf8")) as Inventory

// —— real projects ——

const projects: string[] = []
const materialized: string[] = []
function write(dir: string, path: string, text: string) {
  const file = join(dir, path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text)
}
function git(dir: string, ...args: string[]) {
  const result = Bun.spawnSync(["git", "-C", dir, ...args], { env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" } })
  if (result.exitCode) throw new Error(result.stderr.toString())
  return result.stdout.toString()
}
function commit(dir: string, message = "Fixture", trailers: string[] = []) {
  git(dir, "add", ".")
  git(dir, "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-m", message, ...trailers.flatMap((trailer) => ["-m", trailer]))
}
function project(config: Record<string, unknown> = {}) {
  const dir = mkdtempSync(join(tmpdir(), "auto-census-path-"))
  projects.push(dir)
  git(dir, "init")
  // The ignore set init writes (the driver workdir is never git dirt).
  write(dir, ".gitignore", ".auto/\ntmp/\n")
  write(dir, CONFIG_FILE, JSON.stringify({ ...config }))
  return dir
}
// A phased project's open round: the current phase (the given type), an
// optional following one, and a round brief with text of its own.
function phased(dir: string, type = "implement", next?: string): PhaseUnit {
  write(dir, "docs/R-01/phases.md", `# Phases\n\n- [ ] P01 ${type}\n${next ? `- [ ] P02 ${next}\n` : ""}`)
  write(dir, `docs/R-01/P01-${type}/todo.md`, "# Phase\n")
  if (next) write(dir, `docs/R-01/P02-${next}/todo.md`, "# Phase\n")
  write(dir, "docs/R-01/round.md", "# Round R-01\n\n## Goal\n\nShip the widget (the fixture round's goal).\n")
  return { round: "R-01", id: "P01", type, entry: phaseType(type)!, dir: `docs/R-01/P01-${type}` }
}
// A materialized bundle project, stamped the way init stamps it (the
// bundle's own mode unless the test names another — the mixed composition).
async function bundleProject(name: string, phases: string, mode = name) {
  const dir = project({ intent: name, mode, phases })
  await materializeIntentBundle(dir, parseIntentBundle((await resolveIntentBundle(name))!))
  return dir
}

const IMPLICIT: PlanPhase = { round: "R-01", id: "P01", dir: "docs/R-01/P01-implement" }
const INDEX = taskIndexPath(IMPLICIT)
const IMPLEMENT = { id: "R-01.P01", entry: phaseType("implement")! }
const PLAN_INPUT = "Reimplement the widget from the specification alone."
const CLEANROOM_PHASES = "survey,spec-read,design,implement,test,audit"
// The pending unit between a done one and a later one — the task every
// matrix surface renders (matrixUnits writes its three).
const RENDERED = "T-002"

function taskDoc(id: string, title: string, extra: Record<string, string> = {}) {
  return renderTaskTodo({ id, title, phase: "R-01.P01", depends: "none", decompose: "whole", ...extra, goal: `Deliver the ${id} work.`, scope: "The named modules.", acceptance: "The modules read back with the declared behavior." })
}
function matrixUnits(dir: string) {
  write(dir, INDEX, renderTaskIndex("R-01.P01", ["T-001", "T-002", "T-003"].map((id) => ({ id, title: `The ${id} deliverable`, done: id === "T-001" }))))
  for (const id of ["T-001", "T-002", "T-003"]) write(dir, `docs/${id}/${id === "T-001" ? "done" : "todo"}.md`, taskDoc(id, `The ${id} deliverable`))
}
function promptOf(step: unknown): string {
  const prompt = (step as { prompt?: string }).prompt
  if (prompt === undefined) throw new Error(`the derivation answered no prompt: ${JSON.stringify(step)}`)
  return prompt
}
// The combination a project's renders identify under (materialized once).
const combos = new Map<string, Awaited<ReturnType<typeof combo>>>()
async function comboOf(pack: string) {
  if (!combos.has(pack)) {
    const c = await combo(pack)
    combos.set(pack, c)
    if (c.dir !== undefined) materialized.push(c.dir)
  }
  return combos.get(pack)!
}
// The facts and mode a snapshot renders under (src/executor-steps.ts — the
// policy read's facts, the round's mode) — a mirror draws the values the
// derivation does: the same one resolution the snapshot calls (plans/0321
// A2 — resolveRoundMode, the index's record else the standing mode; these
// fixtures carry no record).
async function live(dir: string) {
  const config = await loadProjectConfig(dir)
  const mode = resolveRoundMode(dir, undefined, config.mode)
  if (!mode.ok) throw new Error(mode.problem)
  return { facts: promptFacts({ dir, intent: config.intent }), mode: mode.spec, c: await comboOf(config.intent ?? DEFAULT_INTENT) }
}

// One witness: the production derivation over a real project renders its
// mirror's bytes through the same engine calls, and those calls are the
// matrix's row for the witnessed composition. The derivation's own calls
// close its trace; what precedes them (`rendersFirst`) is a composition the
// derivation renders and discards — the follow-up route's execute step
// (src/executor-steps.ts:320, replaced at :975 and :964), the synthesize
// assembly's floor (readSynthesisAssembly reading its base input through
// readFormulationBaseInput) — held to its matrix row as well, because a
// render nobody reads is still a render the gate judges.
async function hold(witnessed: string, dir: string, derive: () => Promise<string>, mirror: () => string | Promise<string>, rendersFirst?: string) {
  const { c } = await live(dir)
  const production = await traced(derive)
  const mirrorRender = await traced(mirror)
  expect(production.refusal, "the production render was refused at the gate").toBeUndefined()
  expect(mirrorRender.refusal).toBeUndefined()
  expect(production.output).toBe(mirrorRender.output)
  const events = signature(c, production.events)
  const own = signature(c, mirrorRender.events)
  expect(events.slice(events.length - own.length)).toEqual(own)
  expect(rowKeyId(rowKey(own)), witnessed).toBe(inventory.witnesses[witnessed])
  const discarded = events.slice(0, events.length - own.length)
  if (rendersFirst === undefined) expect(discarded).toEqual([])
  else expect(rowKeyId(rowKey(discarded)), rendersFirst).toBe(inventory.witnesses[rendersFirst])
}

afterAll(() => {
  usePromptLibrary(undefined)
  for (const dir of [...projects, ...materialized]) rmSync(dir, { recursive: true, force: true })
})

describe("the path witnesses: each mirror is the production render", () => {
  test("whole — the execute grant over a planned task", async () => {
    const dir = project()
    phased(dir)
    matrixUnits(dir)
    commit(dir, "round setup")
    const plan = await loadPlan(dir, IMPLICIT)
    const views = promptViews(plan, plan.tasks.find(({ id }) => id === RENDERED)!)
    await hold(
      `whole|${DEFAULT_INTENT}|implement`,
      dir,
      async () => {
        const step = await readExecutorPreview(dir)
        expect(step).toMatchObject({ kind: "execute", unit: RENDERED })
        return promptOf(step)
      },
      async () => {
        const { facts, mode } = await live(dir)
        return renderWhole(facts, views.plan, views.task, taskDocPaths(RENDERED), { phase: IMPLEMENT, mode, continuation: false })
      },
    )
  })

  test("whole — the formulate grant over the standing formulation unit", async () => {
    const dir = project()
    phased(dir)
    write(dir, INDEX, renderTaskIndex("R-01.P01", [{ id: "T-001", title: "Build the schema", done: true }, { id: "T-004", title: "Formulate the Implementation tasks" }]))
    write(dir, "docs/T-001/done.md", taskDoc("T-001", "Build the schema"))
    write(dir, "docs/T-004/todo.md", taskDoc("T-004", "Formulate the Implementation tasks", { formulate: "R-01.P01" }))
    commit(dir, "round setup")
    const plan = await loadPlan(dir, IMPLICIT)
    const views = promptViews(plan, plan.tasks.find(({ id }) => id === "T-004")!)
    await hold(
      `whole|${DEFAULT_INTENT}|implement`,
      dir,
      async () => {
        const step = await readExecutorPreview(dir)
        expect(step).toMatchObject({ kind: "formulate", unit: "T-004" })
        return promptOf(step)
      },
      async () => {
        const { facts, mode } = await live(dir)
        return renderWhole(facts, views.plan, views.task, taskDocPaths("T-004"), { phase: IMPLEMENT, mode, continuation: false })
      },
    )
  })

  test("whole — the audit grant over the standing close-audit unit", async () => {
    const dir = project()
    phased(dir)
    write(dir, INDEX, renderTaskIndex("R-01.P01", [{ id: "T-001", title: "Build the schema", done: true }, { id: "T-005", title: "Adjudicate the due assurance rows (R-01)" }]))
    write(dir, "docs/T-001/done.md", taskDoc("T-001", "Build the schema"))
    write(dir, "docs/T-005/todo.md", taskDoc("T-005", "Adjudicate the due assurance rows (R-01)", { closeAudit: "R-01" }))
    commit(dir, "round setup")
    const plan = await loadPlan(dir, IMPLICIT)
    const views = promptViews(plan, plan.tasks.find(({ id }) => id === "T-005")!)
    await hold(
      `whole|${DEFAULT_INTENT}|implement`,
      dir,
      async () => {
        const step = await readExecutorPreview(dir)
        expect(step).toMatchObject({ kind: "audit", unit: "T-005" })
        return promptOf(step)
      },
      async () => {
        const { facts, mode } = await live(dir)
        return renderWhole(facts, views.plan, views.task, taskDocPaths("T-005"), { phase: IMPLEMENT, mode, continuation: false })
      },
    )
  })

  test("wrapup and fix — the follow-up grants over a landed share", async () => {
    const dir = project()
    phased(dir)
    matrixUnits(dir)
    commit(dir, "round setup")
    const plan = await loadPlan(dir, IMPLICIT)
    const views = promptViews(plan, plan.tasks.find(({ id }) => id === RENDERED)!)
    await hold(
      `wrapup|${DEFAULT_INTENT}|implement`,
      dir,
      () => readExecutorFollowUp(dir, { kind: "verify", unit: RENDERED, baseline: "a1b2c3d", head: "e4f5a6b" }).then(promptOf),
      async () => {
        const { facts, mode } = await live(dir)
        return renderWrapup(facts, views.plan, views.task, taskDocPaths(RENDERED), { mode, phase: IMPLEMENT, commitRange: "a1b2c3d..e4f5a6b" })
      },
      `whole|${DEFAULT_INTENT}|implement`,
    )
    await hold(
      `fix|${DEFAULT_INTENT}|implement`,
      dir,
      () => readExecutorFollowUp(dir, { kind: "fix", unit: RENDERED, round: 1, head: "e4f5a6b" }, false).then(promptOf),
      async () => {
        const { facts, mode } = await live(dir)
        return renderFix(facts, views.plan, views.task, taskDocPaths(RENDERED), { mode, phase: IMPLEMENT, continuation: false })
      },
      `whole|${DEFAULT_INTENT}|implement`,
    )
  })

  // The doc lane (plans/0099 D11; fed on the executor path by plans/0319
  // Stage A2): a documentation-scoped unit on its scoped route — the route
  // the coordinator threads for such a unit (scopeCandidates admits a
  // doc-eligible task as a same-tree lease and never a worktree one) —
  // mirrored with the same fact.
  test("whole and wrapup — the doc lane's execute and verify grants over a documentation-scoped unit", async () => {
    const dir = project()
    phased(dir)
    matrixUnits(dir)
    write(dir, `docs/${RENDERED}/todo.md`, taskDoc(RENDERED, `The ${RENDERED} deliverable`, { touches: `docs/${RENDERED}/guide.md` }))
    commit(dir, "round setup")
    const plan = await loadPlan(dir, IMPLICIT)
    const task = plan.tasks.find(({ id }) => id === RENDERED)!
    expect(docEligible(task)).toBe(true)
    const views = promptViews(plan, task)
    const docs = taskDocPaths(RENDERED)
    await hold(
      `whole|${DEFAULT_INTENT}|implement|doc-lane`,
      dir,
      async () => {
        const step = await readExecutorPreview(dir, undefined, { task: RENDERED, scoped: true })
        expect(step).toMatchObject({ kind: "execute", unit: RENDERED })
        return promptOf(step)
      },
      async () => {
        const { facts, mode } = await live(dir)
        return renderWhole(facts, views.plan, views.task, docs, { phase: IMPLEMENT, mode, continuation: false, docLane: true })
      },
    )
    // The same unit on its serial route carries no clause — the floor.
    await hold(
      `whole|${DEFAULT_INTENT}|implement`,
      dir,
      () => readExecutorPreview(dir).then(promptOf),
      async () => {
        const { facts, mode } = await live(dir)
        return renderWhole(facts, views.plan, views.task, docs, { phase: IMPLEMENT, mode, continuation: false })
      },
    )
    await hold(
      `wrapup|${DEFAULT_INTENT}|implement|doc-lane`,
      dir,
      () => readExecutorFollowUp(dir, { kind: "verify", unit: RENDERED, baseline: "a1b2c3d", head: "e4f5a6b" }, false, true).then(promptOf),
      async () => {
        const { facts, mode } = await live(dir)
        return renderWrapup(facts, views.plan, views.task, docs, { mode, phase: IMPLEMENT, commitRange: "a1b2c3d..e4f5a6b", docLane: true })
      },
      // The execute step the follow-up renders ahead of its own prompt.
      `whole|${DEFAULT_INTENT}|implement|doc-lane`,
    )
  })

  // The obligations ledger (plans/0097 D8; fed under the executor by
  // plans/0319 Stage A2): the verify grant over a formulation unit whose
  // todo carries a ledger — the shape a landed synthesize settlement
  // composes — reads it from the unit's own document.
  test("wrapup — the verify grant over a ledger-bearing formulation unit", async () => {
    const dir = project()
    phased(dir)
    write(dir, INDEX, renderTaskIndex("R-01.P01", [{ id: "T-004", title: "Formulate the Implementation tasks" }, { id: "T-001", title: "A planned task" }]))
    write(dir, "docs/T-004/todo.md", [
      "# T-004: Formulate the Implementation tasks",
      "Phase: R-01.P01",
      "Depends: none",
      "Decompose: whole",
      "Formulate: R-01.P01",
      "",
      "## Goal",
      "",
      "Formulate the phase's tasks.",
      "",
      "## Scope",
      "",
      "The plan's scope.",
      "",
      "## Obligations ledger",
      "",
      "- O-01 | round brief | \"Ship the widget (the fixture round's goal).\" | a task that delivers it",
      "",
      "## Acceptance",
      "",
      "The plan meets the charter.",
      "",
      "<!-- auto: eof -->",
      "",
    ].join("\n"))
    write(dir, "docs/T-001/todo.md", taskDoc("T-001", "A planned task"))
    commit(dir, "round setup")
    const plan = await loadPlan(dir, IMPLICIT)
    const task = plan.tasks.find(({ id }) => id === "T-004")!
    expect(task.formulate).toBe("R-01.P01")
    const views = promptViews(plan, task)
    await hold(
      `wrapup|${DEFAULT_INTENT}|implement|ledger`,
      dir,
      () => readExecutorFollowUp(dir, { kind: "verify", unit: "T-004", baseline: "a1b2c3d", head: "e4f5a6b" }).then(promptOf),
      async () => {
        const { facts, mode } = await live(dir)
        return renderWrapup(facts, views.plan, views.task, taskDocPaths("T-004"), { mode, phase: IMPLEMENT, commitRange: "a1b2c3d..e4f5a6b", ledger: ledgerSection(task.body) })
      },
      // The execute step the follow-up renders ahead of its own prompt —
      // over the standing formulation unit, every planned unit pending.
      `whole|${DEFAULT_INTENT}|implement|standing`,
    )
  })

  test("phase-handover — the distill grant at a phase boundary", async () => {
    const dir = project()
    phased(dir, "implement", "design")
    write(dir, INDEX, renderTaskIndex("R-01.P01", [{ id: "T-001", title: "Ship the widget", done: true }]))
    // A task closed without completing: the distill brief records it.
    write(dir, "docs/T-001/done.md", ["# T-001: Ship the widget", "Phase: R-01.P01", "Closed: superseded by the redesign", "", "<!-- auto: eof -->", ""].join("\n"))
    commit(dir, "round setup")
    await hold(
      `phase-handover|${DEFAULT_INTENT}|implement`,
      dir,
      async () => {
        const step = await readExecutorPreview(dir)
        expect(step).toMatchObject({ kind: "distill", unit: "R-01.P01" })
        return promptOf(step)
      },
      async () =>
        renderPhaseHandover((await live(dir)).facts, {
          phase: IMPLEMENT.entry,
          handover: "docs/R-01/P01-implement/handover.md",
          next: "P02-design Design",
          closedTasks: [{ id: "T-001", title: "Ship the widget", reason: "superseded by the redesign" }],
        }),
    )
  })

  test("formulate-synthesize — the synthesize grant over a floor todo", async () => {
    const dir = await bundleProject("cleanroom", CLEANROOM_PHASES)
    phased(dir)
    write(dir, BRIEF_FILE, "The reference implementation lives at ../legacy (the fixture brief).\n")
    write(dir, "docs/R-01/P01-implement/plan-input.md", `${PLAN_INPUT}\n`)
    write(dir, INDEX, renderTaskIndex("R-01.P01", [{ id: "T-004", title: "Formulate the Implementation tasks" }]))
    write(dir, "docs/T-004/todo.md", taskDoc("T-004", "Formulate the Implementation tasks", { formulate: "R-01.P01" }))
    commit(dir, "round setup")
    // Deriving the grant renders the floor todo first and keeps only the
    // input (readSynthesisAssembly → readFormulationBaseInput).
    const assembly = (await readSynthesisAssembly(dir))!
    await hold(
      "formulate-synthesize|cleanroom|implement",
      dir,
      async () => {
        const step = await readExecutorPreview(dir)
        expect(step).toMatchObject({ kind: "synthesize", unit: "T-004" })
        return promptOf(step)
      },
      // The derivation's own two calls: the assembly's duty paragraph
      // (src/executor-steps.ts:723) into the one template call (256-264) —
      // the reply path the granted unit's todo is (plans/0347 D1).
      () =>
        synthesizePromptText(assembly.facts, {
          charters: assembly.chartersText,
          duties: planDutyText(assembly.facts, assembly.entry, { phaseName: assembly.entry.name }),
          sources: assembly.sources,
          missing: assembly.missing,
          entry: assembly.entry,
          replyPath: taskStatePaths(assembly.unit).pending,
        }),
      "formulation-floor|cleanroom|implement",
    )
  })

  test("park-release — the note a resumed unit's prompt carries", async () => {
    const dir = project()
    phased(dir)
    write(dir, INDEX, renderTaskIndex("R-01.P01", [{ id: "T-001", title: "Parked task" }, { id: "T-002", title: "Blocker" }]))
    write(dir, "docs/T-001/todo.md", taskDoc("T-001", "Parked task", { touches: "src/shared.ts" }))
    write(dir, "docs/T-002/todo.md", taskDoc("T-002", "Blocker"))
    commit(dir, "round setup")
    // The blocker's landed share — one commit under its own task trailer,
    // touching the parked task's surface — and the park in runtime state.
    write(dir, "src/shared.ts", "export const shared = 2\n")
    renameSync(join(dir, "docs/T-002/todo.md"), join(dir, "docs/T-002/done.md"))
    write(dir, INDEX, renderTaskIndex("R-01.P01", [{ id: "T-001", title: "Parked task" }, { id: "T-002", title: "Blocker", done: true }]))
    commit(dir, "T-002 work", ["Auto-Task: T-002"])
    await setParked(dir, "T-001", "T-002")

    const { facts, mode, c } = await live(dir)
    const plan = await loadPlan(dir, IMPLICIT)
    const task = plan.tasks.find(({ id }) => id === "T-001")!
    expect(task.parked).toBe("T-002")
    const views = promptViews(plan, task)
    const docs = taskDocPaths(task.id)
    const whole = await traced(() => renderWhole(facts, views.plan, views.task, docs, { phase: IMPLEMENT, mode, continuation: false }))
    // The note through its one production home (src/task-handoff.ts:66) —
    // the re-merge surface it derives is that module's own subject.
    const note = await traced(() => parkReleaseNote(facts, dir, plan, task, docs))
    const production = await traced(async () => {
      const step = await readExecutorPreview(dir)
      expect(step).toMatchObject({ kind: "execute", unit: "T-001" })
      return promptOf(step)
    })
    expect(production.output).toBe(whole.output! + note.output)
    const events = signature(c, production.events)
    // The unit's prompt is the whole composition the matrix holds …
    expect(rowKeyId(rowKey(events.slice(0, whole.events.length)))).toBe(inventory.witnesses[`whole|${DEFAULT_INTENT}|implement`])
    // … and the note's is one of the park-release compositions it holds.
    const inventories = inventory.surfaces["park-release"]!.map((row) => rowKey((row.events ?? []).map(eventSigOf)))
    expect(inventories).toContain(rowKey(signature(c, note.events)))
  })

  test("formulation-floor — the transfer operation's construction", async () => {
    const fixtures: Array<[string, PhaseUnit]> = []
    for (const dir of [project(), await bundleProject("cleanroom", CLEANROOM_PHASES)]) {
      const phase = phased(dir)
      matrixUnits(dir)
      write(dir, "docs/R-01/P01-implement/plan-input.md", `${PLAN_INPUT}\n`)
      commit(dir, "round setup")
      fixtures.push([dir, phase])
    }
    for (const [dir, phase] of fixtures) {
      const { facts, c } = await live(dir)
      const base = await readFormulationBaseInput(dir, { phase })
      // The construction's todo is its own derivation with the delta dropped
      // — nothing else moves at the call site (src/executor-steps.ts:769).
      const mirror = await traced(() => JSON.stringify(renderFormulationTodo(facts, { ...base.input, delta: undefined })))
      expect(mirror.output).toBe(JSON.stringify(base.todo))
      expect(rowKeyId(rowKey(signature(c, mirror.events)))).toBe(inventory.witnesses[`formulation-floor|${c.pack}|implement`])
      // Every key the derivation feeds is one the canonical input names.
      for (const key of Object.keys(base.input)) expect(inventory.inputs["formulation-floor"], key).toContain(key)
    }
  })
})

describe("a render the derivation discards is still judged by the gate", () => {
  test("under a mixed composition the verify and fix grants answer blocked config — refused by the execute prompt they render and throw away, though their own prompts pass", async () => {
    // A cleanroom pack under a built-in mode: the composition the inventory
    // records as refused for every whole render, and as rendering for every
    // wrapup and fix one.
    const dir = await bundleProject("cleanroom", CLEANROOM_PHASES, "migrate")
    phased(dir)
    matrixUnits(dir)
    commit(dir, "round setup")
    const { facts, mode } = await live(dir)
    const plan = await loadPlan(dir, IMPLICIT)
    const views = promptViews(plan, plan.tasks.find(({ id }) => id === RENDERED)!)
    // Both grants' own prompts compose …
    const verify = await traced(() => renderWrapup(facts, views.plan, views.task, taskDocPaths(RENDERED), { mode, phase: IMPLEMENT, commitRange: "a1b2c3d..e4f5a6b" }))
    expect(verify.refusal).toBeUndefined()
    const fixed = await traced(() => renderFix(facts, views.plan, views.task, taskDocPaths(RENDERED), { mode, phase: IMPLEMENT, continuation: false }))
    expect(fixed.refusal).toBeUndefined()
    // … but its derivation never reaches it: the execute step rendered
    // ahead of it carries the mode, and the pack's asserts refuse that.
    // The gate still throws at the render exit (the refusal measured
    // direct); the derivation answers it as the person's `blocked` `config`
    // step carrying the violation — never a thrown error the wire would
    // turn into a 500 (plans/0319 Stage A2).
    const refused = await traced(() => renderWhole(facts, views.plan, views.task, taskDocPaths(RENDERED), { phase: IMPLEMENT, mode, continuation: false }))
    expect(refused.refusal).toContain('the active intent pack "cleanroom" guarantees this prompt and it failed: whole must contain')
    const answer = { kind: "blocked", reason: "config", actor: "person", detail: expect.stringContaining(refused.refusal!) }
    expect(await readExecutorFollowUp(dir, { kind: "verify", unit: RENDERED, baseline: "a1b2c3d", head: "e4f5a6b" })).toMatchObject(answer)
    expect(await readExecutorFollowUp(dir, { kind: "fix", unit: RENDERED, round: 1, head: "e4f5a6b" }, false)).toMatchObject(answer)
  })
})

// —— reading 1 ——

// A constructor reply the settlement's mechanical checks accept: the two
// delimiters, one row continuing the seeded sequence with a quote that
// locates in its named source, the closing Rationale line.
function reply(nextO: number, source: string, quote: string) {
  return [
    "<<<SOURCES-BRIEF",
    `The round ships the widget; ${source} asks: ${quote}`,
    "SOURCES-BRIEF>>>",
    "<<<LEDGER",
    `- O-${String(nextO).padStart(2, "0")} | ${source} | "${quote}" | a task that delivers what the source names`,
    "LEDGER>>>",
    "Rationale: the sources demand the widget's delivery",
    "",
  ].join("\n")
}

describe("reading 1 — does the measured delta reach a floor todo?", () => {
  test("no: the floor render drops it; under a charter pack the synthesize settlement alone composes it", async () => {
    const dir = await bundleProject("cleanroom", CLEANROOM_PHASES)
    // A test phase — its duty text carries 0244 D7's delta-keyed clause —
    // and a measurable round delta: the establishment's commit, then work.
    const phase = phased(dir, "test")
    write(dir, "docs/R-01/P01-test/plan-input.md", "Prove the widget against the specification.\n")
    commit(dir, "round setup")
    write(dir, "src/widget.ts", "export const widget = 1\n")
    commit(dir, "round work")
    const { facts } = await live(dir)
    const clause = packSubsection(facts.pack, "phaseDuties", "t")!
      .split("{{#if delta}}")[1]!
      .split("\n")
      .map((line) => line.trim())
      .find((line) => line)!

    // Measured for the round …
    const base = await readFormulationBaseInput(dir, { phase })
    expect(base.input.delta).toContain(DELTA_HEADING)
    // … and dropped by the floor render (src/executor-steps.ts:769): the
    // todo carries neither the block nor the duty clause keyed to it.
    expect(base.todo!.scope).not.toContain(DELTA_HEADING)
    expect(base.todo!.scope).not.toContain(clause)
    // The same input rendered with the delta kept carries both — the drop
    // is the render's, not the measurement's.
    const kept = renderFormulationTodo(facts, base.input)
    expect(kept.scope).toContain(DELTA_HEADING)
    expect(kept.scope).toContain(clause)
    // The transfer operation lands the floor: the person's review object
    // carries no delta.
    const landed = await constructPhaseFloor(dir, phase)
    if (landed.type !== "constructed") throw new Error(JSON.stringify(landed))
    expect(await Bun.file(join(dir, `docs/${landed.id}/todo.md`)).text()).not.toContain(DELTA_HEADING)
    // The one route into a formulation todo: the synthesize settlement
    // composes over the delta-bearing input.
    const assembly = (await readSynthesisAssembly(dir))!
    const source = assembly.sources[0]!
    const quote = source.text.split("\n").filter((line) => line.trim()).at(-1)!
    const nextO = seededLedgerRows(assembly.entry).filter((row) => row.kind === "O").length + 1
    const composed = await composeSynthesizedTodo(dir, reply(nextO, source.name, quote))
    if (composed.kind !== "ok") throw new Error(JSON.stringify(composed))
    expect(composed.construction.todo.scope).toContain(DELTA_HEADING)
    expect(composed.construction.todo.scope).toContain(clause)
  })

  test("under a pack with no charter the delta reaches no formulation todo at all", async () => {
    const dir = project()
    const phase = phased(dir)
    matrixUnits(dir)
    write(dir, "docs/R-01/P01-implement/plan-input.md", `${PLAN_INPUT}\n`)
    commit(dir, "round setup")
    write(dir, "src/widget.ts", "export const widget = 1\n")
    commit(dir, "round work")
    const base = await readFormulationBaseInput(dir, { phase })
    expect(base.input.delta).toContain(DELTA_HEADING)
    expect(base.todo!.scope).not.toContain(DELTA_HEADING)
    // No charter resolves, so the synthesize grant never derives and the
    // settlement that carries the delta is never claimable.
    expect(await readSynthesisAssembly(dir)).toBeUndefined()
  })
})

// —— reading 2 ——

const WHOLE_SENTINEL = "OVERLAY-SENTINEL-WHOLE"
const DEPENDS_SENTINEL = "OVERLAY-SENTINEL-DEPENDS"

// A project carrying two overlays — the whole template and the
// task-depends partial — each the built-in text with its tier-1 markers
// intact plus one sentinel line.
function overlayProject() {
  const dir = project()
  const phase = phased(dir)
  matrixUnits(dir)
  const prompts = join(import.meta.dir, "..", "templates", "prompts")
  write(dir, ".opencode/auto/prompts/whole.md", `${readFileSync(join(prompts, "whole.md"), "utf8").trimEnd()}\n${WHOLE_SENTINEL}\n`)
  write(dir, ".opencode/auto/prompts/_partials.md", `# Shared prompt partials\n\n## task-depends\n\n${parsePartials(readFileSync(join(prompts, "_partials.md"), "utf8"))["task-depends"]}\n${DEPENDS_SENTINEL}\n`)
  commit(dir, "round setup")
  return { dir, phase }
}

describe("reading 2 — does any executor render see a prompt overlay?", () => {
  test("the grant path never does: a worker's library is the built-ins alone", async () => {
    // A worker process's state: the library no directory ever loaded —
    // nothing on the coordinator's path loads one.
    usePromptLibrary(undefined)
    const { dir, phase } = overlayProject()
    const step = await readExecutorPreview(dir)
    expect(step).toMatchObject({ kind: "execute", unit: RENDERED })
    expect(promptOf(step)).not.toContain(WHOLE_SENTINEL)
    const base = await readFormulationBaseInput(dir, { phase })
    expect(base.todo!.scope).not.toContain(DEPENDS_SENTINEL)
  })

  test("the daemon's in-process renders do, once its config operation has loaded a library — and so does every other project's", async () => {
    const a = overlayProject()
    const b = project()
    const bPhase = phased(b)
    // What the config sequence does in the daemon's own process
    // (src/config-op.ts:249) — and nothing undoes.
    usePromptLibrary(a.dir)
    try {
      const own = await readFormulationBaseInput(a.dir, { phase: a.phase })
      expect(own.todo!.scope).toContain(DEPENDS_SENTINEL)
      // A grant rendered in that same process sees the template overlay.
      expect(promptOf(await readExecutorPreview(a.dir))).toContain(WHOLE_SENTINEL)
      // A project with no overlay at all: its floor carries the other
      // project's partial.
      const foreign = await readFormulationBaseInput(b, { phase: bPhase })
      expect(foreign.todo!.scope).toContain(DEPENDS_SENTINEL)
    } finally {
      usePromptLibrary(undefined)
    }
  })

  test("and structurally: the loader has two callers, in modules nothing under src imports — none on the coordinator's path", () => {
    const SRC = join(import.meta.dir, "..", "src")
    const files: string[] = []
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name)
        if (entry.isDirectory()) walk(path)
        else if (/\.ts$/.test(entry.name) && !entry.name.endsWith(".d.ts")) files.push(path)
      }
    }
    walk(SRC)
    const nameOf = (path: string) => relative(SRC, path).replaceAll("\\", "/").replace(/\.ts$/, "")
    // A module's runtime imports (relative; type-only and file imports aside).
    const importsOf = (path: string) =>
      [...readFileSync(path, "utf8").matchAll(/^(?:import|export)\s+(type\s+)?[^;]*?\s+from\s+["'](\.[^"']+)["']/gm)]
        .filter((match) => !match[1] && !/\.[a-z]+$/.test(match[2]!))
        .map((match) => nameOf(join(dirname(path), match[2]!)))
    const callers = files.filter((path) => nameOf(path) !== "template" && /\busePromptLibrary\(/.test(readFileSync(path, "utf8"))).map(nameOf).sort()
    expect(callers).toEqual(["config-op", "driver-helper"])
    expect(files.filter((path) => importsOf(path).some((target) => target === "config-op" || target === "driver-helper"))).toEqual([])
    // The coordinator's runtime import closure.
    const reached = new Set<string>()
    for (const stack = ["executor-coordinator"]; stack.length; ) {
      const module = stack.pop()!
      if (reached.has(module)) continue
      reached.add(module)
      const path = join(SRC, `${module}.ts`)
      if (existsSync(path)) stack.push(...importsOf(path))
    }
    expect(reached.has("config-op") || reached.has("driver-helper")).toBe(false)
  })
})
