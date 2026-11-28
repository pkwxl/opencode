// The run banner's emitter family (plans/0193 D1, finding 0165-056): one
// home — runBannerLines/phasesLine in src/banner.ts — serving the CLI's
// run/plan/`_lane` entries, the service shell's worker and the status view.
// This suite pins the cross-profile equality the shells' hand-maintained
// copies could not keep (S29-08: the worker's banner had lost 0142's
// testByDriver clause; both shells' missing-index remedy taught `plan` where
// the core's own status view taught `transfer` for phased projects), the
// phases-line split, the served-surface renderers (S30-04), the frozen-key
// revision table (S29-07: phases teaches the roadmap line, never the amend
// flag 0137 retired; the mode its twin since plans/0331), and the
// amend-retired keys' one home — the retirement sentence no site copies.
import { describe, expect, test } from "bun:test"
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { establishRound } from "../src/phases"
import {
  AMEND_RETIRED_KEYS,
  CONFIG_DEFAULTS,
  CONFIG_KEY_SPELLINGS,
  amendRetiredSentence,
  configKeyRevision,
  isAmendRetiredKey,
  unregisteredModeRefusal,
} from "../src/config"
import { runBannerLines, phasesLine } from "../src/banner"
import { setShellProfile, surfaceOf } from "../src/shell"
import { withDirFactory } from "./fixtures/dir"

const withDir = withDirFactory("auto-banner-")
const SRC = join(import.meta.dir, "..", "src")

// The service shell's profile shape (packages/auto-server/src/profile.ts —
// the fields this suite renders through, never the shell itself). Kept
// partial on purpose: the suite also pins a channel the shell leaves to the
// default. The run wording follows the real profile since plans/0283 (the
// executor protocol — POST /runs is a retired route).
const SERVER_SURFACE = {
  run: () => "the executor protocol (POST /projects/<p>/executor/claim — execute grants)",
  plan: () => "the plan operation (POST /projects/<p>/plan)",
}

async function commitAll(dir: string) {
  const { git } = await import("../src/git")
  const run = (args: string[]) => git(dir, args)
  await run(["init", "-q"])
  await run(["config", "user.email", "t@example.com"])
  await run(["config", "user.name", "t"])
  writeFileSync(join(dir, ".gitignore"), "tmp/\n.auto/\n")
  await run(["add", "-A"])
  await run(["commit", "-qm", "setup"])
}

describe("runBannerLines: the one banner, byte-identical across profiles (S29-08)", () => {
  test(
    "no driver-run tests line under any profile — the channel retired (plans/0321 B3); the config line is profile-independent",
    withDir(async (dir) => {
      await commitAll(dir)
      await establishRound(dir, { phases: "m" })
      const config = { ...CONFIG_DEFAULTS, phases: "m" }
      // The pre-0004 config, present while config.json is missing — the state
      // the legacy fallback's note once named first (plans/0004 §E's window).
      mkdirSync(join(dir, ".auto"), { recursive: true })
      writeFileSync(join(dir, ".auto", "config.json"), '{"mode":"optimize"}\n')
      const underDefault = await runBannerLines(dir, config)
      setShellProfile({ program: "opencode-auto-server", bin: "opencode-auto-server", surface: SERVER_SURFACE })
      try {
        const underServer = await runBannerLines(dir, config)
        // 0142 D3's tests line stood here under `testByDriver` (S29-08 pinned
        // its clause for both profiles); the refused opt-ins retired with
        // plans/0321 B3, and the banner names neither the channel, its
        // marker nor a stored floor's key. The legacy-mode note stood first;
        // the fallback retired with plans/0331, and the banner names neither
        // the file nor the old location — the old file present.
        expect(underDefault.find((line) => line.startsWith("⚙ tests run by the driver"))).toBeUndefined()
        expect(underServer.find((line) => line.startsWith("⚙ tests run by the driver"))).toBeUndefined()
        for (const line of [...underDefault, ...underServer]) expect(line).not.toMatch(/tmp\/test\.sh|test-by-driver|handover/)
        for (const line of [...underDefault, ...underServer]) expect(line).not.toMatch(/legacy|\.auto\/config\.json/)
        expect(underDefault.some((line) => line.startsWith("⚙ project config"))).toBe(true)
        expect(underServer.find((line) => line.startsWith("⚙ project config"))).toBe(underDefault.find((line) => line.startsWith("⚙ project config")))
      } finally {
        setShellProfile({ program: "opencode-auto run", bin: "opencode-auto", surface: undefined })
      }
    }),
  )

  test(
    "the missing-index remedy is phased-aware: transfer for a phased project, plan in m mode (S29-08)",
    withDir(async (dir) => {
      await commitAll(dir)
      // A phased project whose phase index is missing: the remedy names
      // transfer (the command that establishes a phased round), never plan
      // (which cannot) — through the served surface, so a service shell
      // names its own operation.
      await establishRound(dir, { phases: "am" })
      // The missing-index state: the round exists, its phase index does not.
      rmSync(join(dir, "docs", "R-01", "phases.md"))
      mkdirSync(join(dir, ".opencode", "auto"), { recursive: true })
      writeFileSync(join(dir, ".opencode/auto/config.json"), JSON.stringify({ version: 1, mode: "migrate", phases: "am" }))
      const phased = await phasesLine(dir, "am")
      expect(phased).toContain("is missing")
      expect(phased).toContain("run opencode-auto transfer to establish the round")
      expect(phased).not.toContain("run opencode-auto plan")
      // m mode keeps plan.
      writeFileSync(join(dir, ".opencode/auto/config.json"), JSON.stringify({ version: 1, mode: "migrate" }))
      const mMode = await phasesLine(dir, "m")
      expect(mMode).toContain("run opencode-auto plan to establish the round")
      // Under a service profile the same line names the shell's true plan
      // operation, never a subcommand its binary refuses.
      setShellProfile({ program: "opencode-auto-server", bin: "opencode-auto-server", surface: SERVER_SURFACE })
      try {
        const served = await phasesLine(dir, "m")
        expect(served).toContain("run the plan operation (POST /projects/<p>/plan) to establish the round")
        expect(served).not.toContain("opencode-auto-server plan")
        const servedPhased = await phasesLine(dir, "am")
        expect(servedPhased).toContain("run opencode-auto-server transfer to establish the round")
      } finally {
        setShellProfile({ program: "opencode-auto run", bin: "opencode-auto", surface: undefined })
      }
    }),
  )
})

