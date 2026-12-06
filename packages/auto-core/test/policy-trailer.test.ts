// The policy trailer (plans/0319 Stage C2, plans/0352): every commit the
// coordinator makes over a grant carries the grant's record — the per-layer
// identities of the composition its prompt was rendered under — as
// `Auto-Policy-<Layer>` trailer lines beside `Auto-Stage`. The grammar first
// (the writer's byte-identical floor, the lines' place in the block, the
// block's readers unmoved), then the record at the claim for each grant kind
// (the measured table of bound layers, each identity recomputed from its
// documented derivation, the table pinned against the prompts themselves),
// then every seat over a real temporary repository (the share, the park, the
// nested roots, the close-out, the lane landing, the synthesize
// construction), the replay after a daemon restart, the entries the ledger
// holds from before the ruling, a tree moving under a live lease, a record
// resolving no layer, determinism across fresh processes, and the record as
// the grant's own property (the wire's pin is the daemon's suite and the
// menu's rows test/policy-wire.test.ts's — plans/0353).
import { afterEach, describe, expect, test } from "bun:test"
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { ensureCloseAudit } from "../src/close-audit"
import { CONFIG_FILE, loadProjectConfig } from "../src/config"
import { taskDocPaths } from "../src/docpaths"
import { parseUnitDoc } from "../src/document/unit"
import { HANDOVER_SECTIONS } from "../src/document/roles"
import { constructPhaseFloor, readExecutorFollowUp, readExecutorPreview, readSynthesisAssembly } from "../src/executor-steps"
import { openExecutorCoordinator } from "../src/executor-coordinator"
import { synthesizePromptText } from "../src/formulate-synthesis"
import { commitTree, driverStage, message, nestedShasAt, shortTitle, taskChangedPaths, taskFirstCommit, trailerBlock } from "../src/git"
import { laneLandingMessage } from "../src/git-worktree"
import { resolvedModeText, resolveRoundMode } from "../src/mode"
import { currentPhase, phaseHandoverDoc, phaseTitle, readPhases } from "../src/phases"
import { builtinTypeText, phaseType } from "../src/phases/registry"
import { LAYER_ORDER, frameTextsOf, policyFieldName, policyTrailerKey, policyTrailerLines, policyRecord, type BoundText } from "../src/policy-identity"
import { planDutyText } from "../src/prompt-plan"
import { promptFacts } from "../src/prompt-facts"
import { renderFix, renderPhaseHandover, renderWhole, renderWrapup } from "../src/prompt"
import { boundTextsIdentity, sha256Text } from "../src/provenance"
import { loadPlan, promptViews, renderTaskIndex, renderTaskTodo, setParked, taskBody, taskStatePaths } from "../src/tasks"
import { collectRenders, usePromptLibrary, type RenderEvent } from "../src/template"
import { parkReleaseNote } from "../src/task-handoff"

const HEX64 = /^[0-9a-f]{64}$/
const TEMPLATES = join(import.meta.dir, "..", "templates")

// —— fixtures ——

const projects: string[] = []
afterEach(() => {
  usePromptLibrary(undefined)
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
  const dir = mkdtempSync(join(tmpdir(), "policy-trailer-"))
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
const HANDOVER = `${PHASE}/handover.md`
const PASS = "# Verification\n\nThe changed source implements the task and leaves the other declared scopes intact.\n\nResult: PASS\n\n<!-- auto: eof -->\n"
const FAIL = "# Verification\n\n## Gaps\n\n### Gap 1 — Fix the value\n\nResult: FAIL expected value 2\n"
const HANDOFF_DONE = "# Handoff\n\nStatus: done\n"
const ROUND_GOAL = "PROBE-ROUND: ship the widget."

type Coordinator = Awaited<ReturnType<typeof openExecutorCoordinator>>
type Claim = Awaited<ReturnType<Coordinator["claim"]>>
type Grant = Extract<Claim, { lease: string }>
type Kind = Grant["kind"]
type Policy = NonNullable<Grant["policy"]>
type Landed = Extract<Awaited<ReturnType<Coordinator["report"]>>, { kind: "landed" }>

// A round of one implement phase and its task units (each declaring a code
// scope); a round brief stands beside them — a round document the task
// kinds' prompts do not bind. Under `isolate` a nested repository
// (`vendor/`, its own .git, gitignored) is the first unit's declared
// deliverable.
function taskProject(config: Record<string, unknown> = {}, units = 1, touches: (i: number) => string = (i) => `src/widget-${i + 1}.ts`) {
  const dir = project(config)
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, `${PHASE}/todo.md`, "# Phase\n")
  write(dir, "docs/R-01/round.md", `# Round R-01\n\n## Goal\n\n${ROUND_GOAL}\n`)
  const lines: string[] = []
  for (let i = 0; i < units; i++) {
    const id = `T-${String(i + 1).padStart(3, "0")}`
    lines.push(`- [ ] ${id} Implement part ${i + 1}`)
    write(dir, `docs/${id}/todo.md`, `# Implement part ${i + 1}\n\nDepends: none\nTouches: ${touches(i)}\n\n## Scope\n\nImplement the declared file.\n`)
  }
  write(dir, INDEX, `# Tasks\n\n${lines.join("\n")}\n`)
  if ("isolate" in config) {
    write(dir, "vendor/src/lib.ts", "export const lib = 0\n")
    git(join(dir, "vendor"), "init")
    git(join(dir, "vendor"), "add", ".")
    git(join(dir, "vendor"), "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-m", "Nested fixture")
    write(dir, ".gitignore", "/.auto/\n/vendor/\n")
  }
  commit(dir)
  return dir
}

const CHARTER = "# verify\n\n## guarantees\n\n### verify-plan\n\nThe charter bar the plan must serve: every obligation the sources name becomes a planned task.\n"
const PLAN_INPUT = "Reimplement the widget from the specification alone."
const PLAN_INPUT_DOC = `${PHASE}/plan-input.md`
// A formulation unit standing over its floor todo, under a pack that
// declares a plan charter — the synthesize grant's shape. Its round
// sources: the round brief and the planning input (no brief, no analysis —
// the phase is not human-gated, no earlier handover, no prior round).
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
// The constructor's reply the settlement accepts: one row continuing the
// seeded sequence, its quote locating in the planning input.
const reply = (quote: string, path: string) => [
  "<<<SOURCES-BRIEF", `The input demands the widget's reimplementation: ${quote}`, "SOURCES-BRIEF>>>",
  "<<<LEDGER", `- O-01 | ${path} | "${quote}" | a task that reimplements the widget from the specification alone`, "LEDGER>>>",
  "Rationale: the sources demand a specification-only reimplementation", "",
].join("\n")

const VALID_HANDOVER = ["# Handover", "", ...HANDOVER_SECTIONS.map((section) => `${section}\n\nDistilled content.\n`)].join("\n")
// The phase boundary: every task done, the handover missing, a next phase
// listed.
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
const FINDINGS = "docs/T-002/findings.md"
async function closingProject() {
  const dir = project()
  write(dir, "docs/R-01/phases.md", "# Phases\n\nKind: open\n\n- [ ] P01 implement\n")
  write(dir, `${PHASE}/todo.md`, "# Phase\n")
  write(dir, INDEX, "# Tasks\n\n- [x] T-001 task T-001\n")
  write(dir, "docs/T-001/done.md", "# T-001: task T-001\n")
  write(dir, "docs/R-01/round.md", "# Round R-01\n\n## Close\n\n- The round's work is restated in the target's own docs; nothing accepted as lost.\n")
  write(dir, "docs/assurance.md", ["# Assurance", "", "| id | invariant | kind | watched surface | cadence | close | baseline |", "| --- | --- | --- | --- | --- | --- | --- |", "| S-20 | clean-room independence | judgment | crossing events | every-round | close-due |  |"].join("\n"))
  commit(dir, "closing shape, the table declared")
  const audit = await ensureCloseAudit(dir, 1)
  if (audit.type !== "constructed") throw new Error(JSON.stringify(audit))
  return dir
}
const FINDINGS_PASS = ["# Findings (T-002)", "", "## S-20 — the adjudicated row", "", "The round's delta raises nothing on this surface; the invariant holds first-hand (commit-read, path-checked).", "", "Result: PASS", ""].join("\n")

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
// A planned task's valid document (the collect's mandatory spec passes).
const plannedTodo = (id: string) => renderTaskTodo({
  id, title: `The ${id} deliverable`, phase: "R-01.P01",
  goal: `Deliver the ${id} work the plan names, complete and committed.`, scope: "src/ only, the named modules.", acceptance: "The modules read back with the declared behavior.",
})
// Two units where the first parks on the second; the blocker then lands and
// the park stands in runtime state — the resumed unit's execute grant
// carries the park-release note.
function parkedProject() {
  const dir = project()
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, `${PHASE}/todo.md`, "# Phase\n")
  write(dir, INDEX, "# Tasks\n\n- [ ] T-001 Parked task\n- [x] T-002 Blocker\n")
  write(dir, "docs/T-001/todo.md", "# Parked task\n\nDepends: none\nTouches: src/shared.ts\n\n## Scope\n\nImplement the declared file.\n")
  write(dir, "docs/T-002/done.md", "# Blocker\n\nDepends: T-001\nTouches: src/shared.ts\n\n## Scope\n\nImplement the declared file.\n")
  write(dir, "src/shared.ts", "export const shared = 2\n")
  commit(dir, "T-002 work")
  return dir
}
// The park itself: the first unit parks on the second at its first share.
function parkProject() {
  const dir = project()
  write(dir, "docs/R-01/phases.md", "# Phases\n\n- [ ] P01 implement\n")
  write(dir, `${PHASE}/todo.md`, "# Phase\n")
  write(dir, INDEX, "# Tasks\n\n- [ ] T-001 Parked task\n- [ ] T-002 Blocker\n")
  write(dir, "docs/T-001/todo.md", "# Parked task\n\nDepends: none\nTouches: src/first.ts\n\n## Scope\n\nImplement the declared file.\n")
  write(dir, "docs/T-002/todo.md", "# Blocker\n\nDepends: T-001\nTouches: src/second.ts\n\n## Scope\n\nImplement the declared file.\n")
  commit(dir)
  return dir
}

