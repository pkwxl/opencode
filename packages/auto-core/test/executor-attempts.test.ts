// The attempt cap's exit (plans/0349): `MAX_ATTEMPTS` spent entries under
// one step id answered `blocked attemptsExhausted actor:person` with a line
// naming no remedy, and the only exits were the person-class completion —
// which closes the unit without its verify share (P3's parenthetical) — or
// the estate's hand edits. Measured on the committed tree (a1081280a) and
// on the estate (2026-12-04, twelve ledgers read at ~22:40): five verify
// leases lost to the holder-mismatch class 0344 answered (baseline T-345
// one attempt from the cap), the fix loops f2fs T-010/T-012 ×3, erofs
// T-089 exec ×3, xfs T-006 — every entry unbooked, unreleased, counting.
// The person's `reconcile` operation naming the unit — which the estate's
// control prompt already taught as the remedy — booked the dead leases and
// returned no attempt: the unit stayed at the cap, the producer token's
// menu and `settled` detail still promised a different token would verify,
// and once the booking released the reservation a targeted verify claim fell
// into select's no-candidate arm and answered an executor-addressed
// `not-ready` with no executor move. Two further flavors measured on the
// same tree, the same arm: after the forced arm's booking a targeted claim
// naming no kind — or asking `execute` — was granted a FRESH EXECUTE SHARE
// over the unit whose share had landed and awaited verification (exec 2,
// attempt 1), and in the scoped tiers the follow-up was lost the same way
// (scopedDecision handing unitDecision the reservation alone).
//
// The ruling (0349): (D1) every cap line names the person's two moves; the
// handover-chain bounds name the person's document channels and are not
// restored. (D2) the forced arm, after its booking, hands an exhausted step
// back — the spent entries of the step id carry the ledger's `handedBack`
// facet and stop counting; the grant's `attempt` stays the ordinal under its
// id. (D3) one derivation: the cap stands before the same-token `settled`
// terminal (every token's menu and claim read the cap), and a unit whose
// latest entry leaves a follow-up standing derives through its own history
// at both seats. (D4) the manual and the spec teach the exit.
import { afterEach, expect, spyOn, test } from "bun:test"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { CONFIG_FILE } from "../src/config"
import { HANDOVER_SECTIONS } from "../src/document/roles"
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
const pass = "# Verification\n\nThe changed source implements the task and leaves the other declared scopes intact.\n\nResult: PASS\n\n<!-- auto: eof -->\n"
const gaps = "# Verification\n\n## Gaps\n\n### Gap 1 — Fix the value\n\nResult: FAIL expected value 2\n"
const person = ["-c", "user.name=Person", "-c", "user.email=person@example.invalid"]

// Three connections, the token values distinctive so a leaked value would
// be a real finding.
const producer = { token: "producer-token-5c1e", channel: "lane-exec" }
const verifier = { token: "verifier-token-9a7b", channel: "lane-ver" }
const outsider = { token: "outsider-token-c4d2", channel: "elsewhere" }

// The ruling's lines, spelled here as the wire spells them.
const remedy = (unit: string) => `The person's move: complete the unit (its done.md, committed — the unit closes without this share), or hand the step back with the reconcile operation naming ${unit} — the step is then claimable again.`
type Cap = { kind: "blocked"; reason: "attemptsExhausted"; actor: "person"; detail: string }
const cap = (detail: string): Cap => ({ kind: "blocked", reason: "attemptsExhausted", actor: "person", detail })
const verifyCap = cap(`T-001 has reached the 3-attempt verification limit. ${remedy("T-001")}`)
const execCap = cap(`T-001 has reached the 3-attempt limit. ${remedy("T-001")}`)
const fixCap = cap(`T-001 has reached the fix attempt limit. ${remedy("T-001")}`)
const handedBack = (id: string) => `ℹ handed back ${id} on T-001 — the person's reconcile operation named the unit; 3 spent attempts return, the step is claimable again`
const reconciledDead = (id: string) => `ℹ reconciled the dead lease ${id} on T-001 — the person's reconcile operation named the unit; the never-reported share stays unbooked`
const reconciledBooked = (id: string) => `ℹ reconciled the booked share ${id} on T-001 — the person's reconcile operation named the unit; the never-landed receipt (failed) stays noted`
const noStep = { kind: "wait", reason: "not-ready", actor: "executor", detail: "T-001 has no verify step to claim." } as const

