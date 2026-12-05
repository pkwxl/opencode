// The record-seat class (plans/0343): a declared unit's own record files
// refused by the landing fence. Measured on the igb lane, twelve times (the
// stash-first receipts class): a unit's `Touches:` named its code seats, the
// lane protocol's own records — testplan.md, test-log.md, testhands/*.md —
// sat under the unit's `docs/T-NNN/` directory in neither key, and the fence
// refused them at landing after the work was done:
//   blocked/isolation actor:executor "Resolve out-of-scope edits before
//   replaying: docs/T-001/test-log.md, docs/T-001/testhands/build.md,
//   docs/T-001/testplan.md."
// The person stashed the records out, let the share settle, and restored
// them after. Reproduced on the committed tree (e5299a017) per tier before
// any change, two of the brief's premises corrected by the measurement:
//   declared serial floor  — REFUSED (the class; igb's tier — every unit
//                            declares, no lane tier on, the field's shape)
//   undeclared floor       — REFUSED, the same letter: roleOf classifies
//                            every docs/T-NNN/* as `artifact`, never
//                            freeform — 0259's ruled floor, not "lands"
//   doc tier               — lands (the reservation is docScope's)
//   worktree lane          — lands already (the same reservation since
//                            0099/0253 — not the class)
// The scoped tiers never met the class because their reservation is the
// effective scope — the declaration plus the unit's own directory (plans/
// 0099 D1's own-directory rule, docScope) — while a declared unit on the
// serial floor carries the raw declaration and nothing else.
//
// The ruling (0343): (A) the fence's one predicate derives the same set for
// a serial-floor entry's claim-time declaration through docScope, the rule's
// one home — a declared unit's own records land wherever its share does,
// never on whether the planner listed them; the never-set stays refused
// inside the own directory; the undeclared floor is byte-identical; no
// admission moves (the scoped tiers already compare effective scopes on both
// sides, measured). (B) The formulation collect reads every planned task's
// `Artifacts:` through the same predicate — a path the fence would refuse is
// answered while the planning session holds the remedy, in the collect's
// standing replayable voice. Measured beside (A): the takeover of a dead
// declared unit and a fix round's rewritten receipt shared the class; a
// person's in-window commit under the unit's own directory moves inside the
// share's write surface (0339's bound follows the one predicate); the park
// release note's re-merge surface (0096 D7) read the raw declaration — the
// rule's third reader, now the same set.
import { afterEach, expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { CONFIG_FILE } from "../src/config"
import { openExecutorCoordinator } from "../src/executor-coordinator"
import { renderTaskIndex, renderTaskTodo } from "../src/tasks"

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
const person = ["-c", "user.name=Person", "-c", "user.email=person@example.invalid"]
const pass = "# Verification\n\nThe changed source implements the task and leaves the other declared scopes intact.\n\nResult: PASS\n\n<!-- auto: eof -->\n"
const fail = "# Verification\n\n## Gaps\n\n### Gap 1 — Fix the value\n\nResult: FAIL expected value 2\n"

type Unit = { touches?: string; artifacts?: string }

function fixture(units: Unit[], config: Record<string, unknown> = {}) {
  const dir = mkdtempSync(join(tmpdir(), "executor-own-records-"))
  roots.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n")
  write(dir, CONFIG_FILE, JSON.stringify(config))
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, "docs/R-01/P01-implement/todo.md", "# Phase\n")
  const lines: string[] = []
  for (const [i, unit] of units.entries()) {
    const id = `T-${String(i + 1).padStart(3, "0")}`
    const title = `Implement part ${i + 1}`
    lines.push(`- [ ] ${id} ${title}`)
    write(dir, `docs/${id}/todo.md`, `# ${title}\n\nDepends: none\n${unit.touches === undefined ? "" : `Touches: ${unit.touches}\n`}${unit.artifacts === undefined ? "" : `Artifacts: ${unit.artifacts}\n`}\n## Scope\n\nImplement the declared file.\n`)
  }
  write(dir, index, `# Tasks\n\n${lines.join("\n")}\n`)
  git(dir, "add", ".")
  git(dir, "commit", "-m", "Fixture")
  return dir
}

