// The staged booking's restoration suite (plans/0342, 0287's blocked-booked
// residual measured). The ledger state 0287's enumeration called "booked,
// blocked receipt" and its residual named "a terminally blocked booked share
// with a scope" is, on the code, ONE state: a report books `ended` and the
// settlement's refusal is returned on the wire, never booked — the booking
// stands receiptless (`pendingReport()`), holding its scope and the serial
// reservation. No site books a `blocked` receipt (the coordinator's first
// commit the same; 0 of 626 entries in the estate's ledgers). Measured on the
// committed tree, every flavor of that state has a person-reachable release
// the wire already teaches — the fence's paths, 0339's order, the zero-write
// floor, the takeover, the forced arm, the completion — but one: a booking
// that STAGED (its tree written by `git write-tree` and booked as `intent`
// before the hooked commit) whose checkout no longer carries the booked tree.
// Its refusals — "changes are missing", "no longer matches" — said "Restore
// them before replaying" and named no move any role could make: the holder's
// work discarded, or a crashed landing dropped by the taught order, every
// claim answered the refusal, both reconcile arms nothing or a retry that
// could not succeed, the person's completion booking nothing.
//
// The booking holds the share: the booked tree object outlives the discarded
// work (P20 — nothing is destroyed), and `git restore --source=<tree>` over
// the share's paths reproduces it byte-exactly, the retry landing it. The
// ruling completes the channel 0287's enumeration already named for this
// state — the blocked answer's own remedy teaching: each refusal names the
// booked tree, the share's paths and the command. No arm widens, no receipt
// unreserves, no vocabulary moves; the never-staged refusals are untouched.
import { afterEach, expect, spyOn, test } from "bun:test"
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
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
const verifier = { token: "verifier", channel: "verify" }
const peer = { token: "peer", channel: "other" }
const person = ["-c", "user.name=Person", "-c", "user.email=person@example.invalid"]
const actor = (n: number) => ({ token: `actor-${n}`, channel: `ch-${n}` })
const pass = "# Verification\n\nThe changed source implements the task and leaves the other declared scopes intact.\n\nResult: PASS\n\n<!-- auto: eof -->\n"
const fail = "# Verification\n\n## Gaps\n\n### Gap 1 — Fix the value\n\nResult: FAIL expected value 2\n"

type Coordinator = Awaited<ReturnType<typeof openExecutorCoordinator>>

// The real-git fixture: units with or without `Touches`; under `nested` a
// nested repository (`vendor/`, its own .git, gitignored, named by config
// isolate — 0258's served shape) is the unit's declared deliverable.
function fixture(units: { touches?: string }[], nested = false) {
  const dir = mkdtempSync(join(tmpdir(), "executor-staged-replay-"))
  roots.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n/vendor/\n")
  write(dir, CONFIG_FILE, JSON.stringify(nested ? { isolate: ["vendor"] } : {}))
  if (nested) {
    write(dir, "vendor/src/lib.ts", "export const lib = 0\n")
    git(join(dir, "vendor"), "init")
    git(join(dir, "vendor"), "add", ".")
    git(join(dir, "vendor"), "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-m", "Nested fixture")
  }
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, "docs/R-01/P01-implement/todo.md", "# Phase\n")
  const lines: string[] = []
  for (const [i, unit] of units.entries()) {
    const id = `T-${String(i + 1).padStart(3, "0")}`
    const title = `Implement part ${i + 1}`
    lines.push(`- [ ] ${id} ${title}`)
    write(dir, `docs/${id}/todo.md`, `# ${title}\n\nDepends: none\n${unit.touches ? `Touches: ${unit.touches}\n` : ""}\n## Scope\n\nImplement the declared file.\n`)
  }
  write(dir, index, `# Tasks\n\n${lines.join("\n")}\n`)
  git(dir, "add", ".")
  git(dir, "commit", "-m", "Fixture")
  return dir
}

const docProject = () => fixture([{ touches: "docs/spec/shared.md" }, { touches: "docs/spec/shared.md" }, { touches: "docs/other/notes.md" }])
const serialProject = () => fixture([{}])
const nestedProject = () => fixture([{ touches: "vendor/src/lib.ts" }], true)
const fixProject = () => fixture([{ touches: "src/widget.ts" }])