async function claim(coordinator: Coordinator, who: typeof worker, unit?: string, kind?: Kind): Promise<Grant> {
  const result = await coordinator.claim(who, unit, kind)
  if (!("lease" in result)) throw new Error(JSON.stringify(result))
  return result as Grant
}
async function landed(report: Promise<Awaited<ReturnType<Coordinator["report"]>>>): Promise<Landed> {
  const receipt = await report
  if (receipt.kind !== "landed") throw new Error(JSON.stringify(receipt))
  return receipt
}
type Row = { grant: { id: string; unit: string; kind: Kind; policy?: Policy }; booking?: unknown }
const ledger = (dir: string): Row[] => JSON.parse(readFileSync(join(dir, ".auto/executor-progress.json"), "utf8"))
// The ledger rewritten on disk between two coordinators — the shape an
// older binary, or a hand edit, could leave.
function rewriteLedger(dir: string, edit: (rows: Row[]) => void) {
  const rows = ledger(dir)
  edit(rows)
  write(dir, ".auto/executor-progress.json", JSON.stringify(rows))
}
// A commit's message as git stores it — `%B` (the stored bytes, git's own
// trailing newline included) minus the format's terminating newline.
const body = (dir: string, sha: string) => git(dir, "show", "-s", "--format=%B", sha).replace(/\n$/, "")
// What git stores for a message the writer composed: the message and git's
// trailing newline.
const stored = (text: string) => `${text}\n`
const policyLines = (text: string) => text.split("\n").filter((line) => line.startsWith("Auto-Policy-"))
const expectedLines = (policy: Policy | undefined) => LAYER_ORDER.flatMap((layer) => {
  const identity = policy?.layers[layer]
  return identity === undefined ? [] : [`${policyTrailerKey(layer)}: ${identity}`]
})
// The record of the grant a step id names, as the ledger holds it.
const booked = (dir: string, id: string) => ledger(dir).find(({ grant }) => grant.id === id)!.grant.policy
// The share commit's whole message for a grant — the coordinator's form,
// written out here so the bytes are pinned, not re-derived through the
// writer under test.
const STAGE: Record<Kind, string> = { execute: "exec", verify: "wrapup", fix: "fix", formulate: "phase-formulate", synthesize: "phase-synthesize", distill: "phase-handover", audit: "close-audit" }
const shareBody = (grant: Grant, parked = false) => [
  parked ? `${grant.unit} park ${grant.title}` : grant.id, "", `Executor lease ${grant.lease}`, "",
  `Auto-Task: ${grant.unit}`, `Auto-Stage: ${parked ? "park" : STAGE[grant.kind]}`, ...expectedLines(grant.policy),
].join("\n")
const doneBody = (grant: Grant) => [
  `${grant.unit} done`, "", `Executor close ${grant.lease}`, "", `Auto-Task: ${grant.unit}`, "Auto-Stage: done", ...expectedLines(grant.policy),
].join("\n")
const landingBody = (grant: Grant) => [
  `${grant.unit} landing ${shortTitle(grant.title)}`, "", `Auto-Task: ${grant.unit}`, "Auto-Stage: landing", ...expectedLines(grant.policy),
].join("\n")
// One seat's whole proof: the grant carries a record (a seat proved over no
// record proves nothing — the lines compared would be empty on both sides),
// the landed commit's message is exactly the grant's, its policy lines
// exactly the record the ledger holds, and the fixture commit before it
// carries none.
function seat(dir: string, sha: string, grant: Grant, expected: string) {
  expect(policyLines(body(dir, sha)).length, `${grant.id}: the commit carries its policy lines`).toBeGreaterThan(0)
  expect(policyLines(body(dir, sha))).toEqual(expectedLines(grant.policy))
  expect(policyLines(body(dir, sha))).toEqual(expectedLines(booked(dir, grant.id)))
  expect(body(dir, sha)).toBe(stored(expected))
  expect(policyLines(body(dir, git(dir, "rev-list", "--max-parents=0", "HEAD").trim()))).toEqual([])
}