describe("surfaceOf: the served-surface renderers (S30-04, plans/0193 D3)", () => {
  test("the default renders the CLI subcommand shape byte-identically", () => {
    const surface = surfaceOf()
    expect(surface.run("/tmp/proj")).toBe("opencode-auto run /tmp/proj")
    expect(surface.plan("/tmp/proj", "-p <text> | --file <path>")).toBe("opencode-auto plan /tmp/proj -p <text> | --file <path>")
    expect(surface.plan()).toBe("opencode-auto plan")
    expect(surface.transfer("/tmp/proj")).toBe("opencode-auto transfer /tmp/proj")
    // The release channel joined the seam with plans/0318: the default is
    // the historical CLI wording, like every other channel.
    expect(surface.clarify("/tmp/proj")).toBe("opencode-auto clarify /tmp/proj")
    expect(surface.clarify()).toBe("opencode-auto clarify")
  })

  test("a service shell's override replaces only its channels; the flags tail is the renderer's to drop", () => {
    setShellProfile({ program: "opencode-auto-server", bin: "opencode-auto-server", surface: SERVER_SURFACE })
    try {
      const surface = surfaceOf()
      expect(surface.run("/tmp/proj")).toBe("the executor protocol (POST /projects/<p>/executor/claim — execute grants)")
      expect(surface.plan("/tmp/proj", "--append -p <text>")).toBe("the plan operation (POST /projects/<p>/plan)")
      // transfer and clarify not overridden: the default subcommand shape
      // over the profile's bin.
      expect(surface.transfer("/tmp/proj")).toBe("opencode-auto-server transfer /tmp/proj")
      expect(surface.clarify("/tmp/proj")).toBe("opencode-auto-server clarify /tmp/proj")
    } finally {
      setShellProfile({ program: "opencode-auto run", bin: "opencode-auto", surface: undefined })
    }
  })
})

