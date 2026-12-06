// The HEAD-move deadlock suite (plans/0339, the estate's field record 0337
// finding 2 — remedy family 2). The measured chain (igb T-068, sitting 23):
// a share's report booked `ended` without a receipt — the landing fence
// refused its first replay — and the person's lawful scope amendment then
// committed inside the booked window, moving the share's checkout off the
// grant-time base. From that instant every lawful exit stood unreachable,
// each answer measured on the pre-fix tree: the original pair's retry, a
// successor's targeted or untargeted claim — every act that runs the
// settlement — answered `blocked/isolation actor:person "HEAD moved outside
// the booked share. Inspect the commit and executor progress before
// resuming. … retrying cannot fix it."`; `ready`'s held row read `wait/
// in-flight "A previous share requires settlement."`; both reconcile arms
// answered nothing-to-reconcile; no sweep reached the entry (the ledger's
// bytes unchanged across every act). Only an estate-side history move
// released it: the lane branch reset to the booked base, the record seats
// stashed out, the original pair retried, the person's commits re-landed
// after the settlement.
//
// The ruling (0339): a NEVER-STAGED execute booking holds no commit identity
// to rewrite, so the settlement re-derives its base over the person's
// amendments — the isolation walk's own class (0274), one home — provided
// every path they changed sits outside the grant's write surface (the
// fence's own `permitted`, so the share's commit and the amendments touch
// disjoint paths). The next act that runs the settlement lands the share
// over the person's commits; nothing is reset, nothing persisted at the
// recognition. Everything else keeps the refusal, whose letter now names the
// order the field's recovery measured. Measured beside it on the pre-fix
// tree: the doc tier already landed over an in-window amendment (its base is
// HEAD, its check the walk) — the asymmetry the exact-base tiers carried.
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
const peer = { token: "peer", channel: "other" }
const verifier = { token: "verifier", channel: "verify" }
const person = ["-c", "user.name=Person", "-c", "user.email=person@example.invalid"]
const pass = "# Verification\n\nThe changed source implements the task and leaves the other declared scopes intact.\n\nResult: PASS\n\n<!-- auto: eof -->\n"

type Coordinator = Awaited<ReturnType<typeof openExecutorCoordinator>>

