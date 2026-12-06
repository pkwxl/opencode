import { afterEach, expect, test } from "bun:test"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { CONFIG_FILE } from "../src/config"
import { materializeIntentBundle, parseIntentBundle, resolveIntentBundle } from "../src/bundle"
import { HANDOVER_SECTIONS } from "../src/document/roles"
import { DEMANDS_DOC } from "../src/docpaths"
import { ACTOR_OF_REASON, BLOCK_REASONS, constructPhaseFloor, readExecutorAdmissionBlock, readExecutorFollowUp, readExecutorPreview } from "../src/executor-steps"
import { executorTypeCatalog, openExecutorCoordinator } from "../src/executor-coordinator"
import { constructFormulation } from "../src/formulate"
import { readPhases } from "../src/phases"
import { loadPhaseTypes } from "../src/phases/custom"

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
  const result = Bun.spawnSync(["git", "-C", dir, ...args], {
    env: { ...process.env, GIT_OPTIONAL_LOCKS: "0" },
  })
  if (result.exitCode) throw new Error(result.stderr.toString())
  return result.stdout.toString()
}

// An initialized project (the config file's presence is the initialization;
// its keys are the defaults). plans/0325: the `subtask` floor the fixtures
// once wrote is gone with the key.
function project() {
  const dir = mkdtempSync(join(tmpdir(), "executor-preview-"))
  projects.push(dir)
  git(dir, "init")
  write(dir, CONFIG_FILE, JSON.stringify({}))
  return dir
}

function commitFixture(dir: string) {
  git(dir, "add", ".")
  git(dir, "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-m", "Fixture")
}

function phase(dir: string, type: string) {
  const path = `docs/R-01/P01-${type}`
  write(dir, "docs/R-01/phases.md", `# Phases\n\n- [ ] P01 ${type}\n`)
  write(dir, `${path}/todo.md`, "# Phase\n")
  return path
}

test("previews the serial loop's ready task and renders its brief without writing", async () => {
  const dir = project()
  const path = phase(dir, "implement")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Dependent\n- [ ] T-002 Ready\n")
  write(dir, "docs/T-001/todo.md", "# Dependent\n\nDepends: T-002\n\n## Scope\n\nLater work.\n")
  write(dir, "docs/T-002/todo.md", "# Ready\n\nDepends: none\nDecompose: pipeline\n\n## Scope\n\nImplement the widget.\n")
  commitFixture(dir)
  const head = git(dir, "rev-parse", "HEAD")
  const index = readFileSync(join(dir, ".git/index"))
  const preview = await readExecutorPreview(dir)
  expect(preview).toMatchObject({ kind: "execute", unit: "T-002" })
  if (preview.kind !== "execute") throw new Error(JSON.stringify(preview))
  expect(preview.prompt).toContain("Implement the widget.")
  expect(await readExecutorPreview(dir)).toEqual(preview)
  expect(git(dir, "rev-parse", "HEAD")).toBe(head)
  expect(git(dir, "status", "--porcelain", "--ignored")).toBe("")
  expect(readFileSync(join(dir, ".git/index"))).toEqual(index)

  write(dir, "extra.txt", "uncommitted\n")
  expect(await readExecutorPreview(dir)).toMatchObject({ kind: "blocked", reason: "cleanTree" })
  expect(git(dir, "status", "--porcelain")).toBe("?? extra.txt\n")
  expect(git(dir, "rev-parse", "HEAD")).toBe(head)
})

// plans/0321 Stage A2 (plans/0330): the round's mode is its index's record —
// `Mode: <name>`, written once at the establishment — and every render in
// the round reads it through one resolution (resolveRoundMode): the record's
// mode, else the standing one (config `mode`). The fixture: a round whose
// standing mode is migrate, its index recording what the test names.
function recordedProject(record?: string, withTask = true) {
  const dir = project()
  write(dir, CONFIG_FILE, JSON.stringify({ mode: "migrate" }))
  const path = phase(dir, "implement")
  write(dir, "docs/R-01/phases.md", `# Phases\n${record !== undefined ? `Mode: ${record}\n` : ""}\n- [ ] P01 implement\n`)
  if (withTask) {
    write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Ready\n")
    write(dir, "docs/T-001/todo.md", "# Ready\n\nDepends: none\nDecompose: whole\n\n## Goal\n\nDeliver.\n\n## Scope\n\nImplement the widget.\n\n## Acceptance\n\nIt works.\n")
  }
  commitFixture(dir)
  return dir
}

test("every render in the round follows the index's record — the whole-task, fix and wrap-up prompts and the formulation floor under the recorded mode, never the standing one; no record, the standing mode (plans/0330)", async () => {
  const recorded = recordedProject("debug")
  const preview = await readExecutorPreview(recorded)
  expect(preview).toMatchObject({ kind: "execute", unit: "T-001" })
  if (preview.kind !== "execute") throw new Error(JSON.stringify(preview))
  expect(preview.prompt).toContain("Debugging mode notes:")
  expect(preview.prompt).not.toContain("Migration/upgrade mode notes:")
  // The fix and the wrap-up renders of a landed share: the same resolution,
  // one round one mode.
  const fix = await readExecutorFollowUp(recorded, { kind: "fix", unit: "T-001", round: 1, head: "e4f5a6b" }, false)
  if (fix.kind !== "fix") throw new Error(JSON.stringify(fix))
  expect(fix.prompt).toContain("Debugging mode notes:")
  expect(fix.prompt).not.toContain("Migration/upgrade mode notes:")
  const wrap = await readExecutorFollowUp(recorded, { kind: "verify", unit: "T-001", baseline: "a1b2c3d", head: "e4f5a6b" })
  if (wrap.kind !== "verify") throw new Error(JSON.stringify(wrap))
  expect(wrap.prompt).toContain("Debugging mode notes:")
  expect(wrap.prompt).not.toContain("Migration/upgrade mode notes:")
  // The construction's floor: the mode preamble of the formulation todo.
  const planning = recordedProject("debug", false)
  const floor = await constructPhaseFloor(planning, (await readPhases(planning))!.phases[0]!)
  expect(floor.type).toBe("constructed")
  if (floor.type !== "constructed") throw new Error(JSON.stringify(floor))
  expect(readFileSync(join(planning, `docs/${floor.id}/todo.md`), "utf8")).toContain("## Input: scenario-mode preamble (debug)")
  // No record — every index written before it: the standing mode.
  const standing = recordedProject()
  const base = await readExecutorPreview(standing)
  if (base.kind !== "execute") throw new Error(JSON.stringify(base))
  expect(base.prompt).toContain("Migration/upgrade mode notes:")
  expect(base.prompt).not.toContain("Debugging mode notes:")
  // A record naming the standing mode is no record at all, byte for byte.
  const agreeing = recordedProject("migrate")
  const same = await readExecutorPreview(agreeing)
  if (same.kind !== "execute") throw new Error(JSON.stringify(same))
  expect(same.prompt.replaceAll(agreeing, standing)).toBe(base.prompt.replaceAll(agreeing, standing))
})

// A record naming a mode the project cannot load (plans/0321 Stage A2, P12):
// never a silent drop to the standing mode and never a mode-less prompt —
// the person's `blocked` `config` answer at every step that renders under
// the mode (the preview's grants, the follow-up renders, a claim), the
// construction's failed question, naming the round's own index and the
// remedy; the steps that render no mode text proceed — the distill step,
// whose brief carries no mode, is not the mode's to refuse (P8). Either
// remedy restores the render.
const UNLOADABLE_RECORD =
  'the round\'s phase index (docs/R-01/phases.md) records mode "gone-since" in its `Mode:` line, which this project cannot load: not a registered mode (known: migrate, debug, fix, fork, pr) — ' +
  "restore the mode's file (.opencode/auto/modes/gone-since.md), or correct the index's `Mode:` line to a registered mode; the round renders under no other mode while the line stands"

test("a record naming a mode the project cannot load answers blocked config at every step that renders under the mode and fails the construction naming the record — either remedy restores it (plans/0330)", async () => {
  const dir = recordedProject("gone-since")
  const refusal = { kind: "blocked", reason: "config", actor: "person", detail: UNLOADABLE_RECORD } as const
  expect(await readExecutorPreview(dir)).toEqual(refusal)
  // The admission read answers its gate arms — and, plans/0346 D5, a released
  // roadmap line the next advance cannot establish — the record is not its.
  expect(await readExecutorAdmissionBlock(dir)).toBeUndefined()
  expect(await readExecutorFollowUp(dir, { kind: "fix", unit: "T-001", round: 1, head: "e4f5a6b" }, false)).toEqual(refusal)
  expect(await readExecutorFollowUp(dir, { kind: "verify", unit: "T-001", baseline: "a1b2c3d", head: "e4f5a6b" })).toEqual(refusal)
  // The construction: the failed question carrying the same words.
  const planning = recordedProject("gone-since", false)
  expect(await constructPhaseFloor(planning, (await readPhases(planning))!.phases[0]!)).toEqual({ type: "failed", question: UNLOADABLE_RECORD })
  expect(existsSync(join(planning, "docs/T-001"))).toBe(false)
  // The menu admits nothing and a claim is refused with the answer.
  const coordinator = await openExecutorCoordinator(dir)
  try {
    expect(await coordinator.ready({ token: "reader", channel: "menu" })).toMatchObject({ claimable: [] })
    expect(await coordinator.claim({ token: "reader", channel: "menu" })).toEqual(refusal)
  } finally {
    await coordinator.close()
  }
  // The other remedy — the line corrected to a registered mode — and the
  // first: the file restored. Either way the round renders again.
  write(dir, "docs/R-01/phases.md", "# Phases\nMode: fix\n\n- [ ] P01 implement\n")
  commitFixture(dir)
  const corrected = await readExecutorPreview(dir)
  if (corrected.kind !== "execute") throw new Error(JSON.stringify(corrected))
  expect(corrected.prompt).toContain("Fix mode notes:")
  write(dir, "docs/R-01/phases.md", "# Phases\nMode: gone-since\n\n- [ ] P01 implement\n")
  write(dir, ".opencode/auto/modes/gone-since.md", "# gone-since\n\n## init\nPlan it your way.\n\n## exec\nOwn notes:\n- plan it your way\n")
  commitFixture(dir)
  const restored = await readExecutorPreview(dir)
  if (restored.kind !== "execute") throw new Error(JSON.stringify(restored))
  expect(restored.prompt).toContain("Own notes:")
  expect(restored.prompt).not.toContain("Migration/upgrade mode notes:")
})

// The finer gate (plans/0330, the audit's finding): the refusal belongs to
// the steps that render under the mode. The distill step renders the
// handover brief, which carries no mode text — it proceeds under a record
// the project cannot load, as a completed round answers `done`.
test("the steps that render no mode text proceed under an unloadable record — the distill step is derived, a complete round answers done (plans/0330)", async () => {
  const dir = recordedProject("gone-since")
  // The phase's one task done, no handover: the distill boundary.
  write(dir, "docs/R-01/P01-implement/tasks.md", "# Tasks\n\n- [x] T-001 Ready\n")
  rmSync(join(dir, "docs/T-001/todo.md"))
  write(dir, "docs/T-001/done.md", "# Ready\n\nPhase: R-01.P01\n\nDelivered.\n\n<!-- auto: eof -->\n")
  commitFixture(dir)
  expect(await readExecutorPreview(dir)).toMatchObject({ kind: "distill", unit: "R-01.P01", handover: "docs/R-01/P01-implement/handover.md" })
  const coordinator = await openExecutorCoordinator(dir)
  try {
    expect(await coordinator.ready({ token: "reader", channel: "menu" })).toMatchObject({ claimable: [{ unit: "R-01.P01", kinds: ["distill"] }] })
  } finally {
    await coordinator.close()
  }
  // The phase completed: the round is complete and answers `done`.
  write(dir, "docs/R-01/phases.md", "# Phases\nMode: gone-since\n\n- [x] P01 implement\n")
  rmSync(join(dir, "docs/R-01/P01-implement/todo.md"))
  write(dir, "docs/R-01/P01-implement/done.md", "# R-01.P01: Implementation\n\nType: implement\n\n<!-- auto: eof -->\n")
  commitFixture(dir)
  expect(await readExecutorPreview(dir)).toEqual({ kind: "done" })
})

// plans/0325 D1/D3: the `subtask` block reason left the wire with the option.
// A stored value naming a mode that no longer exists is the strict load's
// refusal now — `blocked` `config`, the same refusal every failing config
// key answers, carrying the loader's message — and the tool's own spellings
// load ignored: one refusal traded for another, no stored value changing
// meaning.
const RETIRED_SUBTASK = {
  kind: "blocked",
  reason: "config",
  actor: "person",
  detail: expect.stringContaining('subtask: "auto" is retired (whole-task sessions are the only mode, plans/0325): remove the key'),
}

test("previews project-start; a stored subtask mode answers blocked config carrying the loader's message, and the tool's own spellings load ignored", async () => {
  const dir = project()
  expect(await readExecutorPreview(dir)).toMatchObject({ kind: "human", gate: "project-start" })
  for (const value of ["off", "ondemand"]) {
    write(dir, CONFIG_FILE, JSON.stringify({ subtask: value }))
    expect(await readExecutorPreview(dir)).toMatchObject({ kind: "human", gate: "project-start" })
  }
  write(dir, CONFIG_FILE, JSON.stringify({ subtask: "auto" }))
  expect(await readExecutorPreview(dir)).toMatchObject(RETIRED_SUBTASK)
  // No answer can carry the retired reason: the vocabulary no longer has it.
  expect(BLOCK_REASONS).not.toContain("subtask")
  expect(Object.keys(ACTOR_OF_REASON)).not.toContain("subtask")
})

// plans/0321 B3 (the maintainer's word at B0: retire): the executor's own
// refusal of the refused opt-ins — "Executor mode requires testByDriver,
// handoverTest, and acceptanceGate to be disabled" — retired with the keys.
// A stored value naming the retired channel is the strict load's refusal now:
// the same `blocked` `config` every failing config key answers, carrying the
// loader's message; the tool's own floors load ignored — one refusal traded
// for another, no stored value changing meaning.
const RETIRED_OPT_INS = [
  ["testByDriver", true, "no grant hands its tests to a driver under the executor protocol"],
  ["handoverTest", true, "no test handover document is written under the executor protocol"],
  ["acceptanceGate", ["implement"], "a phase type declares its own gates — `Gate: acceptance` in its .opencode/auto/phases/<type>.md"],
] as const
const retiredOptIn = (key: string, value: unknown, why: string) => ({
  kind: "blocked",
  reason: "config",
  actor: "person",
  detail: expect.stringContaining(`${key}: ${JSON.stringify(value)} is retired (${why}`),
})

test("a stored refused opt-in answers blocked config carrying the loader's message — at the preview, the menu and a claim; the tool's own floors load ignored (plans/0321 B3)", async () => {
  const dir = project()
  for (const [key, value] of [["testByDriver", false], ["handoverTest", false], ["acceptanceGate", []]] as const) {
    write(dir, CONFIG_FILE, JSON.stringify({ [key]: value }))
    expect(await readExecutorPreview(dir), key).toMatchObject({ kind: "human", gate: "project-start" })
  }
  for (const [key, value, why] of RETIRED_OPT_INS) {
    write(dir, CONFIG_FILE, JSON.stringify({ [key]: value }))
    expect(await readExecutorPreview(dir), key).toMatchObject(retiredOptIn(key, value, why))
  }
  // The admission's own refusal is gone with the keys: no arm of the executor
  // names them (the reader ratchet's refused class retired with its last
  // members), and the `config` reason stays for what still answers it — a
  // missing file, a value the strict load refuses.
  const steps = readFileSync(join(import.meta.dir, "..", "src", "executor-steps.ts"), "utf8")
  expect(steps).not.toContain("configBlock")
  expect(steps).not.toContain("Executor mode requires")
  expect(steps).not.toMatch(/\b(testByDriver|handoverTest|acceptanceGate)\b/)
  expect(BLOCK_REASONS).toContain("config")
  // At the claims: the menu and a claim carry the same refusal, and the
  // claim proceeds once the key is gone.
  const executable = executableProject()
  const coordinator = await openExecutorCoordinator(executable)
  try {
    write(executable, CONFIG_FILE, JSON.stringify({ handoverTest: true }))
    expect(await coordinator.claim(holder)).toMatchObject(retiredOptIn("handoverTest", true, RETIRED_OPT_INS[1][2]))
    expect(JSON.stringify(await coordinator.ready(holder))).toContain("handoverTest: true is retired")
    write(executable, CONFIG_FILE, JSON.stringify({}))
    expect(JSON.stringify(await coordinator.ready(holder))).not.toContain("is retired")
    expect(await coordinator.claim(holder)).toMatchObject({ kind: "execute" })
  } finally {
    await coordinator.close()
  }
})