// A process death at a checkpoint of the settlement (a daemon that dies
// mid-report): a child opens its own coordinator over the directory and
// kills itself at the point — the commit, if the point is past it, stands.
async function crashReport(dir: string, actor: typeof worker, step: string, lease: string, point: string) {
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
  expect({ signal: child.signalCode, stderr: await new Response(child.stderr).text() }).toEqual({ signal: "SIGKILL", stderr: "" })
}

// The facts and mode a snapshot renders under (the census path witnesses'
// mirror): the same one resolution the derivation reads.
async function live(dir: string) {
  const config = await loadProjectConfig(dir)
  const mode = resolveRoundMode(dir, undefined, config.mode)
  if (!mode.ok) throw new Error(mode.problem)
  return { facts: promptFacts({ dir, intent: config.intent }), mode: mode.spec }
}
const frameOf = (events: readonly RenderEvent[]) => boundTextsIdentity(frameTextsOf(events))

describe("the trailer grammar (plans/0352)", () => {
  test("message() without a record is byte-identical to the pre-ruling form — the bodyless, the body and the nested shapes pinned exactly", () => {
    const task = { id: "T-001" }
    expect(message("T-001 exec 1", task, "exec")).toBe("T-001 exec 1\n\nAuto-Task: T-001\nAuto-Stage: exec")
    expect(message("T-001 exec 1", task, "exec", [], "Executor lease abc")).toBe("T-001 exec 1\n\nExecutor lease abc\n\nAuto-Task: T-001\nAuto-Stage: exec")
    expect(message("T-001: build", task, "subtask 1", [{ rel: "pkg", sha: "1a2b3c4" }])).toBe("T-001: build\n\nAuto-Task: T-001\nAuto-Stage: subtask 1\nAuto-Nested: pkg @ 1a2b3c4")
    // The empty list is the absent one: a caller passing [] renders nothing.
    expect(message("s", task, "stage", [], undefined, [])).toBe("s\n\nAuto-Task: T-001\nAuto-Stage: stage")
    // The landing's message builder, a lane's task without a record.
    expect(laneLandingMessage({ id: "T-001", title: "Implement the widget: the parser half" })).toBe("T-001 landing Implement the widget\n\nAuto-Task: T-001\nAuto-Stage: landing")
  })

  test("with a record: one line per resolved layer in the order's layers, after Auto-Stage and before the Auto-Nested lines; an absent layer renders no line; no record, no line", () => {
    const lines = policyTrailerLines({ layers: { mode: "b".repeat(64), frame: "a".repeat(64), unit: "d".repeat(64) } })
    expect(lines).toEqual([`Auto-Policy-Frame: ${"a".repeat(64)}`, `Auto-Policy-Mode: ${"b".repeat(64)}`, `Auto-Policy-Unit: ${"d".repeat(64)}`])
    expect(policyTrailerLines(undefined)).toEqual([])
    expect(policyRecord({})).toBeUndefined()
    // A record holding no resolved layer — the shape a hand edit could
    // leave — renders no line, never a key with an empty value.
    expect(policyTrailerLines({ layers: {} })).toEqual([])
    // The record's own vocabulary: every layer of the order has one trailer
    // key and one field name, the same capitalized word under each prefix —
    // the todo's stamp and the commit's trailer name a layer alike (the unit
    // alone rides the trailer: a document cannot carry its own digest).
    expect(LAYER_ORDER.map(policyTrailerKey)).toEqual(["Auto-Policy-Frame", "Auto-Policy-Intent", "Auto-Policy-Mode", "Auto-Policy-Phase", "Auto-Policy-Round", "Auto-Policy-Unit"])
    expect(LAYER_ORDER.map((layer) => policyFieldName(layer).slice("Policy-".length))).toEqual(LAYER_ORDER.map((layer) => policyTrailerKey(layer).slice("Auto-Policy-".length)))
    const text = message("T-001 exec 1", { id: "T-001" }, "exec", [{ rel: "pkg", sha: "1a2b3c4" }], "Executor lease abc", lines)
    expect(text).toBe(["T-001 exec 1", "", "Executor lease abc", "", "Auto-Task: T-001", "Auto-Stage: exec", ...lines, "Auto-Nested: pkg @ 1a2b3c4"].join("\n"))
    // The block's readers: the stage and the task read beside the new
    // lines, every line of the block a `Key: value` the reader keeps.
    expect(driverStage(text)).toBe("exec")
    const block = trailerBlock(text)!
    expect(block.get("Auto-Task")).toBe("T-001")
    expect(block.get("Auto-Policy-Mode")).toBe("b".repeat(64))
    expect([...block.keys()]).toEqual(["Auto-Task", "Auto-Stage", "Auto-Policy-Frame", "Auto-Policy-Mode", "Auto-Policy-Unit", "Auto-Nested"])
  })

  test("the landed commit's readers are unmoved: the task-first and changed-paths readers find the Auto-Task commit, the fork's Auto-Nested reader the alignment record, the stage its line", async () => {
    const dir = taskProject({ isolate: ["vendor"] }, 1, () => "vendor/src/lib.ts")
    const lines = [`Auto-Policy-Frame: ${"a".repeat(64)}`, `Auto-Policy-Unit: ${"d".repeat(64)}`]
    write(dir, "vendor/src/lib.ts", "export const lib = 1\n")
    write(dir, "docs/T-001/handoff.md", HANDOFF_DONE)
    expect(await commitTree(dir, { id: "T-001", title: "Implement part 1" }, { stage: "exec", subject: "T-001 exec 1", body: "Executor lease abc", policy: lines }, ["docs/T-001/handoff.md"])).toEqual({ ok: true, failures: [] })
    const head = git(dir, "rev-parse", "HEAD").trim()
    const text = body(dir, head)
    expect(policyLines(text)).toEqual(lines)
    expect(text.indexOf("Auto-Policy-Frame")).toBeGreaterThan(text.indexOf("Auto-Stage: exec"))
    expect(text.indexOf("Auto-Nested")).toBeGreaterThan(text.indexOf("Auto-Policy-Unit"))
    expect(await taskFirstCommit(dir, "T-001")).toEqual({ first: head, older: false })
    // The nested root committed under the same message: the reader reaches its
    // commit too, through the alignment record.
    expect(await taskChangedPaths(dir, "T-001")).toEqual(["docs/T-001/handoff.md", "vendor/src/lib.ts"])
    expect((await nestedShasAt(dir, head)).get("vendor")).toBe(git(join(dir, "vendor"), "rev-parse", "--short", "HEAD").trim())
    expect(driverStage(text)).toBe("exec")
    // git's own trailer reader names the layer by key.
    expect(git(dir, "log", "-1", "--format=%(trailers:key=Auto-Policy-Unit,valueonly)", head).trim()).toBe("d".repeat(64))
  })
})