function fixture(units: { touches?: string }[], treeLanes = false) {
  const dir = mkdtempSync(join(tmpdir(), "executor-head-move-"))
  roots.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n")
  write(dir, CONFIG_FILE, JSON.stringify(treeLanes ? { treeLanes: "on" } : {}))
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

// The exact-base tiers: a worktree lane (a code declaration under tree
// lanes — T-068's chain replayed in a lane) and the serial floor's
// undeclared unit (whose write surface is the freeform world). The record
// does not name the field share's tier; both reproduce its chain. The declared serial unit (a
// code Touches key, no lane tier): its grant's write surface is the
// declaration, so an out-of-declaration commit is provably disjoint.
const laneProject = () => fixture([{ touches: "src/one.ts" }, { touches: "src/two.ts" }], true)
const serialProject = () => fixture([{}, {}])
const declaredProject = () => fixture([{ touches: "src/widget.ts" }])

type Claim = Awaited<ReturnType<Coordinator["claim"]>>
type GrantOf<K extends "execute" | "verify" | "fix"> = Extract<Claim, { lease: string; kind: K }>
async function claim<K extends "execute" | "verify" | "fix">(coordinator: Coordinator, actor: typeof worker, unit: string, kind: K): Promise<GrantOf<K>> {
  const result = await coordinator.claim(actor, unit, kind)
  if (!("lease" in result) || result.kind !== kind) throw new Error(JSON.stringify(result))
  return result as GrantOf<K>
}

function ledger(dir: string) {
  return JSON.parse(readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")) as {
    grant: { id: string; unit: string }
    base: string
    booking?: { outcome?: string; parent?: string; intent?: { tree: string }; receipt?: { kind: string; commit?: string } }
  }[]
}

const bytes = (dir: string) => readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")

// The person's amendment of the unit's plan — the field's act (the `Touches`
// key amended to declare a record seat), committed as the person's direct
// act: a plain commit no coordinator stage trailer marks (0274's class).
function amendPlan(dir: string, unit: string, touches: string) {
  write(dir, `docs/${unit}/todo.md`, `# Implement part 1\n\nDepends: none\nTouches: ${touches}\n\n## Scope\n\nImplement the declared file.\n`)
  git(dir, "add", "--", `docs/${unit}/todo.md`)
  git(dir, ...person, "commit", "-m", `person: amend ${unit}'s Touches key to declare the record seat`)
  return git(dir, "rev-parse", "HEAD")
}

// The refusal's letter, every refusal of the guard sharing one order (P8):
// the cause clause names why the settlement will not land over the moved
// HEAD, the tail the order that does release it — the field's recovery.
// plans/0350 D3: a booking that never staged carries the person's second
// exit after the order — the completion books the report without landing at
// the next wire act; a staged booking (the one call that passes the empty
// exit) keeps the order as its only release.
const completion = " Or the person completes the unit (T-001's done.md, committed) — a booked report over a completed unit books without landing at the next wire act."
function refusal(base: string, cause: string, exit: string = completion): { kind: "blocked"; reason: "isolation"; actor: "person"; detail: string } {
  const short = base.slice(0, 7)
  return {
    kind: "blocked", reason: "isolation", actor: "person",
    detail: `HEAD moved outside the booked share since its booked base ${short}. ${cause} The share commits only onto that base: set the commit(s) since aside without losing them (a branch or stash of your own), return this branch to ${short} with the share's own uncommitted edits left in place, then retry this report, and bring the set-aside commits back after the share settles — person commits belong between shares, never inside a report window.${exit} The cause is outside this lease's permitted writes — a person must inspect the state; retrying cannot fix it.`,
  }
}
const causes = {
  surface: (paths: string) => `The person amendment(s) since that base touch this share's own write surface: ${paths}.`,
  walk: "The commits since that base are not all person amendments (a merge, a commit carrying a driver stage trailer the ledger did not book, or a history that does not reach the base).",
  staged: "The share's staged tree is booked against that base.",
  kind: "Only an execute share lands over person amendments.",
}

// The field's chain replayed, the lane tier: the fence's first refusal
// over an undeclared record seat, the person's Touches amendment committed
// inside the window, and the retry that now lands — over the amendment, the
// seat set aside by its holder, the person's commit kept in the lane's
// history and the seat re-landed beside the share.
test("the lane tier: the person's amendment inside the booked window — the original pair's retry lands the share over it, the person's commit kept", async () => {
  const dir = laneProject()
  const base = git(dir, "rev-parse", "HEAD")
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, "T-001", "execute")
    const lane = grant.workspace
    write(lane, "src/one.ts", "export const one = 1\n")
    // The record seat the declaration did not name — the field's six seats,
    // one standing in, outside the unit's own docs directory.
    const seat = "docs/evidence/T-001-testplan.md"
    write(lane, seat, "# Test plan\n\n<!-- auto: eof -->\n")
    // Refusal 1 — the fence, the holder's own remedy (lawful, unchanged).
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual({
      kind: "blocked", reason: "isolation", actor: "executor", detail: "Resolve out-of-scope edits before replaying: docs/evidence/T-001-testplan.md.",
    })
    expect(ledger(dir)[0]!.booking).toEqual({ outcome: "ended" })
    // The person's ruling lands inside the booked window.
    const amendment = amendPlan(lane, "T-001", "src/one.ts, docs/evidence/T-001-testplan.md")
    expect(amendment).not.toBe(base)
    // The retry over the moved HEAD: the guard passes the amendment (the
    // pre-fix answer: `actor:person "HEAD moved outside the booked share.
    // … retrying cannot fix it."`, the deadlock) and the fence answers for
    // the seat again — the holder's own remedy, now reachable. The grant's
    // declaration is the claim-time one; the amendment governs the next grant.
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual({
      kind: "blocked", reason: "isolation", actor: "executor", detail: "Resolve out-of-scope edits before replaying: docs/evidence/T-001-testplan.md.",
    })
    expect(printed.join("\n")).toContain(`the isolation walk passed 1 person amendment(s) since ${base.slice(0, 7)} (${amendment.slice(0, 7)})`)
    expect(printed.join("\n")).not.toContain("declined to land over")
    // Stash-first: the holder sets the seat aside, keeping it.
    const kept = readFileSync(join(lane, seat), "utf8")
    rmSync(join(lane, seat))
    const share = await coordinator.report(worker, grant.id, grant.lease, "ended")
    if (share.kind !== "landed") throw new Error(JSON.stringify(share))
    // The share commits onto the person's commit — nothing reset, the
    // booked parent the truth of the landing (P6); the entry's own base
    // stays the claim-time one (the charter's range).
    expect(git(lane, "rev-parse", "HEAD^")).toBe(amendment)
    expect(ledger(dir)[0]!.booking).toMatchObject({ outcome: "ended", parent: amendment, receipt: { kind: "landed", commit: share.commit } })
    expect(ledger(dir)[0]!.base).toBe(base)
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual(share)
    // The verification (a different token, the same lane) judges the range
    // from the claim-time base — the person's amendment inside it (P3).
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    expect(verify.workspace).toBe(lane)
    expect(verify.baseline).toBe(base)
    expect(verify.head).toBe(share.commit)
    write(lane, "docs/T-001/report.md", pass)
    const receipt = await coordinator.report(verifier, verify.id, verify.lease, "ended")
    expect(receipt).toMatchObject({ kind: "landed", verdict: "pass", closeCommit: git(dir, "rev-parse", "HEAD") })
    // The lane lands as one merge: the person's commit rides the lane's
    // history (the merge's second parent), the amended plan on main — the
    // close-out's rename carrying it, the unit closed over the whole range.
    const landing = git(dir, "rev-parse", "HEAD^")
    expect(git(dir, "log", "--format=%s", `${landing}^2`, "-3")).toBe("T-001 verify 1\nT-001 exec 1\nperson: amend T-001's Touches key to declare the record seat")
    expect(existsSync(join(dir, "docs/T-001/todo.md"))).toBe(false)
    expect(readFileSync(join(dir, "docs/T-001/done.md"), "utf8")).toContain("Touches: src/one.ts, docs/evidence/T-001-testplan.md")
    expect(readFileSync(join(dir, "src/one.ts"), "utf8")).toBe("export const one = 1\n")
    expect(readFileSync(join(dir, index), "utf8")).toContain("- [x] T-001")
    expect(existsSync(lane)).toBe(false)
    expect(git(dir, "status", "--porcelain")).toBe("")
    // The between-shares order: the person re-lands the seat after the
    // settlement — a person amendment between shares.
    write(dir, seat, kept)
    git(dir, "add", "--", seat)
    git(dir, ...person, "commit", "-m", "person: restore the record seat after the settlement")
    expect(git(dir, "log", "--first-parent", "--format=%s", "-4").split("\n")).toEqual([
      "person: restore the record seat after the settlement",
      expect.stringContaining("T-001 done"),
      expect.stringContaining("T-001 landing"),
      "Fixture",
    ])
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

// The dead-lease flavor — the state the field sat in: the holder gone, the
// lease dead, every act answering the deadlock. Measured pre-fix: the menu's
// held row, both reconcile arms' nothing, every claim's refusal. After: the
// op names the channel for the unit, and a successor's claim resumes the
// settlement — landing the share and granting the verification in one act.
test("the lane tier, the lease dead: a successor's claim resumes the settlement over the amendment; the op names the pending report's channel", async () => {
  const dir = laneProject()
  let clock = 1
  let coordinator = await openExecutorCoordinator(dir, { now: () => clock })
  const grant = await claim(coordinator, worker, "T-001", "execute")
  const lane = grant.workspace
  write(lane, "src/one.ts", "export const one = 1\n")
  write(lane, "docs/evidence/T-001-testplan.md", "# Test plan\n\n<!-- auto: eof -->\n")
  await coordinator.report(worker, grant.id, grant.lease, "ended")
  const amendment = amendPlan(lane, "T-001", "src/one.ts, docs/evidence/T-001-testplan.md")
  await coordinator.close()
  clock = grant.deadline + 1
  coordinator = await openExecutorCoordinator(dir, { now: () => clock })
  try {
    const before = bytes(dir)
    // The held row stands (the menu runs no settlement) and no sweep
    // reaches the entry — unchanged, the floor of this state.
    expect(await coordinator.ready(peer)).toMatchObject({
      claimable: [], leases: [], pending: [{ kind: "wait", reason: "in-flight", actor: "workflow", detail: "A previous share requires settlement." }],
    })
    expect(await coordinator.next(peer)).toEqual({ kind: "wait", reason: "in-flight", actor: "workflow", detail: "A previous share requires settlement." })
    // The reconcile arms: the untargeted letter unchanged; the named unit
    // answers its channel (the pre-fix answer: "nothing to reconcile" on
    // both arms — the measured blindness).
    expect(await coordinator.reconcile()).toEqual({ lines: [expect.stringContaining("nothing to reconcile")] })
    expect(await coordinator.reconcile("T-001")).toEqual({
      // plans/0350 D3: the never-staged report's channel carries the
      // person's other exit beside it.
      lines: ["ℹ T-001's booked report T-001 exec 1 awaits its settlement — retry the original report pair (its token's brief re-serves the pair) or any claim; the settlement answers the landing or its own refusal; the person's other exit is the unit's completion — a booked report over a completed unit books without landing at the next wire act (plans/0350)"],
    })
    expect(bytes(dir)).toBe(before)
    // The original holder's brief still re-serves the pair (0301).
    expect(await coordinator.brief(worker, "T-001", "execute")).toMatchObject({ id: grant.id, lease: grant.lease })
    // Stash-first, then a successor's claim: the head resumes the
    // settlement over the amendment and the same act grants the verify
    // share (the pre-fix answer to this claim: the HEAD guard's refusal).
    rmSync(join(lane, "docs/evidence/T-001-testplan.md"))
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    expect(verify.workspace).toBe(lane)
    expect(ledger(dir)[0]!.booking).toMatchObject({ parent: amendment, receipt: { kind: "landed" } })
    // The original pair's read-back answers the landed receipt.
    const landed = ledger(dir)[0]!.booking!.receipt!.commit
    if (landed === undefined) throw new Error("the landed receipt names no commit")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual({ kind: "landed", commit: landed })
    write(lane, "docs/T-001/report.md", pass)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    expect(readFileSync(join(dir, index), "utf8")).toContain("- [x] T-001")
    // Idempotent: the op's second call over the settled unit finds nothing.
    expect(await coordinator.reconcile("T-001")).toEqual({ lines: [expect.stringContaining("nothing to reconcile")] })
  } finally {
    await coordinator.close()
  }
})

// The serial floor, the undeclared unit: the person commits the unit's plan
// between the grant and the report. The pre-fix first report answered the
// guard's refusal; the share now lands over the plan amendment and the
// verification judges the whole range.
test("the serial tier: the person's plan amendment between the grant and the report — the share lands over it and the verification judges the range", async () => {
  const dir = serialProject()
  const base = git(dir, "rev-parse", "HEAD")
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, "T-001", "execute")
    write(dir, "src/feature.rs", "pub fn feature() {}\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nStatus: done\n")
    write(dir, "docs/T-001/todo.md", "# Implement part 1\n\nDepends: none\n\n## Scope\n\nImplement the declared file, the scope amended.\n")
    git(dir, "add", "--", "docs/T-001/todo.md")
    git(dir, ...person, "commit", "-m", "person: amend the unit's scope text")
    const amendment = git(dir, "rev-parse", "HEAD")
    const share = await coordinator.report(worker, grant.id, grant.lease, "ended")
    if (share.kind !== "landed") throw new Error(JSON.stringify(share))
    expect(git(dir, "rev-parse", "HEAD^")).toBe(amendment)
    expect(git(dir, "log", "--format=%s", `${base}..HEAD`)).toBe("T-001 exec 1\nperson: amend the unit's scope text")
    expect(ledger(dir)[0]!.booking).toMatchObject({ parent: amendment, intent: expect.any(Object), receipt: { kind: "landed", commit: share.commit } })
    expect(ledger(dir)[0]!.base).toBe(base)
    // The verify share's charter range starts at the claim-time base: the
    // person's amendment is inside the judged range.
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    expect(verify.baseline).toBe(base)
    expect(verify.head).toBe(share.commit)
    write(dir, "docs/T-001/report.md", pass)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    expect(readFileSync(join(dir, index), "utf8")).toContain("- [x] T-001")
    expect(git(dir, "status", "--porcelain")).toBe("")
  } finally {
    await coordinator.close()
  }
})