// plans/0328 (plans/0321 B2): the keys with no reader — a stored non-floor
// value is the strict load's refusal, the same `blocked` `config` carrying
// the loader's message; the tool's own floors load ignored. No arm of the
// executor names the keys (each reader left with the push session layer).
const UNREAD_KEYS = [
  ["contextLimit", 64, 128, "a coding agent holding a grant carries its own context window — the tool renders none"],
  ["idleTime", 10, 15, "the script watchdog left with the push run — the tool's only clock is the lease, the `executorLease` key"],
  ["idleMax", 0, 30, "the script watchdog left with the push run — the tool's only clock is the lease, the `executorLease` key"],
  ["autoNumber", true, false, "auto numbering is always on — task numbers never repeat, the floor derivation"],
  ["wrapup", true, false, "the wrap-up grant always renders"],
  ["lanes", {}, { treeBudgetMB: 2048 }, 'the tier-1 knobs have no reader; `treeLanes: "on"` adds a plain worktree'],
  ["agent", "opencode", "claude", "the tool starts no session under the executor protocol — each agent claiming a grant brings its own host"],
] as const

test("a stored key with no reader answers blocked config carrying the loader's message — at the preview, the menu and a claim; the tool's own floors load ignored (plans/0328)", async () => {
  const dir = project()
  expect(await readExecutorPreview(dir)).toMatchObject({ kind: "human", gate: "project-start" })
  for (const [key, floor] of UNREAD_KEYS) {
    write(dir, CONFIG_FILE, JSON.stringify({ [key]: floor }))
    expect(await readExecutorPreview(dir), key).toMatchObject({ kind: "human", gate: "project-start" })
  }
  for (const [key, , failing, why] of UNREAD_KEYS) {
    write(dir, CONFIG_FILE, JSON.stringify({ [key]: failing }))
    expect(await readExecutorPreview(dir), key).toMatchObject({
      kind: "blocked",
      reason: "config",
      actor: "person",
      detail: expect.stringContaining(`${key}: ${JSON.stringify(failing)} is retired (${why}, plans/0321 B2): remove the key`),
    })
  }
  // No arm of the executor names the keys: they ride no option, no step and
  // no reason — the `config` reason stays for what answers it. (`lanes` is
  // the one name the scan cannot judge as a bare word: test-lanes, the doc
  // lanes and the lane table carry it in standing grammars.)
  const steps = readFileSync(join(import.meta.dir, "..", "src", "executor-steps.ts"), "utf8")
  for (const key of ["contextLimit", "idleTime", "idleMax", "autoNumber", "wrapup", "agent"]) expect(steps, key).not.toMatch(new RegExp(`\\b${key}\\b`))
  expect(BLOCK_REASONS).toContain("config")
  // At the claims: the menu and a claim carry the same refusal, and the
  // claim proceeds once the key is gone.
  const executable = executableProject()
  const coordinator = await openExecutorCoordinator(executable)
  try {
    write(executable, CONFIG_FILE, JSON.stringify({ agent: "claude" }))
    expect(await coordinator.claim(holder)).toMatchObject({
      kind: "blocked",
      reason: "config",
      actor: "person",
      detail: expect.stringContaining('agent: "claude" is retired (the tool starts no session under the executor protocol — each agent claiming a grant brings its own host, plans/0321 B2): remove the key'),
    })
    expect((await coordinator.ready(holder)).pending).toEqual([
      { kind: "blocked", reason: "config", actor: "person", detail: expect.stringContaining('agent: "claude" is retired') },
    ])
    write(executable, CONFIG_FILE, JSON.stringify({}))
    expect((await coordinator.ready(holder)).pending).toEqual([])
    expect(await coordinator.claim(holder)).toMatchObject({ kind: "execute" })
  } finally {
    await coordinator.close()
  }
})

// 0290 F4c's fix 0294: the not-ready detail names its cause class, never
// the bare unit name — the held row and the targeted answer diagnosable
// apart (the ledger's pin against the plan's edge, the field's measured
// indistinguishability closed). Four mechanical classes, pinned at the
// derivation the menu's held row copies verbatim.
test("the not-ready wait names its cause class: the plan's edge, the ledger's pin, the plan's absence, the index's status", async () => {
  const dir = project()
  const path = phase(dir, "implement")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Ready\n- [ ] T-002 Dependent\n")
  write(dir, "docs/T-001/todo.md", "# Ready\n\nDepends: none\nDecompose: pipeline\n\n## Scope\n\nImplement the widget.\n")
  write(dir, "docs/T-002/todo.md", "# Dependent\n\nDepends: T-001\n\n## Scope\n\nLater work.\n")
  commitFixture(dir)
  // The plan's edge: a targeted claim at the dependent unit names the unmet
  // dependency (the pre-fix letter named the unit alone).
  expect(await readExecutorPreview(dir, undefined, { task: "T-002" })).toEqual({
    kind: "wait", reason: "not-ready", actor: "workflow", detail: "T-002 is not ready — waiting on T-001.",
  })
  // The ledger's class: the same target routed by the coordinator's
  // continuation arm (the route equal to the ledger's continuation unit)
  // names the pin and teaches its releases — the field's held-row shape.
  expect(await readExecutorPreview(dir, "T-002", { task: "T-002" })).toEqual({
    kind: "wait", reason: "not-ready", actor: "person",
    detail: "T-002 is held by the ledger's continuation claim — the person's handoff Status amendment or the unit's completion releases it, or a takeover share lands over the unit.",
  })
  // A task the plan does not carry names its absence.
  expect(await readExecutorPreview(dir, undefined, { task: "T-999" })).toEqual({
    kind: "wait", reason: "not-ready", actor: "person", detail: "T-999 is not a task in this phase's index.",
  })
  // The index's own status: a completed unit targeted fresh (the person's
  // completion, no continuation routing) names its status.
  git(dir, "mv", "docs/T-001/todo.md", "docs/T-001/done.md")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [x] T-001 Ready\n- [ ] T-002 Dependent\n")
  commitFixture(dir)
  expect(await readExecutorPreview(dir, undefined, { task: "T-001" })).toEqual({
    kind: "wait", reason: "not-ready", actor: "workflow", detail: "T-001 is not ready (its status in this phase's index: done).",
  })
})

test("previews the pending survey release before checking unowned dirt", async () => {
  const dir = project()
  write(dir, ".opencode/auto/phases/survey.md", "# Survey\n\nGate: human\n\n## plan duties\n\nRead the sources.\n\n<!-- auto: eof -->\n")
  const path = phase(dir, "survey")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [x] T-001 Survey sources\n")
  write(dir, `${path}/handover.md`, PHASE_HANDOVER)
  write(dir, "docs/T-001/done.md", "# Survey sources\n")
  const document = `${path}/survey.md`
  const survey = "# Survey\n\nFork: scope — widen coverage? Recommend: keep it narrow.\n"
  write(dir, document, survey)
  commitFixture(dir)
  expect(await readExecutorPreview(dir)).toMatchObject({ kind: "human", gate: "survey-release", document })

  write(dir, document, survey + "\nClarified: yes\n")
  expect(await readExecutorPreview(dir)).toMatchObject({ kind: "blocked", reason: "cleanTree" })
  commitFixture(dir)
  expect(await readExecutorPreview(dir)).toMatchObject({ kind: "phase-boundary", problems: [] })
})

test("refuses an unreadable Git index before offering project-start work", async () => {
  const dir = project()
  commitFixture(dir)
  write(dir, ".git/index", "corrupt index\n")
  expect(await readExecutorPreview(dir)).toMatchObject({ kind: "blocked", reason: "unreadable" })
  expect(readFileSync(join(dir, ".git/index"), "utf8")).toBe("corrupt index\n")
})

test("an open round with completed tasks has no phase boundary to cross", async () => {
  const dir = project()
  const path = phase(dir, "implement")
  write(dir, "docs/R-01/phases.md", "# Phases\n\nKind: open\n\n- [ ] P01 implement\n")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [x] T-001 Implement the widget\n")
  write(dir, "docs/T-001/done.md", "# Implement the widget\n")
  commitFixture(dir)
  expect(await readExecutorPreview(dir)).toMatchObject({ kind: "wait", reason: "not-ready" })
})

const holder = { token: "worker-1", channel: "solo" }

// A valid phase handover document (0277's push skip condition): a fixture
// writing it models the post-distillation boundary — the distillation landed,
// the apply (the completion rename, the transition commit) still the person's
// transfer — so the executor's boundary step reads phase-boundary there.
const PHASE_HANDOVER = [
  "# Handover",
  "",
  ...HANDOVER_SECTIONS.map((section) => `${section}\n\nDistilled content.\n`),
].join("\n")

function executableProject() {
  const dir = project()
  const path = phase(dir, "implement")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Implement widget\n")
  write(dir, `${path}/handover.md`, PHASE_HANDOVER)
  write(dir, "docs/T-001/todo.md", "# Implement widget\n\nTouches: src/widget.ts\n\n## Scope\n\nImplement the widget.\n")
  commitFixture(dir)
  return dir
}

// The 0257-01 reproduction shape: a target that is its own repository whose
// deliverable includes a nested repository (its own .git, listed in the outer
// .gitignore, named by config isolate), the task's declared deliverable under
// it (0258 serves the shape the push path always has).
function nestedProject() {
  const dir = project()
  write(dir, ".gitignore", "/vendor/\n")
  write(dir, "vendor/src/lib.ts", "export const lib = 0\n")
  git(join(dir, "vendor"), "init")
  git(join(dir, "vendor"), "add", ".")
  git(join(dir, "vendor"), "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-m", "Nested fixture")
  write(dir, CONFIG_FILE, JSON.stringify({ isolate: ["vendor"] }))
  const path = phase(dir, "implement")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Ship the nested change\n")
  write(dir, `${path}/handover.md`, PHASE_HANDOVER)
  write(dir, "docs/T-001/todo.md", "# Ship the nested change\n\nTouches: vendor/src/lib.ts\n\n## Scope\n\nUpdate the nested library.\n")
  commitFixture(dir)
  return dir
}

// The 0262-01 reproduction shape: an ignore entry holding a per-kind
// artifact's path grammar — the manual suite's standing housekeeping entry
// (0245; squashfs line 7 from the tool's own housekeeping commit, erofs line 9
// landed inside an executor settle, in the field record) — the settlement
// serving the shadowed artifact anyway (0263) while every other ignored
// surface stays invisible exactly as 0249 words it.
function ignoredArtifactProject(entry: string) {
  const dir = project()
  write(dir, ".gitignore", entry)
  const path = phase(dir, "implement")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Implement widget\n")
  write(dir, "docs/T-001/todo.md", "# Implement widget\n\nTouches: src/widget.ts\n\n## Scope\n\nImplement the widget.\n")
  commitFixture(dir)
  return dir
}

async function crashReport(dir: string, actor: typeof holder, step: string, lease: string, point: string) {
  const source = new URL("../src/executor-coordinator.ts", import.meta.url).href
  const child = Bun.spawn([process.execPath, "-e", `
    import { openExecutorCoordinator } from ${JSON.stringify(source)};
    const [dir, step, lease, point] = process.argv.slice(1);
    const coordinator = await openExecutorCoordinator(dir, { checkpoint: (current) => {
      if (current === point) process.kill(process.pid, "SIGKILL");
    } });
    await coordinator.report(${JSON.stringify(actor)}, step, lease, "ended");
    await coordinator.close();
  `, dir, step, lease, point], { stderr: "pipe", stdout: "ignore" })
  await child.exited
  expect({ signal: child.signalCode, stderr: await new Response(child.stderr).text() }).toEqual({
    signal: "SIGKILL", stderr: "",
  })
}

for (const point of ["booked", "committed"] as const) {
  test(`replays one attempt and one share after a process dies at ${point}`, async () => {
    const dir = executableProject()
    const base = git(dir, "rev-parse", "HEAD").trim()
    const coordinator = await openExecutorCoordinator(dir)
    const grant = await coordinator.claim(holder)
    await coordinator.close()
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    write(dir, "src/widget.ts", "export const widget = 1\n")

    await crashReport(dir, holder, grant.id, grant.lease, point)
    const crashHead = git(dir, "rev-parse", "HEAD").trim()
    if (point === "booked") expect(crashHead).toBe(base)
    else expect(crashHead).not.toBe(base)

    const recovered = await openExecutorCoordinator(dir)
    try {
      const replacement = { token: "worker-2", channel: "solo" }
      // The recovered menu (a plain worker reader; the ask channel is gone,
      // the pending list carries document-derived gates alone — none here —
      // beside 0287's held row: the crashed settlement is the lane's own
      // answer for why nothing is claimable, surfaced instead of a silent
      // empty list).
      expect(await recovered.ready(replacement)).toEqual({
        claimable: [], leases: [], types: executorTypeCatalog(), waiting: [],
        pending: [{ kind: "wait", reason: "in-flight", actor: "workflow", detail: "A previous share requires settlement." }],
      })
      expect(git(dir, "rev-parse", "HEAD").trim()).toBe(crashHead)
      expect(await recovered.claim(replacement)).toMatchObject({ kind: "verify", unit: grant.unit })
      expect(git(dir, "rev-list", "--count", `${base}..HEAD`).trim()).toBe("1")
      const receipt = await recovered.report(holder, grant.id, grant.lease, "ended")
      expect(receipt).toMatchObject({ kind: "landed" })
      expect(await recovered.report(holder, grant.id, grant.lease, "ended")).toEqual(receipt)
      await expect(recovered.report(holder, grant.id, grant.lease, "failed")).rejects.toThrow("conflicts")
      expect(await recovered.claim(holder)).toMatchObject({ kind: "wait" })
      expect(git(dir, "rev-list", "--count", `${base}..HEAD`).trim()).toBe("1")
      expect(git(dir, "status", "--porcelain", "--", "src", "docs")).toBe("")
      const entries = JSON.parse(readFileSync(join(dir, ".auto/executor-progress.json"), "utf8"))
      expect(entries).toHaveLength(2)
      expect(entries[0]).toMatchObject({ grant: { attempt: 1, lease: grant.lease }, booking: { outcome: "ended", receipt } })
    } finally {
      await recovered.close()
    }
  })
}

test("a nested destination repository is servable: claim, nested-first settle, and close-out", async () => {
  const dir = nestedProject()
  const top0 = git(dir, "rev-parse", "HEAD").trim()
  const nested0 = git(join(dir, "vendor"), "rev-parse", "HEAD").trim()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const grant = await coordinator.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    write(dir, "vendor/src/lib.ts", "export const lib = 1\n")
    write(dir, "vendor/src/other.ts", "export const other = 1\n")
    expect(await coordinator.report(holder, grant.id, grant.lease, "ended")).toMatchObject({
      kind: "blocked", reason: "isolation", detail: expect.stringContaining("vendor/src/other.ts"),
    })
    rmSync(join(dir, "vendor/src/other.ts"))
    // Nested-only changes cannot witness the share's top-repository landing.
    expect(await coordinator.report(holder, grant.id, grant.lease, "ended")).toMatchObject({
      kind: "blocked", reason: "isolation", detail: expect.stringContaining("only nested repositories"),
    })
    expect(git(dir, "rev-parse", "HEAD").trim()).toBe(top0)
    expect(git(join(dir, "vendor"), "rev-parse", "HEAD").trim()).toBe(nested0)
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nThe nested change landed.\n\nStatus: continue\n")
    const landed = await coordinator.report(holder, grant.id, grant.lease, "ended")
    expect(landed).toMatchObject({ kind: "landed", continuation: true })
    expect(git(dir, "rev-list", "--count", `${top0}..HEAD`).trim()).toBe("1")
    expect(git(join(dir, "vendor"), "rev-list", "--count", `${nested0}..HEAD`).trim()).toBe("1")
    expect(git(join(dir, "vendor"), "log", "-1", "--format=%s").trim()).toBe(grant.id)
    expect(readFileSync(join(dir, "vendor/src/lib.ts"), "utf8")).toBe("export const lib = 1\n")

    const worker = { ...holder, token: "worker-2" }
    const resume = await coordinator.claim(worker)
    if (resume.kind !== "execute") throw new Error(JSON.stringify(resume))
    expect(resume.prompt).toContain("docs/T-001/handoff.md")
    write(dir, "vendor/src/lib.ts", "export const lib = 2\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nDone.\n\nStatus: done\n")
    expect(await coordinator.report(worker, resume.id, resume.lease, "ended")).toMatchObject({ kind: "landed" })

    const verify = await coordinator.claim(verifier, "T-001", "verify")
    if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    write(dir, "docs/T-001/report.md",
      "# Verification\n\nThe nested library carries the declared change and nothing else landed beside it.\n\nResult: PASS\n\n<!-- auto: eof -->\n")
    const closed = await coordinator.report(verifier, verify.id, verify.lease, "ended")
    expect(closed).toMatchObject({ kind: "landed", verdict: "pass", closeCommit: git(dir, "rev-parse", "HEAD").trim() })
    expect(readFileSync(join(dir, "docs/R-01/P01-implement/tasks.md"), "utf8")).toContain("- [x] T-001")
    expect(git(dir, "ls-files", "--", "docs/T-001/done.md").trim()).toBe("docs/T-001/done.md")
    expect(git(join(dir, "vendor"), "rev-list", "--count", `${nested0}..HEAD`).trim()).toBe("2")
    expect(git(join(dir, "vendor"), "status", "--porcelain")).toBe("")
    expect(git(dir, "status", "--porcelain", "--", "docs")).toBe("")
    expect(await coordinator.claim(holder)).toMatchObject({ kind: "phase-boundary" })
  } finally {
    await coordinator.close()
  }
})

