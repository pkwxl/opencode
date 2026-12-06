// Transfer resolves the person's boundary over real repositories. The
// boundary states the task loop once walked to are seeded by hand (the loop
// retired, plans/0314): a phase's work done, its handover landed.
import { afterEach, describe, expect, test } from "bun:test"
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { releasedRoadmapRounds } from "../src/roadmap"
import { setShellProfile, surfaceOf } from "../src/shell"
import { transferDeterministic } from "../src/transfer"
import { openExecutorCoordinator } from "../src/executor-coordinator"
import { constructPhaseFloor, readExecutorFollowUp, readExecutorPreview, readFormulationBaseInput } from "../src/executor-steps"
import { CONFIG_FILE } from "../src/config"
import { materializeIntentBundle, parseIntentBundle, resolveIntentBundle } from "../src/bundle"
import { saveProgress } from "../src/resume"
import { addTask } from "../src/task-add"
import { completePhase, establishRound, phaseLabel, readPhases, renderPhaseTodo, type PhaseUnit } from "../src/phases"
import { renderRoundBrief } from "../src/round-brief"
import { renderTaskIndex } from "../src/tasks"
import { reportForUserPath } from "../src/docpaths"
import { EOF_MARK } from "../src/doccheck"
import { captureRun } from "./fixtures/capture"
import { freshRepo, git } from "./fixtures/runner"
import { donePhase, landPhaseHandover, loopFixture, phaseHandover, taskDoc, type LoopFixture } from "./fixtures/loop"

const made: string[] = []
const fixtures: LoopFixture[] = []
afterEach(() => {
  for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true })
  for (const fixture of fixtures.splice(0)) rmSync(fixture.dir, { recursive: true, force: true })
})

// transferDeterministic's own capture (the fixture's run wraps the loop alone): the
// scrubbed switch layer and the terminal, the fixtures/capture.ts wrapper.
const capture = captureRun

// A service shell's surface, in the shape packages/auto-server's profile
// carries (plans/0318): the profile under which a hard-built channel shows
// — the default profile renders the historical wording, so a default-profile
// pin cannot tell a seam-routed line from a hand-built one.
const SERVER_SURFACE = {
  run: () => "the executor protocol (POST /projects/<p>/executor/claim — execute grants)",
  plan: () => "the plan operation (POST /projects/<p>/plan)",
  transfer: () => "the transfer operation (POST /projects/<p>/transfer)",
  tasks: () => "the task-add operation (POST /projects/<p>/tasks)",
  clarify: () => "the clarify operation (POST /projects/<p>/clarify)",
}

async function repo(): Promise<string> {
  const dir = await freshRepo()
  made.push(dir)
  await Bun.write(join(dir, ".gitignore"), ".auto/\ntmp/\n")
  await git(dir, "add", "-A")
  await git(dir, "commit", "-qm", "setup")
  return dir
}

const ANALYSIS = (lines: string[], clarified = true) =>
  ["# Project analysis", "", "## Analysis", "", "Two modules, one risk area.", "", "## Goals", "", "Ship the port with the protocol intact.", "", "## Project brief", "", "A faithful port.", "", "## Roadmap", "", ...lines, "", ...(clarified ? ["Clarified: yes"] : []), ""].join("\n")

// Complete every phase of a round the way the handover path would leave it
// (todo.md → done.md, the index ticked), plus the round-close needs — the
// report and the filled ## Close — so the round sits at transfer's shape 4.
async function completeRound(dir: string, phases: string): Promise<void> {
  await establishRound(dir, { phases, round: 1 })
  const state = (await readPhases(dir, 1))!
  for (const unit of state.phases) {
    const todo = join(dir, unit.dir, "todo.md")
    if (!existsSync(todo)) await Bun.write(todo, renderPhaseTodo(unit))
    expect(await completePhase(dir, unit, [])).toEqual([])
  }
  await Bun.write(join(dir, reportForUserPath(1)), ["# Round report", "", "The round's account for the person.", "", EOF_MARK, ""].join("\n"))
  const brief = join(dir, "docs/R-01/round.md")
  await Bun.write(brief, renderRoundBrief(1).replace("## Close", "## Close\n\n- Everything restated into the target's own docs; nothing accepted as lost."))
  await git(dir, "add", "-A")
  await git(dir, "commit", "-qm", "round complete")
}

// A phase whose task index lists one pending task — the nothing-to-advance
// state (execute work belongs to run).
async function pendingTaskPhase(dir: string, phases: string, phase: PhaseUnit): Promise<void> {
  await establishRound(dir, { phases, round: 1 })
  const index = join(dir, phase.dir, "tasks.md")
  await Bun.write(index, `${renderTaskIndex("R-01.P01", [])}- [ ] T-001 task T-001\n`)
  await mkdirSync(join(dir, "docs/T-001"), { recursive: true })
  await Bun.write(join(dir, "docs/T-001/todo.md"), taskDoc("T-001", "R-01.P01"))
  await git(dir, "add", "-A")
  await git(dir, "commit", "-qm", "phase setup")
}

// The re-work bundle's survey type, as `init --intent` materializes it.
const SURVEY_TYPE = ["# Survey", "", "Gate: human", "Phase-artifacts: survey.md", "", "## plan duties", "", "Inventory-level reading only.", "", "<!-- auto: eof -->", ""].join("\n")

// A survey phase whose work is done and whose survey.md records one open
// fork — the gate-held boundary state.
async function forkedSurvey(dir: string): Promise<void> {
  await mkdirSync(join(dir, ".opencode/auto/phases"), { recursive: true })
  await Bun.write(join(dir, ".opencode/auto/phases/survey.md"), SURVEY_TYPE)
  await establishRound(dir, { phases: "survey,implement", round: 1 })
  const state = (await readPhases(dir, 1))!
  const survey = state.phases[0]!
  const index = join(dir, survey.dir, "tasks.md")
  await Bun.write(index, `${renderTaskIndex("R-01.P01", [])}- [x] T-001 task T-001\n`)
  await mkdirSync(join(dir, "docs/T-001"), { recursive: true })
  await Bun.write(join(dir, "docs/T-001/done.md"), taskDoc("T-001", "R-01.P01"))
  await Bun.write(
    join(dir, survey.dir, "survey.md"),
    ["# Survey", "", "The reference's map.", "", "Fork: scope — the journal too; Recommend: the core only.", "", "<!-- auto: eof -->", ""].join("\n"),
  )
  await git(dir, "add", "-A")
  await git(dir, "commit", "-qm", "survey done, fork open")
}

describe("transfer: m mode and the project-start shapes (plans/0101 D2 shape 1, D8)", () => {
  test("m mode refuses: the plan/run shapes stand, no boundary vocabulary applies", async () => {
    const dir = await repo()
    const out = await capture(() => transferDeterministic(dir, { phases: "m" }))
    expect(out.code).toBe(1)
    expect(out.lines.some((line) => line.includes("transfer applies to phased projects"))).toBe(true)
    expect(out.lines.some((line) => line.includes("execute with opencode-auto run"))).toBe(true)
  })

  test("project start with no analysis: the stub opens, the guidance attaches, the stop names transfer", async () => {
    const dir = await repo()
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(0)
    expect(existsSync(join(dir, "docs/analysis.md"))).toBe(true)
    expect(out.lines.some((line) => line.includes("the project analysis is open"))).toBe(true)
    expect(out.lines.some((line) => line.includes("re-run: opencode-auto transfer"))).toBe(true)
    expect(existsSync(join(dir, "docs/R-01"))).toBe(false)
    // The AGENTS.md guidance state carries the phased rhythm (plans/0101
    // D7; the channel through the seam, plans/0318; the pull wording,
    // plans/0320): its next-lines name the transfer operation, never the
    // plan operation's.
    const agents = await Bun.file(join(dir, "AGENTS.md")).text()
    expect(agents).toContain(`written by ${surfaceOf().transfer()}`)
    expect(agents).toContain(`the next advance — ${surfaceOf().transfer()} — installs the approved brief`)
    expect(agents).toContain("The person brackets the boundaries, and the driver does nothing by push")
    expect(agents).not.toContain(`the next advance — ${surfaceOf().plan()} — installs`)
  })

  test("an unreleased analysis awaits the person (exit 2); grammar problems hold the release", async () => {
    const dir = await repo()
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 mt — port the core"], false))
    const awaiting = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(awaiting.code).toBe(2)
    expect(awaiting.lines.some((line) => line.includes("the project analysis awaits you"))).toBe(true)
    expect(existsSync(join(dir, "docs/R-01"))).toBe(false)
    // Grammar problems are their own hold (row 0b's shape).
    await Bun.write(join(dir, "docs/analysis.md"), ["# Project analysis", "", "no sections at all", "", "Clarified: yes", ""].join("\n"))
    const problems = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(problems.code).toBe(2)
    expect(problems.lines.some((line) => line.includes("problems that hold its release"))).toBe(true)
  })

  test("a released analysis installs the approved brief and establishes R-01 under the roadmap's line, stopping at the round-start gate naming transfer", async () => {
    const dir = await repo()
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 test,implement — port the core and its tests"]))
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(0)
    // The brief proposal installed verbatim (its own commit through the tree).
    const brief = await Bun.file(join(dir, ".opencode/auto/brief.md")).text()
    expect(brief).toContain("A faithful port.")
    // The roadmap's line ruled (D5): the sourced establishment line.
    expect(out.lines.some((line) => line.includes("✓ round R-01 established: P01-test, P02-implement — phases from the roadmap of docs/analysis.md"))).toBe(true)
    expect(out.lines.some((line) => line.includes('config default was "mt"'))).toBe(true)
    // The G1 stop names transfer's rhythm, and the setup stays uncommitted.
    expect(out.lines.some((line) => line.includes("then run: opencode-auto transfer"))).toBe(true)
    expect(out.lines.some((line) => line.includes("it constructs R-01.P01 test's plan task"))).toBe(true)
    expect((await git(dir, "status", "--porcelain")).trim()).not.toBe("")
    // No construction yet: the round-start commit sits between (one advance
    // per invocation; the construct is the next invocation's).
    expect(existsSync(join(dir, "docs/R-01/P01-test/tasks.md"))).toBe(false)
  })

  test("OPENCODE_AUTO_ANALYSIS=off degrades to direct establishment from config (D8)", async () => {
    const dir = await repo()
    // Planted through the capture fixture, never written by hand: the
    // fixture scrubs, plants for this run alone and restores — a hand-set
    // process.env inside the run callback survives the capture's finally and
    // leaks the off switch into later-loaded files (the pollution surfaced
    // running file subsets out of alphabetical order).
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }), { plant: { OPENCODE_AUTO_ANALYSIS: "off" } })
    expect(out.code).toBe(0)
    expect(existsSync(join(dir, "docs/analysis.md"))).toBe(false)
    expect(out.lines.some((line) => line.includes("✓ round R-01 established: P01-implement, P02-test"))).toBe(true)
    expect(out.lines.some((line) => line.includes("roadmap"))).toBe(false)
  })
})

