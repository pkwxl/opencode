// Repository seeding harness on a real git repository so the commit
// boundary stays live: the pull-path suites seed by hand the boundary states
// the task loop once walked to (donePhase, finishPhaseWork, landPhaseHandover).
// The loop this harness drove — the phase loop behind runAll — retired with
// plans/0314 (its run() member and scrub-and-capture wrapper), and the fake
// agent the loop drove retired with plans/0317 (fixtures/agent.ts); what
// remains is the seeding: the phase documents, the task index, the done
// renames and the handover distillation a boundary suite needs in place.

import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { EOF_MARK } from "../../src/doccheck"
import { readPhases, type PhaseUnit } from "../../src/phases"
import { renderTaskIndex } from "../../src/tasks"
import { freshRepo, git } from "./runner"

const PHASE_DIR = "docs/R-\\d+/P\\d{2,}-[a-z][a-z0-9-]*"

// The phase directory a planning or appending prompt names (its task index
// path); undefined when the prompt carries none.
export const promptPhaseDir = (text: string): string | undefined => new RegExp(`(${PHASE_DIR})/tasks\\.md`).exec(text)?.[1]

// The qualified phase id (R-NN.P<nn>) of a phase directory path.
export const phaseDirId = (phaseDir: string): string => {
  const round = /^docs\/(R-\d+)\//.exec(phaseDir)![1]!
  return `${round}.${/\/(P\d{2,})-/.exec(phaseDir)![1]!}`
}

const padTask = (n: number) => `T-${String(n).padStart(3, "0")}`

// A task document that passes the mandatory spec check (taskTodoSpec) and
// carries the phase field plannedTaskProblems requires.
export function taskDoc(id: string, phase: string, title = `task ${id}`): string {
  return [
    `# ${id}: ${title}`,
    `Phase: ${phase}`,
    "",
    "## Goal",
    "",
    `${title} delivered.`,
    "",
    "## Scope",
    "",
    "Self-contained: the modules to touch and the context needed to execute.",
    "",
    "## Acceptance",
    "",
    "The acceptance statements of this task hold.",
    "",
    EOF_MARK,
    "",
  ].join("\n")
}

// The first task number no docs/T-NNN directory uses yet (the former init
// shortcut's rule; numbering derives from the surviving files since
// plans/0150, so "highest on disk + 1" is the whole allocation).
function nextTaskNumber(dir: string): number {
  let max = 0
  for (const name of readdirSync(join(dir, "docs"))) {
    const m = /^T-(\d+)$/.exec(name)
    if (m) max = Math.max(max, Number(m[1]))
  }
  return max + 1
}

export function phaseHandover(phaseDir: string): string {
  return [
    `# Handover (${phaseDir})`,
    "",
    "## Key decisions",
    "",
    "- The fake agent distilled this phase.",
    "",
    "## Constraints and pitfalls",
    "",
    "- Nothing recorded.",
    "",
    "## Required reading for the next phase",
    "",
    "- This phase's directory holds the task units.",
    "",
    "## Artifact index",
    "",
    "- (none)",
    "",
  ].join("\n")
}

export async function landPhaseHandover(fixture: LoopFixture, phase: PhaseUnit): Promise<void> {
  await Bun.write(join(fixture.dir, phase.dir, "handover.md"), phaseHandover(phase.dir))
  await fixture.commit("distill phase handover")
}

// A phase whose work is done the way the task loop left it at a clean phase
// end (plans/0314: the loop retired, the boundary's suites seed its state):
// every row of the index ticked, each task's done.md on disk, the phase's own
// todo.md standing — the completion rename is the advance's. One commit.
export async function donePhase(fixture: LoopFixture, phase: PhaseUnit, ids: readonly string[], subject = "phase done"): Promise<void> {
  const qualified = phaseDirId(phase.dir)
  mkdirSync(join(fixture.dir, phase.dir), { recursive: true })
  writeFileSync(join(fixture.dir, phase.dir, "tasks.md"), renderTaskIndex(qualified, ids.map((id) => ({ id, title: `task ${id}`, done: true }))))
  for (const id of ids) {
    mkdirSync(join(fixture.dir, "docs", id), { recursive: true })
    writeFileSync(join(fixture.dir, "docs", id, "done.md"), taskDoc(id, qualified))
  }
  await fixture.commit(subject)
}

// Finish a phase's listed work in place over an index a construction wrote:
// every pending row of this phase ticked, each row's todo.md renamed done.md
// (its text unchanged) — the state the phase's executed tasks leave. One
// commit. Tasks the phase's index does not list are never touched.
export async function finishPhaseWork(fixture: LoopFixture, phase: PhaseUnit, subject = "phase work done"): Promise<void> {
  const index = join(fixture.dir, phase.dir, "tasks.md")
  const text = await Bun.file(index).text()
  const ids = [...text.matchAll(/^- \[[ x]\] (T-\d+) /gm)].map((match) => match[1]!)
  await Bun.write(index, text.replace(/^- \[ \] /gm, "- [x] "))
  for (const id of ids) {
    const todo = join(fixture.dir, "docs", id, "todo.md")
    if (existsSync(todo)) renameSync(todo, join(fixture.dir, "docs", id, "done.md"))
  }
  await fixture.commit(subject)
}

export type LoopFixture = {
  dir: string
  phases: string
  // The round's phase by index order (readPhases).
  phase: (index: number) => Promise<PhaseUnit>
  // git -C <dir> ...
  git: (...args: string[]) => Promise<string>
  // Stage and commit everything (round setup, seeded tasks).
  commit: (subject: string) => Promise<void>
}

export async function loopFixture(phases: string): Promise<LoopFixture> {
  const dir = await freshRepo()
  await Bun.write(join(dir, ".gitignore"), ".auto/\ntmp/\n")
  await git(dir, "add", "-A")
  await git(dir, "commit", "-qm", "setup")
  return {
    dir,
    phases,
    phase: async (index) => (await readPhases(dir))!.phases[index]!,
    git: (...args) => git(dir, ...args),
    commit: async (subject) => {
      await git(dir, "add", "-A")
      await git(dir, "commit", "-qm", subject)
    },
  }
}