test("a multi-root settlement replays after a death between its nested and top commits", async () => {
  const dir = nestedProject()
  const top0 = git(dir, "rev-parse", "HEAD").trim()
  const nested0 = git(join(dir, "vendor"), "rev-parse", "HEAD").trim()
  const coordinator = await openExecutorCoordinator(dir)
  const grant = await coordinator.claim(holder)
  await coordinator.close()
  if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
  write(dir, "vendor/src/lib.ts", "export const lib = 1\n")
  write(dir, "docs/T-001/handoff.md", "# Handoff\n\nThe nested change landed.\n\nStatus: done\n")
  await crashReport(dir, holder, grant.id, grant.lease, "nested-committed")
  // Nested-first: the nested root committed, the top repository's share did not.
  expect(git(join(dir, "vendor"), "rev-list", "--count", `${nested0}..HEAD`).trim()).toBe("1")
  expect(git(dir, "rev-parse", "HEAD").trim()).toBe(top0)
  const recovered = await openExecutorCoordinator(dir)
  try {
    const receipt = await recovered.report(holder, grant.id, grant.lease, "ended")
    expect(receipt).toMatchObject({ kind: "landed" })
    expect(await recovered.report(holder, grant.id, grant.lease, "ended")).toEqual(receipt)
    // The replay proved the booked nested witness instead of committing twice.
    expect(git(join(dir, "vendor"), "rev-list", "--count", `${nested0}..HEAD`).trim()).toBe("1")
    expect(git(dir, "rev-list", "--count", `${top0}..HEAD`).trim()).toBe("1")
    expect(git(join(dir, "vendor"), "log", "-1", "--format=%s").trim()).toBe(grant.id)
    expect(git(join(dir, "vendor"), "status", "--porcelain")).toBe("")
    expect(git(dir, "status", "--porcelain", "--", "docs")).toBe("")
  } finally {
    await recovered.close()
  }
})

test("the serial coordinator refuses an unconflicting out-of-scope edit and fences reports", async () => {
  const dir = executableProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const grant = await coordinator.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    expect(await coordinator.claim(holder)).toEqual(grant)
    await expect(openExecutorCoordinator(dir)).rejects.toThrow("active driver")
    // plans/0344: under another token over a live lease, the wait is the
    // holder mismatch's — the family's reason, the executor's address.
    expect(await coordinator.report({ ...holder, token: "another" }, grant.id, grant.lease, "ended")).toMatchObject({ kind: "wait", reason: "lease-held", actor: "executor" })
    const base = git(dir, "rev-parse", "HEAD")
    write(dir, "src/widget.ts", "export const widget = 1\n")
    write(dir, "src/other.ts", "export const other = 1\n")
    expect(await coordinator.report(holder, grant.id, grant.lease, "ended")).toMatchObject({
      kind: "blocked", reason: "isolation", detail: expect.stringContaining("src/other.ts"),
    })
    expect(git(dir, "rev-parse", "HEAD")).toBe(base)
    expect(git(dir, "diff", "--cached", "--name-only")).toBe("")
    expect(await coordinator.claim({ ...holder, token: "another" })).toMatchObject({
      kind: "blocked", reason: "isolation", detail: expect.stringContaining("src/other.ts"),
    })
    rmSync(join(dir, "src/other.ts"))
    expect(await coordinator.report(holder, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
  } finally {
    await coordinator.close()
  }
})

test("a failed report is terminal without committing the workspace", async () => {
  const dir = executableProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const grant = await coordinator.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    write(dir, "src/widget.ts", "unfinished\n")
    const base = git(dir, "rev-parse", "HEAD")
    const receipt = { kind: "without-landing", reason: "failed" } as const
    expect(await coordinator.report(holder, grant.id, grant.lease, "failed")).toEqual(receipt)
    expect(await coordinator.report(holder, grant.id, grant.lease, "failed")).toEqual(receipt)
    expect(git(dir, "rev-parse", "HEAD")).toBe(base)
    expect(readFileSync(join(dir, "src/widget.ts"), "utf8")).toBe("unfinished\n")
  } finally {
    await coordinator.close()
  }
})

test("release replays after restart without consuming the replacement lease", async () => {
  const dir = executableProject()
  const first = await openExecutorCoordinator(dir)
  let old
  try {
    const grant = await first.claim(holder, "T-001")
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    old = grant
    write(dir, "src/widget.ts", "retained draft\n")
    await first.release(holder, grant.id, grant.lease)
  } finally {
    await first.close()
  }
  const recovered = await openExecutorCoordinator(dir)
  try {
    const successor = await recovered.claim(holder, "T-001")
    if (successor.kind !== "execute") throw new Error(JSON.stringify(successor))
    expect(successor.lease).not.toBe(old.lease)
    expect(readFileSync(join(dir, "src/widget.ts"), "utf8")).toBe("retained draft\n")
    expect(successor.attempt).toBe(1)
    expect(await recovered.release(holder, old.id, old.lease)).toMatchObject({ kind: "wait", reason: "lease-held" })
    expect(await recovered.brief(holder, "T-001")).toEqual(successor)
    await expect(recovered.release(holder, successor.id, "never-issued")).rejects.toThrow("never issued")
  } finally {
    await recovered.close()
  }
})

test("a same-channel zombie cannot renew or settle its successor's lease", async () => {
  const dir = executableProject()
  let at = 10
  const now = () => at
  const first = await openExecutorCoordinator(dir, { now })
  let old
  try {
    const grant = await first.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    old = grant
    at = grant.deadline
    const path = "src/widget.ts"
    write(dir, path, "unfinished\n")
    expect(await first.release(holder, grant.id, grant.lease)).toMatchObject({ kind: "wait", reason: "not-ready" })
    expect(await first.report(holder, grant.id, grant.lease, "ended")).toMatchObject({ kind: "wait", reason: "not-ready" })
    expect(readFileSync(join(dir, path), "utf8")).toBe("unfinished\n")
  } finally {
    await first.close()
  }
  const recovered = await openExecutorCoordinator(dir, { now })
  try {
    const successor = await recovered.claim(holder, "T-001")
    if (successor.kind !== "execute") throw new Error(JSON.stringify(successor))
    expect(successor).toMatchObject({ id: old.id, attempt: 2 })
    expect(successor.lease).not.toBe(old.lease)
    at += 100
    const one = { step: old.id, lease: old.lease }
    const two = { step: successor.id, lease: successor.lease }
    expect(await recovered.heartbeat(holder, [one])).toMatchObject({ leases: [{ ...two, deadline: successor.deadline }] })
    expect(await recovered.release(holder, one.step, one.lease)).toMatchObject({ kind: "wait", reason: "lease-held" })
    expect(await recovered.report(holder, one.step, one.lease, "ended")).toMatchObject({ kind: "wait", reason: "lease-held" })
    await expect(recovered.heartbeat(holder, [two, { ...one, lease: "never-issued" }])).rejects.toThrow("never issued")
    expect(await recovered.ready(holder)).toMatchObject({ leases: [{ ...two, deadline: successor.deadline }] })
    expect(await recovered.heartbeat(holder, [two])).toMatchObject({ leases: [{ ...two, deadline: successor.deadline + 100 }] })

    at = successor.deadline + 99
    const renewed = await recovered.heartbeat(holder, [two])
    const cap = successor.deadline + (successor.deadline - old.deadline)
    expect(renewed.leases[0]!.deadline).toBe(cap)
    at = cap - 1
    const capped = await recovered.heartbeat(holder, [two])
    expect(capped.leases[0]!.deadline).toBe(cap)
    at = cap
    expect((await recovered.heartbeat(holder, [two])).leases).toEqual([])
  } finally {
    await recovered.close()
  }
})

// The lease clock (plans/0260, discharging 0246 §C's deferral): the config key
// executorLease tunes the grant's budget, the window and cap deriving from it;
// absent, the exact 60/65/130 defaults stand (P10 — every emitted value
// byte-identical to the pre-key clock).
function leaseProject(executorLease: number) {
  const dir = project()
  write(dir, CONFIG_FILE, JSON.stringify({ executorLease }))
  const path = phase(dir, "implement")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Implement widget\n")
  write(dir, "docs/T-001/todo.md", "# Implement widget\n\nTouches: src/widget.ts\n\n## Scope\n\nImplement the widget.\n")
  commitFixture(dir)
  return dir
}

test("the lease clock defaults: no executorLease key — budget 60, window 65 minutes, hard cap 130 from issue", async () => {
  const dir = executableProject()
  let at = 10
  const coordinator = await openExecutorCoordinator(dir, { now: () => at })
  try {
    const grant = await coordinator.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    expect(grant.budget).toBe(60)
    expect(grant.deadline).toBe(10 + 65 * 60_000)
    const key = { step: grant.id, lease: grant.lease }
    at += 100
    const renewed = await coordinator.heartbeat(holder, [key])
    expect(renewed.leases[0]!.deadline).toBe(110 + 65 * 60_000)
    at = 10 + 65 * 60_000 + 90
    const capped = await coordinator.heartbeat(holder, [key])
    expect(capped.leases[0]!.deadline).toBe(10 + 130 * 60_000)
    at = 10 + 130 * 60_000
    expect((await coordinator.heartbeat(holder, [key])).leases).toEqual([])
  } finally {
    await coordinator.close()
  }
})

test("an executorLease declaration carries on the grant and scales the renewal window and the hard cap", async () => {
  const dir = leaseProject(240)
  let at = 10
  const coordinator = await openExecutorCoordinator(dir, { now: () => at })
  try {
    const grant = await coordinator.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    expect(grant.budget).toBe(240)
    expect(grant.deadline).toBe(10 + 245 * 60_000)
    const key = { step: grant.id, lease: grant.lease }
    at += 100
    const renewed = await coordinator.heartbeat(holder, [key])
    expect(renewed.leases[0]!.deadline).toBe(110 + 245 * 60_000)
    at = 10 + 245 * 60_000 + 90
    const capped = await coordinator.heartbeat(holder, [key])
    expect(capped.leases[0]!.deadline).toBe(10 + 2 * 245 * 60_000)
  } finally {
    await coordinator.close()
  }
})

test("an invalid executorLease value answers the blocked config step naming the key and its range", async () => {
  const dir = executableProject()
  write(dir, CONFIG_FILE, JSON.stringify({ executorLease: 0 }))
  const coordinator = await openExecutorCoordinator(dir)
  try {
    expect(await coordinator.claim(holder)).toMatchObject({
      kind: "blocked", reason: "config",
      detail: expect.stringContaining("executorLease must be an integer in 1..1440"),
    })
  } finally {
    await coordinator.close()
  }
})

test("the attempt cap includes expired claims and leaves their workspace intact", async () => {
  const dir = executableProject()
  let at = 10
  const coordinator = await openExecutorCoordinator(dir, { now: () => at })
  try {
    for (const attempt of [1, 2, 3]) {
      const grant = await coordinator.claim(holder)
      if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
      expect(grant.attempt).toBe(attempt)
      at = grant.deadline
    }
    write(dir, "src/widget.ts", "unfinished\n")
    // plans/0349 D1: the cap's line names the person's two moves — the
    // completion, or the forced arm's hand-back (the exit itself is
    // test/executor-attempts.test.ts's).
    expect(await coordinator.claim(holder)).toEqual({
      kind: "blocked", reason: "attemptsExhausted", actor: "person",
      detail: "T-001 has reached the 3-attempt limit. The person's move: complete the unit (its done.md, committed — the unit closes without this share), or hand the step back with the reconcile operation naming T-001 — the step is then claimable again.",
    })
    expect(readFileSync(join(dir, "src/widget.ts"), "utf8")).toBe("unfinished\n")
  } finally {
    await coordinator.close()
  }
})

test("verification uses the durable producer token across coordinator restart", async () => {
  const dir = executableProject()
  const first = await openExecutorCoordinator(dir)
  let landed
  let execId: string | undefined
  const baseline = git(dir, "rev-parse", "HEAD").trim()
  try {
    const grant = await first.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    execId = grant.id
    write(dir, "src/widget.ts", "export const widget = 1\n")
    landed = await first.report(holder, grant.id, grant.lease, "ended")
    if (landed.kind !== "landed") throw new Error(JSON.stringify(landed))
  } finally {
    await first.close()
  }
  const recovered = await openExecutorCoordinator(dir)
  try {
    // 0273: the same-token claim over the booked report reads the settled
    // terminal naming the booked evidence, not the retired wait.
    const settled = await recovered.verification({ ...holder, channel: "new-channel" })
    if (settled.kind !== "settled") throw new Error(JSON.stringify(settled))
    expect(settled.unit).toBe("T-001")
    expect(settled.commit).toBe(landed.commit)
    expect(settled.detail).toContain(execId)
    const verify = await recovered.verification({ ...holder, token: "worker-2" })
    expect(verify).toMatchObject({ kind: "verify", unit: "T-001", baseline, head: landed.commit })
    if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    expect(verify.prompt).toContain(`${baseline}..${landed.commit}`)
    expect(git(dir, "rev-parse", "HEAD").trim()).toBe(landed.commit)
    // 0274 (0264-03's fix): an untrailered direct commit is the bounded
    // person-amendment class — logged and passed, the witness re-based past
    // it, verification proceeding over the person's act.
    git(dir, "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "--allow-empty", "-m", "Foreign HEAD")
    expect(await recovered.verification({ ...holder, token: "worker-2" })).toMatchObject({ kind: "verify", unit: "T-001" })
    git(dir, "reset", "-q", "--hard", landed.commit!)
    // A commit in the driver's stage grammar outside the ledger stays
    // terminal divergence (P12).
    git(dir, "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "--allow-empty", "-m", "Foreign share", "-m", "Auto-Task: T-001", "-m", "Auto-Stage: exec")
    expect(await recovered.verification({ ...holder, token: "worker-2" })).toMatchObject({ kind: "blocked", reason: "isolation" })
  } finally {
    await recovered.close()
  }
})

// 0273 (0264-05's fix): the same-token verification wait split on the booking
// state — the wait's own site is by construction reached only over a booked
// report (the findLast filter pins the producer landed), so the settled
// holder now reads a distinct terminal naming the booked commit, every
// neighboring answer byte-identical (P10).
test("a booked report answers a same-token verify claim with the settled terminal naming the booked commit", async () => {
  const dir = executableProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const grant = await coordinator.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    // The live-share floor: while the share is live (the report not booked),
    // a same-token verify claim reads today's lease-held wait byte-identical,
    // whatever channel it arrives on — nothing raised, nothing changed.
    const held = {
      kind: "wait", reason: "lease-held", actor: "workflow", deadline: grant.deadline,
      detail: `Lease held by channel ${holder.channel} until ${new Date(grant.deadline).toISOString()}.`,
    } as const
    expect(await coordinator.claim(holder, "T-001", "verify")).toEqual(held)
    expect(await coordinator.claim({ ...holder, channel: "other" }, "T-001", "verify")).toEqual(held)
    write(dir, "src/widget.ts", "export const widget = 1\n")
    // The report lands; its response is lost — the holder never reads it.
    const landed = await coordinator.report(holder, grant.id, grant.lease, "ended")
    if (landed.kind !== "landed") throw new Error(JSON.stringify(landed))
    const progress = readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")
    // The reconciliation: the holder that retries its claim, and a rotated
    // successor on the same token, read the booked evidence from the
    // terminal — accepted, not wrong-token; no lease granted, no state
    // written, the claim ended (the same terminal on every re-read).
    const settled = {
      kind: "settled", unit: "T-001", commit: landed.commit,
      detail: `The report for ${grant.id} was accepted; its evidence is booked at ${landed.commit}. This token's claim on T-001 has ended — a different token performs the verification.`,
    } as const
    expect(await coordinator.claim(holder, "T-001", "verify")).toEqual(settled)
    expect(await coordinator.claim({ ...holder, channel: "successor" }, "T-001", "verify")).toEqual(settled)
    expect(await coordinator.verification(holder)).toEqual(settled)
    expect(await coordinator.next(holder)).toEqual(settled)
    // The standing lost-report retry letter rides beside it unchanged.
    expect(await coordinator.report(holder, grant.id, grant.lease, "ended")).toEqual(landed)
    expect(readFileSync(join(dir, ".auto/executor-progress.json"), "utf8")).toBe(progress)
    expect((await coordinator.ready(holder)).leases).toEqual([])
    // A different token still reads the verify grant — the standing
    // independence behavior unchanged (0248 D6).
    expect(await coordinator.claim({ ...holder, token: "worker-2" }, "T-001", "verify")).toMatchObject({
      kind: "verify", unit: "T-001", head: landed.commit,
    })
  } finally {
    await coordinator.close()
  }
})

for (const verdict of ["pass", "fail"] as const) {
  test(`an independent verifier lands a ${verdict} artifact exactly once`, async () => {
    const dir = executableProject()
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const execute = await coordinator.claim(holder)
      if (execute.kind !== "execute") throw new Error(JSON.stringify(execute))
      write(dir, "src/widget.ts", "export const widget = 1\n")
      const landed = await coordinator.report(holder, execute.id, execute.lease, "ended")
      if (landed.kind !== "landed") throw new Error(JSON.stringify(landed))

      const verifier = { ...holder, token: "verifier" }
      expect((await coordinator.ready(holder)).claimable).toEqual([])
      expect((await coordinator.ready(verifier)).claimable).toMatchObject([{ unit: "T-001", kinds: ["verify"] }])
      expect(await coordinator.claim({ ...holder, channel: "different" }, "T-001", "verify")).toMatchObject({
        kind: "settled", unit: "T-001", commit: landed.commit,
      })
      const verify = await coordinator.claim(verifier, "T-001", "verify")
      if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
      expect(await coordinator.claim(verifier, "T-001", "verify")).toEqual(verify)
      const artifact = verdict === "pass" ? "report.md" : "gaps.md"
      const evidence = verdict === "pass"
        ? "# Verification\n\nThe widget is exported with the expected value. Its implementation matches the declared acceptance criteria and introduces no additional changes.\n\nResult: PASS\n\n<!-- auto: eof -->\n"
        : "# Verification\n\n## Gaps\n\n### Gap 1 — Cover the widget\n\nAdd a test for the exported value.\n\nResult: FAIL coverage is missing\n"
      write(dir, `docs/T-001/${artifact}`, evidence)
      const result = await coordinator.report(verifier, verify.id, verify.lease, "ended")
      expect(result).toMatchObject({ kind: "landed", verdict })
      expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toEqual(result)
      expect(git(dir, "rev-list", "--count", `${landed.commit}..HEAD`).trim()).toBe(verdict === "pass" ? "2" : "1")
      if (verdict === "pass") {
        expect(result).toMatchObject({ closeCommit: git(dir, "rev-parse", "HEAD").trim() })
        expect(readFileSync(join(dir, "docs/R-01/P01-implement/tasks.md"), "utf8")).toContain("- [x] T-001")
        expect(git(dir, "ls-files", "--", "docs/T-001/done.md").trim()).toBe("docs/T-001/done.md")
      }
      expect(await coordinator.claim(verifier, "T-001", "verify")).toMatchObject(
        verdict === "pass" ? { kind: "phase-boundary" } : { kind: "wait", reason: "in-flight" },
      )
    } finally {
      await coordinator.close()
    }
  })
}