describe("transfer: the phase-boundary refusals (plans/0101 D2)", () => {
  test("a survey with open forks refuses ahead of any session, naming survey.md, the forks and the release line", async () => {
    const dir = await repo()
    await forkedSurvey(dir)
    const out = await capture(() => transferDeterministic(dir, { phases: "survey,implement" }))
    expect(out.code).toBe(2)
    expect(out.lines.some((line) => line.includes("P01-survey Survey awaits your clarification"))).toBe(true)
    expect(out.lines.some((line) => line.includes("records 1 open Fork: line(s)"))).toBe(true)
    expect(out.lines.some((line) => line.includes("add `Clarified: yes` to release the phase"))).toBe(true)
    // The install promise conditioned on the proposal (plans/0207 D3,
    // 0165-188): this survey carries no `## Project brief` section, so the
    // release line says the phase completes and nothing installs — never a
    // promise the person will not see kept.
    expect(out.lines.some((line) => line.includes("the phase completes (this survey proposes no `## Project brief` section, so nothing installs — the brief stands as it is)"))).toBe(true)
    expect(out.lines.some((line) => line.includes("the approved `## Project brief` section is installed"))).toBe(false)
    // The reshape channel is the line's alone (plans/0137): covered or
    // config-governed alike, the held boundary names the roadmap line —
    // `amend --phases` is retired, the config key init-stamped machinery.
    expect(out.lines.some((line) => line.includes("to reshape the round from the findings: move or add its `R-01 <phases> — <goal>` line in docs/analysis.md"))).toBe(true)
    expect(out.lines.some((line) => line.includes("the round's unstarted phases re-derive when opencode-auto transfer"))).toBe(true)
    // No session ran: the handover document does not exist, the phase waits.
    expect(existsSync(join(dir, "docs/R-01/P01-survey/handover.md"))).toBe(false)
    expect(existsSync(join(dir, "docs/R-01/P01-survey/todo.md"))).toBe(true)
  })

  test("pending execute work refuses: nothing to advance, the answer names run", async () => {
    const dir = await repo()
    const state = await (async () => {
      await establishRound(dir, { phases: "implement", round: 1 })
      return (await readPhases(dir, 1))!
    })()
    await pendingTaskPhase(dir, "implement", state.phases[0]!)
    const out = await capture(() => transferDeterministic(dir, { phases: "implement" }))
    expect(out.code).toBe(2)
    expect(out.lines.some((line) => line.includes("nothing to advance: R-01.P01 implement still holds 1 pending task(s)"))).toBe(true)
    expect(out.lines.some((line) => line.includes("execute them first: opencode-auto run"))).toBe(true)
  })
})

describe("transfer: the round-open shape (plans/0101 D2 shape 4, D5)", () => {
  test("a closed round opens the next under the roadmap's line; a line-less roadmap is exhausted, a roadmap-less project falls back to config", async () => {
    // The roadmap names R-02: its line establishes.
    const dir = await repo()
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 mt — port the core", "- R-02 m — harden the port"]))
    await completeRound(dir, "mt")
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(0)
    expect(existsSync(join(dir, "docs/R-02/phases.md"))).toBe(true)
    expect(out.lines.some((line) => line.includes("✓ round R-02 established: P01-implement — phases from the roadmap of docs/analysis.md (R-02 line \"harden the port\"; config default was \"mt\")"))).toBe(true)
    expect(out.lines.some((line) => line.includes("then run: opencode-auto transfer"))).toBe(true)

    // The roadmap ends at R-01: the exhausted stop names the extend channel.
    const done = await repo()
    await Bun.write(join(done, "docs/analysis.md"), ANALYSIS(["- R-01 mt — port the core"]))
    await completeRound(done, "mt")
    const exhausted = await capture(() => transferDeterministic(done, { phases: "mt" }))
    expect(exhausted.code).toBe(0)
    expect(exhausted.lines.some((line) => line.includes("holds no line for round R-02"))).toBe(true)
    expect(exhausted.lines.some((line) => line.includes("extend ## Roadmap"))).toBe(true)
    expect(existsSync(join(done, "docs/R-02"))).toBe(false)
    expect(await releasedRoadmapRounds(done)).toBeDefined()

    // No analysis at all: config `phases` governs the next round (D5's
    // fallback), today's behavior.
    const configFlow = await repo()
    await completeRound(configFlow, "mt")
    const fallback = await capture(() => transferDeterministic(configFlow, { phases: "mtv" }))
    expect(fallback.code).toBe(0)
    expect(fallback.lines.some((line) => line.includes("✓ round R-02 established: P01-implement, P02-test, P03-acceptance"))).toBe(true)
  })

  test("a malformed next-round line holds transfer before setup, including an interrupted start", async () => {
    for (const interrupted of [false, true]) {
      const dir = await repo()
      const analysis = join(dir, "docs/analysis.md")
      const index = join(dir, "docs/R-02/phases.md")
      const malformed = "- R-02 mt mode:fix — harden the port"
      await Bun.write(analysis, ANALYSIS(["- R-01 mt — port the core", malformed]))
      await completeRound(dir, "mt")
      if (interrupted) mkdirSync(join(dir, "docs/R-02"))
      const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
      expect(out.code).toBe(2)
      expect(out.lines).toContain(`⏸ the roadmap of docs/analysis.md has a line for R-02 that does not parse: ${malformed}`)
      expect(out.lines.some((line) => line.includes("- R-02 <phases> mode <name> — <goal>"))).toBe(true)
      expect(existsSync(index)).toBe(false)

      await Bun.write(analysis, ANALYSIS(["- R-01 mt — port the core", "- R-02 mt mode fix — harden the port"]))
      await git(dir, "add", "docs/analysis.md")
      await git(dir, "commit", "-qm", "repair roadmap")
      expect((await capture(() => transferDeterministic(dir, { phases: "mt" }))).code).toBe(0)
      expect((await readPhases(dir, 2))?.mode).toBe("fix")
    }
  })

  test("the round-close checks gate the opening (exit 2 naming them, the ## Close fill the answer)", async () => {
    const dir = await repo()
    await completeRound(dir, "mt")
    // Unfill the close listing: the checks must hold R-02.
    const brief = join(dir, "docs/R-01/round.md")
    await Bun.write(brief, renderRoundBrief(1))
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", "unfill the close listing")
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(2)
    expect(out.lines.some((line) => line.includes("does not pass its round-close checks, so round R-02 cannot open yet"))).toBe(true)
    expect(out.lines.some((line) => line.includes("close listing"))).toBe(true)
    expect(existsSync(join(dir, "docs/R-02"))).toBe(false)
  })
})

describe("transfer: applying a phase boundary (plans/0101 D2 shapes 2/3)", () => {
  test("the boundary waits for distill, then applies the landed handover and constructs the next formulation", async () => {
    const dir = await repo()
    await Bun.write(join(dir, CONFIG_FILE), JSON.stringify({ phases: "mt" }))
    await establishRound(dir, { phases: "mt", round: 1 })
    const phase = (await readPhases(dir, 1))!.phases[0]!
    const handover = join(phase.dir, "handover.md")
    await Bun.write(join(dir, phase.dir, "tasks.md"), "- [x] T-001 task T-001\n")
    await Bun.write(join(dir, "docs/T-001/done.md"), taskDoc("T-001", "R-01.P01"))
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", "phase done")

    await saveProgress(dir, { task: "PLAN", at: 1, active: true, phase: { kind: "step", step: "phase-handover", unit: "R-01.P01" } })
    expect(await readExecutorPreview(dir)).toMatchObject({ kind: "wait", actor: "person" })
    const partial = "unfinished handover from the interrupted session"
    await Bun.write(join(dir, handover), partial)
    const dirty = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(dirty.code).toBe(2)
    expect(dirty.lines.join("\n")).toContain(handover)
    expect(await Bun.file(join(dir, handover)).text()).toBe(partial)
    expect(existsSync(join(dir, ".auto/progress.json"))).toBe(true)
    rmSync(join(dir, handover))

    const before = await git(dir, "rev-parse", "HEAD")
    const held = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(held.code).toBe(2)
    expect(held.lines.join("\n")).toContain('claim with kind "distill"')
    expect(await git(dir, "rev-parse", "HEAD")).toBe(before)
    expect(existsSync(join(dir, phase.dir, "done.md"))).toBe(false)

    expect(existsSync(join(dir, ".auto/progress.json"))).toBe(false)

    const coordinator = await openExecutorCoordinator(dir)
    try {
      const worker = { token: "distiller", channel: "solo" }
      const grant = await coordinator.claim(worker)
      if (grant.kind !== "distill") throw new Error(JSON.stringify(grant))
      expect(grant.handover).toBe(handover)
      await Bun.write(join(dir, grant.handover), phaseHandover(phase.dir))
      expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    } finally {
      await coordinator.close()
    }

    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(0)
    expect(existsSync(join(dir, phase.dir, "done.md"))).toBe(true)
    expect(out.lines.join("\n")).toContain("its todo is the review object")
    expect(await readExecutorPreview(dir)).toMatchObject({ kind: "formulate" })
    expect(await git(dir, "log", "--format=%B")).toContain("Auto-Stage: phase-transition")
    expect((await git(dir, "status", "--porcelain")).trim()).toBe("")
  })
})