// The field's shape: a code unit declaring its source seats and, in
// `Artifacts:`, its handoff and lane receipts — the records the fence
// refused sitting under the unit's own directory in neither key.
const fieldShape: Unit = { touches: "src/widget.ts", artifacts: "src/widget.ts, docs/T-001/handoff.md, docs/T-001/testhands/build.md" }
const declaredProject = () => fixture([fieldShape])
const undeclaredProject = () => fixture([{}])
const docProject = () => fixture([{ touches: "docs/T-001/notes.md" }])
const laneProject = () => fixture([fieldShape], { treeLanes: "on" })

// The lane protocol's own records, under the unit's directory: the test
// plan, the log, and two receipts (the field's six seats, four standing in).
const seats = ["docs/T-001/testplan.md", "docs/T-001/test-log.md", "docs/T-001/testhands/build.md", "docs/T-001/testhands/units.md"]
function records(at: string) {
  for (const seat of seats) write(at, seat, `# Record\n\n${seat}\n\n<!-- auto: eof -->\n`)
}

type Coordinator = Awaited<ReturnType<typeof openExecutorCoordinator>>
type Claim = Awaited<ReturnType<Coordinator["claim"]>>
type GrantOf<K extends "execute" | "verify" | "fix" | "formulate"> = Extract<Claim, { lease: string; kind: K }>
async function claim<K extends "execute" | "verify" | "fix" | "formulate">(coordinator: Coordinator, actor: typeof worker, unit?: string, kind?: K): Promise<GrantOf<K>> {
  const result = await coordinator.claim(actor, unit, kind)
  if (!("lease" in result) || result.kind !== (kind ?? "execute")) throw new Error(JSON.stringify(result))
  return result as GrantOf<K>
}

const changed = (at: string) => git(at, "diff-tree", "--no-commit-id", "--name-only", "-r", "HEAD").split("\n").sort()
const handoffDone = (at: string) => write(at, "docs/T-001/handoff.md", "# Handoff\n\nThe widget and its records are written.\n\nStatus: done\n")

function ledger(dir: string) {
  return JSON.parse(readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")) as {
    grant: { id: string; unit: string }
    touches?: string[]
    scope?: string[]
    booking?: { outcome?: string; parent?: string; receipt?: { kind: string; commit?: string } }
  }[]
}

// (A) — the defect, the field's shape on the declared serial floor: the
// share carries its code beside its own records and lands. Pre-fix (the
// table above): `blocked/isolation actor:executor "Resolve out-of-scope
// edits before replaying: docs/T-001/test-log.md, docs/T-001/testhands/
// build.md, docs/T-001/testplan.md, docs/T-001/testhands/units.md."` — the
// stash-first recovery the person performed twelve times.
test("the declared serial unit: a share carrying its own test plan, log and receipts lands — no stash-first recovery", async () => {
  const dir = declaredProject()
  const base = git(dir, "rev-parse", "HEAD")
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, "T-001", "execute")
    expect(grant.workspace).toBe(dir)
    write(dir, "src/widget.ts", "export const widget = 1\n")
    records(dir)
    const share = await coordinator.report(worker, grant.id, grant.lease, "ended")
    if (share.kind !== "landed") throw new Error(JSON.stringify(share))
    expect(changed(dir)).toEqual([...seats, "src/widget.ts"].sort())
    expect(git(dir, "rev-list", "--count", `${base}..HEAD`)).toBe("1")
    expect(git(dir, "ls-files", "--", ...seats).split("\n").sort()).toEqual([...seats].sort())
    // The verify judges the range; the close-out ticks and renames; the
    // records stand tracked in the closed unit.
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    write(dir, "docs/T-001/report.md", pass)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass", closeCommit: git(dir, "rev-parse", "HEAD") })
    expect(readFileSync(join(dir, index), "utf8")).toContain("- [x] T-001")
    expect(git(dir, "status", "--porcelain")).toBe("")
    expect(git(dir, "ls-files", "--", "docs/T-001/testhands/build.md")).toBe("docs/T-001/testhands/build.md")
  } finally {
    await coordinator.close()
  }
})