// Every grant kind, claimed over its own project: the chain walks one unit
// through execute, a FAIL verify and the fix; the formulation family, the
// boundary and the close audit stand in their own fixtures.
async function everyKind() {
  const out: Partial<Record<Kind, { dir: string; grant: Grant }>> = {}
  const chain = taskProject()
  const coordinator = await openExecutorCoordinator(chain)
  try {
    out.execute = { dir: chain, grant: await claim(coordinator, worker, "T-001", "execute") }
    write(chain, "src/widget-1.ts", "export const widget = 1\n")
    write(chain, "docs/T-001/handoff.md", HANDOFF_DONE)
    await landed(coordinator.report(worker, out.execute.grant.id, out.execute.grant.lease, "ended"))
    out.verify = { dir: chain, grant: await claim(coordinator, verifier, "T-001", "verify") }
    write(chain, "docs/T-001/gaps.md", FAIL)
    await landed(coordinator.report(verifier, out.verify.grant.id, out.verify.grant.lease, "ended"))
    out.fix = { dir: chain, grant: await claim(coordinator, peer, "T-001", "fix") }
  } finally {
    await coordinator.close()
  }
  for (const [kind, dir] of [["formulate", formulationProject()], ["synthesize", floorProject()], ["distill", boundaryProject()], ["audit", await closingProject()]] as const) {
    if (kind === "synthesize") await floorUnit(dir)
    const opened = await openExecutorCoordinator(dir)
    try {
      out[kind] = { dir, grant: await claim(opened, worker, kind === "distill" ? "R-01.P01" : kind === "audit" ? "T-002" : undefined, kind === "distill" || kind === "audit" ? kind : undefined) }
    } finally {
      await opened.close()
    }
  }
  return out as Record<Kind, { dir: string; grant: Grant }>
}

// The unit a kind's grant addresses.
const unitOf: Record<Kind, string> = { execute: "T-001", verify: "T-001", fix: "T-001", formulate: "T-004", synthesize: "T-001", distill: "R-01.P01", audit: "T-002" }
// The frame a kind's prompt read, recomputed through the render the prompt
// is (the census path witnesses' mirrors): the library texts of that one
// render, identified under their names.
async function frameMirror(kind: Kind, dir: string): Promise<string> {
  const { facts, mode } = await live(dir)
  const state = (await readPhases(dir))!
  const phase = currentPhase(state)!
  const unit = unitOf[kind]
  const plan = await loadPlan(dir, phase)
  const task = plan.tasks.find(({ id }) => id === unit)
  const views = task === undefined ? undefined : promptViews(plan, task)
  const docs = taskDocPaths(unit)
  switch (kind) {
    case "execute":
    case "formulate":
    case "audit":
      return frameOf(collectRenders(() => renderWhole(facts, views!.plan, views!.task, docs, { phase, mode, continuation: false })).events)
    case "verify":
      return frameOf(collectRenders(() => renderWrapup(facts, views!.plan, views!.task, docs, { mode, phase, commitRange: "a1b2c3d..e4f5a6b" })).events)
    case "fix":
      return frameOf(collectRenders(() => renderFix(facts, views!.plan, views!.task, docs, { mode, phase, continuation: false })).events)
    case "distill": {
      const phases = state.phases
      const next = phases[phases.findIndex(({ id }) => id === phase.id) + 1]
      return frameOf(collectRenders(() => renderPhaseHandover(facts, { phase: phase.entry, handover: phaseHandoverDoc(phase), ...(next ? { next: phaseTitle(next) } : {}), closedTasks: [] })).events)
    }
    case "synthesize": {
      const assembly = (await readSynthesisAssembly(dir))!
      return frameOf(collectRenders(() => synthesizePromptText(assembly.facts, {
        charters: assembly.chartersText, duties: planDutyText(assembly.facts, assembly.entry, { phaseName: assembly.entry.name }),
        sources: assembly.sources, missing: assembly.missing, entry: assembly.entry, replyPath: taskStatePaths(assembly.unit).pending,
      })).events)
    }
  }
}

