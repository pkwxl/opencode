// The plan-load answer suite (plans/0345). The field's measurement (the
// estate's executor sitting 32, 2026-12-04): during a live formulate share
// the holder wrote the phase's task index first and its task documents one
// by one; every wire act on that lane reads the executor snapshot at its
// head, the snapshot's `loadPlan` threw for the listed row whose
// `docs/T-NNN/` held neither state document, and the plain Error flew past
// `composed()` to the worker — a 500 carrying a fixed string, no run id and
// no message; the hub read the 500s as coordinator corruption, its renewal
// loop died with the writer child, and the operator killed three runs that
// only coincided with the children finishing. A committed flavor stands
// beside it (2026-12-03: a person-class commit landed an index row before
// its unit document — every act answered 500 until the commit was reverted).
// Measured on the committed tree (`0b6f9f8a7`): every act below rejects
// there with the loader's own message — from the snapshot's `loadPlan` while
// the lease is live, and from the head sweep's `unitCompleted` once it is
// dead. The ruling (D1): a plan-load failure inside the snapshot is an
// answer, never a throw — `wait/in-flight` while the invalid state is
// uncommitted (a writer is mid-act, P20), the person's `blocked/unreadable`
// once it is committed; (D2) a live lease's renewal is never lost to it.
import { afterEach, expect, spyOn, test } from "bun:test"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { CONFIG_FILE } from "../src/config"
import { openExecutorCoordinator } from "../src/executor-coordinator"
import { readExecutorAdmissionBlock, type ExecutorPreview } from "../src/executor-steps"
import * as gitModule from "../src/git"
import { currentPhase, readPhases } from "../src/phases"
import * as taskStore from "../src/tasks"

const roots: string[] = []
afterEach(() => {
  for (const dir of roots.splice(0)) rmSync(dir, { recursive: true, force: true })
})

function write(dir: string, path: string, text: string) {
  const file = join(dir, path)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text)
}

function git(dir: string, ...args: string[]) {
  const result = Bun.spawnSync(["git", "-C", dir, ...args])
  if (result.exitCode) throw new Error(result.stderr.toString())
  return result.stdout.toString().trim()
}

const index = "docs/R-01/P01-implement/tasks.md"
const holder = { token: "holder", channel: "formulator" }
const verifier = { token: "verifier", channel: "verify" }
const person = ["-c", "user.name=Person", "-c", "user.email=person@example.invalid"]
const ROW = "- [ ] T-002 Task two"
const TASK_DOC = "# T-002: Task two\n\nPhase: R-01.P01\nDepends: none\n\n## Goal\n\nDeliver it.\n\n## Scope\n\nDo it.\n\n## Acceptance\n\nIt works.\n\n<!-- auto: eof -->\n"

// A project whose phase stands over its formulation unit (the wire e2e's
// formulation fixture shape): the index lists T-001 alone, its todo the
// driver-constructed Formulate unit, everything committed.
function project() {
  const dir = mkdtempSync(join(tmpdir(), "executor-snapshot-"))
  roots.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n")
  write(dir, CONFIG_FILE, JSON.stringify({}))
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, "docs/R-01/P01-implement/todo.md", "# Phase\n")
  write(dir, "docs/T-001/todo.md", [
    "# T-001: Formulate the Implement tasks",
    "Phase: R-01.P01",
    "Formulate: R-01.P01",
    "",
    "## Goal",
    "",
    "Formulate the implementation phase's complete task plan from the named sources.",
    "",
    "## Scope",
    "",
    "The planning input, the project brief and the round brief.",
    "",
    "## Acceptance",
    "",
    "Every obligation the Scope's inputs name is covered by a planned task.",
    "",
    "<!-- auto: eof -->",
    "",
  ].join("\n"))
  write(dir, index, `# Tasks\n\n- [ ] T-001 Formulate the Implement tasks\n`)
  git(dir, "add", ".")
  git(dir, "commit", "-m", "Fixture")
  return dir
}

type Coordinator = Awaited<ReturnType<typeof openExecutorCoordinator>>
type FormulateGrant = Extract<Awaited<ReturnType<Coordinator["claim"]>>, { kind: "formulate" }>

// The field's write window: the formulation share lists its next row before
// the row's document exists (the order the brief prescribes against —
// plans/0345 D4).
function listRow(dir: string) {
  write(dir, index, `${readFileSync(join(dir, index), "utf8")}${ROW}\n`)
}

