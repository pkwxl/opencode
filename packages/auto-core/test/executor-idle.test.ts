// The worker's idle-out predicate (plans/0340 — field record 0337 finding 3,
// remedy family 3; 0300's finding 3, its flavor 3). `busy()` is the one read
// the coordinator worker's idle loop makes (../auto-server/src/
// executor-worker.ts, one idle window after its last act): true re-arms the
// loop, false closes the socket and the run ends. Measured on the pre-fix
// tree: it counted a booked report awaiting its settlement beside the live
// leases, so the worker never idled out behind a pending report — the run
// stood live with no lease and no request (the field: 16+ minutes past the
// last executor act, 0300; three runs spawned by re-polls and killed by
// hand, 0337) — and the daemon's operation refusal beside a live run fenced
// the person's own reconcile operation for as long as the report pended.
// The ruled condition (0246 D5, its term defined by 0248 D8) is a channel
// attached — a live lease, or a request inside the idle window — or a step
// in flight; a booked report is neither: its lease died at the booking and
// its request completed with the settlement's own answer. The ruling
// (0340): `busy()` reads the live leases alone.
import { afterEach, expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { CONFIG_FILE } from "../src/config"
import { openExecutorCoordinator } from "../src/executor-coordinator"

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
const worker = { token: "worker", channel: "work" }
const peer = { token: "peer", channel: "other" }
const verifier = { token: "verifier", channel: "verify" }
const TASK = "T-001"
const SIBLING = "T-002"

// The serial floor over a declared unit: the grant's write surface is the
// declaration, so a seat outside it is the fence's refusal — the report
// books `ended` and its settlement answers blocked, the ledger shape the
// field's shares sat in (0300's T-029, 0337's T-068).
function project(units: { touches: string }[]) {
  const dir = mkdtempSync(join(tmpdir(), "executor-idle-"))
  roots.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n")
  write(dir, CONFIG_FILE, JSON.stringify({}))
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, "docs/R-01/P01-implement/todo.md", "# Phase\n")
  const lines: string[] = []
  for (const [i, unit] of units.entries()) {
    const id = `T-${String(i + 1).padStart(3, "0")}`
    const title = `Implement part ${i + 1}`
    lines.push(`- [ ] ${id} ${title}`)
    write(dir, `docs/${id}/todo.md`, `# ${title}\n\nDepends: none\nTouches: ${unit.touches}\n\n## Scope\n\nImplement the declared file.\n`)
  }
  write(dir, index, `# Tasks\n\n${lines.join("\n")}\n`)
  git(dir, "add", ".")
  git(dir, "commit", "-m", "Fixture")
  return dir
}

type Coordinator = Awaited<ReturnType<typeof openExecutorCoordinator>>
type Grant = Extract<Awaited<ReturnType<Coordinator["claim"]>>, { lease: string; kind: "execute" }>

async function claim(coordinator: Coordinator, actor: typeof worker, unit: string): Promise<Grant> {
  const result = await coordinator.claim(actor, unit, "execute")
  if (!("lease" in result) || result.kind !== "execute") throw new Error(JSON.stringify(result))
  return result
}

// The booked report: the share's declared seat written, an undeclared seat
// beside it — the landing fence refuses the settlement and the entry stands
// `ended` without a receipt, its lease dead.
async function pend(coordinator: Coordinator, dir: string, actor: typeof worker, unit: string, seat: string) {
  const grant = await claim(coordinator, actor, unit)
  write(dir, seat, "export const value = 1\n")
  write(dir, "src/outside.ts", "export const outside = true\n")
  expect(await coordinator.report(actor, grant.id, grant.lease, "ended")).toMatchObject({ kind: "blocked" })
  return grant
}

const ledgerFile = (dir: string) => join(dir, ".auto/executor-progress.json")
const bytes = (dir: string) => readFileSync(ledgerFile(dir), "utf8")