describe("configKeyRevision: the one frozen-key hint table (S29-07, plans/0193 D2)", () => {
  test("phases teaches the roadmap line, never the retired amend flag", () => {
    const revision = configKeyRevision("phases")
    expect(revision.file).toBe(false)
    expect(revision.clause).toContain("nothing on amend — a round's phases reshape by moving or adding its `- R-NN <phases> — <goal>` line in docs/analysis.md")
    expect(revision.clause).not.toContain("--phases")
  })

  // plans/0331 (plans/0321 Stage A3): the mode key is the phases' twin — the
  // roadmap line's slot is the round's channel and the flag is retired on
  // amend, so the clause teaches the line and offers no file edit: a hand edit
  // of the standing mode would move every record-less round's renders at once.
  // The clause names m mode's one remaining act too — a re-init — since it has
  // no roadmap for the line to reach (the audit's finding: a refusal naming
  // no act).
  test("mode teaches the roadmap line's slot, never the retired amend flag or a file edit (plans/0331)", () => {
    const revision = configKeyRevision("mode")
    expect(revision.file).toBe(false)
    expect(revision.clause).toBe(
      "nothing on amend — a round's mode is declared by the `mode <name>` slot of its `- R-NN <phases> mode <name> — <goal>` line in docs/analysis.md " +
        "(recorded in the round's index at its establishment; the config key is the standing mode a record-less round reads, init-stamped machinery chosen at init alone " +
        "and re-stamped by a re-init alone — `init -m`, the full overwrite, m mode's only channel, since it has no roadmap)",
    )
    expect(revision.clause).not.toMatch(/-m <value>|amend <dir>/)
  })

  test("the flag-shaped keys teach the amend command with their flag spellings", () => {
    expect(configKeyRevision("parallel").clause).toBe("opencode-auto amend <dir> --parallel <value>")
    expect(configKeyRevision("tree-lanes").clause).toBe("opencode-auto amend <dir> --tree-lanes <value>")
    expect(configKeyRevision("isolate").clause).toBe("opencode-auto amend <dir> --isolate <value>")
    expect(configKeyRevision("treeLanes").clause).toBe("opencode-auto amend <dir> --tree-lanes <value>")
    // The two init-stamped keys carry no file-edit offer; every other key does.
    for (const key of ["mode", "phases", "parallel", "intent", "treeLanes", "isolate", "scanExempt"]) {
      expect(configKeyRevision(key).file, key).toBe(key === "phases" || key === "mode" ? false : true)
    }
    // plans/0325 D2: the retired subtask key is no config key any more — the
    // table names neither spelling, and the generic clause never teaches an
    // amend flag the CLI refuses.
    expect(CONFIG_KEY_SPELLINGS).not.toContain("subtask")
    // plans/0321 B3: the refused opt-ins likewise — neither the file nor the
    // flag spelling of either key is a frozen key any more.
    for (const spelling of ["testByDriver", "test-by-driver", "handoverTest", "handover-test"]) expect(CONFIG_KEY_SPELLINGS).not.toContain(spelling)
    // plans/0328: the keys with no reader likewise — the twelve spellings
    // the hint table carried for them are gone with the flags, and the
    // table is the live keys' spellings alone.
    for (const spelling of [
      "agent",
      "contextLimit",
      "context-limit",
      "idleTime",
      "idle-time",
      "idleMax",
      "idle-max",
      "autoNumber",
      "auto-number",
      "no-auto-number",
      "wrapup",
      "no-wrapup",
    ]) {
      expect(CONFIG_KEY_SPELLINGS, spelling).not.toContain(spelling)
    }
    expect(CONFIG_KEY_SPELLINGS).toEqual(["mode", "parallel", "intent", "treeLanes", "tree-lanes", "isolate", "scanExempt", "scan-exempt", "phases"])
  })
})