// The declared serial unit: a person commit outside the declaration is
// provably disjoint from the share — the same admission (0272's pin carried
// this shape as its "foreign commit"; by the walk's grammar it is the
// person's class, and the never-staged booking re-bases past it).
test("the declared serial unit: a person commit outside the declaration — the share lands over it", async () => {
  const dir = declaredProject()
  const base = git(dir, "rev-parse", "HEAD")
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, "T-001", "execute")
    write(dir, "src/widget.ts", "export const widget = 1\n")
    write(dir, "foreign.txt", "person edit\n")
    git(dir, "add", "foreign.txt")
    git(dir, "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-m", "Foreign")
    const share = await coordinator.report(worker, grant.id, grant.lease, "ended")
    if (share.kind !== "landed") throw new Error(JSON.stringify(share))
    expect(git(dir, "log", "--format=%s", `${base}..HEAD`)).toBe("T-001 exec 1\nForeign")
    expect(ledger(dir)[0]!.booking).toMatchObject({ parent: git(dir, "rev-parse", "HEAD^") })
    expect(readFileSync(join(dir, "src/widget.ts"), "utf8")).toBe("export const widget = 1\n")
    expect(readFileSync(join(dir, "foreign.txt"), "utf8")).toBe("person edit\n")
  } finally {
    await coordinator.close()
  }
})

