// Unit tests for src/switches.ts: the surviving experiment switches' parse
// domain, the startup lines, the retired-switch registry (a removed
// mechanism's variable — the push session layer's twelve among them,
// plans/0317), and the memoized runtime access.
import { afterEach, describe, expect, spyOn, test } from "bun:test"
import { SWITCH_ENV, RETIRED_MODEL_ROLES, RETIRED_SWITCHES, autoSwitches, formatSwitches, nonDefaultSwitches, parseSwitches, phaseTypeRoleProblems, retiredSwitchNotes, resetSwitches } from "../src/switches"

describe("parseSwitches (the experiment-switch environment layer)", () => {
  test("default combination: everything unset takes the defaults (steer on / ask off / analysis on / synthesis on / regression on)", () => {
    expect(parseSwitches({})).toEqual({
      steer: true,
      ask: false,
      analysis: true,
      synthesis: true,
      regression: true,
    })
  })

  test("an empty string counts as unset (all five variables tested together)", () => {
    const env = {
      [SWITCH_ENV.steer]: "",
      [SWITCH_ENV.ask]: "",
      [SWITCH_ENV.analysis]: "",
      [SWITCH_ENV.synthesis]: "",
      [SWITCH_ENV.regression]: "",
    }
    expect(parseSwitches(env)).toEqual(parseSwitches({}))
  })

  test("valid values: every switch set explicitly", () => {
    const env = {
      [SWITCH_ENV.steer]: "off",
      [SWITCH_ENV.ask]: "on",
      [SWITCH_ENV.analysis]: "off",
      [SWITCH_ENV.synthesis]: "off",
      [SWITCH_ENV.regression]: "off",
    }
    expect(parseSwitches(env)).toEqual({
      steer: false,
      ask: true,
      analysis: false,
      synthesis: false,
      regression: false,
    })
  })

  test("explicitly setting the default values is equivalent to unset", () => {
    const env = {
      [SWITCH_ENV.steer]: "on",
      [SWITCH_ENV.ask]: "off",
      [SWITCH_ENV.analysis]: "on",
      [SWITCH_ENV.synthesis]: "on",
      [SWITCH_ENV.regression]: "on",
    }
    expect(parseSwitches(env)).toEqual(parseSwitches({}))
  })

  test("ask value domain: on/off, default off (the question-policy switch, plans/0020-auto-resolve-design.md §E)", () => {
    expect(parseSwitches({}).ask).toBe(false)
    expect(parseSwitches({ [SWITCH_ENV.ask]: "on" }).ask).toBe(true)
    expect(parseSwitches({ [SWITCH_ENV.ask]: "off" }).ask).toBe(false)
  })

  test("the startup line shows a server URL without its user information (plans/0180 D1, 0165-130)", () => {
    // A password in the userinfo never lands in the run's first log line.
    expect(nonDefaultSwitches(parseSwitches({}), { [SWITCH_ENV.server]: "http://ops:s3cr3t-pass@127.0.0.1:4096" })).toBe(
      `OPENCODE_AUTO_SERVER=${"http://127.0.0.1:4096/"}`,
    )
  })

  test("invalid values: the error carries the variable name and the expected domain", () => {
    expect(() => parseSwitches({ [SWITCH_ENV.steer]: "disable" })).toThrow(/OPENCODE_AUTO_STEER/)
    expect(() => parseSwitches({ [SWITCH_ENV.ask]: "ask" })).toThrow(/OPENCODE_AUTO_ASK/)
    expect(() => parseSwitches({ [SWITCH_ENV.ask]: "ask" })).toThrow(/on\|off/)
    expect(() => parseSwitches({ [SWITCH_ENV.ask]: "ask" })).toThrow(/default off/)
    expect(() => parseSwitches({ [SWITCH_ENV.analysis]: "1" })).toThrow(/OPENCODE_AUTO_ANALYSIS/)
    expect(() => parseSwitches({ [SWITCH_ENV.analysis]: "1" })).toThrow(/default on/)
    expect(() => parseSwitches({ [SWITCH_ENV.synthesis]: "maybe" })).toThrow(/OPENCODE_AUTO_SYNTHESIS/)
    expect(() => parseSwitches({ [SWITCH_ENV.regression]: "maybe" })).toThrow(/OPENCODE_AUTO_REGRESSION invalid value/)
    // the message hints at the empty-string semantics and the default value
    expect(() => parseSwitches({ [SWITCH_ENV.steer]: "disable" })).toThrow(/empty string = unset/)
  })
})