test("a booked report awaiting its settlement alone does not keep the worker alive", async () => {
  const dir = project([{ touches: "src/widget.ts" }])
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    await pend(coordinator, dir, worker, TASK, "src/widget.ts")
    expect(JSON.parse(bytes(dir))).toMatchObject([{ grant: { unit: TASK }, booking: { outcome: "ended" } }])
    expect(JSON.parse(bytes(dir))[0].booking).not.toHaveProperty("receipt")
    // The read is never a writer: the idle poll leaves the ledger's bytes.
    const before = bytes(dir)
    expect(await coordinator.busy()).toBe(false)
    expect(bytes(dir)).toBe(before)
  } finally {
    await coordinator.close()
  }
})

test("the floor: a live lease keeps the worker alive", async () => {
  const dir = project([{ touches: "src/widget.ts" }])
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    await claim(coordinator, worker, TASK)
    expect(await coordinator.busy()).toBe(true)
  } finally {
    await coordinator.close()
  }
})

test("a sibling's live lease beside the booked report keeps the worker alive; the lease dead, the report alone does not", async () => {
  // The doc tier — the only tier where a second lease stands beside a
  // report (the serial floor admits one lease, the worktree tier drains).
  const dir = project([{ touches: "docs/T-001/notes.md" }, { touches: "docs/T-002/notes.md" }])
  let clock = 1
  const coordinator = await openExecutorCoordinator(dir, { now: () => clock })
  try {
    // No lease is granted behind a pending report (select's wait), so the
    // beside-state is the one the field measures: the sibling's lease taken
    // before the report, still live when the settlement refuses.
    const sibling = await claim(coordinator, peer, SIBLING)
    expect(sibling.id).toBe(`${SIBLING} exec 1`)
    await pend(coordinator, dir, worker, TASK, "docs/T-001/notes.md")
    expect(await coordinator.busy()).toBe(true)
    // The sibling's deadline passes: nothing is live and nothing is in
    // flight — the booked report is the ledger's alone.
    clock = sibling.deadline
    expect(await coordinator.busy()).toBe(false)
  } finally {
    await coordinator.close()
  }
})

test("the floor: a settled lane reads idle", async () => {
  const dir = project([{ touches: "src/widget.ts" }])
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    expect(await coordinator.busy()).toBe(false)
    const grant = await claim(coordinator, worker, TASK)
    expect(await coordinator.report(worker, grant.id, grant.lease, "failed")).toMatchObject({ kind: "without-landing" })
    expect(await coordinator.busy()).toBe(false)
  } finally {
    await coordinator.close()
  }
})

// The worker's exit behind the booked report (the idle loop's close, the
// coordinator's own `close()`) loses nothing a fresh read cannot re-derive
// (P6): the booking is the ledger's, the pair re-serves, the settlement
// resumes on the original pair over the repaired tree.
test("the worker's exit behind the booked report loses nothing: a fresh coordinator re-derives the report, re-serves the pair and resumes the settlement", async () => {
  const dir = project([{ touches: "src/widget.ts" }])
  const grant = await (async () => {
    const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
    try {
      return await pend(coordinator, dir, worker, TASK, "src/widget.ts")
    } finally {
      await coordinator.close()
    }
  })()
  const before = bytes(dir)
  const coordinator = await openExecutorCoordinator(dir, { now: () => 2 })
  try {
    expect(await coordinator.ready(verifier)).toMatchObject({
      claimable: [],
      leases: [],
      pending: [{ kind: "wait", reason: "in-flight", actor: "workflow", detail: "A previous share requires settlement." }],
    })
    expect(await coordinator.brief(worker, TASK, "execute")).toMatchObject({ kind: "execute", id: grant.id, lease: grant.lease })
    expect(bytes(dir)).toBe(before)
    rmSync(join(dir, "src/outside.ts"))
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
  } finally {
    await coordinator.close()
  }
})