// The boundary (P12): what stays refused, each with the order named and the
// replay byte-identical, nothing booked by a refusal. On the undeclared
// floor the share's write surface is the freeform world — a person commit
// inside it is not provably disjoint; a merge and a driver-grammar commit
// are the walk's own refusals (0274's bounds, unchanged).
test("the boundary: a commit inside the share's write surface, a merge, and a driver-grammar commit stay refused, the order named, and the order releases each", async () => {
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  const cases = [
    {
      name: "the share's own write surface",
      paths: ["foreign.txt"],
      commit: (dir: string) => {
        write(dir, "foreign.txt", "person edit\n")
        git(dir, "add", "foreign.txt")
        git(dir, ...person, "commit", "-m", "Person housekeeping")
      },
      cause: causes.surface("foreign.txt"),
      declined: true,
    },
    {
      name: "a merge",
      paths: ["side.txt"],
      commit: (dir: string) => {
        const branch = git(dir, "symbolic-ref", "--short", "HEAD")
        git(dir, "checkout", "-q", "-b", "side")
        write(dir, "side.txt", "side\n")
        git(dir, "add", "side.txt")
        git(dir, ...person, "commit", "-m", "Side work")
        git(dir, "checkout", "-q", branch)
        git(dir, ...person, "merge", "--no-ff", "-m", "Person merge", "side")
      },
      cause: causes.walk,
      declined: false,
    },
    {
      name: "a driver-grammar commit outside the ledger",
      paths: ["forged.ts"],
      commit: (dir: string) => {
        write(dir, "forged.ts", "export const forged = 1\n")
        git(dir, "add", "forged.ts")
        git(dir, ...person, "commit", "-m", "Forged share", "-m", "Auto-Task: T-001", "-m", "Auto-Stage: exec")
      },
      cause: causes.walk,
      declined: false,
    },
  ]
  try {
    for (const { name, paths, commit, cause, declined } of cases) {
      const dir = serialProject()
      const base = git(dir, "rev-parse", "HEAD")
      const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
      try {
        const grant = await claim(coordinator, worker, "T-001", "execute")
        write(dir, "src/feature.rs", "pub fn feature() {}\n")
        write(dir, "docs/T-001/handoff.md", "# Handoff\n\nStatus: done\n")
        commit(dir)
        const moved = git(dir, "rev-parse", "HEAD")
        const expected = refusal(base, cause)
        // The report books ended, then refuses: the replay byte-identical
        // through both settlement entries, the ledger untouched by each.
        expect(await coordinator.report(worker, grant.id, grant.lease, "ended"), name).toEqual(expected)
        const booked = bytes(dir)
        expect(await coordinator.report(worker, grant.id, grant.lease, "ended"), name).toEqual(expected)
        expect(await coordinator.claim(peer), name).toEqual(expected)
        expect(await coordinator.claim(verifier, "T-001", "verify"), name).toEqual(expected)
        expect(bytes(dir), name).toBe(booked)
        expect(ledger(dir)[0]!.booking, name).toEqual({ outcome: "ended" })
        expect(git(dir, "rev-parse", "HEAD"), name).toBe(moved)
        expect(git(dir, "log", "--format=%s", `${base}..HEAD`), name).not.toContain("T-001 exec 1")
        // The walk's line names a passed amendment only where the walk
        // passed one; the surface refusal logs its own finding.
        const lines = printed.splice(0).join("\n")
        if (declined) {
          expect(lines, name).toContain("person amendment(s)")
          expect(lines, name).toContain(`declined to land over 1 person amendment(s) since ${base.slice(0, 7)}`)
          expect(lines, name).toContain("foreign.txt")
        } else {
          expect(lines, name).not.toContain("person amendment(s)")
          expect(lines, name).not.toContain("declined to land over")
        }
        // The order releases it: the person sets their commit aside without
        // losing it and returns the branch to the booked base, the share's
        // own uncommitted edits in place; the retry lands on the base.
        git(dir, "branch", "keep", moved)
        git(dir, "reset", "-q", "--soft", base)
        git(dir, "restore", `--source=${base}`, "--staged", "--worktree", "--", ...paths)
        expect(git(dir, "status", "--porcelain", "-uall"), name).toBe("?? docs/T-001/handoff.md\n?? src/feature.rs")
        const share = await coordinator.report(worker, grant.id, grant.lease, "ended")
        if (share.kind !== "landed") throw new Error(`${name}: ${JSON.stringify(share)}`)
        expect(git(dir, "rev-parse", "HEAD^"), name).toBe(base)
        expect(git(dir, "rev-parse", "keep"), name).toBe(moved)
      } finally {
        await coordinator.close()
      }
    }
  } finally {
    seen.mockRestore()
  }
})