describe("the phase-type guard over the retired role words (plans/0231's tombstone table)", () => {
  test("every word that ever left the route vocabulary lives in RETIRED_MODEL_ROLES — a permanent tombstone, never a silent disappearance", () => {
    expect(Object.keys(RETIRED_MODEL_ROLES).sort()).toEqual(
      [
        "understand",
        "verify-generate",
        "verify-exec",
        "verify-judge",
        "verify-fix",
        "review-audit",
        "review-planfix",
        // plans/0283: the knowledge extraction's routing words.
        "knowledge",
        "prior-knowledge",
        "review-fixrun",
        "final-plan",
        "number-recovery",
      ].sort(),
    )
  })

  test("phaseTypeRoleProblems: a project type may not reuse a retired role word; unknown and freed ids pass", () => {
    expect(phaseTypeRoleProblems(["understand", "number-recovery"])).toHaveLength(2)
    for (const role of Object.keys(RETIRED_MODEL_ROLES)) expect(phaseTypeRoleProblems([role])).toHaveLength(1)
    // The route vocabulary's live words retired with the machinery (plans/0317)
    // and name no removed session — a project type may take them again.
    expect(phaseTypeRoleProblems(["review", "wrapup", "whole", "bypass"])).toEqual([])
    expect(phaseTypeRoleProblems(["deploy", "spec-read"])).toEqual([])
  })
})

describe("nonDefaultSwitches / formatSwitches (the startup log)", () => {
  test("the default combination is silent: non-default items undefined; the full listing names all five", () => {
    const defaults = parseSwitches({})
    expect(nonDefaultSwitches(defaults)).toBeUndefined()
    expect(formatSwitches(defaults)).toBe(
      "OPENCODE_AUTO_STEER=on, OPENCODE_AUTO_ASK=off, OPENCODE_AUTO_ANALYSIS=on, OPENCODE_AUTO_SYNTHESIS=on, OPENCODE_AUTO_REGRESSION=on",
    )
  })

  test("non-default items listed one by one, defaults absent; the full listing always complete", () => {
    const changed = parseSwitches({ [SWITCH_ENV.steer]: "off" })
    expect(nonDefaultSwitches(changed)).toBe("OPENCODE_AUTO_STEER=off")
    expect(formatSwitches(changed)).toBe(
      "OPENCODE_AUTO_STEER=off, OPENCODE_AUTO_ASK=off, OPENCODE_AUTO_ANALYSIS=on, OPENCODE_AUTO_SYNTHESIS=on, OPENCODE_AUTO_REGRESSION=on",
    )
    const asking = parseSwitches({ [SWITCH_ENV.ask]: "on" })
    expect(nonDefaultSwitches(asking)).toBe("OPENCODE_AUTO_ASK=on")
    expect(formatSwitches(asking)).toContain("OPENCODE_AUTO_ASK=on")
    // Formulation synthesis (plans/0097 D6): off lists (the emergency exit
    // back to the Stage-1 floor), on (the default) is silent.
    const unsynthesized = parseSwitches({ [SWITCH_ENV.synthesis]: "off" })
    expect(unsynthesized.synthesis).toBe(false)
    expect(nonDefaultSwitches(unsynthesized)).toBe("OPENCODE_AUTO_SYNTHESIS=off")
    // The regression lane's kill switch (plans/0098 D8): off lists (the
    // operator's stop — no launches, no hold), on (the default) is silent.
    const unregressed = parseSwitches({ [SWITCH_ENV.regression]: "off" })
    expect(unregressed.regression).toBe(false)
    expect(nonDefaultSwitches(unregressed)).toBe("OPENCODE_AUTO_REGRESSION=off")
    // The analysis route (plans/0084): off lists (the direct-establishment
    // escape hatch), on (the default) is silent.
    const unanalyzed = parseSwitches({ [SWITCH_ENV.analysis]: "off" })
    expect(nonDefaultSwitches(unanalyzed)).toBe("OPENCODE_AUTO_ANALYSIS=off")
  })
})