// The reviewed plan task's seam (plans/0101 D3/D4): the strict roadmap-line
// failure transfer's establishment meets (the D5 pin plan's phased rows used
// to carry), the review stop's output — the records beside the todo, the
// round-brief duty of a stub round.md.
describe("transfer: the review gate and the rejected-edit channel (plans/0101 D3)", () => {
  test("a released roadmap line the project cannot establish fails exit 1 naming the line (D5)", async () => {
    const dir = await repo()
    await Bun.write(
      join(dir, "docs/analysis.md"),
      ANALYSIS(["- R-01 analysis,nonexistent,implement — port the core"]),
    )
    // The interrupted-start shape (the release gate checked the line against
    // the types of its day; the pack since stopped shipping one — the round
    // directory exists, the index is the missing piece): establishment meets
    // the line here, past the analysis branch.
    mkdirSync(join(dir, "docs/R-01"), { recursive: true })
    const out = await capture(() => transferDeterministic(dir, { phases: "am" }))
    expect(out.code).toBe(1)
    expect(out.lines.some((line) => line.includes('the roadmap of docs/analysis.md plans R-01 with "analysis,nonexistent,implement"'))).toBe(true)
    expect(out.lines.some((line) => line.includes("unknown phase type(s) nonexistent"))).toBe(true)
    // The remedy tail names what the line may need: the phase types (plans/0329
    // gave the mode's arm its own tail; this one is the phases arm's).
    expect(out.lines.some((line) => line.includes("fix the roadmap line (or the phase types it names), then re-run"))).toBe(true)
    expect(existsSync(join(dir, "docs/R-01/phases.md"))).toBe(false)
  })

  test("the fill of a stub round.md is absorbed by the re-run's reconstruct: the todo re-renders on the filled brief (the walkthrough's step)", async () => {
    const f = await loopFixture("mt")
    fixtures.push(f)
    await establishRound(f.dir, { phases: "mt" })
    await f.commit("round setup")
    // P01's work stands done at its clean end (seeded — the task loop
    // retired, plans/0314); the advance constructs P02's plan task —
    // round.md still the stub the whole way.
    await donePhase(f, await f.phase(0), ["T-001", "T-002"])
    await landPhaseHandover(f, await f.phase(0))
    const advanced = await capture(() => transferDeterministic(f.dir, { phases: "mt" }))
    expect(advanced.code).toBe(0)
    expect(advanced.lines.some((line) => line.includes("its todo is the review object"))).toBe(true)
    expect(advanced.lines.some((line) => line.includes("driver-owned, fix its inputs, never the todo"))).toBe(true)
    // The stub-brief duty is plan's refusal (plan.test.ts's stub-round row):
    // the advance constructs and stops, and a charter-less construct writes
    // no prompt-audit records — the records line stays quiet beside the todo.
    expect(existsSync(join(f.dir, "docs/R-01/prompt-audit.md"))).toBe(false)
    expect(advanced.lines.some((line) => line.includes("the construction's records sit beside it"))).toBe(false)
    // The person fills the round brief: the reconstruct absorbs it — the
    // todo re-renders (a new floor).
    writeFileSync(
      join(f.dir, "docs/R-01/round.md"),
      renderRoundBrief(1).replace("## Goal", "## Goal\n\nPort the core; the journal deferred."),
    )
    await f.commit("fill the round brief")
    const reconstructed = await capture(() => transferDeterministic(f.dir, { phases: "mt" }))
    expect(reconstructed.code).toBe(0)
    expect(reconstructed.lines.some((line) => line.includes("its todo is the review object"))).toBe(true)
    expect(reconstructed.lines).toContain("✓ reconstructed the formulation floor after policy changes in round")
    // The reconstruct is rewrite-on-diff: the moved floor lands on its own
    // construction commit (the standing unit is reported "current" either
    // way — the word names the unit, never a kept text).
    expect((await f.git("log", "--format=%s")).split("\n").filter((subject) => subject === "PLAN formulate P02-test Testing")).toHaveLength(2)
    // The re-rendered todo carries the filled brief's goal (the construct
    // reads round.md), its id the index's pending formulation line.
    const index = (await Bun.file(join(f.dir, "docs/R-01/P02-test/tasks.md")).text()).trim().split("\n")
    const pending = index.filter((line) => /^- \[ \] T-\d+/.test(line))
    expect(pending).toHaveLength(1)
    const id = /^- \[ \] (T-\d+)/.exec(pending[0]!)![1]!
    const todo = await Bun.file(join(f.dir, "docs", id, "todo.md")).text()
    expect(todo).toContain("Port the core; the journal deferred.")
  })
})