// The fix kind shares the scope arm: a repair round re-running its lane
// rewrites a receipt under the unit's directory. Pre-fix: `blocked/isolation
// actor:executor "Resolve out-of-scope edits before replaying:
// docs/T-001/testhands/build.md."`
test("the declared serial unit: a fix round re-running its lane lands the receipt it rewrote", async () => {
  const dir = declaredProject()
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, "T-001", "execute")
    write(dir, "src/widget.ts", "export const widget = 1\n")
    handoffDone(dir)
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    write(dir, "docs/T-001/gaps.md", fail)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "fail" })
    const fix = await claim(coordinator, worker, "T-001", "fix")
    write(dir, "src/widget.ts", "export const widget = 2\n")
    write(dir, "docs/T-001/testhands/build.md", "# Build receipt\n\nRewritten after the fix.\n\n<!-- auto: eof -->\n")
    const landed = await coordinator.report(worker, fix.id, fix.lease, "ended")
    if (landed.kind !== "landed") throw new Error(JSON.stringify(landed))
    expect(changed(dir)).toEqual(["docs/T-001/gaps.md", "docs/T-001/testhands/build.md", "src/widget.ts"])
  } finally {
    await coordinator.close()
  }
})

// The class at the claim route: a dead lease's retained records inside the
// own directory blocked the takeover. Pre-fix: `blocked/isolation
// actor:person "The previous attempt's workspace needs inspection before
// continuation."` — no executor move; the person stashing the records.
test("the declared serial unit, the lease dead: a successor's claim continues over the retained records and the share lands", async () => {
  const dir = declaredProject()
  let clock = 1
  let coordinator = await openExecutorCoordinator(dir, { now: () => clock })
  const first = await claim(coordinator, worker, "T-001", "execute")
  write(dir, "src/widget.ts", "export const widget = 1\n")
  records(dir)
  await coordinator.close()
  clock = first.deadline + 1
  coordinator = await openExecutorCoordinator(dir, { now: () => clock })
  try {
    const takeover = await claim(coordinator, peer, "T-001", "execute")
    expect(takeover.lease).not.toBe(first.lease)
    // The retained work is the continuation's: records and code land together.
    handoffDone(dir)
    const share = await coordinator.report(peer, takeover.id, takeover.lease, "ended")
    if (share.kind !== "landed") throw new Error(JSON.stringify(share))
    expect(changed(dir)).toEqual([...seats, "docs/T-001/handoff.md", "src/widget.ts"].sort())
  } finally {
    await coordinator.close()
  }
})

// (iii) — the standing refusal set stays in force inside the own directory:
// the unit state documents, the checklist and the indexes are the
// driver's (0246 D4 i, 0259's never-list) — refused for every kind, the
// person's cause, nothing landed; the records beside them are not named.
test("the never-set inside the own directory: the unit state documents, the checklist and the indexes stay refused, the records not named", async () => {
  const dir = declaredProject()
  const base = git(dir, "rev-parse", "HEAD")
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, "T-001", "execute")
    write(dir, "src/widget.ts", "export const widget = 1\n")
    records(dir)
    write(dir, "docs/T-001/subtasks.md", "# Forged checklist\n\n- [ ] a subtask\n")
    write(dir, "docs/T-001/todo.md", "# Implement part 1\n\nDepends: none\nTouches: src/widget.ts\n\n## Scope\n\nForged by the session.\n")
    write(dir, "docs/R-01/phases.md", "# Phases\n\n- [x] P01 implement\n")
    const blocked = await coordinator.report(worker, grant.id, grant.lease, "ended")
    expect(blocked).toMatchObject({ kind: "blocked", reason: "isolation", actor: "person" })
    if (blocked.kind !== "blocked") throw new Error(JSON.stringify(blocked))
    for (const refused of ["docs/T-001/subtasks.md", "docs/T-001/todo.md", "docs/R-01/phases.md"]) expect(blocked.detail).toContain(refused)
    for (const seat of seats) expect(blocked.detail).not.toContain(seat)
    expect(blocked.detail).toContain("The cause is outside this lease's permitted writes — a person must inspect the state; retrying cannot fix it.")
    expect(git(dir, "rev-parse", "HEAD")).toBe(base)
    // The person resolves their documents; the records land with the share.
    git(dir, "checkout", "--", "docs/T-001/todo.md", "docs/R-01/phases.md")
    rmSync(join(dir, "docs/T-001/subtasks.md"))
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    expect(changed(dir)).toEqual([...seats, "src/widget.ts"].sort())
  } finally {
    await coordinator.close()
  }
})