for (const point of ["close-index-written", "closed-files", "closed-commit"] as const) {
  test(`replays PASS close-out after a process dies at ${point}`, async () => {
    const dir = executableProject()
    const coordinator = await openExecutorCoordinator(dir)
    const verifier = { ...holder, token: "independent-verifier" }
    let grant
    let executeCommit
    try {
      const execute = await coordinator.claim(holder)
      if (execute.kind !== "execute") throw new Error(JSON.stringify(execute))
      write(dir, "src/widget.ts", "export const widget = 1\n")
      const landed = await coordinator.report(holder, execute.id, execute.lease, "ended")
      if (landed.kind !== "landed") throw new Error(JSON.stringify(landed))
      executeCommit = landed.commit
      grant = await coordinator.claim(verifier, "T-001", "verify")
      if (grant.kind !== "verify") throw new Error(JSON.stringify(grant))
      write(dir, "docs/T-001/report.md",
        "# Verification\n\nThe widget exports the expected value. The single changed source file and its output implement the contract recorded in the task.\n\nResult: PASS\n\n<!-- auto: eof -->\n")
    } finally {
      await coordinator.close()
    }

    await crashReport(dir, verifier, grant.id, grant.lease, point)
    expect(git(dir, "rev-list", "--count", `${executeCommit}..HEAD`).trim()).toBe(point === "closed-commit" ? "2" : "1")
    const recovered = await openExecutorCoordinator(dir)
    try {
      expect(await recovered.claim(holder)).toMatchObject({ kind: "phase-boundary" })
      const receipt = await recovered.report(verifier, grant.id, grant.lease, "ended")
      expect(receipt).toMatchObject({ kind: "landed", verdict: "pass", closeCommit: git(dir, "rev-parse", "HEAD").trim() })
      expect(await recovered.report(verifier, grant.id, grant.lease, "ended")).toEqual(receipt)
      expect(git(dir, "rev-list", "--count", `${executeCommit}..HEAD`).trim()).toBe("2")
      expect(git(dir, "status", "--porcelain", "--", "docs", "src")).toBe("")
      expect(await recovered.claim(holder)).toMatchObject({ kind: "phase-boundary" })
    } finally {
      await recovered.close()
    }
  })
}

test("FAIL routes to fix and fresh verification keeps the task's original baseline", async () => {
  const dir = executableProject()
  const coordinator = await openExecutorCoordinator(dir)
  const worker = { ...holder, token: "worker-2" }
  const verifier = { ...holder, token: "worker-3" }
  try {
    const baseline = git(dir, "rev-parse", "HEAD").trim()
    const execute = await coordinator.claim(holder)
    if (execute.kind !== "execute") throw new Error(JSON.stringify(execute))
    write(dir, "src/widget.ts", "export const widget = 1\n")
    expect(await coordinator.report(holder, execute.id, execute.lease, "ended")).toMatchObject({ kind: "landed" })
    write(dir, CONFIG_FILE, JSON.stringify({ subtask: "auto" }))
    expect(await coordinator.claim(holder, "T-001", "verify")).toMatchObject(RETIRED_SUBTASK)
    expect(await coordinator.claim(worker, "T-001", "execute")).toMatchObject(RETIRED_SUBTASK)
    write(dir, CONFIG_FILE, JSON.stringify({}))
    const first = await coordinator.claim(worker, "T-001", "verify")
    if (first.kind !== "verify") throw new Error(JSON.stringify(first))
    write(dir, "docs/T-001/gaps.md", "# Verification\n\n## Gaps\n\n### Gap 1 — Fix the value\n\nResult: FAIL expected value 2\n")
    expect(await coordinator.report(worker, first.id, first.lease, "ended")).toMatchObject({ kind: "landed", verdict: "fail", gapCount: 1 })

    write(dir, CONFIG_FILE, JSON.stringify({ subtask: "auto" }))
    expect(await coordinator.claim(worker, "T-001", "fix")).toMatchObject(RETIRED_SUBTASK)
    write(dir, CONFIG_FILE, JSON.stringify({}))
    expect((await coordinator.ready(worker)).claimable).toMatchObject([{ unit: "T-001", kinds: ["fix"] }])
    const fix = await coordinator.claim(worker, "T-001", "fix")
    if (fix.kind !== "fix") throw new Error(JSON.stringify(fix))
    expect(fix).toMatchObject({ id: "T-001 fix 1.1", round: 1 })
    expect(fix.prompt).toContain("gaps.md")
    write(dir, "src/widget.ts", "export const widget = 2\n")
    const fixed = await coordinator.report(worker, fix.id, fix.lease, "ended")
    if (fixed.kind !== "landed") throw new Error(JSON.stringify(fixed))
    expect(await coordinator.claim({ ...worker, channel: "another" }, "T-001", "verify")).toMatchObject({ kind: "settled", commit: fixed.commit })

    const verify = await coordinator.claim(verifier, "T-001", "verify")
    if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    expect(verify).toMatchObject({ id: "T-001 verify 2", baseline, head: fixed.commit, attempt: 1 })
    write(dir, "docs/T-001/report.md",
      "# Verification\n\nThe widget exports the corrected value, and the earlier gap is resolved. The diff contains the agreed source changes and no other functional changes.\n\nResult: PASS\n\n<!-- auto: eof -->\n")
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    expect(git(dir, "ls-files", "--", "docs/T-001/gaps.md")).toBe("")
    expect(await coordinator.claim(holder)).toMatchObject({ kind: "phase-boundary" })
  } finally {
    await coordinator.close()
  }
})

test("the verify FAIL lands where the ignore entry holds the gap list ignored, and the fix round derives (0262-01)", async () => {
  const dir = ignoredArtifactProject("docs/T-*/gaps.md\n")
  const coordinator = await openExecutorCoordinator(dir)
  const worker = { ...holder, token: "worker-2" }
  const verifier = { ...holder, token: "verifier" }
  try {
    const execute = await coordinator.claim(holder)
    if (execute.kind !== "execute") throw new Error(JSON.stringify(execute))
    write(dir, "src/widget.ts", "export const widget = 1\n")
    expect(await coordinator.report(holder, execute.id, execute.lease, "ended")).toMatchObject({ kind: "landed" })

    const verify = await coordinator.claim(verifier, "T-001", "verify")
    if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    write(dir, "docs/T-001/gaps.md", "# Verification\n\n## Gaps\n\n### Gap 1 — Fix the value\n\nResult: FAIL expected value 2\n")
    // The shadow itself, pinned: plain porcelain never sees the artifact.
    expect(git(dir, "status", "--porcelain", "--", "docs/T-001/gaps.md")).toBe("")
    const failed = await coordinator.report(verifier, verify.id, verify.lease, "ended")
    expect(failed).toMatchObject({ kind: "landed", verdict: "fail", gapCount: 1 })
    expect(git(dir, "ls-files", "--", "docs/T-001/gaps.md").trim()).toBe("docs/T-001/gaps.md")
    expect(git(dir, "show", "HEAD:docs/T-001/gaps.md")).toContain("Result: FAIL")

    const fix = await coordinator.claim(worker, "T-001", "fix")
    if (fix.kind !== "fix") throw new Error(JSON.stringify(fix))
    expect(fix.prompt).toContain("gaps.md")
    write(dir, "src/widget.ts", "export const widget = 2\n")
    expect(await coordinator.report(worker, fix.id, fix.lease, "ended")).toMatchObject({ kind: "landed" })

    const reverify = await coordinator.claim(verifier, "T-001", "verify")
    if (reverify.kind !== "verify") throw new Error(JSON.stringify(reverify))
    write(dir, "docs/T-001/report.md",
      "# Verification\n\nThe widget exports the corrected value, and the earlier gap is resolved. The diff contains the agreed source change and no other functional changes.\n\nResult: PASS\n\n<!-- auto: eof -->\n")
    expect(await coordinator.report(verifier, reverify.id, reverify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    expect(git(dir, "ls-files", "--", "docs/T-001/gaps.md")).toBe("")
    expect(git(dir, "status", "--porcelain", "--", "docs", "src")).toBe("")
  } finally {
    await coordinator.close()
  }
})

test("a shadowed gap list of bad grammar blocks visibly, never a wrong verdict (P12)", async () => {
  const dir = ignoredArtifactProject("docs/T-*/gaps.md\n")
  const coordinator = await openExecutorCoordinator(dir)
  const verifier = { ...holder, token: "verifier" }
  try {
    const execute = await coordinator.claim(holder)
    if (execute.kind !== "execute") throw new Error(JSON.stringify(execute))
    write(dir, "src/widget.ts", "export const widget = 1\n")
    expect(await coordinator.report(holder, execute.id, execute.lease, "ended")).toMatchObject({ kind: "landed" })
    const verify = await coordinator.claim(verifier, "T-001", "verify")
    if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    write(dir, "docs/T-001/gaps.md", "# Verification\n\nNo countable gap headings here.\n\nResult: FAIL expected value 2\n")
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({
      kind: "blocked", reason: "commitFailed",
      detail: "the verification output is invalid: docs/T-001/gaps.md carries no `### Gap` heading — each countable gap is one `### Gap` heading",
    })
    expect(git(dir, "ls-files", "--", "docs/T-001/gaps.md")).toBe("")
  } finally {
    await coordinator.close()
  }
})

// 0297's fix 0298, the incident's own shape pinned (erofs T-075 verify 1): a
// report closing on prose `Verdict: PASS` plus the terminator — assembled
// from the manual's own vocabulary — refuses naming the missing machine-read
// line (the formulate collect's naming standard, 0297's remedy family 2),
// never the arm-less refusal that sent the site diffing a settled report.
test("a report without its machine-read Result line refuses naming the line (0298)", async () => {
  const dir = project()
  const path = phase(dir, "implement")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Implement widget\n")
  write(dir, "docs/T-001/todo.md", "# Implement widget\n\nTouches: src/widget.ts\n\n## Scope\n\nImplement the widget.\n")
  commitFixture(dir)
  const coordinator = await openExecutorCoordinator(dir)
  const verifier = { ...holder, token: "verifier" }
  try {
    const execute = await coordinator.claim(holder)
    if (execute.kind !== "execute") throw new Error(JSON.stringify(execute))
    write(dir, "src/widget.ts", "export const widget = 1\n")
    expect(await coordinator.report(holder, execute.id, execute.lease, "ended")).toMatchObject({ kind: "landed" })
    const verify = await coordinator.claim(verifier, "T-001", "verify")
    if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    write(dir, "docs/T-001/report.md",
      "# Verification\n\nThe widget exports the expected value, matching the recorded contract exactly; the diff contains the single agreed source change and nothing else.\n\nVerdict: PASS\n\n<!-- auto: eof -->\n")
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({
      kind: "blocked", reason: "commitFailed",
      detail: "the verification output is invalid: docs/T-001/report.md carries no `Result: PASS` line — the machine-read verdict is a line `Result: PASS`, the last `Result:` line governing",
    })
  } finally {
    await coordinator.close()
  }
})

// The verdict gate's shape half: a machine-read PASS line with the document
// shape broken (the terminator no longer last) refuses the same way, naming
// the finding — the verdict is never granted over a truncated report.
test("a PASS report missing the last-line terminator refuses naming the shape problem", async () => {
  const dir = executableProject()
  const coordinator = await openExecutorCoordinator(dir)
  const verifier = { ...holder, token: "verifier" }
  try {
    const execute = await coordinator.claim(holder)
    if (execute.kind !== "execute") throw new Error(JSON.stringify(execute))
    write(dir, "src/widget.ts", "export const widget = 1\n")
    expect(await coordinator.report(holder, execute.id, execute.lease, "ended")).toMatchObject({ kind: "landed" })
    const verify = await coordinator.claim(verifier, "T-001", "verify")
    if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    write(dir, "docs/T-001/report.md",
      "# Verification\n\nThe widget exports the expected value. The single changed source file implements the recorded contract, and the diff contains nothing else.\n\nResult: PASS\n")
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toEqual({
      kind: "blocked", reason: "commitFailed", actor: "executor",
      detail: "the verification output is invalid: docs/T-001/report.md: missing last-line terminator (the last line of body text must be <!-- auto: eof -->)",
    })
  } finally {
    await coordinator.close()
  }
})

test("the verify PASS lands and closes where the report path is shadowed (the concession's other arm)", async () => {
  const dir = ignoredArtifactProject("docs/T-*/report.md\n")
  const coordinator = await openExecutorCoordinator(dir)
  const verifier = { ...holder, token: "independent-verifier" }
  try {
    const execute = await coordinator.claim(holder)
    if (execute.kind !== "execute") throw new Error(JSON.stringify(execute))
    write(dir, "src/widget.ts", "export const widget = 1\n")
    expect(await coordinator.report(holder, execute.id, execute.lease, "ended")).toMatchObject({ kind: "landed" })
    const verify = await coordinator.claim(verifier, "T-001", "verify")
    if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    write(dir, "docs/T-001/report.md",
      "# Verification\n\nThe widget exports the expected value. The single changed source file implements the recorded contract.\n\nResult: PASS\n\n<!-- auto: eof -->\n")
    const result = await coordinator.report(verifier, verify.id, verify.lease, "ended")
    expect(result).toMatchObject({ kind: "landed", verdict: "pass", closeCommit: git(dir, "rev-parse", "HEAD").trim() })
    expect(git(dir, "ls-files", "--", "docs/T-001/report.md").trim()).toBe("docs/T-001/report.md")
    expect(git(dir, "ls-files", "--", "docs/T-001/done.md").trim()).toBe("docs/T-001/done.md")
  } finally {
    await coordinator.close()
  }
})

test("an ignored handoff still lands as the execute share's artifact", async () => {
  const dir = ignoredArtifactProject("docs/T-*/handoff.md\n")
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const execute = await coordinator.claim(holder)
    if (execute.kind !== "execute") throw new Error(JSON.stringify(execute))
    write(dir, "src/widget.ts", "export const widget = 1\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nThe widget landed.\n\nStatus: done\n")
    expect(await coordinator.report(holder, execute.id, execute.lease, "ended")).toMatchObject({ kind: "landed" })
    expect(git(dir, "ls-files", "--", "docs/T-001/handoff.md").trim()).toBe("docs/T-001/handoff.md")
  } finally {
    await coordinator.close()
  }
})

test("an ignored non-artifact write stays invisible — the 0249 floor unchanged (P10)", async () => {
  const dir = ignoredArtifactProject("notes.md\n")
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const before = git(dir, "rev-parse", "HEAD").trim()
    const execute = await coordinator.claim(holder)
    if (execute.kind !== "execute") throw new Error(JSON.stringify(execute))
    write(dir, "notes.md", "session scribble outside every permitted set\n")
    expect(await coordinator.report(holder, execute.id, execute.lease, "ended")).toMatchObject({ kind: "without-landing", reason: "zero-write" })
    expect(git(dir, "ls-files", "--", "notes.md")).toBe("")
    expect(git(dir, "rev-parse", "HEAD").trim()).toBe(before)
  } finally {
    await coordinator.close()
  }
})

