// The policy record on the wire (plans/0319 Stage C3, plans/0353): every
// grant and the `ready` menu carry the record of the composition the grant's
// prompt was rendered under — the execution-time composition exists nowhere
// else. The daemon's serializer is the wire's other half and its pins live in
// auto-server's suites (the package boundary); this file pins the menu's two
// rows over real repositories — a claimable row carrying the record the
// claim of that row grants, a lease row carrying the claimed record from the
// ledger and never a fresh derivation's — and the lease arm's floor: it
// derives nothing, pinned on the engine's own observer. No comparison of a
// recorded record with a live one lives on the wire: the lease rule is the
// drift family's (plans/0319 Stage C4).
import { afterEach, describe, expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { ensureCloseAudit } from "../src/close-audit"
import { CONFIG_FILE } from "../src/config"
import { readExecutorPreview, constructPhaseFloor } from "../src/executor-steps"
import { openExecutorCoordinator } from "../src/executor-coordinator"
import { readPhases } from "../src/phases"
import { renderTaskIndex } from "../src/tasks"
import { observeRenders, type RenderEvent } from "../src/template"

const TEMPLATES = join(import.meta.dir, "..", "templates")

// —— fixtures ——

const projects: string[] = []
afterEach(() => {
  observeRenders(undefined)
  for (const dir of projects.splice(0)) rmSync(dir, { recursive: true, force: true })
})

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
function commit(dir: string, subject = "Fixture") {
  git(dir, "add", ".")
  git(dir, "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-qm", subject)
}
function project(config: Record<string, unknown> = {}) {
  const dir = mkdtempSync(join(tmpdir(), "policy-wire-"))
  projects.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n")
  write(dir, CONFIG_FILE, JSON.stringify(config))
  return dir
}

const worker = { token: "worker", channel: "work" }
const verifier = { token: "verifier", channel: "verify" }
const peer = { token: "peer", channel: "other" }
const PHASE = "docs/R-01/P01-implement"
const INDEX = `${PHASE}/tasks.md`
const PASS = "# Verification\n\nThe changed source implements the task and leaves the other declared scopes intact.\n\nResult: PASS\n\n<!-- auto: eof -->\n"
const FAIL = "# Verification\n\n## Gaps\n\n### Gap 1 — Fix the value\n\nResult: FAIL expected value 2\n"
const HANDOFF_DONE = "# Handoff\n\nStatus: done\n"
const ROUND_GOAL = "PROBE-ROUND: ship the widget."
const PLAN_INPUT = "Reimplement the widget from the specification alone."
const PLAN_INPUT_DOC = `${PHASE}/plan-input.md`
const CHARTER = "# verify\n\n## guarantees\n\n### verify-plan\n\nThe charter bar the plan must serve: every obligation the sources name becomes a planned task.\n"

type Coordinator = Awaited<ReturnType<typeof openExecutorCoordinator>>
type Claim = Awaited<ReturnType<Coordinator["claim"]>>
type Grant = Extract<Claim, { lease: string }>
type Kind = Grant["kind"]
type Policy = NonNullable<Grant["policy"]>
type Menu = Awaited<ReturnType<Coordinator["ready"]>>

// A round of one implement phase and its task units (each declaring a code
// scope), a round brief standing beside them; under `treeLanes` each unit is
// a lane of its own.
function taskProject(config: Record<string, unknown> = {}, units = 1) {
  const dir = project(config)
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, `${PHASE}/todo.md`, "# Phase\n")
  write(dir, "docs/R-01/round.md", `# Round R-01\n\n## Goal\n\n${ROUND_GOAL}\n`)
  const lines: string[] = []
  for (let i = 0; i < units; i++) {
    const id = `T-${String(i + 1).padStart(3, "0")}`
    lines.push(`- [ ] ${id} Implement part ${i + 1}`)
    write(dir, `docs/${id}/todo.md`, `# Implement part ${i + 1}\n\nDepends: none\nTouches: src/widget-${i + 1}.ts\n\n## Scope\n\nImplement the declared file.\n`)
  }
  write(dir, INDEX, `# Tasks\n\n${lines.join("\n")}\n`)
  commit(dir)
  return dir
}
// A formulation unit standing in a hand-seeded index (0095 D1's shape).
function formulationProject() {
  const dir = project()
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, `${PHASE}/todo.md`, "# Phase\n")
  write(dir, INDEX, renderTaskIndex("R-01.P01", [{ id: "T-004", title: "Formulate the Implement tasks" }]))
  write(dir, "docs/T-004/todo.md", [
    "# T-004: Formulate the Implement tasks", "Phase: R-01.P01", "Formulate: R-01.P01", "Decompose: whole", "Depends: none", "",
    "## Goal", "", "Formulate the complete task plan for the implementation phase from the named sources.", "",
    "## Scope", "", "The planning input, the round brief and the prior phases' handovers.", "",
    "## Acceptance", "", "Every obligation the Scope's inputs name is covered by a planned task.", "", "<!-- auto: eof -->", "",
  ].join("\n"))
  commit(dir)
  return dir
}
// A formulation unit standing over its floor todo, under a pack that
// declares a plan charter — the synthesize grant's shape.
function floorProject() {
  const dir = project({ intent: "verify" })
  write(dir, ".opencode/auto/intents/verify.md", CHARTER)
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, `${PHASE}/todo.md`, "# Phase\n")
  write(dir, PLAN_INPUT_DOC, `${PLAN_INPUT}\n`)
  write(dir, "docs/R-01/round.md", `# Round R-01\n\n## Goal\n\n${ROUND_GOAL}\n`)
  commit(dir)
  return dir
}
async function floorUnit(dir: string) {
  const landed = await constructPhaseFloor(dir, (await readPhases(dir))!.phases[0]!)
  if (landed.type !== "constructed") throw new Error(JSON.stringify(landed))
  return landed.id
}
// The phase boundary: every task done, the handover missing, a next phase
// listed — the distill grant's shape.
function boundaryProject() {
  const dir = project()
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n- [ ] P02 design\n")
  write(dir, `${PHASE}/todo.md`, "# Phase\n")
  write(dir, "docs/R-01/P02-design/todo.md", "# Phase\n")
  write(dir, INDEX, "# Tasks\n\n- [x] T-001 Ship the widget\n")
  write(dir, "docs/T-001/done.md", "# Ship the widget\n")
  commit(dir)
  return dir
}
// The closing round with its assurance table — the close-audit unit's shape.
async function closingProject() {
  const dir = project()
  write(dir, "docs/R-01/phases.md", "# Phases\n\nKind: open\n\n- [ ] P01 implement\n")
  write(dir, `${PHASE}/todo.md`, "# Phase\n")
  write(dir, INDEX, "# Tasks\n\n- [x] T-001 task T-001\n")
  write(dir, "docs/T-001/done.md", "# T-001: task T-001\n")
  write(dir, "docs/R-01/round.md", "# Round R-01\n\n## Close\n\n- The round's work is restated in the target's own docs; nothing accepted as lost.\n")
  write(dir, "docs/assurance.md", [
    "# Assurance", "",
    "| id | invariant | kind | watched surface | cadence | close | baseline |",
    "| --- | --- | --- | --- | --- | --- | --- | --- | --- |",
    "| S-20 | clean-room independence | judgment | crossing events | every-round | close-due |  |",
  ].join("\n"))
  commit(dir, "closing shape, the table declared")
  const audit = await ensureCloseAudit(dir, 1)
  if (audit.type !== "constructed") throw new Error(JSON.stringify(audit))
  return dir
}

