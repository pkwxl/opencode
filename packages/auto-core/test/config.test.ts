import { describe, expect, test } from "bun:test"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import {
  CONFIG_DEFAULTS,
  formatProjectConfig,
  loadOverwriteBaseline,
  loadProjectConfig,
  mergeProjectConfig,
  RETIRED_KEYS,
  saveProjectConfig,
  scanExemptProblem,
  splitGlobList,
  type ProjectConfig,
} from "../src/config"
import * as configModule from "../src/config"

function tempDir() {
  return mkdtempSync(join(tmpdir(), "auto-config-"))
}

function writeConfig(dir: string, text: string) {
  mkdirSync(join(dir, ".opencode", "auto"), { recursive: true })
  writeFileSync(join(dir, ".opencode", "auto", "config.json"), text)
}

// Registers a custom mode in the target directory, for the unregistered-name
// cases to reference.
function registerMode(dir: string, name = "optimize") {
  const modes = join(dir, ".opencode", "auto", "modes")
  mkdirSync(modes, { recursive: true })
  writeFileSync(
    join(modes, `${name}.md`),
    `# ${name}\n\n## init\nIntro.\n\n## exec\nNotes.\n## final: audit\nAudit.\n## final: validate\nRegression.\n## final: finalize\nWrap-up.\n`,
  )
}

