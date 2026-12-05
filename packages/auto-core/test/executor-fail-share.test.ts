// The refused report's exit (plans/0350): a FAIL verification share could
// not land over a `report.md` git already tracked in the unit directory — an
// earlier verdict's (a hand-reopened unit's second verification) or a
// person-class commit's adoption — and the verifier's own two moves were
// both refused (the gap list beside the report; the report's deletion inside
// the share). The refused report then stood booked without a receipt, and
// once the person completed the unit every wire act answered the same
// refusal or the settlement wait — the ledger's claim never ending, the
// lane's next units behind it. Measured on the committed tree before any
// change (P19) in three steps: the estate's sequence (one lane's unit,
// sitting 33 — cited, not re-measured), the continuation
// chain (the literal chain is not exposed: a continuation landing declines
// the verify and the first verify's PASS closes the unit; a hand-reopened
// unit's second verification is, and nothing ever retired a landed report),
// and the census of every pending shape over an open and a completed unit
// (with the unit done, every shape wedged).
//
// The ruling (0350): (D1) the settlement's FAIL arm retires a stale tracked
// report as a driver effect, booked before the removal — the booking's
// `retireReport` facet, the fix arm's `retireGaps` shape — and the gap list
// is the unit's one standing verdict artifact; a share whose own change set
// is the report's removal settles the same way; a report the share modified
// is refused with the restore; an untracked report is the holder's to
// remove, never the driver's to delete. (D2) a never-staged booked report
// over a unit the record reads done books the reconciled receipt with the
// provenance `person-completion` — at the head sweep when the landing guard
// refuses it, at the settlement's own refusal otherwise, and through the
// reconcile operation naming the unit — and the chain's end routes as
// ended: the next unit claimable on the menu and to an untargeted claim.
// (D3) the letters and the teaching. (D4) the pre-booking judgment declined.
import { afterEach, expect, spyOn, test } from "bun:test"
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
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

const person = ["-c", "user.name=Person", "-c", "user.email=person@example.invalid"]
const index = "docs/R-01/P01-implement/tasks.md"

// Three connections, the token values distinctive so a leaked value would be
// a real finding.
const producer = { token: "producer-token-5c1e", channel: "lane-exec" }
const verifier = { token: "verifier-token-9a7b", channel: "lane-ver" }
const second = { token: "second-token-c4d2", channel: "lane-ver-2" }

const pass = "# Verification\n\nThe changed source implements the task and leaves the other declared scopes intact.\n\nResult: PASS\n\n<!-- auto: eof -->\n"
const gaps = "# Verification\n\n## Gaps\n\n### Gap 1 — Fix the value\n\nResult: FAIL expected value 2\n"
const badGaps = "# Verification\n\n## Gaps\n\n### Gap 1 — Fix the value\n\n(no verdict line)\n"

type Tier = "serial" | "scoped"
// The serial floor (a code unit — the estate record's tier) and the doc tier
// (a scoped same-tree unit), two units: T-002 behind T-001.
function project(tier: Tier) {
  const dir = mkdtempSync(join(tmpdir(), "executor-fail-share-"))
  roots.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n")
  write(dir, CONFIG_FILE, "{}")
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, "docs/R-01/P01-implement/todo.md", "# Phase\n")
  write(dir, index, "# Tasks\n\n- [ ] T-001 Task 1\n- [ ] T-002 Task 2\n")
  write(dir, "docs/T-001/todo.md", tier === "serial" ? "# Task 1\n\nTouches: src/widget.ts\n\n## Scope\n\nImplement the widget.\n" : "# Task 1\n\nDepends: none\nTouches: docs/T-001/notes.md\n\n## Scope\n\nRecord the notes.\n")
  write(dir, "docs/T-002/todo.md", "# Task 2\n\nDepends: T-001\nTouches: src/other.ts\n\n## Scope\n\nImplement the other.\n")
  git(dir, "add", ".")
  git(dir, "commit", "-qm", "Fixture")
  return dir
}

type Coordinator = Awaited<ReturnType<typeof openExecutorCoordinator>>
type Claim = Awaited<ReturnType<Coordinator["claim"]>>
type GrantOf<K extends "execute" | "verify"> = Extract<Claim, { lease: string; kind: K }>

async function claim<K extends "execute" | "verify">(coordinator: Coordinator, actor: typeof producer, unit: string, kind: K): Promise<GrantOf<K>> {
  const result = await coordinator.claim(actor, unit, kind)
  if (!("lease" in result) || result.kind !== kind) throw new Error(JSON.stringify(result))
  return result as GrantOf<K>
}