describe("the record at the claim — what each grant kind's composition binds", () => {
  test("the measured table: each kind's record names exactly the layers its prompt binds, each identity recomputed from its documented derivation", async () => {
    const kinds = await everyKind()
    const TABLE: Record<Kind, string[]> = {
      execute: ["frame", "intent", "mode", "phase", "unit"],
      verify: ["frame", "intent", "mode", "phase", "unit"],
      fix: ["frame", "intent", "mode", "phase", "unit"],
      formulate: ["frame", "intent", "mode", "phase", "unit"],
      audit: ["frame", "intent", "mode", "phase", "unit"],
      synthesize: ["frame", "intent", "phase", "round"],
      distill: ["frame", "intent", "phase"],
    }
    for (const kind of Object.keys(TABLE) as Kind[]) {
      const { dir, grant } = kinds[kind]
      const layers = grant.policy!.layers
      // The layers, in the order's sequence, each a full identity.
      expect(Object.keys(layers), kind).toEqual(TABLE[kind])
      for (const [layer, identity] of Object.entries(layers)) expect(identity, `${kind}/${layer}`).toMatch(HEX64)
      // The frame: the identity of the library texts the prompt's own render
      // read — its template and the partials it reached.
      expect(layers.frame, `${kind}/frame`).toBe(await frameMirror(kind, dir))
      // The registry layers, recomputed from their sources.
      expect(layers.intent, `${kind}/intent`).toBe(sha256Text(kind === "synthesize" ? readFileSync(join(dir, ".opencode/auto/intents/verify.md"), "utf8") : readFileSync(join(TEMPLATES, "intents", "default.md"), "utf8")))
      if (TABLE[kind].includes("mode")) expect(layers.mode, `${kind}/mode`).toBe(sha256Text(readFileSync(join(TEMPLATES, "modes", "migrate.md"), "utf8")))
      expect(layers.phase, `${kind}/phase`).toBe(sha256Text(builtinTypeText(phaseType("implement")!)))
      // The unit: the body the plan loaded — the document minus its title
      // line, field block and terminator, recomputed through the body reader.
      if (TABLE[kind].includes("unit")) expect(layers.unit, `${kind}/unit`).toBe(sha256Text(taskBody(readFileSync(join(dir, `docs/${unitOf[kind]}/todo.md`), "utf8"))))
      // The round: the synthesize brief's sources — the round brief and the
      // planning input — file-backed by path, in the brief's order.
      if (TABLE[kind].includes("round")) {
        expect(layers.round).toBe(boundTextsIdentity([["docs/R-01/round.md", readFileSync(join(dir, "docs/R-01/round.md"), "utf8")], [PLAN_INPUT_DOC, readFileSync(join(dir, PLAN_INPUT_DOC), "utf8")]] as BoundText[]))
      }
    }
    // Kinds sharing a template share a frame; kinds under their own template
    // carry their own.
    expect(kinds.execute.grant.policy!.layers.frame).toBe(kinds.formulate.grant.policy!.layers.frame)
    expect(kinds.execute.grant.policy!.layers.frame).toBe(kinds.audit.grant.policy!.layers.frame)
    expect(new Set([kinds.execute, kinds.verify, kinds.fix, kinds.synthesize, kinds.distill].map(({ grant }) => grant.policy!.layers.frame)).size).toBe(5)
  })

  test("the table is the prompt: the record names the mode exactly when the prompt carries the mode's text, the unit exactly when it carries the unit's body, the round exactly when it carries a round document — a round brief standing in the tree binds nothing by itself", async () => {
    const kinds = await everyKind()
    const squash = (text: string) => text.split("\n").map((line) => line.trim()).join("\n")
    for (const { dir, grant } of Object.values(kinds)) {
      const { mode } = await live(dir)
      const plan = await loadPlan(dir, currentPhase((await readPhases(dir))!)!)
      const prompt = squash(grant.prompt)
      const layers = grant.policy!.layers
      const at = `${grant.kind}: `
      // The mode: its exec text reaches the whole-task, wrap-up and fix
      // prompts; the synthesize and phase-handover prompts carry none.
      expect("mode" in layers, `${at}the mode`).toBe(prompt.includes(squash(mode.exec)))
      // The unit: the body in the task block; the synthesize brief names the
      // unit's path and carries none of its document; the distill brief has
      // no task document at all.
      const task = plan.tasks.find(({ id }) => id === grant.unit)
      expect("unit" in layers, `${at}the unit`).toBe(task === undefined ? false : prompt.includes(squash(task.body)))
      // The round: a round document's text in the prompt — the synthesize
      // brief binds the round brief and the planning input; every other
      // prompt carries neither, though both stand in its fixture's tree.
      const round = prompt.includes(ROUND_GOAL) || prompt.includes(PLAN_INPUT)
      expect("round" in layers, `${at}the round`).toBe(round)
      if (grant.kind !== "synthesize") {
        expect(prompt.includes(ROUND_GOAL), `${at}the standing round brief`).toBe(false)
        expect(prompt.includes(PLAN_INPUT), `${at}the standing planning input`).toBe(false)
      }
    }
  })

  test("the record rides the grant into the ledger entry at the claim, and the brief answers from the entry — never re-derived", async () => {
    const dir = taskProject()
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const grant = await claim(coordinator, worker, "T-001", "execute")
      expect(Object.hasOwn(grant, "policy")).toBe(true)
      expect(booked(dir, grant.id)).toEqual(grant.policy)
      // The tree moves after the claim — a mode overlay replaces the
      // built-in — and the brief re-serves the persisted grant: its record
      // is the claim's, the live mode's text no longer what it names.
      write(dir, ".opencode/auto/modes/migrate.md", `${readFileSync(join(TEMPLATES, "modes", "migrate.md"), "utf8")}\nPROBE-MODE-EDIT: an edited exec section.\n`)
      expect(sha256Text(resolvedModeText(dir, "migrate")!)).not.toBe(grant.policy!.layers.mode)
      expect(await coordinator.brief(worker, grant.unit)).toMatchObject({ kind: "execute", policy: grant.policy })
      expect(await coordinator.claim(worker, grant.unit)).toMatchObject({ kind: "execute", lease: grant.lease, policy: grant.policy })
    } finally {
      await coordinator.close()
    }
  })

  test("the follow-up kinds' frame is the wrap-up's or the fix render's alone — the execute step a follow-up renders ahead of its prompt is not in it", async () => {
    const dir = taskProject()
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const exec = await claim(coordinator, worker, "T-001", "execute")
      write(dir, "src/widget-1.ts", "export const widget = 1\n")
      write(dir, "docs/T-001/handoff.md", HANDOFF_DONE)
      await landed(coordinator.report(worker, exec.id, exec.lease, "ended"))
      const verify = await readExecutorFollowUp(dir, { kind: "verify", unit: "T-001", baseline: "a1b2c3d", head: "e4f5a6b" })
      if (verify.kind !== "verify") throw new Error(JSON.stringify(verify))
      // Had the discarded execute render joined the frame, the verify grant
      // would carry the execute grant's.
      expect(verify.policy!.layers.frame).not.toBe(exec.policy!.layers.frame)
      expect(verify.policy!.layers.frame).toBe(await frameMirror("verify", dir))
      // The two grants otherwise name one composition: the same pack, mode,
      // phase type and unit under two templates.
      expect({ ...verify.policy!.layers, frame: 0 }).toEqual({ ...exec.policy!.layers, frame: 0 })
    } finally {
      await coordinator.close()
    }
  })

  test("a parked unit's execute grant carries the park-release note in its frame — the note is part of the prompt the holder receives", async () => {
    const dir = parkedProject()
    await setParked(dir, "T-001", "T-002")
    const step = await readExecutorPreview(dir)
    if (step.kind !== "execute") throw new Error(JSON.stringify(step))
    const { facts, mode } = await live(dir)
    const phase = currentPhase((await readPhases(dir))!)!
    const plan = await loadPlan(dir, phase)
    const task = plan.tasks.find(({ id }) => id === step.unit)!
    expect(task.parked).toBe("T-002")
    const views = promptViews(plan, task)
    const docs = taskDocPaths(task.id)
    const whole = collectRenders(() => renderWhole(facts, views.plan, views.task, docs, { phase, mode, continuation: false }))
    const note: RenderEvent[] = []
    const text = await parkReleaseNote(facts, dir, plan, task, docs, note)
    expect(step.prompt).toBe(`${whole.out}${text}`)
    // The frame names the note's template beside the whole's texts, and
    // differs from the whole render's alone.
    const ids = frameTextsOf([...whole.events, ...note]).map(([id]) => id)
    expect(ids).toContain("template/park-release")
    expect(step.policy!.layers.frame).toBe(frameOf([...whole.events, ...note]))
    expect(step.policy!.layers.frame).not.toBe(frameOf(whole.events))
  })
})