describe("loadProjectConfig", () => {
  test("missing file → all keys at their defaults", async () => {
    const dir = tempDir()
    try {
      expect(await loadProjectConfig(dir)).toEqual(CONFIG_DEFAULTS)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("unknown keys are ignored (forward compatible) and missing keys fall back to defaults; the retired verify key at false (a legacy init artifact) is ignored the same way", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, `{"verify": false, "futureKey": {"nested": 1}}`)
      const config = await loadProjectConfig(dir)
      expect(config).toEqual(CONFIG_DEFAULTS)
      expect("verify" in config).toBe(false)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("bad JSON / not an object → throws, naming the file", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, "{ bad json")
      await expect(loadProjectConfig(dir)).rejects.toThrow(/config\.json is not valid JSON/)
      writeConfig(dir, "[1, 2]")
      await expect(loadProjectConfig(dir)).rejects.toThrow(/must be a JSON object/)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("out-of-range values / type errors → throw naming the key and its expected range", async () => {
    const dir = tempDir()
    try {
      const bad: [string, unknown][] = [
        // subtask is retired (plans/0325): every value but the tool's own
        // off/ondemand fails strictly, the message naming the key
        ["subtask", "fast"],
        ["subtask", false],
        ["subtask", "TRUE"],
        // verify is retired (plans/0044 D2): true fails strictly, the message names the key
        ["verify", true],
        ["executorLease", 0],
        ["executorLease", 1441],
        ["executorLease", "60"],
        ["mode", 123],
        ["phases", ""],
        ["phases", "tma"],
        ["phases", "adk"],
        ["phases", "mm"],
        ["phases", "mx"],
        ["phases", 42],
      ]
      for (const [key, value] of bad) {
        writeConfig(dir, JSON.stringify({ [key]: value }))
        await expect(loadProjectConfig(dir)).rejects.toThrow(key)
      }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // plans/0328 (plans/0321 B2 — the maintainer's word: push mode is gone, so
  // the keys go too): the seven keys with no reader, value-sensitive by
  // `subtask`'s precedent (plans/0325 D1) and 0225 D3's first track — the
  // tombstone is the retirement, no warning release, because no key's drop
  // changes a behavior (each reader left with the push session layer, and the
  // default's behavior already held whatever the stored value). The floors
  // the tool itself wrote under every project load and are ignored like an
  // unknown key; every other value fails strictly, naming what stands.
  const UNREAD_KEYS = [
    [
      "contextLimit",
      64,
      [128, 0, 64.5, "64", true, null],
      "a coding agent holding a grant carries its own context window — the tool renders none",
    ],
    [
      "idleTime",
      10,
      [15, 0, 121, "10", null],
      "the script watchdog left with the push run — the tool's only clock is the lease, the `executorLease` key",
    ],
    [
      "idleMax",
      0,
      [30, -1, 1441, "0", null],
      "the script watchdog left with the push run — the tool's only clock is the lease, the `executorLease` key",
    ],
    [
      "autoNumber",
      true,
      [false, "true", 1, 0, null],
      "auto numbering is always on — task numbers never repeat, the floor derivation",
    ],
    ["wrapup", true, [false, "true", 1, 0, null], "the wrap-up grant always renders"],
    [
      "lanes",
      {},
      [[], { caches: [{ env: "CCACHE_DIR", shared: true }] }, { treeBudgetMB: 2048 }, { sparseFloor: ["vendor"] }, "none", null],
      'the tier-1 knobs have no reader; `treeLanes: "on"` adds a plain worktree',
    ],
    [
      "agent",
      "opencode",
      ["claude", "auto", "opencode ", 2, "", null],
      "the tool starts no session under the executor protocol — each agent claiming a grant brings its own host",
    ],
  ] as const

  test("the keys with no reader are retired (plans/0328): absent from the defaults; a stored floor loads and is ignored; every other value fails strictly, naming the retirement", async () => {
    const dir = tempDir()
    try {
      for (const [key] of UNREAD_KEYS) expect(key in CONFIG_DEFAULTS, key).toBe(false)
      expect(await loadProjectConfig(dir)).toEqual(CONFIG_DEFAULTS)
      for (const [key, floor] of UNREAD_KEYS) {
        writeConfig(dir, JSON.stringify({ [key]: floor }))
        expect(await loadProjectConfig(dir), key).toEqual(CONFIG_DEFAULTS)
      }
      for (const [key, , values, why] of UNREAD_KEYS) {
        for (const value of values) {
          writeConfig(dir, JSON.stringify({ [key]: value }))
          await expect(loadProjectConfig(dir), `${key}: ${JSON.stringify(value)}`).rejects.toThrow(
            `${key}: ${JSON.stringify(value)} is retired (${why}, plans/0321 B2): remove the key`,
          )
        }
      }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // Every floor the tool wrote, stored together, is one ignored record: no
  // pair of them interacts, and none reaches the loaded config.
  test("all seven floors stored together load as the bare defaults (plans/0328)", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, JSON.stringify(Object.fromEntries(UNREAD_KEYS.map(([key, floor]) => [key, floor]))))
      expect(await loadProjectConfig(dir)).toEqual(CONFIG_DEFAULTS)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // plans/0325 D1: the option is retired — whole-task sessions the only mode
  // — and its tombstone is value-sensitive by `verify`'s precedent (0044 D2):
  // the two spellings the tool itself wrote name the only mode there is, so
  // they load and are ignored like an unknown key; every other value named a
  // mode that no longer exists and fails strictly, naming the retirement.
  test("subtask is retired (plans/0325): absent from the defaults; a stored off or ondemand loads and is ignored; auto, true, the boolean and a typo fail strictly, naming the retirement", async () => {
    const dir = tempDir()
    try {
      expect("subtask" in CONFIG_DEFAULTS).toBe(false)
      for (const value of ["off", "ondemand"]) {
        writeConfig(dir, JSON.stringify({ subtask: value }))
        expect(await loadProjectConfig(dir)).toEqual(CONFIG_DEFAULTS)
      }
      for (const value of ["auto", "true", true, "sometimes", false]) {
        writeConfig(dir, JSON.stringify({ subtask: value }))
        await expect(loadProjectConfig(dir)).rejects.toThrow(
          `subtask: ${JSON.stringify(value)} is retired (whole-task sessions are the only mode, plans/0325): remove the key`,
        )
      }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("commit is retired: every stored value but true fails strictly; true loads and is ignored (plans/0021 D7, 2026-09-15; the key deleted 2026-09-29 with the git seam, plans/0061 R13)", async () => {
    const dir = tempDir()
    try {
      expect(CONFIG_DEFAULTS).not.toHaveProperty("commit")
      expect(await loadProjectConfig(dir)).not.toHaveProperty("commit")
      // a stored true is the one tolerated value: it loads, ignored like an
      // unknown key (init used to write it; an existing config keeps working)
      writeConfig(dir, JSON.stringify({ commit: true }))
      expect(await loadProjectConfig(dir)).toEqual({ ...CONFIG_DEFAULTS })
      // every other value — false (the retired off), "none" (its old alias)
      // and 1 (a type error before the deletion) — is a strict failure with
      // the retired message, so the strictness never dropped with the field
      for (const value of [false, "none", 1, null]) {
        writeConfig(dir, JSON.stringify({ commit: value }))
        await expect(loadProjectConfig(dir)).rejects.toThrow("commit: false is retired")
      }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // plans/0321 B3 (the refused opt-ins, on plans/0320 (a)'s docket; the
  // maintainer's word at B0: retire): value-sensitive retired keys by
  // `subtask`'s precedent — the tool's own floors (`false`, which init wrote
  // under every project; an empty acceptanceGate list) load and are ignored
  // like an unknown key; every other value named a channel that no longer
  // exists and fails strictly, naming the retirement. The pair the loader
  // once judged (handoverTest requires testByDriver) is two retired values
  // now — one refusal traded for another.
  test("testByDriver, handoverTest and acceptanceGate are retired (plans/0321 B3): absent from the defaults; a stored false or empty list loads and is ignored; true, a non-boolean, a non-empty list and a typo fail strictly, naming the retirement", async () => {
    const dir = tempDir()
    try {
      for (const key of ["testByDriver", "handoverTest", "acceptanceGate"]) expect(key in CONFIG_DEFAULTS, key).toBe(false)
      for (const [key, value] of [["testByDriver", false], ["handoverTest", false], ["acceptanceGate", []]] as const) {
        writeConfig(dir, JSON.stringify({ [key]: value }))
        expect(await loadProjectConfig(dir), key).toEqual(CONFIG_DEFAULTS)
      }
      for (const value of [true, "true", "yes", 1, 0, null]) {
        for (const [key, why] of [
          ["testByDriver", "no grant hands its tests to a driver under the executor protocol"],
          ["handoverTest", "no test handover document is written under the executor protocol"],
        ] as const) {
          writeConfig(dir, JSON.stringify({ [key]: value }))
          await expect(loadProjectConfig(dir), `${key}: ${JSON.stringify(value)}`).rejects.toThrow(`${key}: ${JSON.stringify(value)} is retired (${why}, plans/0321 B3): remove the key`)
        }
      }
      for (const value of [["implement"], ["design", "implement"], ["nope"], "implement", {}, true]) {
        writeConfig(dir, JSON.stringify({ acceptanceGate: value }))
        await expect(loadProjectConfig(dir), JSON.stringify(value)).rejects.toThrow(
          `acceptanceGate: ${JSON.stringify(value)} is retired (a phase type declares its own gates — \`Gate: acceptance\` in its .opencode/auto/phases/<type>.md, plans/0321 B3): remove the key`,
        )
      }
      writeConfig(dir, JSON.stringify({ testByDriver: true, handoverTest: true }))
      await expect(loadProjectConfig(dir)).rejects.toThrow("testByDriver: true is retired")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // The one home of retired keys (P5): its membership is the ruled list, and
  // a name never leaves it (a stale config would be quietly reinterpreted —
  // plans/0052 D3). A retirement edits this list in its own lockstep.
  test("RETIRED_KEYS is exactly the ruled tombstones — every name a key the tool once wrote or read", () => {
    expect(Object.keys(RETIRED_KEYS)).toEqual([
      "commit",
      "verify",
      "agent",
      "source",
      "destDir",
      "subtask",
      "testByDriver",
      "handoverTest",
      "acceptanceGate",
      "contextLimit",
      "idleTime",
      "idleMax",
      "autoNumber",
      "wrapup",
      "lanes",
    ])
  })

  test("valid phases values read back as is", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, JSON.stringify({ phases: "admtvk" }))
      expect((await loadProjectConfig(dir)).phases).toBe("admtvk")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("source / destDir are retired (plans/0052 D3): any stored value fails strictly, naming brief.md and the value", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, JSON.stringify({ phases: "admtvk", source: { dir: "legacy", path: "src/mod.ts" } }))
      await expect(loadProjectConfig(dir)).rejects.toThrow(
        'source is retired (the migration source and target are intent, not configuration): copy its value {"dir":"legacy","path":"src/mod.ts"} into .opencode/auto/brief.md, then remove the key',
      )
      writeConfig(dir, JSON.stringify({ destDir: "target" }))
      await expect(loadProjectConfig(dir)).rejects.toThrow('destDir is retired (the migration source and target are intent, not configuration): copy its value "target"')
      // an invalid value is refused as retired too, not validated as a path
      writeConfig(dir, JSON.stringify({ destDir: 42 }))
      await expect(loadProjectConfig(dir)).rejects.toThrow("destDir is retired")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("phases type-id list (M3.6): string or JSON array (joined), custom types from .opencode/auto/phases", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, JSON.stringify({ phases: ["analysis", "implement", "test"] }))
      expect((await loadProjectConfig(dir)).phases).toBe("analysis,implement,test")
      writeConfig(dir, JSON.stringify({ phases: "review,implement" }))
      await expect(loadProjectConfig(dir)).rejects.toThrow("unknown phase type(s) review")
      mkdirSync(join(dir, ".opencode/auto/phases"), { recursive: true })
      writeFileSync(join(dir, ".opencode/auto/phases/review.md"), "# Review\n\n## plan duties\n\nPlan the review.\n")
      expect((await loadProjectConfig(dir)).phases).toBe("review,implement")
      writeConfig(dir, JSON.stringify({ phases: ["review", 1] }))
      await expect(loadProjectConfig(dir)).rejects.toThrow("list of phase type ids")
      // (The model-routing role-word refusal arm retired with the routing
      // machinery, plans/0317 — a project type may take those ids again.)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("unregistered mode → throws listing the supported modes", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, JSON.stringify({ mode: "optimize" }))
      await expect(loadProjectConfig(dir)).rejects.toThrow(/mode value "optimize" is not registered.*migrate/)
      registerMode(dir)
      expect((await loadProjectConfig(dir)).mode).toBe("optimize")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("saveProjectConfig writes the full config and it reads back (Bun.write creates parent directories)", async () => {
    const dir = tempDir()
    try {
      const config: ProjectConfig = {
        ...CONFIG_DEFAULTS,
        executorLease: 90,
        phases: "admtvk",
      }
      await saveProjectConfig(dir, config)
      expect(await loadProjectConfig(dir)).toEqual(config)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // Plans/0215 D3 (0165-157): the config write is write-tmp-then-rename — a
  // kill mid-in-place-write left unparsable state that blocked the very
  // commands that would rewrite it (loadOverwriteBaseline throws, fix
  // reports "not valid JSON" as manual). The deterministic oracle: the
  // replacement swaps the inode (an in-place write keeps it), the bytes and
  // mode are exactly the pre-fix form's, and the tmp is consumed by the
  // rename. A foreign stale tmp (a killed earlier write) is never touched —
  // each write takes its own ordinal.
  test("saveConfigRecord replaces the file (write-tmp-then-rename), never writes it in place (plans/0215 D3)", async () => {
    const dir = tempDir()
    try {
      await saveProjectConfig(dir, { ...CONFIG_DEFAULTS, build: "one" })
      const file = join(dir, ".opencode", "auto", "config.json")
      const before = statSync(file)
      await saveProjectConfig(dir, { ...CONFIG_DEFAULTS, build: "two" })
      const after = statSync(file)
      expect(readFileSync(file, "utf8")).toBe(`${JSON.stringify({ ...CONFIG_DEFAULTS, build: "two" }, null, 2)}\n`)
      expect(after.ino).not.toBe(before.ino)
      expect(after.mode & 0o777).toBe(0o644)
      // The tmp was consumed by the rename and the workdir's directory is
      // not left behind (the lock's own discipline — a fresh project keeps
      // no .auto until a driver runs).
      expect(existsSync(join(dir, ".auto"))).toBe(false)
      const stale = join(dir, ".auto", ".config.json.999999.999.tmp")
      mkdirSync(join(dir, ".auto"), { recursive: true })
      writeFileSync(stale, "")
      await saveProjectConfig(dir, { ...CONFIG_DEFAULTS, build: "three" })
      expect(existsSync(stale)).toBe(true)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe("loadOverwriteBaseline (plans/0052 D4: the full-overwrite init baseline)", () => {
  test("retired keys are returned with their values instead of failing; the rest loads as loadProjectConfig does", async () => {
    const dir = tempDir()
    try {
      writeConfig(
        dir,
        JSON.stringify({ commit: false, verify: true, agent: "claude", source: { dir: "legacy", path: "pkg" }, destDir: "app", executorLease: 90, build: "make" }),
      )
      await expect(loadProjectConfig(dir)).rejects.toThrow("commit: false is retired")
      const { config, retired } = await loadOverwriteBaseline(dir)
      expect(config).toEqual({ ...CONFIG_DEFAULTS, executorLease: 90, build: "make" })
      expect(retired.map(({ key, value }) => [key, value])).toEqual([
        ["commit", false],
        ["verify", true],
        ["agent", "claude"],
        ["source", { dir: "legacy", path: "pkg" }],
        ["destDir", "app"],
      ])
      expect(retired.find((item) => item.key === "source")!.why).toContain("state them in the project analysis's `## Project brief` proposal")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("values that are not the retired use stay strict; no file or no retired key → empty list", async () => {
    const dir = tempDir()
    try {
      expect(await loadOverwriteBaseline(dir)).toEqual({ config: CONFIG_DEFAULTS, retired: [] })
      writeConfig(dir, JSON.stringify({ verify: false, executorLease: 90 }))
      expect(await loadOverwriteBaseline(dir)).toEqual({ config: { ...CONFIG_DEFAULTS, executorLease: 90 }, retired: [] })
      writeConfig(dir, JSON.stringify({ source: "legacy", executorLease: 0 }))
      await expect(loadOverwriteBaseline(dir)).rejects.toThrow("executorLease must be an integer in 1..1440")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // plans/0328: the same rule for the keys with no reader — a failing value
  // is discarded and named (the whole key is retired, so every non-floor
  // value fails, `agent: "claude"` included); the tool's own floors sink with
  // the overwrite unnamed.
  test("a stored key with no reader is discarded and named; the tool's own floors are simply gone with the overwrite (plans/0328)", async () => {
    const dir = tempDir()
    try {
      writeConfig(
        dir,
        JSON.stringify({ contextLimit: 128, idleTime: 15, idleMax: 30, autoNumber: false, wrapup: false, lanes: { treeBudgetMB: 2048 }, agent: "claude", build: "make" }),
      )
      await expect(loadProjectConfig(dir)).rejects.toThrow('agent: "claude" is retired')
      const { config, retired } = await loadOverwriteBaseline(dir)
      expect(config).toEqual({ ...CONFIG_DEFAULTS, build: "make" })
      expect(retired).toEqual([
        { key: "agent", value: "claude", why: "the tool starts no session under the executor protocol — each agent claiming a grant brings its own host" },
        { key: "contextLimit", value: 128, why: "a coding agent holding a grant carries its own context window — the tool renders none" },
        { key: "idleTime", value: 15, why: "the script watchdog left with the push run — the tool's only clock is the lease (`executorLease`)" },
        { key: "idleMax", value: 30, why: "the script watchdog left with the push run — the tool's only clock is the lease (`executorLease`)" },
        { key: "autoNumber", value: false, why: "auto numbering is always on — task numbers never repeat (the floor derivation)" },
        { key: "wrapup", value: false, why: "the wrap-up grant always renders" },
        { key: "lanes", value: { treeBudgetMB: 2048 }, why: 'the tier-1 knobs have no reader; `treeLanes: "on"` adds a plain worktree' },
      ])
      writeConfig(dir, JSON.stringify({ contextLimit: 64, idleTime: 10, idleMax: 0, autoNumber: true, wrapup: true, lanes: {}, agent: "opencode", build: "make" }))
      expect(await loadOverwriteBaseline(dir)).toEqual({ config: { ...CONFIG_DEFAULTS, build: "make" }, retired: [] })
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // plans/0325 D1: the value-sensitive retired key at the overwrite — a
  // failing subtask value is discarded and named with its value, the tool's
  // own off sinks with the overwrite unnamed (an ignored key, not a finding).
  test("a stored subtask mode is discarded and named; the tool's own off is simply gone with the overwrite (plans/0325)", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, JSON.stringify({ subtask: "auto", executorLease: 90 }))
      await expect(loadProjectConfig(dir)).rejects.toThrow('subtask: "auto" is retired')
      const { config, retired } = await loadOverwriteBaseline(dir)
      expect(config).toEqual({ ...CONFIG_DEFAULTS, executorLease: 90 })
      expect(retired).toEqual([{ key: "subtask", value: "auto", why: "whole-task sessions are the only mode" }])
      writeConfig(dir, JSON.stringify({ subtask: "off" }))
      expect(await loadOverwriteBaseline(dir)).toEqual({ config: CONFIG_DEFAULTS, retired: [] })
      writeConfig(dir, JSON.stringify({ subtask: "ondemand" }))
      expect(await loadOverwriteBaseline(dir)).toEqual({ config: CONFIG_DEFAULTS, retired: [] })
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // plans/0321 B3: the same rule for the refused opt-ins — a failing value is
  // discarded and named; the tool's own floors sink with the overwrite unnamed.
  test("a stored refused opt-in is discarded and named; the tool's own floors are simply gone with the overwrite (plans/0321 B3)", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, JSON.stringify({ testByDriver: true, handoverTest: false, acceptanceGate: ["implement"], executorLease: 90 }))
      await expect(loadProjectConfig(dir)).rejects.toThrow("testByDriver: true is retired")
      const { config, retired } = await loadOverwriteBaseline(dir)
      expect(config).toEqual({ ...CONFIG_DEFAULTS, executorLease: 90 })
      expect(retired).toEqual([
        { key: "testByDriver", value: true, why: "no grant hands its tests to a driver under the executor protocol" },
        { key: "acceptanceGate", value: ["implement"], why: "a phase type declares its own gates — `Gate: acceptance` in its .opencode/auto/phases/<type>.md" },
      ])
      writeConfig(dir, JSON.stringify({ testByDriver: false, handoverTest: false, acceptanceGate: [] }))
      expect(await loadOverwriteBaseline(dir)).toEqual({ config: CONFIG_DEFAULTS, retired: [] })
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

// plans/0331 (plans/0321 Stage A3): the legacy fallback — plans/0004 §E's
// window, the pre-0004 `.auto/config.json` read for its mode while the new
// file was missing — is retired. Measured at 6e1ef2254: the fallback was
// unreachable on the pull path (the executor's initialized marker and every
// strict command's missing-config refusal precede the load), its one live
// door was fix's migration, and no directory in the fleet held only the old
// file (0 among 102 projects; plans/0137's census of 2026-10-27 in agreement).
// A directory holding only the old file is uninitialized to every command:
// the defaults load, init's baseline neither carries nor judges the old mode,
// and the module exports the fallback's names no more.
describe("the legacy .auto/config.json fallback is retired (plans/0331)", () => {
  test("a directory holding only the old file loads the defaults — the old mode is read by nothing", async () => {
    const dir = tempDir()
    try {
      registerMode(dir)
      mkdirSync(join(dir, ".auto"), { recursive: true })
      writeFileSync(join(dir, ".auto", "config.json"), JSON.stringify({ mode: "optimize" }))
      expect(await loadProjectConfig(dir)).toEqual(CONFIG_DEFAULTS)
      expect(await loadOverwriteBaseline(dir)).toEqual({ config: CONFIG_DEFAULTS, retired: [] })
      // with the new file written, the old one was never read; it still is not
      await saveProjectConfig(dir, { ...CONFIG_DEFAULTS })
      writeFileSync(join(dir, ".auto", "config.json"), JSON.stringify({ mode: "debug" }))
      expect(await loadProjectConfig(dir)).toEqual(CONFIG_DEFAULTS)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("an old mode the project does not register is neither carried nor judged — the defaults, no refusal", async () => {
    const dir = tempDir()
    try {
      // Before the retirement init's baseline load refused an unregistered
      // old mode — a validation of a value the stateless overwrite then
      // discarded; the old file's content is no input of any command now.
      mkdirSync(join(dir, ".auto"), { recursive: true })
      for (const text of ['{"mode":"gone-since"}', "{ bad json", JSON.stringify({ mode: 123 })]) {
        writeFileSync(join(dir, ".auto", "config.json"), text)
        expect(await loadProjectConfig(dir)).toEqual(CONFIG_DEFAULTS)
        expect(await loadOverwriteBaseline(dir)).toEqual({ config: CONFIG_DEFAULTS, retired: [] })
      }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("the config module exports the fallback's names no more", () => {
    expect(Object.keys(configModule)).not.toContain("legacyModeFallback")
    expect(Object.keys(configModule)).not.toContain("LEGACY_FILE")
  })
})

// plans/0328: the watchdog's first spelling takes no RETIRED_KEYS row — it
// was never a ProjectConfig member here, and a row strict at any value would
// fail a working project over a key no reader had under pull. The loader's
// fallbacks are gone: to the load it is an unknown key, ignored whatever the
// value (the old default is not recoverable in this history, so no
// value-sensitive row is possible); fix drops it named
// (test/config-fix.test.ts).
describe("the watchdog's first spelling (verifyIdle/verifyMax) — no key, ignored by the loader (plans/0328)", () => {
  test("loads ignored at any value, beside the new spelling or alone; nothing reaches the config", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, JSON.stringify({ verifyIdle: 20, verifyMax: 30 }))
      expect(await loadProjectConfig(dir)).toEqual(CONFIG_DEFAULTS)
      writeConfig(dir, JSON.stringify({ verifyIdle: 999, verifyMax: -1 }))
      expect(await loadProjectConfig(dir)).toEqual(CONFIG_DEFAULTS)
      writeConfig(dir, JSON.stringify({ verifyIdle: "soon", verifyMax: null }))
      expect(await loadProjectConfig(dir)).toEqual(CONFIG_DEFAULTS)
      for (const key of ["verifyIdle", "verifyMax"]) expect(key in RETIRED_KEYS, key).toBe(false)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe("mergeProjectConfig and formatProjectConfig", () => {
  const existing: ProjectConfig = { ...CONFIG_DEFAULTS, parallel: "medium", executorLease: 90 }

  test("merge: only explicitly given keys override, undefined counts as not given", () => {
    expect(mergeProjectConfig(existing, { executorLease: 30 })).toEqual({ ...existing, executorLease: 30 })
    expect(mergeProjectConfig(existing, { executorLease: undefined, mode: "migrate" })).toEqual(existing)
    // a repeated init without arguments (no explicit keys) does not reset the existing config
    expect(mergeProjectConfig(existing, {})).toEqual(existing)
    expect(mergeProjectConfig(CONFIG_DEFAULTS, {})).toEqual(CONFIG_DEFAULTS)
  })

  test("the summary line carries every key's effective value; the phases key rides nowhere in it (plans/0137: init-stamped machinery)", () => {
    expect(formatProjectConfig(CONFIG_DEFAULTS)).toBe("mode migrate")
    expect(formatProjectConfig(existing)).toBe("mode migrate · parallel medium")
    expect(formatProjectConfig({ ...CONFIG_DEFAULTS, phases: "admtvk" })).not.toContain("phases")
    // the subtask key rides nowhere in it either (plans/0325: the option is retired)
    expect(formatProjectConfig(CONFIG_DEFAULTS)).not.toContain("subtask")
    // the refused opt-ins ride nowhere in it either (plans/0321 B3: retired)
    expect(formatProjectConfig(CONFIG_DEFAULTS)).not.toContain("test-by-driver")
    expect(formatProjectConfig(CONFIG_DEFAULTS)).not.toContain("acceptance gate")
    // the keys with no reader lost their five segments with the keys
    // (plans/0328): no agent, watchdog, auto-number, wrapup or context-limit
    for (const segment of ["agent", "watchdog", "auto-number", "wrapup", "context-limit"]) {
      expect(formatProjectConfig(CONFIG_DEFAULTS), segment).not.toContain(segment)
      expect(formatProjectConfig(existing), segment).not.toContain(segment)
    }
  })
})

describe("config key intent (plans/0079 §2: the pack selection surface)", () => {
  // Registers a project pack in the target directory, for the selection to name.
  function registerPack(dir: string, name = "cleanroom") {
    const packs = join(dir, ".opencode", "auto", "intents")
    mkdirSync(packs, { recursive: true })
    writeFileSync(join(packs, `${name}.md`), `# ${name}\n\n## quality\n\n### self-check-whole\n\nClean-room discipline.\n`)
  }

  test("absent loads as undefined; a project pack's name reads back; an unknown or mistyped value throws naming the available packs", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, "{}")
      expect((await loadProjectConfig(dir)).intent).toBeUndefined()
      registerPack(dir)
      writeConfig(dir, JSON.stringify({ intent: "cleanroom" }))
      expect((await loadProjectConfig(dir)).intent).toBe("cleanroom")
      // The built-in default is selectable too (a no-op selection).
      writeConfig(dir, JSON.stringify({ intent: "default" }))
      expect((await loadProjectConfig(dir)).intent).toBe("default")
      writeConfig(dir, JSON.stringify({ intent: "cleanrom" }))
      await expect(loadProjectConfig(dir)).rejects.toThrow(/intent value "cleanrom" is not a loaded intent pack \(available: cleanroom, default\)/)
      writeConfig(dir, JSON.stringify({ intent: 2 }))
      await expect(loadProjectConfig(dir)).rejects.toThrow(/intent must be a non-empty string/)
      // The key survives the round-trip write (a default-only config keeps no key).
      writeConfig(dir, JSON.stringify({ intent: "cleanroom" }))
      await saveProjectConfig(dir, await loadProjectConfig(dir))
      expect(await Bun.file(join(dir, ".opencode", "auto", "config.json")).text()).toContain('"intent": "cleanroom"')
      await saveProjectConfig(dir, { ...CONFIG_DEFAULTS })
      expect(await Bun.file(join(dir, ".opencode", "auto", "config.json")).text()).not.toContain("intent")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("the summary line names the pack only when one is selected", async () => {
    expect(formatProjectConfig({ ...CONFIG_DEFAULTS })).not.toContain("intent")
    expect(formatProjectConfig({ ...CONFIG_DEFAULTS, intent: "cleanroom" })).toContain("mode migrate · intent cleanroom")
  })
})

describe("config key parallel (MP.1, plans/0046 D8)", () => {
  test("absent and none load as undefined; low/medium/high read back; anything else throws", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, "{}")
      expect((await loadProjectConfig(dir)).parallel).toBeUndefined()
      writeConfig(dir, JSON.stringify({ parallel: "none" }))
      expect((await loadProjectConfig(dir)).parallel).toBeUndefined()
      for (const level of ["low", "medium", "high"] as const) {
        writeConfig(dir, JSON.stringify({ parallel: level }))
        expect((await loadProjectConfig(dir)).parallel).toBe(level)
      }
      writeConfig(dir, JSON.stringify({ parallel: "max" }))
      expect(loadProjectConfig(dir)).rejects.toThrow("parallel must be none|low|medium|high")
      writeConfig(dir, JSON.stringify({ parallel: 2 }))
      expect(loadProjectConfig(dir)).rejects.toThrow("parallel must be none|low|medium|high")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("none writes no key: a loaded config without the level saves without it", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, JSON.stringify({ parallel: "none" }))
      await saveProjectConfig(dir, await loadProjectConfig(dir))
      expect(await Bun.file(join(dir, ".opencode", "auto", "config.json")).text()).not.toContain("parallel")
      await saveProjectConfig(dir, { ...CONFIG_DEFAULTS, parallel: "high" })
      expect((await loadProjectConfig(dir)).parallel).toBe("high")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("the summary line mentions the level only above none", () => {
    expect(formatProjectConfig(CONFIG_DEFAULTS)).not.toContain("parallel")
    expect(formatProjectConfig({ ...CONFIG_DEFAULTS, parallel: "medium" })).toEndWith(" · parallel medium")
  })
})

describe("config key scanExempt (plans/0059 X2)", () => {
  test("absent and [] load as undefined; a glob array reads back; a non-array or a bad glob throws naming it", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, "{}")
      expect((await loadProjectConfig(dir)).scanExempt).toBeUndefined()
      writeConfig(dir, JSON.stringify({ scanExempt: [] }))
      expect((await loadProjectConfig(dir)).scanExempt).toBeUndefined()
      writeConfig(dir, JSON.stringify({ scanExempt: ["test/fixtures/**", "templates/prompts"] }))
      expect((await loadProjectConfig(dir)).scanExempt).toEqual(["test/fixtures/**", "templates/prompts"])
      for (const value of ["test/**", [1], { a: "b" }]) {
        writeConfig(dir, JSON.stringify({ scanExempt: value }))
        expect(loadProjectConfig(dir)).rejects.toThrow("scanExempt must be an array of path globs")
      }
      writeConfig(dir, JSON.stringify({ scanExempt: ["ok/**", "/abs", "../up/x", ""] }))
      const error = await loadProjectConfig(dir).catch((caught: Error) => caught.message)
      expect(error).toContain("scanExempt: ")
      expect(error).toContain('"/abs" is absolute')
      expect(error).toContain('"../up/x" climbs out of the target directory')
      expect(error).toContain("an empty glob")
      expect(error).not.toContain("ok/**")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("a config without the key saves without it; a list round-trips", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, JSON.stringify({ scanExempt: [] }))
      await saveProjectConfig(dir, await loadProjectConfig(dir))
      expect(await Bun.file(join(dir, ".opencode", "auto", "config.json")).text()).not.toContain("scanExempt")
      await saveProjectConfig(dir, { ...CONFIG_DEFAULTS, scanExempt: ["fixtures"] })
      expect((await loadProjectConfig(dir)).scanExempt).toEqual(["fixtures"])
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("the summary line lists the globs only when set", () => {
    expect(formatProjectConfig(CONFIG_DEFAULTS)).not.toContain("scan-exempt")
    expect(formatProjectConfig({ ...CONFIG_DEFAULTS, scanExempt: ["a/**", "b"] })).toEndWith(" · scan-exempt a/**,b")
  })

  test("scanExemptProblem names what makes a glob unusable", () => {
    for (const glob of ["test/**", "templates/prompts/", "*.golden.md", "pkg/{a,b}/x", "./fixtures"]) expect(scanExemptProblem(glob), glob).toBeUndefined()
    expect(scanExemptProblem("")).toBe("an empty glob")
    expect(scanExemptProblem("  ")).toBe("an empty glob")
    expect(scanExemptProblem(" a/**")).toContain("surrounding whitespace")
    expect(scanExemptProblem("/etc/**")).toContain("is absolute")
    expect(scanExemptProblem("C:\\work\\x")).toContain("is absolute")
    expect(scanExemptProblem("a/../b")).toContain("climbs out")
    expect(scanExemptProblem("..\\b")).toContain("climbs out")
  })

  test("splitGlobList: commas split outside brace groups; entries trimmed, empty ones dropped", () => {
    expect(splitGlobList("a/**, b ,,c")).toEqual(["a/**", "b", "c"])
    expect(splitGlobList("pkg/{a,b}/x,docs/*.{md,txt}")).toEqual(["pkg/{a,b}/x", "docs/*.{md,txt}"])
    expect(splitGlobList(" , ")).toEqual([])
    expect(splitGlobList("")).toEqual([])
  })
})

describe("config key executorLease (plans/0260: the executor lease clock's budget, 0246 §C's deferral discharged)", () => {
  test("absent loads as undefined (the coordinator's default clock); a value in 1..1440 reads back; out-of-range or mistyped values throw naming the key and range", async () => {
    const dir = tempDir()
    try {
      writeConfig(dir, "{}")
      expect((await loadProjectConfig(dir)).executorLease).toBeUndefined()
      for (const value of [1, 60, 1440]) {
        writeConfig(dir, JSON.stringify({ executorLease: value }))
        expect((await loadProjectConfig(dir)).executorLease).toBe(value)
      }
      for (const value of [0, -1, 1441, 1.5, "60", null]) {
        writeConfig(dir, JSON.stringify({ executorLease: value }))
        await expect(loadProjectConfig(dir)).rejects.toThrow(
          "executorLease must be an integer in 1..1440 (minutes; the executor lease budget — window and cap derive from it)",
        )
      }
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