test("two re-verifications with identical FAIL evidence exhaust the progress budget", async () => {
  const dir = executableProject()
  const coordinator = await openExecutorCoordinator(dir)
  const verifier = { ...holder, token: "verifier" }
  const evidence = "# Verification\n\n## Gaps\n\n### Gap 1 — Fix the value\n\nResult: FAIL expected value 2\n"
  try {
    const execute = await coordinator.claim(holder)
    if (execute.kind !== "execute") throw new Error(JSON.stringify(execute))
    write(dir, "src/widget.ts", "export const widget = 1\n")
    expect(await coordinator.report(holder, execute.id, execute.lease, "ended")).toMatchObject({ kind: "landed" })
    for (const round of [1, 2, 3]) {
      const verify = await coordinator.claim(verifier)
      if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
      write(dir, "docs/T-001/gaps.md", evidence)
      expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "fail", gapCount: 1 })
      if (round === 3) break
      const fix = await coordinator.claim(holder)
      if (fix.kind !== "fix") throw new Error(JSON.stringify(fix))
      write(dir, "src/widget.ts", `export const widget = ${round + 2}\n`)
      expect(await coordinator.report(holder, fix.id, fix.lease, "ended")).toMatchObject({ kind: "landed" })
      expect(git(dir, "ls-files", "--", "docs/T-001/gaps.md")).toBe("")
    }
    expect(await coordinator.claim(holder)).toMatchObject({ kind: "blocked", reason: "fixBudget" })
    expect((await coordinator.ready(verifier)).claimable).toEqual([])
    expect(readFileSync(join(dir, "docs/T-001/gaps.md"), "utf8")).toBe(evidence)
  } finally {
    await coordinator.close()
  }
})

test("a landed handoff advances the execute share ordinal and carries a continuation brief", async () => {
  const dir = executableProject()
  const first = await openExecutorCoordinator(dir)
  try {
    const execute = await first.claim(holder)
    if (execute.kind !== "execute") throw new Error(JSON.stringify(execute))
    write(dir, "src/widget.ts", "export const widget = 1\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nThe implementation began. Finish the second part.\n\nStatus: continue\n")
    expect(await first.report(holder, execute.id, execute.lease, "ended")).toMatchObject({ kind: "landed", continuation: true })
  } finally {
    await first.close()
  }
  const second = await openExecutorCoordinator(dir)
  try {
    const worker = { ...holder, token: "worker-2" }
    const execute = await second.claim(worker)
    if (execute.kind !== "execute") throw new Error(JSON.stringify(execute))
    expect(execute).toMatchObject({ id: "T-001 exec 2", attempt: 1 })
    expect(execute.prompt).toContain("First read docs/T-001/handoff.md")
    await second.release(worker, execute.id, execute.lease)
    const replacement = await second.claim(worker)
    if (replacement.kind !== "execute") throw new Error(JSON.stringify(replacement))
    expect(replacement).toMatchObject({ id: execute.id, attempt: 1 })
    expect(replacement.prompt).toContain("First read docs/T-001/handoff.md")
    write(dir, "src/widget.ts", "export const widget = 2\n")
    expect(await second.report(worker, replacement.id, replacement.lease, "ended")).toMatchObject({ kind: "landed" })
    expect((await second.ready(holder)).claimable).toMatchObject([{ unit: "T-001", kinds: ["verify"] }])
  } finally {
    await second.close()
  }
})

function surveyReleaseProject() {
  const dir = project()
  write(dir, ".opencode/auto/phases/survey.md", "# Survey\n\nGate: human\n\n## plan duties\n\nRead the sources.\n\n<!-- auto: eof -->\n")
  const path = phase(dir, "survey")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [x] T-001 Survey sources\n")
  write(dir, `${path}/handover.md`, PHASE_HANDOVER)
  write(dir, "docs/T-001/done.md", "# Survey sources\n")
  commitFixture(dir)
  const document = `${path}/survey.md`
  const proposal = "# Survey\n\nFork: scope — widen coverage? Recommend: keep it narrow.\n"
  write(dir, document, proposal)
  return { dir, document, proposal }
}

const releaser = { token: "person", channel: "review", delegation: ["releases"] as const }

// 0271 (0262-04's fix): the pending person items on the read surface —
// existence for every reader, question content only for question authority,
// the no-questions wait arm naming pending gate existence, answering
// unchanged.
test("ready lists the document-derived gate items alone (plans/0282)", async () => {
  const { dir } = surveyReleaseProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    // The ask channel is gone: the pending list carries the awaiting gate
    // (kind, gate, document) derived from the documents — nothing else.
    expect((await coordinator.ready(holder)).pending).toEqual([
      { kind: "gate", gate: "survey-release", document: "docs/R-01/P01-survey/survey.md" },
    ])
    // The derivation is authority-blind (the documents are the source):
    // every reader sees the same row.
    expect((await coordinator.ready({ token: "other", channel: "other" })).pending).toEqual([
      { kind: "gate", gate: "survey-release", document: "docs/R-01/P01-survey/survey.md" },
    ])
  } finally {
    await coordinator.close()
  }
})

// 0272 (0262-03's fix): the blocked settlement escalation letter — a cause
// outside the holder's permitted set auto-raises one question item through
// the standing channel (the dedup-while-pending holding across retries and
// both settlement entries), the blocked answer naming the ladder, the item
// visible on 0271's read surface for every reader with its text for
// question authority.
test("a blocked settlement outside the holder's permitted set names the person-necessary cause plainly (plans/0282)", async () => {
  const dir = executableProject()
  const base = git(dir, "rev-parse", "HEAD")
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const grant = await coordinator.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    write(dir, "src/widget.ts", "export const widget = 1\n")
    // A foreign commit moves HEAD — a cause no permitted write of the
    // holder can remedy (git ground truth, the coordinator's alone). The
    // commit carries the driver's stage grammar outside the ledger: since
    // plans/0339 the untrailered foreign commit is the person's amendment
    // class (the never-staged execute booking lands over it —
    // test/executor-head-move.test.ts), and the walk's divergence alone
    // keeps this site's refusal.
    write(dir, "foreign.txt", "person edit\n")
    git(dir, "add", "foreign.txt")
    git(dir, "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-m", "Foreign share", "-m", "Auto-Task: T-001", "-m", "Auto-Stage: exec")
    const blocked = await coordinator.report(holder, grant.id, grant.lease, "ended")
    // The ask channel is gone: no question item is raised, no store is
    // written — the plain blocked answer naming the person-necessary cause
    // is the whole surface, the round waiting until a person looks.
    const short = base.slice(0, 7)
    expect(blocked).toEqual({
      kind: "blocked", reason: "isolation", actor: "person",
      detail: `HEAD moved outside the booked share since its booked base ${short}. The commits since that base are not all person amendments (a merge, a commit carrying a driver stage trailer the ledger did not book, or a history that does not reach the base). The share commits only onto that base: set the commit(s) since aside without losing them (a branch or stash of your own), return this branch to ${short} with the share's own uncommitted edits left in place, then retry this report, and bring the set-aside commits back after the share settles — person commits belong between shares, never inside a report window. Or the person completes the unit (T-001's done.md, committed) — a booked report over a completed unit books without landing at the next wire act. The cause is outside this lease's permitted writes — a person must inspect the state; retrying cannot fix it.`,
    })
    expect(await Bun.file(join(dir, ".auto/executor-questions.json")).exists()).toBe(false)
    // 0287's held row: the booked-but-blocked settlement is the lane's own
    // answer, surfaced on the menu beside the empty claimable set.
    expect((await coordinator.ready({ ...holder, token: "worker-2" })).pending).toEqual([
      { kind: "wait", reason: "in-flight", actor: "workflow", detail: "A previous share requires settlement." },
    ])
    // The retry's replay is byte-identical (P10), through both settlement
    // entries — the report replay and a successor claim's settle.
    expect(await coordinator.report(holder, grant.id, grant.lease, "ended")).toEqual(blocked)
    const reclaimed = await coordinator.claim({ ...holder, token: "worker-2" })
    if (reclaimed.kind !== "blocked" || blocked.kind !== "blocked") throw new Error(JSON.stringify(reclaimed))
    expect(reclaimed).toEqual(blocked)
  } finally {
    await coordinator.close()
  }
})

// 0272's floor (P10) and classification boundary (P12): a cause the holder
// can remedy itself answers byte-identically — no raise, no new shape — at
// the boundary too (an out-of-scope edit outside the never-set, alone or
// mixed with a never-set path, reads replay-side; the escalation emerges
// only when the never-set is the whole residual — 0248 D5's person-resolves
// letter).
test("replayable causes keep today's blocked answer byte-identical and raise nothing", async () => {
  const dir = executableProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const grant = await coordinator.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    write(dir, "src/widget.ts", "export const widget = 1\n")
    write(dir, "src/other.ts", "export const other = 1\n")
    expect(await coordinator.report(holder, grant.id, grant.lease, "ended")).toEqual({
      kind: "blocked", reason: "isolation", actor: "executor", detail: "Resolve out-of-scope edits before replaying: src/other.ts.",
    })
    // The mixed boundary: the holder's own out-of-scope edit beside a
    // never-set path — conservative, replay-side.
    write(dir, "AGENTS.md", "person edit\n")
    expect(await coordinator.report(holder, grant.id, grant.lease, "ended")).toEqual({
      kind: "blocked", reason: "isolation", actor: "executor", detail: "Resolve out-of-scope edits before replaying: AGENTS.md, src/other.ts.",
    })
    expect(existsSync(join(dir, ".auto/executor-questions.json"))).toBe(false)
    // 0287's held row (the booked report awaiting settlement); no question
    // item is raised beside it.
    expect((await coordinator.ready(holder)).pending).toEqual([
      { kind: "wait", reason: "in-flight", actor: "workflow", detail: "A previous share requires settlement." },
    ])
    // The never-set alone is the person's remedy (0248 D5): the same cause
    // site escalates once the holder's own edit is gone.
    rmSync(join(dir, "src/other.ts"))
    // The never-set alone names the person-necessary cause — the plain
    // blocked answer (plans/0282: no raise, no store, the round waiting).
    const escalated = await coordinator.report(holder, grant.id, grant.lease, "ended")
    expect(escalated).toEqual({
      kind: "blocked", reason: "isolation", actor: "person",
      detail: "Resolve out-of-scope edits before replaying: AGENTS.md. The cause is outside this lease's permitted writes — a person must inspect the state; retrying cannot fix it.",
    })
    expect(existsSync(join(dir, ".auto/executor-questions.json"))).toBe(false)
  } finally {
    await coordinator.close()
  }
})

// 0272's closed loop at the coordinator level: blocked holder → the raised
// item → the person's answer → the world repaired by the person (the remedy
// the holder could never make) → the retry lands → the holder's next brief
// for the task carries the answer (the standing answerCursor machinery,
// 0250 — the continuation grant renders it as data).


function parkProject() {
  const dir = project()
  const path = phase(dir, "implement")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Parked task\n- [ ] T-002 Blocker\n")
  write(dir, "docs/T-001/todo.md", "# Parked task\n\nDepends: none\nTouches: src/first.ts\n")
  write(dir, "docs/T-002/todo.md", "# Blocker\n\nDepends: T-001\nTouches: src/second.ts\n")
  commitFixture(dir)
  return dir
}

for (const point of ["booked", "committed", "park-recorded"]) {
  test(`recovers a dependency park after ${point} and resumes after the blocker closes`, async () => {
    const dir = parkProject()
    const coordinator = await openExecutorCoordinator(dir)
    const first = await coordinator.claim(holder)
    await coordinator.close()
    if (first.kind !== "execute") throw new Error(JSON.stringify(first))
    write(dir, "src/first.ts", "export const first = 1\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nResume after the dependency is available.\n\nStatus: park T-002\n")
    await crashReport(dir, holder, first.id, first.lease, point)

    const recovered = await openExecutorCoordinator(dir)
    try {
      const second = await recovered.claim(holder)
      if (second.kind !== "execute") throw new Error(JSON.stringify(second))
      expect(second.unit).toBe("T-002")
      expect(await recovered.report(holder, first.id, first.lease, "ended")).toMatchObject({ kind: "landed", parked: "T-002" })
      expect(git(dir, "log", "--format=%s").split("\n").filter((subject) => subject.startsWith("T-001 park "))).toHaveLength(1)
      write(dir, "src/second.ts", "export const second = 2\n")
      expect(await recovered.report(holder, second.id, second.lease, "ended")).toMatchObject({ kind: "landed" })
      const verifier = { ...holder, token: "verifier" }
      const verify = await recovered.claim(verifier)
      if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
      write(dir, "docs/T-002/report.md", "# Verification\n\nThe blocker now exports the dependency required by the first task. The implementation is confined to its declared source file.\n\nResult: PASS\n\n<!-- auto: eof -->\n")
      expect(await recovered.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
      const resumed = await recovered.claim(holder)
      if (resumed.kind !== "execute") throw new Error(JSON.stringify(resumed))
      expect(resumed.unit).toBe("T-001")
      expect(resumed.prompt).toContain("docs/T-001/handoff.md")
      expect(resumed.prompt).toContain("T-002")
      expect(resumed.id).not.toBe(first.id)
    } finally {
      await recovered.close()
    }
  })
}

test("mutual dependency parks block further dispatch", async () => {
  const dir = parkProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    for (const [unit, blocker] of [["T-001", "T-002"], ["T-002", "T-001"]]) {
      const grant = await coordinator.claim(holder)
      if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
      expect(grant.unit).toBe(unit!)
      write(dir, `docs/${unit}/handoff.md`, `# Handoff\n\nStatus: park ${blocker}\n`)
      expect(await coordinator.report(holder, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed", parked: blocker })
    }
    expect(await coordinator.claim(holder)).toMatchObject({ kind: "blocked", reason: "mutualPark", actor: "person" })
  } finally {
    await coordinator.close()
  }
})

// 0308: the parked unit reads as a workflow wait on the menu — the row
// naming its blocker beside the blocker's own claimable work, so a
// non-claimable unit is waiting rather than absent; the person's mutual
// park stays the blocked answer, never a waiting row's meaning.
test("the menu names parked units as workflow waits (plans/0308)", async () => {
  const dir = parkProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const first = await coordinator.claim(holder)
    if (first.kind !== "execute") throw new Error(JSON.stringify(first))
    write(dir, "src/first.ts", "export const first = 1\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nStatus: park T-002\n")
    expect(await coordinator.report(holder, first.id, first.lease, "ended")).toMatchObject({ kind: "landed", parked: "T-002" })
    const menu = await coordinator.ready(holder)
    expect(menu.waiting).toEqual([{ unit: "T-001", title: "Parked task", blocker: "T-002" }])
    expect(menu.claimable).toMatchObject([{ unit: "T-002", title: "Blocker", kinds: ["execute"] }])
    expect(menu.pending).toEqual([])
  } finally {
    await coordinator.close()
  }
})

test("a dependency park cannot land before its declared artifacts exist", async () => {
  const dir = parkProject()
  const path = "docs/T-001/todo.md"
  write(dir, path, readFileSync(join(dir, path), "utf8") + "Artifacts: src/first.ts\n")
  commitFixture(dir)
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const first = await coordinator.claim(holder)
    if (first.kind !== "execute") throw new Error(JSON.stringify(first))
    const base = git(dir, "rev-parse", "HEAD")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nStatus: park T-002\n")
    expect(await coordinator.report(holder, first.id, first.lease, "ended")).toMatchObject({ kind: "blocked", reason: "commitFailed", actor: "executor" })
    expect(git(dir, "rev-parse", "HEAD")).toBe(base)
    write(dir, "src/first.ts", "export const first = 1\n")
    expect(await coordinator.report(holder, first.id, first.lease, "ended")).toMatchObject({ kind: "landed", parked: "T-002" })
  } finally {
    await coordinator.close()
  }
})

// plans/0237 D2's split of the id-outside-the-index verdicts: an id that
// exists nowhere is the session's own invention — a collect problem whose
// problem line joins the blocked detail whole; a real task of the directory
// outside this phase's index is the cross-phase planning failure — the
// person's reorder, never a throw.
test("a park naming an id that exists nowhere blocks with the invented-id collect letter (plans/0237 D2)", async () => {
  const dir = parkProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const first = await coordinator.claim(holder)
    if (first.kind !== "execute") throw new Error(JSON.stringify(first))
    write(dir, "src/first.ts", "export const first = 1\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nStatus: park T-009\n")
    expect(await coordinator.report(holder, first.id, first.lease, "ended")).toEqual({
      kind: "blocked", reason: "commitFailed", actor: "executor",
      detail: "T-009 is not a task of this target directory — no docs/T-009/todo.md or docs/T-009/done.md exists; the id was invented or mistyped. Park on a real blocker of this phase's index, or end with the honest status lines",
    })
  } finally {
    await coordinator.close()
  }
})

test("a park naming a real task outside this phase's index blocks for the person's reorder (plans/0237 D2)", async () => {
  const dir = parkProject()
  write(dir, "docs/T-009/todo.md", "# Stranger\n\nDepends: none\n\n## Scope\n\nAnother phase's task.\n")
  commitFixture(dir)
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const first = await coordinator.claim(holder)
    if (first.kind !== "execute") throw new Error(JSON.stringify(first))
    write(dir, "src/first.ts", "export const first = 1\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nStatus: park T-009\n")
    expect(await coordinator.report(holder, first.id, first.lease, "ended")).toEqual({
      kind: "blocked", reason: "commitFailed", actor: "executor",
      detail: "T-009 is outside this phase's index.",
    })
  } finally {
    await coordinator.close()
  }
})