type Claim = Awaited<ReturnType<Coordinator["claim"]>>
type GrantOf<K extends "execute" | "verify" | "fix"> = Extract<Claim, { lease: string; kind: K }>
async function claim<K extends "execute" | "verify" | "fix">(coordinator: Coordinator, who: typeof worker, unit: string, kind: K): Promise<GrantOf<K>> {
  const result = await coordinator.claim(who, unit, kind)
  if (!("lease" in result) || result.kind !== kind) throw new Error(JSON.stringify(result))
  return result as GrantOf<K>
}

const bytes = (dir: string) => readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")
type Nested = { root: string; base: string; tree: string }
type Staged = { outcome: "ended"; parent: string; retireGaps?: true; intent: { tree: string; nested?: Nested[] }; receipt?: { kind: string; commit?: string } }
type Row = { grant: { id: string; unit: string }; scope?: string[]; booking?: Partial<Staged> }
function ledger(dir: string): Row[] {
  return JSON.parse(bytes(dir))
}
// The named entry's staged booking — the ledger's own booked witness.
function staged(dir: string, id: string): Staged {
  const booking = ledger(dir).find(({ grant }) => grant.id === id)!.booking
  if (!booking?.intent || !booking.parent) throw new Error(`no staged booking for ${id}: ${JSON.stringify(booking)}`)
  return booking as Staged
}

// The pre-commit hook that refuses the coordinator's hooked commit — after
// the staging wrote and booked the share's tree, the staged booking's
// commonest first refusal.
function hook(dir: string, on: boolean) {
  const file = join(dir, ".git", "hooks", "pre-commit")
  if (!on) return rmSync(file, { force: true })
  write(dir, ".git/hooks/pre-commit", "#!/bin/sh\nexit 1\n")
  chmodSync(file, 0o755)
}

// The restoration the refusals teach — the command's own pathspecs, so the
// tests run exactly what the letter names.
function restore(dir: string, tree: string, ...paths: string[]) {
  git(dir, "restore", `--source=${tree}`, "--staged", "--worktree", "--", ...paths.map((path) => `:(literal)${path}`))
}

// The refusal's letter, one shape for every site: the standing sentence, then
// the booked tree, the share's paths and the command (P8 — the remedy
// executable as written).
function teaching(tree: string, paths: string[], at = "") {
  return ` — the booked tree ${tree} holds the share: git${at} restore --source=${tree} --staged --worktree -- ${paths.map((path) => `':(literal)${path}'`).join(" ")}`
}
type Refusal = { kind: "blocked"; reason: "isolation"; actor: "executor"; detail: string }
const missing = (tree: string, paths: string[], at = ""): Refusal => ({ kind: "blocked", reason: "isolation", actor: "executor", detail: `The booked share's changes are missing. Restore them before replaying${teaching(tree, paths, at)}.` })
const mismatch = (tree: string, paths: string[], at = ""): Refusal => ({ kind: "blocked", reason: "isolation", actor: "executor", detail: `The workspace no longer matches the booked share. Restore its contents before replaying${teaching(tree, paths, at)}.` })
const channel = ["ℹ T-001's booked report T-001 exec 1 awaits its settlement — retry the original report pair (its token's brief re-serves the pair) or any claim; the settlement answers the landing or its own refusal"]

// The person discards everything the holder left in the top repository: the
// index back to HEAD, the named files gone — the tree clean.
function discard(dir: string, ...paths: string[]) {
  git(dir, "read-tree", "HEAD")
  for (const path of paths) rmSync(join(dir, path), { force: true, recursive: true })
  expect(git(dir, "status", "--porcelain", "-uall")).toBe("")
}

// The staged execute share over the doc tier: the hook refuses the commit
// once the tree is booked; two siblings stand behind the unit (T-002
// overlapping its scope, T-003 disjoint).
const docShare = ["docs/T-001/handoff.md", "docs/spec/shared.md"]
async function stagedDoc() {
  const dir = docProject()
  const base = git(dir, "rev-parse", "HEAD")
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  const grant = await claim(coordinator, worker, "T-001", "execute")
  write(dir, "docs/spec/shared.md", "# Shared\n\n<!-- auto: eof -->\n")
  write(dir, "docs/T-001/handoff.md", "# Handoff\n\nStatus: done\n")
  hook(dir, true)
  expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "blocked", reason: "commitFailed", actor: "person" })
  hook(dir, false)
  return { dir, base, coordinator, grant, booking: staged(dir, grant.id) }
}