// The keys amend refuses outright — `phases` since plans/0137 D1, `mode` since
// plans/0331 (plans/0321 Stage A3): one table, one sentence per key, every
// refusal rendering it. Before this the phases sentence stood four times —
// three notices and the revision clause — and the mode's tombstone would have
// doubled it; the shells' sites render this one function and pin its output at
// their entries (packages/auto's e2e, packages/auto-server's ops suite).
describe("the keys amend refuses outright: one home for the retirement sentence (plans/0331)", () => {
  function sourceFiles(dir: string): string[] {
    const out: string[] = []
    for (const name of readdirSync(dir).sort()) {
      const path = join(dir, name)
      if (statSync(path).isDirectory()) out.push(...sourceFiles(path))
      else if (/\.ts$/.test(name)) out.push(path)
    }
    return out
  }

  test("the two init-stamped keys, and only them", () => {
    expect([...AMEND_RETIRED_KEYS]).toEqual(["phases", "mode"])
    for (const key of ["phases", "mode"]) expect(isAmendRetiredKey(key), key).toBe(true)
    for (const key of ["intent", "parallel", "treeLanes", "isolate", "scanExempt", "build", "executorLease", "subtask", "bogus", ""]) {
      expect(isAmendRetiredKey(key), key).toBe(false)
    }
  })

  test("each sentence names the roadmap line's grammar and the key's standing", () => {
    expect(amendRetiredSentence("phases")).toContain("`- R-NN <phases> — <goal>` line in docs/analysis.md")
    expect(amendRetiredSentence("phases")).toContain("the config key is init-stamped machinery, chosen at init alone")
    // The mode's: the slot is the channel; the record is written once, so a
    // later edit reaches the next round alone; the floor and the key are one
    // fact — the standing mode; m mode's posture is fixed at birth.
    const mode = amendRetiredSentence("mode")
    expect(mode).toContain("`- R-NN <phases> mode <name> — <goal>` line in docs/analysis.md")
    expect(mode).toContain("recorded in the round's index at its establishment")
    expect(mode).toContain("a later edit of the line changes the next round, never an open one")
    expect(mode).toContain("a line with no slot runs under the standing mode")
    expect(mode).toContain("the config key is that standing mode, init-stamped machinery chosen at init alone")
    expect(mode).toContain("re-stamped by a re-init alone (`init -m`, the full overwrite)")
    expect(mode).toContain("m mode has no roadmap, so there that is the only channel")
  })

  test("the phases sentence is the literal the three sites carried before plans/0331, byte for byte", () => {
    // The three notices were hand-kept copies; the sites now render this one
    // function, and the pins there compare against it — so the function's own
    // bytes are what holds "nothing moved": the pre-change literal, whole.
    expect(amendRetiredSentence("phases")).toBe(
      "a round's phases reshape by moving or adding its `- R-NN <phases> — <goal>` line in docs/analysis.md " +
        "(an uncovered round becomes covered the moment its line exists; the next transfer re-derives the unstarted tail) — " +
        "the config key is init-stamped machinery, chosen at init alone (the single-phase mode fixed at birth)",
    )
    // and the phases' revision clause is 0137's, whole
    expect(configKeyRevision("phases").clause).toBe(
      "nothing on amend — a round's phases reshape by moving or adding its `- R-NN <phases> — <goal>` line in docs/analysis.md " +
        "(the config key is init-stamped machinery, chosen at init alone; the single-phase mode fixed at birth)",
    )
  })

  test("the mode sentence names the channel, the record, the floor, the key's standing and m mode's act — whole", () => {
    // The shells' sites pin their output against this function, so a reworded
    // sentence would pass everywhere: the sentence is pinned here, byte for
    // byte (the audit's mutation: the head reworded, surviving).
    expect(amendRetiredSentence("mode")).toBe(
      "a round's mode is declared by the `mode <name>` slot of its `- R-NN <phases> mode <name> — <goal>` line in docs/analysis.md " +
        "(recorded in the round's index at its establishment — a later edit of the line changes the next round, never an open one; a line with no slot runs under the standing mode) — " +
        "the config key is that standing mode, init-stamped machinery chosen at init alone, re-stamped by a re-init alone (`init -m`, the full overwrite) — m mode has no roadmap, so there that is the only channel",
    )
  })

  test("the sentence is written once in this package's source — no module keeps a copy", () => {
    const markers = ["reshape by moving or adding its", "is declared by the `mode <name>` slot of its"]
    // A copy inside a template literal escapes its backticks — the scan reads
    // each module as it would print.
    const carriers = sourceFiles(SRC).filter((path) => {
      const text = readFileSync(path, "utf8").replaceAll("\\`", "`")
      return markers.some((marker) => text.includes(marker))
    })
    expect(carriers.map((path) => path.slice(SRC.length + 1))).toEqual(["config.ts"])
  })

  test("the revision clause is the refusal's remedy for both keys and for no other", () => {
    for (const key of AMEND_RETIRED_KEYS) {
      expect(configKeyRevision(key).clause.startsWith("nothing on amend — "), key).toBe(true)
      expect(configKeyRevision(key).file, key).toBe(false)
    }
    const fileSpellings = CONFIG_KEY_SPELLINGS.filter((key) => !key.includes("-") && !isAmendRetiredKey(key))
    expect(fileSpellings).toEqual(["parallel", "intent", "treeLanes", "isolate", "scanExempt"])
    for (const key of fileSpellings) {
      expect(configKeyRevision(key).clause.startsWith("opencode-auto amend <dir> --"), key).toBe(true)
      expect(configKeyRevision(key).file, key).toBe(true)
    }
  })

  // The race arm's remedy — a standing mode the registry does not hold, met
  // only when the registry moves between the strict load and a shell's own
  // read (the strict load refuses the name first, so no entry reaches the arm
  // without that race). No behavior test can hold an arm no entry reaches, so
  // its text is one function's and pinned here: the two acts that exist, and
  // why amend is not among them. (The mutation pass found the first draft's
  // two hand-kept twins — one per shell — surviving any test.)
  test("the unregistered standing mode's refusal names restore-or-correct, never the retired amend channel", () => {
    const refusal = unregisteredModeRefusal("gone", ["migrate", "fix"])
    expect(refusal.startsWith('configured mode "gone" is not registered (currently supported: migrate, fix); to fix: ')).toBe(true)
    expect(refusal).toContain("restore the mode's file (.opencode/auto/modes/gone.md — which also re-declares a built-in a newer release retired)")
    expect(refusal).toContain("or correct the `mode` value in .opencode/auto/config.json by hand")
    expect(refusal).toContain("the key is init-stamped machinery no amend revises (a round's own mode is declared on its roadmap line)")
    expect(refusal).not.toMatch(/amend [^ ]* -m|amend <dir>|config\.mode \(/)
  })
})