// The staged booking keeps its booked parent: once the share's tree is
// booked against the base, a person commit above it is a booking-identity
// move (0274's premise, standing for the staged half) — refused, and the
// order's remedy lands the booked tree as booked.
test("the boundary: a staged booking keeps its booked parent — refused, and the order lands the booked tree", async () => {
  const dir = serialProject()
  const base = git(dir, "rev-parse", "HEAD")
  const hook = join(dir, ".git", "hooks", "pre-commit")
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, "T-001", "execute")
    write(dir, "src/feature.rs", "pub fn feature() {}\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nStatus: done\n")
    // The hooked commit fails after the staging booked the share's tree.
    write(dir, ".git/hooks/pre-commit", "#!/bin/sh\nexit 1\n")
    chmodSync(hook, 0o755)
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "blocked", reason: "commitFailed", actor: "person" })
    expect(ledger(dir)[0]!.booking).toMatchObject({ outcome: "ended", parent: base, intent: { tree: expect.any(String) } })
    const booked = bytes(dir)
    rmSync(hook)
    // The person's amendment lands above the booked base — only their path
    // committed, the share's staged rows left in the index.
    write(dir, "docs/T-001/todo.md", "# Implement part 1\n\nDepends: none\n\n## Scope\n\nImplement the declared file, the scope amended.\n")
    git(dir, ...person, "commit", "-m", "person: amend the unit's scope text", "--", "docs/T-001/todo.md")
    const amendment = git(dir, "rev-parse", "HEAD")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toEqual({ ...refusal(base, causes.staged, ""), policyDrift: { layers: ["unit"] } })
    expect(bytes(dir)).toBe(booked)
    const tree = ledger(dir)[0]!.booking!.intent!.tree
    expect(printed.join("\n")).not.toContain("person amendment(s)")
    // The order: the commit kept on a ref, the branch returned to the base,
    // the share's staged edits in place — the booked tree lands as booked.
    git(dir, "branch", "keep", amendment)
    git(dir, "reset", "-q", "--soft", base)
    git(dir, "restore", `--source=${base}`, "--staged", "--worktree", "--", "docs/T-001/todo.md")
    const share = await coordinator.report(worker, grant.id, grant.lease, "ended")
    if (share.kind !== "landed") throw new Error(JSON.stringify(share))
    expect(git(dir, "rev-parse", "HEAD^")).toBe(base)
    expect(git(dir, "rev-parse", "HEAD^{tree}")).toBe(tree)
    // …and the kept commit re-lands after the settlement.
    git(dir, ...person, "cherry-pick", "keep")
    expect(git(dir, "log", "--format=%s", "-2")).toBe("person: amend the unit's scope text\nT-001 exec 1")
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