// The loader's own message over the tree as it stands — the one message
// every answer below carries verbatim (never a second wording of it).
async function loaderMessage(dir: string) {
  const round = await readPhases(dir)
  if (!round) throw new Error("the fixture has no round")
  const phase = currentPhase(round)
  if (!phase) throw new Error("the fixture's phase is not current")
  return (await taskStore.loadPlan(dir, phase).catch((error: Error) => error.message)) as string
}

type Blocked = Extract<ExecutorPreview, { kind: "blocked" }>
type Wait = Extract<ExecutorPreview, { kind: "wait" }>

async function claimFormulation(coordinator: Coordinator) {
  const grant = await coordinator.claim(holder, "T-001", "formulate")
  if (grant.kind !== "formulate") throw new Error(JSON.stringify(grant))
  return grant as FormulateGrant
}

function bookedDeadline(dir: string) {
  return (JSON.parse(readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")) as { grant: { deadline: number } }[])[0]!.grant.deadline
}

test("a committed index row without its document answers every act — the person's blocked unreadable step carrying the loader's message, never a thrown error", async () => {
  const dir = project()
  listRow(dir)
  git(dir, "add", "--", index)
  git(dir, ...person, "commit", "-m", "person: an index row landed before its document")
  const message = await loaderMessage(dir)
  expect(message).toContain("docs/T-002/ has neither todo.md nor done.md")
  const step: Blocked = {
    kind: "blocked", reason: "unreadable", actor: "person",
    detail: `${message} — the index as committed is the person's edit: restore the row's document or remove the row, commit, and re-run`,
  }
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    // The menu carries the held row; the step-shaped acts answer the step;
    // the idle read answers its boolean — none of them rejects.
    const menu = await coordinator.ready(verifier)
    expect(menu.claimable).toEqual([])
    expect(menu.pending).toEqual([step])
    expect(await coordinator.claim(verifier)).toEqual(step)
    expect(await coordinator.claim(verifier, "T-001", "formulate")).toEqual(step)
    expect(await coordinator.next(verifier)).toEqual(step)
    expect(await coordinator.verification(verifier)).toEqual(step)
    expect(await coordinator.busy()).toBe(false)
  } finally {
    await coordinator.close()
  }
})

test("the same row uncommitted answers the in-flight wait — the phase's task index is being written", async () => {
  const dir = project()
  listRow(dir)
  const message = await loaderMessage(dir)
  const step: Wait = {
    kind: "wait", reason: "in-flight", actor: "workflow",
    detail: `the phase's task index is being written (${message}): a formulation share lists its task rows before their documents — the answer clears when the holder finishes; nothing to reload`,
  }
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const menu = await coordinator.ready(verifier)
    expect(menu.claimable).toEqual([])
    expect(menu.pending).toEqual([step])
    expect(await coordinator.claim(verifier)).toEqual(step)
    expect(await coordinator.next(verifier)).toEqual(step)
    expect(await coordinator.busy()).toBe(false)
  } finally {
    await coordinator.close()
  }
})

test("the field's own shape: a live formulation lease over the write window — the heartbeat renews and answers, the menu's head read carries the row, and the document's landing restores the ordinary menu", async () => {
  const dir = project()
  let clock = 1
  const coordinator = await openExecutorCoordinator(dir, { now: () => clock })
  try {
    const grant = await claimFormulation(coordinator)
    listRow(dir)
    // The renewal precedes the menu (D2, P20): the deadline is renewed and
    // persisted whatever the snapshot reads — the pre-fix tree rejected the
    // act after the renewal, and the hub's renewal loop died on the 500.
    clock += 1000
    const pair = { step: grant.id, lease: grant.lease }
    const beat = await coordinator.heartbeat(holder, [pair])
    expect(beat.leases).toMatchObject([{ ...pair, deadline: grant.deadline + 1000 }])
    expect(bookedDeadline(dir)).toBe(grant.deadline + 1000)
    // The lease arm reads the lease alone (plans/0319 Stage A2's standing
    // pin: a live lease stands over a snapshot refusal, the refusal dropped
    // by the lease arm) — the read at the menu's head is the in-flight step.
    expect(beat.claimable).toEqual([])
    expect(beat.pending).toEqual([])
    const message = await loaderMessage(dir)
    expect(await readExecutorAdmissionBlock(dir)).toEqual({
      kind: "wait", reason: "in-flight", actor: "workflow",
      detail: `the phase's task index is being written (${message}): a formulation share lists its task rows before their documents — the answer clears when the holder finishes; nothing to reload`,
    })
    // A fresh claimant reads the live serial lease's own answer, as it does
    // over any state — the lease's wait precedes the plan's (P20).
    expect((await coordinator.ready(verifier)).pending).toMatchObject([{ kind: "wait", reason: "lease-held", actor: "workflow", detail: expect.stringContaining("Lease held by channel formulator") }])
    expect(await coordinator.claim(verifier)).toMatchObject({ kind: "wait", reason: "lease-held" })
    // The holder's own brief refresh reads no snapshot: the lease re-serves
    // its grant.
    expect(await coordinator.claim(holder, "T-001", "formulate")).toMatchObject({ kind: "formulate", id: grant.id, lease: grant.lease })
    // The document lands: the window closes and the plan loads again — the
    // ordinary menu stands, the live lease still read by a fresh claimant.
    write(dir, "docs/T-002/todo.md", TASK_DOC)
    expect(await readExecutorAdmissionBlock(dir)).toBeUndefined()
    const after = await coordinator.ready(verifier)
    expect(after.claimable).toEqual([])
    expect(after.pending).toMatchObject([{ kind: "wait", reason: "lease-held", actor: "workflow", detail: expect.stringContaining("Lease held by channel formulator") }])
    // The holder surrenders the lease: the continuation routes the
    // formulation share to a successor over the retained writes.
    await coordinator.release(holder, grant.id, grant.lease)
    const takeover = await coordinator.ready(verifier)
    expect(takeover.claimable).toMatchObject([{ unit: "T-001", kinds: ["formulate"] }])
    expect(takeover.pending).toEqual([])
  } finally {
    await coordinator.close()
  }
})