type Booking = { outcome: string; note?: string; retireReport?: true; parent?: string; intent?: unknown; receipt?: { kind: string; by?: string; verdict?: string; gapCount?: number; commit?: string } }
function ledger(dir: string) {
  return JSON.parse(readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")) as { grant: { id: string; unit: string; kind: string }; booking?: Booking }[]
}
const bytes = (dir: string) => readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")
// A dead lease and its takeover share one step id; the latest entry under
// it carries the live booking.
const entryOf = (dir: string, id: string) => ledger(dir).findLast(({ grant }) => grant.id === id)!.booking!

// The producer's share lands over T-001.
async function landExecute(dir: string, tier: Tier, now?: () => number) {
  const coordinator = await openExecutorCoordinator(dir, now ? { now } : {})
  try {
    const share = await claim(coordinator, producer, "T-001", "execute")
    write(dir, tier === "serial" ? "src/widget.ts" : "docs/T-001/notes.md", tier === "serial" ? "export const widget = 1\n" : "# Notes\n\n<!-- auto: eof -->\n")
    const landed = await coordinator.report(producer, share.id, share.lease, "ended")
    if (landed.kind !== "landed") throw new Error(JSON.stringify(landed))
  } finally {
    await coordinator.close()
  }
}

// The sitting's adoption: a PASS report committed person-class beside the
// landed share — the shape the fresh verifier then met.
function adoptReport(dir: string) {
  write(dir, "docs/T-001/report.md", pass)
  git(dir, "add", "docs/T-001/report.md")
  git(dir, ...person, "commit", "-qm", "person-class: the verdict artifact adopted")
}

// The person's completion (0274's marks): the rename, the tick, one commit
// taking the tree as it stands — or, with `only`, the completion's files
// alone, a share's leftover edits staying uncommitted in the tree.
function completeUnit(dir: string, only = false) {
  git(dir, "mv", "docs/T-001/todo.md", "docs/T-001/done.md")
  write(dir, index, "# Tasks\n\n- [x] T-001 Task 1\n- [ ] T-002 Task 2\n")
  if (only) git(dir, "add", "--", index)
  else git(dir, "add", "-A")
  git(dir, ...person, "commit", "-qm", "person: T-001 completed")
}

// The settlement's landing commit carries exactly the gap list beside the
// retired report's deletion, and nothing of the report stands in the tree.
function expectRetiredLanding(dir: string, commit: string) {
  expect(git(dir, "diff-tree", "--no-commit-id", "--name-only", "-r", commit).split("\n").sort()).toEqual(["docs/T-001/gaps.md", "docs/T-001/report.md"])
  expect(existsSync(join(dir, "docs/T-001/report.md"))).toBe(false)
  expect(git(dir, "ls-tree", "--name-only", commit, "docs/T-001/").split("\n").filter((path) => /\/(report|gaps)\.md$/.test(path))).toEqual(["docs/T-001/gaps.md"])
}

// The ruling's lines and letters, spelled here as the wire spells them.
const reconciled = { kind: "reconciled", by: "person-completion" } as const
const booked = (id: string) => `ℹ reconciled the booked report ${id} on T-001 — the unit reads done in the durable record (the person's completion); the report never landed and books without landing. The share's uncommitted edits, if any stand in the tree, are the person's to commit, restore or discard — the next claim names them`
const reason = (cause: string) => `reconciled: the unit reads done in the durable record (the person's completion); the report never landed — nothing of it was staged or committed; the settlement refused: ${cause}`
const trackedLetter = "docs/T-001/report.md is tracked here from an earlier verdict and this share changed it — a FAIL share leaves the report to the settlement: restore it (git checkout -- docs/T-001/report.md) and write the gap list alone, then retry; the settlement retires the stale report beside the gap list's landing"
const untrackedLetter = "docs/T-001/report.md is present beside the gap list and git tracks none of it — a FAIL share writes the gap list alone: remove the untracked report yourself (rm docs/T-001/report.md) before retrying; the settlement never deletes a file it holds no history for"
const both = "exactly one artifact settles, the report (PASS) or the gap list (FAIL), never both"
type Invalid = { kind: "blocked"; reason: "commitFailed"; actor: "executor"; detail: string }
const invalid = (problems: string): Invalid => ({ kind: "blocked", reason: "commitFailed", actor: "executor", detail: `the verification output is invalid: ${problems}` })
const noStep = { kind: "wait", reason: "not-ready", actor: "executor", detail: "T-001 has no verify step to claim." } as const
const available = { kind: "wait", reason: "not-ready", actor: "workflow", detail: "T-002 is available for a new claim." } as const
const advanced = { kind: "wait", reason: "in-flight", actor: "workflow", detail: "The execute share has advanced to verification." } as const
const settlementWait = { kind: "wait", reason: "in-flight", actor: "workflow", detail: "A previous share requires settlement." } as const
const nextUnit = { unit: "T-002", title: "Task 2", kinds: ["execute"] } as const

// D1 — the retirement, the measured sequence.
test("a FAIL share lands over a tracked report a person-class commit adopted — the retirement booked before the removal, the landing's commit carrying the gap list and the report's deletion alone", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = project("serial")
  await landExecute(dir, "serial", () => 1)
  adoptReport(dir)
  const before = git(dir, "rev-parse", "HEAD")
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    expect(verify.id).toBe("T-001 verify 1")
    write(dir, "docs/T-001/gaps.md", gaps)
    const receipt = await coordinator.report(verifier, verify.id, verify.lease, "ended", "judged FAIL on one gap")
    expect(receipt).toMatchObject({ kind: "landed", verdict: "fail", gapCount: 1 })
    const commit = (receipt as { commit: string }).commit
    expect(git(dir, "rev-parse", "HEAD")).toBe(commit)
    expect(git(dir, "rev-parse", "HEAD^")).toBe(before)
    expectRetiredLanding(dir, commit)
    // The ledger: the facet on the booking, the staged tree the landed one.
    const booking = entryOf(dir, verify.id)
    expect(booking.retireReport).toBe(true)
    expect(booking.intent).toMatchObject({ tree: git(dir, "rev-parse", "HEAD^{tree}"), verdict: "fail", gapCount: 1 })
    expect(booking.receipt).toEqual({ kind: "landed", commit, verdict: "fail", gapCount: 1 })
    // The gap list is the unit's verdict artifact; the fix round follows.
    expect(await coordinator.ready(producer)).toMatchObject({ claimable: [{ unit: "T-001", kinds: ["fix"] }], pending: [] })
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("the holder's own deletion of the stale report settles the same way — the retirement already done, one landing, the same facet", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = project("serial")
  await landExecute(dir, "serial", () => 1)
  adoptReport(dir)
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    write(dir, "docs/T-001/gaps.md", gaps)
    rmSync(join(dir, "docs/T-001/report.md"))
    const receipt = await coordinator.report(verifier, verify.id, verify.lease, "ended")
    expect(receipt).toMatchObject({ kind: "landed", verdict: "fail", gapCount: 1 })
    expectRetiredLanding(dir, (receipt as { commit: string }).commit)
    expect(entryOf(dir, verify.id).retireReport).toBe(true)
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("the continuation chain's exposure: a hand-reopened unit's second verification lands over the first verify's tracked PASS report", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = project("serial")
  await landExecute(dir, "serial", () => 1)
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    // The first verification closes the unit; its PASS report stays tracked.
    const first = await claim(coordinator, verifier, "T-001", "verify")
    write(dir, "docs/T-001/report.md", pass)
    expect(await coordinator.report(verifier, first.id, first.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    expect(git(dir, "ls-files", "docs/T-001/report.md")).toBe("docs/T-001/report.md")
    // The person reopens the unit by hand (0274's class) and the work resumes.
    git(dir, "mv", "docs/T-001/done.md", "docs/T-001/todo.md")
    write(dir, index, "# Tasks\n\n- [ ] T-001 Task 1\n- [ ] T-002 Task 2\n")
    git(dir, "add", "-A")
    git(dir, ...person, "commit", "-qm", "person: T-001 reopened")
    const secondShare = await coordinator.claim(producer)
    if (secondShare.kind !== "execute") throw new Error(JSON.stringify(secondShare))
    expect(secondShare.id).toBe("T-001 exec 2")
    write(dir, "src/widget.ts", "export const widget = 2\n")
    expect(await coordinator.report(producer, secondShare.id, secondShare.lease, "ended")).toMatchObject({ kind: "landed" })
    // The second verification judges FAIL over the tracked report.
    const again = await claim(coordinator, verifier, "T-001", "verify")
    expect(again.id).toBe("T-001 verify 2")
    write(dir, "docs/T-001/gaps.md", gaps)
    const receipt = await coordinator.report(verifier, again.id, again.lease, "ended")
    expect(receipt).toMatchObject({ kind: "landed", verdict: "fail", gapCount: 1 })
    expectRetiredLanding(dir, (receipt as { commit: string }).commit)
    expect(entryOf(dir, again.id).retireReport).toBe(true)
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("the doc tier: a scoped same-tree unit's FAIL share lands over the adopted report the same way", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = project("scoped")
  await landExecute(dir, "scoped", () => 1)
  adoptReport(dir)
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    write(dir, "docs/T-001/gaps.md", gaps)
    const receipt = await coordinator.report(verifier, verify.id, verify.lease, "ended")
    expect(receipt).toMatchObject({ kind: "landed", verdict: "fail", gapCount: 1 })
    expectRetiredLanding(dir, (receipt as { commit: string }).commit)
    expect(entryOf(dir, verify.id).retireReport).toBe(true)
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("a tracked report the share modified is the holder's uncommitted work — refused with the restore, nothing booked nor deleted; restored, the share lands", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  for (const rewrite of ["# Verification\n\nResult: FAIL rewritten into the report by mistake\n", ""]) {
    const dir = project("serial")
    await landExecute(dir, "serial", () => 1)
    adoptReport(dir)
    const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
    try {
      const verify = await claim(coordinator, verifier, "T-001", "verify")
      write(dir, "docs/T-001/gaps.md", gaps)
      write(dir, "docs/T-001/report.md", rewrite)
      expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toEqual(invalid(`the share changed docs/T-001/report.md, docs/T-001/gaps.md — ${both}; ${trackedLetter}`))
      // The holder's edit stands in the tree; the ledger carries no facet.
      expect(readFileSync(join(dir, "docs/T-001/report.md"), "utf8")).toBe(rewrite)
      expect(entryOf(dir, verify.id)).toMatchObject({ outcome: "ended" })
      expect(entryOf(dir, verify.id).retireReport).toBeUndefined()
      // The letter's own command, then the retry lands over the retirement.
      git(dir, "checkout", "--", "docs/T-001/report.md")
      const receipt = await coordinator.report(verifier, verify.id, verify.lease, "ended")
      expect(receipt).toMatchObject({ kind: "landed", verdict: "fail", gapCount: 1 })
      expectRetiredLanding(dir, (receipt as { commit: string }).commit)
    } finally {
      seen.mockRestore()
      await coordinator.close()
    }
  }
})

test("an untracked stale report is never the driver's to delete: the refusal names the holder's own removal, the file standing until the holder removes it", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = project("scoped")
  await landExecute(dir, "scoped", () => 1)
  const clock = { now: 1 }
  let coordinator = await openExecutorCoordinator(dir, { now: () => clock.now })
  // The dead verifier's unfinished report, untracked in the lane.
  const first = await claim(coordinator, verifier, "T-001", "verify")
  write(dir, "docs/T-001/report.md", "# Verification\n\nan unfinished report\n")
  await coordinator.close()
  clock.now = first.deadline + 1
  coordinator = await openExecutorCoordinator(dir, { now: () => clock.now })
  try {
    const takeover = await claim(coordinator, second, "T-001", "verify")
    expect(takeover.attempt).toBe(2)
    write(dir, "docs/T-001/gaps.md", gaps)
    expect(await coordinator.report(second, takeover.id, takeover.lease, "ended")).toEqual(invalid(`the share changed docs/T-001/gaps.md, docs/T-001/report.md — ${both}; ${untrackedLetter}`))
    expect(existsSync(join(dir, "docs/T-001/report.md"))).toBe(true)
    expect(entryOf(dir, takeover.id).retireReport).toBeUndefined()
    // The holder's own move; then the share lands, the facet never booked.
    rmSync(join(dir, "docs/T-001/report.md"))
    expect(await coordinator.report(second, takeover.id, takeover.lease, "ended")).toMatchObject({ kind: "landed", verdict: "fail", gapCount: 1 })
    expect(entryOf(dir, takeover.id).retireReport).toBeUndefined()
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("a refused gap list after the retirement: the facet and the removal stand across the refusal, and the corrected retry lands over them", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = project("serial")
  await landExecute(dir, "serial", () => 1)
  adoptReport(dir)
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    write(dir, "docs/T-001/gaps.md", badGaps)
    // The retirement ran and booked; the gap list's own grammar refused —
    // the letter carries the grammar alone (the report is gone).
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toEqual(invalid("docs/T-001/gaps.md carries no `Result: FAIL` line — the machine-read verdict is a line `Result: FAIL <one-sentence reason>`"))
    expect(entryOf(dir, verify.id).retireReport).toBe(true)
    expect(existsSync(join(dir, "docs/T-001/report.md"))).toBe(false)
    expect(entryOf(dir, verify.id).receipt).toBeUndefined()
    write(dir, "docs/T-001/gaps.md", gaps)
    const receipt = await coordinator.report(verifier, verify.id, verify.lease, "ended")
    expect(receipt).toMatchObject({ kind: "landed", verdict: "fail", gapCount: 1 })
    expectRetiredLanding(dir, (receipt as { commit: string }).commit)
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("the floors: a FAIL share without any report lands without the facet, the PASS arm overwrites a stale report, and a stale report alone is no share", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  {
    const dir = project("serial")
    await landExecute(dir, "serial", () => 1)
    const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
    try {
      const verify = await claim(coordinator, verifier, "T-001", "verify")
      write(dir, "docs/T-001/gaps.md", gaps)
      const receipt = await coordinator.report(verifier, verify.id, verify.lease, "ended")
      expect(receipt).toMatchObject({ kind: "landed", verdict: "fail", gapCount: 1 })
      expect(git(dir, "diff-tree", "--no-commit-id", "--name-only", "-r", "HEAD")).toBe("docs/T-001/gaps.md")
      expect(entryOf(dir, verify.id).retireReport).toBeUndefined()
    } finally {
      seen.mockRestore()
      await coordinator.close()
    }
  }
  {
    const dir = project("serial")
    await landExecute(dir, "serial", () => 1)
    adoptReport(dir)
    const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
    try {
      // The stale tracked report left as it stands is no share of the verifier's.
      const first = await claim(coordinator, verifier, "T-001", "verify")
      expect(await coordinator.report(verifier, first.id, first.lease, "ended")).toEqual(invalid("the share changed nothing — write the report (PASS) or the gap list (FAIL)"))
      // A PASS verdict overwrites the tracked report and closes the unit.
      write(dir, "docs/T-001/report.md", "# Verification\n\nRe-verified by a fresh verifier against every acceptance criterion of the unit, each cited path re-derived at the tree.\n\nResult: PASS\n\n<!-- auto: eof -->\n")
      const receipt = await coordinator.report(verifier, first.id, first.lease, "ended")
      expect(receipt).toMatchObject({ kind: "landed", verdict: "pass" })
      expect(typeof (receipt as { closeCommit?: string }).closeCommit).toBe("string")
      expect(existsSync(join(dir, "docs/T-001/done.md"))).toBe(true)
      expect(entryOf(dir, first.id).retireReport).toBeUndefined()
    } finally {
      seen.mockRestore()
      await coordinator.close()
    }
  }
})

// D2 — the completion's booking. The wedged state (the record's shape): the
// verify report booked over a window the person's commit had already moved.
async function wedge(dir: string, tier: Tier = "serial", text = gaps) {
  await landExecute(dir, tier, () => 1)
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    // The person's commit inside the report window — a housekeeping file.
    write(dir, "housekeeping.txt", "person edit\n")
    git(dir, "add", "housekeeping.txt")
    git(dir, ...person, "commit", "-qm", "person: housekeeping inside the report window")
    write(dir, "docs/T-001/gaps.md", text)
    const refusal = await coordinator.report(verifier, verify.id, verify.lease, "ended", "judged FAIL")
    if (refusal.kind !== "blocked") throw new Error(JSON.stringify(refusal))
    return { verify, refusal, base: git(dir, "rev-parse", "HEAD^") }
  } finally {
    await coordinator.close()
  }
}

const completion = " Or the person completes the unit (T-001's done.md, committed) — a booked report over a completed unit books without landing at the next wire act."

test("below the completion nothing books: the refusal names the person's second exit, the wait and the operation's channel stand, the ledger's bytes unmoved", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = project("serial")
  const { verify, refusal, base } = await wedge(dir)
  const short = base.slice(0, 7)
  expect(refusal).toEqual({
    kind: "blocked", reason: "isolation", actor: "person",
    detail: `HEAD moved outside the booked share since its booked base ${short}. Only an execute share lands over person amendments. The share commits only onto that base: set the commit(s) since aside without losing them (a branch or stash of your own), return this branch to ${short} with the share's own uncommitted edits left in place, then retry this report, and bring the set-aside commits back after the share settles — person commits belong between shares, never inside a report window.${completion} The cause is outside this lease's permitted writes — a person must inspect the state; retrying cannot fix it.`,
  })
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const before = bytes(dir)
    expect(entryOf(dir, verify.id)).toEqual({ outcome: "ended", note: "judged FAIL" })
    expect((await coordinator.ready(verifier)).pending).toEqual([settlementWait])
    expect(await coordinator.claim(second, "T-002")).toEqual(refusal)
    expect(await coordinator.reconcile("T-001")).toEqual({ lines: [`ℹ T-001's booked report ${verify.id} awaits its settlement — retry the original report pair (its token's brief re-serves the pair) or any claim; the settlement answers the landing or its own refusal; the person's other exit is the unit's completion — a booked report over a completed unit books without landing at the next wire act (plans/0350)`] })
    expect(await coordinator.reconcile()).toEqual({ lines: [expect.stringContaining("nothing to reconcile")] })
    expect(bytes(dir)).toBe(before)
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

// Every act alone over the same ledger: the wedged project snapshotted once,
// restored before each act.
function snapshot(dir: string) {
  const copy = `${dir}-snapshot`
  roots.push(copy)
  cpSync(dir, copy, { recursive: true })
  return copy
}
function restore(dir: string, copy: string) {
  rmSync(dir, { recursive: true, force: true })
  cpSync(copy, dir, { recursive: true })
}

test("the census over the completed unit: every wire act books the refused report and the lane proceeds — the menu, every claim, the pair's retry, release, heartbeat, both reconcile arms", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = project("serial")
  const { verify, base } = await wedge(dir)
  completeUnit(dir)
  const copy = snapshot(dir)
  // The booking's cause is the guard's own letter, up to its cause.
  const guard = `HEAD moved outside the booked share since its booked base ${base.slice(0, 7)}. Only an execute share lands over person amendments.`
  const acts: [string, (coordinator: Coordinator) => Promise<unknown>, (result: unknown) => void][] = [
    ["the verifier's menu", (c) => c.ready(verifier), (result) => expect(result).toMatchObject({ claimable: [nextUnit], pending: [] })],
    ["the producer's menu", (c) => c.ready(producer), (result) => expect(result).toMatchObject({ claimable: [nextUnit], pending: [] })],
    ["a third token's menu", (c) => c.ready(second), (result) => expect(result).toMatchObject({ claimable: [nextUnit], pending: [] })],
    ["the completed unit's verify claim", (c) => c.claim(verifier, "T-001", "verify"), (result) => expect(result).toEqual(noStep)],
    ["the next unit's targeted claim", (c) => c.claim(producer, "T-002"), (result) => expect(result).toMatchObject({ kind: "execute", id: "T-002 exec 1", attempt: 1 })],
    ["an untargeted claim under the verifier", (c) => c.claim(verifier), (result) => expect(result).toMatchObject({ kind: "execute", id: "T-002 exec 1" })],
    ["an untargeted claim under the producer", (c) => c.claim(producer), (result) => expect(result).toMatchObject({ kind: "execute", id: "T-002 exec 1" })],
    ["the original pair's report retry", (c) => c.report(verifier, verify.id, verify.lease, "ended", "retry"), (result) => expect(result).toEqual(reconciled)],
    ["the booked pair's release", (c) => c.release(verifier, verify.id, verify.lease), (result) => expect(result).toEqual(available)],
    ["the booked pair's heartbeat", (c) => c.heartbeat(verifier, [{ step: verify.id, lease: verify.lease }]), (result) => {
      expect(result).toMatchObject({ claimable: [nextUnit] })
      expect((result as { pending: { detail: string }[] }).pending.map(({ detail }) => detail)).toContain(`Lease ${verify.id} was not renewed: it is no longer live (its report is booked). Stop writing under it; ready's menu.leases lists the pairs this token holds.`)
    }],
    ["the reconcile operation naming the unit", (c) => c.reconcile("T-001"), (result) => expect((result as { lines: string[] }).lines).toContain(booked(verify.id))],
    ["the unit-less reconcile operation", (c) => c.reconcile(), (result) => expect((result as { lines: string[] }).lines).toContain(booked(verify.id))],
  ]
  try {
    for (const [name, act, check] of acts) {
      restore(dir, copy)
      const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
      try {
        check(await act(coordinator))
        expect(entryOf(dir, verify.id), name).toEqual({ outcome: "ended", note: `judged FAIL (${reason(guard)})`, receipt: reconciled })
        // The producer's share closed over the completion in the same head.
        expect(entryOf(dir, "T-001 exec 1").receipt, name).toMatchObject({ kind: "landed", closed: "person" })
        // Idempotent: a second act leaves the ledger's bytes standing.
        const bookedBytes = bytes(dir)
        await coordinator.ready(verifier)
        expect(bytes(dir), name).toBe(bookedBytes)
      } finally {
        await coordinator.close()
      }
    }
  } finally {
    seen.mockRestore()
  }
})

test("the settlement's own refusal books with the refusal's words: on the tier the guard admits a claim books the report, the operation runs the settlement, and the menu alone waits for either", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = project("scoped")
  // The grammar refusal over the doc tier: the guard admits the booking
  // (its base is HEAD), so the head sweep leaves it to the settlement.
  const { verify } = await wedge(dir, "scoped", badGaps)
  expect(entryOf(dir, verify.id)).toEqual({ outcome: "ended", note: "judged FAIL" })
  completeUnit(dir)
  const copy = snapshot(dir)
  // The person's completion took the share's edits with it: the settlement
  // finds nothing of the share.
  const nothing = "the verification output is invalid: the share changed nothing — write the report (PASS) or the gap list (FAIL)"
  try {
    restore(dir, copy)
    let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
    try {
      // The menu alone keeps the settlement wait (the sweep books only what
      // the guard refuses); a claim runs the settlement and books at its
      // refusal — the refusal's own words in the booking's note.
      expect((await coordinator.ready(verifier)).pending).toEqual([settlementWait])
      expect(await coordinator.claim(second, "T-002")).toMatchObject({ kind: "execute", id: "T-002 exec 1" })
      expect(entryOf(dir, verify.id)).toEqual({ outcome: "ended", note: `judged FAIL (${reason(nothing)})`, receipt: reconciled })
    } finally {
      await coordinator.close()
    }
    restore(dir, copy)
    coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
    try {
      // The operation naming the unit runs that settlement itself: its
      // answer carries the booking's line beside the sibling sweep's.
      const reply = await coordinator.reconcile("T-001")
      expect(reply.lines).toContain(booked(verify.id))
      expect(reply.lines.some((line) => line.startsWith("ℹ re-derived T-001 exec 1 on T-001 — the unit reads done in the durable record"))).toBe(true)
      expect(entryOf(dir, verify.id)).toEqual({ outcome: "ended", note: `judged FAIL (${reason(nothing)})`, receipt: reconciled })
      expect((await coordinator.ready(verifier)).claimable).toEqual([expect.objectContaining({ unit: "T-002" })])
    } finally {
      await coordinator.close()
    }
  } finally {
    seen.mockRestore()
  }
})

test("the completion on disk alone books: the next claim's clean-tree gate names the person's uncommitted completion", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = project("serial")
  const { verify } = await wedge(dir)
  // The rename and the tick, uncommitted.
  git(dir, "mv", "docs/T-001/todo.md", "docs/T-001/done.md")
  write(dir, index, "# Tasks\n\n- [x] T-001 Task 1\n- [ ] T-002 Task 2\n")
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    // The menu read books the report at its head; the lane then waits on the
    // tree, the person's to commit or restore.
    const menu = await coordinator.ready(verifier)
    expect(menu.pending).toEqual([{ kind: "blocked", reason: "cleanTree", actor: "person", detail: "Inspect and resolve uncommitted changes before starting work." }])
    expect(entryOf(dir, verify.id).receipt).toEqual(reconciled)
    expect(await coordinator.claim(verifier)).toEqual({ kind: "blocked", reason: "cleanTree", actor: "person", detail: "Inspect and resolve uncommitted changes before starting work." })
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("kind-agnostic: a refused execute report over the completed unit books at the claim's refusal, and the leftover is named at the next claim", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = project("serial")
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  // The fence's refusal (a never-set row): the share never stages.
  const share = await claim(coordinator, producer, "T-001", "execute")
  write(dir, "src/widget.ts", "export const widget = 2\n")
  write(dir, "AGENTS.md", "a holder's stray write\n")
  const refusal = await coordinator.report(producer, share.id, share.lease, "ended")
  expect(refusal).toMatchObject({ kind: "blocked", reason: "isolation", actor: "person" })
  await coordinator.close()
  // The person completes the unit around the leftover.
  completeUnit(dir, true)
  coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    // The guard admits the execute booking over the person's commits (0339),
    // so the sweep leaves it; the claim's settlement refuses at the fence and
    // books there, the lane then meeting the tree the person has to clear.
    expect((await coordinator.ready(verifier)).pending).toEqual([settlementWait])
    expect(await coordinator.claim(verifier, "T-002")).toEqual({ kind: "blocked", reason: "cleanTree", actor: "person", detail: "Inspect and resolve uncommitted changes before starting work." })
    expect(entryOf(dir, share.id).receipt).toEqual(reconciled)
    // The booking's cause is the refusal before the wrapper's suffix.
    expect(entryOf(dir, share.id).note).toContain("the settlement refused: Resolve out-of-scope edits before replaying: AGENTS.md.")
    expect(entryOf(dir, share.id).note).not.toContain("The cause is outside this lease's permitted writes")
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("the chain's end routes as ended for the sweep's own class too: a verify lease that lapsed over a completed unit leaves the next unit claimable; the forced arm's booking leaves the follow-up standing as ruled", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  {
    const dir = project("serial")
    await landExecute(dir, "serial", () => 1)
    const clock = { now: 1 }
    let coordinator = await openExecutorCoordinator(dir, { now: () => clock.now })
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    await coordinator.close()
    // The lease lapses unreported; the person completes the unit by hand.
    clock.now = verify.deadline + 1
    completeUnit(dir)
    coordinator = await openExecutorCoordinator(dir, { now: () => clock.now })
    try {
      // The sweep books at the menu read's head; the chain's end routes as
      // ended — the next unit claimable, and to an untargeted claim.
      expect(await coordinator.ready(verifier)).toMatchObject({ claimable: [nextUnit], pending: [] })
      expect(entryOf(dir, verify.id).receipt).toEqual(reconciled)
      expect(await coordinator.claim(verifier)).toMatchObject({ kind: "execute", id: "T-002 exec 1" })
    } finally {
      seen.mockRestore()
      await coordinator.close()
    }
  }
  // The floor: `person-reconcile` books regardless of completion, and the
  // follow-up stands exactly as plans/0349 ruled — over the open unit the
  // verification is claimable again to a different token.
  {
    const dir = project("serial")
    await landExecute(dir, "serial", () => 1)
    const clock = { now: 1 }
    let coordinator = await openExecutorCoordinator(dir, { now: () => clock.now })
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    await coordinator.close()
    clock.now = verify.deadline + 1
    coordinator = await openExecutorCoordinator(dir, { now: () => clock.now })
    try {
      await coordinator.reconcile("T-001")
      expect(entryOf(dir, verify.id).receipt).toEqual({ kind: "reconciled", by: "person-reconcile" })
      expect(await coordinator.claim(second, "T-001", "verify")).toMatchObject({ kind: "verify", id: "T-001 verify 1", attempt: 2 })
    } finally {
      await coordinator.close()
    }
  }
  {
    // The second floor, byte-identical with the committed tree: the forced
    // arm's flavor over a unit completed afterwards keeps its follow-up
    // standing (0349's letter) — the menu and the untargeted claim keep
    // the unnamed wait, the next unit reachable by name alone. Not this
    // ruling's provenance; recorded under plans/0350's Residuals.
    const dir = project("serial")
    await landExecute(dir, "serial", () => 1)
    const clock = { now: 1 }
    let coordinator = await openExecutorCoordinator(dir, { now: () => clock.now })
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    await coordinator.close()
    clock.now = verify.deadline + 1
    coordinator = await openExecutorCoordinator(dir, { now: () => clock.now })
    await coordinator.reconcile("T-001")
    await coordinator.close()
    completeUnit(dir)
    coordinator = await openExecutorCoordinator(dir, { now: () => clock.now })
    try {
      expect(await coordinator.ready(verifier)).toMatchObject({ claimable: [], pending: [advanced] })
      expect(await coordinator.claim(verifier)).toEqual(advanced)
      expect(await coordinator.claim(verifier, "T-002")).toMatchObject({ kind: "execute", id: "T-002 exec 1" })
    } finally {
      await coordinator.close()
    }
  }
})

// A real death inside the settlement: the child coordinator kills itself at
// the checkpoint, and the ledger keeps what was booked to that point.
function dieAt(dir: string, who: typeof producer, id: string, lease: string, at: string) {
  const source = new URL("../src/executor-coordinator.ts", import.meta.url).href
  const child = Bun.spawn([process.execPath, "-e", `
    import { openExecutorCoordinator } from ${JSON.stringify(source)};
    const [dir, step, lease, at] = process.argv.slice(1);
    const coordinator = await openExecutorCoordinator(dir, { checkpoint: (point) => {
      if (point === at) process.kill(process.pid, "SIGKILL");
    } });
    await coordinator.report(${JSON.stringify(who)}, step, lease, "ended");
    await coordinator.close();
  `, dir, id, lease, at], { stderr: "pipe", stdout: "ignore" })
  return child
}

test("a share that landed is never booked as without landing: the landed-unreceipted verify share books landed while the unit stands open, and above the person's completion keeps the staged refusal — never the reconciled receipt", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = project("serial")
  await landExecute(dir, "serial")
  let coordinator = await openExecutorCoordinator(dir)
  let verify!: GrantOf<"verify">
  try {
    verify = await claim(coordinator, verifier, "T-001", "verify")
  } finally {
    await coordinator.close()
  }
  write(dir, "docs/T-001/gaps.md", gaps)
  // The death between the hooked commit and the booked receipt.
  const child = dieAt(dir, verifier, verify.id, verify.lease, "committed")
  await child.exited
  expect(child.signalCode).toBe("SIGKILL")
  const landed = git(dir, "rev-parse", "HEAD")
  expect(git(dir, "log", "--format=%s", "-1")).toBe("T-001 verify 1")
  expect(entryOf(dir, verify.id).parent).toBe(git(dir, "rev-parse", "HEAD^"))
  expect(entryOf(dir, verify.id).intent).toMatchObject({ tree: git(dir, "rev-parse", "HEAD^{tree}"), verdict: "fail" })
  expect(entryOf(dir, verify.id).receipt).toBeUndefined()
  const copy = snapshot(dir)
  // The unit open: the next claim's settlement books the landed receipt
  // through the head witness — the fix round follows.
  coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    expect(await coordinator.claim(second)).toMatchObject({ kind: "fix", id: "T-001 fix 1.1" })
    expect(entryOf(dir, verify.id).receipt).toEqual({ kind: "landed", commit: landed, verdict: "fail", gapCount: 1 })
  } finally {
    await coordinator.close()
  }
  // The person's completion above the landed share: a staged booking is
  // never the class's — every act keeps the staged refusal, nothing books.
  restore(dir, copy)
  completeUnit(dir)
  coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const staged = `The share's staged tree is booked against that base.`
    expect((await coordinator.ready(verifier)).pending).toEqual([settlementWait])
    // The first act books the producer's completion as it always did; from
    // there the verify entry's booking stands untouched by every act.
    const before = bytes(dir)
    for (const answer of [await coordinator.claim(second, "T-002"), await coordinator.claim(second), await coordinator.report(verifier, verify.id, verify.lease, "ended")]) {
      expect(answer).toMatchObject({ kind: "blocked", reason: "isolation", actor: "person" })
      expect((answer as { detail: string }).detail).toContain(staged)
      expect((answer as { detail: string }).detail).not.toContain("books without landing")
    }
    expect((await coordinator.reconcile("T-001")).lines.join("\n")).not.toContain("reconciled the booked report")
    expect(bytes(dir)).toBe(before)
    expect(entryOf(dir, verify.id).receipt).toBeUndefined()
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("a booking the hooked commit refused is never the class's either: over the completed unit every act keeps the staged refusal and the ledger's bytes", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = project("serial")
  await landExecute(dir, "serial", () => 1)
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    write(dir, "docs/T-001/gaps.md", gaps)
    write(dir, ".git/hooks/pre-commit", "#!/bin/sh\nexit 1\n")
    chmodSync(join(dir, ".git/hooks/pre-commit"), 0o755)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "blocked", reason: "commitFailed", actor: "person" })
    rmSync(join(dir, ".git/hooks/pre-commit"))
    expect(entryOf(dir, verify.id).intent).toBeDefined()
    completeUnit(dir)
    const before = bytes(dir)
    expect((await coordinator.ready(verifier)).pending).toEqual([settlementWait])
    expect(await coordinator.claim(second, "T-002")).toMatchObject({ kind: "blocked", reason: "isolation", actor: "person", detail: expect.stringContaining("The share's staged tree is booked against that base.") })
    expect(await coordinator.claim(second)).toMatchObject({ kind: "blocked", reason: "isolation", actor: "person" })
    // The head's continuation sweep books the producer's completion on the
    // first act; the staged booking's bytes stand under every act after.
    expect(entryOf(dir, verify.id)).toMatchObject({ parent: expect.any(String), intent: expect.any(Object) })
    expect(entryOf(dir, verify.id).receipt).toBeUndefined()
    expect(await coordinator.claim(second)).toMatchObject({ kind: "blocked", reason: "isolation", actor: "person" })
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})
