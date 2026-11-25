// The plan-recorded execution mode (plans/0075, ruled 2026-10-04): the
// planning session records its per-task execution-mode decision as the
// `Decompose:` field of docs/T-NNN/todo.md. This file covers the
// observability half the grammar tests of document-unit/tasks stay out of:
// the decompose record the run books (statsDecomposeRun) and the conclusion
// line that reads it (taskEndLines' decompose line) — the round's per-task
// mode + provenance. The producer half is the golden-locked prompt copy (the
// task-decompose partial in the planning templates).

import { afterEach, beforeEach, describe, expect, test } from "bun:test"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { taskEndLines } from "../src/conclusion"
import { flushStats, loadStats, statsDecomposeRun, statsTask } from "../src/stats"

// —— The conclusion line (plans/0075 §2.4): mode + provenance per task ——

describe("taskEndLines decompose line (the round's per-task observability)", () => {
  let dir: string

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "auto-decompose-line-"))
    await loadStats(dir)
  })
  afterEach(async () => {
    await flushStats(dir).catch(() => {})
    await rm(dir, { recursive: true, force: true })
  })

  const lines = async () => (await taskEndLines(dir, "T-001"))!

  test("the field provenance names the recorded mode; the downgrade is spelled out", async () => {
    await statsTask(dir, "T-001")
    await statsDecomposeRun(dir, { task: "T-001", mode: "auto", from: "field", field: "split" })
    expect((await lines()).at(-1)).toBe("  decompose: split (the task document's Decompose field)")
    await statsDecomposeRun(dir, { task: "T-001", mode: "ondemand", from: "field", field: "whole" })
    expect((await lines()).at(-1)).toBe("  decompose: whole (the task document's Decompose field)")
    await statsDecomposeRun(dir, { task: "T-001", mode: "ondemand", from: "field", field: "split", downgraded: true })
    expect((await lines()).at(-1)).toBe("  decompose: split (the task document's Decompose field; downgraded to whole — the fleet cannot fork sessions)")
  })

  test("the fallback and override provenances; no record keeps the two-line shape", async () => {
    await statsTask(dir, "T-001")
    await statsDecomposeRun(dir, { task: "T-001", mode: "auto", from: "fallback" })
    expect((await lines()).at(-1)).toBe("  decompose: auto (no Decompose field — the adaptive fallback)")
    await statsDecomposeRun(dir, { task: "T-001", mode: "off", from: "fallback" })
    expect((await lines()).at(-1)).toBe("  decompose: off (no --subtask — the default)")
    await statsDecomposeRun(dir, { task: "T-001", mode: "true", from: "override" })
    expect((await lines()).at(-1)).toBe("  decompose: true (--subtask override)")
    await statsDecomposeRun(dir, { task: "T-001", mode: "off", from: "override" })
    expect((await lines()).at(-1)).toBe("  decompose: off (--subtask override)")
    // The record is one per current task: the next task's booking retires the
    // previous one, and the reader's own task guard drops the line (in the
    // loop the previous task's conclusion has already printed by then).
    await statsDecomposeRun(dir, { task: "T-002", mode: "off", from: "override" })
    expect(await lines()).toHaveLength(2)
    // The guard: past this task's bucket the whole block is untrustworthy.
    await statsTask(dir, "T-002")
    expect(await taskEndLines(dir, "T-001")).toBeUndefined()
    // No record at all → the tri-state block keeps its exact prior shape.
    await statsTask(dir, "T-003")
    expect((await taskEndLines(dir, "T-003"))!).toHaveLength(2)
  })

  test("a leniently dropped bad record reads as no record", async () => {
    await statsTask(dir, "T-001")
    await Bun.write(join(dir, ".auto", "stats.json"), JSON.stringify({ v: 1, decompose: { task: "T-001", mode: "sideways", from: "field" } }))
    await flushStats(dir)
    await loadStats(dir)
    await statsTask(dir, "T-001")
    expect((await taskEndLines(dir, "T-001"))!).toHaveLength(2)
  })
})
