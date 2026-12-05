// The continuation re-derivation suite (0289, 0286 F2's re-measured fix). A
// landed receipt carrying the continuation flag — the holder's own
// `Status: continue` handoff statement — routes every follow-up arm as "more
// work remains": measured on the pre-fix tree, a targeted verify claim
// answered `wait/not-ready "T-064 is available for a new claim."` (the
// field's own bytes), an untargeted claim granted a fresh execute ordinal
// (`"id":"T-064 exec 2"` — the literal id the site's console carried; the
// site surrendered one such grant, a less careful holder burning the
// attempt budget), the menu lettered the unit `execute`, and the person's
// completion of the unit changed nothing (`wait/in-flight "The current
// workspace tier must settle before other work starts."`, the fence held).
// The re-measure also amended the record's mechanism: a plain landed scoped
// share routes its verify in BOTH tiers (probes over doc- and worktree-tier
// fixtures granted the share; the standing suite pins the menu letter) —
// the flag alone is the discriminator, never the tier. The flag is derived
// state over the handoff's committed bytes: the person's two document
// channels correct it, and the sweep re-derives at the head of every wire
// act (0287's sweep beside it).
import { afterEach, expect, spyOn, test } from "bun:test"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { CONFIG_FILE } from "../src/config"
import { openExecutorCoordinator } from "../src/executor-coordinator"
import * as executorSteps from "../src/executor-steps"
import { HANDOVER_SECTIONS } from "../src/document/roles"
import { STEER_CHAIN_BOUND } from "../src/task-handoff"
import * as taskStore from "../src/tasks"
import { renderTaskTodo } from "../src/tasks"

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
const person = ["-c", "user.name=Person", "-c", "user.email=person@example.invalid"]
const pass = "# Verification\n\nThe changed source implements the task and leaves the other declared scopes intact.\n\nResult: PASS\n\n<!-- auto: eof -->\n"

// The field's shape (0286 F2): a doc-tier scoped unit whose execute share
// landed carrying the continuation flag, a sibling unit sharing its scope
// behind it.
function project() {
  const dir = mkdtempSync(join(tmpdir(), "executor-continuation-"))
  roots.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n")
  write(dir, CONFIG_FILE, JSON.stringify({}))
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, "docs/R-01/P01-implement/todo.md", "# Phase\n")
  write(dir, "docs/T-064/todo.md", "# Task 64\n\nDepends: none\nTouches: docs/T-064/notes.md\n\n## Scope\n\nDo it.\n")
  write(dir, "docs/T-065/todo.md", "# Task 65\n\nDepends: none\nTouches: docs/T-064/notes.md\n\n## Scope\n\nShare the scope.\n")
  write(dir, index, "# Tasks\n\n- [ ] T-064 Task 64\n- [ ] T-065 Task 65\n")
  git(dir, "add", ".")
  git(dir, "commit", "-m", "Fixture")
  return dir
}

type Coordinator = Awaited<ReturnType<typeof openExecutorCoordinator>>
type Grant = Extract<Awaited<ReturnType<Coordinator["claim"]>>, { lease: string }>
type ExecuteGrant = Extract<Grant, { kind: "execute" }>

function ledger(dir: string) {
  return JSON.parse(readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")) as { grant: { id: string; unit: string }; handedBack?: true; booking?: { outcome?: string; receipt?: { kind: string; continuation?: true; closed?: string } } }[]
}

test("the person's handoff amendment strips the flag at the next wire act and the verification follows", async () => {
  const dir = project()
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = (await coordinator.claim(worker, "T-064", "execute")) as Grant
    write(dir, "docs/T-064/notes.md", "# Notes\n\n<!-- auto: eof -->\n")
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nThe implementation stands whole.\n\nStatus: continue\n")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed", continuation: true })
    await coordinator.close()
    // The person's channel: the handoff's Status line amended (the flag's
    // own evidence), committed — 0274's amendment class.
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nThe implementation stands whole.\n\nStatus: done\n")
    git(dir, "add", "--", "docs/T-064/handoff.md")
    git(dir, ...person, "commit", "-m", "person: the handoff's status amended to done")
    coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
    // The menu read — the first wire act — re-derives: the flag strips, the
    // menu letters verify (the pre-fix letter was execute).
    const menu = await coordinator.ready(verifier)
    // plans/0353: the row carries the claim's record too (its content the
    // policy suites' pin) — the keys stay exact here.
    expect(menu.claimable).toMatchObject([{ unit: "T-064", title: "Task 64", kinds: ["verify"] }])
    expect(Object.keys(menu.claimable[0]!)).toEqual(["unit", "title", "kinds", "policy"])
    expect(printed.join("\n")).toContain("re-derived T-064 exec 1 on T-064")
    expect(printed.join("\n")).toContain("the amended handoff no longer reads a continue status")
    expect(ledger(dir)[0]!.booking?.receipt).not.toHaveProperty("continuation")
    // The targeted verify claim grants (the pre-fix answer was the
    // not-ready wait "T-064 is available for a new claim.").
    const verify = await coordinator.claim(verifier, "T-064", "verify")
    if (!("lease" in verify) || verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    // The lane completes: the PASS verdict closes the unit out.
    write(dir, "docs/T-064/report.md", pass)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    expect(readFileSync(join(dir, index), "utf8")).toContain("- [x] T-064")
    // Idempotent: a further act re-derives nothing more.
    const before = printed.length
    await coordinator.ready(verifier)
    expect(printed.length).toBe(before)
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("the person's completion ends the chain over a booked continuation and releases the fence", async () => {
  const dir = project()
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = (await coordinator.claim(worker, "T-064", "execute")) as Grant
    write(dir, "docs/T-064/notes.md", "# Notes\n\n<!-- auto: eof -->\n")
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nStatus: continue\n")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed", continuation: true })
    // The person completes the unit (the 0274 marks) over the standing
    // continuation — the pre-fix shape held every claim behind the fence.
    write(dir, index, "# Tasks\n\n- [x] T-064 Task 64\n- [ ] T-065 Task 65\n")
    git(dir, "mv", "docs/T-064/todo.md", "docs/T-064/done.md")
    git(dir, "add", "--", index)
    git(dir, ...person, "commit", "-m", "person: complete T-064 over its landed continuation")
    // The menu read re-derives: the receipt carries the person-closed facet,
    // the fence releases, the sibling behind is claimable (the pre-fix menu
    // answered the held row over an empty claimable).
    const menu = await coordinator.ready(verifier)
    expect(menu.claimable.map(({ unit }) => unit)).toEqual(["T-065"])
    expect(ledger(dir)[0]!.booking?.receipt).toMatchObject({ kind: "landed", closed: "person" })
    expect(ledger(dir)[0]!.booking?.receipt).not.toHaveProperty("continuation")
    // The sibling's claim grants — the scope is free.
    const sibling = await coordinator.claim({ token: "peer", channel: "other" }, "T-065", "execute") as Grant
    expect(sibling.unit).toBe("T-065")
    // No verify share over the person-closed unit (P3: a person-closed unit
    // is done — the pre-fix strand is gone, and no new arm opens).
    const denied = await coordinator.claim(verifier, "T-064", "verify")
    expect("lease" in denied).toBe(false)
  } finally {
    await coordinator.close()
  }
})

