// The lifecycle operations end to end (T-089, P1d of the headless service
// evolution, auto-core plans/0067): the daemon serves the REST surface of
// src/ops.ts in-process over registered fixture projects, and every case
// asserts the operation reached disk through the core (the artifacts the
// core's own functions write) rather than through any daemon-side write.
// What these cases pin:
//   - the config ops over the core's library functions: init's full
//     overwrite and its artifacts, amend's per-key revision with the strict
//     load naming fix, fix's rule table (dryrun = the drift gate, apply =
//     gated writes, manual findings reported), reset's plan (a filled brief
//     kept, a stub removed);
//   - the confirm / clean-tree split: two separate request fields, each
//     flipping only its own gate (428 with the question vs 409 with the file
//     list), never one bundled force;
//   - the units: close over closeUnit (the Closed: field, the tick, the
//     close commit) and task-add over addTask through planPrelude's
//     no-session route (the document, the index line, the commit);
//   - the planPrelude boundary matrix: the no-agent routes served with
//     their lines and codes (round establishment, the round-close gate,
//     the drift refusal naming transfer, the refusal stops), and — since
//     the P3c unlock — the agent-planning routes spawning planning runs
//     (202 + the run resource, the task landing through the core's
//     planning step);
//   - the auth matrix per scope and the whitelist for operations;
//   - the lock rules: the config ops' 423 under a planted live holder, the
//     lock-acquiring ops' 423, and the registry's retryable 409 beside a
//     live run of this daemon (a real worker over the fake `claude`).
import { describe, expect, test } from "bun:test"
import { existsSync, readFileSync, realpathSync } from "node:fs"
import { mkdir, mkdtemp, readdir, rename, rm, symlink } from "node:fs/promises"
import { homedir, hostname, tmpdir } from "node:os"
import { join } from "node:path"
import { startDaemon, type DaemonHandle } from "../src/daemon"
import { DaemonStore } from "../src/store"
import { CONFIG_DEFAULTS, CONFIG_FILE, amendRetiredSentence, saveProjectConfig } from "@opencode-ai/auto-core/config"
import { ensurePointer } from "@opencode-ai/auto-core/agents-block"
import { ensureInitGitignore } from "@opencode-ai/auto-core/gitignore"
import { establishRound } from "@opencode-ai/auto-core/phases"
import { findWallCommit } from "@opencode-ai/auto-core/wall"
import { fakeAgent, fixtureProject, gitOf, TASK } from "./fixtures/project"

// The daemon serves operations from this process: the hermetic base of the
// shared fixtures (the package preload, test/preload.ts — an empty config
// home, no ambient registry) must hold for anything it spawns.

type Body = Record<string, unknown>
type Answer = { status: number; body: Body }

type Harness = {
  daemon: DaemonHandle
  read: string
  control: string
  config: string
  // The daemon's data directory (plans/0346: the operation journal's root).
  dataDir: string
  register: (dir: string) => string
  call: (method: string, path: string, token?: string, body?: unknown) => Promise<Answer>
}

async function withOps(fn: (h: Harness) => Promise<void>): Promise<void> {
  const dataDir = await mkdtemp(join(tmpdir(), "auto-server-ops-"))
  const store = new DaemonStore(dataDir)
  const read = store.issueToken("read", "reader").token
  const control = store.issueToken("control", "controller").token
  const config = store.issueToken("config", "configurer").token
  const daemon = await startDaemon({ dataDir, port: 0 })
  const call = async (method: string, path: string, token?: string, body?: unknown): Promise<Answer> => {
    const response = await fetch(`${daemon.url}${path}`, {
      method,
      headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(body === undefined ? {} : { "content-type": "application/json" }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    return { status: response.status, body: (await response.json()) as Body }
  }
  try {
    await fn({
      daemon,
      read,
      control,
      config,
      dataDir,
      register: (dir) => store.register(dir).name,
      call,
    })
  } finally {
    await daemon.stop()
    await rm(dataDir, { recursive: true, force: true })
  }
}

// One empty git repository that can commit (the init prerequisite).
async function gitBlank(prefix: string): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), prefix))
  const git = gitOf(dir)
  await git("init")
  await git("config", "user.email", "ops@auto-server.test")
  await git("config", "user.name", "ops e2e")
  return dir
}

// A configured, committed, fully-initialized project in a phased mode (the
// round established, nothing done): the plan-boundary and config-op fixture —
// every artifact init itself writes, so a clean fixture has no fix findings.
// The config partial merges over the defaults (the core's two-key default —
// plans/0328). Since plans/0296
// init writes neither opencode.json nor the agent contract (the host's own
// configuration files), neither is seeded here.
async function phasedProject(prefix: string, phases: string, config: Partial<import("@opencode-ai/auto-core/config").ProjectConfig> = {}): Promise<string> {
  const dir = await gitBlank(prefix)
  await saveProjectConfig(dir, { ...CONFIG_DEFAULTS, phases, ...config })
  // No brief: init never writes one (plans/0133 D9 retired the seed), and a
  // missing brief is no finding — the analysis flow owns the start.
  await ensureInitGitignore(dir)
  await establishRound(dir, { phases })
  await ensurePointer(dir)
  await gitOf(dir)("add", "-A")
  await gitOf(dir)("commit", "-qm", "baseline")
  return dir
}

// Marks one phase of the current round done: the state-file rename plus the
// index tick (what the driver's own close-out does), committed.
async function phaseDone(dir: string, phaseDir: string): Promise<void> {
  await rename(join(dir, "docs", "R-01", phaseDir, "todo.md"), join(dir, "docs", "R-01", phaseDir, "done.md"))
  const index = join(dir, "docs", "R-01", "phases.md")
  const text = await Bun.file(index).text()
  if (!text.includes("- [ ]")) throw new Error(`no open phase line found in ${index}`)
  await Bun.write(index, text.replace("- [ ]", "- [x]"))
  const git = gitOf(dir)
  await git("add", "-A")
  await git("commit", "-qm", `phase ${phaseDir} done`)
}

// The round brief's ## Close section, filled (the restatement listing the
// round-close gate requires).
async function closeListed(dir: string): Promise<void> {
  await Bun.write(
    join(dir, "docs", "R-01", "round.md"),
    ["# Round R-01", "", "## Goal", "", "- the fixture round.", "", "## Close", "", "- every decision restated into the target's own docs; none accepted as lost.", ""].join("\n"),
  )
  const git = gitOf(dir)
  await git("add", "-A")
  await git("commit", "-qm", "round brief close listed")
}

// A lock file planted the way the core writes it, held by a REAL other
// process (a sleeping child): a live holder — this test process's own pid
// would read stale, since the daemon serves the operations in-process.
async function plantLiveLock(dir: string): Promise<() => Promise<void>> {
  const holder = Bun.spawn(["sleep", "30"], { stdin: "ignore", stdout: "ignore", stderr: "ignore" })
  await mkdir(join(dir, ".auto"), { recursive: true })
  await Bun.write(
    join(dir, ".auto", "run.lock"),
    `${JSON.stringify({ pid: holder.pid, host: hostname(), command: "run", started: new Date().toISOString() })}\n`,
  )
  return async () => {
    holder.kill()
    await holder.exited
  }
}

const linesOf = (body: Body): string[] => (body.lines as string[]) ?? []
const has = (body: Body, text: string): boolean => linesOf(body).some((line) => line.includes(text))

// plans/0328 D2: the keys with no reader at the request grammar — each
// request key and value pair answers 400 from its own arm (the tombstone is
// value-blind: the accepted values, the tool's own floors and a typo alike).
const UNREAD_KEY_REQUESTS = [
  ["agent", "claude", "the tool starts no session under the executor protocol — each agent claiming a grant brings its own host"],
  ["agent", "opencode", "the tool starts no session under the executor protocol — each agent claiming a grant brings its own host"],
  ["agent", "cursor", "the tool starts no session under the executor protocol — each agent claiming a grant brings its own host"],
  ["contextLimit", 128, "a coding agent holding a grant carries its own context window — the tool renders none"],
  ["contextLimit", 64, "a coding agent holding a grant carries its own context window — the tool renders none"],
  ["contextLimit", 0, "a coding agent holding a grant carries its own context window — the tool renders none"],
  ["idleTime", 15, "the script watchdog left with the push run — the tool's only clock is the lease (the executorLease key)"],
  ["idleTime", 999, "the script watchdog left with the push run — the tool's only clock is the lease (the executorLease key)"],
  ["idleMax", 30, "the script watchdog left with the push run — the tool's only clock is the lease (the executorLease key)"],
  ["autoNumber", false, "auto numbering is always on — task numbers never repeat (the floor derivation)"],
  ["autoNumber", true, "auto numbering is always on — task numbers never repeat (the floor derivation)"],
  ["wrapup", false, "the wrap-up grant always renders"],
  ["wrapup", true, "the wrap-up grant always renders"],
  ["lanes", { treeBudgetMB: 2048 }, 'the tier-1 knobs have no reader — `treeLanes: "on"` adds a plain worktree'],
  ["lanes", {}, 'the tier-1 knobs have no reader — `treeLanes: "on"` adds a plain worktree'],
] as const

// Polls a spawned operation run to its terminal state (the plan unlock
// test's inline loop, named for the transfer suite's reuse).
async function untilRunSettles(h: Harness, id: string, timeoutMs = 120_000): Promise<{ state: string; code: number | null; tail: string }> {
  const deadline = Date.now() + timeoutMs
  for (;;) {
    const run = (await (await fetch(`${h.daemon.url}/runs/${id}`, { headers: { authorization: `Bearer ${h.read}` } })).json()) as {
      state: string
      code: number | null
      tail: string
      live: boolean
    }
    if (!run.live) return run
    if (Date.now() > deadline) throw new Error(`run ${id} never settled: ${JSON.stringify(run)}`)
    await Bun.sleep(200)
  }
}