describe("OPENCODE_AUTO_SERVER (the external opencode server URL)", () => {
  test("registered in SWITCH_ENV, but a URL: parseSwitches ignores it; the startup line names it when set", () => {
    expect(SWITCH_ENV.server).toBe("OPENCODE_AUTO_SERVER")
    const withUrl = parseSwitches({ [SWITCH_ENV.server]: "http://127.0.0.1:4096" })
    expect(withUrl).toEqual(parseSwitches({}))
    expect(nonDefaultSwitches(withUrl, { [SWITCH_ENV.server]: "http://127.0.0.1:4096" })).toBe(
      "OPENCODE_AUTO_SERVER=http://127.0.0.1:4096",
    )
    // Unset and empty count as unset: the line stays byte-identical to a run
    // that spawns its own server.
    expect(nonDefaultSwitches(parseSwitches({}), {})).toBeUndefined()
    expect(nonDefaultSwitches(parseSwitches({}), { [SWITCH_ENV.server]: "" })).toBeUndefined()
    // Beside the parsed switches' own non-default items, appended last.
    expect(nonDefaultSwitches(parseSwitches({ [SWITCH_ENV.ask]: "on" }), { [SWITCH_ENV.server]: "http://127.0.0.1:4096" })).toBe(
      "OPENCODE_AUTO_ASK=on, OPENCODE_AUTO_SERVER=http://127.0.0.1:4096",
    )
    // The full listing stays complete without it: a URL is not a parsed switch.
    expect(formatSwitches(withUrl)).toBe(formatSwitches(parseSwitches({})))
    expect(formatSwitches(withUrl)).not.toContain(SWITCH_ENV.server)
  })
})