// The estate's eleventh field record (plans/0337; igb R-02.P01, sittings
// 22–24) — the person-closed unit's unsatisfiable wait, the shape arm one
// never reached: a PLAIN landed share (no flag) whose unit the person then
// completed by hand. Measured on the pre-fix tree. The serial tier (igb's —
// code units declare no Touches, their shares carry no scope, the landed
// share holds the serial reservation): the menu answered `claimable: []`,
// the next unit's targeted claim answered `wait/in-flight "The previous
// share requires settlement or verification."` (the field's own bytes,
// three sittings running), the done unit's verify claim answered
// `wait/not-ready "T-064 is not ready (its status in this phase's index:
// done)."` — no verify share to any token — and both reconcile arms answered
// nothing-to-reconcile (a booked landed receipt is neither sweep's class).
// The doc tier: the same completion fenced the overlapping sibling alone
// (`wait/in-flight "T-064 reserves an overlapping scope until
// settlement."`); a non-overlapping sibling granted. The fix (0338, remedy
// family 1): the completion's evidence ends the chain over ANY landed share
// — the facet 0289 built, booked by the same head sweep.

// The serial tier's fixture: code units without Touches — the landed share
// holds the whole lane behind it.
function serialProject() {
  const dir = mkdtempSync(join(tmpdir(), "executor-continuation-serial-"))
  roots.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n")
  write(dir, CONFIG_FILE, JSON.stringify({}))
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, "docs/R-01/P01-implement/todo.md", "# Phase\n")
  write(dir, "docs/T-064/todo.md", "# Task 64\n\nDepends: none\n\n## Scope\n\nDo it.\n")
  write(dir, "docs/T-065/todo.md", "# Task 65\n\nDepends: T-064\n\n## Scope\n\nNext.\n")
  write(dir, index, "# Tasks\n\n- [ ] T-064 Task 64\n- [ ] T-065 Task 65\n")
  git(dir, "add", ".")
  git(dir, "commit", "-m", "Fixture")
  return dir
}

// The person's completion by hand (0274's marks): the index row ticked, the
// unit's todo renamed done, committed as the person's direct act.
function completeByHand(dir: string, unit: string) {
  write(dir, index, readFileSync(join(dir, index), "utf8").replace(`- [ ] ${unit} `, `- [x] ${unit} `))
  git(dir, "mv", `docs/${unit}/todo.md`, `docs/${unit}/done.md`)
  git(dir, "add", "--", index)
  git(dir, ...person, "commit", "-m", `person: complete ${unit} over its landed share`)
}

