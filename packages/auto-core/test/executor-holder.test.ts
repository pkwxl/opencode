// The holder mismatch (plans/0344): a grant's holder is the token and
// channel that claimed it (sameHolder — both), and an act sent under
// another pair was answered as a workflow wait. Measured on the estate
// (2026-12-04, a hub driving twelve lanes over the pull protocol): four
// verify grants claimed under the verifier connection on each lane's verify
// channel, every report sent under the default connection — the hub's
// helper defaulting to it when the connection argument was absent — and
// the coordinator answering, for a live lease:
//   wait/lease-held actor:workflow retryAfter:2
//     "Lease held by channel <the sender's own channel> until …."
// — the channel named the sender's own, the token (the only difference)
// the one thing not named, and "wait and retry" the taught move. The hub's
// watch heartbeated under the right token, so the leases stayed live and
// the refusal never cleared: four shares left unreported (7.52M child
// tokens), each lapsed lease a spent verification attempt, a needless
// operator kill, and the hub's verdict "the verify-kind report route is
// broken". Reproduced on the committed tree (0b6f9f8a7) before any change:
//   report | release | brief under another token  — the workflow wait
//   heartbeat under another token               — 200, the pair silently
//                                                  absent from leases, no row
//   the producer's ready over its landed share  — claimable [], pending []
//                                                  (the settled step fell
//                                                  through the menu loop)
//   a lease another channel genuinely holds     — the same workflow wait
//                                                  (the family default)
//
// The ruling (0344): the cause splits per site, 0308's own doctrine. A
// non-holder's report, release or brief over a LIVE lease answers
// lease-held addressed executor, no retryAfter, the half that differs
// named and the token never; a refused heartbeat renewal rides the menu as
// a not-ready row naming the refusal; the producer token's menu carries the
// settled derivation as its held row. The family default stands for a lane
// another channel holds, the claim arm and the stale-pair arm unchanged.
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
const pass = "# Verification\n\nThe changed source implements the task and leaves the other declared scopes intact.\n\nResult: PASS\n\n<!-- auto: eof -->\n"

// The field's shape: the producer's connection, the verifier's connection
// on the lane's verify channel, and the hub's default connection — another
// token on the verifier's own channel. The token values are distinctive so
// "never named" is a real assertion.
const producer = { token: "producer-token-5c1e", channel: "lane-exec" }
const verifier = { token: "verifier-token-9a7b", channel: "lane-ver" }
const hub = { token: "hub-token-3f0d", channel: "lane-ver" }
const outsider = { token: "outsider-token-c4d2", channel: "elsewhere" }
const until = (deadline: number) => new Date(deadline).toISOString()
const teaching = "A grant's holder is the token and channel that claimed it: send this act with that token and channel (ready's menu.leases lists the pairs your token holds)."
const listed = "ready's menu.leases lists the pairs this token holds."

function project() {
  const dir = mkdtempSync(join(tmpdir(), "executor-holder-"))
  roots.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n")
  write(dir, CONFIG_FILE, "{}")
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, "docs/R-01/P01-implement/todo.md", "# Phase\n")
  write(dir, "docs/T-001/todo.md", "# Task 1\n\nDepends: none\nTouches: src/widget.ts\n\n## Scope\n\nImplement the widget.\n")
  write(dir, "docs/T-002/todo.md", "# Task 2\n\nDepends: none\nTouches: src/other.ts\n\n## Scope\n\nImplement the other.\n")
  write(dir, index, "# Tasks\n\n- [ ] T-001 Task 1\n- [ ] T-002 Task 2\n")
  git(dir, "add", ".")
  git(dir, "commit", "-m", "Fixture")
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

function ledger(dir: string) {
  return JSON.parse(readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")) as {
    holder: { token: string; channel: string }
    grant: { id: string; unit: string; kind: string; deadline: number }
    booking?: { outcome?: string; receipt?: { kind: string; commit?: string } }
  }[]
}

// The field's lane, up to the live verify lease: the producer's share
// landed, the verifier's grant claimed, the PASS report written and not
// yet reported under the right pair.
async function verifyHeld() {
  const dir = project()
  let at = 1_000
  const coordinator = await openExecutorCoordinator(dir, { now: () => at })
  const share = await claim(coordinator, producer, "T-001", "execute")
  write(dir, "src/widget.ts", "export const widget = 1\n")
  const landed = await coordinator.report(producer, share.id, share.lease, "ended")
  if (landed.kind !== "landed") throw new Error(JSON.stringify(landed))
  const grant = await claim(coordinator, verifier, "T-001", "verify")
  write(dir, "docs/T-001/report.md", pass)
  return { dir, coordinator, grant, share, landed, tick: (ms: number) => { at += ms }, now: () => at }
}