describe("the lifecycle operations (P1d)", () => {
  test("the whitelist and scopes gate the operations: 404 unregistered, 401 without a token, 403 naming the scope, read serving the status read", async () => {
    await withOps(async (h) => {
      const dir = await gitBlank("auto-ops-unreg-")
      const name = h.register(dir)
      expect((await h.call("POST", `/projects/${name}/init`, h.config)).status).toBe(200)
      // unregistered
      const unknown = await h.call("POST", "/projects/no-such-project/init", h.config, {})
      expect(unknown.status).toBe(404)
      expect(String(unknown.body.error)).toContain("not a registered project")
      // unknown op segment
      expect((await h.call("POST", `/projects/${name}/bogus`, h.config, {})).status).toBe(404)
      // the models operations are gone (plans/0296) — the segment answers 404
      expect((await h.call("GET", `/projects/${name}/models`, h.read)).status).toBe(404)
      expect((await h.call("POST", `/projects/${name}/models`, h.read, { probe: true, confirm: true })).status).toBe(404)
      // auth
      expect((await h.call("POST", `/projects/${name}/init`)).status).toBe(401)
      const wrongScope = await h.call("POST", `/projects/${name}/init`, h.control, {})
      expect(wrongScope.status).toBe(403)
      expect(String(wrongScope.body.error)).toContain('"config" scope')
      const closeDenied = await h.call("POST", `/projects/${name}/close`, h.config, { ref: TASK, reason: "x" })
      expect(closeDenied.status).toBe(403)
      expect(String(closeDenied.body.error)).toContain('"control" scope')
      expect((await h.call("GET", `/projects/${name}/status`, h.read)).status).toBe(200)
      await rm(dir, { recursive: true, force: true })
    })
  })

  test("init freezes the config layer over the core's writers: config.json, the AGENTS.md block, the ignore set — and no brief, no contract, no opencode.json (the analysis flow owns the start; the host's own files never init's, plans/0296)", async () => {
    await withOps(async (h) => {
      const dir = await gitBlank("auto-ops-init-")
      const name = h.register(dir)
      const answer = await h.call("POST", `/projects/${name}/init`, h.config, { config: { phases: "am", scanExempt: ["fixtures/"] } })
      expect(answer.status).toBe(200)
      expect(answer.body.code).toBe(0)
      // plans/0296's severance: the host's own configuration files are never
      // init's writes — neither lands, neither named in its lines.
      expect(await Bun.file(join(dir, "opencode.json")).exists()).toBe(false)
      expect(await Bun.file(join(dir, ".opencode", "agent", "auto.md")).exists()).toBe(false)
      expect(linesOf(answer.body).some((line) => line.includes("opencode.json") || line.includes("auto.md"))).toBe(false)
      expect(has(answer.body, "appended: AGENTS.md opencode-auto block")).toBe(true)
      // The closing pointer is the rounds' opening command (plans/0101 D4):
      // transfer on a phased project, naming the assisted analysis — and
      // since plans/0133 init writes no brief at all.
      expect(has(answer.body, "opens the assisted project analysis")).toBe(true)
      expect(has(answer.body, `/projects/${name}/transfer`)).toBe(true)
      expect(has(answer.body, "never a project brief")).toBe(true)
      const stored = JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text())
      // the request's "am" is stored as its type ids (plans/0348)
      expect(stored.phases).toBe("analysis,implement")
      expect(stored.scanExempt).toEqual(["fixtures/"])
      expect(stored.mode).toBe("migrate")
      // plans/0328: the keys with no reader are no request keys — a created
      // config carries none of them (no floor written beneath the request).
      expect(stored).not.toHaveProperty("contextLimit")
      expect(stored).not.toHaveProperty("agent")
      expect(await Bun.file(join(dir, ".opencode", "auto", "brief.md")).exists()).toBe(false)
      expect((await Bun.file(join(dir, "AGENTS.md")).text()).includes("<!-- opencode-auto:start -->")).toBe(true)
      expect(await Bun.file(join(dir, ".gitignore")).text()).toContain(".auto/")
      // init writes no rounds: docs/ is untouched (transfer establishes rounds)
      expect(await Bun.file(join(dir, "docs", "R-01", "phases.md")).exists()).toBe(false)
      expect(answer.body.project).toBe(name)
      expect(String(answer.body.directory)).toBe(realpathSync(dir))
      await rm(dir, { recursive: true, force: true })
    })
  })

  // plans/0348: the stored phases spelling is the CLI's own rule — a letter
  // preset is expanded to the comma form of its type ids when persisted (the
  // letters are human shorthand, the ids the durable protocol, auto-core
  // plans/0079 §5), "m" the one exception: the no-phase single-run mode's
  // marker, stored as written (the list `implement` is a phased flow).
  test("init stores a request's letter preset as the comma form of its type ids; m is stored as written (plans/0348)", async () => {
    await withOps(async (h) => {
      const dir = await gitBlank("auto-ops-spelling-")
      const name = h.register(dir)
      const storedPhases = async () => JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text()).phases
      expect((await h.call("POST", `/projects/${name}/init`, h.config, { config: { phases: "admtvk" } })).status).toBe(200)
      expect(await storedPhases()).toBe("analysis,design,implement,test,acceptance,knowledge")
      expect((await h.call("POST", `/projects/${name}/init`, h.config, { confirm: true, cleanTree: true, config: { phases: "amt" } })).status).toBe(200)
      expect(await storedPhases()).toBe("analysis,implement,test")
      expect((await h.call("POST", `/projects/${name}/init`, h.config, { confirm: true, cleanTree: true, config: { phases: "analysis,implement" } })).status).toBe(200)
      expect(await storedPhases()).toBe("analysis,implement")
      expect((await h.call("POST", `/projects/${name}/init`, h.config, { confirm: true, cleanTree: true, config: { phases: "m" } })).status).toBe(200)
      expect(await storedPhases()).toBe("m")
      await rm(dir, { recursive: true, force: true })
    })
  })

  test("the shared sequence's git halves run on this shell too: 0073's bootstrap, 0138's ignore-set closing line — and a root symlink stamps nothing (plans/0193 D4; the stamps retired by plans/0296)", async () => {
    await withOps(async (h) => {
      // The bootstrap (0073 / 0165-056's S29-04): a registered target inside
      // no work tree is bootstrapped by the operation itself — the CLI's own
      // ruling, no --no-git escape. Pre-fix the operation answered 200 on a
      // plain directory (no repository), and every run after it completed
      // with no commit anywhere — no unified commit, no rollback anchor.
      const plain = await mkdtemp(join(tmpdir(), "auto-ops-nogit-"))
      const plainName = h.register(plain)
      const gitEnv = { GIT_AUTHOR_NAME: "ops e2e", GIT_AUTHOR_EMAIL: "ops@auto-server.test", GIT_COMMITTER_NAME: "ops e2e", GIT_COMMITTER_EMAIL: "ops@auto-server.test" }
      const held = { ...process.env }
      Object.assign(process.env, gitEnv)
      try {
        const bootstrapped = await h.call("POST", `/projects/${plainName}/init`, h.config, { config: { phases: "m" } })
        expect(bootstrapped.status).toBe(200)
        expect(has(bootstrapped.body, "initialized git repository")).toBe(true)
        expect(await Bun.file(join(plain, ".git", "HEAD")).exists()).toBe(true)
      } finally {
        for (const key of Object.keys(gitEnv)) delete process.env[key]
        Object.assign(process.env, held)
        await rm(plain, { recursive: true, force: true })
      }
      // The root-symlink severance floor (plans/0296): the 0122/0147 stamps
      // are gone — opencode.json is the host's own file, never init's write,
      // so a root symlink to a reference stamps nothing and names nothing
      // (the reads the sealed reference wall still does are the wall's own
      // family, demolition-docketed).
      const dir = await gitBlank("auto-ops-stamps-")
      const corpus = await mkdtemp(join(tmpdir(), "auto-ops-corpus-"))
      await symlink(corpus, join(dir, "linux"))
      const name = h.register(dir)
      const stamped = await h.call("POST", `/projects/${name}/init`, h.config, {})
      expect(stamped.status).toBe(200)
      expect(await Bun.file(join(dir, "opencode.json")).exists()).toBe(false)
      expect(linesOf(stamped.body).some((line) => line.includes("opencode.json"))).toBe(false)
      // 0138's committed-surfaces closing line on this shell too (the
      // lockstep miss the mirror dropped), re-keyed by plans/0296: the
      // .gitignore alone carries the committed-surface teaching.
      expect(has(stamped.body, "the file itself is a committed project surface — commit it with the config layer")).toBe(true)
      await rm(dir, { recursive: true, force: true })
      await rm(corpus, { recursive: true, force: true })
    })
  })

  test("the confirm / clean-tree split: two separate fields, each flipping only its own gate", async () => {
    await withOps(async (h) => {
      const dir = await phasedProject("auto-ops-gates-", "am")
      const name = h.register(dir)
      const configBefore = await Bun.file(join(dir, CONFIG_FILE)).text()
      // ① unconfirmed overwrite on a clean tree → 428, the question included
      const unconfirmed = await h.call("POST", `/projects/${name}/init`, h.config, {})
      expect(unconfirmed.status).toBe(428)
      expect(unconfirmed.body.gate).toBe("confirm")
      expect(String(unconfirmed.body.question)).toContain("fully overwrite")
      expect(await Bun.file(join(dir, CONFIG_FILE)).text()).toBe(configBefore)
      // an explicit false is the same declined answer
      expect((await h.call("POST", `/projects/${name}/init`, h.config, { confirm: false })).status).toBe(428)
      // ② confirm alone on a dirty tree → the clean-tree gate answers 409
      await Bun.write(join(dir, "dirt.txt"), "uncommitted\n")
      const dirty = await h.call("POST", `/projects/${name}/init`, h.config, { confirm: true })
      expect(dirty.status).toBe(409)
      expect(dirty.body.gate).toBe("cleanTree")
      expect(String(dirty.body.error)).toContain("requires a clean worktree")
      expect(await Bun.file(join(dir, CONFIG_FILE)).text()).toBe(configBefore)
      // ③ cleanTree alone (no confirm) on a dirty tree → the confirm gate still asks
      const treeSkipped = await h.call("POST", `/projects/${name}/init`, h.config, { cleanTree: true })
      expect(treeSkipped.status).toBe(428)
      expect(treeSkipped.body.gate).toBe("confirm")
      // ④ both fields → the overwrite runs on the dirty tree (the -f
      // equivalent); the stateless overwrite resets ungiven keys to the
      // defaults (phases am → m) — one init yields a determined state
      const forced = await h.call("POST", `/projects/${name}/init`, h.config, { confirm: true, cleanTree: true })
      expect(forced.status).toBe(200)
      // The stateless overwrite's whole record is the two-key default.
      expect(JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text())).toEqual(CONFIG_DEFAULTS)
      await rm(dir, { recursive: true, force: true })
    })
  })

  test("init's full overwrite tolerates retired keys (reported, then dropped) and its prefix guard refuses a phases change that drops completed work", async () => {
    await withOps(async (h) => {
      const dir = await phasedProject("auto-ops-overwrite-", "am")
      const name = h.register(dir)
      await Bun.write(join(dir, CONFIG_FILE), `${JSON.stringify({ ...CONFIG_DEFAULTS, phases: "am", commit: false }, null, 2)}\n`)
      const answer = await h.call("POST", `/projects/${name}/init`, h.config, { confirm: true, cleanTree: true })
      expect(answer.status).toBe(200)
      expect(has(answer.body, "full overwrite drops the retired key commit")).toBe(true)
      expect(JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text()).commit).toBeUndefined()
      // the retirement: config.phases on amend is refused before any value
      // validation (plans/0193 D4 / 0165-056/S30-01 — the CLI's own 0137
      // ruling, no longer bypassable through the API; pre-fix this request
      // reached the prefix guard, the reshape channel live on amend). A
      // retired key's value is never judged: an invalid value meets the
      // same retirement refusal, not the value-validation error.
      await phaseDone(dir, "P01-analysis")
      const retired = await h.call("POST", `/projects/${name}/amend`, h.config, { config: { phases: "m" } })
      expect(retired.status).toBe(400)
      expect(String(retired.body.error)).toContain("config.phases is retired on amend")
      expect(String(retired.body.error)).toContain("- R-NN <phases> — <goal>` line in docs/analysis.md")
      const retiredBad = await h.call("POST", `/projects/${name}/amend`, h.config, { config: { phases: "not-a-preset" } })
      expect(retiredBad.status).toBe(400)
      expect(String(retiredBad.body.error)).toContain("config.phases is retired on amend")
      expect(String(retiredBad.body.error)).not.toContain("config.phases is invalid")
      // plans/0331 (plans/0321 Stage A3): the mode key's twin — config.mode on
      // amend is refused at the shape phase before any value validation, the
      // sentence the one function's (auto-core/config) naming the roadmap
      // line's slot; beside a live key the retirement wins and nothing is
      // written; the standing mode stays what the overwrite wrote. Both heads
      // render the same sentence. Any value: a registered name, a typo, an
      // empty string, a non-string (the shape phase reads the key's presence,
      // never its value).
      for (const config of [{ mode: "debug" }, { mode: "not-a-mode" }, { mode: "" }, { mode: null }, { mode: 7 }, { mode: "debug", treeLanes: "on" }]) {
        const modeRetired = await h.call("POST", `/projects/${name}/amend`, h.config, { config })
        expect(modeRetired.status, JSON.stringify(config)).toBe(400)
        expect(String(modeRetired.body.error), JSON.stringify(config)).toBe(`config.mode is retired on amend: ${amendRetiredSentence("mode")}`)
      }
      expect(String((await h.call("POST", `/projects/${name}/amend`, h.config, { config: { phases: "m" } })).body.error)).toBe(
        `config.phases is retired on amend: ${amendRetiredSentence("phases")}`,
      )
      const afterRefusals = JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text())
      expect(afterRefusals.mode).toBe("migrate")
      expect(afterRefusals).not.toHaveProperty("treeLanes")
      // the guard: P01 done, a phases value that would drop it is refused
      // before any write — through init, the one command whose phases key is
      // live (the stateless full overwrite)
      const guard = await h.call("POST", `/projects/${name}/init`, h.config, { config: { phases: "m" } })
      expect(guard.status).toBe(409)
      expect(String(guard.body.error)).toContain("mid-round phases change must keep the current round's completed phases")
      // the config keeps the value the earlier overwrite wrote ("m" — the stateless
      // overwrite's own reset); the refused amend changed nothing
      expect(JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text()).phases).toBe("m")
      await rm(dir, { recursive: true, force: true })
    })
  })

  test("init's request vocabulary: unknown fields, hand-edited keys, kebab spellings and bad values are 400s naming the rule", async () => {
    await withOps(async (h) => {
      const dir = await gitBlank("auto-ops-badinit-")
      const name = h.register(dir)
      for (const [config, fragment] of [
        [{ bogus: 1 }, "not a constitutional key"],
        [{ acceptanceGate: ["implement"] }, "config.acceptanceGate is retired"],
        [{ testByDriver: true }, "config.testByDriver is retired (plans/0321 B3)"],
        [{ handoverTest: false }, "config.handoverTest is retired (plans/0321 B3)"],
        [{ "context-limit": 32 }, "camelCase"],
        [{ treeLanes: "maybe" }, "off|auto|on"],
        [{ parallel: "max" }, "none|low|medium|high"],
        [{ subtask: "sometimes" }, "config.subtask is retired (plans/0325)"],
        [{ phases: "xyz" }, "invalid"],
        [{ scanExempt: ["/abs"] }, "absolute"],
      ] as const) {
        const answer = await h.call("POST", `/projects/${name}/init`, h.config, { config })
        expect(answer.status).toBe(400)
        expect(String(answer.body.error)).toContain(fragment)
      }
      expect((await h.call("POST", `/projects/${name}/init`, h.config, { force: true })).status).toBe(400)
      // plans/0325 D2: the retired subtask key is a request tombstone — any
      // value answers 400 from its own arm, the boolean the API once accepted
      // for "true" included, teaching the retirement and the fix operation.
      for (const value of ["off", "ondemand", "auto", "true", true]) {
        const retired = await h.call("POST", `/projects/${name}/init`, h.config, { config: { subtask: value } })
        expect(retired.status).toBe(400)
        expect(String(retired.body.error)).toBe(
          "config.subtask is retired (plans/0325): whole-task sessions are the only mode; the fix operation drops a stored copy (POST /projects/<project>/fix)",
        )
      }
      // plans/0321 B3 D2: the refused opt-ins' request tombstones, the same
      // shape — any value answers 400 from its own arm, the booleans the API
      // once accepted and the gate list it once called hand-edited.
      for (const [key, value, notice] of [
        ["testByDriver", true, "config.testByDriver is retired (plans/0321 B3): no grant hands its tests to a driver under the executor protocol; the fix operation drops a stored copy (POST /projects/<project>/fix)"],
        ["testByDriver", false, "config.testByDriver is retired (plans/0321 B3): no grant hands its tests to a driver under the executor protocol; the fix operation drops a stored copy (POST /projects/<project>/fix)"],
        ["handoverTest", true, "config.handoverTest is retired (plans/0321 B3): no grant hands its tests to a driver under the executor protocol; the fix operation drops a stored copy (POST /projects/<project>/fix)"],
        ["handoverTest", false, "config.handoverTest is retired (plans/0321 B3): no grant hands its tests to a driver under the executor protocol; the fix operation drops a stored copy (POST /projects/<project>/fix)"],
        ["acceptanceGate", ["implement"], "config.acceptanceGate is retired (a phase type declares its own gates — `Gate: acceptance` in its .opencode/auto/phases/<type>.md, plans/0321 B3); the fix operation drops a stored copy (POST /projects/<project>/fix)"],
        ["acceptanceGate", [], "config.acceptanceGate is retired (a phase type declares its own gates — `Gate: acceptance` in its .opencode/auto/phases/<type>.md, plans/0321 B3); the fix operation drops a stored copy (POST /projects/<project>/fix)"],
      ] as const) {
        const retired = await h.call("POST", `/projects/${name}/init`, h.config, { config: { [key]: value } })
        expect(retired.status, `${key}: ${JSON.stringify(value)}`).toBe(400)
        expect(String(retired.body.error), key).toBe(notice)
      }
      // plans/0328 D2: the keys with no reader — request tombstones, the same
      // shape. Any value answers 400 from its own arm: the values the API once
      // accepted, the floors the tool once wrote and a typo alike, each
      // naming what stands and the fix operation; `lanes`, the one that never
      // had a request key, leaves the no-flag arm for the same tombstone.
      for (const [key, value, notice] of UNREAD_KEY_REQUESTS) {
        const retired = await h.call("POST", `/projects/${name}/init`, h.config, { config: { [key]: value } })
        expect(retired.status, `${key}: ${JSON.stringify(value)}`).toBe(400)
        expect(String(retired.body.error), `${key}: ${JSON.stringify(value)}`).toBe(
          `config.${key} is retired (plans/0321 B2): ${notice}; the fix operation drops a stored copy (POST /projects/<project>/fix)`,
        )
      }
      await rm(dir, { recursive: true, force: true })
    })
  })

  test("amend revises one key and keeps the rest; it refuses without a key, without config.json, with the gate fields, and names fix on a strict failure", async () => {
    await withOps(async (h) => {
      const dir = await phasedProject("auto-ops-amend-", "am")
      const name = h.register(dir)
      const amended = await h.call("POST", `/projects/${name}/amend`, h.config, { config: { treeLanes: "on", scanExempt: ["fixtures/"] } })
      expect(amended.status).toBe(200)
      expect(has(amended.body, "✓ amended (treeLanes, scanExempt)")).toBe(true)
      const stored = JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text())
      expect(stored.treeLanes).toBe("on")
      expect(stored.mode).toBe("migrate")
      expect(stored.scanExempt).toEqual(["fixtures/"])
      // a fresh project stores neither refused opt-in (plans/0321 B3) nor any
      // key with no reader (plans/0328)
      expect(stored).not.toHaveProperty("testByDriver")
      expect(stored).not.toHaveProperty("handoverTest")
      expect(stored).not.toHaveProperty("acceptanceGate")
      expect(stored).not.toHaveProperty("contextLimit")
      expect(stored).not.toHaveProperty("agent")
      // no key → 400, the message naming both init-stamped keys no amend revises
      const keyless = await h.call("POST", `/projects/${name}/amend`, h.config, { config: {} })
      expect(keyless.status).toBe(400)
      expect(String(keyless.body.error)).toContain("the phases and mode keys are init-stamped machinery no amend revises — a round reshapes and takes its mode by its roadmap line")
      // the retired subtask key is a request tombstone on amend too, beside a live key (plans/0325)
      const retired = await h.call("POST", `/projects/${name}/amend`, h.config, { config: { subtask: "off", treeLanes: "off" } })
      expect(retired.status).toBe(400)
      expect(String(retired.body.error)).toContain("config.subtask is retired (plans/0325)")
      // the mode key on amend is the phases' twin (plans/0331): refused before
      // any value validation, beside a live key too — nothing written (the
      // re-read below)
      const modeRetired = await h.call("POST", `/projects/${name}/amend`, h.config, { config: { mode: "debug", treeLanes: "off" } })
      expect(modeRetired.status).toBe(400)
      expect(String(modeRetired.body.error)).toBe(`config.mode is retired on amend: ${amendRetiredSentence("mode")}`)
      // amend takes no gates: it discards no key
      const gated = await h.call("POST", `/projects/${name}/amend`, h.config, { config: { treeLanes: "off" }, confirm: true })
      expect(gated.status).toBe(400)
      expect(String(gated.body.error)).toContain("no overwrite confirmation to answer")
      // the refused opt-ins are request tombstones on amend too, beside a
      // live key (plans/0321 B3 — the handover-requires-test refusal that
      // once answered here retired with both keys)
      for (const key of ["testByDriver", "handoverTest", "acceptanceGate"] as const) {
        const optIn = await h.call("POST", `/projects/${name}/amend`, h.config, { config: { [key]: key === "acceptanceGate" ? [] : true, treeLanes: "off" } })
        expect(optIn.status, key).toBe(400)
        expect(String(optIn.body.error), key).toContain(`config.${key} is retired`)
      }
      // the keys with no reader likewise, beside a live key (plans/0328)
      for (const [key, value, notice] of UNREAD_KEY_REQUESTS) {
        const unread = await h.call("POST", `/projects/${name}/amend`, h.config, { config: { [key]: value, treeLanes: "off" } })
        expect(unread.status, `${key}: ${JSON.stringify(value)}`).toBe(400)
        expect(String(unread.body.error), `${key}: ${JSON.stringify(value)}`).toBe(
          `config.${key} is retired (plans/0321 B2): ${notice}; the fix operation drops a stored copy (POST /projects/<project>/fix)`,
        )
      }
      // the refusals wrote nothing: the file is re-read, not the earlier parse
      expect(JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text())).toEqual(stored)
      // a broken config loads strictly nowhere: the refusal names fix
      await Bun.write(join(dir, CONFIG_FILE), `${JSON.stringify({ ...CONFIG_DEFAULTS, phases: "am", commit: false }, null, 2)}\n`)
      const strict = await h.call("POST", `/projects/${name}/amend`, h.config, { config: { treeLanes: "off" } })
      expect(strict.status).toBe(409)
      expect(String(strict.body.error)).toContain("commit: false is retired")
      expect(linesOf(strict.body).some((line) => line.startsWith("fix: "))).toBe(true)
      // a stored refused opt-in likewise (plans/0321 B3): the strict load's
      // refusal carries the retirement, and the fix operation is named
      await Bun.write(join(dir, CONFIG_FILE), `${JSON.stringify({ ...CONFIG_DEFAULTS, phases: "am", testByDriver: true }, null, 2)}\n`)
      const optIn = await h.call("POST", `/projects/${name}/amend`, h.config, { config: { treeLanes: "off" } })
      expect(optIn.status).toBe(409)
      expect(String(optIn.body.error)).toContain("testByDriver: true is retired (no grant hands its tests to a driver under the executor protocol, plans/0321 B3): remove the key")
      expect(linesOf(optIn.body).some((line) => line.startsWith("fix: "))).toBe(true)
      // a stored key with no reader likewise (plans/0328): a stored
      // `"claude"` — the coding-agent choice until this retirement — refuses
      // with the fix operation named; the five floors every init wrote load
      // ignored, and the typed save sinks them unnamed.
      await Bun.write(join(dir, CONFIG_FILE), `${JSON.stringify({ ...CONFIG_DEFAULTS, phases: "am", agent: "claude" }, null, 2)}\n`)
      const unread = await h.call("POST", `/projects/${name}/amend`, h.config, { config: { treeLanes: "off" } })
      expect(unread.status).toBe(409)
      expect(String(unread.body.error)).toContain(
        'agent: "claude" is retired (the tool starts no session under the executor protocol — each agent claiming a grant brings its own host, plans/0321 B2): remove the key',
      )
      expect(linesOf(unread.body).some((line) => line.startsWith("fix: "))).toBe(true)
      await Bun.write(
        join(dir, CONFIG_FILE),
        `${JSON.stringify({ ...CONFIG_DEFAULTS, phases: "am", contextLimit: 64, idleTime: 10, idleMax: 0, autoNumber: true, wrapup: true }, null, 2)}\n`,
      )
      const floored = await h.call("POST", `/projects/${name}/amend`, h.config, { config: { treeLanes: "off" } })
      expect(floored.status).toBe(200)
      expect(JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text())).toEqual({ ...CONFIG_DEFAULTS, phases: "am" })
      // nothing to amend on an uninitialized directory — and (plans/0331: the
      // legacy .auto/config.json fallback retired) on one holding only the
      // pre-0004 file alike: init is named, the old mode and the fix that once
      // wrote the file from it are not
      const blank = await gitBlank("auto-ops-noconfig-")
      await mkdir(join(blank, ".auto"), { recursive: true })
      await Bun.write(join(blank, ".auto/config.json"), '{"mode":"debug"}\n')
      const blankName = h.register(blank)
      const nothing = await h.call("POST", `/projects/${blankName}/amend`, h.config, { config: { treeLanes: "off" } })
      expect(nothing.status).toBe(409)
      expect(String(nothing.body.error)).toContain(`nothing to amend: ${blank} has no ${CONFIG_FILE}; run the init operation (`)
      expect(String(nothing.body.error)).not.toMatch(/legacy|fix/)
      expect(await Bun.file(join(blank, ".auto/config.json")).text()).toBe('{"mode":"debug"}\n')
      await rm(dir, { recursive: true, force: true })
      await rm(blank, { recursive: true, force: true })
    })
  })

  // plans/0331: the retirement sentence is the core's one function's; this
  // shell's source keeps no copy of it — an output pin cannot tell a copy from
  // the function (the audit's finding), so the source is scanned here, the
  // shell's own suite over the shell's own module.
  test("the shell's source renders the retirement sentence from the core and keeps no copy of it (plans/0331)", () => {
    // A copy inside a template literal escapes its backticks — the scan reads
    // the source as it would print.
    const source = readFileSync(join(import.meta.dir, "..", "src", "ops.ts"), "utf8").replaceAll("\\`", "`")
    for (const marker of ["reshape by moving or adding its", "is declared by the `mode <name>` slot of its"]) expect(source, marker).not.toContain(marker)
    expect(source).toContain('amendRetiredSentence("mode")')
    expect(source).toContain('amendRetiredSentence("phases")')
  })

  // plans/0331 (plans/0321 Stage A3; 0137 D1's split for the mode): the request
  // grammar keeps config.mode as the birth choice on init — the value check
  // standing where the key is live — and retires it on amend alone.
  test("config.mode stays the request grammar's birth choice on init and is retired on amend alone (plans/0331)", async () => {
    await withOps(async (h) => {
      const dir = await gitBlank("auto-ops-mode-birth-")
      const name = h.register(dir)
      const born = await h.call("POST", `/projects/${name}/init`, h.config, { config: { mode: "fix", phases: "am" } })
      expect(born.status).toBe(200)
      expect(JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text())).toEqual({ ...CONFIG_DEFAULTS, mode: "fix", phases: "analysis,implement" })
      // the birth refusal stands on init: an unregistered name is the value
      // check, never a retirement
      const bad = await h.call("POST", `/projects/${name}/init`, h.config, { config: { mode: "not-a-mode" } })
      expect(bad.status).toBe(409)
      expect(linesOf(bad.body).some((line) => line.startsWith("config.mode must be a registered mode"))).toBe(true)
      expect(JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text()).mode).toBe("fix")
      // on amend the same name meets the retirement, not the value check
      const retired = await h.call("POST", `/projects/${name}/amend`, h.config, { config: { mode: "not-a-mode" } })
      expect(retired.status).toBe(400)
      expect(String(retired.body.error)).toBe(`config.mode is retired on amend: ${amendRetiredSentence("mode")}`)
      // a re-init still chooses: the birth choice is init's, every time
      const again = await h.call("POST", `/projects/${name}/init`, h.config, { confirm: true, cleanTree: true, config: { mode: "debug", phases: "am" } })
      expect(again.status).toBe(200)
      expect(JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text()).mode).toBe("debug")
      await rm(dir, { recursive: true, force: true })
    })
  })

  test("fix: the drift gate (dryrun) lists findings with the CLI's exit 1, the apply is gated, and manual findings report a person", async () => {
    await withOps(async (h) => {
      const dir = await phasedProject("auto-ops-fix-", "am")
      const name = h.register(dir)
      // clean → 200, nothing to fix
      expect((await h.call("POST", `/projects/${name}/fix`, h.config, { dryrun: true })).status).toBe(200)
      // plant drift: a retired key the rule table drops (committed, so the
      // apply's gates see the clean tree the CLI's would)
      const git = gitOf(dir)
      await Bun.write(join(dir, CONFIG_FILE), `${JSON.stringify({ ...CONFIG_DEFAULTS, phases: "am", verify: true }, null, 2)}\n`)
      await git("add", "-A")
      await git("commit", "-qm", "plant the retired key")
      const dry = await h.call("POST", `/projects/${name}/fix`, h.config, { dryrun: true })
      expect(dry.status).toBe(409)
      expect(dry.body.code).toBe(1)
      expect(has(dry.body, "fix: .opencode/auto/config.json: verify: true is retired")).toBe(true)
      expect(has(dry.body, "dryrun: nothing was changed")).toBe(true)
      expect(JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text()).verify).toBe(true)
      // the apply answers the two gates like init
      expect((await h.call("POST", `/projects/${name}/fix`, h.config, {})).status).toBe(428)
      const applied = await h.call("POST", `/projects/${name}/fix`, h.config, { confirm: true })
      expect(applied.status).toBe(200)
      expect(has(applied.body, "fixed: .opencode/auto/config.json: drop the key")).toBe(true)
      expect(JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text()).verify).toBeUndefined()
      // manual-only: a config that does not parse is a person's finding, never guessed
      await Bun.write(join(dir, CONFIG_FILE), "{ not json")
      await git("add", "-A")
      await git("commit", "-qm", "break the config")
      const manualDry = await h.call("POST", `/projects/${name}/fix`, h.config, { dryrun: true })
      expect(manualDry.status).toBe(409)
      expect(has(manualDry.body, "manual: .opencode/auto/config.json: not valid JSON")).toBe(true)
      const manualApply = await h.call("POST", `/projects/${name}/fix`, h.config, { confirm: true })
      expect(manualApply.status).toBe(409)
      expect(has(manualApply.body, "finding(s) need a person")).toBe(true)
      expect(await Bun.file(join(dir, CONFIG_FILE)).text()).toBe("{ not json")
      // uninitialized
      const blank = await gitBlank("auto-ops-fixblank-")
      const blankName = h.register(blank)
      const nothing = await h.call("POST", `/projects/${blankName}/fix`, h.config, { dryrun: true })
      expect(nothing.status).toBe(409)
      expect(String(nothing.body.error)).toContain("nothing to fix")
      await rm(dir, { recursive: true, force: true })
      await rm(blank, { recursive: true, force: true })
    })
  })

  test("reset: the plan is answered before the gates apply it; a filled brief is kept, and docs/ is never touched", async () => {
    await withOps(async (h) => {
      const dir = await phasedProject("auto-ops-reset-", "am")
      const name = h.register(dir)
      await Bun.write(join(dir, ".opencode", "auto", "brief.md"), "# Project brief\n\n## Goal\n\nThe human's own intent.\n")
      const git = gitOf(dir)
      await git("add", "-A")
      await git("commit", "-qm", "the filled brief")
      const unconfirmed = await h.call("POST", `/projects/${name}/reset`, h.config, {})
      expect(unconfirmed.status).toBe(428)
      expect(String(unconfirmed.body.question)).toContain("will be deleted/restored")
      const entries = unconfirmed.body.plan as { path: string; action: string; reason?: string }[]
      const brief = entries.find((entry) => entry.path === join(".opencode", "auto", "brief.md"))
      expect(brief?.action).toBe("keep")
      // The stub-remove rule retired with the stub model (plans/0133): a
      // brief on disk is an installed proposal or the person's amend write —
      // the core's own keep reason names both and leaves removal to the hand.
      expect(brief?.reason).toContain("installed approved proposal")
      expect(await Bun.file(join(dir, CONFIG_FILE)).exists()).toBe(true)
      const applied = await h.call("POST", `/projects/${name}/reset`, h.config, { confirm: true })
      expect(applied.status).toBe(200)
      expect(has(applied.body, "restored to the uninitialized state")).toBe(true)
      expect(await Bun.file(join(dir, CONFIG_FILE)).exists()).toBe(false)
      expect(await Bun.file(join(dir, ".opencode", "agent", "auto.md")).exists()).toBe(false)
      expect(await Bun.file(join(dir, ".opencode", "auto", "brief.md")).text()).toContain("The human's own intent")
      // a driver-written AGENTS.md is down to the empty shell after the strip,
      // so reset removes it whole (a human's prose around the block survives)
      expect(await Bun.file(join(dir, "AGENTS.md")).exists()).toBe(false)
      // the rounds and their documents are the work of humans and AI, not init's output
      expect(await Bun.file(join(dir, "docs", "R-01", "phases.md")).exists()).toBe(true)
      // a second reset answers the clean-tree gate: reset never commits, the
      // diff is left for review (the CLI's own rule)
      const second = await h.call("POST", `/projects/${name}/reset`, h.config, { confirm: true })
      expect(second.status).toBe(409)
      expect(second.body.gate).toBe("cleanTree")
      await rm(dir, { recursive: true, force: true })
    })
  })

  test("close over closeUnit: the Closed: field, the ticked index, the close commit — and the shape refusals before any read", async () => {
    await withOps(async (h) => {
      const dir = await fixtureProject("auto-ops-close-", {})
      const name = h.register(dir)
      const closed = await h.call("POST", `/projects/${name}/close`, h.control, { ref: TASK, reason: "superseded by the rewrite" })
      expect(closed.status).toBe(200)
      expect(closed.body.code).toBe(0)
      // The closing pointer names the shell's served channels — the executor
      // protocol and the plan operation — never a subcommand this binary
      // refuses (plans/0318; the line answered `<bin> run <dir>` before).
      expect(has(closed.body, "next: the executor protocol (POST /projects/<p>/executor/claim — execute grants) to continue, or the plan operation (POST /projects/<p>/plan)")).toBe(true)
      expect(has(closed.body, "opencode-auto-server run")).toBe(false)
      const done = await Bun.file(join(dir, "docs", TASK, "done.md")).text()
      expect(done).toContain("Closed: superseded by the rewrite")
      expect(await Bun.file(join(dir, "docs", TASK, "todo.md")).exists()).toBe(false)
      expect((await Bun.file(join(dir, "docs", "R-01", "P01-implement", "tasks.md")).text())).toContain(`- [x] ${TASK}`)
      const log = await gitOf(dir)("log", "--format=%s%n%b", "-3")
      expect(log).toContain("Auto-Stage: force-close")
      expect(log).toContain("superseded by the rewrite")
      // the explicit ref and the reason are the confirmation: no confirm field exists
      expect((await h.call("POST", `/projects/${name}/close`, h.control, { ref: TASK, reason: "x", confirm: true })).status).toBe(400)
      for (const [body, fragment] of [
        [{ reason: "x" }, "requires"],
        [{ ref: "T-1", reason: "x" }, "not a unit reference"],
        [{ ref: TASK }, "requires"],
        [{ ref: TASK, reason: "  " }, "non-empty"],
        [{ ref: TASK, reason: "two\nlines" }, "one line"],
        [{ ref: TASK, reason: "x", changes: "rebase" }, '"commit"|"stash"'],
      ] as const) {
        const answer = await h.call("POST", `/projects/${name}/close`, h.control, body)
        expect(answer.status).toBe(400)
        expect(String(answer.body.error)).toContain(fragment)
      }
      // a done unit and an unknown one are closeUnit's own refusals
      const again = await h.call("POST", `/projects/${name}/close`, h.control, { ref: TASK, reason: "again" })
      expect(again.status).toBe(409)
      expect(String(again.body.error)).toContain("already closed")
      const unknown = await h.call("POST", `/projects/${name}/close`, h.control, { ref: "T-099", reason: "x" })
      expect(unknown.status).toBe(409)
      expect(String(unknown.body.error)).toContain("not listed in any phase index")
      // an unconfigured directory has nothing to close into
      const blank = await gitBlank("auto-ops-closeblank-")
      const blankName = h.register(blank)
      const nothing = await h.call("POST", `/projects/${blankName}/close`, h.control, { ref: TASK, reason: "x" })
      expect(nothing.status).toBe(409)
      expect(String(nothing.body.error)).toContain("nothing to close")
      await rm(dir, { recursive: true, force: true })
      await rm(blank, { recursive: true, force: true })
    })
  })

  test("task-add over addTask: the document, the index line and the commit land through the core; the guard chain is planPrelude's own", async () => {
    await withOps(async (h) => {
      const dir = await fixtureProject("auto-ops-task-", {})
      const name = h.register(dir)
      const added = await h.call("POST", `/projects/${name}/tasks`, h.control, { title: "the second widget" })
      expect(added.status).toBe(200)
      expect(has(added.body, "✓ task T-002 added")).toBe(true)
      expect(has(added.body, "no session")).toBe(true)
      const todo = await Bun.file(join(dir, "docs", "T-002", "todo.md")).text()
      expect(todo).toContain("# T-002: the second widget")
      // The provenance notes name the adding operation and the claiming
      // side, never a retired CLI command (plans/0318).
      expect(todo).toContain("Added by the task-add operation: nothing restricted here — narrow it before a grant claims it if needed.")
      expect(todo).not.toContain("plan --new-task")
      expect((await Bun.file(join(dir, "docs", "R-01", "P01-implement", "tasks.md")).text())).toContain("- [ ] T-002 the second widget")
      expect(await gitOf(dir)("log", "--format=%s", "-2")).toContain("PLAN add T-002 the second widget")
      // shape refusals
      for (const [body, fragment] of [
        [{}, "one-line task title"],
        [{ title: "two\nlines" }, "one line"],
        [{ title: "x", bogus: 1 }, "unknown task-add field"],
      ] as const) {
        const answer = await h.call("POST", `/projects/${name}/tasks`, h.control, body)
        expect(answer.status).toBe(400)
        expect(String(answer.body.error)).toContain(fragment)
      }
      // the guard chain: a configured directory with no round established is planPrelude's own refusal
      const unestablished = await gitBlank("auto-ops-taskround-")
      await saveProjectConfig(unestablished, { ...CONFIG_DEFAULTS })
      const unName = h.register(unestablished)
      const refused = await h.call("POST", `/projects/${unName}/tasks`, h.control, { title: "too early" })
      expect(refused.status).toBe(409)
      // The m-mode pre-round guard is the analysis flow's (plans/0084): the
      // core's own refusal names it and the opening command.
      expect(String(refused.body.error)).toContain("no round exists yet: the project analysis comes first")
      await rm(dir, { recursive: true, force: true })
      await rm(unestablished, { recursive: true, force: true })
    })
  })

  test("the planPrelude boundary matrix — the surviving no-agent routes are served, the boundary routes refuse naming transfer", async () => {
    await withOps(async (h) => {
      // The project start (row 0, plans/0101 D4): a phased project with no
      // round established refuses — the analysis, the establishment and the
      // first plan task's construction are the transfer operation's, and
      // the core's own refusal names it through the surface seam (the
      // subcommand itself is retired, plans/0283).
      const dir = await phasedProject("auto-ops-establish-", "am")
      await rm(join(dir, "docs"), { recursive: true, force: true })
      await gitOf(dir)("add", "-A")
      await gitOf(dir)("commit", "-qm", "drop the round")
      const name = h.register(dir)
      const refusedStart = await h.call("POST", `/projects/${name}/plan`, h.control)
      expect(refusedStart.status).toBe(409)
      expect(refusedStart.body.code).toBe(1)
      expect(has(refusedStart.body, "is transfer's")).toBe(true)
      expect(has(refusedStart.body, "the transfer operation (POST /projects/<p>/transfer)")).toBe(true)
      expect(await Bun.file(join(dir, "docs", "R-01", "phases.md")).exists()).toBe(false)
      // Re-establish through the core (the fixture's own writer — the
      // daemon-side establishment flow is the transfer operation's, below),
      // committed as the clean baseline the drift case needs.
      await establishRound(dir, { phases: "am" })
      await gitOf(dir)("add", "-A")
      await gitOf(dir)("commit", "-qm", "re-establish the round")
      // the m-mode notices (rows 8 and 9) are served, not refused
      const manual = await fixtureProject("auto-ops-mplan-", {})
      const manualName = h.register(manual)
      const listed = await h.call("POST", `/projects/${manualName}/plan`, h.control)
      expect(listed.status).toBe(200)
      expect(has(listed.body, "lists 1 task(s) (1 pending)")).toBe(true)
      // The served surface (plans/0193 D3 / 0165-056's S30-04): the next-act
      // line names this shell's true channels — the daemon's executor and task-add
      // protocol — never `opencode-auto-server run <dir>`, the subcommand
      // this binary refuses with its usage error (the run operation itself
      // retired with POST /runs, plans/0282; execute grants run the phase).
      expect(has(listed.body, "the executor protocol (POST /projects/<p>/executor/claim — execute grants)")).toBe(true)
      expect(has(listed.body, "the task-add operation (POST /projects/<p>/tasks)")).toBe(true)
      const implicitAppend = await h.call("POST", `/projects/${manualName}/plan`, h.control, { input: "Add another task" })
      expect(implicitAppend.status).toBe(409)
      expect(has(implicitAppend.body, "the task-add operation (POST /projects/<p>/tasks)")).toBe(true)
      expect(has(listed.body, "opencode-auto-server run")).toBe(false)
      await rm(join(manual, "docs", "R-01", "P01-implement", "tasks.md"))
      const empty = await h.call("POST", `/projects/${manualName}/plan`, h.control)
      expect(empty.status).toBe(200)
      expect(has(empty.body, "no tasks listed")).toBe(true)
      // the drift refusal (row 3, 0206 D2): a mid-round phases reshape rides
      // its one channel — the released roadmap line (0137; the amend key is
      // retired, plans/0193 D4) — and plan refuses before any write naming
      // transfer as the reshape's apply; the committed re-derivation is the
      // advance's alone (the CLI mirror of this row: packages/auto's
      // phase-index-drift describe)
      await Bun.write(
        join(dir, "docs", "analysis.md"),
        "# Project analysis\n\nClarified: yes\n\n## Roadmap\n\n- R-01 adm — widen the round with a design phase\n",
      )
      await gitOf(dir)("add", "-A")
      await gitOf(dir)("commit", "-qm", "reshape R-01 by its roadmap line")
      const established = await Bun.file(join(dir, "docs", "R-01", "phases.md")).text()
      const refusedDrift = await h.call("POST", `/projects/${name}/plan`, h.control)
      expect(refusedDrift.status).toBe(409)
      expect(refusedDrift.body.code).toBe(1)
      expect(has(refusedDrift.body, "the phase index of round R-01 differs from the roadmap of docs/analysis.md")).toBe(true)
      expect(has(refusedDrift.body, "transfer re-derives the unstarted tail on its own commit")).toBe(true)
      expect(has(refusedDrift.body, "the transfer operation (POST /projects/<p>/transfer)")).toBe(true)
      // nothing written: the index keeps its established shape byte-for-byte
      // and no widened-phase directory or moved open-todo seed appears
      expect(await Bun.file(join(dir, "docs", "R-01", "phases.md")).text()).toBe(established)
      expect(await Bun.file(join(dir, "docs", "R-01", "P02-design", "todo.md")).exists()).toBe(false)
      expect(await Bun.file(join(dir, "docs", "R-01", "P03-implement", "todo.md")).exists()).toBe(false)
      expect(await Bun.file(join(dir, "docs", "R-01", "P02-implement", "todo.md")).exists()).toBe(true)
      // row 2 (plans/0101 D4): a phased COMPLETE round is transfer's too —
      // the round close and the next round's opening refuse here naming the
      // advance command (the round-close gate itself runs inside transfer).
      const closing = await phasedProject("auto-ops-roundclose-", "am")
      const closingName = h.register(closing)
      await phaseDone(closing, "P01-analysis")
      await phaseDone(closing, "P02-implement")
      const complete = await h.call("POST", `/projects/${closingName}/plan`, h.control)
      expect(complete.status).toBe(409)
      expect(complete.body.code).toBe(1)
      expect(has(complete.body, "complete and no plan task awaits dispatch")).toBe(true)
      expect(has(complete.body, "the transfer operation (POST /projects/<p>/transfer)")).toBe(true)
      expect(await Bun.file(join(closing, "docs", "R-02", "phases.md")).exists()).toBe(false)
      // an unconfigured directory refuses outright (the CLI's own rule)
      const blank = await gitBlank("auto-ops-planblank-")
      const blankName = h.register(blank)
      const nothing = await h.call("POST", `/projects/${blankName}/plan`, h.control)
      expect(nothing.status).toBe(409)
      expect(String(nothing.body.error)).toContain("nothing to plan")
      for (const d of [dir, manual, closing, blank]) await rm(d, { recursive: true, force: true })
    })
  })

  test("the plan unlock (P3c) — the agent-planning routes spawn planning runs; the request fields are the planning surface", async () => {
    await withOps(async (h) => {
      // The field vocabulary first (no spawn): input takes the text itself,
      // append rides an input, the CLI's local-file and flag spellings get
      // their pointers, newTask stays the task-add operation.
      const dir = await phasedProject("auto-ops-loop-", "am")
      const name = h.register(dir)
      expect((await h.call("POST", `/projects/${name}/plan`, h.control, { prompt: "plan this" })).status).toBe(400)
      expect((await h.call("POST", `/projects/${name}/plan`, h.control, { file: "/tmp/input.txt" })).status).toBe(400)
      // 0283: the append field is retired — the task-append session no
      // longer runs; the refusal teaches task-add and re-formulation.
      const bareAppend = await h.call("POST", `/projects/${name}/plan`, h.control, { append: true })
      expect(bareAppend.status).toBe(400)
      expect(String(bareAppend.body.error)).toContain("append\" is retired (plans/0283)")
      expect(String(bareAppend.body.error)).toContain("one task at a time")
      expect(String(bareAppend.body.error)).toContain("/tasks")
      const appendWithInput = await h.call("POST", `/projects/${name}/plan`, h.control, { append: true, input: "some input" })
      expect(appendWithInput.status).toBe(400)
      expect(String(appendWithInput.body.error)).toContain("append\" is retired (plans/0283)")
      const badInput = await h.call("POST", `/projects/${name}/plan`, h.control, { input: { text: "nested" } })
      expect(badInput.status).toBe(400)
      expect(String(badInput.body.error)).toContain('"input" takes the planning input text')
      const newTask = await h.call("POST", `/projects/${name}/plan`, h.control, { newTask: "a task" })
      expect(newTask.status).toBe(400)
      expect(String(newTask.body.error)).toContain("task-add operation")
      expect((await h.call("POST", `/projects/${name}/plan`, h.control, { bogus: 1 })).status).toBe(400)
      // 0282: the loop route answers the protocol teaching — the planning
      // session is pull-only work (the formulate grant), never a spawned
      // run; the input the request carried is refused by the prelude's
      // stops or persisted by nothing (this op spawns nothing).
      const loop = await h.call("POST", `/projects/${name}/plan`, h.control, { input: "plan this" })
      expect([200, 409]).toContain(loop.status)
      const loopBody = loop.body as { error?: string; lines?: string[] }
      expect(String(loopBody.error ?? loopBody.lines?.[0] ?? "").toLowerCase()).toContain("plan")
    })
  })

  // The 0135 info class through the API (plans/0160 D3): informational notes
  // are the recorded state, never drift — the dryrun answers the success
  // shape (the CLI's exit 0), and an apply with nothing fixable claims no
  // repair.
  test("fix: informational notes never gate — the dryrun is the success shape, the apply claims no repair", async () => {
    await withOps(async (h) => {
      const dir = await phasedProject("auto-ops-info-", "am")
      const name = h.register(dir)
      // A released roadmap whose R-01 line establishes a phases value that
      // diverges from the config key: the supersession note (info) is then
      // the layer's only finding.
      await Bun.write(
        join(dir, "docs", "analysis.md"),
        ["# Project analysis", "", "## Analysis", "", "- one widget.", "", "## Goals", "", "- migrate it.", "", "## Project brief", "", "- goal: migrated.", "", "## Roadmap", "", "- R-01 adm — migrate the widget", "", "Clarified: yes", ""].join("\n"),
      )
      const git = gitOf(dir)
      await git("add", "-A")
      await git("commit", "-qm", "the released roadmap diverges from the config key")
      const dry = await h.call("POST", `/projects/${name}/fix`, h.config, { dryrun: true })
      expect(dry.status).toBe(200)
      expect(dry.body.code).toBe(0)
      expect(has(dry.body, "config-layer notes")).toBe(true)
      expect(has(dry.body, "nothing to repair")).toBe(true)
      expect(((dry.body.findings as { class: string }[]) ?? []).every((finding) => finding.class === "info")).toBe(true)
      // the apply: no fixable finding, so no gate is asked and no repair
      // claimed — the honest result over an unchanged file
      const applied = await h.call("POST", `/projects/${name}/fix`, h.config, {})
      expect(applied.status).toBe(200)
      expect(has(applied.body, "\u2713 nothing to fix: the note(s) above are informational")).toBe(true)
      expect(has(applied.body, "repaired")).toBe(false)
      expect(JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text()).phases).toBe("am")
      await rm(dir, { recursive: true, force: true })
    })
  })

  // The daemon applies transfer in process. The project-start flow runs
  // from the analysis stub through release to the R-01 round-start gate.
  test("the transfer operation — the request shape, m mode's refusal, the nothing-to-advance stop, and the headless phased start through the analysis release", async () => {
    await withOps(async (h) => {
      // The person's analysis fill (the release-ready document): every
      // section carrying real content and one parsing roadmap line — the
      // release gate's own grammar (comments never count as content).
      const releasedAnalysis = [
        "# Project analysis",
        "",
        "## Analysis",
        "",
        "- one widget to migrate; the tree is small and self-contained.",
        "",
        "## Goals",
        "",
        "- migrate the widget to the new stack.",
        "",
        "## Project brief",
        "",
        "- goal: the widget migrated; the deliverable stands alone.",
        "",
        "## Roadmap",
        "",
        "- R-01 am — migrate the widget",
        "",
        "Clarified: yes",
        "",
      ].join("\n")
      // The field vocabulary first (no spawn): resynthesize is the one
      // field, everything else state-resolved.
      const dir = await phasedProject("auto-ops-xfer-", "am")
      const name = h.register(dir)
      for (const [body, fragment] of [
        [{ bogus: 1 }, "unknown transfer field"],
        [{ resynthesize: "yes" }, "resynthesize takes true|false"],
      ] as const) {
        const answer = await h.call("POST", `/projects/${name}/transfer`, h.control, body)
        expect(answer.status).toBe(400)
        expect(String(answer.body.error)).toContain(fragment)
      }
      // an unconfigured directory has nothing to advance
      const blank = await gitBlank("auto-ops-xferblank-")
      const blankName = h.register(blank)
      const nothing = await h.call("POST", `/projects/${blankName}/transfer`, h.control)
      expect(nothing.status).toBe(409)
      expect(String(nothing.body.error)).toContain("nothing to transfer")
      // m mode: the advance refuses — the deterministic op answers the
      // refused outcome (the core's own line; no session, no spawn).
      const manual = await fixtureProject("auto-ops-xferm-", {})
      const manualName = h.register(manual)
      const mStarted = await h.call("POST", `/projects/${manualName}/transfer`, h.control)
      expect(mStarted.status).toBe(409)
      expect(String(mStarted.body.error)).toContain("the advance held")
      // the fixture's established round with an empty task index: the
      // deterministic advance CONSTRUCTS the phase's formulation floor and
      // stops at the review seam — the exit-0 shape (the construction the
      // driver's own, the synthesize/formulate grants the follow-ups).
      const pending = await h.call("POST", `/projects/${name}/transfer`, h.control)
      expect(pending.status).toBe(200)
      expect((pending.body.lines as string[])[0]).toContain("the advance completed its apply and stopped")
      const index = (await readdir(join(dir, "docs", "R-01"), { recursive: true })).filter((entry) => String(entry).endsWith("tasks.md"))
      expect(index.length).toBeGreaterThan(0)
      await Bun.write(join(dir, ".opencode", "auto", "brief.md"), "# Project brief\n\nMigrate the widget.\n")
      await gitOf(dir)("add", "-A")
      await gitOf(dir)("commit", "-qm", "add the project brief")
      const reconstructed = await h.call("POST", `/projects/${name}/transfer`, h.control)
      expect(reconstructed.status).toBe(200)
      expect(reconstructed.body.lines).toContain("✓ reconstructed the formulation floor after policy changes in round")
      const kept = await h.call("POST", `/projects/${name}/transfer`, h.control)
      expect(kept.body.lines).toEqual(pending.body.lines)
      // the headless phased start: drop the round, transfer opens the
      // analysis (the stub written uncommitted for the person).
      const start = await phasedProject("auto-ops-xferstart-", "am")
      await rm(join(start, "docs"), { recursive: true, force: true })
      await gitOf(start)("add", "-A")
      await gitOf(start)("commit", "-qm", "drop the round")
      const startName = h.register(start)
      const opened = await h.call("POST", `/projects/${startName}/transfer`, h.control)
      expect([200, 409]).toContain(opened.status)
      expect(await Bun.file(join(start, "docs", "analysis.md")).exists()).toBe(true)
      // The release act's operation answers through the shell's served
      // channels (plans/0318): the awaiting stop names the clarify
      // operation, never the retired `<bin> clarify <dir>` command. (The
      // advance's own lines ride the daemon's console and log channel, not
      // the transfer body — the core's suites pin those under the service
      // profile.)
      const awaiting = await h.call("POST", `/projects/${startName}/clarify`, h.control)
      expect(awaiting.status).toBe(409)
      // The fresh stub has grammar problems: the held stop teaches the fix
      // and the re-run through the shell's clarify channel.
      expect(has(awaiting.body, "then re-run: the clarify operation (POST /projects/<p>/clarify) — or write `Clarified: yes` yourself once they are fixed")).toBe(true)
      expect(has(awaiting.body, "opencode-auto-server clarify")).toBe(false)
      // the person fills and releases (their document, their commit — or the
      // deterministic clarify op, the release act's one command)
      await Bun.write(join(start, "docs", "analysis.md"), releasedAnalysis)
      const git = gitOf(start)
      await git("add", "-A")
      await git("commit", "-qm", "the person releases the analysis")
      const established = await h.call("POST", `/projects/${startName}/transfer`, h.control)
      expect([200, 409]).toContain(established.status)
      expect(await Bun.file(join(start, "docs", "R-01", "phases.md")).exists()).toBe(true)
      for (const d of [dir, manual, blank, start]) await rm(d, { recursive: true, force: true })
    })
  }, 240_000)

  // The intent threading (plans/0288, 0286 F1's fix): the operation's
  // deterministic opts carried every config key except `intent`, so the
  // advance's pack-dependent halves read the built-in default pack on any
  // intent-bearing project — the field's wall-admission finding ("no
  // instrument", the igb boundary) reproduced here end to end: the sealing
  // phase's advance holds on the missing regression-cost lane row while the
  // project's own materialized pack declares it, and the wall closes once
  // the key rides. The plan and task-add literals share the shape (their
  // prelude arms have no reachable intent consumer today — the audit's
  // latent half; the key rides for the day one grows).
  test("the transfer operation threads the project's intent — the wall's admission reads the materialized pack, not the default", async () => {
    await withOps(async (h) => {
      // The wall-project shape (auto-core test/wall.test.ts's fixture): a
      // sealing phase type, a corpus behind a tracked root symlink with the
      // stamped allow, the phase's artifacts done, a valid handover — plus
      // this ruling's own ingredient: the lane pack materialized under the
      // project's OWN intent name (config intent "site-pack"), never the
      // default overlay, so the default-pack read is the measured defect.
      const dir = await gitBlank("auto-ops-intent-")
      const corpus = await mkdtemp(join(homedir(), "auto-ops-intent-corpus-"))
      await Bun.write(join(corpus, "timer.c"), "void tick(void) {}\n")
      await Bun.write(join(dir, ".gitignore"), ".auto/\ntmp/\nopencode.json\n")
      await mkdir(join(dir, ".opencode", "auto", "phases"), { recursive: true })
      await Bun.write(join(dir, ".opencode", "auto", "phases", "spec-read.md"), [
        "# Spec read", "", "Wall: seal linux", "Phase-artifacts: spec-notes.md", "Task-artifacts: notes.md", "", "## plan duties", "", "Read the reference, distill the notes.", "", "<!-- auto: eof -->", "",
      ].join("\n"))
      await mkdir(join(dir, ".opencode", "auto", "intents"), { recursive: true })
      await Bun.write(join(dir, ".opencode", "auto", "intents", "site-pack.md"), [
        "# site-pack", "", "## quality", "", "### test-lanes", "", "divergence:", "Command: true", "Cost: regression", "Surfaces: .", "Exclusive: no", "",
      ].join("\n"))
      await saveProjectConfig(dir, { ...CONFIG_DEFAULTS, phases: "spec-read,implement", intent: "site-pack" })
      await Bun.write(join(dir, "opencode.json"), JSON.stringify({ permission: { external_directory: { [`${corpus}/**`]: "allow" } } }, null, 2) + "\n")
      await symlink(corpus, join(dir, "linux"))
      await establishRound(dir, { phases: "spec-read,implement" })
      const phase = join("docs", "R-01", "P01-spec-read")
      await Bun.write(join(dir, phase, "spec-notes.md"), "# Spec notes\n\nBehavior only.\n\n<!-- auto: eof -->\n")
      await Bun.write(join(dir, phase, "tasks.md"), "# Tasks\n\n- [x] T-001 read the timer\n")
      await Bun.write(join(dir, phase, "handover.md"), [
        "# Handover (R-01.P01)", "", "## Key decisions", "", "- behavior only.", "", "## Constraints and pitfalls", "", "- none.", "", "## Required reading for the next phase", "", "- spec-notes.md", "", "## Artifact index", "", "- spec-notes.md", "",
      ].join("\n"))
      await mkdir(join(dir, "docs", "T-001"), { recursive: true })
      await Bun.write(join(dir, "docs", "T-001", "done.md"), "# T-001 read the timer\n\nPhase: R-01.P01\n\n## Goal\n\nRead the timer.\n\n## Scope\n\nThe spec notes.\n\n## Acceptance\n\nThe notes exist.\n")
      await Bun.write(join(dir, "docs", "T-001", "notes.md"), "# Notes (T-001)\n\nContracts at the boundary.\n\n<!-- auto: eof -->\n")
      const git = gitOf(dir)
      await git("add", "-A")
      await git("commit", "-qm", "the spec room's work, door standing")
      const name = h.register(dir)
      const advanced = await h.call("POST", `/projects/${name}/transfer`, h.control)
      // The wall closed: the admission found the project's own lane row
      // (green at the tree about to go clean), the door is gone and the
      // allow retired to the deny — the pre-fix shape held the boundary on
      // the default pack's missing instrument instead (the door standing).
      expect([200, 409]).toContain(advanced.status)
      expect(existsSync(join(dir, "linux"))).toBe(false)
      expect(JSON.parse(await Bun.file(join(dir, "opencode.json")).text()).permission.external_directory).toEqual({ [`${corpus}/**`]: "deny" })
      expect(await findWallCommit(dir)).toBeDefined()
      await rm(corpus, { recursive: true, force: true })
      await rm(dir, { recursive: true, force: true })
    })
  }, 240_000)

  // The reconcile operation (plans/0287, 0285's person-terminus): the
  // executor ledger's dead-letter reconciliation over the coordinator — the
  // automatic sweep (a person-completed unit's expired unbooked lease) and
  // the honest answers (nothing to do, no lease on the unit, the request
  // vocabulary, the scope, the lock family's 423).
  test("the reconcile operation — the automatic sweep books a person-completed unit's dead lease; the field vocabulary, scope and lock answers", async () => {
    await withOps(async (h) => {
      const dir = await phasedProject("auto-ops-reconcile-", "implement")
      // One person-completed unit (the done rename and the tick, the 0274
      // amendment class) and one open unit behind it.
      const plan = join("docs", "R-01", "P01-implement")
      await mkdir(join(dir, plan), { recursive: true })
      await Bun.write(join(dir, plan, "tasks.md"), "# Tasks\n\n- [x] T-001 First\n- [ ] T-002 Second\n")
      await mkdir(join(dir, "docs", "T-001"), { recursive: true })
      await mkdir(join(dir, "docs", "T-002"), { recursive: true })
      await Bun.write(join(dir, "docs", "T-001", "done.md"), "# First\n\n## Goal\n\nDone by the person.\n")
      await Bun.write(join(dir, "docs", "T-002", "todo.md"), "# Second\n\n## Goal\n\nOpen work.\n")
      const git = gitOf(dir)
      await git("add", "-A")
      await git("-c", "user.name=Person", "-c", "user.email=person@example.invalid", "commit", "-qm", "person: complete T-001")
      // The dead lease: an expired execute grant over the completed unit,
      // never booked — the field shape of plans/0285.
      const ledger = join(dir, ".auto", "executor-progress.json")
      await mkdir(join(dir, ".auto"), { recursive: true })
      const base = (await git("rev-parse", "HEAD")).trim()
      await Bun.write(ledger, JSON.stringify([{
        grant: { id: "T-001 exec 1", kind: "execute", unit: "T-001", title: "First", prompt: "", lease: "dead-lease", attempt: 1, workspace: dir, deadline: 1, budget: 60 },
        holder: { token: "worker", channel: "work" },
        base,
        issued: 1,
      }]))
      const name = h.register(dir)
      // The field vocabulary and the scope.
      expect((await h.call("POST", `/projects/${name}/reconcile`, h.control, { task: "T-001" })).status).toBe(400)
      expect((await h.call("POST", `/projects/${name}/reconcile`, h.control, { unit: 7 })).status).toBe(400)
      expect((await h.call("POST", `/projects/${name}/reconcile`, h.read, {})).status).toBe(403)
      // The automatic sweep books the dead letter with the finding line
      // (every op's head sweeps — this is the first op to open the
      // coordinator).
      const swept = await h.call("POST", `/projects/${name}/reconcile`, h.control, {})
      expect(swept.status).toBe(200)
      expect(JSON.stringify(swept.body)).toContain("reconciled the dead lease T-001 exec 1 on T-001")
      expect(JSON.stringify(swept.body)).toContain("the person's completion")
      // The honest no-lease answer for an unleased unit.
      const none = await h.call("POST", `/projects/${name}/reconcile`, h.control, { unit: "T-002" })
      expect(none.status).toBe(200)
      expect(JSON.stringify(none.body)).toContain("no lease stands on T-002")
      const entries = JSON.parse(await Bun.file(ledger).text()) as { booking?: { receipt?: { kind: string; by: string } } }[]
      expect(entries[0]!.booking?.receipt).toEqual({ kind: "reconciled", by: "person-completion" })
      // Idempotent: the second sweep answers nothing-to-do.
      const again = await h.call("POST", `/projects/${name}/reconcile`, h.control, {})
      expect(again.status).toBe(200)
      expect(JSON.stringify(again.body)).toContain("nothing to reconcile")
      // The lock family's answer beside a live holder.
      const releaseHolder = await plantLiveLock(dir)
      try {
        const held = await h.call("POST", `/projects/${name}/reconcile`, h.control, {})
        expect(held.status).toBe(423)
        expect(String(held.body.error)).toContain("holds the run lock")
      } finally {
        await releaseHolder()
        await rm(dir, { recursive: true, force: true })
      }
    })
  })

  // plans/0339 (field record 0337 finding 2): the operation over a booked
  // report that awaits its settlement — neither sweep's class, the state the
  // field measured answering "nothing to reconcile" on both arms. The named
  // unit answers the channel that resumes the settlement; the untargeted
  // letter stands; the operation books nothing and runs no settlement.
  test("the reconcile operation names the pending report's channel for its unit (plans/0339)", async () => {
    await withOps(async (h) => {
      const dir = await phasedProject("auto-ops-reconcile-pending-", "implement")
      const plan = join("docs", "R-01", "P01-implement")
      await mkdir(join(dir, plan), { recursive: true })
      await Bun.write(join(dir, plan, "tasks.md"), "# Tasks\n\n- [ ] T-001 First\n")
      await mkdir(join(dir, "docs", "T-001"), { recursive: true })
      await Bun.write(join(dir, "docs", "T-001", "todo.md"), "# First\n\n## Goal\n\nOpen work.\n")
      const git = gitOf(dir)
      await git("add", "-A")
      await git("-c", "user.name=Person", "-c", "user.email=person@example.invalid", "commit", "-qm", "task fixture")
      // The booked report: ended, never receipted, its lease dead — the
      // ledger shape the field's T-068 sat in.
      const ledger = join(dir, ".auto", "executor-progress.json")
      await mkdir(join(dir, ".auto"), { recursive: true })
      const base = (await git("rev-parse", "HEAD")).trim()
      await Bun.write(ledger, JSON.stringify([{
        grant: { id: "T-001 exec 1", kind: "execute", unit: "T-001", title: "First", prompt: "", lease: "booked", attempt: 1, workspace: dir, deadline: 1, budget: 60 },
        holder: { token: "worker", channel: "work" },
        base,
        issued: 1,
        booking: { outcome: "ended" },
      }]))
      const name = h.register(dir)
      const named = await h.call("POST", `/projects/${name}/reconcile`, h.control, { unit: "T-001" })
      expect(named.status).toBe(200)
      expect(has(named.body, "T-001's booked report T-001 exec 1 awaits its settlement")).toBe(true)
      expect(has(named.body, "retry the original report pair (its token's brief re-serves the pair) or any claim")).toBe(true)
      const untargeted = await h.call("POST", `/projects/${name}/reconcile`, h.control, {})
      expect(has(untargeted.body, "nothing to reconcile")).toBe(true)
      const entries = JSON.parse(await Bun.file(ledger).text()) as { booking?: { outcome?: string; receipt?: unknown } }[]
      expect(entries[0]!.booking).toEqual({ outcome: "ended" })
      await rm(dir, { recursive: true, force: true })
    })
  })

  // plans/0349 D2 (the attempt cap's exit): the forced arm over a unit whose
  // step stands at the cap hands the step back — the reply names it, the
  // ledger's entries carry the facet, a second call restores nothing more,
  // and the unit-less sweep never restores (the person's act alone).
  test("the reconcile operation hands an exhausted step back by name — the reply's line, the ledger's facet, the unit-less sweep restoring nothing (plans/0349)", async () => {
    await withOps(async (h) => {
      const dir = await phasedProject("auto-ops-reconcile-cap-", "implement")
      const plan = join("docs", "R-01", "P01-implement")
      await mkdir(join(dir, plan), { recursive: true })
      await Bun.write(join(dir, plan, "tasks.md"), "# Tasks\n\n- [ ] T-001 First\n")
      await mkdir(join(dir, "docs", "T-001"), { recursive: true })
      await Bun.write(join(dir, "docs", "T-001", "todo.md"), "# First\n\n## Goal\n\nOpen work.\n")
      const git = gitOf(dir)
      await git("add", "-A")
      await git("-c", "user.name=Person", "-c", "user.email=person@example.invalid", "commit", "-qm", "task fixture")
      // Three dead leases under one step id over the open unit — the
      // ledger shape the estate's lanes sat in (every entry counting).
      const ledger = join(dir, ".auto", "executor-progress.json")
      await mkdir(join(dir, ".auto"), { recursive: true })
      const base = (await git("rev-parse", "HEAD")).trim()
      await Bun.write(ledger, JSON.stringify([1, 2, 3].map((attempt) => ({
        grant: { id: "T-001 exec 1", kind: "execute", unit: "T-001", title: "First", prompt: "", lease: `dead-${attempt}`, attempt, workspace: dir, deadline: 1, budget: 60 },
        holder: { token: "worker", channel: "work" },
        base,
        issued: 1,
      }))))
      const name = h.register(dir)
      const facet = async () => (JSON.parse(await Bun.file(ledger).text()) as { handedBack?: true }[]).map((entry) => entry.handedBack)
      const swept = await h.call("POST", `/projects/${name}/reconcile`, h.control, {})
      expect(swept.status).toBe(200)
      expect(has(swept.body, "nothing to reconcile")).toBe(true)
      expect(await facet()).toEqual([undefined, undefined, undefined])
      const forced = await h.call("POST", `/projects/${name}/reconcile`, h.control, { unit: "T-001" })
      expect(forced.status).toBe(200)
      expect((forced.body as { lines: string[] }).lines).toHaveLength(4)
      expect(has(forced.body, "reconciled the dead lease T-001 exec 1 on T-001 — the person's reconcile operation named the unit")).toBe(true)
      expect((forced.body as { lines: string[] }).lines[3]).toBe("ℹ handed back T-001 exec 1 on T-001 — the person's reconcile operation named the unit; 3 spent attempts return, the step is claimable again")
      expect(await facet()).toEqual([true, true, true])
      const again = await h.call("POST", `/projects/${name}/reconcile`, h.control, { unit: "T-001" })
      expect(has(again.body, "nothing to reconcile")).toBe(true)
      expect(await facet()).toEqual([true, true, true])
      await rm(dir, { recursive: true, force: true })
    })
  })

  // plans/0350 D2 (the refused report's exit): the operation naming a unit
  // whose never-staged booked report stands over a unit the record reads
  // done — the ledger shape the field measured answering the retry channel
  // alone (the report left booked, the lane behind it). The head sweep books
  // the report at the op's own head, the landing guard refusing it; the
  // reply carries the booking's line, the ledger the reconciled receipt with
  // the person's provenance and the guard's cause kept beside the holder's
  // note; a second call books nothing more.
  test("the reconcile operation books a refused report over a completed unit — the reply's line, the ledger's receipt and note, the second call booking nothing (plans/0350)", async () => {
    await withOps(async (h) => {
      const dir = await phasedProject("auto-ops-reconcile-refused-", "implement")
      const plan = join("docs", "R-01", "P01-implement")
      await mkdir(join(dir, plan), { recursive: true })
      await Bun.write(join(dir, plan, "tasks.md"), "# Tasks\n\n- [ ] T-001 First\n")
      await mkdir(join(dir, "docs", "T-001"), { recursive: true })
      await Bun.write(join(dir, "docs", "T-001", "todo.md"), "# First\n\n## Goal\n\nOpen work.\n")
      const git = gitOf(dir)
      await git("add", "-A")
      await git("-c", "user.name=Person", "-c", "user.email=person@example.invalid", "commit", "-qm", "task fixture")
      const base = (await git("rev-parse", "HEAD")).trim()
      // The booked report: ended, never staged, never receipted — its
      // settlement refused over a window the person's completion then moved.
      const ledger = join(dir, ".auto", "executor-progress.json")
      await mkdir(join(dir, ".auto"), { recursive: true })
      await Bun.write(ledger, JSON.stringify([{
        grant: { id: "T-001 verify 1", kind: "verify", unit: "T-001", title: "First", prompt: "", lease: "booked", attempt: 1, workspace: dir, deadline: 1, budget: 60 },
        holder: { token: "worker", channel: "work" },
        base,
        issued: 1,
        booking: { outcome: "ended", note: "judged FAIL" },
      }]))
      // The person's completion above the booked base.
      await git("mv", "docs/T-001/todo.md", "docs/T-001/done.md")
      await Bun.write(join(dir, plan, "tasks.md"), "# Tasks\n\n- [x] T-001 First\n")
      await git("add", "-A")
      await git("-c", "user.name=Person", "-c", "user.email=person@example.invalid", "commit", "-qm", "person: T-001 completed")
      const name = h.register(dir)
      const named = await h.call("POST", `/projects/${name}/reconcile`, h.control, { unit: "T-001" })
      expect(named.status).toBe(200)
      expect(has(named.body, "reconciled the booked report T-001 verify 1 on T-001 — the unit reads done in the durable record (the person's completion); the report never landed and books without landing.")).toBe(true)
      expect(has(named.body, "awaits its settlement")).toBe(false)
      const entries = JSON.parse(await Bun.file(ledger).text()) as { booking?: { note?: string; receipt?: unknown } }[]
      expect(entries[0]!.booking!.receipt).toEqual({ kind: "reconciled", by: "person-completion" })
      expect(entries[0]!.booking!.note).toBe(`judged FAIL (reconciled: the unit reads done in the durable record (the person's completion); the report never landed — nothing of it was staged or committed; the settlement refused: HEAD moved outside the booked share since its booked base ${base.slice(0, 7)}. Only an execute share lands over person amendments.)`)
      const again = await h.call("POST", `/projects/${name}/reconcile`, h.control, { unit: "T-001" })
      expect(has(again.body, "reconciled the booked report")).toBe(false)
      await rm(dir, { recursive: true, force: true })
    })
  })

  test("the lock rules: the config ops refuse under a planted live holder, the lock-acquiring ops answer 423, and the read-only halves run beside it", async () => {
    await withOps(async (h) => {
      const dir = await fixtureProject("auto-ops-locked-", {})
      // complete the config layer the way init does (the ignore set's local-only
      // entries included), so the drift gate is clean; no brief — init writes
      // none (plans/0133), and a missing brief is no finding; opencode.json
      // and the agent contract are the host's own since plans/0296 — nothing
      // left to complete
      await ensurePointer(dir)
      await ensureInitGitignore(dir)
      const git = gitOf(dir)
      await git("add", "-A")
      await git("commit", "-qm", "config layer complete")
      const name = h.register(dir)
      const releaseHolder = await plantLiveLock(dir)
      try {
        for (const [op, token, body] of [
          ["init", h.config, {}],
          ["amend", h.config, { config: { treeLanes: "off" } }],
          ["reset", h.config, { confirm: true }],
          ["fix", h.config, { confirm: true }],
        ] as const) {
          const answer = await h.call("POST", `/projects/${name}/${op}`, token, body)
          expect(answer.status).toBe(423)
          expect(String(answer.body.error)).toContain("holds the run lock")
        }
        for (const [op, body] of [
          ["close", { ref: TASK, reason: "x" }],
          ["tasks", { title: "x" }],
          ["plan", {}],
          ["reconcile", {}],
        ] as const) {
          const answer = await h.call("POST", `/projects/${name}/${op}`, h.control, body)
          expect(answer.status).toBe(423)
          expect(String(answer.body.error)).toContain("holds the run lock")
        }
        // beside the live holder: the read-only halves (the CLI's own skip list)
        expect((await h.call("POST", `/projects/${name}/fix`, h.config, { dryrun: true })).status).toBe(200)
      } finally {
        await releaseHolder()
        await rm(dir, { recursive: true, force: true })
      }
    })
  })

  test("the operations write nothing of the driver's own state: no .auto/ writes, no unit renames, no index ticks outside the core", async () => {
    await withOps(async (h) => {
      const dir = await fixtureProject("auto-ops-writes-", {})
      const name = h.register(dir)
      const init = await h.call("POST", `/projects/${name}/init`, h.config, { confirm: true, cleanTree: true })
      expect(init.status).toBe(200)
      // init never commits either (the diff is left for review); the close
      // that follows holds the same clean-tree rule the CLI's does
      const git = gitOf(dir)
      await git("add", "-A")
      await git("commit", "-qm", "the init overwrite")
      const closed = await h.call("POST", `/projects/${name}/close`, h.control, { ref: TASK, reason: "checking writes" })
      expect(closed.status).toBe(200)
      // .auto/ holds no lock of this operation (the core released it)
      const auto = await readdir(join(dir, ".auto")).catch(() => [] as string[])
      expect(auto.filter((entry) => entry === "run.lock")).toEqual([])
      // the only todo.md → done.md rename and index tick are the core's (closeUnit's own)
      expect(await Bun.file(join(dir, "docs", TASK, "done.md")).exists()).toBe(true)
      await rm(dir, { recursive: true, force: true })
    })
  })
})

