// The one init/amend sequence's engine suite (plans/0193 D4, finding
// 0165-056): runConfigSequence is the check-and-write order both shells call
// with their parsed keys, I/O adapter and wording record — this suite pins
// the engine itself, shell-neutral: 0073's git bootstrap and the identity
// prerequisite, the 0122/0147 root-symlink stamps' retirement (plans/0296 —
// nothing stamped into the host's opencode.json), 0137's amend retirement
// (the belt beneath both shells' shape refusals) and plans/0331's for the
// mode key (plans/0321 Stage A3 — one sentence, one home), the injected
// overwrite gates, the dropper spellings and the wording carriers (the
// shells' own e2e suites — packages/auto's e2e.test.ts,
// packages/auto-server's ops.test.ts — pin the same sequence through their
// entries).
import { describe, expect, test } from "bun:test"
import { mkdtemp, mkdir, rm, symlink, chmod } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { runConfigSequence, type ConfigOpIo, type ConfigOpWording } from "../src/config-op"
import { CONFIG_DEFAULTS, CONFIG_FILE, amendRetiredSentence, loadProjectConfig } from "../src/config"
import { freshRepo, git } from "./fixtures/runner"
import { withDirFactory } from "./fixtures/dir"

// withDir(fn) is the test callback itself (the close.test.ts convention):
// the factory returns a runner, so a hand-written `await withDir(fn)` body
// would create-and-discard the closure, asserting nothing — the vacuous-pass
// defect this suite carried before its repair.
const withDir = withDirFactory(() => freshRepo())

// A refusal captured, not thrown past the harness: the shells map refusals
// to their own surfaces (process.exit / OpOutcome); the engine's contract is
// the lines alone.
class Refused extends Error {
  constructor(readonly lines: string[]) {
    super(lines.join("\n"))
  }
}

// The I/O adapter: lines captured in order, refusals as Refused, the gates
// hook injectable per test (its calls counted — the gates themselves are the
// shell's mechanics, the engine's contract is only when the hook runs and
// what its lines do).
function makeIo(over: { gates?: ConfigOpIo["gates"] } = {}) {
  const lines: string[] = []
  let gateRuns = 0
  const io: ConfigOpIo & { lines: string[]; gateRuns: () => number } = {
    lines,
    line: (text) => lines.push(text),
    refuse: (refusalLines) => {
      throw new Refused(refusalLines)
    },
    gates: over.gates ?? (async () => undefined),
    gateRuns: () => gateRuns,
  }
  const inner = io.gates
  io.gates = async (context) => {
    gateRuns++
    return inner(context)
  }
  return io
}

// The wording carriers, both shells' shapes (the CLI's and the request
// grammar's own records, restated here so the carrier threading is pinned):
// initClosing's arguments are captured — the phased/established/round facts
// the engine derives and hands the shell's own closing line.
function makeWording(shape: "cli" | "api"): ConfigOpWording & { initClosingArgs: (phased: boolean, established: boolean, round: number) => void } {
  const calls: unknown[][] = []
  return {
    initClosingArgs: (...args: unknown[]) => calls.push(args),
    modeKey: shape === "cli" ? "--mode" : "config.mode",
    intentKey: shape === "cli" ? "--intent" : "config.intent",
    intentTail: "",
    identityPairRemedy: shape === "cli" ? ", or pass --name <name> --email <email>" : "",
    amendGiven: "the given keys",
    initClosing: (phased, established, round) => {
      calls.push([phased, established, round])
      return `closing(phased=${phased}, established=${established}, round=${round})`
    },
  } as ConfigOpWording & { initClosingArgs: (phased: boolean, established: boolean, round: number) => void }
}