// The widening is the own directory alone: a sibling's directory and a seat
// outside it still fence by name — the holder's own remedy, byte-identical.
test("the widening is the own directory alone: a sibling's directory and a seat outside it fence by name", async () => {
  const dir = declaredProject()
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, "T-001", "execute")
    write(dir, "src/widget.ts", "export const widget = 1\n")
    records(dir)
    write(dir, "docs/T-002/notes.md", "# A sibling's document\n")
    write(dir, "docs/evidence/plan.md", "# A seat outside the own directory\n")
    const blocked = await coordinator.report(worker, grant.id, grant.lease, "ended")
    expect(blocked).toEqual({
      kind: "blocked", reason: "isolation", actor: "executor",
      detail: "Resolve out-of-scope edits before replaying: docs/T-002/notes.md, docs/evidence/plan.md.",
    })
    rmSync(join(dir, "docs/T-002"), { recursive: true, force: true })
    rmSync(join(dir, "docs/evidence"), { recursive: true, force: true })
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    expect(changed(dir)).toEqual([...seats, "src/widget.ts"].sort())
  } finally {
    await coordinator.close()
  }
})

// The floors (P10): the undeclared unit's freeform-only refusal is 0259's
// ruled posture, byte-identical (roleOf classifies every docs/T-NNN/* as
// `artifact` — the brief's "the undeclared floor lands" premise, measured
// false); the declared entry persists exactly what it persisted (the raw
// declaration, no scope — nothing new, P6); the doc tier lands as before.
test("the floors: the undeclared unit's freeform-only refusal, the declared entry's persisted shape and the doc tier's landing are byte-identical", async () => {
  {
    const dir = undeclaredProject()
    const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
    try {
      const grant = await claim(coordinator, worker, "T-001", "execute")
      write(dir, "src/anywhere.ts", "export const free = 1\n")
      records(dir)
      expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual({
        kind: "blocked", reason: "isolation", actor: "executor",
        detail: "Resolve out-of-scope edits before replaying: docs/T-001/test-log.md, docs/T-001/testhands/build.md, docs/T-001/testhands/units.md, docs/T-001/testplan.md.",
      })
    } finally {
      await coordinator.close()
    }
  }
  {
    const dir = declaredProject()
    const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
    try {
      const grant = await claim(coordinator, worker, "T-001", "execute")
      expect(ledger(dir)[0]).toMatchObject({ touches: ["src/widget.ts"] })
      expect(ledger(dir)[0]).not.toHaveProperty("scope")
      expect(grant).not.toHaveProperty("touches")
      // A share carrying only declared paths lands as it always did.
      write(dir, "src/widget.ts", "export const widget = 1\n")
      expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
      expect(changed(dir)).toEqual(["src/widget.ts"])
    } finally {
      await coordinator.close()
    }
  }
  {
    const dir = docProject()
    const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
    try {
      const grant = await claim(coordinator, worker, "T-001", "execute")
      expect(grant.workspace).toBe(dir)
      expect(ledger(dir)[0]).toMatchObject({ scope: ["docs/T-001/notes.md", "docs/T-001/"] })
      write(dir, "docs/T-001/notes.md", "# Notes\n\n<!-- auto: eof -->\n")
      records(dir)
      expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    } finally {
      await coordinator.close()
    }
  }
})

