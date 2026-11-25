// The dependency park's pure halves (plans/0096 D6/D7, Stage 4): the
// directive's parse (`Status: park <blocker task id>`, checked before
// handoffStatus so the park line is never the unrecognized-line case), the
// parked runtime record, the effective-done readiness at the pick (parked
// counts done for successors, not selectable while blocked, releasable when
// the blocker's done.md exists — person-closed and FAIL-closed included),
// and the plan-time inversion warn. The park's landing, verdicts, commit
// shape and release note live on the executor coordinator's path
// (executor-steps.test.ts).
import { describe, expect, test } from "bun:test"
import { mkdirSync, rmSync } from "node:fs"
import { mkdtemp } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { loadPlan, next, runtimeParked, setParked, strandedParks, withParked, type Task } from "../src/tasks"
import { unitProblems } from "../src/document/unit"
import { handoffStatus, parkDirective } from "../src/document/roles"
import { planOf } from "./fixtures/units"

// —— the directive's parse (pure) ——

describe("parkDirective (the park status line, plans/0096 D7)", () => {
  test("reads the last whole-line `Status: park <task id>` line; handoffStatus answers undefined for it (why the caller checks park first)", () => {
    expect(parkDirective("# Handover\n\nBlocked on T-002; resume after it lands.\n\nStatus: park T-002\n")).toBe("T-002")
    // The last one wins, like handoffStatus.
    expect(parkDirective("Status: park T-003\n\nlater note\n\nStatus: park T-002\n")).toBe("T-002")
    // A continue/done line is not a park directive (the engine's values).
    expect(parkDirective("Status: continue\n")).toBeUndefined()
    expect(parkDirective("Status: done\n")).toBeUndefined()
    // The park line leaves handoffStatus undefined — the exact case that
    // fires the invalid-handoff feedback when the directive is not consumed
    // first (and always, under the kill switch).
    expect(handoffStatus("Status: park T-002\n")).toBeUndefined()
  })

  test("malformed lines are no directive: no id, a non-task id, trailing prose, an unanchored mention", () => {
    expect(parkDirective("Status: park\n")).toBeUndefined()
    expect(parkDirective("Status: park T-2\n")).toBeUndefined()
    expect(parkDirective("Status: park S01\n")).toBeUndefined()
    expect(parkDirective("Status: park T-002 extra\n")).toBeUndefined()
    expect(parkDirective("the line to write is `Status: park T-002`\n")).toBeUndefined()
  })
})

// —— the record and the graph check (temp directories, no repository) ——