describe("every seat — the landed commit carries exactly the persisted grant's lines", () => {
  test("the share commit of an execute grant: the whole message pinned, the ledger's record the commit's; a nested root's share commit the same lines", async () => {
    const dir = taskProject({ isolate: ["vendor"] }, 1, () => "vendor/src/lib.ts")
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const grant = await claim(coordinator, worker, "T-001", "execute")
      write(dir, "vendor/src/lib.ts", "export const lib = 1\n")
      write(dir, "docs/T-001/handoff.md", HANDOFF_DONE)
      const receipt = await landed(coordinator.report(worker, grant.id, grant.lease, "ended"))
      seat(dir, receipt.commit, grant, shareBody(grant))
      // The nested root committed first, under the one message.
      const nested = git(join(dir, "vendor"), "rev-parse", "HEAD").trim()
      expect(body(join(dir, "vendor"), nested)).toBe(stored(shareBody(grant)))
    } finally {
      await coordinator.close()
    }
  })

  test("the verify share, the fix share and the done close-out: each commit carries its own grant's record — three grants of one unit, three records", async () => {
    const dir = taskProject()
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const exec = await claim(coordinator, worker, "T-001", "execute")
      write(dir, "src/widget-1.ts", "export const widget = 1\n")
      write(dir, "docs/T-001/handoff.md", HANDOFF_DONE)
      const share = await landed(coordinator.report(worker, exec.id, exec.lease, "ended"))
      seat(dir, share.commit, exec, shareBody(exec))
      const verify = await claim(coordinator, verifier, "T-001", "verify")
      write(dir, "docs/T-001/gaps.md", FAIL)
      const failed = await landed(coordinator.report(verifier, verify.id, verify.lease, "ended"))
      seat(dir, failed.commit, verify, shareBody(verify))
      const fix = await claim(coordinator, peer, "T-001", "fix")
      write(dir, "src/widget-1.ts", "export const widget = 2\n")
      rmSync(join(dir, "docs/T-001/gaps.md"))
      const fixed = await landed(coordinator.report(peer, fix.id, fix.lease, "ended"))
      seat(dir, fixed.commit, fix, shareBody(fix))
      const reverify = await claim(coordinator, verifier, "T-001", "verify")
      write(dir, "docs/T-001/report.md", PASS)
      const closed = await landed(coordinator.report(verifier, reverify.id, reverify.lease, "ended"))
      expect(closed.verdict).toBe("pass")
      seat(dir, closed.commit, reverify, shareBody(reverify))
      seat(dir, closed.closeCommit!, reverify, doneBody(reverify))
      // Three grants of one unit under three templates: three frames, one
      // pack, mode, phase type and unit.
      expect(new Set([exec, verify, fix].map(({ policy }) => policy!.layers.frame)).size).toBe(3)
      expect(new Set([exec, verify, fix].map(({ policy }) => policy!.layers.unit)).size).toBe(1)
    } finally {
      await coordinator.close()
    }
  })

  test("the park arm: the dependency-park share lands under the park stage with the execute grant's record", async () => {
    const dir = parkProject()
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const grant = await claim(coordinator, worker, "T-001", "execute")
      write(dir, "src/first.ts", "export const first = 1\n")
      write(dir, "docs/T-001/handoff.md", "# Handoff\n\nResume after the dependency is available.\n\nStatus: park T-002\n")
      const receipt = await landed(coordinator.report(worker, grant.id, grant.lease, "ended"))
      expect(receipt.parked).toBe("T-002")
      seat(dir, receipt.commit, grant, shareBody(grant, true))
    } finally {
      await coordinator.close()
    }
  })

  test("the worktree lane: the lane's two share commits, the landing merge and the done commit — the merge carries the grant that lands, its proof the whole message", async () => {
    const dir = taskProject({ treeLanes: "on" }, 1, () => "src/one.ts")
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const exec = await claim(coordinator, worker, "T-001", "execute")
      expect(exec.workspace).not.toBe(dir)
      write(exec.workspace, "src/one.ts", "export const one = 1\n")
      write(exec.workspace, "docs/T-001/handoff.md", HANDOFF_DONE)
      const share = await landed(coordinator.report(worker, exec.id, exec.lease, "ended"))
      seat(dir, share.commit, exec, shareBody(exec))
      const verify = await claim(coordinator, verifier, "T-001", "verify")
      expect(verify.workspace).toBe(exec.workspace)
      write(verify.workspace, "docs/T-001/report.md", PASS)
      const closed = await landed(coordinator.report(verifier, verify.id, verify.lease, "ended"))
      // The verify share in the lane, the merge on the main tree (two
      // parents: the main parent and the share), the close-out after it.
      seat(dir, closed.commit, verify, shareBody(verify))
      seat(dir, closed.landingCommit!, verify, landingBody(verify))
      expect(git(dir, "show", "-s", "--format=%P", closed.landingCommit!).trim().split(" ").length).toBe(2)
      seat(dir, closed.closeCommit!, verify, doneBody(verify))
      expect(git(dir, "rev-parse", "HEAD").trim()).toBe(closed.closeCommit!)
    } finally {
      await coordinator.close()
    }
  })

  test("a lane's follow-up grant renders from the target directory, and so does its record — the person's mode amendment standing on the main tree and not in the lane's checkout reaches both", async () => {
    // The target directory's standing mode: an overlay of the built-in with
    // one exec line, committed.
    const builtin = readFileSync(join(TEMPLATES, "modes", "migrate.md"), "utf8")
    const overlay = `${builtin}\nPROBE-MODE-DIR: the target directory's overlay.\n`
    const amended = `${overlay}PROBE-MODE-MAIN: amended between the shares.\n`
    const dir = taskProject({ treeLanes: "on" }, 1, () => "src/one.ts")
    write(dir, ".opencode/auto/modes/migrate.md", overlay)
    commit(dir, "the mode overlay")
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const exec = await claim(coordinator, worker, "T-001", "execute")
      expect(exec.workspace).not.toBe(dir)
      expect(exec.policy!.layers.mode).toBe(sha256Text(overlay))
      write(exec.workspace, "src/one.ts", "export const one = 1\n")
      write(exec.workspace, "docs/T-001/handoff.md", HANDOFF_DONE)
      await landed(coordinator.report(worker, exec.id, exec.lease, "ended"))
      // The person amends the mode on the main tree between the shares; the
      // lane's checkout, behind it, keeps the old overlay.
      write(dir, ".opencode/auto/modes/migrate.md", amended)
      commit(dir, "the person amends the mode")
      expect(readFileSync(join(exec.workspace, ".opencode/auto/modes/migrate.md"), "utf8").includes("PROBE-MODE-MAIN")).toBe(false)
      const verify = await claim(coordinator, verifier, "T-001", "verify")
      expect(verify.workspace).toBe(exec.workspace)
      // The prompt is the target directory's render — the amended mode's
      // exec text — and the record names that text, never the checkout's.
      expect(verify.prompt).toContain("PROBE-MODE-MAIN: amended between the shares.")
      expect(verify.policy!.layers.mode).toBe(sha256Text(amended))
      expect(verify.policy!.layers.mode).not.toBe(sha256Text(overlay))
    } finally {
      await coordinator.close()
    }
  })

  test("the formulate, distill and audit shares: each lands under its stage word with its grant's record", async () => {
    // formulate
    const planning = formulationProject()
    const planner = await openExecutorCoordinator(planning)
    try {
      const grant = await claim(planner, worker, "T-004", "formulate")
      write(planning, INDEX, renderTaskIndex("R-01.P01", [{ id: "T-004", title: "Formulate the Implement tasks" }, { id: "T-005", title: "The T-005 deliverable" }]))
      write(planning, "docs/T-005/todo.md", plannedTodo("T-005"))
      const receipt = await landed(planner.report(worker, grant.id, grant.lease, "ended"))
      seat(planning, receipt.commit, grant, shareBody(grant))
    } finally {
      await planner.close()
    }
    // distill
    const boundary = boundaryProject()
    const distiller = await openExecutorCoordinator(boundary)
    try {
      const grant = await claim(distiller, worker, "R-01.P01", "distill")
      write(boundary, HANDOVER, VALID_HANDOVER)
      const receipt = await landed(distiller.report(worker, grant.id, grant.lease, "ended"))
      seat(boundary, receipt.commit, grant, shareBody(grant))
    } finally {
      await distiller.close()
    }
    // audit
    const closing = await closingProject()
    const adjudicator = await openExecutorCoordinator(closing)
    try {
      const grant = await claim(adjudicator, worker, "T-002", "audit")
      write(closing, FINDINGS, FINDINGS_PASS)
      const receipt = await landed(adjudicator.report(worker, grant.id, grant.lease, "ended"))
      seat(closing, receipt.commit, grant, shareBody(grant))
    } finally {
      await adjudicator.close()
    }
  })

  test("the synthesize construction: the commit carries the synthesize grant's record beside the landed todo's own stamps — two compositions, both in the one commit, each its own", async () => {
    const dir = floorProject()
    const unit = await floorUnit(dir)
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const grant = await claim(coordinator, worker)
      expect(grant.kind).toBe("synthesize")
      write(dir, `docs/${unit}/todo.md`, reply(PLAN_INPUT, PLAN_INPUT_DOC))
      const receipt = await landed(coordinator.report(worker, grant.id, grant.lease, "ended"))
      // The construction commit's message is the floor construction's form
      // under the synthesize stage, the grant's lines after it.
      expect(body(dir, receipt.commit)).toBe(stored([
        "PLAN formulate P01-implement Implementation", "", "Auto-Task: PLAN", "Auto-Stage: phase-synthesize", ...expectedLines(grant.policy),
      ].join("\n")))
      // The grant's record: the synthesize brief's composition — no mode
      // text, no unit document; the round sources bound.
      expect(Object.keys(grant.policy!.layers)).toEqual(["frame", "intent", "phase", "round"])
      // The landed document's stamps are the settlement's own derivation:
      // the floor's composition — the mode bound, the unit never stamped.
      const todo = git(dir, "show", `${receipt.commit}:docs/${unit}/todo.md`)
      const stamps = parseUnitDoc(todo).fields
      const stamped = LAYER_ORDER.filter((layer) => stamps[policyFieldName(layer).toLowerCase()] !== undefined)
      expect(stamped).toEqual(["frame", "intent", "mode", "phase", "round"])
      // Two compositions in one commit: the trailer's frame is the
      // synthesize prompt's, the stamp's the floor's; the stamp names a mode
      // the trailer does not.
      const trailers = policyLines(body(dir, receipt.commit))
      expect(trailers).not.toContain(`Auto-Policy-Frame: ${stamps["policy-frame"]}`)
      expect(stamps["policy-mode"]).toBe(sha256Text(readFileSync(join(TEMPLATES, "modes", "migrate.md"), "utf8")))
      expect(grant.policy!.layers.mode).toBeUndefined()
      // The round layer is one derivation: the same sources, the same
      // identity, in the document and in the trailer.
      expect(trailers).toContain(`Auto-Policy-Round: ${stamps["policy-round"]}`)
    } finally {
      await coordinator.close()
    }
  })
})