test("the committed flavor under a live lease: the renewal stands, the head read answers the person's step, and the person's restore returns the ordinary menu", async () => {
  const dir = project()
  let clock = 1
  const coordinator = await openExecutorCoordinator(dir, { now: () => clock })
  try {
    const grant = await claimFormulation(coordinator)
    listRow(dir)
    git(dir, "add", "--", index)
    git(dir, ...person, "commit", "-m", "person: an index row landed before its document")
    clock += 1000
    const pair = { step: grant.id, lease: grant.lease }
    const beat = await coordinator.heartbeat(holder, [pair])
    expect(beat.leases).toMatchObject([{ ...pair, deadline: grant.deadline + 1000 }])
    expect(bookedDeadline(dir)).toBe(grant.deadline + 1000)
    expect(beat.pending).toEqual([])
    const message = await loaderMessage(dir)
    // The read at the menu's head is the person's step (the lease arm
    // drops it — 0319's pin); a fresh claimant reads the live lease.
    expect(await readExecutorAdmissionBlock(dir)).toEqual({
      kind: "blocked", reason: "unreadable", actor: "person",
      detail: `${message} — the index as committed is the person's edit: restore the row's document or remove the row, commit, and re-run`,
    })
    expect((await coordinator.ready(verifier)).pending).toMatchObject([{ kind: "wait", reason: "lease-held" }])
    // The person follows the remedy: the row's document, committed.
    write(dir, "docs/T-002/todo.md", TASK_DOC)
    git(dir, "add", "--", "docs/T-002/todo.md")
    git(dir, ...person, "commit", "-m", "person: restore the row's document")
    expect(await readExecutorAdmissionBlock(dir)).toBeUndefined()
    const after = await coordinator.ready(verifier)
    expect(after.claimable).toEqual([])
    expect(after.pending).toMatchObject([{ kind: "wait", reason: "lease-held", actor: "workflow", detail: expect.stringContaining("Lease held by channel formulator") }])
  } finally {
    await coordinator.close()
  }
})