// D1 — the measured report: under another token on the claiming channel,
// over a live lease. Pre-fix: wait/lease-held actor:workflow "Lease held by
// channel lane-ver until …" — the sender's own channel named as the holder.
test("a report under another token names the holder mismatch — executor, no retryAfter, the channel named and the token never", async () => {
  const { dir, coordinator, grant, landed } = await verifyHeld()
  try {
    const head = git(dir, "rev-parse", "HEAD")
    const answer = await coordinator.report(hub, grant.id, grant.lease, "ended")
    expect(answer).toEqual({
      kind: "wait", reason: "lease-held", actor: "executor", deadline: grant.deadline,
      detail: `Step ${grant.id} is held by a different token on channel lane-ver until ${until(grant.deadline)}. ${teaching}`,
    })
    expect(answer).not.toHaveProperty("retryAfter")
    if (answer.kind !== "wait") throw new Error(JSON.stringify(answer))
    expect(answer.detail).not.toContain(verifier.token)
    expect(answer.detail).not.toContain(hub.token)
    // The refusal refuses: nothing booked, nothing landed, the lease whole
    // under its holder — the field's four lapsed leases were this arm
    // teaching a wait that could not clear.
    expect(await coordinator.ready(verifier)).toMatchObject({
      claimable: [], leases: [{ step: grant.id, lease: grant.lease, kind: "verify", deadline: grant.deadline, attempt: 1 }],
    })
    expect(ledger(dir).find(({ grant: { id } }) => id === grant.id)?.booking).toBeUndefined()
    expect(git(dir, "rev-parse", "HEAD")).toBe(landed.commit)
    expect(git(dir, "status", "--porcelain")).toBe("?? docs/T-001/report.md")
    // An unknown pair is still a failed request, never a row or an answer
    // (the lookup's standing refusal, not widened).
    await expect(coordinator.report(hub, grant.id, "never-issued", "ended")).rejects.toThrow("never issued")
  } finally {
    await coordinator.close()
  }
})

test("release and brief under another token answer the same; the answer survives a restart", async () => {
  const { dir, coordinator, grant } = await verifyHeld()
  try {
    const expected = {
      kind: "wait", reason: "lease-held", actor: "executor", deadline: grant.deadline,
      detail: `Step ${grant.id} is held by a different token on channel lane-ver until ${until(grant.deadline)}. ${teaching}`,
    } as const
    expect(await coordinator.release(hub, grant.id, grant.lease)).toEqual(expected)
    expect(await coordinator.brief(hub, "T-001", "verify")).toEqual(expected)
    expect(await coordinator.brief(hub, "T-001")).toEqual(expected)
    // Neither act moved the lease: still live, still the verifier's.
    expect((await coordinator.ready(verifier)).leases).toHaveLength(1)
    expect(ledger(dir).find(({ grant: { id } }) => id === grant.id)?.booking).toBeUndefined()
    await coordinator.close()
    // The holder is the ledger's own record of the claim: a coordinator
    // re-derived from disk answers the same.
    const reopened = await openExecutorCoordinator(dir, { now: () => 2_000 })
    try {
      expect(await reopened.report(hub, grant.id, grant.lease, "ended")).toEqual(expected)
    } finally {
      await reopened.close()
    }
  } finally {
    await coordinator.close()
  }
})

test("the holder's own acts proceed unchanged, and the stale-pair arms keep their answers", async () => {
  const { dir, coordinator, grant, share } = await verifyHeld()
  try {
    expect(await coordinator.brief(verifier, "T-001", "verify")).toEqual(grant)
    // A pair that is no longer live is not this ruling's arm: under another
    // token it keeps the lane's selection (the floor, pinned).
    expect(await coordinator.report(hub, share.id, share.lease, "ended")).toMatchObject({ kind: "wait", reason: "lease-held", actor: "workflow" })
    expect(await coordinator.release(hub, share.id, share.lease)).toMatchObject({ kind: "wait", reason: "lease-held", actor: "workflow" })
    const closed = await coordinator.report(verifier, grant.id, grant.lease, "ended")
    expect(closed).toMatchObject({ kind: "landed", verdict: "pass" })
    expect(closed.kind === "landed" && typeof closed.closeCommit).toBe("string")
    expect(git(dir, "log", "-3", "--format=%s")).toContain(grant.id)
    expect(readFileSync(join(dir, index), "utf8")).toContain("- [x] T-001")
  } finally {
    await coordinator.close()
  }
})