// The kind bound: the verify share carries the judgment itself — a person
// commit inside its window is not judged by it — so that window keeps the
// refusal (the letter naming the order); the extension is the next record's.
test("the boundary: the verify window keeps the refusal — only an execute share lands over person amendments", async () => {
  const dir = serialProject()
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, "T-001", "execute")
    write(dir, "src/feature.rs", "pub fn feature() {}\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nStatus: done\n")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    const shareBase = git(dir, "rev-parse", "HEAD")
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    amendPlan(dir, "T-001", "src/feature.rs")
    write(dir, "docs/T-001/report.md", pass)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toEqual(refusal(shareBase, causes.kind))
  } finally {
    await coordinator.close()
  }
})

// The floor (P10): the doc tier's standing answer is unchanged — its base is
// HEAD and its check the walk, so an in-window amendment already landed
// there before this ruling (measured on the pre-fix tree); the walk's line
// stays its one record, and no second line prints.
test("the floor: the doc tier lands over an in-window amendment as before, the walk's line its one record", async () => {
  const dir = fixture([{ touches: "docs/T-001/notes.md" }])
  const base = git(dir, "rev-parse", "HEAD")
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = await claim(coordinator, worker, "T-001", "execute")
    expect(grant.workspace).toBe(dir)
    write(dir, "docs/T-001/notes.md", "# Notes\n\n<!-- auto: eof -->\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nStatus: done\n")
    write(dir, "NOTES.md", "person note\n")
    git(dir, "add", "--", "NOTES.md")
    git(dir, ...person, "commit", "-m", "person: a housekeeping commit mid-share")
    const share = await coordinator.report(worker, grant.id, grant.lease, "ended")
    if (share.kind !== "landed") throw new Error(JSON.stringify(share))
    expect(git(dir, "log", "--format=%s", `${base}..HEAD`)).toBe("T-001 exec 1\nperson: a housekeeping commit mid-share")
    expect(printed.filter((line) => line.includes("person amendment(s)"))).toHaveLength(1)
    expect(printed.join("\n")).not.toContain("declined to land over")
    expect(readFileSync(join(dir, "NOTES.md"), "utf8")).toBe("person note\n")
    const verify = await claim(coordinator, verifier, "T-001", "verify")
    write(dir, "docs/T-001/report.md", pass)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})