test("the head sweep's own read: a dead lease over the half-written index declines and the act answers — the person's forced arm books over the unreadable plan", async () => {
  const dir = project()
  let clock = 1
  const coordinator = await openExecutorCoordinator(dir, { now: () => clock })
  try {
    const grant = await claimFormulation(coordinator)
    listRow(dir)
    // The lease dies inside the window (the renewals the field measured
    // stopping): the sweep's completion read reaches the plan before any
    // snapshot does — the pre-fix tree rejected every act from
    // `unitCompleted`, one frame deeper than the run tails showed.
    clock = grant.deadline + 1
    const message = await loaderMessage(dir)
    const menu = await coordinator.ready(verifier)
    expect(menu.claimable).toEqual([])
    expect(menu.pending).toEqual([{
      kind: "wait", reason: "in-flight", actor: "workflow",
      detail: `the phase's task index is being written (${message}): a formulation share lists its task rows before their documents — the answer clears when the holder finishes; nothing to reload`,
    }])
    expect(await coordinator.busy()).toBe(false)
    // Nothing books over a record that cannot be read (the conservative
    // direction), and the person's forced arm stays reachable: it books the
    // dead lease by name without the plan.
    expect((JSON.parse(readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")) as { booking?: unknown }[])[0]!.booking).toBeUndefined()
    expect(await coordinator.reconcile("T-001")).toMatchObject({ lines: [expect.stringContaining("reconciled the dead lease")] })
  } finally {
    await coordinator.close()
  }
})

test("the committed-or-in-flight reading derives from git alone: a row's directory with uncommitted paths reads in flight over a committed index", async () => {
  const dir = project()
  listRow(dir)
  git(dir, "add", "--", index)
  git(dir, ...person, "commit", "-m", "person: an index row landed before its document")
  // Committed and still: the person's step.
  expect(await readExecutorAdmissionBlock(dir)).toMatchObject({ kind: "blocked", reason: "unreadable", actor: "person" })
  // A writer under the row's own directory (untracked paths): the state is
  // in flight again — the document may be a save away.
  write(dir, "docs/T-002/notes.md", "# Notes\n")
  expect(await readExecutorAdmissionBlock(dir)).toMatchObject({ kind: "wait", reason: "in-flight", actor: "workflow", detail: expect.stringContaining("the phase's task index is being written") })
})

test("the reading answers the conservative direction when git cannot answer it — an unreadable status reads committed", async () => {
  const dir = project()
  listRow(dir)
  expect(await readExecutorAdmissionBlock(dir)).toMatchObject({ kind: "wait", reason: "in-flight" })
  const read = gitModule.statusEntriesRead
  let reads = 0
  const seen = spyOn(gitModule, "statusEntriesRead").mockImplementation((...args: Parameters<typeof read>) =>
    (++reads === 1 ? read(...args) : undefined) as ReturnType<typeof read>)
  try {
    // The tree's own status read (the snapshot's first) stands; the one the
    // refusal's reading makes is the one git cannot answer.
    expect(await readExecutorAdmissionBlock(dir)).toMatchObject({
      kind: "blocked", reason: "unreadable", actor: "person",
      detail: expect.stringContaining("the index as committed is the person's edit: restore the row's document or remove the row, commit, and re-run"),
    })
  } finally {
    seen.mockRestore()
  }
})

test("the loader's other refusals answer in the same shape with their own cause — a field grammar problem names the plan, never a row without its document", async () => {
  const dir = project()
  write(dir, index, `# Tasks\n\n- [ ] T-001 Formulate the Implement tasks\n${ROW}\n`)
  write(dir, "docs/T-002/todo.md", TASK_DOC.replace("Depends: none", "Depends: T-099"))
  git(dir, "add", ".")
  git(dir, ...person, "commit", "-m", "person: a field naming a task that does not exist")
  const message = await loaderMessage(dir)
  expect(message).toContain("has grammar problems: T-002 depends on unknown T-099")
  // Committed: the person's edit, the remedy the message already names.
  expect(await readExecutorAdmissionBlock(dir)).toEqual({
    kind: "blocked", reason: "unreadable", actor: "person",
    detail: `${message} — the plan as committed is the person's edit: correct what the message names, commit, and re-run`,
  })
  // The same fault uncommitted — the person's hand edit between two saves
  // of the field: a writer is mid-act, and the clause names the plan.
  write(dir, "docs/T-002/todo.md", TASK_DOC)
  git(dir, "add", "--", "docs/T-002/todo.md")
  git(dir, ...person, "commit", "-m", "person: the field corrected")
  expect(await readExecutorAdmissionBlock(dir)).toBeUndefined()
  write(dir, "docs/T-002/todo.md", TASK_DOC.replace("Depends: none", "Depends: T-099"))
  expect(await loaderMessage(dir)).toBe(message)
  const inFlight = await readExecutorAdmissionBlock(dir)
  expect(inFlight).toEqual({
    kind: "wait", reason: "in-flight", actor: "workflow",
    detail: `the phase's plan is being edited (${message}) — the answer clears when the writer finishes; nothing to reload`,
  })
})

test("a throw that is not the loader's refusal still flies — composed() answers the known classes alone (P12)", async () => {
  const dir = project()
  listRow(dir)
  // The control: the same state answers through the loader's class.
  expect(await readExecutorAdmissionBlock(dir)).toMatchObject({ kind: "wait", reason: "in-flight" })
  const seen = spyOn(taskStore, "loadPlan").mockRejectedValue(new Error("a tool fault inside the snapshot"))
  try {
    await expect(readExecutorAdmissionBlock(dir)).rejects.toThrow("a tool fault inside the snapshot")
    const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
    try {
      await expect(coordinator.ready(verifier)).rejects.toThrow("a tool fault inside the snapshot")
    } finally {
      await coordinator.close()
    }
  } finally {
    seen.mockRestore()
  }
})