// The lane tier's floor: the lane's reservation was docScope's already
// (0099/0253; 0259's residual 1) — its share's own records landed before
// this ruling and land after, byte-identically.
test("the worktree lane: the share's own records land from the lane as before", async () => {
  const dir = laneProject()
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, "T-001", "execute")
    const lane = grant.workspace
    expect(lane).not.toBe(dir)
    write(lane, "src/widget.ts", "export const widget = 1\n")
    records(lane)
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    expect(verify.workspace).toBe(lane)
    write(lane, "docs/T-001/report.md", pass)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    // The lane lands as one merge: the records and the code on main.
    expect(readFileSync(join(dir, "src/widget.ts"), "utf8")).toBe("export const widget = 1\n")
    expect(git(dir, "ls-files", "--", ...seats).split("\n").sort()).toEqual([...seats].sort())
    expect(git(dir, "status", "--porcelain")).toBe("")
  } finally {
    await coordinator.close()
  }
})

// (ii) — the admission floor, measured: the scoped tiers already compare
// EFFECTIVE scopes on both sides (scopedDecision: the candidate's docScope
// against each reserved neighbor's persisted scope), so 0099 D1's own case —
// a sibling declaring only a shared file INSIDE a reserved unit's own
// directory, raw declarations disjoint — waits; a parent declaration
// (`docs/`, `src/`) waits; a disjoint sibling grants. The serial floor's
// reservation is whole-tree. Nothing here moves (P10).
test("the admission floor: the scoped tiers compare effective scopes as before; the serial floor's reservation is whole-tree", async () => {
  const shapes: [string, Unit[], Record<string, unknown>][] = [
    ["the doc tier, a shared file inside the reserved unit's own directory", [{ touches: "docs/T-001/notes.md" }, { touches: "docs/T-001/shared.md" }, { touches: "docs/T-003/notes.md" }], {}],
    ["the doc tier, a sibling declaring docs/", [{ touches: "docs/T-001/notes.md" }, { touches: "docs/" }, { touches: "docs/T-003/notes.md" }], {}],
    ["the lane tier, a sibling declaring the parent src/", [{ touches: "src/a/one.ts" }, { touches: "src/" }, { touches: "lib/three.ts" }], { treeLanes: "on" }],
  ]
  for (const [name, units, config] of shapes) {
    const dir = fixture(units, config)
    let clock = 1
    let coordinator = await openExecutorCoordinator(dir, { now: () => clock })
    const held = await claim(coordinator, worker, "T-001", "execute")
    write(held.workspace, "docs/T-001/handoff.md", "# Handoff\n\nStatus: done\n")
    await coordinator.close()
    clock = held.deadline + 1
    coordinator = await openExecutorCoordinator(dir, { now: () => clock })
    try {
      expect(await coordinator.claim(peer, "T-002", "execute"), name).toEqual({
        kind: "wait", reason: "in-flight", actor: "workflow", detail: "T-001 reserves an overlapping scope until settlement.",
      })
      expect(await coordinator.claim(peer, "T-003", "execute"), name).toMatchObject({ kind: "execute", unit: "T-003" })
    } finally {
      await coordinator.close()
    }
  }
  const dir = fixture([fieldShape, { touches: "docs/T-002/notes.md" }])
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    await claim(coordinator, worker, "T-001", "execute")
    expect(await coordinator.claim(peer, "T-002", "execute")).toMatchObject({ kind: "wait", reason: "lease-held", actor: "workflow" })
  } finally {
    await coordinator.close()
  }
})