// The serial floor (the probe's shape): a code unit with tree lanes off —
// never a scoped candidate, its history the serial reservation while an
// entry of its stands open. The scoped fixture: the doc tier over three
// units, T-003 sharing a path with T-001 (the overlapping sibling), T-002
// disjoint.
type Tier = "serial" | "scoped"
function project(tier: Tier) {
  const dir = mkdtempSync(join(tmpdir(), "executor-attempts-"))
  roots.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n")
  write(dir, CONFIG_FILE, "{}")
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, "docs/R-01/P01-implement/todo.md", "# Phase\n")
  if (tier === "serial") {
    write(dir, "docs/T-001/todo.md", "# Task 1\n\nTouches: src/widget.ts\n\n## Scope\n\nImplement the widget.\n")
    write(dir, "docs/T-002/todo.md", "# Task 2\n\nTouches: src/other.ts\n\n## Scope\n\nImplement the other.\n")
    write(dir, index, "# Tasks\n\n- [ ] T-001 Task 1\n- [ ] T-002 Task 2\n")
  } else {
    write(dir, "docs/T-001/todo.md", "# Task 1\n\nDepends: none\nTouches: docs/T-001/notes.md, docs/shared/spec.md\n\n## Scope\n\nRecord the notes.\n")
    write(dir, "docs/T-002/todo.md", "# Task 2\n\nDepends: none\nTouches: docs/T-002/notes.md\n\n## Scope\n\nRecord the other notes.\n")
    write(dir, "docs/T-003/todo.md", "# Task 3\n\nDepends: none\nTouches: docs/T-003/notes.md, docs/shared/spec.md\n\n## Scope\n\nRecord the third notes.\n")
    write(dir, index, "# Tasks\n\n- [ ] T-001 Task 1\n- [ ] T-002 Task 2\n- [ ] T-003 Task 3\n")
  }
  git(dir, "add", ".")
  git(dir, "commit", "-m", "Fixture")
  return dir
}

type Coordinator = Awaited<ReturnType<typeof openExecutorCoordinator>>
type Claim = Awaited<ReturnType<Coordinator["claim"]>>
type Kind = "execute" | "verify" | "fix" | "distill"
type GrantOf<K extends Kind> = Extract<Claim, { lease: string; kind: K }>

async function claim<K extends Kind>(coordinator: Coordinator, actor: typeof producer, unit: string, kind: K): Promise<GrantOf<K>> {
  const result = await coordinator.claim(actor, unit, kind)
  if (!("lease" in result) || result.kind !== kind) throw new Error(JSON.stringify(result))
  return result as GrantOf<K>
}

function ledger(dir: string) {
  return JSON.parse(readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")) as {
    grant: { id: string; unit: string; kind: string }
    handedBack?: true
    booking?: { receipt?: { kind: string; by?: string } }
  }[]
}

function file(dir: string) {
  return join(dir, ".auto/executor-progress.json")
}

// The producer's share lands over T-001.
async function landShare(dir: string, coordinator: Coordinator, tier: Tier) {
  const share = await claim(coordinator, producer, "T-001", "execute")
  write(dir, tier === "serial" ? "src/widget.ts" : "docs/T-001/notes.md", tier === "serial" ? "export const widget = 1\n" : "# Notes\n\n<!-- auto: eof -->\n")
  const landed = await coordinator.report(producer, share.id, share.lease, "ended")
  if (landed.kind !== "landed") throw new Error(JSON.stringify(landed))
  return { share, landed }
}

// Leases that die unreported: the holder never reports, the clock reaches
// each deadline (the lost-lease class — 0344's five verify shares).
async function deadLeases(coordinator: Coordinator, clock: { at: number }, actor: typeof producer, count: number, kind: Kind, unit = "T-001", from = 1) {
  const grants: GrantOf<typeof kind>[] = []
  for (let n = 0; n < count; n++) {
    const grant = await claim(coordinator, actor, unit, kind)
    expect(grant.attempt).toBe(from + n)
    clock.at = grant.deadline
    grants.push(grant)
  }
  return grants
}

function settleDetail(share: { id: string }, commit: string): { kind: "settled"; unit: string; commit: string; detail: string } {
  return { kind: "settled", unit: "T-001", commit, detail: `The report for ${share.id} was accepted; its evidence is booked at ${commit}. This token's claim on T-001 has ended — a different token performs the verification.` }
}

