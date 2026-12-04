// plans/0346 D4/D5: a released roadmap line the advance can no longer
// establish. The estate's field record (2026-12-04, the 12-lane cleanroom): a
// person's edit of a round's line past its release — the letterless custom
// types spelled as letters, `asmdtvk` — was validated nowhere until the
// advance's tail re-derivation threw a bare `invalid phases value`, the
// daemon's operation answered one fixed sentence, and the lane sat 46 hours.
// Pinned here, over real git repositories:
//   - D4: the throw itself teaches (phaseSync carries phasesProblem's reason
//     and names the line's home);
//   - D5: the wire's admission read answers the line the next advance reads —
//     `blocked` `config`, the person's — at the preview, the menu's held row
//     and a claim, in place of a grant or of the project-start gate;
//   - the scope: exactly the line the next advance reads and no other (a
//     later round's line and a spent line are answered at their own advance;
//     an open round's next advance reads none);
//   - the floors: a resolvable line, an unreleased roadmap and m mode change
//     nothing;
//   - a live lease stands over the refusal (P20): the heartbeat renews.
import { afterEach, expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { CONFIG_FILE } from "../src/config"
import { openExecutorCoordinator } from "../src/executor-coordinator"
import { readExecutorAdmissionBlock, readExecutorPreview } from "../src/executor-steps"
import { establishRound } from "../src/phases"
import { loadPhaseTypes } from "../src/phases/custom"
import { phasesProblem } from "../src/phases/registry"
import { transferDeterministic } from "../src/transfer"
import { captureRun } from "./fixtures/capture"

const projects: string[] = []
afterEach(() => {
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

function commit(dir: string) {
  git(dir, "add", ".")
  git(dir, "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-qm", "Fixture")
}

// The person's analysis: every section carrying content, the roadmap's lines
// under ## Roadmap; released (the whole-line mark) unless `released` is false.
function analysis(lines: readonly string[], released = true): string {
  return [
    "# Project analysis", "", "## Analysis", "", "Two modules, one risk area.", "",
    "## Goals", "", "Ship the port with the protocol intact.", "",
    "## Project brief", "", "A faithful port.", "",
    "## Roadmap", "", ...lines, "", ...(released ? ["Clarified: yes"] : []), "",
  ].join("\n")
}

// One pending execute task in a round's first phase (the executor-steps
// suite's executable shape).
function pendingTask(dir: string, round: number, phase: string, id = "T-001") {
  write(dir, `docs/R-${String(round).padStart(2, "0")}/${phase}/tasks.md`, `# Tasks\n\n- [ ] ${id} Implement widget\n`)
  write(dir, `docs/${id}/todo.md`, `# Implement widget\n\nTouches: src/widget.ts\n\n## Scope\n\nImplement the widget.\n`)
}

// Every phase of a round done: the state-file rename plus the index tick
// (what the driver's own close-out leaves). The phase directories are read
// from the index itself (`- [ ] P<nn> <type>` → `P<nn>-<type>/`).
function roundDone(dir: string, round: number) {
  const root = join(dir, "docs", `R-${String(round).padStart(2, "0")}`)
  const index = join(root, "phases.md")
  const text = readFileSync(index, "utf8")
  write(dir, index, text.replace(/- \[ \]/g, "- [x]"))
  for (const [, id, type] of text.matchAll(/^- \[ \] (P\d+) (\S+)$/gm)) {
    renameSync(join(root, `${id}-${type}`, "todo.md"), join(root, `${id}-${type}`, "done.md"))
  }
}

type Lane = {
  lines: readonly string[]
  released?: boolean
  // The project's own custom phase types (`.opencode/auto/phases/<type>.md`),
  // each a task-bearing type with a one-line duty — the letterless kinds the
  // estate's line tried to spell.
  custom?: readonly string[]
  // `work` (the default): R-01 established, T-001 pending in P01 — the
  // current round's own line is the next advance's. `complete`: R-01's every
  // phase done — the next advance is R-02's establishment. `fresh`: nothing
  // established — the next advance is R-01's. `open`: the light open kind,
  // its one task done. `second`: R-01 complete, R-02 established with T-001
  // pending — R-01's line is spent. `m`: the no-phase mode, one implement
  // phase with T-001 pending.
  shape?: "work" | "complete" | "fresh" | "open" | "second" | "m"
}

async function lane(opts: Lane): Promise<string> {
  const dir = mkdtempSync(join(tmpdir(), "executor-roadmap-"))
  projects.push(dir)
  git(dir, "init")
  write(dir, ".gitignore", ".auto/\n")
  write(dir, CONFIG_FILE, JSON.stringify({ phases: opts.shape === "m" ? "m" : "am" }))
  write(dir, "docs/analysis.md", analysis(opts.lines, opts.released ?? true))
  for (const type of opts.custom ?? []) {
    write(dir, `.opencode/auto/phases/${type}.md`, `# ${type}\n\n## plan duties\n\nRead the sources for ${type}.\n\n<!-- auto: eof -->\n`)
  }
  const shape = opts.shape ?? "work"
  if (shape === "work" || shape === "complete") {
    await establishRound(dir, { phases: "am" })
    if (shape === "complete") roundDone(dir, 1)
    else pendingTask(dir, 1, "P01-analysis")
  } else if (shape === "second") {
    await establishRound(dir, { phases: "am", round: 1 })
    roundDone(dir, 1)
    await establishRound(dir, { phases: "am", round: 2 })
    pendingTask(dir, 2, "P01-analysis")
  } else if (shape === "open") {
    // The executor-steps suite's open-round shape: its single phase stays
    // open (todo.md), its one task done.
    write(dir, "docs/R-01/phases.md", "# Phases\n\nKind: open\n\n- [ ] P01 implement\n")
    write(dir, "docs/R-01/P01-implement/todo.md", "# Phase\n")
    write(dir, "docs/R-01/P01-implement/tasks.md", "# Tasks\n\n- [x] T-001 Implement the widget\n")
    write(dir, "docs/T-001/done.md", "# Implement the widget\n")
  } else if (shape === "m") {
    // The no-phase mode's single implicit phase, one pending task.
    write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
    write(dir, "docs/R-01/P01-implement/todo.md", "# Phase\n")
    write(dir, "docs/R-01/P01-implement/tasks.md", "# Tasks\n\n- [ ] T-001 Implement widget\n")
    write(dir, "docs/T-001/todo.md", "# Implement widget\n\nTouches: src/widget.ts\n\n## Scope\n\nImplement the widget.\n")
  }
  commit(dir)
  return dir
}

// The admission's answer for a line that does not resolve: the
// establishment's own problem sentence (0101 D5) and the repair.
const refusalFor = (round: string, value: string, dir: string) => ({
  kind: "blocked" as const,
  reason: "config" as const,
  actor: "person" as const,
  detail:
    `the roadmap of docs/analysis.md plans ${round} with "${value}", which this project cannot establish: ${phasesProblem(value, loadPhaseTypes(dir))} — ` +
    "repair the line under ## Roadmap and commit",
})

const holder = { token: "worker-1", channel: "solo" }

test("the field's shape: the current round's line edited past its release — the wire answers blocked config naming the line, the held row and a claim carry it, the advance's refusal teaches, and the repair clears it (plans/0346 D4/D5)", async () => {
  const dir = await lane({ lines: ["- R-01 asmdtvk — port the core"], custom: ["survey", "spec-read", "audit"] })
  const refusal = refusalFor("R-01", "asmdtvk", dir)
  // The teaching names the types the letters cannot spell — the field's own
  // cause (survey, spec-read and audit carry no letter).
  expect(refusal.detail).toContain("unknown phase type(s) asmdtvk (known: ")
  for (const type of ["survey", "spec-read", "audit"]) expect(refusal.detail).toContain(type)
  expect(await readExecutorPreview(dir)).toEqual(refusal)
  expect(await readExecutorAdmissionBlock(dir)).toEqual(refusal)
  const coordinator = await openExecutorCoordinator(dir)
  try {
    expect(await coordinator.ready(holder)).toMatchObject({ claimable: [], pending: [refusal] })
    expect(await coordinator.claim(holder)).toEqual(refusal)
  } finally {
    await coordinator.close()
  }
  // The advance the wire's answer stands before: the tail re-derivation
  // reads the same line and refuses with the reason and the line's home —
  // the bare `invalid phases value` the estate's console carried is gone.
  const out = await captureRun(() => transferDeterministic(dir, { phases: "am" }))
  expect(out.code).toBe(1)
  expect(out.lines).toEqual([
    `⏸ phase flow blocked: invalid phases value "asmdtvk" — ${phasesProblem("asmdtvk", loadPhaseTypes(dir))} ` +
      "(a round's phases value comes from its `- R-NN <phases> — <goal>` line under ## Roadmap in docs/analysis.md: " +
      "the release gate judges a line once, and an edit after the release is caught here, at the advance)",
  ])
  // The repair: the line restored to the round's established value, committed.
  write(dir, "docs/analysis.md", analysis(["- R-01 am — port the core"]))
  commit(dir)
  expect(await readExecutorPreview(dir)).toMatchObject({ kind: "execute", unit: "T-001" })
})

test("the floors: a resolvable line changes nothing, an unreleased roadmap rules nothing, m mode never consults it (plans/0346 D5)", async () => {
  const resolvable = await lane({ lines: ["- R-01 am — port the core"] })
  expect(await readExecutorPreview(resolvable)).toMatchObject({ kind: "execute", unit: "T-001" })
  expect(await readExecutorAdmissionBlock(resolvable)).toBeUndefined()
  const coordinator = await openExecutorCoordinator(resolvable)
  try {
    expect((await coordinator.ready(holder)).pending).toEqual([])
  } finally {
    await coordinator.close()
  }
  // An unreleased document is not the person's decision: the broken line is
  // mid-edit, and the wire reads as if it were not there.
  const unreleased = await lane({ lines: ["- R-01 asmdtvk — port the core"], released: false })
  expect(await readExecutorPreview(unreleased)).toMatchObject({ kind: "execute", unit: "T-001" })
  // m mode has no phase lifecycle the roadmap could rule: plan and transfer
  // never read it, and neither does the wire.
  const manual = await lane({ lines: ["- R-01 asmdtvk — port the core"], shape: "m" })
  expect(await readExecutorPreview(manual)).toMatchObject({ kind: "execute", unit: "T-001" })
  expect(await readExecutorAdmissionBlock(manual)).toBeUndefined()
})

test("the scope is the line the next advance reads and no other: a later round's line and a spent line wait for their own advance, a complete round answers its next round's line in place of done, an unestablished project answers its first in place of project-start, an open round's next advance reads none (plans/0346 D5)", async () => {
  // R-01 established with work pending: its own line is the next advance's
  // (the tail re-derivation), R-02's is not yet.
  const later = await lane({ lines: ["- R-01 am — port the core", "- R-02 asmdtvk — more"] })
  expect(await readExecutorPreview(later)).toMatchObject({ kind: "execute", unit: "T-001" })
  // A complete round: the next advance is the next round's establishment,
  // and `done` yields to the line it would read.
  const complete = await lane({ lines: ["- R-01 am — port the core", "- R-02 asmdtvk — more"], shape: "complete" })
  expect(await readExecutorPreview(complete)).toEqual(refusalFor("R-02", "asmdtvk", complete))
  const completeOk = await lane({ lines: ["- R-01 am — port the core", "- R-02 am — more"], shape: "complete" })
  expect(await readExecutorPreview(completeOk)).toEqual({ kind: "done" })
  // Nothing established: the next advance is R-01's establishment, and the
  // project-start gate (a document already released) yields to its line.
  const fresh = await lane({ lines: ["- R-01 asmdtvk — port the core"], shape: "fresh" })
  expect(await readExecutorPreview(fresh)).toEqual(refusalFor("R-01", "asmdtvk", fresh))
  expect(await readExecutorAdmissionBlock(fresh)).toEqual(refusalFor("R-01", "asmdtvk", fresh))
  const freshOk = await lane({ lines: ["- R-01 am — port the core"], shape: "fresh" })
  expect(await readExecutorPreview(freshOk)).toMatchObject({ kind: "human", gate: "project-start" })
  // An open round: its next advance is the close, which reads no line.
  const open = await lane({ lines: ["- R-01 open — keep it open", "- R-02 asmdtvk — more"], shape: "open" })
  expect(await readExecutorPreview(open)).toMatchObject({ kind: "wait", reason: "not-ready" })
  // A spent line — the round before the current one — is history no reader
  // re-reads: R-02 established with work pending, R-01's line broken.
  const spent = await lane({ lines: ["- R-01 asmdtvk — port the core", "- R-02 am — more"], shape: "second" })
  expect(await readExecutorPreview(spent)).toMatchObject({ kind: "execute", unit: "T-001" })
})

test("a live lease stands over the refusal (P20): the heartbeat renews and the holder's menu carries the lease, a fresh claimant reads the lease wait, and the refusal answers once the lease dies (plans/0346 D5)", async () => {
  const dir = await lane({ lines: ["- R-01 am — port the core"] })
  let at = 10
  const coordinator = await openExecutorCoordinator(dir, { now: () => at })
  try {
    const grant = await coordinator.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    // The person's edit lands mid-lease.
    write(dir, "docs/analysis.md", analysis(["- R-01 asmdtvk — port the core"]))
    commit(dir)
    const key = { step: grant.id, lease: grant.lease }
    at += 100
    const renewed = await coordinator.heartbeat(holder, [key])
    expect(renewed.leases[0]!.deadline).toBe(110 + 65 * 60_000)
    expect((await coordinator.ready(holder)).leases).toMatchObject([{ step: grant.id, lease: grant.lease }])
    // Another channel's claim meets the lease first — the wire's refusal of
    // the line is a fresh claimant's, never a renewal's.
    const other = { ...holder, token: "worker-2" }
    expect(await coordinator.claim(other)).toMatchObject({ kind: "wait", reason: "lease-held" })
    // The lease dies: the line's answer is the lane's.
    at = renewed.leases[0]!.deadline
    expect(await coordinator.ready(other)).toMatchObject({ claimable: [], pending: [refusalFor("R-01", "asmdtvk", dir)] })
    expect(await coordinator.claim(other)).toEqual(refusalFor("R-01", "asmdtvk", dir))
  } finally {
    await coordinator.close()
  }
})