describe("replay — the message recomputed from the persisted entry equals the commit's", () => {
  test("a share commit: the daemon dies between the hooked commit and its witness, a fresh coordinator books the standing commit — the witness compared the whole message", async () => {
    const dir = taskProject()
    const first = await openExecutorCoordinator(dir)
    const grant = await claim(first, worker, "T-001", "execute")
    await first.close()
    write(dir, "src/widget-1.ts", "export const widget = 1\n")
    write(dir, "docs/T-001/handoff.md", HANDOFF_DONE)
    await crashReport(dir, worker, grant.id, grant.lease, "committed")
    // The commit stands, made by the dead process; the entry is booked
    // against it, receiptless.
    const commit = git(dir, "rev-parse", "HEAD").trim()
    seat(dir, commit, grant, shareBody(grant))
    expect(ledger(dir).at(-1)!.booking).toMatchObject({ outcome: "ended", intent: { tree: expect.any(String) } })
    const restarted = await openExecutorCoordinator(dir)
    try {
      const receipt = await landed(restarted.report(worker, grant.id, grant.lease, "ended"))
      expect(receipt.commit).toBe(commit)
      expect(booked(dir, grant.id)).toEqual(grant.policy)
    } finally {
      await restarted.close()
    }
  })

  test("the done close-out: the daemon dies after the rename and before the commit, a fresh coordinator lands the close-out with the recomputed message", async () => {
    const dir = taskProject()
    const first = await openExecutorCoordinator(dir)
    const exec = await claim(first, worker, "T-001", "execute")
    write(dir, "src/widget-1.ts", "export const widget = 1\n")
    write(dir, "docs/T-001/handoff.md", HANDOFF_DONE)
    await landed(first.report(worker, exec.id, exec.lease, "ended"))
    const verify = await claim(first, verifier, "T-001", "verify")
    write(dir, "docs/T-001/report.md", PASS)
    await first.close()
    await crashReport(dir, verifier, verify.id, verify.lease, "closed-files")
    expect(ledger(dir).at(-1)!.booking).toMatchObject({ outcome: "ended", close: { share: expect.any(String) } })
    const restarted = await openExecutorCoordinator(dir)
    try {
      const receipt = await landed(restarted.report(verifier, verify.id, verify.lease, "ended"))
      seat(dir, receipt.closeCommit!, verify, doneBody(verify))
    } finally {
      await restarted.close()
    }
  })

  test("the lane landing: the daemon dies after the merge, a fresh coordinator proves the standing merge against the recomputed message and closes the unit", async () => {
    const dir = taskProject({ treeLanes: "on" }, 1, () => "src/one.ts")
    const first = await openExecutorCoordinator(dir)
    const exec = await claim(first, worker, "T-001", "execute")
    write(exec.workspace, "src/one.ts", "export const one = 1\n")
    write(exec.workspace, "docs/T-001/handoff.md", HANDOFF_DONE)
    await landed(first.report(worker, exec.id, exec.lease, "ended"))
    const verify = await claim(first, verifier, "T-001", "verify")
    write(verify.workspace, "docs/T-001/report.md", PASS)
    await first.close()
    await crashReport(dir, verifier, verify.id, verify.lease, "lane-landed")
    // The merge stands on the main tree, made by the dead process.
    const merge = git(dir, "rev-parse", "HEAD").trim()
    seat(dir, merge, verify, landingBody(verify))
    const restarted = await openExecutorCoordinator(dir)
    try {
      const receipt = await landed(restarted.report(verifier, verify.id, verify.lease, "ended"))
      expect(receipt.landingCommit).toBe(merge)
      seat(dir, receipt.closeCommit!, verify, doneBody(verify))
    } finally {
      await restarted.close()
    }
  })

  test("an entry the ledger holds from before the ruling — no record on the grant — settles with the pre-change message, byte for byte", async () => {
    const dir = taskProject()
    const first = await openExecutorCoordinator(dir)
    const grant = await claim(first, worker, "T-001", "execute")
    await first.close()
    rewriteLedger(dir, (rows) => { delete rows.at(-1)!.grant.policy })
    const restarted = await openExecutorCoordinator(dir)
    try {
      write(dir, "src/widget-1.ts", "export const widget = 1\n")
      write(dir, "docs/T-001/handoff.md", HANDOFF_DONE)
      const receipt = await landed(restarted.report(worker, grant.id, grant.lease, "ended"))
      expect(body(dir, receipt.commit)).toBe(stored(`T-001 exec 1\n\nExecutor lease ${grant.lease}\n\nAuto-Task: T-001\nAuto-Stage: exec`))
      expect(booked(dir, grant.id)).toBeUndefined()
    } finally {
      await restarted.close()
    }
  })

  test("a record resolving no layer renders no trailer — the message is the pre-change one", async () => {
    const dir = taskProject()
    const first = await openExecutorCoordinator(dir)
    const grant = await claim(first, worker, "T-001", "execute")
    await first.close()
    rewriteLedger(dir, (rows) => { rows.at(-1)!.grant.policy = { layers: {} } })
    const restarted = await openExecutorCoordinator(dir)
    try {
      write(dir, "src/widget-1.ts", "export const widget = 1\n")
      write(dir, "docs/T-001/handoff.md", HANDOFF_DONE)
      const receipt = await landed(restarted.report(worker, grant.id, grant.lease, "ended"))
      expect(body(dir, receipt.commit)).toBe(stored(`T-001 exec 1\n\nExecutor lease ${grant.lease}\n\nAuto-Task: T-001\nAuto-Stage: exec`))
    } finally {
      await restarted.close()
    }
  })
})