async function claim(coordinator: Coordinator, who: typeof worker, unit?: string, kind?: Kind): Promise<Grant> {
  const result = await coordinator.claim(who, unit, kind)
  if (!("lease" in result)) throw new Error(JSON.stringify(result))
  return result as Grant
}
const rowOf = (menu: Menu, unit: string) => {
  const row = menu.claimable.find((entry) => entry.unit === unit)
  if (row === undefined) throw new Error(JSON.stringify(menu))
  return row
}
type Row = { grant: { id: string; unit: string; kind: Kind; policy?: Policy } }
const ledger = (dir: string): Row[] => JSON.parse(readFileSync(join(dir, ".auto/executor-progress.json"), "utf8"))
const layerNames = (policy: Policy) => Object.keys(policy.layers)
const HEX64 = /^[0-9a-f]{64}$/

describe("the claimable rows — the record the claim of the row grants", () => {
  // Every kind: `ready` names the row with the record, the claim that follows
  // re-derives the same composition, and the two are one record — the layers
  // the kind binds (plans/0352's measured table), each a full identity.
  test("every kind: a claimable row's `policy` deep-equals the record the claim of that row grants — `ready`, then `claim`", async () => {
    const table: Record<Kind, string[]> = {
      execute: ["frame", "intent", "mode", "phase", "unit"],
      verify: ["frame", "intent", "mode", "phase", "unit"],
      fix: ["frame", "intent", "mode", "phase", "unit"],
      formulate: ["frame", "intent", "mode", "phase", "unit"],
      audit: ["frame", "intent", "mode", "phase", "unit"],
      synthesize: ["frame", "intent", "phase", "round"],
      distill: ["frame", "intent", "phase"],
    }
    const seen: Partial<Record<Kind, Policy>> = {}
    const grantOf = (menu: Menu, unit: string) => {
      const row = rowOf(menu, unit)
      expect(row.kinds, unit).toHaveLength(1)
      expect(row.policy, `${unit}: the row carries a record`).toBeDefined()
      for (const [layer, identity] of Object.entries(row.policy!.layers)) expect(identity, `${unit}/${layer}`).toMatch(HEX64)
      return row
    }
    // The chain walks one unit through execute, a FAIL verify and the fix:
    // the row read first, the claim after it, the two records one.
    const chain = taskProject()
    const coordinator = await openExecutorCoordinator(chain)
    try {
      const executeRow = grantOf(await coordinator.ready(worker), "T-001")
      expect(executeRow.kinds).toEqual(["execute"])
      const execute = await claim(coordinator, worker, "T-001", "execute")
      seen.execute = execute.policy
      expect(executeRow.policy).toEqual(seen.execute)
      write(chain, "src/widget-1.ts", "export const widget = 1\n")
      write(chain, "docs/T-001/handoff.md", HANDOFF_DONE)
      expect(await coordinator.report(worker, execute.id, execute.lease, "ended")).toMatchObject({ kind: "landed" })
      const verifyRow = grantOf(await coordinator.ready(verifier), "T-001")
      expect(verifyRow.kinds).toEqual(["verify"])
      const verify = await claim(coordinator, verifier, "T-001", "verify")
      seen.verify = verify.policy
      expect(verifyRow.policy).toEqual(seen.verify)
      write(chain, "docs/T-001/gaps.md", FAIL)
      const verified = await coordinator.report(verifier, verify.id, verify.lease, "ended")
      expect(verified.kind).toBe("landed")
      expect(Object.hasOwn(verified, "policyDrift")).toBe(false)
      const fixRow = grantOf(await coordinator.ready(peer), "T-001")
      expect(fixRow.kinds).toEqual(["fix"])
      seen.fix = (await claim(coordinator, peer, "T-001", "fix")).policy
      expect((await coordinator.ready(peer)).leases[0]!.policyDrift).toBeUndefined()
      expect(fixRow.policy).toEqual(seen.fix)
    } finally {
      await coordinator.close()
    }
    // The formulation family, the boundary and the close audit stand in
    // their own fixtures.
    const floor = floorProject()
    const floorId = await floorUnit(floor)
    for (const [kind, dir, unit, targeted] of [
      ["formulate", formulationProject(), "T-004", true],
      ["synthesize", floor, floorId, false],
      ["distill", boundaryProject(), "R-01.P01", true],
      ["audit", await closingProject(), "T-002", true],
    ] as const) {
      const opened = await openExecutorCoordinator(dir)
      try {
        const row = grantOf(await opened.ready(worker), unit)
        expect(row.kinds).toEqual([kind])
        seen[kind] = (await claim(opened, worker, targeted ? unit : undefined, targeted ? kind : undefined)).policy
        expect(row.policy).toEqual(seen[kind])
        expect((await opened.ready(worker)).leases[0]!.policyDrift, kind).toBeUndefined()
      } finally {
        await opened.close()
      }
    }
    // The measured table: each kind's row names exactly the layers its
    // prompt binds, and the five-layer kinds share the pack's identity.
    for (const kind of Object.keys(table) as Kind[]) expect(layerNames(seen[kind]!), kind).toEqual(table[kind])
    for (const kind of ["execute", "verify", "fix", "formulate", "audit"] as const) expect(seen[kind]!.layers.intent, kind).toBe(seen.execute!.layers.intent)
  })

  test("the row's shape: the pre-ruling keys and `policy`, nothing else — an execute row's `touches`, a verify row's none; the menu's own keys unmoved", async () => {
    const dir = taskProject()
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const menu = await coordinator.ready(worker)
      expect(Object.keys(menu)).toEqual(["claimable", "leases", "types", "waiting", "pending"])
      expect(menu.claimable).toHaveLength(1)
      expect(Object.keys(menu.claimable[0]!)).toEqual(["unit", "title", "kinds", "touches", "policy"])
      expect(menu.claimable[0]!.kinds).toEqual(["execute"])
      expect(menu.claimable[0]!.touches).toEqual(["src/widget-1.ts"])
      await claim(coordinator, worker, "T-001", "execute")
      write(dir, "src/widget-1.ts", "export const widget = 1\n")
      write(dir, "docs/T-001/handoff.md", HANDOFF_DONE)
      expect((await coordinator.report(worker, "T-001 exec 1", (await claim(coordinator, worker)).lease, "ended")).kind).toBe("landed")
      const after = await coordinator.ready(verifier)
      expect(Object.keys(after.claimable[0]!)).toEqual(["unit", "title", "kinds", "policy"])
      expect(after.claimable[0]!.kinds).toEqual(["verify"])
    } finally {
      await coordinator.close()
    }
  })
})

