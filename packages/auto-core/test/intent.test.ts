// Intent-pack loader tests (M1.1, plans/0031). Covers the file protocol
// (parse), the built-in registry, the project overlay with wholesale
// same-name override, and degenerate resolution (single active pack).
import { describe, expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { loadIntents, packSubsection, parseIntentFile, resolveIntent, dutiesForPhase, planningInputScaffold, resolvedIntentText } from "../src/intent/load"
import builtinDefault from "../templates/intents/default.md" with { type: "file" }
import { guaranteesProblem, parseGuaranteeAsserts } from "../src/intent/guarantees"
import { DEFAULT_INTENT, INTENT_SECTIONS, PARALLEL_LEVELS } from "../src/intent/types"

function packText(name: string, sections: Record<string, string>): string {
  const parts = [`# ${name}`]
  for (const [heading, body] of Object.entries(sections)) parts.push(`## ${heading}`, body)
  return parts.join("\n\n") + "\n"
}

describe("intent file protocol (parseIntentFile)", () => {
  test("a full pack captures all nine sections in canonical order", () => {
    const pack = parseIntentFile(
      "x",
      packText("x", {
        quality: "split rules.",
        "phase duties": "duties.",
        acceptance: "acceptance semantics.",
        governance: "decision discipline.",
        "artifact spec": "artifact conventions.",
        parallelism: "planning width.",
        "doc-parallelism": "doc concurrency.",
        guarantees: "the consistency contract.",
        "planning-input": "the scaffold.",
      }),
    )
    expect(pack.name).toBe("x")
    expect(pack.quality).toBe("split rules.")
    expect(pack.phaseDuties).toBe("duties.")
    expect(pack.acceptance).toBe("acceptance semantics.")
    expect(pack.governance).toBe("decision discipline.")
    expect(pack.artifactSpec).toBe("artifact conventions.")
    expect(pack.parallelism).toBe("planning width.")
    expect(pack.docParallelism).toBe("doc concurrency.")
    expect(pack.guarantees).toBe("the consistency contract.")
    expect(pack.planningInput).toBe("the scaffold.")
    expect(Object.keys(pack)).toEqual(["name", ...INTENT_SECTIONS])
  })

  // The scaffold reader's per-section fallback (plans/0081 D12): the active
  // pack's section wins, the default pack's serves when the active pack has
  // none, and neither having one is undefined.
  test("planningInputScaffold: the active pack wins, the default pack serves the fallback", () => {
    const packs = {
      default: parseIntentFile("default", packText("default", { "planning-input": "the neutral scaffold." })),
      scenario: parseIntentFile("scenario", packText("scenario", { "planning-input": "the scenario scaffold." })),
      bare: parseIntentFile("bare", packText("bare", { quality: "only quality." })),
    }
    expect(planningInputScaffold(packs, "scenario")).toBe("the scenario scaffold.")
    expect(planningInputScaffold(packs, "bare")).toBe("the neutral scaffold.")
    expect(planningInputScaffold(packs, "missing")).toBe("the neutral scaffold.")
    expect(planningInputScaffold({ default: packs.bare! }, "bare")).toBeUndefined()
  })

  test("partial packs leave absent sections undefined", () => {
    const pack = parseIntentFile("x", packText("x", { quality: "only quality." }))
    expect(pack.quality).toBe("only quality.")
    expect(pack.phaseDuties).toBeUndefined()
    expect(pack.acceptance).toBeUndefined()
    expect(pack.governance).toBeUndefined()
    expect(pack.artifactSpec).toBeUndefined()
  })

  test("section bodies are trimmed; empty sections are treated as absent", () => {
    const pack = parseIntentFile("x", `# x\n\n## quality\n\n\nbody.\n\n\n## acceptance\n\n`)
    expect(pack.quality).toBe("body.")
    expect(pack.acceptance).toBeUndefined()
  })

  test("missing or mismatched title is an error", () => {
    expect(() => parseIntentFile("x", "no title\n")).toThrow(/must start with "# x"/)
    expect(() => parseIntentFile("x", "# y\n\n## quality\nq\n")).toThrow(/must start with "# x"/)
  })

  test("unknown sections are rejected with the available heading list", () => {
    expect(() => parseIntentFile("x", `# x\n\n## vibe\nv\n`)).toThrow(/unknown section "## vibe".*## quality.*## artifact spec/s)
  })
})

describe("built-in registry and project overlay (loadIntents)", () => {
  test("the built-in registry ships the default pack carrying the migrated decompose intent (M1.2)", () => {
    const packs = loadIntents()
    expect(Object.keys(packs)).toEqual([DEFAULT_INTENT])
    const pack = packs[DEFAULT_INTENT]!
    expect(pack.name).toBe(DEFAULT_INTENT)
    // The decompose family's (b)-class content lives here, not in the core
    // templates: split granularity criteria (quality / ### decompose) and
    // per-phase duties; the subtask family's closing self-check sentences
    // joined in M1.3 (quality / ### self-check-whole; the subtask sentence
    // and the subtask output convention's renderers retired with plans/0317).
    expect(packSubsection(pack, "quality", "decompose")).toContain("Decomposition granularity criteria")
    expect(packSubsection(pack, "quality", "self-check-whole")).toBe("once the whole task is complete, check for yourself whether it is genuinely complete")
    expect(pack.phaseDuties).toContain("Vertical thin slices first")
    // M2.1: the understand/wrap-up/knowledge family — context.md layout and
    // report forms (artifact spec), knowledge quality bars (quality;
    // the stuck-hint reflection's renderer retired with plans/0317),
    // question-rule's decision catalog and the wrap-up
    // audit scope (governance). The AGENTS.md maintenance rules retired with
    // session-maintained AGENTS.md (plans/0054 D2).
    expect(packSubsection(pack, "artifactSpec", "context-digest")).toContain("## Risks and unknowns")
    expect(packSubsection(pack, "artifactSpec", "report-indexed")).toContain("an indexed report")
    expect(packSubsection(pack, "artifactSpec", "report-solo")).toContain("a summary of the output")
    expect(packSubsection(pack, "quality", "knowledge")).toContain("Final state first")
    expect(packSubsection(pack, "quality", "prior-knowledge")).toContain("deduplicate across documents")
    expect(packSubsection(pack, "governance", "decisions-unattended")).toContain("{{resolveFormat}}")
    expect(packSubsection(pack, "governance", "decisions-ask")).toContain("instead of deciding in the user's place")
    expect(packSubsection(pack, "governance", "wrapup-audit")).toContain("pure implementation trade-offs")
    expect(packSubsection(pack, "governance", "agents-maintenance")).toBeUndefined()
    expect(packSubsection(pack, "acceptance", "result-line")).toContain("Never write PASS for a check you did not run or observe")
    // MP.1: planning guidance per parallel level; none has no subsection.
    for (const level of PARALLEL_LEVELS) expect(packSubsection(pack, "parallelism", level)).toContain("Touches:")
    expect(packSubsection(pack, "parallelism", "high")).toContain("split aggressively")
    expect(packSubsection(pack, "parallelism", "none")).toBeUndefined()
  })

  // Plans/0158 D4 — the 0109 lockstep completion: the default pack's
  // planning-input scaffold answers from the standing surfaces (the round's
  // AUTO-RESOLVE records, driver-helper's list), the three bundles' wording
  // — never the retired round user report.
  test("the default pack's planning-input scaffold answers from the standing surfaces (plans/0158 D4)", () => {
    const scaffold = planningInputScaffold(loadIntents(), DEFAULT_INTENT)!
    const flat = scaffold.replace(/\s+/g, " ")
    expect(flat).toContain("the round's AUTO-RESOLVE records — the task reports' \"Proxy-answered questions\" sections; `driver-helper` renders the standing list")
    expect(scaffold).not.toContain("report-for-user")
  })

  test("a project file with a new name adds a pack; invalid file names are rejected", () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-intent-"))
    try {
      const overlay = join(dir, ".opencode", "auto", "intents")
      mkdirSync(overlay, { recursive: true })
      writeFileSync(join(overlay, "extra.md"), packText("extra", { quality: "extra quality." }))
      const packs = loadIntents(dir)
      expect(Object.keys(packs).sort()).toEqual([DEFAULT_INTENT, "extra"])
      expect(packs.extra!.quality).toBe("extra quality.")
      writeFileSync(join(overlay, "Bad_Name.md"), packText("Bad_Name", {}))
      expect(() => loadIntents(dir)).toThrow(/Bad_Name\.md is invalid/)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("a same-named project file overrides the built-in wholesale (no merge)", () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-intent-"))
    try {
      const overlay = join(dir, ".opencode", "auto", "intents")
      mkdirSync(overlay, { recursive: true })
      writeFileSync(join(overlay, `${DEFAULT_INTENT}.md`), packText(DEFAULT_INTENT, { acceptance: "project acceptance." }))
      const pack = loadIntents(dir)[DEFAULT_INTENT]!
      expect(pack.acceptance).toBe("project acceptance.")
      // Wholesale replacement: sections the project file omits stay absent
      // even if the built-in had them (the built-in is currently empty; the
      // no-merge guarantee is the load-time assignment itself).
      expect(pack.quality).toBeUndefined()
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe("degenerate composition (resolveIntent)", () => {
  test("resolution is a plain lookup; the default pack resolves without a name", () => {
    const packs = loadIntents()
    expect(resolveIntent(packs).name).toBe(DEFAULT_INTENT)
    expect(resolveIntent(packs, DEFAULT_INTENT)).toBe(packs[DEFAULT_INTENT])
  })

  test("unknown names fail with the available list", () => {
    expect(() => resolveIntent(loadIntents(), "nope")).toThrow(/unknown intent pack "nope".*default/)
  })
})

describe("subsection addressing (packSubsection, M1.3 generalization)", () => {
  const pack = parseIntentFile(
    "x",
    `# x

## quality

### decompose

split criteria.

### self-check-whole whole-task wrap-up self-check

check the whole task.

## acceptance

flat acceptance text, no subsections.
`,
  )

  test("extracts any section's subsection body by key; headings may carry a suffix", () => {
    expect(packSubsection(pack, "quality", "decompose")).toBe("split criteria.")
    expect(packSubsection(pack, "quality", "self-check-whole")).toBe("check the whole task.")
  })

  test("unknown keys, flat sections, and absent sections yield undefined", () => {
    expect(packSubsection(pack, "quality", "nope")).toBeUndefined()
    // A section without ### subsections has no addressable keys (text before
    // the first ### is never injected).
    expect(packSubsection(pack, "acceptance", "decompose")).toBeUndefined()
    expect(packSubsection(parseIntentFile("y", "# y\n\n## quality\nq\n"), "governance", "x")).toBeUndefined()
  })

  test("dutiesForPhase stays the phaseDuties-keyed wrapper (M3 dutiesRef target)", () => {
    const withDuties = parseIntentFile("z", "# z\n\n## phase duties\n\n### m\n\nduties.\n")
    expect(dutiesForPhase(withDuties, "m")).toBe("duties.")
    expect(dutiesForPhase(withDuties, "v")).toBeUndefined()
  })
})

describe("per-phase duties addressing (dutiesForPhase)", () => {
  const pack = parseIntentFile(
    "x",
    `# x

## phase duties

### a Analysis

duties for a.

### m Implementation

duties for m,
two lines.
`,
  )

  test("extracts the subsection body by key; headings may carry a suffix", () => {
    expect(dutiesForPhase(pack, "a")).toBe("duties for a.")
    expect(dutiesForPhase(pack, "m")).toBe("duties for m,\ntwo lines.")
  })

  test("unknown keys and absent sections yield undefined (zero-intent baseline)", () => {
    expect(dutiesForPhase(pack, "k")).toBeUndefined()
    expect(dutiesForPhase(parseIntentFile("y", "# y\n\n## quality\nq\n"), "m")).toBeUndefined()
  })

  test("the built-in default pack carries duties for all six letters (M1.2 migration)", () => {
    const builtin = resolveIntent(loadIntents())
    for (const letter of ["a", "d", "m", "t", "v", "k"]) {
      expect(dutiesForPhase(builtin, letter)).toContain("Splitting and artifact criteria for this phase ({{phaseName}})")
    }
  })
})

// The guarantees assert grammar (plans/0080 §2, src/intent/guarantees.ts):
// the machine-checked half of the `## guarantees` section, parsed out of its
// `### asserts` subsection and validated at preflight through
// guaranteesProblem.
describe("guarantees parsing (parseGuaranteeAsserts / guaranteesProblem)", () => {
  const packWithAsserts = (asserts: string) => parseIntentFile("x", `# x\n\n## guarantees\n\n### asserts\n\n${asserts}\n`)

  test("valid lines parse: must / must-not, phase-qualified and bare, multiple literals", () => {
    const pack = packWithAsserts([
      'whole: must "Clean-room boundary"',
      'phase-plan(audit): must "verdict.md", "Result: PASS"',
      'phase-plan( m ): must-not "code migration"',
      'subtask: must-not "reference implementation", "translated code"',
    ].join("\n"))
    const asserts = parseGuaranteeAsserts(pack)!
    expect(asserts).toHaveLength(4)
    expect(asserts[0]).toEqual({ template: "whole", kind: "must", literals: ["Clean-room boundary"] })
    // A phase-qualified line keeps its qualifier; the parenthesized phase may
    // carry surrounding spaces.
    expect(asserts[1]).toEqual({ template: "phase-plan", phase: "audit", kind: "must", literals: ["verdict.md", "Result: PASS"] })
    expect(asserts[2]).toEqual({ template: "phase-plan", phase: "m", kind: "must-not", literals: ["code migration"] })
    expect(asserts[3]!.literals).toEqual(["reference implementation", "translated code"])
    // A pack without the subsection at all is the zero-intent floor.
    expect(parseGuaranteeAsserts(parseIntentFile("y", "# y\n\n## quality\nq\n"))).toBeUndefined()
  })

  test("malformed lines throw naming the pack and the offending line", () => {
    const cases: Array<[string, RegExp]> = [
      ['whole must "x"', /intent pack "x" has a malformed asserts line: whole must "x"/],
      ["whole: shall \"x\"", /malformed asserts line/],
      // A body with nothing after the keyword never matches the line grammar.
      ["whole: must", /malformed asserts line: whole: must/],
      ["whole: must code migration", /asserts literals must be double-quoted and comma-separated/],
      ["whole: must 'x'", /must be double-quoted/],
      ['whole: must "x", y', /must be double-quoted/],
      ['whole: must ""', /must be double-quoted/],
    ]
    for (const [line, pattern] of cases) expect(() => parseGuaranteeAsserts(packWithAsserts(line))).toThrow(pattern)
  })

  test("comment and blank lines are skipped; a section of comments only is the floor", () => {
    const pack = packWithAsserts(['# pinned by the assessment, keep verbatim', "", 'whole: must "boundary"', "   "].join("\n"))
    const asserts = parseGuaranteeAsserts(pack)!
    expect(asserts).toHaveLength(1)
    expect(asserts[0]!.literals).toEqual(["boundary"])
    expect(parseGuaranteeAsserts(packWithAsserts("# nothing declared\n\n"))).toBeUndefined()
  })

  test("guaranteesProblem round-trips the parse: undefined clean, the message naming the pack otherwise", () => {
    const clean = packWithAsserts('whole: must "boundary"\nphase-plan(m): must-not "code migration"\n')
    expect(guaranteesProblem(clean)).toBeUndefined()
    const broken = packWithAsserts("whole: definitely maybe")
    expect(guaranteesProblem(broken)).toMatch(/intent pack "x" has a malformed asserts line: whole: definitely maybe/)
    expect(guaranteesProblem(parseIntentFile("y", "# y\n"))).toBeUndefined()
    // Through the full file protocol the subsections address beside the
    // asserts: precedence and verify-plan are prose, never validated.
    const full = parseIntentFile(
      "z",
      ["# z", "", "## guarantees", "", "### precedence", "", "The charter wins.", "", "### asserts", "", 'whole: must "boundary"', "", "### verify-plan", "", "The charter paragraph.", ""].join("\n"),
    )
    expect(guaranteesProblem(full)).toBeUndefined()
    expect(parseGuaranteeAsserts(full)).toEqual([{ template: "whole", kind: "must", literals: ["boundary"] }])
  })

  // 0220 D3 (0165-046): an assert naming an unknown template or phase matches
  // no render and silently checks nothing — preflight rejects both with the
  // available values named. templates is the caller-threaded vocabulary
  // (preflight passes the live library names plus the retired phase-plan
  // assembly key); omitted = the template half unchecked, the phase half
  // still enforced (the phaseTag range is complete from the parameters).
  test("an assert on an unknown template is rejected when the vocabulary is supplied, naming the available values (0220 D3)", () => {
    const typo = packWithAsserts('whloe: must "boundary"')
    // Without the vocabulary the template half stays unchecked (the floor for
    // library-blind callers; production preflight always supplies it).
    expect(guaranteesProblem(typo)).toBeUndefined()
    const vocabulary = ["phase-plan", "whole", "subtask", "wrapup"]
    expect(guaranteesProblem(typo, [], vocabulary)).toMatch(/intent pack "x" asserts on unknown template "whloe"/)
    expect(guaranteesProblem(typo, [], vocabulary)).toMatch(/prompt template name in effect \(phase-plan, whole, subtask, wrapup\)/)
    expect(guaranteesProblem(typo, [], vocabulary)).toMatch(/or the formulation assembly key "phase-plan"/)
    // Known names pass, the retired phase-plan key included
    expect(guaranteesProblem(packWithAsserts('whole: must "boundary"\nphase-plan: must-not "code migration"'), [], vocabulary)).toBeUndefined()
    // An overlay- or registration-added name is as valid as a built-in: the
    // vocabulary is whatever the run's library holds.
    expect(guaranteesProblem(packWithAsserts('deploy: must "boundary"'), [], [...vocabulary, "deploy"])).toBeUndefined()
  })

  test("an assert with an unknown phase qualifier is rejected whatever the vocabulary — the qualifier is the render's phase tag (0220 D3)", () => {
    // A custom id the project did not declare
    const undeclared = packWithAsserts('phase-plan(spec-read): must "boundary"')
    expect(guaranteesProblem(undeclared)).toMatch(/intent pack "x" asserts on template "phase-plan" with an unknown phase qualifier "spec-read"/)
    expect(guaranteesProblem(undeclared)).toMatch(/a builtin preset letter \(a\|d\|m\|t\|v\|k\)/)
    expect(guaranteesProblem(undeclared)).toMatch(/this project declares no custom phase types/)
    expect(guaranteesProblem(undeclared, ["spec-read"])).toBeUndefined()
    expect(guaranteesProblem(undeclared, ["audit"])).toMatch(/declared custom type id \(audit\)/)
    // A builtin's type id never matches a render (renders carry the letter):
    // the same silent inertness under a different spelling, rejected with the
    // letter spelling taught.
    const typeId = packWithAsserts('whole(implemint): must "boundary"')
    expect(guaranteesProblem(typeId)).toMatch(/unknown phase qualifier "implemint"/)
    expect(guaranteesProblem(packWithAsserts('whole(analysis): must "boundary"'))).toMatch(/unknown phase qualifier "analysis"/)
    expect(guaranteesProblem(packWithAsserts('whole(a): must "boundary"'))).toBeUndefined()
  })
})

// The resolved raw text of one registered pack (plans/0351, the formulation
// todo's intent stamp; the pack counterpart of mode.ts's resolvedModeText).
describe("resolvedIntentText", () => {
  test("the overlay wins; the built-in default resolves to its file's TEXT — never the import's reference to it", () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-intent-"))
    try {
      mkdirSync(join(dir, ".opencode", "auto", "intents"), { recursive: true })
      writeFileSync(join(dir, ".opencode", "auto", "intents", "default.md"), packText("default", { quality: "overlay quality." }))
      writeFileSync(join(dir, ".opencode", "auto", "intents", "verify.md"), packText("verify", { acceptance: "overlay acceptance." }))
      // The same resolution order loadIntents applies: the overlay file, else the built-in.
      expect(resolvedIntentText(dir, "default")).toBe(packText("default", { quality: "overlay quality." }))
      expect(resolvedIntentText(dir, "verify")).toBe(packText("verify", { acceptance: "overlay acceptance." }))
      // The built-in floor is the text loadIntents parses — the file's bytes
      // (the import value is a reference to the file, never its text).
      const builtin = resolvedIntentText(undefined, "default")!
      expect(builtin).toBe(readFileSync(builtinDefault, "utf8"))
      expect(builtin.startsWith("# default\n")).toBe(true)
      // Only the default pack is built in: another name with no overlay resolves to no text.
      expect(resolvedIntentText(undefined, "verify")).toBeUndefined()
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