// The staged multi-root share (0258): the nested root committed, the top's
// commit refused by its hook — the booking holding both trees.
async function stagedNested() {
  const dir = nestedProject()
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  const grant = await claim(coordinator, worker, "T-001", "execute")
  write(dir, "vendor/src/lib.ts", "export const lib = 1\n")
  write(dir, "docs/T-001/handoff.md", "# Handoff\n\nStatus: done\n")
  hook(dir, true)
  expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "blocked", reason: "commitFailed", actor: "person" })
  hook(dir, false)
  const booking = staged(dir, grant.id)
  const vendor = join(dir, "vendor")
  expect(git(vendor, "rev-list", "--count", `${booking.intent.nested![0]!.base}..HEAD`)).toBe("1")
  return { dir, coordinator, grant, booking, vendor }
}

// The defect: the discarded staged share. The refusal names the booked tree,
// the share's paths and the command; nothing books, no arm reaches it; the
// taught command reproduces the share and the retry lands it.
test("the discarded staged share: the refusal names the booked tree; the taught command reproduces the share; no arm reaches it", async () => {
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  const { dir, base, coordinator, grant, booking } = await stagedDoc()
  try {
    const { tree } = booking.intent
    expect(booking.parent).toBe(base)
    expect(ledger(dir).find(({ grant: { id } }) => id === grant.id)!.booking!.receipt).toBeUndefined()
    discard(dir, "docs/spec", "docs/T-001/handoff.md")
    // The tree object outlives the discarded work (the staging wrote it
    // before the booking): unreachable, still a tree.
    expect(git(dir, "cat-file", "-t", tree)).toBe("tree")
    const expected = missing(tree, docShare)
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual(expected)
    // Every act answers the refusal; the menu and the operation are 0339's;
    // the ledger's bytes never move (the arm is not widened).
    const before = bytes(dir)
    expect(await coordinator.claim(peer)).toEqual(expected)
    expect(await coordinator.claim(actor(1), "T-002", "execute")).toEqual(expected)
    expect(await coordinator.claim(actor(2), "T-003", "execute")).toEqual(expected)
    expect(await coordinator.ready(peer)).toMatchObject({
      claimable: [], leases: [], pending: [{ kind: "wait", reason: "in-flight", actor: "workflow", detail: "A previous share requires settlement." }],
    })
    expect(await coordinator.next(peer)).toEqual({ kind: "wait", reason: "in-flight", actor: "workflow", detail: "A previous share requires settlement." })
    expect(await coordinator.reconcile()).toEqual({ lines: [expect.stringContaining("nothing to reconcile")] })
    expect(await coordinator.reconcile("T-001")).toEqual({ lines: channel })
    expect(await coordinator.busy()).toBe(false)
    expect(bytes(dir)).toBe(before)
    // The person runs the taught command; the retry lands the booked tree.
    restore(dir, tree, ...docShare)
    const share = await coordinator.report(worker, grant.id, grant.lease, "ended")
    if (share.kind !== "landed") throw new Error(JSON.stringify(share))
    expect(git(dir, "rev-parse", "HEAD^")).toBe(base)
    expect(git(dir, "rev-parse", "HEAD^{tree}")).toBe(tree)
    expect(ledger(dir).find(({ grant: { id } }) => id === grant.id)!.booking).toMatchObject({ outcome: "ended", parent: base, receipt: { kind: "landed", commit: share.commit } })
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual(share)
    // The lane resumes: the verification follows, the overlapping sibling
    // grants behind the close.
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    expect(verify.head).toBe(share.commit)
    expect(await coordinator.claim(actor(3), "T-002", "execute")).toMatchObject({ kind: "wait" })
    write(dir, "docs/T-001/report.md", pass)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    expect(await coordinator.claim(actor(4), "T-002", "execute")).toMatchObject({ kind: "execute", unit: "T-002" })
    // A refusal records nothing.
    expect(printed.join("\n")).not.toContain("booked tree")
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

// The holder gone: a successor's claim resumes the settlement once the tree
// is restored — the same act grants the verification.
test("the discarded staged share, the holder gone: a successor's claim lands the restored share and grants the verification", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const { dir, coordinator, grant, booking } = await stagedDoc()
  try {
    discard(dir, "docs/spec", "docs/T-001/handoff.md")
    expect(await coordinator.claim(peer)).toEqual(missing(booking.intent.tree, docShare))
    restore(dir, booking.intent.tree, ...docShare)
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    expect(verify.id).toBe("T-001 verify 1")
    expect(ledger(dir).find(({ grant: { id } }) => id === grant.id)!.booking!.receipt).toMatchObject({ kind: "landed" })
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

// 0339's recorded residual, measured: a share commit that landed but never
// booked its receipt (a death after the hooked commit), the person's commit
// above it, and the taught order read literally — the branch returned to the
// booked base drops the share commit. The retry's refusal now completes the
// order: the booked tree names the share, the command reproduces it, the
// share lands on the base and the person's commit re-lands after.
test("the crashed landing above the person's commit, the order read literally: the retry's refusal names the booked tree and completes the order", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = serialProject()
  const base = git(dir, "rev-parse", "HEAD")
  // The real clock: the dying child reads it too, and the lease must stand
  // live there.
  let coordinator = await openExecutorCoordinator(dir)
  const grant = await claim(coordinator, worker, "T-001", "execute")
  await coordinator.close()
  write(dir, "src/feature.rs", "pub fn feature() {}\n")
  write(dir, "docs/T-001/handoff.md", "# Handoff\n\nStatus: done\n")
  // The death between the hooked commit and the booked receipt.
  const source = new URL("../src/executor-coordinator.ts", import.meta.url).href
  const child = Bun.spawn([process.execPath, "-e", `
    import { openExecutorCoordinator } from ${JSON.stringify(source)};
    const [dir, step, lease] = process.argv.slice(1);
    const coordinator = await openExecutorCoordinator(dir, { checkpoint: (point) => {
      if (point === "committed") process.kill(process.pid, "SIGKILL");
    } });
    await coordinator.report(${JSON.stringify(worker)}, step, lease, "ended");
    await coordinator.close();
  `, dir, grant.id, grant.lease], { stderr: "pipe", stdout: "ignore" })
  await child.exited
  expect({ signal: child.signalCode, stderr: await new Response(child.stderr).text() }).toEqual({ signal: "SIGKILL", stderr: "" })
  const booking = staged(dir, grant.id)
  expect(git(dir, "log", "--format=%s", `${base}..HEAD`)).toBe("T-001 exec 1")
  expect(git(dir, "rev-parse", "HEAD^{tree}")).toBe(booking.intent.tree)
  // The person's commit above the share.
  write(dir, "foreign.txt", "person edit\n")
  git(dir, "add", "foreign.txt")
  git(dir, ...person, "commit", "-m", "person: housekeeping above the crashed share")
  const moved = git(dir, "rev-parse", "HEAD")
  coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    // The HEAD guard's refusal keeps 0339's letter and order.
    const guard = await coordinator.report(worker, grant.id, grant.lease, "ended")
    expect(guard).toMatchObject({ kind: "blocked", reason: "isolation", actor: "person" })
    expect((guard as { detail: string }).detail).toContain(`return this branch to ${base.slice(0, 7)}`)
    // The order, read literally: the commit kept aside, the branch back at
    // the booked base — the share commit with it.
    git(dir, "branch", "keep", moved)
    git(dir, "reset", "-q", "--hard", base)
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual(missing(booking.intent.tree, ["docs/T-001/handoff.md", "src/feature.rs"]))
    expect(await coordinator.reconcile("T-001")).toEqual({ lines: channel })
    restore(dir, booking.intent.tree, "docs/T-001/handoff.md", "src/feature.rs")
    const share = await coordinator.report(worker, grant.id, grant.lease, "ended")
    if (share.kind !== "landed") throw new Error(JSON.stringify(share))
    expect(git(dir, "rev-parse", "HEAD^")).toBe(base)
    expect(git(dir, "rev-parse", "HEAD^{tree}")).toBe(booking.intent.tree)
    expect(git(dir, "rev-parse", "keep")).toBe(moved)
    // The between-shares order completes: the person's commit re-lands.
    git(dir, ...person, "cherry-pick", "keep")
    expect(git(dir, "log", "--format=%s", "-3")).toBe("person: housekeeping above the crashed share\nT-001 exec 1\nFixture")
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

// The mismatch: the checkout carries changes, but not the booked tree's. The
// refusal names the booked tree; the command lands the booked share, the
// later edit set aside by its own author.
test("the staged tree edited: the mismatch refusal names the booked tree and the command lands the booked share", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const { dir, base, coordinator, grant, booking } = await stagedDoc()
  try {
    write(dir, "docs/spec/shared.md", "# Shared, edited after the staging\n\n<!-- auto: eof -->\n")
    git(dir, "add", "--", "docs/spec/shared.md")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual(mismatch(booking.intent.tree, docShare))
    restore(dir, booking.intent.tree, ...docShare)
    const share = await coordinator.report(worker, grant.id, grant.lease, "ended")
    if (share.kind !== "landed") throw new Error(JSON.stringify(share))
    expect(git(dir, "rev-parse", "HEAD^")).toBe(base)
    expect(readFileSync(join(dir, "docs/spec/shared.md"), "utf8")).toBe("# Shared\n\n<!-- auto: eof -->\n")
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

// The multi-root share: the nested root committed, the top's rows discarded.
// The refusal names the top's booked tree and the top's paths; the command
// lands the share without a second nested commit — the replay proves the
// booked nested witness.
test("the top repository's rows gone beside a committed nested root: the refusal names the top's booked tree; the share lands without a second nested commit", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const { dir, coordinator, grant, booking, vendor } = await stagedNested()
  try {
    const nested = booking.intent.nested![0]!
    discard(dir, "docs/T-001/handoff.md")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual(missing(booking.intent.tree, ["docs/T-001/handoff.md"]))
    restore(dir, booking.intent.tree, "docs/T-001/handoff.md")
    const share = await coordinator.report(worker, grant.id, grant.lease, "ended")
    if (share.kind !== "landed") throw new Error(JSON.stringify(share))
    expect(git(vendor, "rev-list", "--count", `${nested.base}..HEAD`)).toBe("1")
    expect(git(dir, "log", "--format=%s", "-2")).toBe("T-001 exec 1\nFixture")
    expect(git(dir, "status", "--porcelain")).toBe("")
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

// The booked nested root's commit dropped (the root reset to its base): the
// refusal names the nested record's tree inside the root; the command
// reproduces the nested change, the settlement commits it once and lands.
test("the nested root reset to its base: the refusal names the nested booked tree with its root; the command lands the share", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const { dir, coordinator, grant, booking, vendor } = await stagedNested()
  try {
    const nested = booking.intent.nested![0]!
    git(vendor, "reset", "-q", "--hard", nested.base)
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual(missing(nested.tree, ["src/lib.ts"], " -C vendor"))
    restore(vendor, nested.tree, "src/lib.ts")
    const share = await coordinator.report(worker, grant.id, grant.lease, "ended")
    if (share.kind !== "landed") throw new Error(JSON.stringify(share))
    expect(git(vendor, "log", "--format=%s", "-2")).toBe("T-001 exec 1\nNested fixture")
    expect(readFileSync(join(dir, "vendor/src/lib.ts"), "utf8")).toBe("export const lib = 1\n")
    expect(git(dir, "log", "--format=%s", "-2")).toBe("T-001 exec 1\nFixture")
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

// The nested root's staged tree edited: the mismatch refusal names the
// nested record's tree; the command lands the booked change.
test("the nested root's staged tree edited: the mismatch refusal names the nested booked tree; the command lands the booked change", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const { dir, coordinator, grant, booking, vendor } = await stagedNested()
  try {
    const nested = booking.intent.nested![0]!
    git(vendor, "reset", "-q", "--hard", nested.base)
    write(dir, "vendor/src/lib.ts", "export const lib = 2\n")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual(mismatch(nested.tree, ["src/lib.ts"], " -C vendor"))
    restore(vendor, nested.tree, "src/lib.ts")
    const share = await coordinator.report(worker, grant.id, grant.lease, "ended")
    if (share.kind !== "landed") throw new Error(JSON.stringify(share))
    expect(readFileSync(join(dir, "vendor/src/lib.ts"), "utf8")).toBe("export const lib = 1\n")
    expect(git(vendor, "log", "--format=%s", "-2")).toBe("T-001 exec 1\nNested fixture")
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

// The fix share: the hooked commit refused after the staging booked the tree
// with the gap list retired; the person restores the gap list and the fix's
// work is gone. The refusal names the booked tree; the command reproduces
// the fix and retires the gap list again; the fix lands.
test("the fix share: the refusal names the booked tree; the command reproduces the fix and retires the gap list", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = fixProject()
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const execute = await claim(coordinator, worker, "T-001", "execute")
    write(dir, "src/widget.ts", "export const widget = 1\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nStatus: done\n")
    expect(await coordinator.report(worker, execute.id, execute.lease, "ended")).toMatchObject({ kind: "landed" })
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    write(dir, "docs/T-001/gaps.md", fail)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "fail", gapCount: 1 })
    const fix = await claim(coordinator, worker, "T-001", "fix")
    write(dir, "src/widget.ts", "export const widget = 2\n")
    hook(dir, true)
    expect(await coordinator.report(worker, fix.id, fix.lease, "ended")).toMatchObject({ kind: "blocked", reason: "commitFailed", actor: "person" })
    hook(dir, false)
    const booking = staged(dir, fix.id)
    expect(booking.retireGaps).toBe(true)
    // The person puts the gap list back and drops the fix's work.
    git(dir, "read-tree", "HEAD")
    git(dir, "checkout", "--", "src/widget.ts")
    write(dir, "docs/T-001/gaps.md", fail)
    git(dir, "add", "--", "docs/T-001/gaps.md")
    expect(await coordinator.report(worker, fix.id, fix.lease, "ended")).toEqual({
      kind: "blocked", reason: "isolation", actor: "executor",
      detail: `The booked fix's changes are missing. Restore them before replaying${teaching(booking.intent.tree, ["docs/T-001/gaps.md", "src/widget.ts"])}.`,
    })
    restore(dir, booking.intent.tree, "docs/T-001/gaps.md", "src/widget.ts")
    expect(existsSync(join(dir, "docs/T-001/gaps.md"))).toBe(false)
    expect(await coordinator.report(worker, fix.id, fix.lease, "ended")).toMatchObject({ kind: "landed" })
    expect(git(dir, "log", "--format=%s", "-2")).toBe("T-001 fix 1.1\nT-001 verify 1")
    expect(readFileSync(join(dir, "src/widget.ts"), "utf8")).toBe("export const widget = 2\n")
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

// The letter's bounds (P12): a path carrying a space rides the command's
// literal pathspec whole — the command runs as written through a shell; a
// booked tree the repository no longer holds (its object pruned) is named as
// lost, never taught.
test("the bounds: a path with a space rides the command whole, the command running as written; a booked tree the repository no longer holds is named, not taught", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = fixture([{ touches: "docs/spec" }])
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, "T-001", "execute")
    write(dir, "docs/spec/my notes.md", "# Notes\n\n<!-- auto: eof -->\n")
    hook(dir, true)
    await coordinator.report(worker, grant.id, grant.lease, "ended")
    hook(dir, false)
    const booking = staged(dir, grant.id)
    discard(dir, "docs/spec")
    const answer = await coordinator.report(worker, grant.id, grant.lease, "ended")
    const detail = (answer as { detail: string }).detail
    expect(answer).toEqual(missing(booking.intent.tree, ["docs/spec/my notes.md"]))
    // The command exactly as the letter renders it, through a shell.
    const command = detail.slice(detail.indexOf("git "), detail.lastIndexOf("'") + 1)
    const shell = Bun.spawnSync(["sh", "-c", command], { cwd: dir, stdout: "pipe", stderr: "pipe" })
    expect({ code: shell.exitCode, err: shell.stderr.toString() }).toEqual({ code: 0, err: "" })
    expect(readFileSync(join(dir, "docs/spec/my notes.md"), "utf8")).toBe("# Notes\n\n<!-- auto: eof -->\n")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
  const lost = await stagedDoc()
  try {
    discard(lost.dir, "docs/spec", "docs/T-001/handoff.md")
    // The unreachable tree object pruned (a gc past its grace).
    git(lost.dir, "reflog", "expire", "--expire=now", "--all")
    git(lost.dir, "gc", "--prune=now", "--quiet")
    expect(Bun.spawnSync(["git", "-C", lost.dir, "cat-file", "-t", lost.booking.intent.tree]).exitCode).not.toBe(0)
    expect(await lost.coordinator.report(worker, lost.grant.id, lost.grant.lease, "ended")).toEqual({
      kind: "blocked", reason: "isolation", actor: "executor",
      detail: `The booked share's changes are missing. Restore them before replaying — the booked tree ${lost.booking.intent.tree.slice(0, 7)} no longer reads in this repository, so the share cannot be reproduced from it.`,
    })
    expect(bytes(lost.dir)).toContain(lost.booking.intent.tree)
  } finally {
    seen.mockRestore()
    await lost.coordinator.close()
  }
})

// The floors (P10, P20): the arm is not widened — over the staged refusal the
// operation answers 0339's letter and books nothing; a live lease of the
// named unit still refuses.
test("the floor: the arm is not widened — the operation answers 0339's letter over the staged refusal, books nothing, and still refuses a live lease", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const { dir, coordinator, grant, booking } = await stagedDoc()
  try {
    discard(dir, "docs/spec", "docs/T-001/handoff.md")
    const before = bytes(dir)
    expect(await coordinator.reconcile("T-001")).toEqual({ lines: channel })
    expect(await coordinator.reconcile()).toEqual({ lines: [expect.stringContaining("nothing to reconcile")] })
    expect(bytes(dir)).toBe(before)
    expect(ledger(dir).filter(({ grant: { id } }) => id === grant.id)).toHaveLength(1)
    expect(booking.receipt).toBeUndefined()
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
  const healthy = docProject()
  const live = await openExecutorCoordinator(healthy, { now: () => 1 })
  try {
    await claim(live, worker, "T-001", "execute")
    await expect(live.reconcile("T-001")).rejects.toThrow("T-001 holds a live lease; the reconciliation lands at safe boundaries")
    expect(ledger(healthy)).toHaveLength(1)
  } finally {
    seen.mockRestore()
    await live.close()
  }
})

// The floor (P10): the healthy lane never renders the teaching — a share
// lands, verifies and closes with the standing answers, and the never-staged
// refusals keep their letters (the fence's refusal carries no tree).
test("the floor: the healthy lane renders no teaching — a share lands, verifies and closes with the standing answers; the never-staged refusal keeps its letter", async () => {
  const seen = spyOn(console, "log").mockImplementation(() => undefined)
  const dir = docProject()
  const base = git(dir, "rev-parse", "HEAD")
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, "T-001", "execute")
    // The never-staged refusal carries the fence detail and the unit drift.
    write(dir, "docs/T-001/todo.md", "# Implement part 1\n\nDepends: none\nTouches: docs/spec/shared.md\n\n## Scope\n\nEdited by the holder.\n")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual({
      kind: "blocked",
      policyDrift: { layers: ["unit"] }, reason: "isolation", actor: "person",
      detail: "Resolve out-of-scope edits before replaying: docs/T-001/todo.md. The cause is outside this lease's permitted writes — a person must inspect the state; retrying cannot fix it.",
    })
    expect(ledger(dir)[0]!.booking).toEqual({ outcome: "ended" })
    git(dir, "checkout", "--", "docs/T-001/todo.md")
    write(dir, "docs/spec/shared.md", "# Shared\n\n<!-- auto: eof -->\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nStatus: done\n")
    const share = await coordinator.report(worker, grant.id, grant.lease, "ended")
    expect(share).toMatchObject({ kind: "landed" })
    expect(git(dir, "rev-parse", "HEAD^")).toBe(base)
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    write(dir, "docs/T-001/report.md", pass)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass", closeCommit: git(dir, "rev-parse", "HEAD") })
    expect(git(dir, "status", "--porcelain")).toBe("")
    expect(readFileSync(join(dir, index), "utf8")).toContain("- [x] T-001")
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})