test("the park share's commit carries the park stage's trailers and the handoff rides it", async () => {
  const dir = parkProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const first = await coordinator.claim(holder)
    if (first.kind !== "execute") throw new Error(JSON.stringify(first))
    write(dir, "src/first.ts", "export const first = 1\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nResume after the dependency is available.\n\nStatus: park T-002\n")
    expect(await coordinator.report(holder, first.id, first.lease, "ended")).toMatchObject({ kind: "landed", parked: "T-002" })
    const body = git(dir, "log", "-1", "--format=%B")
    expect(body).toContain("T-001 park Parked task")
    expect(body).toContain("Auto-Task: T-001")
    expect(body).toContain("Auto-Stage: park")
    expect(git(dir, "show", "--name-only", "--pretty=format:", "HEAD")).toContain("docs/T-001/handoff.md")
  } finally {
    await coordinator.close()
  }
})

// The release note's own fixture: the parked task and the blocker share one
// touched path, so the note's re-merge surface has an intersection to name.
function releaseNoteProject() {
  const dir = project()
  const path = phase(dir, "implement")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Parked task\n- [ ] T-002 Blocker\n")
  write(dir, "docs/T-001/todo.md", "# Parked task\n\nDepends: none\nTouches: src/first.ts, src/shared.ts\n")
  write(dir, "docs/T-002/todo.md", "# Blocker\n\nDepends: T-001\nTouches: src/second.ts, src/shared.ts\n")
  commitFixture(dir)
  return dir
}

test("the resumed park's release note names the blocker's end and the re-merge surface (plans/0096 D7)", async () => {
  const dir = releaseNoteProject()
  const coordinator = await openExecutorCoordinator(dir)
  const person = ["-c", "user.name=Person", "-c", "user.email=person@example.invalid"]
  try {
    const first = await coordinator.claim(holder)
    if (first.kind !== "execute") throw new Error(JSON.stringify(first))
    write(dir, "src/first.ts", "export const first = 1\n")
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nResume after the dependency is available.\n\nStatus: park T-002\n")
    expect(await coordinator.report(holder, first.id, first.lease, "ended")).toMatchObject({ kind: "landed", parked: "T-002" })
    const second = await coordinator.claim(holder)
    if (second.kind !== "execute") throw new Error(JSON.stringify(second))
    write(dir, "src/second.ts", "export const second = 2\n")
    write(dir, "src/shared.ts", "export const shared = 2\n")
    expect(await coordinator.report(holder, second.id, second.lease, "ended")).toMatchObject({ kind: "landed" })
    const verifier = { ...holder, token: "verifier" }
    const verify = await coordinator.claim(verifier, "T-002", "verify")
    if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    write(dir, "docs/T-002/report.md", "# Verification\n\nThe blocker's work is complete: both declared files implement it and nothing else changed.\n\nResult: PASS\n\n<!-- auto: eof -->\n")
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    // The person marks the blocker closed without completing (D16's field);
    // the amendment commits (0274's class).
    write(dir, "docs/T-002/done.md", readFileSync(join(dir, "docs/T-002/done.md"), "utf8").replace("Depends: T-001\n", "Depends: T-001\nClosed: superseded by the design change\n"))
    git(dir, "add", "-A")
    git(dir, ...person, "commit", "-m", "person: T-002 closed without completing")
    const resumed = await coordinator.claim(holder)
    if (resumed.kind !== "execute") throw new Error(JSON.stringify(resumed))
    expect(resumed.unit).toBe("T-001")
    // The note names the blocker, how it ended and the re-merge surface —
    // only the touched file (the blocker's own scope writes are not this
    // task's re-reads).
    expect(resumed.prompt).toContain("Release note — this task parked on T-002")
    expect(resumed.prompt).toContain("closed without completing (superseded by the design change)")
    expect(resumed.prompt).toContain("- src/shared.ts")
    expect(resumed.prompt).not.toContain("- src/second.ts")
  } finally {
    await coordinator.close()
  }
})

test("parallel projects keep simultaneous leases, renewal and settled replay isolated", async () => {
  const firstDir = executableProject()
  const secondDir = executableProject()
  let clock = Date.now()
  const first = await openExecutorCoordinator(firstDir, { now: () => clock })
  const second = await openExecutorCoordinator(secondDir, { now: () => clock })
  try {
    const [left, right, overlap] = await Promise.all([
      first.claim(holder), second.claim(holder), first.claim({ ...holder, channel: "other" }),
    ])
    if (left.kind !== "execute" || right.kind !== "execute") throw new Error(JSON.stringify({ left, right, overlap }))
    expect(overlap).toMatchObject({ kind: "wait", reason: "lease-held" })
    const leftKey = { step: left.id, lease: left.lease }
    const rightKey = { step: right.id, lease: right.lease }
    clock += 5_000
    await expect(second.heartbeat(holder, [leftKey, rightKey])).rejects.toThrow()
    expect((await second.ready(holder)).leases).toMatchObject([{ ...rightKey, deadline: right.deadline }])
    write(firstDir, "src/widget.ts", "export const widget = 1\n")
    write(secondDir, "src/widget.ts", "export const widget = 2\n")
    const receipt = await first.report(holder, left.id, left.lease, "ended")
    expect(receipt).toMatchObject({ kind: "landed" })
    expect(await first.report(holder, left.id, left.lease, "ended")).toEqual(receipt)
    expect((await second.heartbeat(holder, [rightKey])).leases).toMatchObject([{ ...rightKey, deadline: right.deadline + 5_000 }])
    expect(git(secondDir, "status", "--porcelain", "--", "src/widget.ts")).toBe("?? src/widget.ts\n")
    expect(git(firstDir, "show", "HEAD:src/widget.ts")).toBe("export const widget = 1\n")
  } finally {
    await Promise.all([first.close(), second.close()])
  }
})

function docLeaseProject() {
  const dir = project()
  const path = phase(dir, "implement")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 First\n- [ ] T-002 Second\n- [ ] T-003 Overlap\n- [ ] T-004 Dependent\n- [ ] T-005 Code\n")
  write(dir, "docs/T-001/todo.md", "# First\n\nTouches: docs/first.md\n")
  write(dir, "docs/T-002/todo.md", "# Second\n\nDepends: none\nTouches: docs/second.md\n")
  write(dir, "docs/T-003/todo.md", "# Overlap\n\nDepends: none\nTouches: docs/T-001/notes.md\n")
  write(dir, "docs/T-004/todo.md", "# Dependent\n\nDepends: T-001\nTouches: docs/dependent.md\n")
  write(dir, "docs/T-005/todo.md", "# Code\n\nDepends: none\nTouches: src/code.ts\n")
  commitFixture(dir)
  return dir
}

const secondWorker = { token: "worker-2", channel: "child-2" }
const verifier = { token: "verifier", channel: "verify-doc" }
const docPass = "# Verification\n\nInspected the documentation changes and confirmed they match the task.\n\nResult: PASS\n\n<!-- auto: eof -->\n"

test("same-tree documentation leases reserve effective scopes and land only their own changes", async () => {
  const dir = docLeaseProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    expect((await coordinator.ready(holder)).claimable.map(({ unit }) => unit)).toEqual(["T-001", "T-002", "T-003"])
    const first = await coordinator.claim(holder, "T-001", "execute")
    if (first.kind !== "execute") throw new Error(JSON.stringify(first))
    write(dir, "docs/first.md", "# First\n")
    expect(await coordinator.claim(secondWorker, "T-003", "execute")).toMatchObject({ kind: "wait", reason: "lease-held" })
    expect(await coordinator.claim(secondWorker, "T-004", "execute")).toMatchObject({ kind: "wait" })
    expect(await coordinator.claim(secondWorker, "T-005", "execute")).toMatchObject({ kind: "wait" })
    const second = await coordinator.claim(secondWorker, "T-002", "execute")
    if (second.kind !== "execute") throw new Error(JSON.stringify(second))
    expect(second.workspace).toBe(first.workspace)
    expect(await coordinator.brief(holder, "T-001")).toEqual(first)
    write(dir, "docs/second.md", "# Second\n")
    const share = await coordinator.report(holder, first.id, first.lease, "ended")
    expect(share).toMatchObject({ kind: "landed" })
    expect(git(dir, "diff-tree", "--no-commit-id", "--name-only", "-r", "HEAD")).toBe("docs/first.md\n")
    expect(git(dir, "status", "--porcelain", "--", "docs/second.md")).toBe("?? docs/second.md\n")
    const settledShare = await coordinator.claim(holder, "T-001", "verify")
    if (settledShare.kind !== "settled" || share.kind !== "landed") throw new Error(JSON.stringify(settledShare))
    expect(settledShare.commit).toBe(share.commit)
    const verify = await coordinator.claim(verifier, "T-001", "verify")
    if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    write(dir, "docs/T-001/report.md", docPass)
    const closed = await coordinator.report(verifier, verify.id, verify.lease, "ended")
    expect(closed).toMatchObject({ kind: "landed", verdict: "pass" })
    expect(closed.kind === "landed" && typeof closed.closeCommit).toBe("string")
    expect(git(dir, "status", "--porcelain", "--", "docs/second.md")).toBe("?? docs/second.md\n")
    const other = await coordinator.report(secondWorker, second.id, second.lease, "ended")
    expect(other).toMatchObject({ kind: "landed" })
    expect(git(dir, "diff-tree", "--no-commit-id", "--name-only", "-r", "HEAD")).toBe("docs/second.md\n")
    expect(await coordinator.report(secondWorker, second.id, second.lease, "ended")).toEqual(other)
    expect((await coordinator.ready(holder)).claimable.map(({ unit }) => unit)).toContain("T-004")
  } finally {
    await coordinator.close()
  }
})

test("same-tree takeover fences stale reports across restart and preserves sibling dirt", async () => {
  const dir = docLeaseProject()
  let at = 1000
  const now = () => at
  let coordinator = await openExecutorCoordinator(dir, { now })
  try {
    const first = await coordinator.claim(holder, "T-001", "execute")
    if (first.kind !== "execute") throw new Error(JSON.stringify(first))
    at += 10_000
    const second = await coordinator.claim(secondWorker, "T-002", "execute")
    if (second.kind !== "execute") throw new Error(JSON.stringify(second))
    write(dir, "docs/first.md", "# First before takeover\n")
    write(dir, "docs/second.md", "# Second\n")
    at = first.deadline
    await coordinator.close()
    coordinator = await openExecutorCoordinator(dir, { now })
    const replacement = await coordinator.claim(verifier, "T-001", "execute")
    if (replacement.kind !== "execute") throw new Error(JSON.stringify(replacement))
    expect(replacement.attempt).toBe(2)
    expect(await coordinator.report(holder, first.id, first.lease, "ended")).toMatchObject({ kind: "wait", reason: "lease-held" })
    expect(git(dir, "status", "--porcelain", "--", "docs/first.md", "docs/second.md")).toBe("?? docs/first.md\n?? docs/second.md\n")
    expect(await coordinator.report(secondWorker, second.id, second.lease, "ended")).toMatchObject({ kind: "landed" })
    expect(await coordinator.report(verifier, replacement.id, replacement.lease, "ended")).toMatchObject({ kind: "landed" })
    expect(git(dir, "diff-tree", "--no-commit-id", "--name-only", "-r", "HEAD")).toBe("docs/first.md\n")
  } finally {
    await coordinator.close()
  }
})

test("same-tree reports refuse unreserved dirt and staged sibling paths", async () => {
  const dir = docLeaseProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const first = await coordinator.claim(holder, "T-001")
    const second = await coordinator.claim(secondWorker, "T-002")
    if (first.kind !== "execute" || second.kind !== "execute") throw new Error(JSON.stringify({ first, second }))
    write(dir, "docs/first.md", "# First\n")
    write(dir, "docs/second.md", "# Second\n")
    write(dir, "docs/unowned.md", "# Unowned\n")
    const before = git(dir, "rev-parse", "HEAD")
    expect(await coordinator.report(holder, first.id, first.lease, "ended")).toMatchObject({ kind: "blocked", detail: expect.stringContaining("docs/unowned.md") })
    rmSync(join(dir, "docs/unowned.md"))
    git(dir, "add", "--", "docs/second.md")
    expect(await coordinator.report(holder, first.id, first.lease, "ended")).toMatchObject({ kind: "blocked", detail: expect.stringContaining("docs/second.md") })
    expect(git(dir, "rev-parse", "HEAD")).toBe(before)
    git(dir, "restore", "--staged", "--", "docs/second.md")
    expect(await coordinator.report(holder, first.id, first.lease, "ended")).toMatchObject({ kind: "landed" })
    expect(git(dir, "status", "--porcelain", "--", "docs/second.md")).toBe("?? docs/second.md\n")
  } finally {
    await coordinator.close()
  }
})

test("same-tree settlement replay proves the booked parent after a sibling share", async () => {
  const dir = docLeaseProject()
  const coordinator = await openExecutorCoordinator(dir)
  const first = await coordinator.claim(holder, "T-001")
  const second = await coordinator.claim(secondWorker, "T-002")
  if (first.kind !== "execute" || second.kind !== "execute") throw new Error(JSON.stringify({ first, second }))
  write(dir, "docs/first.md", "# First\n")
  write(dir, "docs/second.md", "# Second\n")
  const firstShare = await coordinator.report(holder, first.id, first.lease, "ended")
  if (firstShare.kind !== "landed") throw new Error(JSON.stringify(firstShare))
  await coordinator.close()
  await crashReport(dir, secondWorker, second.id, second.lease, "committed")
  const recovered = await openExecutorCoordinator(dir)
  try {
    const secondShare = await recovered.report(secondWorker, second.id, second.lease, "ended")
    expect(secondShare).toMatchObject({ kind: "landed" })
    expect(await recovered.report(secondWorker, second.id, second.lease, "ended")).toEqual(secondShare)
    expect(git(dir, "rev-parse", "HEAD^").trim()).toBe(firstShare.commit)
    expect(git(dir, "log", "-1", "--format=%s", "HEAD").trim()).toBe(second.id)
  } finally {
    await recovered.close()
  }
})

// 0274 (0264-03's fix), the same-tree arm: a person amendment on main
// between sibling shares — the commit the settlement's walk and the
// verification walk both read as terminal divergence before the class.
test("a person amendment between same-tree shares passes the settlement and verification walks", async () => {
  const dir = docLeaseProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const first = await coordinator.claim(holder, "T-001")
    const second = await coordinator.claim(secondWorker, "T-002")
    if (first.kind !== "execute" || second.kind !== "execute") throw new Error(JSON.stringify({ first, second }))
    write(dir, "docs/first.md", "# First\n")
    write(dir, "docs/second.md", "# Second\n")
    const firstShare = await coordinator.report(holder, first.id, first.lease, "ended")
    if (firstShare.kind !== "landed") throw new Error(JSON.stringify(firstShare))
    write(dir, "housekeeping.md", "person note\n")
    git(dir, "add", "housekeeping.md")
    git(dir, "-c", "user.name=Person", "-c", "user.email=person@example.invalid", "commit", "-m", "Person housekeeping between shares")
    const amendment = git(dir, "rev-parse", "HEAD").trim()
    // The sibling settlement re-bases over the amendment (its booked parent
    // walks past it), and its share lands on top.
    const secondShare = await coordinator.report(secondWorker, second.id, second.lease, "ended")
    expect(secondShare).toMatchObject({ kind: "landed" })
    expect(git(dir, "rev-parse", "HEAD^").trim()).toBe(amendment)
    expect(git(dir, "log", "-1", "--format=%s", "HEAD").trim()).toBe(second.id)
    // Verification over the amended chain proceeds (the producer walk passes
    // the amendment and the sibling's booked share) and closes the unit.
    const verify = await coordinator.claim(verifier, "T-001", "verify")
    if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    write(dir, "docs/T-001/report.md", docPass)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    expect(readFileSync(join(dir, "housekeeping.md"), "utf8")).toBe("person note\n")
    expect(git(dir, "status", "--porcelain", "--", "docs", "housekeeping.md")).toBe("")
  } finally {
    await coordinator.close()
  }
})

test("an explicitly targeted code task keeps serial ownership until it settles", async () => {
  const dir = docLeaseProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const code = await coordinator.claim(holder, "T-005", "execute")
    if (code.kind !== "execute") throw new Error(JSON.stringify(code))
    expect(await coordinator.claim(secondWorker, "T-001", "execute")).toMatchObject({ kind: "wait", reason: "lease-held" })
    write(dir, "src/code.ts", "export const code = 1\n")
    expect(await coordinator.report(holder, code.id, code.lease, "ended")).toMatchObject({ kind: "landed" })
    const verify = await coordinator.claim(verifier, "T-005", "verify")
    if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    write(dir, "docs/T-005/report.md", docPass)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    expect(await coordinator.claim(secondWorker, "T-001", "execute")).toMatchObject({ kind: "execute", unit: "T-001" })
  } finally {
    await coordinator.close()
  }
})

// The 0257-02 reproduction shape: a document-deliverable task — its `Touches:`
// declaring its own document surfaces (a register under docs/T-001/, receipts
// under docs/T-001/testhands/, an evidence doc under a sibling task's
// directory) — which the freeform-only role gate could never settle (0259
// serves what 0248 D5's scope-based permitted set always ruled).
function docDeliverableProject() {
  const dir = project()
  const path = phase(dir, "implement")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Record the register\n- [ ] T-002 Sibling\n")
  write(dir, "docs/T-001/todo.md", "# Record the register\n\nDepends: none\nTouches: docs/T-001/register.md, docs/T-001/testhands/lane.md, docs/T-002/evidence.md\n\n## Scope\n\nWrite the register and its receipts.\n")
  write(dir, "docs/T-002/todo.md", "# Sibling\n\nDepends: none\nTouches: docs/T-002/own.md\n")
  commitFixture(dir)
  return dir
}