// One home, the third reader: the park release note's re-merge surface (0096
// D7 — the blocker's changed paths ∩ the parked task's scope) reads the raw
// declaration, so a blocker that wrote under the parked task's own directory
// (a declared evidence doc — 0259's own shape) moved a file inside the
// task's write surface that the successor was never told to re-read.
// Pre-fix: the note named nothing of it.
test("one home, the third reader: the park release note's re-merge surface names a blocker's write under the parked task's own directory", async () => {
  const dir = fixture([{ touches: "src/first.ts" }, { touches: "src/second.ts, docs/T-001/evidence.md" }])
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const parked = await claim(coordinator, worker, "T-001", "execute")
    write(dir, "src/first.ts", "export const first = 1\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nResume after the dependency is available.\n\nStatus: park T-002\n")
    expect(await coordinator.report(worker, parked.id, parked.lease, "ended")).toMatchObject({ kind: "landed", parked: "T-002" })
    const blocker = await claim(coordinator, worker, "T-002", "execute")
    write(dir, "src/second.ts", "export const second = 2\n")
    write(dir, "docs/T-001/evidence.md", "# Evidence\n\n<!-- auto: eof -->\n")
    expect(await coordinator.report(worker, blocker.id, blocker.lease, "ended")).toMatchObject({ kind: "landed" })
    const verify = await claim(coordinator, verifier, "T-002", "verify")
    write(dir, "docs/T-002/report.md", pass)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    const resumed = await claim(coordinator, worker)
    expect(resumed.unit).toBe("T-001")
    expect(resumed.prompt).toContain("Release note — this task parked on T-002")
    expect(resumed.prompt).toContain("- docs/T-001/evidence.md")
    // The blocker's own scope writes are not this task's re-reads.
    expect(resumed.prompt).not.toContain("- src/second.ts")
  } finally {
    await coordinator.close()
  }
})

// 0339's bound follows the one predicate: a person's in-window commit under
// the unit's own directory now lies inside the share's write surface — not
// provably disjoint — and keeps the refusal, the letter naming the order;
// the order releases it. A commit outside the surface lands the share over
// it exactly as 0339 pinned (the control).
test("0339's bound follows the predicate: an in-window commit under the own directory is inside the write surface — refused with the order; outside it, the share lands over the commit as before", async () => {
  const order = (short: string) => `The share commits only onto that base: set the commit(s) since aside without losing them (a branch or stash of your own), return this branch to ${short} with the share's own uncommitted edits left in place, then retry this report, and bring the set-aside commits back after the share settles — person commits belong between shares, never inside a report window. Or the person completes the unit (T-001's done.md, committed) — a booked report over a completed unit books without landing at the next wire act. The cause is outside this lease's permitted writes — a person must inspect the state; retrying cannot fix it.`
  // The control: a commit outside the surface — 0339's class, untouched.
  {
    const dir = declaredProject()
    const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
    try {
      const grant = await claim(coordinator, worker, "T-001", "execute")
      write(dir, "src/widget.ts", "export const widget = 1\n")
      write(dir, "foreign.txt", "person edit\n")
      git(dir, "add", "foreign.txt")
      git(dir, ...person, "commit", "-m", "Person housekeeping")
      expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
      expect(readFileSync(join(dir, "foreign.txt"), "utf8")).toBe("person edit\n")
    } finally {
      await coordinator.close()
    }
  }
  // The own directory is inside the surface.
  const dir = declaredProject()
  const base = git(dir, "rev-parse", "HEAD")
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, "T-001", "execute")
    write(dir, "docs/T-001/design.md", "# Design\n\n<!-- auto: eof -->\n")
    git(dir, "add", "--", "docs/T-001/design.md")
    git(dir, ...person, "commit", "-m", "person: a design note inside the window")
    const moved = git(dir, "rev-parse", "HEAD")
    const expected: { kind: "blocked"; reason: "isolation"; actor: "person"; detail: string } = {
      kind: "blocked", reason: "isolation", actor: "person",
      detail: `HEAD moved outside the booked share since its booked base ${base.slice(0, 7)}. The person amendment(s) since that base touch this share's own write surface: docs/T-001/design.md. ${order(base.slice(0, 7))}`,
    }
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual(expected)
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual(expected)
    // The order releases it: the commit kept on a ref, the branch returned,
    // the retry lands on the base; the kept commit re-lands after.
    git(dir, "branch", "keep", moved)
    git(dir, "reset", "-q", "--soft", base)
    git(dir, "restore", `--source=${base}`, "--staged", "--worktree", "--", "docs/T-001/design.md")
    records(dir)
    const share = await coordinator.report(worker, grant.id, grant.lease, "ended")
    if (share.kind !== "landed") throw new Error(JSON.stringify(share))
    expect(git(dir, "rev-parse", "HEAD^")).toBe(base)
    expect(git(dir, "rev-parse", "keep")).toBe(moved)
    expect(changed(dir)).toEqual([...seats].sort())
  } finally {
    await coordinator.close()
  }
})