function awaitRow(commit: string) {
  return { kind: "wait", reason: "not-ready", actor: "workflow", detail: `T-001 awaits verification by a different token — this token's share ended, its evidence booked at ${commit}; menu.leases lists the pairs this token holds` }
}

// D1 + D2 + D3 — the lost-lease cap on the serial floor, every surface
// before the forced arm and after it. Pre-fix: both cap lines named no
// remedy; the producer token's menu carried 0344's "awaits verification by
// a different token" row and its claims the `settled` terminal promising
// the same; the forced arm returned three reconciliations and no attempt;
// afterwards the verifier's targeted claim answered the flat "T-001 has no
// verify step to claim."
test("the lost-lease cap on the serial floor: every surface answers the person's cap, the forced arm hands the step back, and the restored verification closes the unit", async () => {
  const dir = project("serial")
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  const clock = { at: 1_000 }
  const coordinator = await openExecutorCoordinator(dir, { now: () => clock.at })
  try {
    const { share, landed } = await landShare(dir, coordinator, "serial")
    await deadLeases(coordinator, clock, verifier, 3, "verify")
    // The cap, before any person act: every token's menu carries the cap as
    // its held row, and every claim shape — targeted, targeted without a
    // kind, untargeted — answers the same stop with its remedy.
    for (const actor of [verifier, producer, outsider]) {
      expect(await coordinator.ready(actor)).toMatchObject({ claimable: [], leases: [], pending: [{ kind: "blocked", reason: "attemptsExhausted", actor: "person", detail: verifyCap.detail }] })
      expect(await coordinator.claim(actor, "T-001", "verify")).toEqual(verifyCap)
      expect(await coordinator.claim(actor, "T-001")).toEqual(verifyCap)
      expect(await coordinator.claim(actor)).toEqual(verifyCap)
    }
    expect(await coordinator.verification(verifier)).toEqual(verifyCap)
    expect(await coordinator.verification(producer)).toEqual(verifyCap)
    expect(await coordinator.next(producer)).toEqual(verifyCap)
    // Nothing booked, nothing handed back: three leases stand dead and
    // counting — the ledger's shape on the estate.
    expect(ledger(dir).filter((entry) => entry.grant.id !== share.id).every((entry) => entry.booking === undefined && entry.handedBack === undefined)).toBe(true)
    // The person's forced arm: today's booking, then the hand-back.
    expect(await coordinator.reconcile("T-001")).toEqual({ lines: [reconciledDead("T-001 verify 1"), reconciledDead("T-001 verify 1"), reconciledDead("T-001 verify 1"), handedBack("T-001 verify 1")] })
    expect(printed.join("\n")).toContain(handedBack("T-001 verify 1"))
    const entries = ledger(dir)
    expect(entries).toHaveLength(4)
    expect(entries.slice(1).every((entry) => entry.handedBack === true && entry.booking?.receipt?.kind === "reconciled" && entry.booking.receipt.by === "person-reconcile")).toBe(true)
    expect(entries[0]).toMatchObject({ grant: { id: "T-001 exec 1" }, booking: { receipt: { kind: "landed" } } })
    expect(entries[0]!.handedBack).toBeUndefined()
    // After it: the verifier reads the verify claimable again, the producer
    // reads 0344's row and 0273's terminal byte-identically.
    expect(await coordinator.ready(verifier)).toMatchObject({ claimable: [{ unit: "T-001", title: "Task 1", kinds: ["verify"] }], leases: [], pending: [] })
    expect(await coordinator.ready(producer)).toMatchObject({ claimable: [], leases: [], pending: [awaitRow(landed.commit)] })
    expect(await coordinator.ready(outsider)).toMatchObject({ claimable: [{ unit: "T-001", kinds: ["verify"] }], pending: [] })
    const settled = settleDetail(share, landed.commit)
    expect(await coordinator.claim(producer, "T-001", "verify")).toEqual(settled)
    expect(await coordinator.claim(producer, "T-001")).toEqual(settled)
    expect(await coordinator.claim(producer)).toEqual(settled)
    expect(await coordinator.verification(producer)).toEqual(settled)
    expect(await coordinator.next(producer)).toEqual(settled)
    // The grant: the same step id, its attempt the fourth under the id (the
    // ordinal never reset — three entries stand handed back in the record).
    const restored = await claim(coordinator, verifier, "T-001", "verify")
    expect(restored).toMatchObject({ kind: "verify", unit: "T-001", id: "T-001 verify 1", attempt: 4, head: landed.commit })
    expect(await coordinator.claim(verifier)).toEqual(restored)
    expect((await coordinator.ready(verifier)).leases).toMatchObject([{ step: "T-001 verify 1", kind: "verify", attempt: 4 }])
    expect(JSON.stringify(restored)).not.toContain(verifier.token)
    // The exit keeps the independent verification: the restored share
    // judges the unit, and its PASS closes the unit through the ordinary
    // close-out.
    write(dir, "docs/T-001/report.md", pass)
    expect(await coordinator.report(verifier, restored.id, restored.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass", closeCommit: expect.any(String) })
    expect(readFileSync(join(dir, index), "utf8")).toContain("- [x] T-001")
    expect(ledger(dir).at(-1)).toMatchObject({ grant: { id: "T-001 verify 1" }, booking: { receipt: { kind: "landed", verdict: "pass" } } })
    expect(ledger(dir).at(-1)!.handedBack).toBeUndefined()
    expect(ledger(dir).filter((entry) => entry.handedBack === true)).toHaveLength(3)
    expect(git(dir, "status", "--porcelain")).toBe("")
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

// D2 over the booked class: a `failed` report books `without-landing/failed`
// and spends the attempt the same way (0342's census row: "three failed
// shares … the forced arm; or the completion" — the forced arm booked and
// the unit stayed blocked). Pre-fix: the line "T-001 has reached the
// 3-attempt limit." named no move, and the forced arm returned three
// reconciliations with the cap standing.
test("the failed-reported cap: three failed shares block every surface the same way, and the same forced arm hands the step back", async () => {
  const dir = project("serial")
  const clock = { at: 1_000 }
  const coordinator = await openExecutorCoordinator(dir, { now: () => clock.at })
  try {
    for (const attempt of [1, 2, 3]) {
      const grant = await claim(coordinator, producer, "T-001", "execute")
      expect(grant.attempt).toBe(attempt)
      expect(await coordinator.report(producer, grant.id, grant.lease, "failed", "the widget does not build")).toEqual({ kind: "without-landing", reason: "failed" })
    }
    for (const actor of [producer, verifier, outsider]) {
      expect(await coordinator.ready(actor)).toMatchObject({ claimable: [], leases: [], pending: [{ kind: "blocked", reason: "attemptsExhausted", actor: "person", detail: execCap.detail }] })
      expect(await coordinator.claim(actor, "T-001", "execute")).toEqual(execCap)
      expect(await coordinator.claim(actor, "T-001")).toEqual(execCap)
      expect(await coordinator.claim(actor)).toEqual(execCap)
    }
    expect(await coordinator.claim(verifier, "T-001", "verify")).toEqual(cap(`T-001 has reached the 3-attempt limit. ${remedy("T-001")}`))
    expect(await coordinator.reconcile("T-001")).toEqual({ lines: [reconciledBooked("T-001 exec 1"), reconciledBooked("T-001 exec 1"), reconciledBooked("T-001 exec 1"), handedBack("T-001 exec 1")] })
    expect(ledger(dir).every((entry) => entry.handedBack === true && entry.booking?.receipt?.by === "person-reconcile")).toBe(true)
    // A fourth share grants under the same id, lands, and is verified by a
    // different token — the ordinary chain over the restored step.
    const fourth = await claim(coordinator, outsider, "T-001", "execute")
    expect(fourth).toMatchObject({ kind: "execute", unit: "T-001", id: "T-001 exec 1", attempt: 4 })
    write(dir, "src/widget.ts", "export const widget = 1\n")
    const landed = await coordinator.report(outsider, fourth.id, fourth.lease, "ended")
    expect(landed).toMatchObject({ kind: "landed" })
    expect(await coordinator.claim(verifier, "T-001", "verify")).toMatchObject({ kind: "verify", unit: "T-001", id: "T-001 verify 1", attempt: 1 })
  } finally {
    await coordinator.close()
  }
})

// D3 on the scoped tier: the disjoint sibling grants and the producer's
// menu lists it (never a menu-wide block for another token's unit); the
// overlapping sibling waits on the reservation (0342's row); the unit's own
// claims — the producer's included — answer the cap. Pre-fix: the producer's
// targeted verify claim answered `settled` ("a different token performs the
// verification") over a unit no token could verify. After the forced arm,
// both the unit and the overlapping sibling free (0342's "the sibling
// grants", amended: the unit is handed back too).
test("the scoped tier at the cap: the disjoint sibling grants, the overlap waits on the reservation, every token's claim on the unit answers the cap — and the forced arm frees both", async () => {
  const dir = project("scoped")
  const clock = { at: 1_000 }
  const coordinator = await openExecutorCoordinator(dir, { now: () => clock.at })
  try {
    const { share, landed } = await landShare(dir, coordinator, "scoped")
    await deadLeases(coordinator, clock, verifier, 3, "verify")
    for (const actor of [verifier, producer, outsider]) {
      // The producer's other work still lists; the held row rides only when
      // nothing is claimable (0287's rule, unchanged).
      expect(await coordinator.ready(actor)).toMatchObject({ claimable: [{ unit: "T-002", title: "Task 2", kinds: ["execute"] }], leases: [], pending: [] })
      expect(await coordinator.claim(actor, "T-001", "verify")).toEqual(verifyCap)
      expect(await coordinator.claim(actor, "T-001")).toEqual(verifyCap)
    }
    expect(await coordinator.claim(outsider, "T-003", "execute")).toEqual({
      kind: "wait", reason: "in-flight", actor: "workflow", detail: "T-001 reserves an overlapping scope until settlement.",
    })
    expect(await coordinator.reconcile("T-001")).toEqual({ lines: [reconciledDead("T-001 verify 1"), reconciledDead("T-001 verify 1"), reconciledDead("T-001 verify 1"), handedBack("T-001 verify 1")] })
    expect(await coordinator.ready(outsider)).toMatchObject({
      claimable: [{ unit: "T-001", kinds: ["verify"] }, { unit: "T-002", kinds: ["execute"] }, { unit: "T-003", kinds: ["execute"] }], pending: [],
    })
    expect(await coordinator.ready(producer)).toMatchObject({ claimable: [{ unit: "T-002", kinds: ["execute"] }, { unit: "T-003", kinds: ["execute"] }], pending: [] })
    expect(await coordinator.claim(producer, "T-001", "verify")).toEqual(settleDetail(share, landed.commit))
    expect(await coordinator.claim(verifier, "T-001", "verify")).toMatchObject({ kind: "verify", unit: "T-001", id: "T-001 verify 1", attempt: 4, head: landed.commit })
  } finally {
    await coordinator.close()
  }
})

// The booked class on the scoped tier: three verify shares reported failed.
// Pre-fix: after the forced arm's booking a targeted verify claim answered
// the lane's step (scopedDecision handing unitDecision the reservation
// alone — the unit's reconciled history dropped), not the grant.
test("the failed-reported cap on the scoped tier: the booked verify shares hand back the same way and the targeted claim reaches the unit's own derivation", async () => {
  const dir = project("scoped")
  const clock = { at: 1_000 }
  const coordinator = await openExecutorCoordinator(dir, { now: () => clock.at })
  try {
    await landShare(dir, coordinator, "scoped")
    for (const attempt of [1, 2, 3]) {
      const grant = await claim(coordinator, verifier, "T-001", "verify")
      expect(grant.attempt).toBe(attempt)
      expect(await coordinator.report(verifier, grant.id, grant.lease, "failed", "the diff does not build")).toEqual({ kind: "without-landing", reason: "failed" })
    }
    expect(await coordinator.claim(outsider, "T-001", "verify")).toEqual(verifyCap)
    expect(await coordinator.claim(producer, "T-001", "verify")).toEqual(verifyCap)
    expect(await coordinator.ready(outsider)).toMatchObject({ claimable: [{ unit: "T-002", kinds: ["execute"] }], pending: [] })
    expect(await coordinator.reconcile("T-001")).toEqual({ lines: [reconciledBooked("T-001 verify 1"), reconciledBooked("T-001 verify 1"), reconciledBooked("T-001 verify 1"), handedBack("T-001 verify 1")] })
    expect(await coordinator.ready(producer)).toMatchObject({ claimable: [{ unit: "T-002", kinds: ["execute"] }, { unit: "T-003", kinds: ["execute"] }], pending: [] })
    expect(await coordinator.claim(outsider, "T-001", "verify")).toMatchObject({ kind: "verify", unit: "T-001", id: "T-001 verify 1", attempt: 4 })
  } finally {
    await coordinator.close()
  }
})

// D1 + D2 on the fix arm — kind-agnostic, as the cap is. The arm answered
// one line for two causes (the attempt cap and the fix chain's bound);
// they split, each with its own remedy.
test("the fix cap answers with the same remedy and the same forced arm hands the fix step back", async () => {
  const dir = project("serial")
  const clock = { at: 1_000 }
  const coordinator = await openExecutorCoordinator(dir, { now: () => clock.at })
  try {
    await landShare(dir, coordinator, "serial")
    const failing = await claim(coordinator, verifier, "T-001", "verify")
    write(dir, "docs/T-001/gaps.md", gaps)
    expect(await coordinator.report(verifier, failing.id, failing.lease, "ended")).toMatchObject({ kind: "landed", verdict: "fail", gapCount: 1 })
    await deadLeases(coordinator, clock, outsider, 3, "fix")
    for (const actor of [verifier, producer, outsider]) {
      expect(await coordinator.ready(actor)).toMatchObject({ claimable: [], leases: [], pending: [{ kind: "blocked", reason: "attemptsExhausted", actor: "person", detail: fixCap.detail }] })
      expect(await coordinator.claim(actor, "T-001", "fix")).toEqual(fixCap)
      expect(await coordinator.claim(actor, "T-001")).toEqual(fixCap)
    }
    expect(await coordinator.reconcile("T-001")).toEqual({ lines: [reconciledDead("T-001 fix 1.1"), reconciledDead("T-001 fix 1.1"), reconciledDead("T-001 fix 1.1"), handedBack("T-001 fix 1.1")] })
    const restored = await claim(coordinator, outsider, "T-001", "fix")
    expect(restored).toMatchObject({ kind: "fix", unit: "T-001", id: "T-001 fix 1.1", round: 1, attempt: 4 })
    write(dir, "src/widget.ts", "export const widget = 2\n")
    expect(await coordinator.report(outsider, restored.id, restored.lease, "ended")).toMatchObject({ kind: "landed" })
    expect(await coordinator.claim(verifier, "T-001", "verify")).toMatchObject({ kind: "verify", id: "T-001 verify 2", attempt: 1 })
  } finally {
    await coordinator.close()
  }
})

// The boundary kind: the distill step's cap. The phase's tasks are done and
// its handover missing — the distill share is the boundary's step; three
// dead leases cap it. The person's completion here is the boundary advance.
test("the distill cap answers with the boundary's remedy and the forced arm naming the phase hands the step back", async () => {
  const dir = mkdtempSync(join(tmpdir(), "executor-attempts-distill-"))
  roots.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n")
  write(dir, CONFIG_FILE, "{}")
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, "docs/R-01/P01-implement/todo.md", "# Phase\n")
  write(dir, "docs/R-01/P01-implement/tasks.md", "# Tasks\n\n- [x] T-060 Task 60\n")
  write(dir, "docs/T-060/done.md", "# T-060: Task 60\nPhase: R-01.P01\n\n## Goal\n\nDo it.\n")
  git(dir, "add", ".")
  git(dir, "commit", "-m", "Fixture")
  const clock = { at: 1_000 }
  const coordinator = await openExecutorCoordinator(dir, { now: () => clock.at })
  try {
    await deadLeases(coordinator, clock, producer, 3, "distill", "R-01.P01")
    const distillCap = cap("R-01.P01 has reached the 3-attempt limit. The person's move: complete the boundary by hand (the handover written and committed, then the transfer operation), or hand the step back with the reconcile operation naming R-01.P01 — the step is then claimable again.")
    expect(await coordinator.claim(verifier, "R-01.P01", "distill")).toEqual(distillCap)
    expect(await coordinator.claim(verifier)).toEqual(distillCap)
    expect(await coordinator.ready(verifier)).toMatchObject({ claimable: [], pending: [{ kind: "blocked", reason: "attemptsExhausted", actor: "person", detail: distillCap.detail }] })
    expect(await coordinator.reconcile("R-01.P01")).toEqual({
      lines: [
        "ℹ reconciled the dead lease R-01.P01 distill 1 on R-01.P01 — the person's reconcile operation named the unit; the never-reported share stays unbooked",
        "ℹ reconciled the dead lease R-01.P01 distill 1 on R-01.P01 — the person's reconcile operation named the unit; the never-reported share stays unbooked",
        "ℹ reconciled the dead lease R-01.P01 distill 1 on R-01.P01 — the person's reconcile operation named the unit; the never-reported share stays unbooked",
        "ℹ handed back R-01.P01 distill 1 on R-01.P01 — the person's reconcile operation named the unit; 3 spent attempts return, the step is claimable again",
      ],
    })
    expect(await coordinator.claim(outsider, "R-01.P01", "distill")).toMatchObject({ kind: "distill", unit: "R-01.P01", id: "R-01.P01 distill 1", attempt: 4 })
  } finally {
    await coordinator.close()
  }
})

// D2's constraints: the person's act alone (the unit-less sweep never
// restores — P2), idempotent (a second call restores nothing), refusing
// behind a live lease (P20), and each later re-exhaustion the person's call
// again.
test("the hand-back is the person's act alone: the unit-less sweep never restores, a restored step is handed back once, a live lease refuses, and a re-exhaustion is the person's call again", async () => {
  const dir = project("serial")
  const clock = { at: 1_000 }
  const coordinator = await openExecutorCoordinator(dir, { now: () => clock.at })
  try {
    await landShare(dir, coordinator, "serial")
    await deadLeases(coordinator, clock, verifier, 3, "verify")
    const before = readFileSync(file(dir), "utf8")
    expect(await coordinator.reconcile()).toEqual({ lines: [expect.stringContaining("nothing to reconcile")] })
    expect(readFileSync(file(dir), "utf8")).toBe(before)
    expect(await coordinator.claim(verifier, "T-001", "verify")).toEqual(verifyCap)
    // The unit named: the hand-back.
    expect((await coordinator.reconcile("T-001")).lines.at(-1)).toBe(handedBack("T-001 verify 1"))
    const after = readFileSync(file(dir), "utf8")
    expect(await coordinator.reconcile("T-001")).toEqual({ lines: [expect.stringContaining("nothing to reconcile")] })
    expect(await coordinator.reconcile()).toEqual({ lines: [expect.stringContaining("nothing to reconcile")] })
    expect(readFileSync(file(dir), "utf8")).toBe(after)
    // A live lease of the named unit still refuses.
    const fourth = await claim(coordinator, verifier, "T-001", "verify")
    expect(fourth.attempt).toBe(4)
    await expect(coordinator.reconcile("T-001")).rejects.toThrow("holds a live lease")
    // Three more lost leases: the cap again, the person's call again.
    clock.at = fourth.deadline
    await deadLeases(coordinator, clock, verifier, 2, "verify", "T-001", 5)
    expect(await coordinator.claim(verifier, "T-001", "verify")).toEqual(verifyCap)
    const again = await coordinator.reconcile("T-001")
    expect(again.lines).toHaveLength(4)
    expect(again.lines.every((line) => line.includes("T-001 verify 1"))).toBe(true)
    expect(again.lines.at(-1)).toBe(handedBack("T-001 verify 1"))
    expect(ledger(dir).filter((entry) => entry.handedBack === true)).toHaveLength(6)
    expect(await coordinator.claim(verifier, "T-001", "verify")).toMatchObject({ kind: "verify", id: "T-001 verify 1", attempt: 7 })
  } finally {
    await coordinator.close()
  }
})

// The completion is the cap's other exit: a unit the record reads done is
// never handed back (there is no step to claim), the line says why, and the
// honest no-step answer over the completed unit stands.
test("a unit the record reads done is not handed back — the completion is the cap's other exit, and the no-step answer stands", async () => {
  const dir = project("serial")
  const clock = { at: 1_000 }
  const coordinator = await openExecutorCoordinator(dir, { now: () => clock.at })
  try {
    await landShare(dir, coordinator, "serial")
    await deadLeases(coordinator, clock, verifier, 3, "verify")
    // The person completes the unit by hand (0274's class).
    write(dir, index, "# Tasks\n\n- [x] T-001 Task 1\n- [ ] T-002 Task 2\n")
    git(dir, "mv", "docs/T-001/todo.md", "docs/T-001/done.md")
    git(dir, "add", "--", index)
    git(dir, ...person, "commit", "-m", "person: complete T-001 at the attempt cap")
    const declined = "ℹ T-001 verify 1 on T-001 stands at the attempt cap, but the unit reads done in the durable record (the person's completion) — the chain ended there; nothing is handed back"
    const answer = await coordinator.reconcile("T-001")
    expect(answer.lines.filter((line) => line.includes("reconciled the dead lease T-001 verify 1 on T-001 — the unit reads done in the durable record (the person's completion)"))).toHaveLength(3)
    expect(answer.lines.at(-1)).toBe(declined)
    expect(answer.lines.join("\n")).not.toContain("handed back T-001")
    expect(ledger(dir).every((entry) => entry.handedBack === undefined)).toBe(true)
    // Again: the same answer, nothing written.
    const bytes = readFileSync(file(dir), "utf8")
    expect(await coordinator.reconcile("T-001")).toEqual({ lines: [declined] })
    expect(readFileSync(file(dir), "utf8")).toBe(bytes)
    expect(await coordinator.claim(verifier, "T-001", "verify")).toEqual(noStep)
    expect(await coordinator.claim(verifier, "T-001")).not.toHaveProperty("lease")
  } finally {
    await coordinator.close()
  }
})

// D3a below the cap — the arm's measured flavor: after the forced arm's
// booking the unit's reconciled history released the reservation, and
// select's no-candidate arm answered a targeted claim with the FRESH-CLAIM
// preview: `claim {task: "T-001"}` under the verifier's token granted
// `T-001 exec 2` (attempt 1) — a new execute share over the unit whose
// share had landed and awaited verification — and an `execute` ask the
// same; the targeted verify ask answered the flat no-step line. One
// derivation now: the unit's own follow-up routes every ask.
test("a unit whose follow-up stands derives through its own history at every targeted ask — the fresh execute grant over the landed unit is gone", async () => {
  const dir = project("serial")
  const clock = { at: 1_000 }
  const coordinator = await openExecutorCoordinator(dir, { now: () => clock.at })
  try {
    const { share, landed } = await landShare(dir, coordinator, "serial")
    await deadLeases(coordinator, clock, verifier, 1, "verify")
    // Below the cap: the forced arm books the dead lease and hands nothing
    // back — the standing answer, unchanged.
    expect(await coordinator.reconcile("T-001")).toEqual({ lines: [reconciledDead("T-001 verify 1")] })
    expect(ledger(dir).every((entry) => entry.handedBack === undefined)).toBe(true)
    const settled = settleDetail(share, landed.commit)
    expect(await coordinator.ready(verifier)).toMatchObject({ claimable: [{ unit: "T-001", kinds: ["verify"] }], pending: [] })
    expect(await coordinator.ready(producer)).toMatchObject({ claimable: [], pending: [awaitRow(landed.commit)] })
    expect(await coordinator.claim(producer, "T-001", "verify")).toEqual(settled)
    expect(await coordinator.claim(producer, "T-001")).toEqual(settled)
    // No execute share stands over a unit awaiting its verification: the
    // ask reads the unit's state, the reservation path's own answer.
    const advanced = { kind: "wait", reason: "in-flight", actor: "workflow", detail: "The execute share has advanced to verification." } as const
    expect(await coordinator.claim(outsider, "T-001", "execute")).toEqual(advanced)
    expect(await coordinator.claim(producer, "T-001", "execute")).toEqual(advanced)
    expect(await coordinator.claim(outsider, "T-001", "fix")).toEqual({ kind: "wait", reason: "not-ready", actor: "executor", detail: "T-001 has no fix step to claim." })
    // The verifier's verify: the targeted ask without a kind, the targeted
    // ask with it, the untargeted claim — one grant.
    const grant = await coordinator.claim(verifier, "T-001")
    expect(grant).toMatchObject({ kind: "verify", unit: "T-001", id: "T-001 verify 1", attempt: 2, head: landed.commit })
    expect(await coordinator.claim(verifier, "T-001", "verify")).toEqual(grant)
    expect(await coordinator.claim(verifier)).toEqual(grant)
    // The ledger never grew an execute entry over the landed unit.
    expect(ledger(dir).filter((entry) => entry.grant.kind === "execute")).toHaveLength(1)
  } finally {
    await coordinator.close()
  }
})

// The arm's floors (P10): a unit the ledger does not know keeps the
// fresh-claim preview — the serial floor's targeted claim on a unit with no
// entry grants exactly as before, and its verify ask the flat no-step line.
test("the floor: a unit the ledger does not know keeps the fresh-claim preview and the flat no-step line", async () => {
  const dir = project("serial")
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1_000 })
  try {
    expect(await coordinator.claim(outsider, "T-001", "verify")).toEqual(noStep)
    const grant = await coordinator.claim(outsider, "T-001", "execute")
    expect(grant).toMatchObject({ kind: "execute", unit: "T-001", id: "T-001 exec 1", attempt: 1 })
  } finally {
    await coordinator.close()
  }
})