describe("runConfigSequence: init's git halves (0073, 0122/0147, 0138)", () => {
  test(
    "a plain directory inside no work tree is bootstrapped, loudly — in-repo init changes nothing",
    withDir(async (dir) => {
      // The S29-04 mechanism, engine half: the service shell's init used to
      // skip the bootstrap entirely (a plain directory accepted, every run
      // after it completing with no commit anywhere); the engine carries the
      // CLI's own ruling for every shell.
      const plain = await mkdtemp(join(tmpdir(), "auto-configop-nogit-"))
      try {
        const io = makeIo()
        await runConfigSequence({ kind: "init", dir: plain, keys: { explicit: {} }, io, wording: makeWording("api"), identity: { name: "t", email: "t@t" } })
        expect(io.lines.some((line) => line.startsWith("✓ initialized git repository (branch ") && line.includes(" — the driver's record and rollback need it"))).toBe(true)
        expect(join(plain, ".git", "HEAD")).toBeTruthy()
        expect(await Bun.file(join(plain, ".git", "HEAD")).exists()).toBe(true)
        expect(JSON.parse(await Bun.file(join(plain, CONFIG_FILE)).text()).phases).toBe("m")
      } finally {
        await rm(plain, { recursive: true, force: true })
      }
      // The floor: a directory already inside a work tree prints no
      // bootstrap line.
      const io = makeIo()
      await runConfigSequence({ kind: "init", dir, keys: { explicit: {} }, io, wording: makeWording("cli") })
      expect(io.lines.some((line) => line.startsWith("✓ initialized git repository"))).toBe(false)
    }),
  )

  test(
    "a repository that cannot commit is refused before any write; the identity pair is the repository-local remedy",
    withDir(async (dir) => {
      // Blank the identity locally — the deterministic shape of a fresh
      // environment (a locally blanked value overrides any global config).
      await git(dir, "config", "user.name", "")
      await git(dir, "config", "user.email", "")
      const wording = makeWording("cli")
      const io = makeIo()
      let refused: Refused | undefined
      try {
        await runConfigSequence({ kind: "init", dir, keys: { explicit: {} }, io, wording })
      } catch (error) {
        refused = error as Refused
      }
      expect(refused).toBeInstanceOf(Refused)
      expect(refused!.lines[0]).toContain("git cannot commit in")
      expect(refused!.lines[0]).toContain(", or pass --name <name> --email <email>")
      // A refusal leaves nothing written (every check precedes the first
      // write — the bootstrap's empty repository aside).
      expect(await Bun.file(join(dir, CONFIG_FILE)).exists()).toBe(false)
      // The request grammar's identity refusal carries no flag-pair clause
      // (a request body has no --name/--email fields).
      const apiWording = makeWording("api")
      let apiRefused: Refused | undefined
      try {
        await runConfigSequence({ kind: "init", dir, keys: { explicit: {} }, io: makeIo(), wording: apiWording })
      } catch (error) {
        apiRefused = error as Refused
      }
      expect(apiRefused!.lines[0]).toContain("git cannot commit in")
      expect(apiRefused!.lines[0]).not.toContain("--name")
      // The identity pair writes repository-local config and prints its
      // line — never --global.
      const withIdentity = makeIo()
      await runConfigSequence({ kind: "init", dir, keys: { explicit: {} }, io: withIdentity, wording: makeWording("cli"), identity: { name: "ops", email: "ops@t" } })
      expect(withIdentity.lines).toContain("✓ commit identity written as repository-local config (user.name/user.email from --name/--email; never --global)")
      expect((await git(dir, "config", "--local", "user.name")).trim()).toBe("ops")
      expect((await git(dir, "config", "--local", "user.email")).trim()).toBe("ops@t")
    }),
  )

  test(
    "init stamps nothing into opencode.json — a root symlink writes no stamps and no template; the ignore-set closing line teaches the committed surface (0122/0147 retired by plans/0296; 0138)",
    withDir(async (dir) => {
      // plans/0296's severance, engine half: the 0122/0147 root-symlink
      // stamps are gone — opencode.json is the host's own file, so init over
      // a tree with a root symlink writes nothing into it and prints no
      // stamp lines (the reads the sealed reference wall still does are the
      // wall's own family, demolition-docketed).
      const corpus = await mkdtemp(join(tmpdir(), "auto-configop-corpus-"))
      try {
        await symlink(corpus, join(dir, "linux"))
        const io = makeIo()
        await runConfigSequence({ kind: "init", dir, keys: { explicit: {} }, io, wording: makeWording("api") })
        expect(io.lines.some((line) => line.startsWith("stamped:"))).toBe(false)
        expect(await Bun.file(join(dir, "opencode.json")).exists()).toBe(false)
        // amend never stamped either (the stamps were init's halves alone).
        const amendIo = makeIo()
        await runConfigSequence({ kind: "amend", dir, keys: { explicit: { build: "make" } }, io: amendIo, wording: makeWording("api") })
        expect(amendIo.lines.some((line) => line.startsWith("stamped:"))).toBe(false)
      } finally {
        await rm(corpus, { recursive: true, force: true })
      }
      // The floor: a tree with no root symlinks writes no stamp lines — and
      // 0138's committed-surfaces teaching rides the gitignore closing line
      // on every shell (the service shell's mirror dropped it), re-keyed by
      // plans/0296: the .gitignore alone carries the teaching.
      const plain = await freshRepo()
      try {
        const io = makeIo()
        await runConfigSequence({ kind: "init", dir: plain, keys: { explicit: {} }, io, wording: makeWording("cli") })
        expect(io.lines.some((line) => line.startsWith("stamped:"))).toBe(false)
        expect(io.lines.some((line) => line.startsWith("updated: .gitignore now ignores ") && line.includes("the file itself is a committed project surface — commit it with the config layer"))).toBe(true)
      } finally {
        await rm(plain, { recursive: true, force: true })
      }
    }),
  )
})