describe("the parked record (runtime state, never a document)", () => {
  test("setParked writes the blocker and drops the in_progress mark; runtimeParked reads it back; clearing removes it", async () => {
    const dir = await mkdtemp(join(tmpdir(), "auto-park-"))
    try {
      await setParked(dir, "T-001", "T-002")
      const text = await Bun.file(join(dir, ".auto", "units.json")).text()
      expect(text).toContain('"parked": "T-002"')
      expect(text).not.toContain("in_progress")
      expect(await runtimeParked(dir, "T-001")).toBe("T-002")
      await setParked(dir, "T-001", undefined)
      expect(await runtimeParked(dir, "T-001")).toBeUndefined()
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("a park naming a nonexistent id is a collect problem (unitProblems' parked validation)", () => {
    const decls = [
      { id: "T-001", depends: "none" as const },
      { id: "T-002", depends: "none" as const },
    ]
    expect(unitProblems("task", decls, { parked: new Map([["T-001", "T-999"]]) })).toEqual(["T-001 parks on unknown T-999"])
    expect(unitProblems("task", decls, { parked: new Map([["T-001", "S01"]]) })).toEqual(['T-001 parks on "S01", which is not a task id (T-NNN)'])
    expect(unitProblems("task", decls, { parked: new Map([["T-001", "T-001"]]) })).toEqual(["T-001 parks on itself"])
    // A known blocker — own or external-done — passes the graph check.
    expect(unitProblems("task", decls, { parked: new Map([["T-001", "T-002"]]), external: new Set(["T-000"]) })).toEqual([])
    expect(unitProblems("task", decls, { parked: new Map([["T-001", "T-000"]]), external: new Set(["T-000"]) })).toEqual([])
  })
})

// —— effective readiness (in-memory plans) ——

const taskOf = (over: Partial<Task> & Pick<Task, "id">): Task => ({ title: over.id, status: "pending", attempts: 0, body: "", ...over })

describe("effective readiness (done ∪ parked at the pick)", () => {
  test("a parked unit counts as done for its successors and is not selectable while its blocker is undone (index-order default and explicit Depends alike)", () => {
    // T-002 parks on T-004; the index order's default deps would run T-003
    // after T-002 — the park releases T-003 without T-002 completing.
    const tasks = [
      taskOf({ id: "T-001", status: "done" }),
      taskOf({ id: "T-002", parked: "T-004" }),
      taskOf({ id: "T-003" }),
      taskOf({ id: "T-004" }),
    ]
    const plan = { ...planOf("", "."), tasks }
    expect(next(plan)!.id).toBe("T-003")
    // Explicit Depends: T-004 declares T-002 (the parked unit) — it selects
    // once T-003 closes; the parked T-002 itself stays unselectable.
    const explicit = [
      taskOf({ id: "T-001", status: "done" }),
      taskOf({ id: "T-002", parked: "T-004", depends: "none" }),
      taskOf({ id: "T-003", status: "done", depends: "none" }),
      taskOf({ id: "T-004", depends: ["T-002"] }),
    ]
    const explicitPlan = { ...planOf("", "."), tasks: explicit }
    expect(next(explicitPlan)!.id).toBe("T-004")
    // The parked unit never comes up while the blocker runs: with T-004 done
    // it is released (below); with the blocker undone it is in the done set.
    const effective = withParked(tasks, new Set(["T-001"]))
    expect(effective.has("T-002")).toBe(true)
  })

  test("releasable when the blocker's done.md exists — including a person-closed and a FAIL-closed blocker", async () => {
    const dir = await mkdtemp(join(tmpdir(), "auto-park-"))
    try {
      await mkdirSync(join(dir, "docs", "R-01", "P01-implement"), { recursive: true })
      await Bun.write(join(dir, "docs", "R-01", "P01-implement", "tasks.md"), "# Tasks (R-01.P01)\n\n- [ ] T-001 first\n- [ ] T-002 blocker\n")
      for (const id of ["T-001", "T-002"]) {
        await mkdirSync(join(dir, "docs", id), { recursive: true })
        await Bun.write(join(dir, "docs", id, "todo.md"), `# ${id}: ${id}\nPhase: R-01.P01\nDepends: none\n\n## Goal\n\nG.\n\n## Scope\n\nS.\n\n## Acceptance\n\nA.\n\n<!-- auto: eof -->\n`)
      }
      await mkdirSync(join(dir, ".auto"), { recursive: true })
      await Bun.write(join(dir, ".auto", "units.json"), `${JSON.stringify({ tasks: { "T-001": { parked: "T-002" } } }, null, 2)}\n`)
      const phase = { round: "R-01", id: "P01", dir: "docs/R-01/P01-implement" }
      // Not released while the blocker is undone: the pick skips T-001
      // (parked) and takes T-002.
      expect(next(await loadPlan(dir, phase))!.id).toBe("T-002")
      // The blocker closes FAIL-closed under --repair: done.md with a
      // Closed: field — done for scheduling, the reason recorded.
      const closed = `# T-002: T-002\nPhase: R-01.P01\nDepends: none\nClosed: repair round 1: the task report concluded Result: FAIL\n\n## Goal\n\nG.\n\n<!-- auto: eof -->\n`
      await Bun.write(join(dir, "docs", "T-002", "done.md"), closed)
      rmSync(join(dir, "docs", "T-002", "todo.md"))
      await Bun.write(join(dir, "docs", "R-01", "P01-implement", "tasks.md"), "# Tasks (R-01.P01)\n\n- [ ] T-001 first\n- [x] T-002 blocker\n")
      const released = await loadPlan(dir, phase)
      expect(next(released)!.id).toBe("T-001")
      expect(released.closed.get("T-002")).toContain("repair round 1")
      // The record is still on file — the release dispatch clears it.
      expect(released.tasks[0]!.parked).toBe("T-002")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("mutual parks leave nothing ready: strandedParks names the pair (the loops' exit-2 block)", () => {
    const tasks = [
      taskOf({ id: "T-001", parked: "T-002", depends: "none" }),
      taskOf({ id: "T-002", parked: "T-001", depends: "none" }),
    ]
    const plan = { ...planOf("", "."), tasks }
    expect(next(plan)).toBeUndefined()
    const stranded = strandedParks(plan)
    expect(stranded.map((unit) => unit.id)).toEqual(["T-001", "T-002"])
    // A chain resolves through the closure: T-001 on T-002, T-002 on T-003,
    // T-003 free — the pick runs T-003 and nothing is stranded.
    const chain = [
      taskOf({ id: "T-001", parked: "T-002", depends: "none" }),
      taskOf({ id: "T-002", parked: "T-003", depends: "none" }),
      taskOf({ id: "T-003", depends: "none" }),
    ]
    const chainPlan = { ...planOf("", "."), tasks: chain }
    expect(next(chainPlan)!.id).toBe("T-003")
    // The two waiting parks stand in strandedParks' answer (it is the dead
    // pick's check), but the pick still finds T-003 runnable — the block
    // fires only once nothing at all is ready.
    expect(strandedParks(chainPlan).map((unit) => unit.id)).toEqual(["T-001", "T-002"])
  })
})