test("a document-deliverable task settles its declared artifact-role writes and closes", async () => {
  const dir = docDeliverableProject()
  const base = git(dir, "rev-parse", "HEAD").trim()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const grant = await coordinator.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    // The evidence declaration overlaps the sibling's own directory, so its
    // reservation waits until this unit settles (0253's disjointness).
    expect(await coordinator.claim(secondWorker, "T-002", "execute")).toMatchObject({ kind: "wait", reason: "lease-held" })
    write(dir, "docs/T-001/register.md", "# Register\n\n<!-- auto: eof -->\n")
    write(dir, "docs/T-001/testhands/lane.md", "# Receipt\n\n<!-- auto: eof -->\n")
    write(dir, "docs/T-002/evidence.md", "# Evidence\n\n<!-- auto: eof -->\n")
    // The widening is scope-bounded: an out-of-scope artifact-role path still fences.
    write(dir, "docs/T-009/stray.md", "# Stray\n")
    expect(await coordinator.report(holder, grant.id, grant.lease, "ended")).toMatchObject({
      kind: "blocked", reason: "isolation", detail: expect.stringContaining("docs/T-009/stray.md"),
    })
    rmSync(join(dir, "docs/T-009"), { recursive: true, force: true })
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nThe register and its receipts are written.\n\nStatus: done\n")
    expect(await coordinator.report(holder, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    expect(git(dir, "diff-tree", "--no-commit-id", "--name-only", "-r", "HEAD").trim().split("\n").sort()).toEqual([
      "docs/T-001/handoff.md", "docs/T-001/register.md", "docs/T-001/testhands/lane.md", "docs/T-002/evidence.md",
    ])
    expect(git(dir, "rev-list", "--count", `${base}..HEAD`).trim()).toBe("1")

    const verify = await coordinator.claim(verifier, "T-001", "verify")
    if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    write(dir, "docs/T-001/report.md", docPass)
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "pass" })
    expect(git(dir, "ls-files", "--", "docs/T-001/done.md").trim()).toBe("docs/T-001/done.md")
    expect(await coordinator.claim(secondWorker, "T-002", "execute")).toMatchObject({ kind: "execute", unit: "T-002" })
  } finally {
    await coordinator.close()
  }
})

function undeclaredProject() {
  const dir = project()
  const path = phase(dir, "implement")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Undeclared work\n")
  write(dir, "docs/T-001/todo.md", "# Undeclared work\n\n## Scope\n\nNo declared surfaces.\n")
  commitFixture(dir)
  return dir
}

test("an undeclared unit keeps the freeform-only serial floor over process-tree paths", async () => {
  const dir = undeclaredProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const grant = await coordinator.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    write(dir, "src/anywhere.ts", "export const free = 1\n")
    write(dir, "docs/notes-free.md", "# A freeform docs path\n")
    write(dir, "docs/T-001/context.md", "# A process-tree artifact\n")
    const blocked = await coordinator.report(holder, grant.id, grant.lease, "ended")
    if (blocked.kind !== "blocked") throw new Error(JSON.stringify(blocked))
    expect(blocked.detail).toContain("docs/T-001/context.md")
    expect(blocked.detail).not.toContain("docs/notes-free.md")
    rmSync(join(dir, "docs/T-001/context.md"))
    expect(await coordinator.report(holder, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    expect(git(dir, "diff-tree", "--no-commit-id", "--name-only", "-r", "HEAD").trim().split("\n").sort()).toEqual([
      "docs/notes-free.md", "src/anywhere.ts",
    ])
  } finally {
    await coordinator.close()
  }
})

// A scope that declares all of docs/ (the widest document deliverable): the
// never-list's docs members must stay fenced even inside it (0246 D4 i).
function wideDocsProject() {
  const dir = project()
  const path = phase(dir, "implement")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Write the corpus\n- [ ] T-002 Neighbor\n")
  write(dir, "docs/T-001/todo.md", "# Write the corpus\n\nDepends: none\nTouches: docs/\n\n## Scope\n\nEverything under docs is the deliverable.\n")
  write(dir, "docs/T-002/todo.md", "# Neighbor\n\nDepends: none\nTouches: src/neighbor.ts\n")
  commitFixture(dir)
  return dir
}

test("driver-exclusive docs surfaces stay fenced inside a scope that declares them", async () => {
  const dir = wideDocsProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const grant = await coordinator.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    write(dir, "docs/T-001/register.md", "# Register\n\n<!-- auto: eof -->\n")
    write(dir, "docs/T-002/todo.md", "# Forged unit state\n")
    write(dir, "docs/R-01/phases.md", "# Forged ledger\n")
    write(dir, "docs/R-01/P01-implement/tasks.md", "# Forged index\n")
    write(dir, "docs/T-001/subtasks.md", "# Forged checklist\n")
    const blocked = await coordinator.report(holder, grant.id, grant.lease, "ended")
    if (blocked.kind !== "blocked") throw new Error(JSON.stringify(blocked))
    for (const refused of ["docs/T-002/todo.md", "docs/R-01/phases.md", "docs/R-01/P01-implement/tasks.md", "docs/T-001/subtasks.md"]) {
      expect(blocked.detail).toContain(refused)
    }
    expect(blocked.detail).not.toContain("docs/T-001/register.md")
    git(dir, "checkout", "--", "docs/T-002/todo.md", "docs/R-01/phases.md", "docs/R-01/P01-implement/tasks.md")
    rmSync(join(dir, "docs/T-001/subtasks.md"))
    write(dir, "docs/T-001/handoff.md", "# Handoff\n\nThe corpus register is written.\n\nStatus: done\n")
    expect(await coordinator.report(holder, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    expect(git(dir, "diff-tree", "--no-commit-id", "--name-only", "-r", "HEAD").trim().split("\n").sort()).toEqual([
      "docs/T-001/handoff.md", "docs/T-001/register.md",
    ])
  } finally {
    await coordinator.close()
  }
})

// plans/0319 Stage A2 (plans/0323): the policy read and the render gate
// answer the person instead of throwing. Before, a pack failing its nested
// grammar threw at the first render and a charter violation at the grant's
// derivation — a plain error and a PromptGuaranteeError the worker's
// catch-all turned into a 500 nobody could act on. The config read already
// answered `blocked` `config` for the pack's file grammar; these are the two
// halves it left.
function packProject(packs: Record<string, string>, config: Record<string, unknown> = {}) {
  const dir = project()
  const path = phase(dir, "implement")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Implement widget\n")
  write(dir, "docs/T-001/todo.md", "# Implement widget\n\nDepends: none\nTouches: src/widget.ts\n\n## Scope\n\nImplement the widget.\n")
  for (const [name, text] of Object.entries(packs)) write(dir, `.opencode/auto/intents/${name}.md`, text)
  if (Object.keys(config).length) write(dir, CONFIG_FILE, JSON.stringify({ ...config }))
  commitFixture(dir)
  return dir
}

const GUARANTEES = (asserts: string) => `# project\n\n## guarantees\n\n### asserts\n\n${asserts}`
const LANES = (cost: string) => ["# project", "", "## quality", "", "### test-lanes", "", "lint:", "Command: bun test", `Cost: ${cost}`, "Surfaces: src", "Exclusive: no", ""].join("\n")

test("a pack failing its grammar answers the blocked config step at the policy read — the claim and the menu row, never a thrown error (plans/0319 Stage A2)", async () => {
  const cases: Array<[string, Record<string, string>, Record<string, unknown>, RegExp]> = [
    ["a malformed asserts line", { project: GUARANTEES("whole: definitely maybe\n") }, { intent: "project" }, /intent pack "project" has a malformed asserts line: whole: definitely maybe/],
    ["an assert on the retired verifier", { project: GUARANTEES('plan-verify: must "boundary"\n') }, { intent: "project" }, /intent pack "project" asserts on retired template "plan-verify".*run sync.*remove the plan-verify assertions.*keep the verify-plan charter headings/],
    ["an assert on a template no render makes", { project: GUARANTEES('deploy: must "boundary"\n') }, { intent: "project" }, /intent pack "project" asserts on unknown template "deploy"/],
    ["an assert's unknown phase qualifier", { project: GUARANTEES('whole(spec-read): must "boundary"\n') }, { intent: "project" }, /asserts on template "whole" with an unknown phase qualifier "spec-read"/],
    ["a misspelled verify-plan key", { project: "# project\n\n## guarantees\n\n### verify-plan-tests\n\nCharter.\n" }, { intent: "project" }, /intent pack "project" declares "### verify-plan-tests"/],
    ["a malformed test-lane row", { project: LANES("sometimes") }, { intent: "project" }, /test-lanes suite "lint" Cost must be cheap, anchor or regression/],
    // The file grammar of a pack the config read never loads: the default
    // pack is selected, so validateProjectConfig reads no pack, and the
    // overlay's malformed neighbour surfaced at the first facts build.
    ["a malformed pack beside the selected default", { project: GUARANTEES('whole: must "responsible for the whole task"\n'), broken: "# broken\n\n## nonsense\n\nx\n" }, {}, /intent pack broken\.md has unknown section "## nonsense"/],
  ]
  for (const [name, packs, config, detail] of cases) {
    const dir = packProject(packs, config)
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const claim = await coordinator.claim(holder)
      expect(claim, name).toMatchObject({ kind: "blocked", reason: "config", actor: "person", detail: expect.stringMatching(detail) })
      if (claim.kind !== "blocked") throw new Error(JSON.stringify(claim))
      const menu = await coordinator.ready(holder)
      expect(menu.claimable, name).toEqual([])
      expect(menu.pending, name).toEqual([{ kind: "blocked", reason: "config", actor: "person", detail: claim.detail }])
    } finally {
      await coordinator.close()
    }
  }
})

test("a clean project pack is refused nothing: the claim renders its grant, the pack's lane table and asserts holding in it (plans/0319 Stage A2)", async () => {
  const pack = [LANES("cheap").trimEnd(), "", "## guarantees", "", "### asserts", "", 'whole: must "responsible for the whole task"', 'whole: must-not "Clean-room boundary"', ""].join("\n")
  const dir = packProject({ project: pack }, { intent: "project" })
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const grant = await coordinator.claim(holder)
    expect(grant).toMatchObject({ kind: "execute", unit: "T-001" })
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    expect(grant.prompt).toContain("- lint (cheap): `bun test` — surfaces: src")
  } finally {
    await coordinator.close()
  }
})

test("a composed prompt the active pack's charter refuses answers the blocked config step — never a thrown error (plans/0319 Stage A2)", async () => {
  // A cleanroom pack under the migrate mode: the composition the census
  // measures as refused for every whole render (plans/0322). The config is
  // valid — the pack loads, the mode is registered — so the refusal is the
  // render gate's, at the grant's own derivation.
  const phases = "survey,spec-read,design,implement,test,audit"
  const dir = project()
  write(dir, CONFIG_FILE, JSON.stringify({ intent: "cleanroom", mode: "migrate", phases }))
  await materializeIntentBundle(dir, parseIntentBundle((await resolveIntentBundle("cleanroom"))!))
  const path = phase(dir, "implement")
  write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Implement widget\n")
  write(dir, "docs/T-001/todo.md", "# Implement widget\n\nDepends: none\nTouches: src/widget.ts\n\n## Scope\n\nImplement the widget.\n")
  commitFixture(dir)
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const claim = await coordinator.claim(holder)
    if (claim.kind !== "blocked") throw new Error(JSON.stringify(claim))
    expect(claim.reason).toBe("config")
    expect(claim.actor).toBe("person")
    expect(claim.detail).toContain('the active intent pack "cleanroom" guarantees this prompt and it failed: whole must contain')
    // The remedy teaches the person's move (P8).
    expect(claim.detail).toContain("Restore or move the text the assert anchors on")
    expect((await coordinator.ready(holder)).claimable).toEqual([])
    // Nothing was booked: the composition holds once the person selects the
    // pack's own mode, and the same claim renders its grant.
    write(dir, CONFIG_FILE, JSON.stringify({ intent: "cleanroom", mode: "cleanroom", phases }))
    commitFixture(dir)
    expect(await coordinator.claim(holder)).toMatchObject({ kind: "execute", unit: "T-001", attempt: 1 })
  } finally {
    await coordinator.close()
  }
})

// A project over a standing floor formulation unit (the synthesize tests'
// fixture shape): the phase's unit of the named type constructed through the
// core's own path under a charter pack — the asserts lines the test names
// beside the charter, none for the pack that refuses nothing. `declare`
// writes a project phase type before the construction reads it.
const floorPack = (asserts: string) => [
  "# verify",
  "",
  "## acceptance",
  "",
  "### result-line",
  "",
  "Write it in every report: `Result: PASS` means every acceptance criterion was observed to pass.",
  "",
  "## guarantees",
  "",
  ...(asserts ? ["### asserts", "", asserts, ""] : []),
  "### verify-plan",
  "",
  "The charter bar the plan must serve: every obligation the sources name becomes a planned task or an explicit deferral.",
  "",
].join("\n")
async function floorProject(asserts: string, type = "implement", declare?: (dir: string) => void) {
  const dir = project()
  write(dir, ".gitignore", ".auto/\ntmp/\n")
  write(dir, CONFIG_FILE, JSON.stringify({ intent: "verify" }))
  write(dir, ".opencode/auto/intents/verify.md", floorPack(asserts))
  declare?.(dir)
  const path = phase(dir, type)
  write(dir, `${path}/plan-input.md`, "Reimplement the widget from the specification alone.\n")
  commitFixture(dir)
  const entry = loadPhaseTypes(dir).find((entry) => entry.type === type)!
  const landed = await constructFormulation(dir, { round: "R-01", id: "P01", type, entry, dir: `docs/R-01/P01-${type}` }, {
    goal: "Formulate the complete task plan.",
    scope: "The planning input, the round brief and the prior phases' handovers.",
    acceptance: "Every obligation the Scope's inputs name is covered by a planned task.",
  })
  if (landed.type !== "constructed") throw new Error(JSON.stringify(landed))
  return dir
}

test("a floor the active pack's charter refuses answers the blocked config step at the snapshot read — the claim and the menu, never a thrown error; a live lease stands over it (plans/0319 Stage A2)", async () => {
  // The snapshot read renders too: with a formulation unit standing, the
  // synthesize assembly derives the floor todo at every read, and the pack's
  // asserts judge that composition — here a `phase-plan` literal no floor
  // carries. Every wire act reads the snapshot, so the refusal is the step.
  const literal = "ZZZ-a-literal-no-floor-render-carries"
  const dir = await floorProject("")
  const coordinator = await openExecutorCoordinator(dir)
  try {
    // The floor a clean charter derives: the synthesize grant over it.
    const grant = await coordinator.claim(holder)
    if (grant.kind !== "synthesize") throw new Error(JSON.stringify(grant))
    write(dir, ".opencode/auto/intents/verify.md", floorPack(`phase-plan: must "${literal}"`))
    commitFixture(dir)
    // The lease taken before the refusal stands (P20): its holder's menu and
    // heartbeat read the lease alone, the refusal dropped by the lease arm.
    expect(await coordinator.ready(holder)).toMatchObject({ claimable: [], pending: [] })
    expect(await coordinator.heartbeat(holder, [{ step: grant.id, lease: grant.lease }])).toMatchObject({ leases: [{ step: grant.id, lease: grant.lease }] })
    await coordinator.release(holder, grant.id, grant.lease)
    // Released, the fresh claimant reads the step.
    const claim = await coordinator.claim(secondWorker)
    if (claim.kind !== "blocked") throw new Error(JSON.stringify(claim))
    expect(claim.reason).toBe("config")
    expect(claim.actor).toBe("person")
    expect(claim.detail).toContain(`the active intent pack "verify" guarantees this prompt and it failed: phase-plan must contain "${literal}"`)
    expect(claim.detail).toContain("Restore or move the text the assert anchors on")
    const menu = await coordinator.ready(secondWorker)
    expect(menu.leases).toEqual([])
    expect(menu.pending).toEqual([{ kind: "blocked", reason: "config", actor: "person", detail: claim.detail }])
  } finally {
    await coordinator.close()
  }
})