describe("runConfigSequence: amend's shape (0137, droppers, gates, wordings)", () => {
  test(
    "the phases key on amend is refused by the engine itself — the belt beneath both shells' shape refusals",
    withDir(async (dir) => {
      await runConfigSequence({ kind: "init", dir, keys: { explicit: { phases: "am" } }, io: makeIo(), wording: makeWording("cli") })
      let refused: Refused | undefined
      try {
        await runConfigSequence({ kind: "amend", dir, keys: { explicit: { phases: "m" } }, io: makeIo(), wording: makeWording("api") })
      } catch (error) {
        refused = error as Refused
      }
      expect(refused).toBeInstanceOf(Refused)
      // The sentence is the one function's (src/config.ts) — the belt keeps no copy.
      expect(refused!.lines).toEqual([`the phases key is retired on amend: ${amendRetiredSentence("phases")}`])
      // The config is untouched by the refusal.
      expect((await loadProjectConfig(dir)).phases).toBe("am")
    }),
  )

  // plans/0331 (plans/0321 Stage A3): the mode key is the phases' twin — the
  // roadmap line's slot is the round's channel, the key the standing mode
  // init stamps. The belt refuses the carrier before any value validation (a
  // retired key's value is never judged — an unregistered name and a bare flag
  // meet the same notice, never the registered-mode refusal) and before any
  // line is printed or any key beside it is written.
  test(
    "the mode key on amend is refused by the engine itself — the belt beneath both shells' shape refusals (plans/0331)",
    withDir(async (dir) => {
      await runConfigSequence({ kind: "init", dir, keys: { explicit: {}, mode: "fix" }, io: makeIo(), wording: makeWording("cli") })
      for (const mode of ["debug", "not-a-mode", ""]) {
        const io = makeIo()
        let refused: Refused | undefined
        try {
          await runConfigSequence({ kind: "amend", dir, keys: { explicit: { treeLanes: "on" }, mode }, io, wording: makeWording("api") })
        } catch (error) {
          refused = error as Refused
        }
        expect(refused, JSON.stringify(mode)).toBeInstanceOf(Refused)
        expect(refused!.lines, JSON.stringify(mode)).toEqual([`the mode key is retired on amend: ${amendRetiredSentence("mode")}`])
        expect(io.lines).toEqual([])
        expect(io.gateRuns()).toBe(0)
        // The standing mode is what init stamped, and the live key beside the retired one is not written.
        expect(await loadProjectConfig(dir)).toEqual({ ...CONFIG_DEFAULTS, mode: "fix" })
      }
    }),
  )

  // The floor (P10): init keeps the birth choice — the same carrier, the same
  // sequence, a full overwrite — and an amend naming no mode leaves the
  // standing mode exactly as it found it.
  test(
    "init keeps the mode carrier as the birth choice; an amend without it keeps the standing mode",
    withDir(async (dir) => {
      await runConfigSequence({ kind: "init", dir, keys: { explicit: {}, mode: "debug" }, io: makeIo(), wording: makeWording("cli") })
      expect(await loadProjectConfig(dir)).toEqual({ ...CONFIG_DEFAULTS, mode: "debug" })
      await runConfigSequence({ kind: "init", dir, keys: { explicit: {}, mode: "fork" }, io: makeIo(), wording: makeWording("api") })
      expect((await loadProjectConfig(dir)).mode).toBe("fork")
      const io = makeIo()
      await runConfigSequence({ kind: "amend", dir, keys: { explicit: { treeLanes: "on" } }, io, wording: makeWording("api") })
      expect((await loadProjectConfig(dir)).mode).toBe("fork")
      expect(io.lines.some((line) => line.startsWith("⚙ project config (.opencode/auto/config.json): mode fork"))).toBe(true)
    }),
  )

  test(
    "the dropper spellings delete their keys; the amend closing line carries the shell's given-keys text",
    withDir(async (dir) => {
      // The isolate entry needs a real nested repository: the strict
      // read-back below (loadProjectConfig) validates every entry against
      // the filesystem (isolateProblem), while the engine itself rides the
      // lists as parsed ([] = the dropper).
      await mkdir(join(dir, "nested"), { recursive: true })
      await git(join(dir, "nested"), "init", "-q")
      await runConfigSequence({
        kind: "init",
        dir,
        keys: { explicit: { parallel: "low", treeLanes: "on", scanExempt: ["vendor/"], isolate: ["nested"] } },
        io: makeIo(),
        wording: makeWording("cli"),
      })
      let configured = await loadProjectConfig(dir)
      expect(configured.parallel).toBe("low")
      expect(configured.treeLanes).toBe("on")
      expect(configured.scanExempt).toEqual(["vendor/"])
      expect(configured.isolate).toEqual(["nested"])
      // The scanExempt/isolate carriers need a real target for the
      // isolate path validation on the CLI; through the engine they ride
      // as parsed lists ([] = the dropper).
      const io = makeIo()
      await runConfigSequence({
        kind: "amend",
        dir,
        keys: { explicit: {}, parallel: "none", treeLanes: "off", scanExempt: [], isolate: [] },
        io,
        wording: makeWording("api"),
      })
      configured = await loadProjectConfig(dir)
      expect(configured.parallel).toBeUndefined()
      expect(configured.treeLanes).toBeUndefined()
      expect(configured.scanExempt).toBeUndefined()
      expect(configured.isolate).toBeUndefined()
      expect(io.lines).toContain("✓ amended (the given keys); the other keys are unchanged. Review the change and commit it")
    }),
  )

  test(
    "the brief revision replaces the file (write-tmp-then-rename): a read-only brief is healed, not a thrown EACCES (plans/0215 D3)",
    withDir(async (dir) => {
      // The read-only brief (a killed run's stale protect bit) is the
      // deterministic stand-in for the crash mid-write: the pre-fix
      // in-place Bun.write answers EACCES out of the sequence, the rename
      // replaces the entry and the revision lands.
      await runConfigSequence({ kind: "init", dir, keys: { explicit: {} }, io: makeIo(), wording: makeWording("cli") })
      const brief = join(dir, ".opencode/auto/brief.md")
      await Bun.write(brief, "first revision\n")
      await chmod(brief, 0o444)
      try {
        const io = makeIo()
        await runConfigSequence({ kind: "amend", dir, keys: { explicit: {} }, briefSeed: "second revision", io, wording: makeWording("cli") })
        expect(await Bun.file(brief).text()).toBe("second revision\n")
        expect(io.lines).toContain("replaced: .opencode/auto/brief.md (the brief, verbatim)")
      } finally {
        await chmod(brief, 0o644).catch(() => {})
      }
    }),
  )

  test(
    "the gates hook runs on plain init over an existing config alone; its lines refuse; amend and fresh init never gate",
    withDir(async (dir) => {
      let gateRuns = 0
      const gating = makeIo({
        gates: async () => {
          gateRuns++
          return ["the tree is dirty"]
        },
      })
      await runConfigSequence({ kind: "init", dir, keys: { explicit: {} }, io: makeIo(), wording: makeWording("cli") })
      expect(gateRuns).toBe(0)
      // Fresh init above wrote the config; init again over it gates.
      let refused: Refused | undefined
      try {
        await runConfigSequence({ kind: "init", dir, keys: { explicit: {} }, io: gating, wording: makeWording("cli") })
      } catch (error) {
        refused = error as Refused
      }
      expect(refused).toBeInstanceOf(Refused)
      expect(refused!.lines).toEqual(["the tree is dirty"])
      expect(gateRuns).toBe(1)
      // amend never gates (it discards no key).
      const amendIo = makeIo({ gates: async () => {
        gateRuns++
        return ["never"]
      } })
      await runConfigSequence({ kind: "amend", dir, keys: { explicit: { build: "make" } }, io: amendIo, wording: makeWording("cli") })
      expect(gateRuns).toBe(1)
    }),
  )

  test(
    "a stored refused opt-in refuses the sequence with the loader's message and the fix hint; the tool's own floors load ignored and sink with the next save (plans/0321 B3 — the handover-requires-test check retired with both keys)",
    withDir(async (dir) => {
      await mkdir(join(dir, ".opencode", "auto"), { recursive: true })
      await Bun.write(join(dir, CONFIG_FILE), `${JSON.stringify({ ...CONFIG_DEFAULTS, handoverTest: true }, null, 2)}\n`)
      let refused: Refused | undefined
      try {
        await runConfigSequence({ kind: "amend", dir, keys: { explicit: { build: "make" } }, io: makeIo(), wording: makeWording("cli") })
      } catch (error) {
        refused = error as Refused
      }
      expect(refused).toBeInstanceOf(Refused)
      expect(refused!.lines[0]).toContain("handoverTest: true is retired (no test handover document is written under the executor protocol, plans/0321 B3): remove the key")
      expect(refused!.lines[1]).toBe(`fix: opencode-auto fix ${dir}`)
      // The pair the sequence once judged itself (handoverTest without
      // testByDriver) is the strict load's now; the floors every init wrote
      // are ignored keys, and a typed save drops them unnamed.
      await Bun.write(join(dir, CONFIG_FILE), `${JSON.stringify({ ...CONFIG_DEFAULTS, testByDriver: false, handoverTest: false, acceptanceGate: [] }, null, 2)}\n`)
      await runConfigSequence({ kind: "amend", dir, keys: { explicit: { build: "make" } }, io: makeIo(), wording: makeWording("cli") })
      const stored = JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text())
      expect(stored).toEqual({ ...CONFIG_DEFAULTS, build: "make" })
    }),
  )

  // plans/0328 (plans/0321 B2): the keys with no reader through the one
  // sequence — a stored `agent: "claude"` (the coding-agent choice that
  // lived until this retirement) is the strict load's refusal on the amend
  // path, the loader's message and the fix hint; the tool's own floors load
  // ignored and sink with the next typed save, unnamed. The sequence no
  // longer carries an agent at all: the dropper spelling and the claude stamp
  // are gone with the key.
  test(
    "a stored agent: claude refuses the sequence with the loader's message and the fix hint; the five floors load ignored and sink with the next save (plans/0328)",
    withDir(async (dir) => {
      await mkdir(join(dir, ".opencode", "auto"), { recursive: true })
      await Bun.write(join(dir, CONFIG_FILE), `${JSON.stringify({ ...CONFIG_DEFAULTS, agent: "claude" }, null, 2)}\n`)
      let refused: Refused | undefined
      try {
        await runConfigSequence({ kind: "amend", dir, keys: { explicit: { build: "make" } }, io: makeIo(), wording: makeWording("cli") })
      } catch (error) {
        refused = error as Refused
      }
      expect(refused).toBeInstanceOf(Refused)
      expect(refused!.lines[0]).toContain(
        'agent: "claude" is retired (the tool starts no session under the executor protocol — each agent claiming a grant brings its own host, plans/0321 B2): remove the key',
      )
      expect(refused!.lines[1]).toBe(`fix: opencode-auto fix ${dir}`)
      const floors = { contextLimit: 64, idleTime: 10, idleMax: 0, autoNumber: true, wrapup: true, agent: "opencode", lanes: {} }
      await Bun.write(join(dir, CONFIG_FILE), `${JSON.stringify({ ...CONFIG_DEFAULTS, ...floors }, null, 2)}\n`)
      const io = makeIo()
      await runConfigSequence({ kind: "amend", dir, keys: { explicit: { build: "make" } }, io, wording: makeWording("cli") })
      const stored = JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text())
      expect(stored).toEqual({ ...CONFIG_DEFAULTS, build: "make" })
      // The summary the sequence prints carries none of the retired segments.
      expect(io.lines.filter((line) => line.startsWith("⚙ project config"))).toEqual(["⚙ project config (.opencode/auto/config.json): mode migrate · build set"])
    }),
  )

  test(
    "a full overwrite names each retired key it drops; init's closing line derives phased/established/round for the shell's carrier",
    withDir(async (dir) => {
      await mkdir(join(dir, ".opencode", "auto"), { recursive: true })
      await Bun.write(
        join(dir, CONFIG_FILE),
        `${JSON.stringify({ ...CONFIG_DEFAULTS, commit: false, testByDriver: true, handoverTest: false, acceptanceGate: ["implement"], contextLimit: 64, autoNumber: false, agent: "claude" }, null, 2)}\n`,
      )
      const io = makeIo()
      const wording = makeWording("cli")
      await runConfigSequence({ kind: "init", dir, keys: { explicit: {} }, io, wording })
      expect(io.lines.some((line) => line.startsWith("⚠ full overwrite drops the retired key commit = false"))).toBe(true)
      // plans/0321 B3: a failing refused opt-in is discarded and named; the
      // tool's own floor sinks with the overwrite unnamed.
      expect(io.lines.some((line) => line.startsWith("⚠ full overwrite drops the retired key testByDriver = true"))).toBe(true)
      expect(io.lines.some((line) => line.startsWith('⚠ full overwrite drops the retired key acceptanceGate = ["implement"]'))).toBe(true)
      expect(io.lines.some((line) => line.includes("handoverTest"))).toBe(false)
      // plans/0328: the same rule for the keys with no reader — a failing
      // value is discarded and named, the tool's own floor sinks unnamed.
      expect(io.lines.some((line) => line.startsWith("⚠ full overwrite drops the retired key autoNumber = false"))).toBe(true)
      expect(io.lines.some((line) => line.startsWith('⚠ full overwrite drops the retired key agent = "claude"'))).toBe(true)
      expect(io.lines.some((line) => line.includes("contextLimit"))).toBe(false)
      // The fresh project: m mode by default, no round established, R-01.
      expect(io.lines).toContain("closing(phased=false, established=false, round=1)")
      expect(JSON.parse(await Bun.file(join(dir, CONFIG_FILE)).text()).commit).toBeUndefined()
    }),
  )
})