// —— (B): the formulation collect reads the planned declarations against the fence ——

const formulationIndex = "docs/R-01/P01-implement/tasks.md"
const formulateTitle = "Formulate the Implement tasks"

function formulationProject() {
  const dir = fixture([])
  write(dir, formulationIndex, renderTaskIndex("R-01.P01", [{ id: "T-004", title: formulateTitle }]))
  write(dir, "docs/T-004/todo.md", renderTaskTodo({
    id: "T-004", title: formulateTitle, phase: "R-01.P01", formulate: "R-01.P01", decompose: "whole", depends: "none",
    goal: "Formulate the complete task plan for the implementation phase from the named sources.",
    scope: "The planning input, the round brief and the prior phases' handovers.",
    acceptance: "Every obligation the Scope's inputs name is covered by a planned task.",
  }))
  git(dir, "add", ".")
  git(dir, "commit", "-m", "Formulation fixture")
  return dir
}

// A planned task's valid document, with the declarations the case names.
function planned(id: string, fields: { touches?: string; artifacts?: string }) {
  const todo = renderTaskTodo({
    id, title: `The ${id} deliverable`, ...(fields.touches === undefined ? {} : { touches: fields.touches }), phase: "R-01.P01",
    goal: `Deliver the ${id} work the plan names, complete and committed.`,
    scope: "The named modules, and the records the task's lanes write.",
    acceptance: "The modules read back with the declared behavior; the lane receipts stand under the task's directory.",
  })
  return fields.artifacts === undefined ? todo : todo.replace(/^Phase: (.+)$/m, `Phase: $1\nArtifacts: ${fields.artifacts}`)
}

// A planned task whose `Artifacts:` names a shared document its `Touches:`
// does not — the shape the fence refuses after the work is done, with no
// move inside the holder's grant (the unit's todo is never-set). Pre-fix:
// the plan landed and the refusal waited for the unit's share. Now the
// collect answers it in its standing voice — replayable, the remedy taught
// — and the amended plan lands.
test("(B) the collect: a planned task whose Artifacts names a path its write surface refuses is answered at formulation — replayable, nothing landed", async () => {
  const dir = formulationProject()
  const base = git(dir, "rev-parse", "HEAD")
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, undefined, "formulate")
    write(dir, formulationIndex, renderTaskIndex("R-01.P01", [{ id: "T-004", title: formulateTitle }, { id: "T-005", title: "The T-005 deliverable" }]))
    write(dir, "docs/T-005/todo.md", planned("T-005", { touches: "src/a/", artifacts: "src/a/, docs/shared.md, docs/T-005/handoff.md" }))
    const refused = await coordinator.report(worker, grant.id, grant.lease, "ended")
    expect(refused).toEqual({
      kind: "blocked", reason: "commitFailed", actor: "executor",
      detail: "the formulation output is invalid: docs/T-005/todo.md declares `docs/shared.md` in `Artifacts:` outside the unit's write surface — the landing fence would refuse the share carrying it. Add it to `Touches:` (a declared unit's write surface is its `Touches:` plus its own `docs/T-005/` directory), or drop it from `Artifacts:`",
    })
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual(refused)
    expect(git(dir, "rev-parse", "HEAD")).toBe(base)
    // The planner's remedy — a write inside its own family.
    write(dir, "docs/T-005/todo.md", planned("T-005", { touches: "src/a/, docs/shared.md", artifacts: "src/a/, docs/shared.md, docs/T-005/handoff.md" }))
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    expect(git(dir, "log", "--format=%s", "-1")).toContain("T-004 formulate 1")
  } finally {
    await coordinator.close()
  }
})