// The acceptance grep, as a test: no module of this package writes into a
// target directory's `.auto/`, `docs/` unit state or an index file — the
// operations reach disk only through the core's functions.
describe("the write boundary of the operations (constitutional)", () => {
  test("the package's own source holds no direct write into .auto/, docs/ or an index file of a target directory", async () => {
    const src = join(import.meta.dir, "..", "src")
    const offenders: string[] = []
    const walk = async (directory: string): Promise<void> => {
      for (const entry of await readdir(directory, { withFileTypes: true })) {
        const path = join(directory, entry.name)
        if (entry.isDirectory()) await walk(path)
        else if (/\.ts$/.test(entry.name)) {
          const text = await Bun.file(path).text()
          for (const match of text.matchAll(/Bun\.write\(/g)) {
            const line = text.slice(0, match.index ?? 0).split("\n").length
            const around = text.slice(match.index ?? 0, (match.index ?? 0) + 160)
            if (/\.auto|docs|phases\.md|tasks\.md|done\.md|todo\.md/.test(around)) offenders.push(`${path.replace(src + "/", "")}:${line}: ${around.split("\n")[0]}`)
          }
        }
      }
    }
    await walk(src)
    expect(offenders.join("\n")).toBe("")
  })
})

// plans/0346 D2/D3: the operation journal and the held reply's own lines. The
// estate's field record (2026-12-04): one fixed sentence answered a 46-hour
// hold whose cause existed only in the daemon's console. The core's log seam
// gained a sink (D1); the daemon catches every operation's printed lines per
// request, journals them under its data directory and — on a refusal or a
// hold — appends the stop lines behind the operation's head sentence with
// the full record's path.
describe("the operation journal (plans/0346 D2/D3)", () => {
  // The stamp is the core's own run-log spelling (UTC, to the second).
  const JOURNAL = /^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}-\d{2}-transfer(-\d+)?\.log$/
  const journalLines = async (path: string): Promise<string[]> => (await Bun.file(path).text()).trimEnd().split("\n")
  // The journal file's name — the record path's last segment.
  const base = (record: unknown): string => String(record).split("/").at(-1)!

  test("a held advance carries its own stop lines and the full record behind its head sentence — which names both; the journal under the data dir holds the same lines; a served operation carries the record field alone", async () => {
    await withOps(async (h) => {
      // The headless phased start: the round dropped, the first advance opens
      // the analysis stub (served, exit 0), the second meets the stub's
      // grammar problems (held, exit 2 — the gate the stub's own lines name).
      const dir = await phasedProject("auto-ops-journal-", "am")
      await rm(join(dir, "docs"), { recursive: true, force: true })
      const git = gitOf(dir)
      await git("add", "-A")
      await git("commit", "-qm", "drop the round")
      const name = h.register(dir)
      const root = join(h.dataDir, "ops", name)

      const opened = await h.call("POST", `/projects/${name}/transfer`, h.control)
      expect(opened.status).toBe(200)
      expect(opened.body.code).toBe(0)
      // The served shape: the operation's own sentence alone, and the record.
      expect(opened.body.lines).toEqual(["✓ the advance completed its apply and stopped (exit 0): the review, round-open or roadmap-exhausted stop"])
      expect(opened.body.record).toBe(join(root, base(opened.body.record)))
      expect(base(opened.body.record)).toMatch(JOURNAL)
      // The journal carries what the advance printed — the analysis-opened
      // lines the reply's one sentence only summarized. (The daemon's first
      // operation may lead with the core's one-time switches line: the
      // profile records verbose detail, and the sink rides the record level.)
      const openedLines = await journalLines(String(opened.body.record))
      expect(openedLines.slice(-3)).toEqual([
        expect.stringMatching(/^✓ the project analysis is open: docs\/analysis\.md written \(a stub with section hints\)$/),
        expect.stringMatching(/^next: work with your coding agent on docs\/analysis\.md /),
        expect.stringMatching(/^then release it: the clarify operation \(POST \/projects\/<p>\/clarify\) /),
      ])
      expect(openedLines.slice(0, -3).every((line) => line.startsWith("⚙ experimental switches"))).toBe(true)

      const held = await h.call("POST", `/projects/${name}/transfer`, h.control)
      expect(held.status).toBe(409)
      expect(held.body.code).toBe(2)
      // The head sentence stays first and the `error` field carries it. Since
      // plans/0346's follow-up it names what follows (it used to send the
      // reader to the daemon's console alone) — its two claims are the two
      // assertions below: the advance's own lines follow it, the full
      // record's line comes last.
      expect(String(held.body.error)).toMatch(/^⏸ the advance held \(exit 2\): a gate, pending work, a missing distillation, a round-close check, or a state error — the advance's own lines follow; the full record is named last$/)
      const lines = linesOf(held.body)
      expect(lines[0]).toBe(String(held.body.error))
      expect(lines[1]).toMatch(/^⏸ docs\/analysis\.md has problems that hold its release:$/)
      expect(lines.some((line) => line.includes("fix them with your agent"))).toBe(true)
      expect(lines.at(-1)).toBe(`full record: ${held.body.record}`)
      expect(held.body.record).toBe(join(root, base(held.body.record)))
      expect(String(held.body.record)).not.toBe(opened.body.record)
      // The journal file exists and holds exactly the stop lines the reply
      // carries (the buffer's own head is its first line — the whole record).
      expect(await journalLines(String(held.body.record))).toEqual(lines.slice(1, -1))
      // The head's two claims, read off the reply itself: a stop line follows
      // the head, and nothing follows the full record's line.
      expect(lines[1]?.startsWith("⏸")).toBe(true)
      expect(lines.filter((line) => line.startsWith("full record: "))).toHaveLength(1)
      // One journal per run, both under the data directory's own tree.
      expect((await readdir(root)).map((entry) => String(entry)).sort()).toEqual(
        [opened.body.record, held.body.record].map((path) => String(path).split("/").at(-1)!).sort(),
      )
      await rm(dir, { recursive: true, force: true })
    })
  }, 120_000)

  test("two operations on two projects started together journal only their own lines — the per-request scope never mixes them", async () => {
    await withOps(async (h) => {
      // One project answers m mode's refusal (a one-line stop), the other's
      // advance constructs its formulation floor (the served shape, three
      // printed lines) — the two journals are told apart by content.
      const manual = await fixtureProject("auto-ops-journal-m-", {})
      const manualName = h.register(manual)
      const phased = await phasedProject("auto-ops-journal-p-", "am")
      const phasedName = h.register(phased)
      const [refused, served] = await Promise.all([
        h.call("POST", `/projects/${manualName}/transfer`, h.control),
        h.call("POST", `/projects/${phasedName}/transfer`, h.control),
      ])
      expect(refused.status).toBe(409)
      expect(refused.body.code).toBe(1)
      expect(linesOf(refused.body)).toEqual([
        expect.stringMatching(/^⏸ the advance held \(exit 1\): /),
        expect.stringMatching(/^⏸ transfer applies to phased projects: this one runs m mode /),
        `full record: ${refused.body.record}`,
      ])
      expect(served.status).toBe(200)
      expect(linesOf(served.body)).toHaveLength(1)
      // Each record sits under its own project's directory and holds that
      // project's lines alone.
      const own = async (answer: Answer, project: string, mine: RegExp, theirs: RegExp) => {
        expect(answer.body.record).toBe(join(h.dataDir, "ops", project, base(answer.body.record)))
        const files = await readdir(join(h.dataDir, "ops", project))
        expect(files).toHaveLength(1)
        expect(files[0]).toBe(base(answer.body.record))
        const text = (await journalLines(String(answer.body.record))).join("\n")
        expect(text).toMatch(mine)
        expect(text).not.toMatch(theirs)
      }
      await own(refused, manualName, /^⏸ transfer applies to phased projects/m, /formulation task/)
      await own(served, phasedName, /formulation task .* constructed/, /transfer applies to phased projects/)
      for (const d of [manual, phased]) await rm(d, { recursive: true, force: true })
    })
  }, 120_000)

  test("a journal that cannot be written: the held reply still carries its stop lines, its last line names the failure and the body carries no record; a served operation is unaffected (plans/0346, the follow-up's ruling)", async () => {
    await withOps(async (h) => {
      // A file where each project's journal directory should be: the write
      // fails before any line lands (the runtime answers EEXIST at the
      // mkdir). One project's transfer is held (m mode's one-line refusal),
      // the other's is served (its formulation floor constructed).
      const manual = await fixtureProject("auto-ops-journal-m-", {})
      const manualName = h.register(manual)
      const phased = await phasedProject("auto-ops-journal-p-", "am")
      const phasedName = h.register(phased)
      await mkdir(join(h.dataDir, "ops"), { recursive: true })
      const planted = "a file where the journal directory should be\n"
      for (const name of [manualName, phasedName]) await Bun.write(join(h.dataDir, "ops", name), planted)

      const held = await h.call("POST", `/projects/${manualName}/transfer`, h.control)
      expect(held.status).toBe(409)
      expect(held.body.code).toBe(1)
      // The degradation renders its fallback (P12): the head sentence stays
      // true — the advance's own line follows it — and the record's line,
      // last, names the failure instead of a path; nothing claims a record.
      const lines = linesOf(held.body)
      expect(lines.slice(0, -1)).toEqual([
        expect.stringMatching(/^⏸ the advance held \(exit 1\): .* — the advance's own lines follow; the full record is named last$/),
        expect.stringMatching(/^⏸ transfer applies to phased projects: this one runs m mode /),
      ])
      const last = String(lines.at(-1))
      expect(last).toMatch(/^full record: not written \(EEXIST: file already exists, mkdir '.*'\)$/)
      expect(last).toContain(join(h.dataDir, "ops", manualName))
      expect("record" in held.body).toBe(false)
      // Nothing was journaled: the planted file stands as planted.
      expect(readFileSync(join(h.dataDir, "ops", manualName), "utf8")).toBe(planted)

      // A served operation whose journal cannot be written is unaffected:
      // its own sentence alone, no record, no appended line.
      const served = await h.call("POST", `/projects/${phasedName}/transfer`, h.control)
      expect(served.status).toBe(200)
      expect(linesOf(served.body)).toHaveLength(1)
      expect("record" in served.body).toBe(false)
      expect(readFileSync(join(h.dataDir, "ops", phasedName), "utf8")).toBe(planted)

      for (const d of [manual, phased]) await rm(d, { recursive: true, force: true })
    })
  }, 120_000)

  test("the exit-1 arm: a released roadmap line the project cannot establish — the reply carries the advance's own teaching behind the head sentence (plans/0346 D4)", async () => {
    await withOps(async (h) => {
      // The field's shape: R-01 established, its released line edited past
      // the release — the letterless custom types spelled as letters.
      const dir = await phasedProject("auto-ops-journal-line-", "am")
      await Bun.write(
        join(dir, "docs", "analysis.md"),
        [
          "# Project analysis", "", "## Analysis", "", "- one widget to migrate.", "",
          "## Goals", "", "- migrate the widget.", "", "## Project brief", "", "- goal: the widget migrated.", "",
          "## Roadmap", "", "- R-01 asmdtvk — port the core", "", "Clarified: yes", "",
        ].join("\n"),
      )
      const git = gitOf(dir)
      await git("add", "-A")
      await git("commit", "-qm", "the person's edit past the release")
      const name = h.register(dir)
      const answer = await h.call("POST", `/projects/${name}/transfer`, h.control)
      expect(answer.status).toBe(409)
      expect(answer.body.code).toBe(1)
      expect(linesOf(answer.body)).toEqual([
        expect.stringMatching(/^⏸ the advance held \(exit 1\): /),
        '⏸ phase flow blocked: invalid phases value "asmdtvk" — unknown phase type(s) asmdtvk (known: analysis, design, implement, test, acceptance, knowledge) ' +
          "(a round's phases value comes from its `- R-NN <phases> — <goal>` line under ## Roadmap in docs/analysis.md: " +
          "the release gate judges a line once, and an edit after the release is caught here, at the advance)",
        `full record: ${answer.body.record}`,
      ])
      expect(await journalLines(String(answer.body.record))).toEqual([linesOf(answer.body)[1]])
      await rm(dir, { recursive: true, force: true })
    })
  }, 120_000)
})