describe("the retired-switch registry (a removed mechanism's variable)", () => {
  const NAME = "OPENCODE_AUTO_REF_CHECK"

  test("the variable no longer parses: parseSwitches ignores it and the switch lines never list it", () => {
    const withRetired = parseSwitches({ [NAME]: "on" })
    expect(withRetired).toEqual(parseSwitches({}))
    expect(nonDefaultSwitches(withRetired)).toBeUndefined()
    expect(formatSwitches(withRetired)).toBe(formatSwitches(parseSwitches({})))
    expect(formatSwitches(withRetired)).not.toContain(NAME)
  })

  test("a set variable produces exactly one notice line; unset and empty stay silent", () => {
    expect(RETIRED_SWITCHES[NAME]).toBe("the reference check was removed")
    const note = `⚠ ${NAME} is retired (the reference check was removed); the variable is ignored`
    expect(retiredSwitchNotes({ [NAME]: "on" })).toEqual([note])
    // even a value the live grammar would have refused: the notice replaces the error
    expect(retiredSwitchNotes({ [NAME]: "1" })).toEqual([note])
    expect(retiredSwitchNotes({})).toEqual([])
    expect(retiredSwitchNotes({ [NAME]: "" })).toEqual([])
  })

  test("the charter verifier's switch is retired (plans/0283): the notice names the retirement, the variable never parses", () => {
    const name = "OPENCODE_AUTO_PLAN_VERIFY"
    const note = "the charter verifier was removed; the plan and append steps are deterministic"
    expect(RETIRED_SWITCHES[name]).toBe(note)
    expect(retiredSwitchNotes({ [name]: "on" })).toEqual([`⚠ ${name} is retired (${note}); the variable is ignored`])
    // The variable never parses and the switch lines never list it (the
    // registry's pass-through: a retired name is ignored, its notice the
    // startup line's).
    expect("planVerify" in parseSwitches({ [name]: "on" })).toBe(false)
    expect(nonDefaultSwitches(parseSwitches({ [name]: "on" }))).toBeUndefined()
  })

  test("the retired synthesis timeout is ignored in favor of executor leases", () => {
    const name = "OPENCODE_AUTO_SYNTHESIS_TIMEOUT"
    const env = { [name]: "soon" }
    expect(parseSwitches(env).synthesis).toBe(true)
    expect(nonDefaultSwitches(parseSwitches(env), env)).toBeUndefined()
    expect(retiredSwitchNotes(env)).toEqual([
      `⚠ ${name} is retired (synthesis runs through an executor lease; the push constructor timeout was removed); the variable is ignored`,
    ])
  })

  test("the remediation switch is retired with the blockage diagnosis (plans/0314): the variable never parses", () => {
    const name = "OPENCODE_AUTO_REMEDIATE"
    const note = "the blockage diagnosis was removed; no step reads the switch"
    expect(RETIRED_SWITCHES[name]).toBe(note)
    const withRetired = parseSwitches({ [name]: "off" })
    expect(withRetired).toEqual(parseSwitches({}))
    expect("remediate" in withRetired).toBe(false)
    expect(nonDefaultSwitches(withRetired)).toBeUndefined()
    expect(formatSwitches(withRetired)).not.toContain(name)
    expect(retiredSwitchNotes({ [name]: "off" })).toEqual([`⚠ ${name} is retired (${note}); the variable is ignored`])
    expect(retiredSwitchNotes({ [name]: "" })).toEqual([])
  })

  test("the park switch is retired with the push pipeline (plans/0315): the variable never parses", () => {
    const name = "OPENCODE_AUTO_PARK"
    const note = "the park's push session left with the push pipeline; the executor's park is the coordinator's own"
    expect(RETIRED_SWITCHES[name]).toBe(note)
    const withRetired = parseSwitches({ [name]: "off" })
    expect(withRetired).toEqual(parseSwitches({}))
    expect("park" in withRetired).toBe(false)
    expect(nonDefaultSwitches(withRetired)).toBeUndefined()
    expect(formatSwitches(withRetired)).not.toContain(name)
    expect(retiredSwitchNotes({ [name]: "off" })).toEqual([`⚠ ${name} is retired (${note}); the variable is ignored`])
    expect(retiredSwitchNotes({ [name]: "" })).toEqual([])
  })

  test("the step and wait-and-probe switches are retired with the push session layer (plans/0316): the variables never parse", () => {
    const entries: Record<string, string> = {
      OPENCODE_AUTO_STEP: "the step mode's driver was removed with the push session layer; no step reads the switch",
      OPENCODE_AUTO_RECOVERY_WAIT: "the wait-and-probe loop was removed with the push session layer; no step reads the switch",
    }
    for (const [name, note] of Object.entries(entries)) {
      expect(RETIRED_SWITCHES[name]).toBe(note)
      const withRetired = parseSwitches({ [name]: "on" })
      expect(withRetired).toEqual(parseSwitches({}))
      expect("step" in withRetired).toBe(false)
      expect("recoveryWait" in withRetired).toBe(false)
      expect(nonDefaultSwitches(withRetired)).toBeUndefined()
      expect(formatSwitches(withRetired)).toBe(formatSwitches(parseSwitches({})))
      expect(formatSwitches(withRetired)).not.toContain(name)
      expect(retiredSwitchNotes({ [name]: "on" })).toEqual([`⚠ ${name} is retired (${note}); the variable is ignored`])
      expect(retiredSwitchNotes({ [name]: "" })).toEqual([])
    }
  })

  test("the fine-decompose switch is retired with the push pipeline (plans/0315): the variable never parses", () => {
    const name = "OPENCODE_AUTO_DECOMPOSE_FINE"
    const note = "the decompose sessions left with the push pipeline; no session reads the switch"
    expect(RETIRED_SWITCHES[name]).toBe(note)
    const withRetired = parseSwitches({ [name]: "on" })
    expect(withRetired).toEqual(parseSwitches({}))
    expect("fine" in withRetired).toBe(false)
    expect(nonDefaultSwitches(withRetired)).toBeUndefined()
    expect(formatSwitches(withRetired)).not.toContain(name)
    expect(retiredSwitchNotes({ [name]: "on" })).toEqual([`⚠ ${name} is retired (${note}); the variable is ignored`])
    expect(retiredSwitchNotes({ [name]: "" })).toEqual([])
  })

  test("the switch-diet tranche-1 retirements: in-chain reuse and concurrent test handover", () => {
    const entries: Record<string, string> = {
      OPENCODE_AUTO_REUSE_SESSION: "in-chain session reuse was removed; every prompt opens a fresh session",
      OPENCODE_AUTO_HANDOVER_CONCURRENT: "concurrent test handover was removed; the tests run after the handover close-out",
    }
    for (const [name, reason] of Object.entries(entries)) {
      expect(RETIRED_SWITCHES[name]).toBe(reason)
      // The variable no longer parses and the switch lines never list it.
      const withRetired = parseSwitches({ [name]: "on" })
      expect(withRetired).toEqual(parseSwitches({}))
      expect(nonDefaultSwitches(withRetired)).toBeUndefined()
      expect(formatSwitches(withRetired)).toBe(formatSwitches(parseSwitches({})))
      expect(formatSwitches(withRetired)).not.toContain(name)
      // One notice per set variable, whatever the value; unset and empty stay silent.
      expect(retiredSwitchNotes({ [name]: "on" })).toEqual([`⚠ ${name} is retired (${reason}); the variable is ignored`])
      expect(retiredSwitchNotes({ [name]: "1" })).toEqual([`⚠ ${name} is retired (${reason}); the variable is ignored`])
      expect(retiredSwitchNotes({ [name]: "" })).toEqual([])
    }
  })

  test("the wording-knob retirement (ruling P-2 of plans/0070): the digest line-count switch is notice-only, the count fixed at 200", () => {
    const name = "OPENCODE_AUTO_TASK_CONTEXT"
    const reason = "the wording knob was removed; the suggested line count is fixed at 200"
    expect(RETIRED_SWITCHES[name]).toBe(reason)
    // The variable no longer parses (even a value the live grammar once
    // accepted) and the switch lines never list it.
    const withRetired = parseSwitches({ [name]: "large" })
    expect(withRetired).toEqual(parseSwitches({}))
    expect(nonDefaultSwitches(withRetired)).toBeUndefined()
    expect(formatSwitches(withRetired)).toBe(formatSwitches(parseSwitches({})))
    expect(formatSwitches(withRetired)).not.toContain(name)
    // One notice per set variable, whatever the value; unset and empty stay silent.
    expect(retiredSwitchNotes({ [name]: "large" })).toEqual([`⚠ ${name} is retired (${reason}); the variable is ignored`])
    expect(retiredSwitchNotes({ [name]: "1" })).toEqual([`⚠ ${name} is retired (${reason}); the variable is ignored`])
    expect(retiredSwitchNotes({})).toEqual([])
    expect(retiredSwitchNotes({ [name]: "" })).toEqual([])
  })

  test("the push session layer's twelve retirements (plans/0316/0317): the variables never parse, one notice each", () => {
    const entries: Record<string, string> = {
      OPENCODE_AUTO_FORK: "the fork pipeline left with the push session layer; no step reads the switch",
      OPENCODE_AUTO_FORK_BASE: "the fork pipeline left with the push session layer; no step reads the switch",
      OPENCODE_AUTO_STUCK: "the stuck-loop detector was removed with the push session layer; no step reads the switch",
      OPENCODE_AUTO_HIBERNATE: "the hibernate window was removed with the push session layer; no step reads the switch",
      OPENCODE_AUTO_MODEL: "model routing left with the push session layer; the registry loader is gone; no step reads the switch",
      OPENCODE_AUTO_MODELS: "the model-registry loader was removed; the operator layer has no reader",
      OPENCODE_AUTO_MODEL_FALLBACK: "quota failover left with the push session layer; no step reads the switch",
      OPENCODE_AUTO_MODEL_FAILBACK_SCOPE: "quota failback left with the push session layer; no step reads the switch",
      OPENCODE_AUTO_RETRY_WAITS: "the session retry ladder was removed with the push session layer; no step reads the switch",
      // The strict-resume gate's reader died with plans/0316 — this row
      // amends plans/0316 D5, which missed the already-readerless name.
      OPENCODE_AUTO_STRICT_RESUME: "the strict-resume gate's reader was removed with the push session layer; no step reads the switch",
      OPENCODE_AUTO_LANE_ISOLATION: "the lane scheduler was removed with the push session layer; no step reads the switch",
      OPENCODE_AUTO_DOC_LANES: "the doc-lane scheduler was removed with the push session layer; no step reads the switch",
    }
    for (const [name, note] of Object.entries(entries)) {
      expect(RETIRED_SWITCHES[name]).toBe(note)
      const withRetired = parseSwitches({ [name]: "on" })
      expect(withRetired).toEqual(parseSwitches({}))
      expect(nonDefaultSwitches(withRetired)).toBeUndefined()
      expect(formatSwitches(withRetired)).toBe(formatSwitches(parseSwitches({})))
      expect(formatSwitches(withRetired)).not.toContain(name)
      expect(retiredSwitchNotes({ [name]: "on" })).toEqual([`⚠ ${name} is retired (${note}); the variable is ignored`])
      expect(retiredSwitchNotes({ [name]: "" })).toEqual([])
    }
  })

  // plans/0328 (plans/0321 B2; plans/0041 D9's switch): the agent override
  // existed to override the config's `agent` key for a run, and its one
  // production reader was the status row that went with the key — a set
  // variable is noticed and ignored, the table's contract (its README row
  // moves with SWITCH_ENV by the shell's docs-truth census).
  test("the agent override switch is retired with the config's agent key (plans/0328): the variable never parses, one notice", () => {
    const name = "OPENCODE_AUTO_AGENT"
    const note =
      "the agent override was removed with the config's agent key; the tool starts no session under the executor protocol — no step reads the switch"
    expect(RETIRED_SWITCHES[name]).toBe(note)
    // even the values the live grammar once accepted, and the typo it refused
    for (const value of ["opencode", "claude", "codex"]) {
      const withRetired = parseSwitches({ [name]: value })
      expect(withRetired).toEqual(parseSwitches({}))
      expect("agent" in withRetired).toBe(false)
      expect(nonDefaultSwitches(withRetired)).toBeUndefined()
      expect(formatSwitches(withRetired)).toBe(formatSwitches(parseSwitches({})))
      expect(formatSwitches(withRetired)).not.toContain(name)
      expect(retiredSwitchNotes({ [name]: value })).toEqual([`⚠ ${name} is retired (${note}); the variable is ignored`])
    }
    expect(retiredSwitchNotes({ [name]: "" })).toEqual([])
    expect(Object.values(SWITCH_ENV)).not.toContain(name)
  })

  test("SWITCH_ENV lands at six keys: the five live parsed switches plus the non-parsed server registration", () => {
    expect(Object.values(SWITCH_ENV).sort() as string[]).toEqual(
      [
        "OPENCODE_AUTO_STEER",
        "OPENCODE_AUTO_ASK",
        "OPENCODE_AUTO_ANALYSIS",
        "OPENCODE_AUTO_SYNTHESIS",
        "OPENCODE_AUTO_REGRESSION",
        "OPENCODE_AUTO_SERVER",
      ].sort(),
    )
  })

  test("autoSwitches prints the notice at the parse, beside the switch lines", () => {
    // Force a re-parse (the memo is process state) and scrub the ambient
    // OPENCODE_AUTO_* layer so the ⚙ line cannot join the capture.
    const ambient = Object.entries(process.env).filter(([key]) => key.startsWith("OPENCODE_AUTO_"))
    for (const [key] of ambient) delete process.env[key]
    process.env[NAME] = "on"
    const lines: string[] = []
    const printed = spyOn(console, "log").mockImplementation((...args: unknown[]) => {
      lines.push(args.map((arg) => String(arg)).join(" "))
    })
    try {
      resetSwitches()
      autoSwitches()
    } finally {
      printed.mockRestore()
      delete process.env[NAME]
      resetSwitches()
      for (const [key, value] of ambient) if (value !== undefined) process.env[key] = value
    }
    expect(lines).toEqual([`⚠ ${NAME} is retired (the reference check was removed); the variable is ignored`])
  })
})

describe("autoSwitches (memoized once, consistent across the whole pipeline)", () => {
  test("repeated calls return the same object", () => {
    expect(autoSwitches()).toBe(autoSwitches())
  })

  test("resetSwitches re-parses the memoized switches", () => {
    const saved = process.env[SWITCH_ENV.ask]
    process.env[SWITCH_ENV.ask] = "on"
    try {
      resetSwitches()
      expect(autoSwitches().ask).toBe(true)
    } finally {
      if (saved === undefined) delete process.env[SWITCH_ENV.ask]
      else process.env[SWITCH_ENV.ask] = saved
      resetSwitches()
    }
    expect(autoSwitches().ask).toBe(false)
  })
})