// The review seam's hand-added state (plans/0205 D1/D2, enacting S08-01 and
// S08-09): `plan --new-task` beside a reviewed formulation todo is the one
// supported way to add work at the stop (plans/0101 stage C widened every
// dispatch predicate to it) — the constructor's recognition, the todo's
// teaching and the numbering all absorb it, and the person's task survives.
// The dispatch half (the session's collect over the prefix) is the executor
// formulate grant's: executor-formulate.test.ts pins it there.
describe("transfer: the review seam beside a hand-added task (plans/0205)", () => {
  // The walkthrough's fixed half: P01 done at its boundary, the advance to
  // P02's review stop, add the person's task, fill the round brief (the
  // probe's two edits — the brief changes the floor, so the reconstruct path
  // runs on top of the added row).
  const setup = async (): Promise<{ f: LoopFixture; test: PhaseUnit; todoId: string }> => {
    const f = await loopFixture("mt")
    fixtures.push(f)
    await establishRound(f.dir, { phases: "mt" })
    await f.commit("round setup")
    // P01's two tasks done (the formulation unit and the task it planned) —
    // the state the task loop left at the boundary, seeded (plans/0314).
    await donePhase(f, await f.phase(0), ["T-001", "T-002"])
    await landPhaseHandover(f, await f.phase(0))
    const advanced = await capture(() => transferDeterministic(f.dir, { phases: "mt" }))
    expect(advanced.code).toBe(0)
    expect(advanced.lines.some((line) => line.includes("its todo is the review object"))).toBe(true)
    const test = await f.phase(1)
    const added = await addTask(f.dir, test, "the person's hand-added task")
    expect(added.type === "added" && added.id).toBe("T-004")
    // The person sharpens their task's Goal — the write the dispatch must
    // never destroy.
    const personTodo = join(f.dir, "docs/T-004/todo.md")
    writeFileSync(personTodo, (await Bun.file(personTodo).text()).replace("## Goal", "## Goal\n\nPERSON-WRITTEN GOAL: keep the legacy journal format."))
    writeFileSync(join(f.dir, "docs/R-01/round.md"), renderRoundBrief(1).replace("## Goal", "## Goal\n\nPort the core; the journal deferred."))
    await f.commit("the person adds a task at the review stop")
    const rows = (await Bun.file(join(f.dir, test.dir, "tasks.md")).text()).trim().split("\n")
    const todoId = /^- \[ \] (T-\d+) Formulate /.exec(rows.find((line) => line.includes("Formulate the Testing tasks"))!)![1]!
    return { f, test, todoId }
  }

  test("the reconstruct rewrites the todo beside the added row and teaches the numbering past it; the person's task stands", async () => {
    const { f, test, todoId } = await setup()
    // S08-01: the reconstruct absorbs the state — exit 0 at the review stop
    // (pre-fix: exit 2, "lists work beyond the formulation task", and plan
    // pointing back at transfer — no command out).
    const reconstructed = await capture(() => transferDeterministic(f.dir, { phases: "mt" }))
    expect(reconstructed.code).toBe(0)
    expect(reconstructed.lines.some((line) => line.includes("its todo is the review object"))).toBe(true)
    const index = await Bun.file(join(f.dir, test.dir, "tasks.md")).text()
    expect(index).toContain(`- [ ] ${todoId} Formulate the Testing tasks`)
    expect(index).toContain("- [ ] T-004 the person's hand-added task")
    // S08-09's teaching half: the re-rendered todo names the person's task
    // as the fixed prefix and teaches the numbering past it (pre-fix: the
    // stale todo taught "from T-004" — the collision).
    const todo = await Bun.file(join(f.dir, "docs", todoId, "todo.md")).text()
    expect(todo).toContain("## Input: pre-existing tasks of this phase (fixed prefix)")
    expect(todo).toContain("- [pending] T-004: the person's hand-added task")
    expect(todo).toContain("increment continuously from T-005")
    expect(todo).toContain(`Prefix: T-004`)
    expect(todo).toMatch(/^Floor-Digest: [0-9a-f]{16}$/m)
    // The person's document and row survive the reconstruct untouched.
    expect(await Bun.file(join(f.dir, "docs/T-004/todo.md")).text()).toContain("PERSON-WRITTEN GOAL")
  })
})
// phase with no directory work and no planning yet — is reshaping state the
// person reshapes at a review moment and the next advance applies ahead of the
// construction, on the driver's own commit; started and ticked phases are
// immutable (the sync's guards); and the one reshape channel is the roadmap
// line (plans/0137 — `amend --phases` retired, the tests passing the value
// through transferDeterministic's opt the driver-internal seam the moved line feeds).
describe("transfer: the re-derivable tail (plans/0101 D6)", () => {
  test("the boundary advance re-derives the unstarted tail before constructing: the amended value applies on the driver's own commit, the ticked prefix untouched", async () => {
    const f = await loopFixture("mt")
    fixtures.push(f)
    await establishRound(f.dir, { phases: "mt", round: 1 })
    await f.commit("round setup")
    // P01's work stands done at its boundary (seeded — the task loop
    // retired, plans/0314) — the review moment the person amends at (the
    // shell's amend wrote the new config value; the hold admitted it here).
    await donePhase(f, await f.phase(0), ["T-001", "T-002"])
    const phase = await f.phase(0)
    await Bun.write(join(f.dir, phase.dir, "handover.md"), phaseHandover(phase.dir))
    await f.commit("distill handover")
    // The advance under the amended value ("mv": the tail's test phase
    // becomes acceptance): the re-derivation replaces the unstarted tail,
    // commits the rewrite on its own commit, and the construction that
    // follows builds on the rewritten index in the same invocation.
    const advanced = await capture(() => transferDeterministic(f.dir, { phases: "mv" }))
    expect(advanced.code).toBe(0)
    expect(advanced.lines.some((line) => line.includes("✓ unstarted tail of round R-01 re-derived to config phases (P02-test → P02-acceptance)"))).toBe(true)
    expect(advanced.lines.some((line) => line.includes("started phases are untouched, the rewrite the driver's own commit"))).toBe(true)
    expect(await Bun.file(join(f.dir, "docs/R-01/phases.md")).text()).toContain("- [x] P01 implement\n- [ ] P02 acceptance\n")
    expect(existsSync(join(f.dir, "docs/R-01/P02-test"))).toBe(false)
    expect(existsSync(join(f.dir, "docs/R-01/P02-acceptance/tasks.md"))).toBe(true)
    expect(advanced.lines.some((line) => line.includes("its todo is the review object"))).toBe(true)
    expect(await f.git("log", "--format=%s")).toContain("PLAN resync R-01 tail to config phases (P02-test → P02-acceptance)")
    expect((await f.git("status", "--porcelain")).trim()).toBe("")
    // The plain re-run under the same value keeps the landed todo (the
    // digest-keep, plans/0097 D6): no re-derivation — the index and the
    // value agree — and no new construction.
    const kept = await capture(() => transferDeterministic(f.dir, { phases: "mv" }))
    expect(kept.code).toBe(0)
    expect(kept.lines.some((line) => line.includes("re-derived"))).toBe(false)
    expect(kept.lines.some((line) => line.includes("current: its todo is the review object"))).toBe(true)
    // The review stop admits a further reshape (the person moving the line
    // again), and the next advance extends the tail past the
    // ticked prefix — the floor's report duty moving to the round's new last
    // phase, the construction re-rendering for review.
    const extended = await capture(() => transferDeterministic(f.dir, { phases: "mvk" }))
    expect(extended.code).toBe(0)
    expect(extended.lines.some((line) => line.includes("✓ unstarted tail of round R-01 re-derived to config phases (+ P03-knowledge)"))).toBe(true)
    expect(await Bun.file(join(f.dir, "docs/R-01/phases.md")).text()).toContain("- [x] P01 implement\n- [ ] P02 acceptance\n- [ ] P03 knowledge\n")
    expect(extended.lines.some((line) => line.includes("its todo is the review object"))).toBe(true)
    expect((await f.git("status", "--porcelain")).trim()).toBe("")
  })

  test("the phase-sync commit takes its own write surface: the drift's paths alone, the person's dirt left for the clean gate (0207 D1, 0165-013)", async () => {
    const dir = await repo()
    const state = await (async () => {
      await establishRound(dir, { phases: "implement", round: 1 })
      return (await readPhases(dir, 1))!
    })()
    await pendingTaskPhase(dir, "implement", state.phases[0]!)
    // Uncommitted person dirt beside the drift the advance applies: the
    // phase-sync commit must take the index and the tail's directories
    // alone — pre-0207 its pathspec-less add -A folded the dirt into `PLAN
    // resync …`.
    await Bun.write(join(dir, "src-main.ts"), "half-done\n")
    const out = await capture(() => transferDeterministic(dir, { phases: "implement,analysis" }))
    expect(out.code).toBe(2)
    expect(out.lines.some((line) => line.includes("✓ unstarted tail of round R-01 re-derived to config phases (+ P02-analysis)"))).toBe(true)
    expect(await git(dir, "log", "--format=%s")).toContain("PLAN resync R-01 tail to config phases (+ P02-analysis)")
    const resyncFiles = (await git(dir, "show", "--name-only", "--format=", "HEAD")).trim().split("\n")
    expect(resyncFiles).toContain("docs/R-01/phases.md")
    expect(resyncFiles).toContain("docs/R-01/P02-analysis/todo.md")
    expect(resyncFiles.some((file) => file === "src-main.ts")).toBe(false)
    // The dirt stays the person's, still uncommitted.
    expect((await git(dir, "status", "--porcelain")).trim()).toBe("?? src-main.ts")
  })

  test("mid-phase re-derives first (0206 D3), then refuses naming run — the apply is the advance's in every state", async () => {
    const dir = await repo()
    const state = await (async () => {
      await establishRound(dir, { phases: "implement", round: 1 })
      return (await readPhases(dir, 1))!
    })()
    await pendingTaskPhase(dir, "implement", state.phases[0]!)
    // A reshaping value arriving mid-phase (a moved roadmap line — the
    // person's document has no hold): the advance applies it on its own
    // commit before its refusal — plan no longer re-syncs (0206 D2), so
    // this arm is the mid-phase run restart's only exit; the refusal that
    // follows names run, and that run starts, the drift cleared.
    const out = await capture(() => transferDeterministic(dir, { phases: "implement,analysis" }))
    expect(out.code).toBe(2)
    expect(out.lines.some((line) => line.includes("✓ unstarted tail of round R-01 re-derived to config phases (+ P02-analysis)"))).toBe(true)
    expect(out.lines.some((line) => line.includes("nothing to advance: R-01.P01 implement still holds 1 pending task(s)"))).toBe(true)
    expect(await Bun.file(join(dir, "docs/R-01/phases.md")).text()).toContain("- [ ] P02 analysis")
    expect(await git(dir, "log", "--format=%s")).toContain("PLAN resync R-01 tail to config phases (+ P02-analysis)")
    expect((await git(dir, "status", "--porcelain")).trim()).toBe("")
    // The plain re-run without a further move: no drift, nothing re-derived,
    // the refusal byte-identical (the P10 floor — a mid-phase transfer that
    // always existed writes nothing).
    const again = await capture(() => transferDeterministic(dir, { phases: "implement,analysis" }))
    expect(again.code).toBe(2)
    expect(again.lines.some((line) => line.includes("re-derived"))).toBe(false)
    expect(again.lines.some((line) => line.includes("nothing to advance: R-01.P01 implement still holds 1 pending task(s)"))).toBe(true)
  })

  test("started and ticked phases are immutable: a moved roadmap line that would drop them fails naming them, nothing written", async () => {
    // P01 ticked the way the handover path leaves it, P02's planning started
    // (its task done, the handover route) — both guards of the sync surface
    // through the re-derivation, the released roadmap line the moved
    // authority (the person's document, no hold on it).
    const dir = await repo()
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 mt — port the core"]))
    await establishRound(dir, { phases: "mt", round: 1 })
    const state = (await readPhases(dir, 1))!
    await Bun.write(join(dir, state.phases[0]!.dir, "tasks.md"), "- [x] T-001 task T-001\n")
    await mkdirSync(join(dir, "docs/T-001"), { recursive: true })
    await Bun.write(join(dir, "docs/T-001/done.md"), taskDoc("T-001", "R-01.P01"))
    expect(await completePhase(dir, state.phases[0]!, [])).toEqual([])
    await Bun.write(join(dir, state.phases[1]!.dir, "tasks.md"), "- [x] T-002 task T-002\n")
    await mkdirSync(join(dir, "docs/T-002"), { recursive: true })
    await Bun.write(join(dir, "docs/T-002/done.md"), taskDoc("T-002", "R-01.P02"))
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", "P01 closed, P02 done")
    // The moved line drops the ticked P01: refused (the sync's guard), the
    // index untouched.
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 test,implement — port the core"]))
    const dropped = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(dropped.code).toBe(1)
    expect(dropped.lines.some((line) => line.includes('phase flow blocked: phases "test,implement" would drop the completed phase docs/R-01/P01-implement/'))).toBe(true)
    expect(await Bun.file(join(dir, "docs/R-01/phases.md")).text()).toContain("- [x] P01 implement")
    // A line that keeps the prefix but drops the started P02 (its directory
    // holds work — the task index planning wrote): refused the same way, the
    // refusal surfacing through the drift check's own guards.
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 implement,analysis — port the core"]))
    const started = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(started.code).toBe(1)
    expect(started.lines.some((line) => line.includes('phase flow blocked: phases "implement,analysis" would drop docs/R-01/P02-test/'))).toBe(true)
    expect(started.lines.some((line) => line.includes("it already holds work (tasks.md)"))).toBe(true)
    expect(existsSync(join(dir, "docs/R-01/P02-test"))).toBe(true)
  })
})