test("the person's completion ends the chain over a plain landed share in the serial tier: the next unit's claim grants", async () => {
  const dir = serialProject()
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  const peer = { token: "peer", channel: "other" }
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = (await coordinator.claim(worker, "T-064", "execute")) as Grant
    write(dir, "src/feature.rs", "pub fn feature() {}\n")
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nThe implementation stands whole.\n\nStatus: done\n")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    expect(ledger(dir)[0]!.booking?.receipt).not.toHaveProperty("continuation")
    // The control: over the open unit the plain landing routes its verify.
    expect((await coordinator.ready(verifier)).claimable).toMatchObject([{ unit: "T-064", kinds: ["verify"] }])
    await coordinator.close()
    // The person completes the unit by hand over the plain landing — the
    // field's ruled surgery shape.
    completeByHand(dir, "T-064")
    coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
    // The menu read — the first wire act — re-derives: the receipt carries
    // the person-closed facet and the serial reservation releases (the
    // pre-fix menu: claimable empty, the held row over the done unit).
    const menu = await coordinator.ready(verifier)
    expect(menu.claimable).toMatchObject([{ unit: "T-065", kinds: ["execute"] }])
    expect(printed.join("\n")).toContain("re-derived T-064 exec 1 on T-064")
    expect(printed.join("\n")).toContain("the landed share's claim ended, the unit closed without a verify share")
    expect(ledger(dir)[0]!.booking).toMatchObject({ outcome: "ended", receipt: { kind: "landed", closed: "person" } })
    // No verify share over the person-closed unit, to any token (the pre-fix
    // answer was the not-ready wait over the done unit; no new arm opens).
    expect("lease" in (await coordinator.claim(verifier, "T-064", "verify"))).toBe(false)
    // The next unit's targeted claim grants — the pre-fix answer was
    // `wait/in-flight "The previous share requires settlement or
    // verification."`, the wait no act could satisfy.
    const next = await coordinator.claim(peer, "T-065", "execute") as Grant
    expect(next.unit).toBe("T-065")
    // Idempotent: a further act re-derives nothing more.
    const before = printed.length
    await coordinator.ready(verifier)
    expect(printed.length).toBe(before)
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("the person's completion ends the chain over a plain landed share in the doc tier: the overlapping sibling's fence releases", async () => {
  const dir = project()
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = (await coordinator.claim(worker, "T-064", "execute")) as Grant
    write(dir, "docs/T-064/notes.md", "# Notes\n\n<!-- auto: eof -->\n")
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nStatus: done\n")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    await coordinator.close()
    completeByHand(dir, "T-064")
    coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
    // The pre-fix menu: claimable empty over the sibling sharing the scope;
    // its claim answered `wait/in-flight "T-064 reserves an overlapping
    // scope until settlement."`.
    const menu = await coordinator.ready(verifier)
    expect(menu.claimable.map(({ unit }) => unit)).toEqual(["T-065"])
    expect(ledger(dir)[0]!.booking?.receipt).toMatchObject({ kind: "landed", closed: "person" })
    expect("lease" in (await coordinator.claim(verifier, "T-064", "verify"))).toBe(false)
    const sibling = await coordinator.claim({ token: "peer", channel: "other" }, "T-065", "execute") as Grant
    expect(sibling.unit).toBe("T-065")
  } finally {
    await coordinator.close()
  }
})

test("the floor: a plain landed share over an open unit is never re-derived and the verification follows", async () => {
  const dir = serialProject()
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = (await coordinator.claim(worker, "T-064", "execute")) as Grant
    write(dir, "src/feature.rs", "pub fn feature() {}\n")
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nStatus: done\n")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    await coordinator.close()
    coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
    const before = readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")
    // The unit stands open: the completion's file is absent, the sweep
    // declines without reading the plan — no line prints, the ledger's bytes
    // stand, and the verify share routes exactly as before (P10).
    const menu = await coordinator.ready(verifier)
    expect(menu.claimable).toMatchObject([{ unit: "T-064", kinds: ["verify"] }])
    expect(printed.join("\n")).not.toContain("re-derived")
    expect(readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")).toBe(before)
    const verify = await coordinator.claim(verifier, "T-064", "verify")
    if (!("lease" in verify) || verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    write(dir, "docs/T-064/report.md", pass)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    expect(readFileSync(join(dir, index), "utf8")).toContain("- [x] T-064")
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("the op reaches the class through the head sweep: a named person-closed unit answers its re-derivation", async () => {
  const dir = serialProject()
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = (await coordinator.claim(worker, "T-064", "execute")) as Grant
    write(dir, "src/feature.rs", "pub fn feature() {}\n")
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nStatus: done\n")
    await coordinator.report(worker, grant.id, grant.lease, "ended")
    await coordinator.close()
    completeByHand(dir, "T-064")
    coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
    // The person's forced arm — the pre-fix op answered "nothing to
    // reconcile" twice over (the field's measurement); the head sweep now
    // books the class and the op's answer carries its line.
    expect(await coordinator.reconcile("T-064")).toEqual({ lines: [expect.stringContaining("re-derived T-064 exec 1 on T-064")] })
    expect(ledger(dir)[0]!.booking?.receipt).toMatchObject({ kind: "landed", closed: "person" })
    // Idempotent: the second call finds the corrected receipt.
    expect(await coordinator.reconcile("T-064")).toEqual({ lines: [expect.stringContaining("nothing to reconcile")] })
  } finally {
    await coordinator.close()
  }
})

// 0341 — 0338's named cross-phase residual, measured on the committed tree
// before the change: `unitCompleted` read the CURRENT phase's plan, so a
// unit of a phase the boundary had already left read open forever. The
// trigger is lawful and needs no executor act: the person completes a
// phase's last unit by hand over its plain landing and advances the boundary
// (the transfer apply reads documents, never the ledger; the open round's
// close distills no handover at all). Measured per wire act, the ledger never
// written: the serial tier stood fenced whole — the next phase's targeted
// claim answered `wait/in-flight "The previous share requires settlement or
// verification."`, the untargeted claim, `next` and the menu's held row
// `wait/not-ready "T-064 is not a task in this phase's index."` (actor
// person — the unit the person had just completed), the formulation floor
// of the new phase included, both reconcile arms nothing-to-reconcile; the
// doc tier fenced the overlapping sibling ("T-064 reserves an overlapping
// scope until settlement.") and, behind a phase holding only its
// formulation floor, everything ("The current workspace tier must settle
// before other work starts."); the dead-letter arm (a class the residual did
// not name) left a dead lease or a booked without-landing receipt of the
// earlier phase holding the serial reservation under "T-064 is held by the
// ledger's continuation claim — … the unit's completion releases it" — the
// completion already made — the forced arm by name the only exit; and the
// distill arm read the current ROUND's index by the bare P<nn> id, a dead
// distill lease of a closed round fencing the new round the same way. Every
// such entry also cost one plan read per wire act (`busy()` included),
// since nothing booked it. The controls beside each shape — the entry
// removed, or the boundary not advanced — granted: the former read nothing,
// the latter booked at the first wire act.
// The ruling: the record is read where the unit lives — the unit's own
// phase (the `Phase:` back-reference its state document carries), the
// boundary's own round — never at the current boundary.

const PHASES = "docs/R-01/phases.md"
const P1 = "docs/R-01/P01-implement"
const P2 = "docs/R-01/P02-implement"
const HANDOVER = ["# Handover", "", ...HANDOVER_SECTIONS.map((section) => `${section}\n\nDistilled content.\n`)].join("\n")
const newcomer = { token: "peer", channel: "other" }

// A unit document carrying the mandatory `Phase:` back-reference (every
// planned task's todo passes the collect only with it; every
// driver-constructed one carries it through renderTaskTodo).
function unitDoc(id: string, phase: string, extra = "") {
  return [`# ${id}: Task ${id.slice(2)}`, `Phase: ${phase}`, "Depends: none", ...(extra ? [extra] : []), "", "## Goal", "", "Do it.", "", "## Scope", "", "Do it.", "", "## Acceptance", "", "Done.", ""].join("\n")
}

// Two implement phases in R-01; P01 holds one unit, its last. The open
// round's shape (`open`, plans/0243 B): the single implicit phase, the
// round's kind record in the index.
function twoPhaseProject(unit: string, open = false) {
  const dir = mkdtempSync(join(tmpdir(), "executor-continuation-cross-"))
  roots.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n")
  write(dir, CONFIG_FILE, JSON.stringify({}))
  write(dir, PHASES, open ? "# Phases\n\nKind: open\n\n- [ ] P01 implement\n" : "# Phases\n\n- [ ] P01 implement\n- [ ] P02 implement\n")
  write(dir, `${P1}/todo.md`, "# Phase\n")
  if (!open) write(dir, `${P2}/todo.md`, "# Phase\n")
  write(dir, index, `# Tasks\n\n- [ ] ${unit} Task ${unit.slice(3)}\n`)
  write(dir, `docs/${unit}/todo.md`, unitDoc(unit, "R-01.P01"))
  git(dir, "add", ".")
  git(dir, "commit", "-m", "Fixture")
  return dir
}

// A plain landed share over P01's unit (no flag, no close commit, no park).
async function landPlain(dir: string, unit: string, files: Record<string, string>) {
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = (await coordinator.claim(worker, unit, "execute")) as Grant
    for (const [path, text] of Object.entries(files)) write(dir, path, text)
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    expect(ledger(dir)[0]!.booking?.receipt).not.toHaveProperty("continuation")
  } finally {
    await coordinator.close()
  }
}

// The boundary advance's durable result, committed as the person's act: P01
// complete (its handover standing), P02 the current phase.
function advance(dir: string, p2index: string, units: Record<string, string>) {
  write(dir, PHASES, "# Phases\n\n- [x] P01 implement\n- [ ] P02 implement\n")
  git(dir, "mv", `${P1}/todo.md`, `${P1}/done.md`)
  write(dir, `${P1}/handover.md`, HANDOVER)
  write(dir, `${P2}/tasks.md`, p2index)
  for (const [path, text] of Object.entries(units)) write(dir, path, text)
  git(dir, "add", ".")
  git(dir, ...person, "commit", "-m", "person: the boundary advance")
}

const nextUnit = { "docs/T-070/todo.md": unitDoc("T-070", "R-01.P02") }

test("the cross-phase flavor, serial tier: the completion of a phase's last unit ends its chain after the advance — the next phase's claim grants", async () => {
  const dir = twoPhaseProject("T-064")
  await landPlain(dir, "T-064", { "src/feature.rs": "pub fn feature() {}\n", "docs/T-064/handoff.md": "# Handoff\n\nStatus: done\n" })
  // No wire act between the completion and the advance.
  completeByHand(dir, "T-064")
  advance(dir, "# Tasks\n\n- [ ] T-070 Task 70\n", nextUnit)
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  const coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
  try {
    // The menu read — the first wire act — reads the record where the unit
    // lives and re-books (the pre-fix menu: claimable empty, the held row
    // `wait/not-ready "T-064 is not a task in this phase's index."`).
    const menu = await coordinator.ready(verifier)
    expect(menu.claimable).toMatchObject([{ unit: "T-070", kinds: ["execute"] }])
    expect(menu.pending).toEqual([])
    expect(printed.join("\n")).toContain("re-derived T-064 exec 1 on T-064")
    expect(ledger(dir)[0]!.booking).toMatchObject({ outcome: "ended", receipt: { kind: "landed", closed: "person" } })
    // No verify share over the person-closed unit, to any token.
    expect("lease" in (await coordinator.claim(verifier, "T-064", "verify"))).toBe(false)
    // The next phase's targeted claim grants — the pre-fix answer was
    // `wait/in-flight "The previous share requires settlement or
    // verification."`, the wait no act could satisfy.
    const next = await coordinator.claim(newcomer, "T-070", "execute") as Grant
    expect(next.unit).toBe("T-070")
    // Idempotent: the operation's first call carries the line the menu's
    // sweep buffered; a further act re-derives nothing more.
    const before = printed.length
    expect(await coordinator.reconcile("T-064")).toEqual({ lines: [expect.stringContaining("re-derived T-064 exec 1 on T-064")] })
    expect(await coordinator.reconcile("T-064")).toEqual({ lines: [expect.stringContaining("nothing to reconcile")] })
    expect(printed.length).toBe(before)
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("the cross-round flavor: the open round's close over its last unit's plain landing — the new round's claim grants", async () => {
  const dir = twoPhaseProject("T-064", true)
  await landPlain(dir, "T-064", { "src/feature.rs": "pub fn feature() {}\n", "docs/T-064/handoff.md": "# Handoff\n\nStatus: done\n" })
  completeByHand(dir, "T-064")
  // The open round's close (no handover distills), then R-02 established —
  // no wire act between.
  write(dir, PHASES, "# Phases\n\nKind: open\n\n- [x] P01 implement\n")
  git(dir, "mv", `${P1}/todo.md`, `${P1}/done.md`)
  write(dir, "docs/R-02/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, "docs/R-02/P01-implement/todo.md", "# Phase\n")
  write(dir, "docs/R-02/P01-implement/tasks.md", "# Tasks\n\n- [ ] T-070 Task 70\n")
  write(dir, "docs/T-070/todo.md", unitDoc("T-070", "R-02.P01"))
  git(dir, "add", ".")
  git(dir, ...person, "commit", "-m", "person: the round closed and R-02 established")
  // The pre-fix answers were the same-phase flavor's, byte-identically.
  const coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
  try {
    const menu = await coordinator.ready(verifier)
    expect(menu.claimable).toMatchObject([{ unit: "T-070", kinds: ["execute"] }])
    expect(ledger(dir)[0]!.booking?.receipt).toMatchObject({ kind: "landed", closed: "person" })
    const next = await coordinator.claim(newcomer, "T-070", "execute") as Grant
    expect(next.unit).toBe("T-070")
  } finally {
    await coordinator.close()
  }
})

const NOTES = "docs/T-064/notes.md"
const overlap = { "docs/T-070/todo.md": unitDoc("T-070", "R-01.P02", "Touches: docs/T-064/notes.md"), "docs/T-071/todo.md": unitDoc("T-071", "R-01.P02", "Touches: docs/T-071/notes.md") }
const OVERLAP_INDEX = "# Tasks\n\n- [ ] T-070 Task 70\n- [ ] T-071 Task 71\n"

async function docCrossProject() {
  const dir = mkdtempSync(join(tmpdir(), "executor-continuation-cross-doc-"))
  roots.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n")
  write(dir, CONFIG_FILE, JSON.stringify({}))
  write(dir, PHASES, "# Phases\n\n- [ ] P01 implement\n- [ ] P02 implement\n")
  write(dir, `${P1}/todo.md`, "# Phase\n")
  write(dir, `${P2}/todo.md`, "# Phase\n")
  write(dir, index, "# Tasks\n\n- [ ] T-064 Task 64\n")
  write(dir, "docs/T-064/todo.md", unitDoc("T-064", "R-01.P01", `Touches: ${NOTES}`))
  git(dir, "add", ".")
  git(dir, "commit", "-m", "Fixture")
  await landPlain(dir, "T-064", { [NOTES]: "# Notes\n\n<!-- auto: eof -->\n", "docs/T-064/handoff.md": "# Handoff\n\nStatus: done\n" })
  completeByHand(dir, "T-064")
  return dir
}

test("the cross-phase flavor, doc tier: the overlapping sibling's fence releases; the disjoint sibling grants as before", async () => {
  const dir = await docCrossProject()
  advance(dir, OVERLAP_INDEX, overlap)
  const coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
  try {
    // The pre-fix menu listed the disjoint sibling alone, and the
    // overlapping sibling's claim answered `wait/in-flight "T-064 reserves
    // an overlapping scope until settlement."`.
    const menu = await coordinator.ready(verifier)
    expect(menu.claimable.map(({ unit }) => unit)).toEqual(["T-070", "T-071"])
    expect(ledger(dir)[0]!.booking?.receipt).toMatchObject({ kind: "landed", closed: "person" })
    expect("lease" in (await coordinator.claim(verifier, "T-064", "verify"))).toBe(false)
    const sibling = await coordinator.claim(newcomer, "T-070", "execute") as Grant
    expect(sibling.unit).toBe("T-070")
    const disjoint = await coordinator.claim({ token: "other", channel: "elsewhere" }, "T-071", "execute") as Grant
    expect(disjoint.unit).toBe("T-071")
  } finally {
    await coordinator.close()
  }
})

test("the cross-phase flavor, doc tier: the new phase's planning resumes behind an earlier phase's reservation", async () => {
  const dir = await docCrossProject()
  // The advance's own result: the next phase holds only its formulation
  // floor (the construction-and-review stop).
  advance(dir, "# Tasks\n\n- [ ] T-066 Formulate R-01.P02\n", {
    "docs/T-066/todo.md": renderTaskTodo({
      id: "T-066", title: "Formulate R-01.P02", phase: "R-01.P02", formulate: "R-01.P02", decompose: "whole", depends: "none",
      goal: "Plan the phase.", scope: "The phase's scope.", acceptance: "The plan passes review.",
    }),
  })
  // The pre-fix answers: the untargeted claim `wait/in-flight "The current
  // workspace tier must settle before other work starts."`, the targeted
  // formulate ask `wait/not-ready "T-066 is not ready in the current
  // workspace tier."`, the menu claimable empty over that held row.
  const coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
  try {
    const menu = await coordinator.ready(verifier)
    expect(menu.claimable).toMatchObject([{ unit: "T-066", kinds: ["formulate"] }])
    expect(ledger(dir)[0]!.booking?.receipt).toMatchObject({ kind: "landed", closed: "person" })
    const formulation = await coordinator.claim(newcomer, "T-066", "formulate") as Grant
    if (formulation.kind !== "formulate") throw new Error(JSON.stringify(formulation))
    expect(formulation.phase).toBe("R-01.P02")
  } finally {
    await coordinator.close()
  }
})

test("the cross-phase flavor with a later entry: the stale entry books beside it, and a booked entry costs a later act no plan read", async () => {
  const dir = await docCrossProject()
  advance(dir, OVERLAP_INDEX, overlap)
  // The disjoint sibling is claimable behind the stale reservation — its
  // share lands plain: a later entry now stands in the ledger.
  let coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
  const later = (await coordinator.claim(newcomer, "T-071", "execute")) as Grant
  expect(later.unit).toBe("T-071")
  write(dir, "docs/T-071/notes.md", "# Notes\n\n<!-- auto: eof -->\n")
  write(dir, "docs/T-071/handoff.md", "# Handoff\n\nStatus: done\n")
  expect(await coordinator.report(newcomer, later.id, later.lease, "ended")).toMatchObject({ kind: "landed" })
  await coordinator.close()
  // The pre-fix menu listed the later entry's verify alone; the untargeted
  // claim answered the overlap wait; every act paid the stale entry one
  // plan read, the ledger never written.
  coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
  try {
    const menu = await coordinator.ready(verifier)
    expect(menu.claimable.map(({ unit }) => unit)).toEqual(["T-070", "T-071"])
    expect(ledger(dir)[0]!.booking?.receipt).toMatchObject({ kind: "landed", closed: "person" })
    expect(ledger(dir)[1]!.booking?.receipt).toMatchObject({ kind: "landed" })
    expect(ledger(dir)[1]!.booking?.receipt).not.toHaveProperty("closed")
  } finally {
    await coordinator.close()
  }
  // The booked entry is neither sweep's class: a wire act over the booked
  // ledger reads the plans exactly as the same act over the ledger without
  // it (the pre-fix difference: one read per act, forever).
  const file = join(dir, ".auto/executor-progress.json")
  const booked = readFileSync(file, "utf8")
  const without = JSON.stringify(JSON.parse(booked).filter((entry: { grant: { unit: string } }) => entry.grant.unit !== "T-064"))
  const originalPark = executorSteps.readExecutorParkPlan
  const originalPlan = taskStore.loadPlan
  const planReads = async () => {
    let reads = 0
    const park = spyOn(executorSteps, "readExecutorParkPlan").mockImplementation((...args) => { reads++; return originalPark(...args) })
    const plan = spyOn(taskStore, "loadPlan").mockImplementation((...args) => { reads++; return originalPlan(...args) })
    try {
      const open = await openExecutorCoordinator(dir, { now: () => 10_000 })
      try {
        const menu = await open.ready(verifier)
        expect(menu.claimable.map(({ unit }) => unit)).toEqual(["T-070", "T-071"])
      } finally {
        await open.close()
      }
    } finally {
      park.mockRestore()
      plan.mockRestore()
    }
    return reads
  }
  write(dir, ".auto/executor-progress.json", without)
  const healthy = await planReads()
  write(dir, ".auto/executor-progress.json", booked)
  expect(await planReads()).toBe(healthy)
  expect(readFileSync(file, "utf8")).toBe(booked)
})

test("the dead-letter arm, cross-phase: a dead lease of the earlier phase books from the record at the first wire act — the lane resumes", async () => {
  const dir = twoPhaseProject("T-064")
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  const grant = (await coordinator.claim(worker, "T-064", "execute")) as Grant
  await coordinator.release(worker, grant.id, grant.lease)
  await coordinator.close()
  completeByHand(dir, "T-064")
  advance(dir, "# Tasks\n\n- [ ] T-070 Task 70\n", nextUnit)
  // The pre-fix answers: every claim `wait/not-ready "T-064 is held by the
  // ledger's continuation claim — the person's handoff Status amendment or
  // the unit's completion releases it, or a takeover share lands over the
  // unit."` (the completion already made; no takeover routable), the
  // untargeted operation nothing-to-reconcile.
  coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
  try {
    // The operation's own head sweep books; its answer carries the line.
    expect(await coordinator.reconcile()).toEqual({ lines: [expect.stringContaining("reconciled the dead lease T-064 exec 1 on T-064 — the unit reads done in the durable record (the person's completion)")] })
    expect(ledger(dir)[0]!.booking).toMatchObject({ outcome: "ended", receipt: { kind: "reconciled", by: "person-completion" } })
    const next = await coordinator.claim(newcomer, "T-070", "execute") as Grant
    expect(next.unit).toBe("T-070")
  } finally {
    await coordinator.close()
  }
})

test("the dead-letter arm, cross-phase: a booked without-landing receipt of the earlier phase books the same way", async () => {
  const dir = twoPhaseProject("T-064")
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  const grant = (await coordinator.claim(worker, "T-064", "execute")) as Grant
  expect(await coordinator.report(worker, grant.id, grant.lease, "failed")).toMatchObject({ kind: "without-landing", reason: "failed" })
  await coordinator.close()
  completeByHand(dir, "T-064")
  advance(dir, "# Tasks\n\n- [ ] T-070 Task 70\n", nextUnit)
  coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
  try {
    expect(await coordinator.reconcile()).toEqual({ lines: [expect.stringContaining("reconciled the booked share T-064 exec 1 on T-064 — the unit reads done in the durable record (the person's completion); the never-landed receipt (failed) stays noted")] })
    expect(ledger(dir)[0]!.booking).toMatchObject({ outcome: "failed", receipt: { kind: "reconciled", by: "person-completion" } })
    const next = await coordinator.claim(newcomer, "T-070", "execute") as Grant
    expect(next.unit).toBe("T-070")
  } finally {
    await coordinator.close()
  }
})

test("the distill arm, cross-round: a dead distill lease of the closed round books from that round's index — the new round's claim grants", async () => {
  // R-01's boundary: every task of its last phase done, the handover
  // missing — the distill share claimed, then released unbooked.
  const dir = mkdtempSync(join(tmpdir(), "executor-continuation-cross-distill-"))
  roots.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n")
  write(dir, CONFIG_FILE, JSON.stringify({}))
  write(dir, PHASES, "# Phases\n\n- [x] P01 implement\n- [ ] P02 implement\n")
  write(dir, `${P1}/done.md`, "# Phase\n")
  write(dir, `${P1}/handover.md`, HANDOVER)
  write(dir, `${P1}/tasks.md`, "# Tasks\n\n- [x] T-060 Task 60\n")
  write(dir, "docs/T-060/done.md", unitDoc("T-060", "R-01.P01"))
  write(dir, `${P2}/todo.md`, "# Phase\n")
  write(dir, `${P2}/tasks.md`, "# Tasks\n\n- [x] T-070 Task 70\n")
  write(dir, "docs/T-070/done.md", unitDoc("T-070", "R-01.P02"))
  git(dir, "add", ".")
  git(dir, "commit", "-m", "Fixture")
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  const grant = (await coordinator.claim(worker, "R-01.P02", "distill")) as Grant
  expect(grant.kind).toBe("distill")
  await coordinator.release(worker, grant.id, grant.lease)
  await coordinator.close()
  // No wire act: the person writes the handover, the advance closes the
  // phase — and the round with it; R-02 established with one open task.
  write(dir, `${P2}/handover.md`, HANDOVER)
  git(dir, "mv", `${P2}/todo.md`, `${P2}/done.md`)
  write(dir, PHASES, "# Phases\n\n- [x] P01 implement\n- [x] P02 implement\n")
  write(dir, "docs/R-02/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, "docs/R-02/P01-implement/todo.md", "# Phase\n")
  write(dir, "docs/R-02/P01-implement/tasks.md", "# Tasks\n\n- [ ] T-080 Task 80\n")
  write(dir, "docs/T-080/todo.md", unitDoc("T-080", "R-02.P01"))
  git(dir, "add", ".")
  git(dir, ...person, "commit", "-m", "person: the boundary advance")
  // The pre-fix arm read R-02's index for the bare id P02: the lease stayed
  // the serial reservation, every claim answering `wait/not-ready "R-01.P02
  // is held by the ledger's continuation claim — …"`, the untargeted
  // operation nothing-to-reconcile.
  coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
  try {
    expect(await coordinator.reconcile()).toEqual({ lines: [expect.stringContaining("reconciled the dead lease R-01.P02 distill 1 on R-01.P02 — the unit reads done in the durable record (the person's completion)")] })
    expect(ledger(dir)[0]!.booking).toMatchObject({ outcome: "ended", receipt: { kind: "reconciled", by: "person-completion" } })
    const next = await coordinator.claim(newcomer, "T-080", "execute") as Grant
    expect(next.unit).toBe("T-080")
  } finally {
    await coordinator.close()
  }
})

test("the floor: a cross-phase entry whose unit stands open is never re-derived — no line, the ledger's bytes stand, nothing grants", async () => {
  const dir = twoPhaseProject("T-064")
  await landPlain(dir, "T-064", { "src/feature.rs": "pub fn feature() {}\n", "docs/T-064/handoff.md": "# Handoff\n\nStatus: done\n" })
  // The boundary moved on with the unit still open (off-protocol, the state
  // the sweep must decline on): the completion's file is absent.
  write(dir, PHASES, "# Phases\n\n- [x] P01 implement\n- [ ] P02 implement\n")
  git(dir, "mv", `${P1}/todo.md`, `${P1}/done.md`)
  write(dir, `${P1}/handover.md`, HANDOVER)
  write(dir, `${P2}/tasks.md`, "# Tasks\n\n- [ ] T-070 Task 70\n")
  write(dir, "docs/T-070/todo.md", unitDoc("T-070", "R-01.P02"))
  git(dir, "add", ".")
  git(dir, ...person, "commit", "-m", "person: the boundary advance over open work")
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  const file = join(dir, ".auto/executor-progress.json")
  const before = readFileSync(file, "utf8")
  const coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
  try {
    expect((await coordinator.ready(verifier)).claimable).toEqual([])
    expect("lease" in (await coordinator.claim(newcomer, "T-070", "execute"))).toBe(false)
    expect(await coordinator.reconcile("T-064")).toEqual({ lines: [expect.stringContaining("nothing to reconcile")] })
    expect(printed.join("\n")).not.toContain("re-derived")
    expect(readFileSync(file, "utf8")).toBe(before)
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("the floor: a same-phase unit naming its own phase reads exactly as the standing fixtures do", async () => {
  const dir = twoPhaseProject("T-064")
  await landPlain(dir, "T-064", { "src/feature.rs": "pub fn feature() {}\n", "docs/T-064/handoff.md": "# Handoff\n\nStatus: done\n" })
  completeByHand(dir, "T-064")
  // The boundary stands: the unit's own phase IS the current one — the
  // standing 0338 arc over a document carrying the back-reference.
  write(dir, index, "# Tasks\n\n- [x] T-064 Task 64\n- [ ] T-070 Task 70\n")
  write(dir, "docs/T-070/todo.md", unitDoc("T-070", "R-01.P01"))
  git(dir, "add", ".")
  git(dir, ...person, "commit", "-m", "person: complete T-064")
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  const coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
  try {
    const menu = await coordinator.ready(verifier)
    expect(menu.claimable).toMatchObject([{ unit: "T-070", kinds: ["execute"] }])
    expect(printed.join("\n")).toContain("re-derived T-064 exec 1 on T-064")
    expect(ledger(dir)[0]!.booking).toMatchObject({ outcome: "ended", receipt: { kind: "landed", closed: "person" } })
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("the decline: a completed unit whose document names a phase whose index does not list it books nothing", async () => {
  const dir = twoPhaseProject("T-064")
  await landPlain(dir, "T-064", { "src/feature.rs": "pub fn feature() {}\n", "docs/T-064/handoff.md": "# Handoff\n\nStatus: done\n" })
  // The completion's marks, but the index row is gone (a hand edit off the
  // grammar): the named phase's plan does not carry the unit, and the
  // conservative reading declines — the ledger's claim stands as before.
  git(dir, "mv", "docs/T-064/todo.md", "docs/T-064/done.md")
  write(dir, index, "# Tasks\n")
  advance(dir, "# Tasks\n\n- [ ] T-070 Task 70\n", nextUnit)
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  const file = join(dir, ".auto/executor-progress.json")
  const before = readFileSync(file, "utf8")
  const coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
  try {
    await coordinator.ready(verifier)
    expect(printed.join("\n")).not.toContain("re-derived")
    expect(readFileSync(file, "utf8")).toBe(before)
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("the floor: a handoff that still reads continue over an open unit holds the designed continuation", async () => {
  const dir = project()
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = (await coordinator.claim(worker, "T-064", "execute")) as Grant
    write(dir, "docs/T-064/notes.md", "# Notes\n\n<!-- auto: eof -->\n")
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nStatus: continue\n")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed", continuation: true })
    await coordinator.close()
    // The handoff at HEAD still reads continue and the unit stands open: the
    // sweep declines (P12 — the flag's evidence stands), nothing is written,
    // no line prints, and the next claim re-grants the designed continuation
    // (the standing suite's own shape, the field's hazard named by 0286).
    coordinator = await openExecutorCoordinator(dir, { now: () => 10_000 })
    const menu = await coordinator.ready(verifier)
    expect(menu.claimable).toMatchObject([{ unit: "T-064", kinds: ["execute"] }])
    expect(ledger(dir)[0]!.booking?.receipt).toMatchObject({ kind: "landed", continuation: true })
    expect(printed.join("\n")).not.toContain("re-derived")
    const retry = await coordinator.claim({ token: "peer", channel: "other" }, "T-064", "execute") as Grant
    expect(retry.id).toBe("T-064 exec 2")
    expect(retry.attempt).toBe(1)
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("the op's honest answers: a standing continuation teaches the channels; the amendment books through the sweep", async () => {
  const dir = project()
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = (await coordinator.claim(worker, "T-064", "execute")) as Grant
    write(dir, "docs/T-064/notes.md", "# Notes\n\n<!-- auto: eof -->\n")
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nStatus: continue\n")
    await coordinator.report(worker, grant.id, grant.lease, "ended")
    // The standing continuation: the op names the unit and the answer
    // teaches the two person channels (evidence-gated alone, no forced arm).
    const standing = await coordinator.reconcile("T-064")
    expect(standing.lines).toEqual([expect.stringContaining("'s landed share still continues")])
    expect(standing.lines[0]).toContain("amend the handoff's Status line")
    // The person amends; the op's own head sweep books the re-derivation.
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nStatus: done\n")
    git(dir, "add", "--", "docs/T-064/handoff.md")
    git(dir, ...person, "commit", "-m", "person: the handoff's status amended to done")
    const swept = await coordinator.reconcile("T-064")
    expect(swept.lines).toEqual([expect.stringContaining("re-derived T-064 exec 1 on T-064")])
    // Idempotent: the second call finds the corrected receipt.
    expect(await coordinator.reconcile("T-064")).toEqual({ lines: [expect.stringContaining("nothing to reconcile")] })
    // The no-lease answer stands.
    expect(await coordinator.reconcile("T-016")).toEqual({ lines: [expect.stringContaining("no lease stands on T-016")] })
  } finally {
    await coordinator.close()
  }
})

test("the unscoped flavor: the same re-derivation over the serial floor", async () => {
  const dir = mkdtempSync(join(tmpdir(), "executor-continuation-"))
  roots.push(dir)
  git(dir, "init")
  git(dir, "config", "user.name", "Executor test")
  git(dir, "config", "user.email", "executor@example.invalid")
  write(dir, ".gitignore", "/.auto/\n")
  write(dir, CONFIG_FILE, JSON.stringify({}))
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, "docs/R-01/P01-implement/todo.md", "# Phase\n")
  write(dir, "docs/T-064/todo.md", "# Task 64\n\nDepends: none\n\n## Scope\n\nDo it.\n")
  write(dir, index, "# Tasks\n\n- [ ] T-064 Task 64\n")
  git(dir, "add", ".")
  git(dir, "commit", "-m", "Fixture")
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = (await coordinator.claim(worker, "T-064", "execute")) as Grant
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nStatus: continue\n")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed", continuation: true })
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nStatus: done\n")
    git(dir, "add", "--", "docs/T-064/handoff.md")
    git(dir, ...person, "commit", "-m", "person: the handoff's status amended to done")
    const verify = await coordinator.claim(verifier, "T-064", "verify")
    if (!("lease" in verify) || verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    expect(ledger(dir)[0]!.booking?.receipt).not.toHaveProperty("continuation")
  } finally {
    await coordinator.close()
  }
})

// 0290 F1's fix 0291: the shadowed continuation. The field's entry sequence
// (erofs T-064) — a landed flagged share followed by a dead lease the
// continuation itself routed — held the person's amendment out forever under
// 0289's guard (the flagged entry was never the unit's latest entry again),
// while the routing's priorHandoff read kept following the flag wherever it
// sat. The guard is re-keyed to the flag's own routing position: the unit's
// latest *landed* entry — dead tails shadow nothing.
test("the shadow: a released dead tail no longer hides the flag from the person's amendment", async () => {
  const dir = project()
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  const peer = { token: "peer", channel: "other" }
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    const grant = (await coordinator.claim(worker, "T-064", "execute")) as ExecuteGrant
    // The fresh unit's floor (0294): no landed share exists, the grant
    // carries no landed context.
    expect(grant.landed).toBeUndefined()
    write(dir, "docs/T-064/notes.md", "# Notes\n\n<!-- auto: eof -->\n")
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nThe implementation stands whole.\n\nStatus: continue\n")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed", continuation: true })
    // The probing claim the stranded continuation invites, released without
    // a report — the dead tail that shadowed the flag in the field. The
    // probe is itself a re-grant over the landed share: the context rides.
    const probe = (await coordinator.claim(peer, "T-064", "execute")) as ExecuteGrant
    expect(probe.landed).toMatchObject({ id: "T-064 exec 1" })
    await coordinator.release(peer, probe.id, probe.lease)
    // The person's channel: the Status line amended and committed.
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nThe implementation stands whole.\n\nStatus: done\n")
    git(dir, "add", "--", "docs/T-064/handoff.md")
    git(dir, ...person, "commit", "-m", "person: the handoff's status amended to done")
    // The menu read — the first wire act — reaches the shadowed flag (the
    // pre-fix guard skipped the flagged entry forever: latest(unit) was the
    // dead tail, never the landing again).
    const menu = await coordinator.ready(verifier)
    expect(printed.join("\n")).toContain("re-derived T-064 exec 1 on T-064")
    expect(printed.join("\n")).toContain("the amended handoff no longer reads a continue status")
    expect(ledger(dir)[0]!.booking?.receipt).not.toHaveProperty("continuation")
    // The dead tail still routes the designed takeover — the site's measured
    // move, now over a corrected flag: one bounded share drains the tail.
    expect(menu.claimable).toMatchObject([{ unit: "T-064", kinds: ["execute"] }])
    const takeover = (await coordinator.claim(peer, "T-064", "execute")) as ExecuteGrant
    expect(takeover.id).toBe("T-064 exec 2")
    expect(takeover.attempt).toBe(1)
    // 0294 (0290 F4d): the landed context rides the re-grant — the prior
    // share's id and its landing commit (0276's per-unit context
    // discipline), the holder reading its unit's already-landed state from
    // the grant, not the tree.
    expect(takeover.landed).toMatchObject({ id: "T-064 exec 1" })
    expect(takeover.landed!.commit).toMatch(/^[0-9a-f]{7,40}$/)
    // The takeover share is truthful bounded work (a real write in scope),
    // and it lands clean — the handoff reads done, no flag is derived.
    write(dir, "docs/T-064/notes.md", "# Notes\n\nRevisited over the already-whole unit.\n\n<!-- auto: eof -->\n")
    expect(await coordinator.report(peer, takeover.id, takeover.lease, "ended")).toMatchObject({ kind: "landed" })
    expect(ledger(dir)[1]!.booking?.receipt).not.toHaveProperty("continuation")
    // The verify share follows at the next wire act — the field's stranded
    // share, reachable through the corrected chain.
    const after = await coordinator.ready(verifier)
    expect(after.claimable).toMatchObject([{ unit: "T-064", title: "Task 64", kinds: ["verify"] }]) // plans/0353: beside `policy`
    expect(Object.keys(after.claimable[0]!)).toEqual(["unit", "title", "kinds", "policy"])
    const verify = await coordinator.claim(verifier, "T-064", "verify")
    if (!("lease" in verify) || verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    write(dir, "docs/T-064/report.md", pass)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    expect(readFileSync(join(dir, index), "utf8")).toContain("- [x] T-064")
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

test("the shadow's expired flavor: the same re-derivation over a dead tail that outlived its lease", async () => {
  const dir = project()
  let clock = 1
  let coordinator = await openExecutorCoordinator(dir, { now: () => clock })
  try {
    const grant = (await coordinator.claim(worker, "T-064", "execute")) as Grant
    write(dir, "docs/T-064/notes.md", "# Notes\n\n<!-- auto: eof -->\n")
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nStatus: continue\n")
    expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed", continuation: true })
    const probe = (await coordinator.claim({ token: "peer", channel: "other" }, "T-064", "execute")) as Grant
    await coordinator.close()
    clock = probe.deadline + 1
    coordinator = await openExecutorCoordinator(dir, { now: () => clock })
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nStatus: done\n")
    git(dir, "add", "--", "docs/T-064/handoff.md")
    git(dir, ...person, "commit", "-m", "person: the handoff's status amended to done")
    // The unit stands open, so the dead-letter sweep leaves the expired tail
    // to the takeover — but the flag correction no longer needs the tail to
    // be the unit's latest entry of any kind.
    const menu = await coordinator.ready(verifier)
    expect(ledger(dir)[0]!.booking?.receipt).not.toHaveProperty("continuation")
    expect(menu.claimable).toMatchObject([{ unit: "T-064", kinds: ["execute"] }])
  } finally {
    await coordinator.close()
  }
})

test("the shield: a later landed entry holds the floor and the older flag stays routing-dead", async () => {
  const dir = project()
  const printed: string[] = []
  const seen = spyOn(console, "log").mockImplementation((...args: unknown[]) => { printed.push(args.join(" ")) })
  let coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    // Two flagged landings in a row: the continuation re-grant landed
    // carrying its own flag — the routing now follows the second flag alone.
    const first = (await coordinator.claim(worker, "T-064", "execute")) as Grant
    write(dir, "docs/T-064/notes.md", "# Notes\n\n<!-- auto: eof -->\n")
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nStatus: continue\n")
    expect(await coordinator.report(worker, first.id, first.lease, "ended")).toMatchObject({ kind: "landed", continuation: true })
    const second = (await coordinator.claim({ token: "peer", channel: "other" }, "T-064", "execute")) as Grant
    write(dir, "docs/T-064/notes.md", "# Notes\n\nCarried further.\n\n<!-- auto: eof -->\n")
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nThe carry stands whole.\n\nStatus: continue\n")
    expect(await coordinator.report({ token: "peer", channel: "other" }, second.id, second.lease, "ended")).toMatchObject({ kind: "landed", continuation: true })
    // The handoff still reads continue over an open unit: the floor holds the
    // routing flag (the second landing), and the older flag is shielded —
    // routing-dead, never re-derived on its own.
    let menu = await coordinator.ready(verifier)
    expect(printed.join("\n")).not.toContain("re-derived")
    expect(ledger(dir)[0]!.booking?.receipt).toMatchObject({ kind: "landed", continuation: true })
    expect(ledger(dir)[1]!.booking?.receipt).toMatchObject({ kind: "landed", continuation: true })
    expect(menu.claimable).toMatchObject([{ unit: "T-064", kinds: ["execute"] }])
    // The person's amendment corrects the routing flag alone; the shielded
    // one keeps its flag (harmless — priorHandoff reads only the latest
    // landed entry) and the verify share follows the corrected receipt.
    write(dir, "docs/T-064/handoff.md", "# Handoff\n\nStatus: done\n")
    git(dir, "add", "--", "docs/T-064/handoff.md")
    git(dir, ...person, "commit", "-m", "person: the handoff's status amended to done")
    menu = await coordinator.ready(verifier)
    expect(printed.join("\n")).toContain("re-derived T-064 exec 2 on T-064")
    expect(printed.join("\n")).not.toContain("re-derived T-064 exec 1 on T-064")
    expect(ledger(dir)[0]!.booking?.receipt).toHaveProperty("continuation")
    expect(ledger(dir)[1]!.booking?.receipt).not.toHaveProperty("continuation")
    expect(menu.claimable).toMatchObject([{ unit: "T-064", title: "Task 64", kinds: ["verify"] }]) // plans/0353: beside `policy`
    expect(Object.keys(menu.claimable[0]!)).toEqual(["unit", "title", "kinds", "policy"])
  } finally {
    seen.mockRestore()
    await coordinator.close()
  }
})

// The chain's own bound (plans/0168 D1, the constant in task-handoff): the
// continuation is an automatic escalation and terminates at the person —
// past STEER_CHAIN_BOUND landed continuations of one unit the next claim
// blocks for the person, never a further re-grant.
test("past the chain bound the next claim blocks for the person (plans/0168 D1)", async () => {
  const dir = project()
  const coordinator = await openExecutorCoordinator(dir, { now: () => 1 })
  try {
    for (let n = 0; n < STEER_CHAIN_BOUND; n++) {
      const grant = (await coordinator.claim(worker, "T-064", "execute")) as Grant
      write(dir, "docs/T-064/notes.md", `# Notes\n\nCarry ${n + 1}.\n\n<!-- auto: eof -->\n`)
      write(dir, "docs/T-064/handoff.md", `# Handoff\n\nCarry ${n + 1} stands whole.\n\nStatus: continue\n`)
      expect(await coordinator.report(worker, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed", continuation: true })
    }
    expect(ledger(dir).filter((entry) => entry.booking?.receipt?.kind === "landed" && entry.booking?.receipt?.continuation)).toHaveLength(STEER_CHAIN_BOUND)
    // plans/0349 D1: the bound's line names the person's two document
    // channels (0289's) — the completion, or the Status-line amendment that
    // strips the flag and lets the verification follow.
    expect(await coordinator.claim(worker, "T-064", "execute")).toEqual({
      kind: "blocked", reason: "attemptsExhausted", actor: "person",
      detail: "The execution handover chain reached its bound. The person's move: complete the unit (its done.md, committed), or end the continuation — amend the handoff's Status line to done and commit — and the verification follows.",
    })
    // plans/0349 D1/e: the chain bound is another class from the attempt cap
    // — the forced arm restores nothing here. It answers the continuation's
    // standing teaching, and no entry carries the hand-back's facet.
    expect(await coordinator.reconcile("T-064")).toEqual({ lines: [expect.stringContaining("T-064's landed share still continues — its handoff at HEAD reads a continue status and the unit stands open; amend the handoff's Status line (and commit) or complete the unit to correct the continuation")] })
    expect(ledger(dir).every((entry) => entry.handedBack === undefined)).toBe(true)
    expect(await coordinator.claim(newcomer, "T-064", "execute")).toMatchObject({ kind: "blocked", reason: "attemptsExhausted", detail: "The execution handover chain reached its bound. The person's move: complete the unit (its done.md, committed), or end the continuation — amend the handoff's Status line to done and commit — and the verification follows." })
  } finally {
    await coordinator.close()
  }
})