describe("the tree moves under a live lease", () => {
  test("the person amends the mode inside an execute share's report window: the share lands over the amendment (plans/0339) and still carries the claim's record — the built-in's identity, not the overlay's", async () => {
    const dir = taskProject()
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const grant = await claim(coordinator, worker, "T-001", "execute")
      const claimed = grant.policy!.layers.mode
      write(dir, ".opencode/auto/modes/migrate.md", `${readFileSync(join(TEMPLATES, "modes", "migrate.md"), "utf8")}\nPROBE-MODE-EDIT: an edited exec section.\n`)
      commit(dir, "overlay the standing mode")
      const amendment = git(dir, "rev-parse", "HEAD").trim()
      expect(driverStage(body(dir, amendment))).toBeUndefined()
      // What a re-derivation at the settlement would name.
      const live = sha256Text(resolvedModeText(dir, "migrate")!)
      expect(live).not.toBe(claimed)
      write(dir, "src/widget-1.ts", "export const widget = 1\n")
      write(dir, "docs/T-001/handoff.md", HANDOFF_DONE)
      const receipt = await landed(coordinator.report(worker, grant.id, grant.lease, "ended"))
      seat(dir, receipt.commit, grant, shareBody(grant))
      expect(git(dir, "show", "-s", "--format=%P", receipt.commit).trim()).toBe(amendment)
      expect(policyLines(body(dir, receipt.commit))).toContain(`Auto-Policy-Mode: ${claimed}`)
    } finally {
      await coordinator.close()
    }
  })

  test("the prompt library moves under a synthesize lease: the construction commit carries the claim's frame, and the landed todo's stamps stay the settlement's own derivation", async () => {
    const dir = floorProject()
    const unit = await floorUnit(dir)
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const grant = await claim(coordinator, worker)
      expect(grant.kind).toBe("synthesize")
      const claimed = grant.policy!.layers.frame
      // Another project's prompt overlay, loaded into this process the way
      // a daemon serving several projects loads one (plans/0322's reading):
      // the synthesize template gains a line, the floor's templates do not.
      const other = project()
      write(other, ".opencode/auto/prompts/formulate-synthesize.md", readFileSync(join(TEMPLATES, "prompts", "formulate-synthesize.md"), "utf8").trim() + "\n\nLIBRARY-MOVED: a line the other project's overlay adds.\n")
      usePromptLibrary(other)
      // What a re-derivation at the settlement would name.
      const assembly = (await readSynthesisAssembly(dir))!
      const moved = frameOf(collectRenders(() => synthesizePromptText(assembly.facts, {
        charters: assembly.chartersText, duties: planDutyText(assembly.facts, assembly.entry, { phaseName: assembly.entry.name }),
        sources: assembly.sources, missing: assembly.missing, entry: assembly.entry, replyPath: taskStatePaths(assembly.unit).pending,
      })).events)
      expect(moved).not.toBe(claimed)
      write(dir, `docs/${unit}/todo.md`, reply(PLAN_INPUT, PLAN_INPUT_DOC))
      const report = coordinator.report(worker, grant.id, grant.lease, "ended")
      expect((await report).policyDrift).toEqual({ layers: ["frame"] })
      const receipt = await landed(report)
      expect(policyLines(body(dir, receipt.commit))).toContain(`Auto-Policy-Frame: ${claimed}`)
      // The landed document's stamps are the settlement's: the floor never
      // renders the moved template, so its frame is the floor's own and
      // carries no line of the overlay.
      const stamps = parseUnitDoc(readFileSync(join(dir, `docs/${unit}/todo.md`), "utf8")).fields
      expect(stamps["policy-frame"]).not.toBe(moved)
      expect(stamps["policy-frame"]).not.toBe(claimed)
      expect(stamps["policy-round"]).toBe(grant.policy!.layers.round!)
    } finally {
      await coordinator.close()
    }
  })
})

describe("determinism and the wire", () => {
  test("determinism: fresh processes over their own copies of one committed tree derive the same record — no absolute path enters an identity", async () => {
    const source = taskProject()
    const coordinator = await openExecutorCoordinator(source)
    const here = await claim(coordinator, worker, "T-001", "execute")
    await coordinator.close()
    const runner = new URL("../src/executor-coordinator.ts", import.meta.url).href
    const records = new Set<string>()
    for (let i = 0; i < 3; i++) {
      const copy = mkdtempSync(join(tmpdir(), "policy-trailer-copy-"))
      projects.push(copy)
      cpSync(source, copy, { recursive: true })
      rmSync(join(copy, ".auto"), { recursive: true, force: true })
      const child = Bun.spawn([process.execPath, "-e", `
        import { openExecutorCoordinator } from ${JSON.stringify(runner)};
        const coordinator = await openExecutorCoordinator(process.argv[1]);
        const grant = await coordinator.claim({ token: "worker", channel: "work" }, "T-001", "execute");
        console.log(JSON.stringify(grant.policy));
        await coordinator.close();
      `, copy], { stdout: "pipe", stderr: "pipe" })
      const out = await new Response(child.stdout).text()
      expect(await child.exited).toBe(0)
      records.add(out.trim())
    }
    expect(records.size).toBe(1)
    expect(JSON.parse([...records][0]!)).toEqual(here.policy)
  })

  // The wire's own pin — the record carried on every kind, the key absent
  // without one (plans/0353 inverted 0352's absence pin) — lives in
  // auto-server's serialization suite, which the core neither imports nor
  // reads: the package boundary. The proof on this side is the record being
  // the grant's own property and nothing else moving; the menu's rows
  // carrying it is test/policy-wire.test.ts's.
  test("the record is the core's own — JSON-safe on the grant, an own property, in the ledger; the bytes it adds to the brief's size measure", async () => {
    const dir = taskProject()
    const coordinator = await openExecutorCoordinator(dir)
    try {
      const grant = await claim(coordinator, worker, "T-001", "execute")
      // JSON-safe: the record survives the ledger's round trip unchanged.
      expect(JSON.parse(JSON.stringify(grant.policy))).toEqual(grant.policy)
      expect(Object.hasOwn(grant, "policy")).toBe(true)
      expect(booked(dir, grant.id)).toEqual(grant.policy)
      // The grant's own keys are the pre-ruling ten and the record, the
      // entry's the pre-ruling five: nothing else rides either.
      expect(Object.keys(grant).sort()).toEqual(["attempt", "budget", "deadline", "id", "kind", "lease", "policy", "prompt", "title", "unit", "workspace"])
      expect(Object.keys(ledger(dir)[0]!).sort()).toEqual(["base", "grant", "holder", "issued", "touches"])
      // The brief's response-size measure (withAnswers) serializes the
      // grant with the record: this is the bytes it adds — a fraction of a
      // kibibyte against the 256 KiB bound.
      const bytes = Buffer.byteLength(JSON.stringify(grant.policy))
      expect(bytes).toBeGreaterThan(300)
      expect(bytes).toBeLessThan(512)
    } finally {
      await coordinator.close()
    }
  })
})