describe("the lease rows — the claimed record, read from the ledger", () => {
  test("a mode edit adds a drift notice to every holder read while policy and prompt stay frozen", async () => {
    const dir = taskProject()
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const grant = await claim(coordinator, worker, "T-001", "execute")
      const claimed = grant.policy!
      expect(layerNames(claimed)).toEqual(["frame", "intent", "mode", "phase", "unit"])
      // The person overlays the standing mode after the claim (plans/0339's
      // landing base, 0352's moving tree): the live composition moves —
      const builtin = readFileSync(join(TEMPLATES, "modes", "migrate.md"), "utf8")
      write(dir, ".opencode/auto/modes/migrate.md", `${builtin}\nPROBE-MODE-EDIT: an edited exec section.\n`)
      commit(dir, "the person overlays the standing mode")
      const live = await readExecutorPreview(dir)
      if (live.kind !== "execute" || live.policy === undefined) throw new Error(JSON.stringify(live))
      expect(live.policy.layers.mode).not.toBe(claimed.layers.mode)
      // — and the lease row carries the claim's record, the one the ledger
      // holds, never the live one's.
      const menu = await coordinator.ready(worker)
      expect(menu.claimable).toEqual([])
      expect(menu.leases).toHaveLength(1)
      expect(Object.keys(menu.leases[0]!)).toEqual(["step", "lease", "kind", "deadline", "attempt", "policy", "policyDrift"])
      expect(menu.leases[0]).toMatchObject({ step: grant.id, lease: grant.lease, kind: "execute", attempt: 1 })
      expect(menu.leases[0]!.policy).toEqual(claimed)
      expect(ledger(dir).at(-1)!.grant.policy).toEqual(claimed)
      // The renewal re-serves the same record — the deadline its own to
      // move, the record never — and so does the held lease's re-answered
      // grant.
      const beat = await coordinator.heartbeat(worker, [{ step: grant.id, lease: grant.lease }])
      expect(beat.leases).toHaveLength(1)
      expect(beat.leases[0]!.deadline).toBeGreaterThanOrEqual(grant.deadline)
      expect(beat.leases[0]!.policy).toEqual(claimed)
      const policyDrift = { layers: ["mode"] } as const
      expect(menu.leases[0]!.policyDrift).toEqual(policyDrift)
      expect(beat.leases[0]!.policyDrift).toEqual(policyDrift)
      expect(await coordinator.brief(worker, grant.unit)).toMatchObject({ policy: claimed, prompt: grant.prompt, policyDrift })
      expect(await claim(coordinator, worker, grant.unit)).toMatchObject({ policy: claimed, prompt: grant.prompt, policyDrift })
      expect((await coordinator.ready(peer)).leases).toEqual([])
      write(dir, "src/widget-1.ts", "export const widget = 1\n")
      write(dir, "docs/T-001/handoff.md", HANDOFF_DONE)
      expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed", policyDrift })
      expect(git(dir, "log", "-1", "--format=%B")).toContain(`Auto-Policy-Mode: ${claimed.layers.mode}`)
    } finally {
      await coordinator.close()
    }
  })

  test("an unavailable comparison rides release without extending or rewriting the lease", async () => {
    const dir = taskProject()
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const grant = await claim(coordinator, worker)
      write(dir, "docs/R-01/phases.md", "# Phases\n\nMode: missing-mode\n\n- [ ] P01 implement\n")
      const notice = { policyDrift: { unavailable: true } }
      expect((await coordinator.ready(worker)).leases[0]).toMatchObject(notice)
      expect(await coordinator.release(worker, grant.id, grant.lease)).toMatchObject(notice)
      expect(ledger(dir).at(-1)!.grant.policy).toEqual(grant.policy)
    } finally {
      await coordinator.close()
    }
  })

  test("a synthesis reply in the todo channel is not a change to the live brief's sources", async () => {
    const dir = floorProject()
    const unit = await floorUnit(dir)
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const grant = await claim(coordinator, worker, unit, "synthesize")
      write(dir, `docs/${unit}/todo.md`, "<<<SOURCES-BRIEF\nThe holder is writing a reply.\n")
      expect((await coordinator.ready(worker)).leases[0]!.policyDrift).toBeUndefined()
      expect((await coordinator.release(worker, grant.id, grant.lease)).policyDrift).toBeUndefined()
    } finally {
      await coordinator.close()
    }
  })

  // A lease read compares that unit alone, even when another unit is ready.
  for (const [tier, make] of [["the worktree tier", () => taskProject({ treeLanes: "on" }, 2)], ["the serial floor", () => taskProject()]] as const) {
    test(`ready and heartbeat compare one live grant at a time on ${tier}`, async () => {
      const dir = make()
      const events: RenderEvent[] = []
      observeRenders((event) => events.push(event))
      const coordinator = await openExecutorCoordinator(dir)
      try {
        events.length = 0
        const menu = await coordinator.ready(worker)
        expect(menu.claimable.length).toBeGreaterThan(0)
        expect(menu.claimable[0]!.policy).toBeDefined()
        expect(events.length).toBeGreaterThan(0)
        const grant = await claim(coordinator, worker, "T-001", "execute")
        events.length = 0
        const held = await coordinator.ready(worker)
        const beat = await coordinator.heartbeat(worker, [{ step: grant.id, lease: grant.lease }])
        expect(held.claimable).toEqual([])
        expect(held.leases).toHaveLength(1)
        expect(beat.leases).toHaveLength(1)
        expect(held.leases[0]!.policy).toEqual(grant.policy)
        expect(held.leases[0]!.policyDrift).toBeUndefined()
        expect(beat.leases[0]!.policyDrift).toBeUndefined()
        expect(events.filter((event) => event.kind === "template" && event.name === "whole")).toHaveLength(2)
        expect(events.some((event) => event.ctx.taskId === "T-002")).toBe(false)
        // The control once more after the lease ends: the derivation arm
        // renders again — the observer was live throughout.
        await coordinator.release(worker, grant.id, grant.lease)
        events.length = 0
        expect((await coordinator.ready(worker)).claimable.length).toBeGreaterThan(0)
        expect(events.length).toBeGreaterThan(0)
      } finally {
        await coordinator.close()
      }
    })
  }

  // The ledger's floor: an entry the ledger holds from before the record
  // existed (a lease in flight across a daemon built before plans/0352)
  // rides the row with no `policy` key — the pre-ruling five keys exactly,
  // never a null and never a record of nothing.
  test("an entry the ledger holds from before the ruling — no record on the grant — rides the lease row with no `policy` key", async () => {
    const dir = taskProject()
    const first = await openExecutorCoordinator(dir)
    const grant = await claim(first, worker, "T-001", "execute")
    await first.close()
    const rows = ledger(dir)
    delete rows.at(-1)!.grant.policy
    write(dir, ".auto/executor-progress.json", JSON.stringify(rows))
    const restarted = await openExecutorCoordinator(dir)
    try {
      const menu = await restarted.ready(worker)
      expect(menu.claimable).toEqual([])
      expect(menu.leases).toEqual([{ step: grant.id, lease: grant.lease, kind: "execute", deadline: grant.deadline, attempt: 1 }])
      expect(Object.hasOwn(menu.leases[0]!, "policy")).toBe(false)
      const beat = await restarted.heartbeat(worker, [{ step: grant.id, lease: grant.lease }])
      expect(Object.hasOwn(beat.leases[0]!, "policy")).toBe(false)
      // The held lease's re-answered grant is the ledger's own: no key.
      const again = await restarted.claim(worker, grant.unit)
      expect(again).toMatchObject({ kind: "execute", id: grant.id, lease: grant.lease })
      expect(Object.hasOwn(again, "policy")).toBe(false)
    } finally {
      await restarted.close()
    }
  })
})
