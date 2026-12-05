import { describe, expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { loadModes, parseModeFile, resolvedModeText } from "../src/mode"
import builtinMigrate from "../templates/modes/migrate.md" with { type: "file" }

// A valid mode file sample: title matches the file name, both sections present.
function modeText(name: string, marker = "default"): string {
  return `# ${name}

## init
${marker} intro.

## exec
${marker} note.
`
}

describe("built-in modes", () => {
  test("the built-ins register the five scenario postures (migrate plus the plans/0243 A family), both copy blocks present", () => {
    const modes = loadModes()
    // The family order is the registry's insertion order (plans/0243 A): the
    // migration posture first, then the maintenance pair, then fork and pr.
    expect(Object.keys(modes)).toEqual(["migrate", "debug", "fix", "fork", "pr"])
    const mode = modes.migrate!
    expect(mode.name).toBe("migrate")
    // init lead-in: scenario definition, task-layout principles
    expect(mode.init).toContain("externally visible behaviour stays the same")
    expect(mode.init).toContain("baseline confirmation")
    expect(mode.init).toContain("migration work")
    expect(mode.init).toContain("regression verification")
    // exec note: equivalent behaviour, the compatibility layer and the AUTO-DECISION annotation requirement
    expect(mode.exec).toContain("behaviourally equivalent")
    expect(mode.exec).toContain("compatibility layer")
    expect(mode.exec).toContain("AUTO-DECISION")
  })

  test("the plans/0243 A postures carry their scenario discipline in both blocks", () => {
    const modes = loadModes()
    // debug: reproduction before fix, diagnosis converted to a failing test
    expect(modes.debug!.init).toContain("reproduce → diagnose → fix → verify")
    expect(modes.debug!.init).toContain("no fix task is planned before a failing reproduction exists")
    expect(modes.debug!.exec).toContain("turns green")
    expect(modes.debug!.exec).toContain("Fix the named cause only")
    // fix: one issue per task, the regression-test duty
    expect(modes.fix!.init).toContain("One issue per task")
    expect(modes.fix!.exec).toContain("fails without the fix and passes with it")
    expect(modes.fix!.exec).toContain("No refactors, dependency bumps or format-only changes ride a fix")
    // fork: recorded divergence, the upstream-merge surface
    expect(modes.fork!.init).toContain("small, recorded, and mergeable")
    expect(modes.fork!.exec).toContain("recorded deviation")
    expect(modes.fork!.exec).toContain("upstream-merge surface clean")
    // pr: the one review-ready change set, commit hygiene
    expect(modes.pr!.init).toContain("one review-ready change set")
    expect(modes.pr!.exec).toContain("Commit hygiene is part of the deliverable")
    expect(modes.pr!.exec).toContain("splits into its own task")
  })

  // plans/0319 Stage A2: a mode's exec notes render into every execution
  // prompt, so they may name only surfaces a grant holder owns. The task's
  // report is the verification channel's alone and the commit is the
  // DRIVER's — a note that sends a statement to the one, or the commit to
  // the session, teaches a write the landing fence refuses.
  test("no built-in exec note sends a statement to the report, and one that speaks of a commit names the DRIVER (plans/0319 Stage A2)", () => {
    const modes = loadModes()
    // The three reworded lines (fix, debug, pr), each naming the executor's surface.
    expect(modes.fix!.exec).toContain("in the task's documents (a fix that changes observable behavior says so")
    expect(modes.fix!.exec).toContain("— the report is the verification channel's")
    expect(modes.debug!.exec).toContain("in the task's documents — the report is the verification channel's")
    expect(modes.pr!.exec).toContain("the DRIVER commits your landed share as you leave it")
    // The ratchet over every built-in: one bullet is a line opening with
    // "- " plus its continuation lines.
    for (const [name, mode] of Object.entries(modes)) {
      const bullets = mode.exec.split(/\n(?=- )/).map((bullet) => bullet.replaceAll("\n", " "))
      expect(bullets.length, name).toBeGreaterThan(0)
      for (const bullet of bullets) {
        expect(bullet, `${name}: ${bullet}`).not.toMatch(/\b(in|to|into) (its|the task's|the|your) report\b/)
        if (/\bcommit/i.test(bullet)) expect(bullet, `${name}: ${bullet}`).toContain("the DRIVER commits")
      }
    }
  })

  test("unregistered names are absent from the registry (optimize/implement/test must come from the target directory)", () => {
    const modes = loadModes()
    expect(modes.optimize).toBeUndefined()
    expect(modes.implement).toBeUndefined()
    expect(modes.test).toBeUndefined()
  })
})

describe("target-directory mode extension (.opencode/auto/modes/)", () => {
  test("a new mode needs zero source changes; a same name overrides the built-in", () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-mode-"))
    try {
      const overlay = join(dir, ".opencode", "auto", "modes")
      mkdirSync(overlay, { recursive: true })
      writeFileSync(join(overlay, "optimize.md"), modeText("optimize", "optimized"))
      writeFileSync(join(overlay, "migrate.md"), modeText("migrate", "custom"))
      const modes = loadModes(dir)
      // The five built-ins (plans/0243 A) plus the overlay, sorted.
      expect(Object.keys(modes).sort()).toEqual(["debug", "fix", "fork", "migrate", "optimize", "pr"])
      expect(modes.optimize!.init).toContain("optimized intro")
      // Same-name override: the built-in migrate's copy is replaced by the target-directory version
      expect(modes.migrate!.init).toContain("custom intro")
      expect(modes.migrate!.init).not.toContain("externally visible behaviour stays the same")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("an invalid file name, mismatched title, missing section and unknown section are all parse errors", () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-mode-"))
    try {
      const overlay = join(dir, ".opencode", "auto", "modes")
      mkdirSync(overlay, { recursive: true })
      writeFileSync(join(overlay, "Bad_Name.md"), modeText("Bad_Name"))
      writeFileSync(join(overlay, "mismatch.md"), modeText("other name"))
      writeFileSync(join(overlay, "incomplete.md"), `# incomplete\n\n## init\nonly one section.\n`)
      writeFileSync(join(overlay, "unknown.md"), `${modeText("unknown")}\n## extra\nextra section.\n`)
      expect(() => loadModes(dir)).toThrow(/Bad_Name\.md is invalid/)
      expect(() => parseModeFile("mismatch", modeText("other name"))).toThrow(/must start with "# mismatch"/)
      expect(() => parseModeFile("incomplete", `# incomplete\n\n## init\nonly one section.\n`)).toThrow(
        /is missing sections: ## exec$/,
      )
      expect(() => parseModeFile("unknown", `${modeText("unknown")}\n## extra\nextra section.\n`)).toThrow(/has unknown section/)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("leading and trailing blank lines of a section body are trimmed; an empty section counts as missing", () => {
    const spec = parseModeFile(
      "x",
      `# x\n\n## init\n\n\nintro.\n\n\n## exec\nnote.\n## final: audit\na\n## final: validate\nb\n## final: finalize\n\n\nc\n`,
    )
    expect(spec.init).toBe("intro.")
    // The retired final: three sections (plans/0044 D1) still parse; their bodies are ignored and kept out of ModeSpec
    expect(spec).toEqual({ name: "x", init: "intro.", exec: "note." })
    expect(() => parseModeFile("y", `# y\n\n## init\n\n\n## exec\nnote.\n`)).toThrow(/is missing sections/)
  })
})

// The resolved raw text of one registered mode (plans/0335, the selection
// stamp's input; the formulation todo's mode stamp reads the same text since
// plans/0351): the layer's resolved content, the identity home's input.
describe("resolvedModeText", () => {
  test("the overlay wins; a built-in resolves to its file's TEXT — never the import's reference to it", () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-mode-"))
    try {
      const overlay = join(dir, ".opencode", "auto", "modes")
      mkdirSync(overlay, { recursive: true })
      writeFileSync(join(overlay, "optimize.md"), modeText("optimize", "optimized"))
      writeFileSync(join(overlay, "migrate.md"), modeText("migrate", "custom"))
      // The same resolution order loadModes applies: the overlay file, else the built-in.
      expect(resolvedModeText(dir, "optimize")).toBe(modeText("optimize", "optimized"))
      expect(resolvedModeText(dir, "migrate")).toBe(modeText("migrate", "custom"))
      expect(resolvedModeText(dir, "debug")).toBe(resolvedModeText(undefined, "debug"))
      // The built-in floor is the text loadModes parses — the file's bytes,
      // what a content identity digests (equal to `sha256sum` of the file).
      // plans/0351's measured defect: this arm returned the import value,
      // which is a REFERENCE to the file — its absolute path under `bun run`
      // / `bun test`, an embedded-files path (`/$bunfs/root/<name>-<id>.md`)
      // inside a compiled binary — so a built-in's identity was the digest
      // of a path, machine-dependent in development, unmoved by any edit of
      // the text in the binary.
      const builtin = resolvedModeText(undefined, "migrate")!
      expect(builtin).toBe(readFileSync(builtinMigrate, "utf8"))
      expect(builtin.startsWith("# migrate\n")).toBe(true)
      expect(builtin).not.toContain("templates/modes")
      expect(builtin).not.toContain("$bunfs")
      // A name nothing registers resolves to no text (no stamp, never a digest of nothing).
      expect(resolvedModeText(dir, "never-registered")).toBeUndefined()
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