test("a tag the template engine cannot read in the project's declared text answers the blocked config step — never a thrown error; any other throw still flies (plans/0319 Stage A2)", async () => {
  // Pack text, mode files and a project phase type's duties are template
  // text under one license (src/prompt.ts, intentText). A fault in one
  // surfaces at the render; on the executor path it is the person's step,
  // whatever declared surface carries it.
  const fault = "{{#if nothingClosesThis}}"
  const unclosed = /unclosed \{\{#if nothingClosesThis\}\}/
  const cases: Array<[string, () => string | Promise<string>, RegExp]> = [
    ["an intent pack body", () => packProject({ project: `# project\n\n## guarantees\n\n### precedence\n\n${fault}the intent charter outranks the task.\n` }, { intent: "project" }), unclosed],
    ["an intent pack body's partial the library lacks", () => packProject({ project: "# project\n\n## guarantees\n\n### precedence\n\n{{> no-such-partial}}\n" }, { intent: "project" }), /unknown prompt partial: no-such-partial/],
    ["the selected mode's notes", () => {
      const dir = packProject({}, { mode: "strict" })
      write(dir, ".opencode/auto/modes/strict.md", `# strict\n\n## init\nPlan it.\n\n## exec\nStrict notes:\n- ${fault}notes\n`)
      commitFixture(dir)
      return dir
    }, unclosed],
    // A project phase type's duties reach the executor through the floor
    // todo: constructed under the clean text, then the type file edited.
    ["a project phase type's duties", async () => {
      const file = ".opencode/auto/phases/probe.md"
      const dir = await floorProject("", "probe", (dir) => write(dir, file, "# Probe\n\n## plan duties\n\nPlan the probe.\n\n<!-- auto: eof -->\n"))
      write(dir, file, `# Probe\n\n## plan duties\n\nPlan the probe. ${fault}\n\n<!-- auto: eof -->\n`)
      commitFixture(dir)
      return dir
    }, unclosed],
  ]
  for (const [name, build, detail] of cases) {
    const dir = await build()
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const claim = await coordinator.claim(holder)
      if (claim.kind !== "blocked") throw new Error(`${name}: ${JSON.stringify(claim)}`)
      expect(claim.reason, name).toBe("config")
      expect(claim.actor, name).toBe("person")
      expect(claim.detail, name).toMatch(detail)
      expect(claim.detail, name).toContain("the fault is in text the project declares")
      const menu = await coordinator.ready(holder)
      expect(menu.claimable, name).toEqual([])
      expect(menu.pending, name).toEqual([{ kind: "blocked", reason: "config", actor: "person", detail: claim.detail }])
    } finally {
      await coordinator.close()
    }
  }
  // The boundary (P12): a throw that is neither the gate's nor the engine's
  // is not a configuration and still flies — here the phase index's own
  // grammar, read at the snapshot.
  const broken = project()
  write(broken, "docs/R-01/phases.md", "garbage\n\n- nope\n")
  commitFixture(broken)
  await expect(readExecutorPreview(broken)).rejects.toThrow("phase index docs/R-01/phases.md is invalid")
})

test("a doc lane's execute and verify grants carry the concurrency clause, and no other route does (plans/0099 D11; plans/0319 Stage A2)", async () => {
  // The fact the push path threaded from a unit's dispatch
  // (runDocUnit → runTask, plans/0099 stage D) retired with that path
  // (plans/0315); the executor's scoped route over a documentation-scoped
  // unit is the lane, and the fence it teaches is the declared Touches.
  const dir = docLeaseProject()
  const coordinator = await openExecutorCoordinator(dir)
  const clause = "Sibling doc units run beside you in this tree"
  try {
    const execute = await coordinator.claim(holder, "T-001", "execute")
    if (execute.kind !== "execute") throw new Error(JSON.stringify(execute))
    expect(execute.prompt).toContain(`${clause}: write only inside your declared \`Touches\``)
    // A sibling holds the same tree under the same fence.
    const beside = await coordinator.claim(secondWorker, "T-002", "execute")
    if (beside.kind !== "execute") throw new Error(JSON.stringify(beside))
    expect(beside.workspace).toBe(execute.workspace)
    expect(beside.prompt).toContain(clause)
    write(dir, "docs/first.md", "# First\n")
    expect(await coordinator.report(holder, execute.id, execute.lease, "ended")).toMatchObject({ kind: "landed" })
    const verify = await coordinator.claim(verifier, "T-001", "verify")
    if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    expect(verify.prompt).toContain(`${clause}: write only inside this task's declared \`Touches\``)
    write(dir, "docs/T-001/gaps.md", "# Verification\n\n## Gaps\n\n### Gap 1 — Complete the first document\n\nResult: FAIL the document is a stub\n")
    expect(await coordinator.report(verifier, verify.id, verify.lease, "ended")).toMatchObject({ kind: "landed", verdict: "fail" })
    // The fix grant carries no such clause: the push path fed the fact to
    // the execute and the wrap-up renders alone, and fix.md has none.
    const fix = await coordinator.claim({ ...holder, token: "fixer", channel: "fix-doc" }, "T-001", "fix")
    if (fix.kind !== "fix") throw new Error(JSON.stringify(fix))
    expect(fix.prompt).not.toContain(clause)
  } finally {
    await coordinator.close()
  }
  // The serial route and a worktree lane carry no such clause (whole.md and
  // wrapup.md bind it under the fact alone).
  const serial = await openExecutorCoordinator(executableProject())
  try {
    const grant = await serial.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    expect(grant.prompt).not.toContain(clause)
  } finally {
    await serial.close()
  }
  const lane = project()
  write(lane, CONFIG_FILE, JSON.stringify({ treeLanes: "on" }))
  const path = phase(lane, "implement")
  write(lane, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-001 Implement widget\n")
  write(lane, "docs/T-001/todo.md", "# Implement widget\n\nDepends: none\nTouches: src/widget.ts\n\n## Scope\n\nImplement the widget.\n")
  commitFixture(lane)
  const laned = await openExecutorCoordinator(lane)
  try {
    const grant = await laned.claim(holder, "T-001", "execute")
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    expect(grant.workspace).not.toBe(lane)
    expect(grant.prompt).not.toContain(clause)
  } finally {
    await laned.close()
  }
  // The fact is the lane's, not the declaration's: the same doc-eligible unit
  // over a route that is not a same-tree scoped lease carries no clause. A
  // unit holding a worktree reservation keeps it whatever its declaration
  // becomes, and the coordinator reads the lane kind off the reservation: a
  // unit the person re-declares doc-eligible mid-lease keeps its worktree
  // lane's verify grant.
  const declared = docLeaseProject()
  const unscoped = await readExecutorPreview(declared, undefined, { task: "T-001", scoped: false })
  if (unscoped.kind !== "execute") throw new Error(JSON.stringify(unscoped))
  expect(unscoped.prompt).not.toContain(clause)
  expect(await readExecutorPreview(declared, undefined, { task: "T-001", scoped: true })).toMatchObject({ kind: "execute", prompt: expect.stringContaining(clause) })
  const relane = project()
  // The ignore set init writes: the driver workdir is never git dirt, and
  // the person's commit below must not sweep the executor's ledger in.
  write(relane, ".gitignore", ".auto/\ntmp/\n")
  write(relane, CONFIG_FILE, JSON.stringify({ treeLanes: "on" }))
  const relanePath = phase(relane, "implement")
  write(relane, `${relanePath}/tasks.md`, "# Tasks\n\n- [ ] T-001 Implement widget\n")
  write(relane, "docs/T-001/todo.md", "# Implement widget\n\nDepends: none\nTouches: src/widget.ts\n\n## Scope\n\nImplement the widget.\n")
  commitFixture(relane)
  const relaned = await openExecutorCoordinator(relane)
  try {
    const grant = await relaned.claim(holder, "T-001", "execute")
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    write(relane, "docs/T-001/todo.md", "# Implement widget\n\nDepends: none\nTouches: docs/guide.md\n\n## Scope\n\nImplement the widget.\n")
    commitFixture(relane)
    mkdirSync(join(grant.workspace, "src"), { recursive: true })
    writeFileSync(join(grant.workspace, "src/widget.ts"), "export const widget = 1\n")
    expect(await relaned.report(holder, grant.id, grant.lease, "ended")).toMatchObject({ kind: "landed" })
    const verify = await relaned.claim(verifier, "T-001", "verify")
    if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
    expect(verify.prompt).not.toContain(clause)
  } finally {
    await relaned.close()
  }
})

test("the verify grant over a ledger-bearing formulation unit judges the plan row by row; a floor formulation and every other unit keep the holistic judgment (plans/0097 D8; plans/0319 Stage A2)", async () => {
  const formulation = (dir: string, scope: string) => {
    const path = phase(dir, "implement")
    write(dir, `${path}/tasks.md`, "# Tasks\n\n- [ ] T-004 Formulate the Implementation tasks\n- [ ] T-001 Ready\n")
    write(dir, "docs/T-001/todo.md", "# Ready\n\nDepends: none\nTouches: src/widget.ts\n\n## Scope\n\nImplement the widget.\n")
    // The phase's formulation unit, its share landed: the unit stands
    // pending over its todo, as the follow-up route finds it.
    write(dir, "docs/T-004/todo.md", [
      "# T-004: Formulate the Implementation tasks",
      "Phase: R-01.P01",
      "Depends: none",
      "Decompose: whole",
      "Formulate: R-01.P01",
      "",
      "## Goal",
      "",
      "Formulate the phase's tasks.",
      "",
      scope.trim(),
      "",
      "## Acceptance",
      "",
      "The plan meets the charter.",
      "",
      "<!-- auto: eof -->",
      "",
    ].join("\n"))
    commitFixture(dir)
  }
  const framing = "Beside the acceptance criteria, this task's plan carries an obligations ledger — judge it row by row"
  const ledger = "## Scope\n\nThe plan's scope.\n\n## Obligations ledger\n\n- O-01 | round brief | \"Ship the widget\" | a task that delivers it"
  // A synthesized todo: the ledger the synthesize settlement composed stands
  // in the unit's Scope.
  const synthesized = project()
  formulation(synthesized, ledger)
  const verify = await readExecutorFollowUp(synthesized, { kind: "verify", unit: "T-004", baseline: "a1b2c3d", head: "e4f5a6b" })
  if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
  expect(verify.prompt).toContain(framing)
  expect(verify.prompt).toContain("- O-01 | round brief | \"Ship the widget\" | a task that delivers it")
  // A floor formulation carries no ledger: the holistic judgment — its own
  // sentence present, the framing absent.
  const floor = project()
  formulation(floor, "## Scope\n\nThe plan's scope.")
  const holistic = await readExecutorFollowUp(floor, { kind: "verify", unit: "T-004", baseline: "a1b2c3d", head: "e4f5a6b" })
  if (holistic.kind !== "verify") throw new Error(JSON.stringify(holistic))
  expect(holistic.prompt).toContain("you are this task's verification session — a fresh pair of eyes over the work")
  expect(holistic.prompt).not.toContain(framing)
  // An ordinary unit's verification reads no ledger, whatever its document.
  const ordinary = project()
  formulation(ordinary, ledger)
  write(ordinary, "docs/T-004/todo.md", readFileSync(join(ordinary, "docs/T-004/todo.md"), "utf8").replace("Formulate: R-01.P01\n", ""))
  commitFixture(ordinary)
  const plain = await readExecutorFollowUp(ordinary, { kind: "verify", unit: "T-004", baseline: "a1b2c3d", head: "e4f5a6b" })
  if (plain.kind !== "verify") throw new Error(JSON.stringify(plain))
  expect(plain.prompt).not.toContain(framing)
})

// plans/0324 D2: the demand rows on the menu. docs/demands.md is read at
// every menu beside the admission — never through it, whose first-block
// order would hold the rows behind a standing gate — and its rows follow the
// gate rows and stand before the held row, on both arms alike: a holder with
// live leases reads them as a fresh claimant does. One row per open or
// chartered demand in table order (first-declared first), the table's own
// cells on the wire; a row failing its grammar is listed as itself; the
// other states are not listed. The rows hold nothing — a claimable unit
// stays claimable beside them (P8): what a demand routes is the person's.
const DEMAND_TABLE = [
  "# Demands",
  "",
  "| id | capability | consumed at | consumers | state | blocking | home round | ruling |",
  "| --- | --- | --- | --- | --- | --- | --- | --- |",
  "| D-01 | a capability the home does not publish | the consuming seam | its consumers | open | soft | — | — |",
  "| D-02 | a routed capability | its seam | its consumers | chartered | hard | home R-03 | ruling 7 |",
  "| D-03 | a published capability | its seam | its consumers | published | soft | home R-03 | ruling 7 |",
  "| D-04 | a wired capability | its seam | its consumers | wired | soft | home R-03 | ruling 7 |",
  "| D-05 | a withdrawn capability | its seam | its consumers | withdrawn | soft | home R-03 | ruling 7 |",
  "| D-06 | a row off its state | its seam | its consumers | pending | soft | — | — |",
  "| SD-07 | a row off the workspace's own id shape | its seam | its consumers | open | soft | — | — |",
  "| D-08 | a capability after the malformed rows | its seam | its consumers | open | hard | — | — |",
  "",
].join("\n")
const demand = (id: string) => ({ kind: "demand" as const, document: "docs/demands.md", id })
const LISTED = [
  { ...demand("D-01"), capability: "a capability the home does not publish", consumedAt: "the consuming seam", consumers: "its consumers", state: "open", blocking: "soft", homeRound: "", ruling: "" },
  { ...demand("D-02"), capability: "a routed capability", consumedAt: "its seam", consumers: "its consumers", state: "chartered", blocking: "hard", homeRound: "home R-03", ruling: "ruling 7" },
  { kind: "demand", document: "docs/demands.md", malformed: 'docs/demands.md: row "D-06": state must be open, chartered, published, wired or withdrawn, got: pending' },
  { kind: "demand", document: "docs/demands.md", malformed: 'docs/demands.md: row "SD-07": id must be D-NN (D- and at least two digits), got: SD-07' },
  { ...demand("D-08"), capability: "a capability after the malformed rows", consumedAt: "its seam", consumers: "its consumers", state: "open", blocking: "hard", homeRound: "", ruling: "" },
] as const
const DEMAND_HEAD = ["# Demands", "", "| id | capability | consumed at | consumers | state | blocking | home round | ruling |", "| --- | --- | --- | --- | --- | --- | --- | --- |"]
const OPEN_ROW = [...DEMAND_HEAD, "| D-01 | a capability the home does not publish | the consuming seam | its consumers | open | soft | — | — |", ""].join("\n")
test("the menu lists the demand rows after the gate rows, in table order, a malformed row as itself (plans/0324 D2)", async () => {
  const { dir, document } = surveyReleaseProject()
  write(dir, DEMANDS_DOC, DEMAND_TABLE)
  const coordinator = await openExecutorCoordinator(dir)
  try {
    // The gate row leads; the open and the chartered demand follow in table
    // order, each malformed row at its place carrying the parser's message,
    // and the row after them still read. Published, wired and withdrawn
    // rows are not listed — the need asks for the open and the chartered.
    expect((await coordinator.ready(holder)).pending).toEqual([{ kind: "gate", gate: "survey-release", document }, ...LISTED])
  } finally {
    await coordinator.close()
  }
})

test("both menu arms carry the demand rows, and the rows hold no claim (plans/0324 D2)", async () => {
  const dir = executableProject()
  write(dir, DEMANDS_DOC, OPEN_ROW)
  commitFixture(dir)
  const coordinator = await openExecutorCoordinator(dir)
  try {
    // A fresh claimant: the work is claimable beside the rows — nothing is
    // refused for a demand (P8).
    expect(await coordinator.ready({ ...holder, token: "worker-2" })).toMatchObject({
      claimable: [{ unit: "T-001", kinds: ["execute"] }],
      pending: [LISTED[0]],
    })
    // A holder with a live lease reads the same rows on the lease arm.
    const grant = await coordinator.claim(holder)
    if (grant.kind !== "execute") throw new Error(JSON.stringify(grant))
    expect(await coordinator.ready(holder)).toMatchObject({ claimable: [], leases: [{ step: grant.id }], pending: [LISTED[0]] })
  } finally {
    await coordinator.close()
  }
})

test("the demand rows stand before the held row, and are read beside a standing admission — never behind it (plans/0324 D2)", async () => {
  // A standing blocked admission (the pack's own grammar fault): its held
  // row is the menu's last, the demand rows ahead of it.
  const dir = packProject({ project: GUARANTEES("whole: definitely maybe\n") }, { intent: "project" })
  write(dir, DEMANDS_DOC, DEMAND_TABLE)
  commitFixture(dir)
  const coordinator = await openExecutorCoordinator(dir)
  try {
    expect(await coordinator.ready(holder)).toMatchObject({
      claimable: [],
      pending: [...LISTED, { kind: "blocked", reason: "config", actor: "person", detail: expect.stringMatching(/malformed asserts line/) }],
    })
  } finally {
    await coordinator.close()
  }
  // A standing gate: no round established — the project-start gate row
  // leads, and the demand rows are not held behind the gate.
  const bare = project()
  write(bare, DEMANDS_DOC, OPEN_ROW)
  const started = await openExecutorCoordinator(bare)
  try {
    expect((await started.ready(holder)).pending).toEqual([
      { kind: "gate", gate: "project-start", document: "docs/analysis.md" },
      LISTED[0],
    ])
  } finally {
    await started.close()
  }
})

test("no demand table, no rows: the menu is byte-identical (plans/0324 D2)", async () => {
  const dir = parkProject()
  const coordinator = await openExecutorCoordinator(dir)
  try {
    const floor = await coordinator.ready(holder)
    expect(floor.pending).toEqual([])
    // A document with no table, and a table with no row, are the floor's
    // twins. Each shape is committed as it lands — an uncommitted document
    // is dirt, and dirt is the clean gate's own held row, not the floor.
    const committed = (text: string) => {
      write(dir, DEMANDS_DOC, text)
      git(dir, "add", DEMANDS_DOC)
      git(dir, "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-m", "Demands")
    }
    committed("# Demands\n\nNo demand stands yet.\n")
    expect(await coordinator.ready(holder)).toEqual(floor)
    committed([...DEMAND_HEAD, ""].join("\n"))
    expect(await coordinator.ready(holder)).toEqual(floor)
  } finally {
    await coordinator.close()
  }
})