describe("transfer: the round-brief proposal channel (plans/0115)", () => {
  const BRIEFS = "\n## Round briefs\n\n### R-01\n\nPort the core with the retry ladder intact.\n\n- Acceptance: the e2e suite passes on the ported core.\n"

  // The project-start shape over a repo whose gitignore ignores AGENTS.md
  // (the real init's set): the continuation's round-start commit must carry
  // the setup, not the guidance render.
  async function cleanRepo(): Promise<string> {
    const dir = await repo()
    await Bun.write(join(dir, ".gitignore"), ".auto/\ntmp/\n/AGENTS.md\n")
    await mkdirSync(join(dir, ".opencode/agent"), { recursive: true })
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", "ignore the render")
    return dir
  }

  for (const round of ["R-01", "R-02"]) {
    test(`a released ${round} proposal continues through deterministic transfer to a pull grant`, async () => {
      const dir = await cleanRepo()
      await Bun.write(join(dir, CONFIG_FILE), JSON.stringify({ phases: "mt" }))
      if (round === "R-02") await completeRound(dir, "mt")
      const roadmap = ["- R-01 mt — port the core", "- R-02 mt — verify the port"]
      await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(roadmap) + BRIEFS.replace("### R-01", `### ${round}`))
      await git(dir, "add", "-A")
      await git(dir, "commit", "-qm", `release the ${round} proposal`)

      const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
      expect(out.code).toBe(0)
      expect(out.lines.some(line => line.includes("claimable formulate work"))).toBe(true)
      expect(await readExecutorPreview(dir)).toMatchObject({ kind: "formulate", phase: `${round}.P01` })
      expect(await Bun.file(join(dir, "docs", round, "round.md")).text()).toContain("Port the core with the retry ladder intact.")
      expect((await git(dir, "status", "--porcelain")).trim()).toBe("")
    })
  }

  test("a released proposal passes the round-start gate: installed verbatim on the driver's round-start commit, the construct follows in the same invocation", async () => {
    const dir = await cleanRepo()
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 mt — port the core"]) + BRIEFS)
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(0)
    // Established under the roadmap's line; the gate is skipped and named.
    expect(out.lines.some((line) => line.includes("✓ round R-01 established: P01-implement, P02-test — phases from the roadmap of docs/analysis.md"))).toBe(true)
    expect(out.lines.some((line) => line.includes("installs verbatim — the round-start gate passes (your release was its review)"))).toBe(true)
    expect(out.lines.some((line) => line.includes("round-start gate: review the round setup"))).toBe(false)
    // The install landed inside the continuation, its own commit.
    expect(out.lines.some((line) => line.includes("✓ round brief installed verbatim: docs/analysis.md `### R-01` → docs/R-01/round.md (the round-start commit; your release approved it)"))).toBe(true)
    // The same invocation continued into the construction and stopped at the
    // review seam — the release invocation advances to the next person gate.
    expect(out.lines.some((line) => line.includes("its todo is the review object"))).toBe(true)
    // round.md carries the proposal verbatim under the title, the Close stub
    // in place by construction.
    const round = await Bun.file(join(dir, "docs/R-01/round.md")).text()
    expect(round).toContain("Port the core with the retry ladder intact.")
    expect(round).toContain("- Acceptance: the e2e suite passes on the ported core.")
    expect(round).toContain("## Close")
    expect(round.startsWith("# Round R-01\n")).toBe(true)
    // The tree is clean — the driver's round-start commit swept the setup
    // (the gate's person commit replaced by the release mark) — and the
    // construct's todo landed after it.
    expect((await git(dir, "status", "--porcelain")).trim()).toBe("")
    const subjects = (await git(dir, "log", "--format=%s")).split("\n")
    expect(subjects).toContain("PLAN start R-01 (round brief installed from docs/analysis.md)")
    expect(subjects.some((subject) => subject.startsWith("PLAN formulate"))).toBe(true)
  })

  test("a sectioned proposal installs whole — its sub-headings are body, the verbatim line true of it (0209 D1, 0165-016)", async () => {
    const dir = await cleanRepo()
    // The stub's own invited shape: the proposal structured like the round.md
    // it becomes, `####` sections under the head. Pre-0209 the first
    // sub-heading ended the subsection — the release held the proposal as
    // "holds no content" (a proposal opening with a sub-heading), or the body
    // before the first sub-heading installed with the rest dropped while the
    // success line said "installed verbatim".
    const SECTIONED = [
      "\n## Round briefs\n",
      "\n### R-01\n",
      "\n#### Goal\n",
      "\nPort the core with the retry ladder intact.\n",
      "\n#### Acceptance criteria\n",
      "\n- the e2e suite passes on the ported core\n",
      "\n#### Release criteria\n",
      "\nNo process reference in the deliverable.\n",
    ].join("")
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 mt — port the core"]) + SECTIONED)
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(0)
    expect(out.lines.some((line) => line.includes("✓ round brief installed verbatim: docs/analysis.md `### R-01` → docs/R-01/round.md (the round-start commit; your release approved it)"))).toBe(true)
    expect(out.lines.some((line) => line.includes("its todo is the review object"))).toBe(true)
    // The installed round.md carries every section verbatim under the title,
    // the Close stub in place by construction.
    const round = await Bun.file(join(dir, "docs/R-01/round.md")).text()
    expect(round.startsWith("# Round R-01\n")).toBe(true)
    expect(round).toContain("#### Goal")
    expect(round).toContain("Port the core with the retry ladder intact.")
    expect(round).toContain("#### Acceptance criteria")
    expect(round).toContain("- the e2e suite passes on the ported core")
    expect(round).toContain("#### Release criteria")
    expect(round).toContain("No process reference in the deliverable.")
    expect(round).toContain("## Close")
  })

  test("the release consumptions commit their own write surface: the person's uncommitted dirt never rides the brief install or the round-start commit (0207 D1, 0165-013)", async () => {
    const dir = await cleanRepo()
    // The person's in-flight work beside the release: a half-done edit and a
    // private scratch file, both uncommitted when the advance consumes the
    // released analysis — pre-0207 both landed unlisted in `PLAN brief
    // install` (the pathspec-less add -A), and the clean gate never saw
    // them.
    await Bun.write(join(dir, "src/main.ts"), "fn main() {}\n")
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", "the person's working file")
    await Bun.write(join(dir, "src/main.ts"), "fn main() { /* half-done */ }\n")
    await Bun.write(join(dir, "notes-private.txt"), "scratch\n")
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 mt — port the core"]) + BRIEFS)
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    // The continuation commits the released inputs before construction
    // checks the remaining worktree changes.
    expect(out.code).toBe(2)
    expect(out.lines.some((line) => line.includes("installs verbatim — the round-start gate passes (your release was its review)"))).toBe(true)
    const refusal = out.lines.find((line) => line.includes("the repository state cannot host the formulation construction"))
    expect(refusal).toContain("src/main.ts")
    expect(refusal).toContain("notes-private.txt")
    // The brief install carries the brief and its approved source document
    // alone — the release's evidence, never the person's work.
    const briefFiles = (await git(dir, "show", "--name-only", "--format=", "HEAD~1")).trim().split("\n")
    expect(briefFiles).toEqual([".opencode/auto/brief.md", "docs/analysis.md"])
    // The round-start commit carries the establishment's write surface (the
    // round directory) alone.
    const startFiles = (await git(dir, "show", "--name-only", "--format=", "HEAD")).trim().split("\n")
    expect(startFiles.every((file) => file === "docs/R-01" || file.startsWith("docs/R-01/"))).toBe(true)
    // The dirt is untouched in the worktree, the person's own to commit.
    const status = await git(dir, "status", "--porcelain")
    expect(status).toContain("src/main.ts")
    expect(status).toContain("notes-private.txt")
  })

  test("the floor stands: a released analysis without proposals keeps today's gate stop and the uncommitted setup", async () => {
    const dir = await cleanRepo()
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 mt — port the core"]))
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(0)
    expect(out.lines.some((line) => line.includes("round-start gate): review the round setup, fill in docs/R-01/round.md"))).toBe(true)
    expect(out.lines.some((line) => line.includes("round brief installed verbatim"))).toBe(false)
    expect((await git(dir, "status", "--porcelain")).trim()).not.toBe("")
    // An unreleased proposal is not the person's decision yet: on a fresh
    // project the release gate holds it with everything else.
    const held = await cleanRepo()
    await Bun.write(join(held, "docs/analysis.md"), ANALYSIS(["- R-01 mt — port the core"], false) + BRIEFS)
    const awaiting = await capture(() => transferDeterministic(held, { phases: "mt" }))
    expect(awaiting.code).toBe(2)
    expect(awaiting.lines.some((line) => line.includes("the project analysis awaits you"))).toBe(true)
    expect(existsSync(join(held, "docs/R-01"))).toBe(false)
  })

  test("the held gate's proposal-later path: a `### R-01` drafted into the released analysis after the gate installs at the next advance", async () => {
    const dir = await cleanRepo()
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 mt — port the core"]))
    const gate = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(gate.lines.some((line) => line.includes("round-start gate"))).toBe(true)
    // The person commits the stub setup, then drafts the proposal into the
    // living document (no new release mark needed — the moved-line rule).
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", "round start")
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 mt — port the core"]) + BRIEFS)
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", "draft the round brief proposal")
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(0)
    expect(out.lines.some((line) => line.includes("✓ round brief installed verbatim: docs/analysis.md `### R-01` → docs/R-01/round.md"))).toBe(true)
    expect(out.lines.some((line) => line.includes("its todo is the review object"))).toBe(true)
    const round = await Bun.file(join(dir, "docs/R-01/round.md")).text()
    expect(round).toContain("retry ladder")
    expect(round).toContain("## Close")
  })

  test("a filled round.md stands: the released proposal is never installed over the person's writing", async () => {
    const dir = await cleanRepo()
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 mt — port the core"]))
    await capture(() => transferDeterministic(dir, { phases: "mt" }))
    await Bun.write(join(dir, "docs/R-01/round.md"), renderRoundBrief(1).replace("## Goal", "## Goal\n\nThe person's own goal for the round."))
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", "hand-written brief")
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 mt — port the core"]) + BRIEFS)
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", "proposal drafted later")
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(0)
    expect(out.lines.some((line) => line.includes("round brief installed verbatim"))).toBe(false)
    const round = await Bun.file(join(dir, "docs/R-01/round.md")).text()
    expect(round).toContain("The person's own goal for the round.")
    expect(round).not.toContain("retry ladder")
    // The person's brief is the construct's input: the advance proceeds.
    expect(out.lines.some((line) => line.includes("its todo is the review object"))).toBe(true)
  })
})