// (B)'s floor: the field's own shape passes by construction — `Artifacts:`
// naming the unit's handoff and lane receipts under a code declaration is
// inside the write surface (the own directory needs no declaration); a
// pre-existing row (the fixed prefix) is never the session's to answer for.
test("(B) the floor: the field's shape — Artifacts naming the unit's own receipts under a code declaration — lands the plan; a pre-existing row is not judged", async () => {
  const dir = formulationProject()
  // A person-added row the session plans beside: its own document declares
  // a shared artifact it does not declare — the prefix's, not the session's.
  write(dir, formulationIndex, renderTaskIndex("R-01.P01", [{ id: "T-004", title: formulateTitle }, { id: "T-001", title: "The person's task" }]))
  write(dir, "docs/T-001/todo.md", planned("T-001", { touches: "src/a/", artifacts: "src/a/, docs/shared.md" }))
  git(dir, "add", ".")
  git(dir, "commit", "-m", "The person's row")
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, undefined, "formulate")
    write(dir, formulationIndex, renderTaskIndex("R-01.P01", [{ id: "T-004", title: formulateTitle }, { id: "T-001", title: "The person's task" }, { id: "T-006", title: "The T-006 deliverable" }]))
    write(dir, "docs/T-006/todo.md", planned("T-006", { touches: "src/b/", artifacts: "src/b/, docs/T-006/handoff.md, docs/T-006/testhands/build.md, docs/T-006/test-log.md" }))
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
  } finally {
    await coordinator.close()
  }
})

// (B)'s other arms, each through the same predicate: a driver-exclusive
// document is no task's artifact whatever the declaration says; a unit that
// declares nothing writes freeform paths and its handoff alone — the
// freeform-only floor the fence keeps (0259), stated while the planner can
// declare the own directory.
test("(B) the other arms: a driver-exclusive document, and an undeclared unit's process-tree artifact, are answered with the remedy that works", async () => {
  const dir = formulationProject()
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, undefined, "formulate")
    write(dir, formulationIndex, renderTaskIndex("R-01.P01", [{ id: "T-004", title: formulateTitle }, { id: "T-005", title: "The T-005 deliverable" }]))
    write(dir, "docs/T-005/todo.md", planned("T-005", { touches: "src/a/, docs/T-005/subtasks.md", artifacts: "src/a/, docs/T-005/subtasks.md" }))
    const exclusive = await coordinator.report(worker, grant.id, grant.lease, "ended")
    expect(exclusive).toEqual({
      kind: "blocked", reason: "commitFailed", actor: "executor",
      detail: "the formulation output is invalid: docs/T-005/todo.md declares `docs/T-005/subtasks.md` in `Artifacts:` — a driver-exclusive document no task's share writes; drop it from `Artifacts:`",
    })
    write(dir, "docs/T-005/todo.md", planned("T-005", { artifacts: "src/a/, docs/T-005/testhands/build.md" }))
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual({
      kind: "blocked", reason: "commitFailed", actor: "executor",
      detail: "the formulation output is invalid: docs/T-005/todo.md declares `docs/T-005/testhands/build.md` in `Artifacts:` outside the unit's write surface — the landing fence would refuse the share carrying it. A task that declares no `Touches:` writes freeform paths and its handoff alone: declare `docs/T-005/` in `Touches:` (a declared unit's own directory is inside its write surface, whatever it lists), or drop the path from `Artifacts:`",
    })
    // The undeclared unit's freeform deliverable and its handoff pass.
    write(dir, "docs/T-005/todo.md", planned("T-005", { artifacts: "src/a/, docs/T-005/handoff.md" }))
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
  } finally {
    await coordinator.close()
  }
})