// D2 — the heartbeat's silent skip. Pre-fix: 200 with a menu that merely
// lacked the lease, the renewal skipped without a word.
test("a heartbeat under another token renews nothing and names the refused pair; the holder's renewal carries no row", async () => {
  const { dir, coordinator, grant, tick } = await verifyHeld()
  try {
    const pair = { step: grant.id, lease: grant.lease }
    const before = readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")
    tick(10_000)
    const refused = await coordinator.heartbeat(hub, [pair, pair])
    expect(refused.leases).toEqual([])
    // The request's own answer rides ahead of the lane's standing held row;
    // a pair asked twice is one row.
    expect(refused.pending).toEqual([
      {
        kind: "wait", reason: "not-ready", actor: "executor",
        detail: `Lease ${grant.id} was not renewed: it is held by a different token on channel lane-ver until ${until(grant.deadline)}. Send the heartbeat with that token and channel; ${listed}`,
      },
      { kind: "wait", reason: "lease-held", actor: "workflow", detail: `Lease held by channel lane-ver until ${until(grant.deadline)}.` },
    ])
    expect(refused.pending[0]).toMatchObject({ kind: "wait", reason: "not-ready", actor: "executor" })
    expect(JSON.stringify(refused.pending[0])).not.toContain(verifier.token)
    // The deadline never moved: the ledger's bytes identical, the holder's
    // lease whole.
    expect(readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")).toBe(before)
    expect((await coordinator.ready(verifier)).leases).toMatchObject([{ step: grant.id, deadline: grant.deadline }])
    tick(10_000)
    const renewed = await coordinator.heartbeat(verifier, [pair])
    // plans/0353: the lease row carries the claimed record too (its content
    // the policy suites' pin) — the keys stay exact here.
    expect(renewed.leases).toMatchObject([{ ...pair, kind: "verify", deadline: grant.deadline + 20_000, attempt: 1 }])
    expect(Object.keys(renewed.leases[0]!)).toEqual(["step", "lease", "kind", "deadline", "attempt", "policy"])
    expect(renewed.pending).toEqual([])
    await expect(coordinator.heartbeat(hub, [{ step: grant.id, lease: "never-issued" }])).rejects.toThrow("never issued")
  } finally {
    await coordinator.close()
  }
})

test("a heartbeat over a pair that is no longer live names what ended it — booked, released, expired", async () => {
  // Its report is booked: the holder that keeps heartbeating a pair it
  // already reported reads the booking instead of a silently empty list.
  const booked = await verifyHeld()
  try {
    const menu = await booked.coordinator.heartbeat(producer, [{ step: booked.share.id, lease: booked.share.lease }])
    expect(menu.leases).toEqual([])
    expect(menu.pending).toContainEqual({
      kind: "wait", reason: "not-ready", actor: "executor",
      detail: `Lease ${booked.share.id} was not renewed: it is no longer live (its report is booked). Stop writing under it; ${listed}`,
    })
  } finally {
    await booked.coordinator.close()
  }
  // Released by its holder.
  const released = project()
  let at = 1_000
  let coordinator = await openExecutorCoordinator(released, { now: () => at })
  try {
    const grant = await claim(coordinator, producer, "T-001", "execute")
    await coordinator.release(producer, grant.id, grant.lease)
    const menu = await coordinator.heartbeat(producer, [{ step: grant.id, lease: grant.lease }])
    expect(menu.leases).toEqual([])
    expect(menu.pending).toContainEqual({
      kind: "wait", reason: "not-ready", actor: "executor",
      detail: `Lease ${grant.id} was not renewed: it is no longer live (released). Stop writing under it; ${listed}`,
    })
  } finally {
    await coordinator.close()
  }
  // Expired under its holder.
  const expired = project()
  coordinator = await openExecutorCoordinator(expired, { now: () => at })
  try {
    const grant = await claim(coordinator, producer, "T-001", "execute")
    at = grant.deadline
    const menu = await coordinator.heartbeat(producer, [{ step: grant.id, lease: grant.lease }])
    expect(menu.leases).toEqual([])
    expect(menu.pending).toContainEqual({
      kind: "wait", reason: "not-ready", actor: "executor",
      detail: `Lease ${grant.id} was not renewed: it is no longer live (it expired at ${until(grant.deadline)}). Stop writing under it; ${listed}`,
    })
  } finally {
    await coordinator.close()
  }
})

// D3 — the producer's empty menu. Pre-fix: claimable [], pending [] —
// the settled step fell through the menu's loop.
test("the producer's menu over its landed share names the wait; the verifying token reads the verify claimable; the claim answers are unchanged", async () => {
  const dir = project()
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1_000 })
  try {
    const share = await claim(coordinator, producer, "T-001", "execute")
    write(dir, "src/widget.ts", "export const widget = 1\n")
    const landed = await coordinator.report(producer, share.id, share.lease, "ended")
    if (landed.kind !== "landed") throw new Error(JSON.stringify(landed))
    const menu = await coordinator.ready(producer)
    expect(menu).toMatchObject({ claimable: [], leases: [], waiting: [] })
    expect(menu.pending).toEqual([{
      kind: "wait", reason: "not-ready", actor: "workflow",
      detail: `T-001 awaits verification by a different token — this token's share ended, its evidence booked at ${landed.commit}; menu.leases lists the pairs this token holds`,
    }])
    expect(JSON.stringify(menu)).not.toContain(producer.token)
    // The verifying token's menu: the verify grant claimable, no such row.
    expect(await coordinator.ready(verifier)).toMatchObject({
      claimable: [{ unit: "T-001", title: "Task 1", kinds: ["verify"] }], leases: [], pending: [],
    })
    // The claim answers are 0273's and the verify grant's, unchanged.
    expect(await coordinator.claim(producer, "T-001", "verify")).toEqual({
      kind: "settled", unit: "T-001", commit: landed.commit,
      detail: `The report for ${share.id} was accepted; its evidence is booked at ${landed.commit}. This token's claim on T-001 has ended — a different token performs the verification.`,
    })
    const grant = await claim(coordinator, verifier, "T-001", "verify")
    expect(grant).toMatchObject({ kind: "verify", unit: "T-001", head: landed.commit, attempt: 1 })
    // The row rides only while nothing is claimable: with the verification
    // outstanding under its own token the lane's lease wait is the held
    // row, and the unit closed, the next unit is claimable again.
    expect((await coordinator.ready(producer)).pending).toContainEqual({
      kind: "wait", reason: "lease-held", actor: "workflow", detail: `Lease held by channel lane-ver until ${until(grant.deadline)}.`,
    })
    write(dir, "docs/T-001/report.md", pass)
    expect(await coordinator.report(verifier, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    expect((await coordinator.ready(producer)).claimable.map(({ unit }) => unit)).toEqual(["T-002"])
  } finally {
    await coordinator.close()
  }
})

// The family default's floor (P10): a lease another channel genuinely
// holds — a claim on a lane it holds — keeps the workflow wait, on the
// claim arm and the menu alike.
test("a lease another channel holds keeps the family default — workflow, the lease-held letter", async () => {
  const { coordinator, grant } = await verifyHeld()
  try {
    const held = {
      kind: "wait", reason: "lease-held", actor: "workflow", deadline: grant.deadline,
      detail: `Lease held by channel lane-ver until ${until(grant.deadline)}.`,
    } as const
    expect(await coordinator.claim(outsider, "T-002", "execute")).toEqual(held)
    expect(await coordinator.claim(outsider)).toEqual(held)
    expect(await coordinator.claim(outsider, "T-001", "verify")).toEqual(held)
    expect(await coordinator.ready(outsider)).toMatchObject({ claimable: [], leases: [] })
    expect((await coordinator.ready(outsider)).pending).toContainEqual({ kind: "wait", reason: "lease-held", actor: "workflow", detail: held.detail })
  } finally {
    await coordinator.close()
  }
})

// The other half of the pair: the same token on another channel is a
// holder mismatch too (sameHolder reads both), named as what it is.
test("the channel alone differing is named as this token on another channel", async () => {
  const { coordinator, grant, tick } = await verifyHeld()
  try {
    const elsewhere = { token: verifier.token, channel: "lane-other" }
    expect(await coordinator.report(elsewhere, grant.id, grant.lease, "ended")).toEqual({
      kind: "wait", reason: "lease-held", actor: "executor", deadline: grant.deadline,
      detail: `Step ${grant.id} is held by this token on channel lane-ver until ${until(grant.deadline)}. ${teaching}`,
    })
    tick(10_000)
    const menu = await coordinator.heartbeat(elsewhere, [{ step: grant.id, lease: grant.lease }])
    expect(menu.leases).toEqual([])
    expect(menu.pending).toContainEqual({
      kind: "wait", reason: "not-ready", actor: "executor",
      detail: `Lease ${grant.id} was not renewed: it is held by this token on channel lane-ver until ${until(grant.deadline)}. Send the heartbeat with that token and channel; ${listed}`,
    })
  } finally {
    await coordinator.close()
  }
})