describe("transfer: the open round (plans/0243 B — establish, absorb, close)", () => {
  const OPEN_LINE = "- R-01 open — absorb fixes and small features"
  // The proposal re-words its line's goal, so it carries the ask-vs-charter
  // block (plans/0244 D6) — the establishment's analysisGate holds a
  // divergent proposal without it.
  const BRIEFS =
    "\n## Round briefs\n\n### R-01\n\nKeep the shipped tool healthy.\n\n- Acceptance: the reported issues stay fixed.\n\n#### Ask vs charter\n\nThe line asks fixes and small features absorbed; this charter holds the health bar —\nthe reported issues stay fixed, small features land as they are asked for.\n"

  async function openRepo(line: string = OPEN_LINE): Promise<string> {
    const dir = await repo()
    // The clean-gate shape of the 0115 suite: AGENTS.md local-only.
    await Bun.write(join(dir, ".gitignore"), ".auto/\ntmp/\n/AGENTS.md\n")
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", "ignore the block")
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS([line]))
    return dir
  }

  async function commitAll(dir: string, message: string) {
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", message)
  }

  // Mark a task done the way a run's close-out would leave it (done.md, the
  // index line ticked), and commit — the state past a first fix's run.
  async function doneTask(dir: string) {
    const state = (await readPhases(dir, 1))!
    const phase = state.phases[0]!
    await addTask(dir, phase, "fix the login crash")
    const index = join(dir, phase.dir, "tasks.md")
    await Bun.write(index, (await Bun.file(index).text()).replace("- [ ] T-001", "- [x] T-001"))
    rmSync(join(dir, "docs/T-001/todo.md"))
    await Bun.write(join(dir, "docs/T-001/done.md"), taskDoc("T-001", "R-01.P01"))
    await commitAll(dir, "task done")
  }

  // Fill the round brief's ## Close — the person's close intent.
  async function fillClose(dir: string) {
    const brief = join(dir, "docs/R-01/round.md")
    const text = await Bun.file(brief).text()
    await Bun.write(brief, `${text.split("## Close")[0]!}## Close\n\n- The fixes are restated in the target's own docs; nothing accepted as lost.\n`)
  }

  test("an open line establishes the light round: the Kind index, the pre-seeded brief, the open G1 channels", async () => {
    const dir = await openRepo()
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(0)
    expect(await Bun.file(join(dir, "docs/R-01/phases.md")).text()).toContain("Kind: open\n")
    expect((await readPhases(dir, 1))!.phases.map(phaseLabel)).toEqual(["P01-implement"])
    // The pre-seeded brief carries the line's goal as its Goal.
    expect(await Bun.file(join(dir, "docs/R-01/round.md")).text()).toContain("## Goal\n\nabsorb fixes and small features")
    // The sourced suffix names the kind; the G1 next teaches the open
    // channels, never a construction.
    expect(out.lines.some((line) => line.includes("✓ round R-01 established: P01-implement — open round from the roadmap of docs/analysis.md (R-01 line \"absorb fixes and small features\"; the kind establishes its single implement phase; config default was \"mt\")"))).toBe(true)
    expect(out.lines.some((line) => line.includes("next (round-start gate): review the round setup and the pre-seeded docs/R-01/round.md"))).toBe(true)
    expect(out.lines.some((line) => line.includes("the round stays open until you fill its ## Close"))).toBe(true)
    expect(out.lines.some((line) => line.includes("it constructs"))).toBe(false)
    // The AGENTS.md guidance state is the open variant.
    expect(await Bun.file(join(dir, "AGENTS.md")).text()).toContain("round-start gate, an open round")
    // The setup stays uncommitted (the G1 review is the person's commit).
    expect((await git(dir, "status", "--porcelain")).trim()).not.toBe("")
  })

  // The mode slot (plans/0329, plans/0321 Stage A1): a line may name the
  // round's mode after its phases value — judged at the release and again at
  // the establishment, so a mode removed since the release meets the released
  // document strictly, naming the line; a registered one moves nothing the
  // establishment writes but the record (plans/0321 Stage A2, plans/0330):
  // the index's write-once `Mode:` line beside `Kind:`, the stop naming it.
  test("a line's mode the project cannot load fails the establishment exit 1 naming the line and the mode — nothing of the round is written", async () => {
    const line = "- R-01 open mode gone-since — absorb fixes and small features"
    const dir = await openRepo(line)
    // The release gate judges the slot first: the document is unreleased here.
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS([line], false))
    const held = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(held.code).toBe(2)
    expect(held.lines.some((line) => line.includes('names mode "gone-since", which is not a registered mode (known modes: migrate, debug, fix, fork, pr)'))).toBe(true)
    expect(existsSync(join(dir, "docs/R-01"))).toBe(false)
    // Released by hand, the round directory standing without its index: the
    // interrupted-start shape, where the establishment meets the line past
    // the gate — the refusal names the line's round and its mode, and its own
    // remedy.
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS([line]))
    mkdirSync(join(dir, "docs/R-01"), { recursive: true })
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(1)
    expect(
      out.lines.some((line) =>
        line.includes('the roadmap of docs/analysis.md names mode "gone-since" for R-01, which this project cannot load: not a registered mode (known: migrate, debug, fix, fork, pr)'),
      ),
    ).toBe(true)
    expect(out.lines.some((line) => line.includes("fix the roadmap line (or the mode it names), then re-run"))).toBe(true)
    expect(existsSync(join(dir, "docs/R-01/phases.md"))).toBe(false)
  })

  test("a registered mode on the line establishes the round exactly as the same line without it but for one line — the slot judged, recorded once in the round's index beside Kind, the stop naming the record", async () => {
    const dir = await openRepo("- R-01 open mode fix — absorb fixes and small features")
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(0)
    // The record: the write-once `Mode:` line directly under the title, after
    // the Kind line — the line's declaration as the establishment read it.
    const index = await Bun.file(join(dir, "docs/R-01/phases.md")).text()
    expect(index.startsWith("# Phases (R-01)\nKind: open\nMode: fix\n\n")).toBe(true)
    expect(index.split("\n").filter((line) => line.startsWith("Mode:"))).toEqual(["Mode: fix"])
    expect((await readPhases(dir, 1))!.mode).toBe("fix")
    expect((await readPhases(dir, 1))!.phases.map(phaseLabel)).toEqual(["P01-implement"])
    expect(await Bun.file(join(dir, "docs/R-01/round.md")).text()).toContain("## Goal\n\nabsorb fixes and small features")
    // The sourced suffix names the line's mode and where the round reads it.
    expect(
      out.lines.some((line) =>
        line.includes(
          "✓ round R-01 established: P01-implement — open round from the roadmap of docs/analysis.md (R-01 line \"absorb fixes and small features\"; the kind establishes its single implement phase; the line names mode \"fix\" — recorded in the round's index, and the round renders under it; config default was \"mt\")",
        ),
      ),
    ).toBe(true)
  })

  // The floor (plans/0321 Stage A, P10): a line naming no mode writes no
  // record — every establishment's index byte-identical to the pre-record
  // one, on either kind of line — and an uncovered round reads no roadmap at
  // all. An index carrying no record reads the standing mode.
  test("a line naming no mode writes no record — the index byte-identical, on an open line and a phased one; an uncovered round likewise", async () => {
    const open = await openRepo()
    expect((await capture(() => transferDeterministic(open, { phases: "mt" }))).code).toBe(0)
    const openIndex = await Bun.file(join(open, "docs/R-01/phases.md")).text()
    expect(openIndex.startsWith("# Phases (R-01)\nKind: open\n\n")).toBe(true)
    expect(openIndex).not.toContain("Mode:")
    expect((await readPhases(open, 1))!.mode).toBeUndefined()
    const phased = await openRepo("- R-01 m — port the core")
    expect((await capture(() => transferDeterministic(phased, { phases: "mt" }))).code).toBe(0)
    const phasedIndex = await Bun.file(join(phased, "docs/R-01/phases.md")).text()
    expect(phasedIndex.startsWith("# Phases (R-01)\n\nPhase index (opencode-auto):")).toBe(true)
    expect(phasedIndex).not.toContain("Mode:")
    expect((await readPhases(phased, 1))!.mode).toBeUndefined()
    // An uncovered round: config's phases, no roadmap line for it, no record.
    const bare = await repo()
    await Bun.write(join(bare, "docs/analysis.md"), ANALYSIS(["- R-02 m — later round"]))
    expect((await capture(() => transferDeterministic(bare, { phases: "mt" }))).code).toBe(0)
    expect(await Bun.file(join(bare, "docs/R-01/phases.md")).text()).not.toContain("Mode:")
  })

  // The round is pinned (plans/0321 Stage A2, P20 — by construction): the
  // record is written once, at the establishment. A later edit of the round's
  // own line — the slot rewritten, or removed — changes the next round and
  // never the open one: the index keeps its record through the tail re-sync
  // that re-renders it, and every render in the round stays on the recorded
  // mode. (The stage's gate, measured here: the rendered mode identical
  // before and after the line is edited.)
  test("the round is pinned on its record: a later edit of its own line changes the next round, never the open one — the record stands through a tail re-sync, the floor composed under it alone", async () => {
    const dir = await openRepo("- R-01 m mode fix — port the core")
    await Bun.write(join(dir, ".opencode/auto/config.json"), JSON.stringify({ phases: "mt", mode: "migrate" }))
    await commitAll(dir, "config")
    expect((await capture(() => transferDeterministic(dir, { phases: "mt" }))).code).toBe(0)
    const index = join(dir, "docs/R-01/phases.md")
    expect((await readPhases(dir, 1))!.mode).toBe("fix")
    await commitAll(dir, "round start")
    // The floor composes under the record — fix, not the standing migrate.
    const floor = await constructPhaseFloor(dir, (await readPhases(dir, 1))!.phases[0]!)
    expect(floor.type).toBe("constructed")
    const formulation = await Bun.file(join(dir, "docs/T-001/todo.md")).text()
    expect(formulation).toContain("## Input: scenario-mode preamble (fix)")
    expect(formulation).not.toContain("scenario-mode preamble (migrate)")
    // (The construction landed the floor on the driver's own commit.)
    expect((await git(dir, "status", "--porcelain")).trim()).toBe("")
    // The slot rewritten to another mode: the index and the floor stand.
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 m mode debug — port the core"]))
    await commitAll(dir, "line edited")
    const rewritten = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(rewritten.code).toBe(0)
    expect((await readPhases(dir, 1))!.mode).toBe("fix")
    expect(await Bun.file(join(dir, "docs/T-001/todo.md")).text()).toBe(formulation)
    // The phases value widened with the slot removed: the unstarted tail
    // re-derives — the index is re-rendered — and the record rides along,
    // the floor still under it.
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 mt — port the core"]))
    await commitAll(dir, "line reshaped")
    const reshaped = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(reshaped.code).toBe(0)
    expect(reshaped.lines.some((line) => line.includes("unstarted tail of round R-01 re-derived"))).toBe(true)
    expect((await readPhases(dir, 1))!.phases.map(phaseLabel)).toEqual(["P01-implement", "P02-test"])
    expect((await readPhases(dir, 1))!.mode).toBe("fix")
    expect(await Bun.file(join(index)).text()).toContain("Mode: fix\n")
    expect(await Bun.file(join(dir, "docs/T-001/todo.md")).text()).toBe(formulation)
    expect((await git(dir, "status", "--porcelain")).trim()).toBe("")
  })

  // A record naming a mode the project cannot load (plans/0321 Stage A2,
  // P12): the construction that renders the round's floor stops on it, exit
  // 2, naming the record and its remedy — never a floor composed without its
  // mode or under another — and nothing is written.
  test("a record naming a mode the project cannot load stops the construction exit 2 naming the record and the remedy — nothing composed", async () => {
    const dir = await openRepo("- R-01 m mode own — port the core")
    await Bun.write(join(dir, ".opencode/auto/config.json"), JSON.stringify({ phases: "mt", mode: "migrate" }))
    await Bun.write(join(dir, ".opencode/auto/modes/own.md"), "# own\n\n## init\nPlan it your way.\n\n## exec\nOwn notes.\n")
    await commitAll(dir, "config")
    expect((await capture(() => transferDeterministic(dir, { phases: "mt" }))).code).toBe(0)
    expect((await readPhases(dir, 1))!.mode).toBe("own")
    await commitAll(dir, "round start")
    // The mode's file removed since the establishment.
    rmSync(join(dir, ".opencode/auto/modes/own.md"))
    await commitAll(dir, "mode removed")
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(2)
    expect(out.lines[0]).toBe(
      "⏸ the round's phase index (docs/R-01/phases.md) records mode \"own\" in its `Mode:` line, which this project cannot load: not a registered mode (known: migrate, debug, fix, fork, pr) — " +
        "restore the mode's file (.opencode/auto/modes/own.md), or correct the index's `Mode:` line to a registered mode; the round renders under no other mode while the line stands",
    )
    expect(existsSync(join(dir, "docs/T-001"))).toBe(false)
    expect(existsSync(join(dir, "docs/R-01/P01-implement/tasks.md"))).toBe(false)
    expect((await git(dir, "status", "--porcelain")).trim()).toBe("")
    // The remedy: the file restored, the floor composes under it.
    await Bun.write(join(dir, ".opencode/auto/modes/own.md"), "# own\n\n## init\nPlan it your way.\n\n## exec\nOwn notes.\n")
    await commitAll(dir, "mode restored")
    const restored = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(restored.code).toBe(0)
    expect(await Bun.file(join(dir, "docs/T-001/todo.md")).text()).toContain("## Input: scenario-mode preamble (own)")
  })

  // The stage's gate (plans/0321 Stage A), its first half measured in the
  // suite: two consecutive rounds under two modes with no amend between them
  // — each round's establishment reads its own line, each index records its
  // own mode, and the render of each round follows its own record while the
  // config's standing mode never moves.
  test("two consecutive rounds under two modes, no amend between them — each index its own record, each render under its own", async () => {
    const dir = await repo()
    await Bun.write(join(dir, ".gitignore"), ".auto/\ntmp/\n/AGENTS.md\n")
    await materializeIntentBundle(dir, parseIntentBundle((await resolveIntentBundle("faithful"))!))
    const opts = { phases: "mt", intent: "faithful" }
    await Bun.write(join(dir, CONFIG_FILE), JSON.stringify({ ...opts, mode: "faithful" }))
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 mt mode fix — port the core", "- R-02 mt mode debug — harden the port"]))
    await commitAll(dir, "setup")
    const config = await Bun.file(join(dir, ".opencode/auto/config.json")).text()
    // The render a round's floor would compose under, without composing it.
    const renderedMode = async (round: number) => (await readFormulationBaseInput(dir, { phase: (await readPhases(dir, round))!.phases[0]! })).input.mode?.name
    // Round 1: established from its line, under fix.
    const first = await capture(() => transferDeterministic(dir, opts))
    expect(first.code).toBe(0)
    expect(first.lines.filter((line) => line.includes("mixed composition"))).toEqual([expect.stringContaining('R-01 roadmap line in docs/analysis.md selects mode "fix"')])
    await commitAll(dir, "round 1 start")
    expect((await readPhases(dir, 1))!.mode).toBe("fix")
    expect(await renderedMode(1)).toBe("fix")
    // Round 1 completes the way the handover path and the close leave it.
    for (const unit of (await readPhases(dir, 1))!.phases) expect(await completePhase(dir, unit, [])).toEqual([])
    await Bun.write(join(dir, reportForUserPath(1)), ["# Round report", "", "The round's account for the person.", "", EOF_MARK, ""].join("\n"))
    const brief = join(dir, "docs/R-01/round.md")
    await Bun.write(brief, `${(await Bun.file(brief).text()).split("## Close")[0]!}## Close\n\n- Everything restated into the target's own docs; nothing accepted as lost.\n`)
    await commitAll(dir, "round 1 complete")
    // Round 1 closes and round 2 opens from its own line — one advance, the
    // shape-4 continuation — under debug: no amend, the config's standing
    // mode untouched.
    const second = await capture(() => transferDeterministic(dir, opts))
    expect(second.code).toBe(0)
    expect(second.lines.filter((line) => line.includes("mixed composition"))).toEqual([expect.stringContaining('R-02 roadmap line in docs/analysis.md selects mode "debug"')])
    await commitAll(dir, "round 2 start")
    expect((await readPhases(dir, 2))!.mode).toBe("debug")
    expect(await renderedMode(2)).toBe("debug")
    // Round 1's record is history that stands: its own line, its own mode.
    expect((await readPhases(dir, 1))!.mode).toBe("fix")
    expect(await Bun.file(join(dir, "docs/R-01/phases.md")).text()).toContain("Mode: fix\n")
    expect(await Bun.file(join(dir, "docs/R-02/phases.md")).text()).toContain("Mode: debug\n")
    expect(await Bun.file(join(dir, ".opencode/auto/config.json")).text()).toBe(config)
  })

  test("nothing to advance: the empty round and the pending round refuse teaching the open channels", async () => {
    const dir = await openRepo()
    await capture(() => transferDeterministic(dir, { phases: "mt" }))
    await commitAll(dir, "round start")
    const empty = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(empty.code).toBe(2)
    expect(empty.lines.some((line) => line.includes("nothing to advance: round R-01 is open — its single phase stays open by design"))).toBe(true)
    expect(empty.lines.some((line) => line.includes("no task is listed yet — add one with: opencode-auto plan") && line.includes("--new-task"))).toBe(true)
    expect(empty.lines.some((line) => line.includes("to close the round instead: fill the ## Close of docs/R-01/round.md"))).toBe(true)
    const state = (await readPhases(dir, 1))!
    await addTask(dir, state.phases[0]!, "fix the login crash")
    const pending = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(pending.code).toBe(2)
    expect(pending.lines.some((line) => line.includes("1 pending task(s) execute with: opencode-auto run"))).toBe(true)
  })

  test("the close is the person's: the untouched ## Close holds; the filled one closes; the next transfer is the ordinary round-open", async () => {
    const dir = await openRepo()
    await capture(() => transferDeterministic(dir, { phases: "mt" }))
    await commitAll(dir, "round start")
    await doneTask(dir)
    // The untouched ## Close holds the close (the round-close checks gate it).
    const held = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(held.code).toBe(2)
    expect(held.lines.some((line) => line.includes("round R-01 does not pass its round-close checks, so the open round cannot close yet — nothing was closed"))).toBe(true)
    expect(held.lines.some((line) => line.includes("## Close"))).toBe(true)
    expect(existsSync(join(dir, "docs/R-01/P01-implement/todo.md"))).toBe(true)
    // The filled ## Close is the close intent: the arm lands it.
    await fillClose(dir)
    await commitAll(dir, "close listing")
    const closed = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(closed.code).toBe(0)
    expect(closed.lines.some((line) => line.includes("✓ open round R-01 closed"))).toBe(true)
    expect(closed.lines.some((line) => line.includes("next: open the next round with: opencode-auto transfer"))).toBe(true)
    expect(existsSync(join(dir, "docs/R-01/P01-implement/done.md"))).toBe(true)
    expect((await Bun.file(join(dir, "docs/R-01/phases.md")).text()).trimEnd().endsWith("- [x] P01 implement")).toBe(true)
    // The transition commit landed on the close's own pathspec; the tree is clean.
    expect((await git(dir, "status", "--porcelain")).trim()).toBe("")
    const subjects = (await git(dir, "log", "--format=%s")).split("\n")
    expect(subjects).toContain("PLAN close R-01 (P01-implement Implementation, open round)")
    // The following invocation is the ordinary shape 4: the roadmap holds no
    // line for R-02 — the exhausted stop, never a silent config round.
    const next = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(next.code).toBe(0)
    expect(next.lines.some((line) => line.includes("holds no line for round R-02"))).toBe(true)
  })

  test("a close over pending work refuses naming run and close, never a silent fold", async () => {
    const dir = await openRepo()
    await capture(() => transferDeterministic(dir, { phases: "mt" }))
    await commitAll(dir, "round start")
    const state = (await readPhases(dir, 1))!
    await addTask(dir, state.phases[0]!, "fix the login crash")
    await fillClose(dir)
    await commitAll(dir, "close intent with pending work")
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(2)
    expect(out.lines.some((line) => line.includes("still holds 1 pending task(s) and does not close on them"))).toBe(true)
    expect(out.lines.some((line) => line.includes("opencode-auto close <ref>"))).toBe(true)
    expect(existsSync(join(dir, "docs/R-01/P01-implement/todo.md"))).toBe(true)
  })

  test("a released proposal beats the seed: installed verbatim at the establishment, the stop teaching the open channels", async () => {
    const dir = await openRepo()
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS([OPEN_LINE]) + BRIEFS)
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(0)
    expect(out.lines.some((line) => line.includes("installs verbatim over the seed — the round-start gate passes"))).toBe(true)
    expect(out.lines.some((line) => line.includes("✓ round brief installed verbatim: docs/analysis.md `### R-01` → docs/R-01/round.md"))).toBe(true)
    expect(out.lines.some((line) => line.includes("next: the round is open — add tasks with: opencode-auto plan") && line.includes("--new-task"))).toBe(true)
    expect(out.lines.some((line) => line.includes("its todo is the review object"))).toBe(false)
    const round = await Bun.file(join(dir, "docs/R-01/round.md")).text()
    expect(round).toContain("Keep the shipped tool healthy.")
    expect(round).toContain("## Close")
    // The driver's round-start commit swept the setup: the tree is clean.
    expect((await git(dir, "status", "--porcelain")).trim()).toBe("")
  })

  test("the interrupted close settles on its own commit, then the ordinary round-open", async () => {
    const dir = await openRepo()
    await capture(() => transferDeterministic(dir, { phases: "mt" }))
    await commitAll(dir, "round start")
    await doneTask(dir)
    await fillClose(dir)
    await commitAll(dir, "close listing")
    // The kill window: the completion rename landed, its commit did not.
    const state = (await readPhases(dir, 1))!
    const phase = state.phases[0]!
    expect(await completePhase(dir, phase, [])).toEqual([])
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(0)
    expect(out.lines.some((line) => line.includes("✓ the interrupted close of open round R-01 settled on its own commit"))).toBe(true)
    expect(out.lines.some((line) => line.includes("holds no line for round R-02"))).toBe(true)
    expect((await git(dir, "status", "--porcelain")).trim()).toBe("")
  })
})

// The cover-set gate's both close arms (plans/0244 D4/D5, S4): the phased
// close (the complete route inside the advance) and the open close (0243 B's
// arm) read the cover set beside the build and the restatement listing —
// uncovered `blocks`/`close-due` rows hold the close exit 2 naming them, the
// close-due rows' remedy constructing D5's unit, and `accrue` rows riding
// (S3's observation records them); the no-table floor keeps today's bytes.
describe("transfer: the assurance cover-set gate (plans/0244 D4/D5, S4)", () => {
  const HEADER = "| id | invariant | kind | watched surface | cadence | close | baseline |"
  const SEPARATOR = "| --- | --- | --- | --- | --- | --- | --- |"
  const row = (cells: readonly string[]) => `| ${cells.join(" | ")} |`
  const table = (rows: readonly string[]) => [`# Assurance`, ``, HEADER, SEPARATOR, ...rows].join("\n")
  // A close-due judgment row (the unit's adjudication), a mechanical blocks
  // row (a lane receipt's to cover) and an accrue row (never blocking).
  const S_CLOSE_DUE = row(["S-20", "clean-room independence", "judgment", "crossing events", "every-round", "close-due", ""])
  const S_BLOCKS = row(["S-21", "suite green at close", "mechanical", "src, test", "every-round", "blocks", ""])
  const S_ACCRUE = row(["S-22", "interface parity", "mechanical", "include", "every-round", "accrue", ""])

  // A phased round whose terminal phase is ticked, its close listing filled
  // and an uncovered close-due assurance row declared: the first advance
  // constructs the close-audit unit and holds the close on it.
  async function closeAuditFixture(): Promise<string> {
    const dir = await repo()
    await establishRound(dir, { phases: "implement", round: 1 })
    const state = (await readPhases(dir, 1))!
    await Bun.write(join(dir, state.phases[0]!.dir, "tasks.md"), "- [x] T-001 task T-001\n")
    await mkdirSync(join(dir, "docs/T-001"), { recursive: true })
    await Bun.write(join(dir, "docs/T-001/done.md"), taskDoc("T-001", "R-01.P01"))
    await Bun.write(join(dir, "docs/R-01/round.md"), renderRoundBrief(1).replace("## Close", "## Close\n\n- Everything restated into the target's own docs; nothing accepted as lost."))
    await Bun.write(join(dir, "docs/assurance.md"), table([S_CLOSE_DUE, S_BLOCKS, S_ACCRUE]))
    await Bun.write(join(dir, state.phases[0]!.dir, "handover.md"), phaseHandover(state.phases[0]!.dir))
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", "phase done, the assurance table declared")
    return dir
  }

  test("the phased close arm names uncovered rows and constructs the close-audit unit in the re-opened terminal phase", async () => {
    const dir = await closeAuditFixture()
    const out = await capture(() => transferDeterministic(dir, { phases: "implement" }))
    expect(out.code).toBe(2)
    expect(out.lines.some((line) => line.includes("round R-01 does not pass its round-close checks, so it cannot close yet — fix them, commit, then re-run the transfer"))).toBe(true)
    // The named rows: the close-due row's remedy names the constructed unit;
    // the mechanical row's names the receipt; the accrue row never blocks.
    expect(
      out.lines.some(
        (line) =>
          line ===
          `  ✗ assurance cover set: S-20 (clean-room independence) is due at this close and uncovered — an adjudication receipt (an audit findings document naming S-20 with Result: PASS) covers it; the close-audit unit T-002 stands (docs/T-002/todo.md) — execute it with: opencode-auto run ${dir} (the \`audit\` grant), then re-run this close`,
      ),
    ).toBe(true)
    expect(out.lines.some((line) => line === "  ✗ assurance cover set: S-21 (suite green at close) is due at this close and uncovered — a green lane receipt at the closing tree deciding src, test covers it")).toBe(true)
    expect(out.lines.some((line) => line.includes("S-22"))).toBe(false)
    // The close-audit unit sits in the terminal phase. The phase re-opens
    // and its index entry returns to pending.
    expect(out.lines.some((line) => line.includes("✓ close-audit unit T-002 constructed in docs/R-01/P01-implement"))).toBe(true)
    expect(out.lines.some((line) => line.includes("the terminal phase P01-implement Implementation re-opened for it"))).toBe(true)
    expect(await Bun.file(join(dir, "docs/R-01/P01-implement/tasks.md")).text()).toContain("- [ ] T-002 Adjudicate the due assurance rows (R-01)")
    expect(existsSync(join(dir, "docs/R-01/P01-implement/todo.md"))).toBe(true)
    expect(existsSync(join(dir, "docs/R-01/P01-implement/done.md"))).toBe(false)
    expect((await Bun.file(join(dir, "docs/R-01/phases.md")).text()).trimEnd().endsWith("- [ ] P01 implement")).toBe(true)
    // The todo: the marker field, the due rows and the delta — nothing else.
    const todo = await Bun.file(join(dir, "docs/T-002/todo.md")).text()
    expect(todo).toContain("Close-audit: R-01")
    expect(todo).toContain("- S-20 (clean-room independence) — watched surface: crossing events; cadence: every-round; close: close-due")
    expect(todo).toContain("docs/T-002/findings.md")
    expect(todo).toContain("the round's measured delta (driver-measured)")
    // Reopening retires the stale handover. The phase can distill again
    // after the audit unit completes.
    expect(existsSync(join(dir, "docs/R-01/P01-implement/handover.md"))).toBe(false)
    expect((await git(dir, "status", "--porcelain")).trim()).toBe("")
    const subjects = (await git(dir, "log", "--format=%s")).split("\n")
    expect(subjects).toContain("PLAN close-audit T-002 (R-01)")
    expect(subjects).toContain("PLAN close-audit R-01: remove the stale handover")
    // The construction is idempotent: a re-run of the advance refuses the
    // same way over the standing unit, nothing re-constructed.
    const again = await capture(() => transferDeterministic(dir, { phases: "implement" }))
    expect(again.code).toBe(2)
    expect(again.lines.some((line) => line.includes("✓ close-audit unit T-003 constructed"))).toBe(false)
    expect(existsSync(join(dir, "docs/T-003"))).toBe(false)
  })

  test("the same close arm under a service shell's profile: the unit's remedy names the shell's run channel and the `audit` grant (plans/0318)", async () => {
    // The default-profile pin above reads as the historical wording — the
    // seam renders it byte-for-byte there — so it cannot tell a seam-routed
    // line from the hand-built `<bin> run <dir>` this line carried before.
    const dir = await closeAuditFixture()
    setShellProfile({ program: "opencode-auto-server", bin: "opencode-auto-server", surface: SERVER_SURFACE })
    try {
      const served = await capture(() => transferDeterministic(dir, { phases: "implement" }))
      expect(served.code).toBe(2)
      expect(
        served.lines.some((line) =>
          line.endsWith(
            "the close-audit unit T-002 stands (docs/T-002/todo.md) — execute it with: the executor protocol (POST /projects/<p>/executor/claim — execute grants) (the `audit` grant), then re-run this close",
          ),
        ),
      ).toBe(true)
      expect(served.lines.join("\n")).not.toContain("opencode-auto-server run")
    } finally {
      setShellProfile({ program: "opencode-auto run", bin: "opencode-auto", surface: undefined })
    }
  })

  test("the open close arm: the uncovered close-due row holds the open close, the unit constructed in the open phase, the accrue row riding unnamed", async () => {
    const dir = await repo()
    await Bun.write(join(dir, ".gitignore"), ".auto/\ntmp/\n/AGENTS.md\n")
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", "ignore the block")
    await Bun.write(join(dir, "docs/analysis.md"), ANALYSIS(["- R-01 open — absorb fixes and small features"]))
    await capture(() => transferDeterministic(dir, { phases: "mt" }))
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", "round start")
    const state = (await readPhases(dir, 1))!
    await addTask(dir, state.phases[0]!, "fix the login crash")
    const index = join(dir, state.phases[0]!.dir, "tasks.md")
    await Bun.write(index, (await Bun.file(index).text()).replace("- [ ] T-001", "- [x] T-001"))
    rmSync(join(dir, "docs/T-001/todo.md"))
    await Bun.write(join(dir, "docs/T-001/done.md"), taskDoc("T-001", "R-01.P01"))
    const brief = join(dir, "docs/R-01/round.md")
    const text = await Bun.file(brief).text()
    await Bun.write(brief, `${text.split("## Close")[0]!}## Close\n\n- The fixes are restated in the target's own docs; nothing accepted as lost.\n`)
    await Bun.write(join(dir, "docs/assurance.md"), table([S_CLOSE_DUE, S_ACCRUE]))
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", "task done, close intent, the table declared")
    const out = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(out.code).toBe(2)
    expect(out.lines.some((line) => line.includes("round R-01 does not pass its round-close checks, so the open round cannot close yet — nothing was closed"))).toBe(true)
    expect(out.lines.some((line) => line.includes("✗ assurance cover set: S-20 (clean-room independence) is due at this close and uncovered"))).toBe(true)
    expect(out.lines.some((line) => line.includes("execute it with: opencode-auto run"))).toBe(true)
    expect(out.lines.some((line) => line.includes("S-22"))).toBe(false)
    // The open phase was never ticked — no re-open, the unit simply lands.
    expect(out.lines.some((line) => line.includes("✓ close-audit unit T-002 constructed in docs/R-01/P01-implement"))).toBe(true)
    expect(out.lines.some((line) => line.includes("re-opened"))).toBe(false)
    expect(existsSync(join(dir, "docs/R-01/P01-implement/todo.md"))).toBe(true)
    expect((await Bun.file(join(dir, "docs/R-01/phases.md")).text()).trimEnd().endsWith("- [ ] P01 implement")).toBe(true)
    expect((await git(dir, "status", "--porcelain")).trim()).toBe("")
    // The floor beside it: the same state without the table closes
    // byte-identically — no cover-set line, no unit (the P10 floor).
    await rmSync(join(dir, "docs/assurance.md"))
    await rmSync(join(dir, "docs/T-002/todo.md"))
    rmSync(join(dir, "docs/T-002"), { recursive: true, force: true })
    await Bun.write(index, (await Bun.file(index).text()).replace("- [ ] T-002 Adjudicate the due assurance rows (R-01)\n", ""))
    await git(dir, "add", "-A")
    await git(dir, "commit", "-qm", "remove the table and the unit")
    const floor = await capture(() => transferDeterministic(dir, { phases: "mt" }))
    expect(floor.code).toBe(0)
    expect(floor.lines.some((line) => line.includes("✓ open round R-01 closed"))).toBe(true)
    expect(floor.lines.some((line) => line.includes("assurance"))).toBe(false)
    expect(floor.lines.some((line) => line.includes("close-audit"))).toBe(false)
  })
})
