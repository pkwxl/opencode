// The pre-round project analysis document (plans/0084): the stub, the
// grammar checks and the roadmap's round lines, pure over text — the route
// behavior over fixtures lives in test/plan.test.ts's analysis describe.
import { describe, expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import {
  analysisProblems,
  analysisText,
  ANALYSIS_SECTIONS,
  askVsCharterBlock,
  askVsCharterNearMisses,
  ASK_VS_CHARTER_HEADING,
  renderAnalysisStub,
  releasedRoundBriefProposal,
  resolveRoundPhases,
  roundBriefNearMisses,
  roundBriefNearMissNote,
  roundBriefProposals,
} from "../src/analysis"
import { clarifiedMark, surveyForks } from "../src/phases"
import { parsePhaseTypeFile } from "../src/phases/custom"
import { BUILTIN_PHASE_TYPES } from "../src/phases/registry"
import { loadModes } from "../src/mode"
import { modeNote, modeNoteText, phasesDiverge, releasedRoadmapRound, roadmapPhases, roadmapRounds } from "../src/roadmap"

// The registered modes' names (plans/0329) — the yardstick the release judges a
// roadmap line's mode slot against, as the phase types judge its phases value; the
// built-ins alone in this pure suite, derived from the registry (never a second list).
const MODES = Object.keys(loadModes())

// A released, well-formed analysis: every section holds real content, one
// open-recorded fork (answered beside, per the release recipe), a brief
// proposal and a two-round roadmap.
const RELEASED = [
  "# Project analysis",
  "",
  "## Analysis",
  "",
  "A CLI tool of three modules; the retry ladder is the risk area.",
  "",
  "## Goals",
  "",
  "Ship the port with the protocol intact.",
  "",
  "Fork: database — sqlite (recommended: zero-ops) or postgres (recommended against: ops cost).",
  "Decision: sqlite, following the recommendation.",
  "",
  "## Project brief",
  "",
  "A faithful port of the core into the monorepo, tests included.",
  "",
  "## Roadmap",
  "",
  "- R-01 adm — port the core and its tests",
  "  Key work: retry ladder, protocol strings, the commit boundary.",
  "- R-02 mtv — acceptance pass and knowledge",
  "  Key work: the audit dimensions, the kb distillation.",
  "",
  "Clarified: yes",
  "",
].join("\n")

describe("the project analysis document (plans/0084)", () => {
  test("the stub carries every required section as comment-only hints", () => {
    const stub = renderAnalysisStub()
    for (const heading of ANALYSIS_SECTIONS) expect(stub).toContain(`\n${heading}\n`)
    // Comment-only sections hold no content: the stub is never releasable.
    expect(analysisProblems(stub, BUILTIN_PHASE_TYPES, MODES).length).toBe(ANALYSIS_SECTIONS.length + 1)
    // The hints teach the round line as machine grammar, and a hint line
    // itself never parses as a round (placeholders, not digits and ids).
    expect(stub).toContain("machine-parsed")
    expect(roadmapRounds(stub)).toEqual([])
  })

  test("a released document passes the grammar checks and parses into rounds", () => {
    expect(analysisProblems(RELEASED, BUILTIN_PHASE_TYPES, MODES)).toEqual([])
    expect(roadmapRounds(RELEASED)).toEqual([
      { round: 1, phases: "adm", goal: "port the core and its tests" },
      { round: 2, phases: "mtv", goal: "acceptance pass and knowledge" },
    ])
    expect(roadmapPhases(RELEASED, 1)).toBe("adm")
    expect(roadmapPhases(RELEASED, 2)).toBe("mtv")
    expect(roadmapPhases(RELEASED, 3)).toBeUndefined()
    // The release facts are the survey gate's own grammar (phases.ts).
    expect(surveyForks(RELEASED)).toBe(1)
    expect(clarifiedMark(RELEASED)).toBe(true)
  })

  test("the roadmap line grammar: the em dash and the ASCII -- both separate, prose is ignored", () => {
    const text = [
      "## Roadmap",
      "",
      "- R-01 adm — port the core",
      "- R-02 mt -- harden and test it",
      "- R-03 analysis, implement — spaced ids are the amend grammar and normalize",
      "The rounds above are the plan; this line is prose.",
      "",
    ].join("\n")
    expect(roadmapRounds(text)).toEqual([
      { round: 1, phases: "adm", goal: "port the core" },
      { round: 2, phases: "mt", goal: "harden and test it" },
      { round: 3, phases: "analysis,implement", goal: "spaced ids are the amend grammar and normalize" },
    ])
  })

  test("a decorated bullet reads like the format but never parses (the incident shape)", () => {
    // Bold markers or a parenthetical between the number and the dash look
    // right to a writer and still fail the machine parse — the shape the
    // guidance and the gate message both name so a session can fix by itself.
    const decorated = ["- **R-01 adm — port the retry ladder with tests**", "- **R-02 (import; gated) — hash utils**: adopt the closed crates."].join("\n")
    expect(roadmapRounds(decorated)).toEqual([])
    expect(roadmapPhases(decorated, 1)).toBeUndefined()
  })

  test("a CRLF roadmap parses and the release scan stays quiet — one grammar, one view (plans/0158 D1)", () => {
    // A Windows-line-ended document: splitting on \n leaves a \r at each
    // line's end that `.` never matches — the pre-0158 reader found no
    // rounds while the near-miss scan flagged every well-formed line. Both
    // readers now share the CRLF-normalized view: the rounds parse and the
    // release holds nothing.
    const crlf = RELEASED.replaceAll("\n", "\r\n")
    expect(roadmapRounds(crlf)).toEqual([
      { round: 1, phases: "adm", goal: "port the core and its tests" },
      { round: 2, phases: "mtv", goal: "acceptance pass and knowledge" },
    ])
    expect(analysisProblems(crlf, BUILTIN_PHASE_TYPES, MODES)).toEqual([])
    expect(clarifiedMark(crlf)).toBe(true)
  })

  test("the plans-no-round problem names the document's own non-parsing bullets (the incident)", () => {
    // In a real environment the tool's message is the only standard within
    // reach — it must diagnose the document's lines, not just state the rule.
    const decorated = RELEASED.replace("- R-01 adm — port the core and its tests", "- **R-01 adm — port the core and its tests**").replace(
      "- R-02 mtv — acceptance pass and knowledge",
      "- **R-02 mtv — acceptance pass and knowledge**",
    )
    const problems = analysisProblems(decorated, BUILTIN_PHASE_TYPES, MODES)
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain(
      "do not parse: - **R-01 adm — port the core and its tests**; - **R-02 mtv — acceptance pass and knowledge**",
    )
  })

  test("a round-like bullet that does not parse is named even when other rounds parse", () => {
    // A passing roadmap with a decorated leftover is silently lossy: the
    // bullet's round looks planned but carries no phases advice.
    const mixed = RELEASED.replace("- R-02 mtv — acceptance pass and knowledge", "- **R-02 mtv — acceptance pass and knowledge**")
    expect(analysisProblems(mixed, BUILTIN_PHASE_TYPES, MODES)).toEqual([
      "rounds that look planned but do not parse (each planned round is one line `- R-NN <phases> — <goal>`, or `- R-NN <phases> mode <name> — <goal>`, with a registered mode name; omit the slot to use the standing mode, and put nothing else between the round id and the dash; a non-parsing bullet's round gets no phases advice): - **R-02 mtv — acceptance pass and knowledge**",
    ])
  })

  test("a roadmap line with an invalid phases value is a named problem, and a roadmapless document says so", () => {
    const bad = RELEASED.replace("- R-02 mtv — acceptance pass and knowledge", "- R-02 tz — acceptance pass")
    expect(analysisProblems(bad, BUILTIN_PHASE_TYPES, MODES)).toEqual([
      'the roadmap line `R-02 tz` is not a phases value (a letter preset over admtvk, or a comma-separated type-id list; known types: analysis, design, implement, test, acceptance, knowledge)',
    ])
    // A comma-separated type-id list is legal roadmap grammar too.
    const listed = RELEASED.replace("- R-01 adm — port the core and its tests", "- R-01 analysis,implement — port the core and its tests")
    expect(analysisProblems(listed, BUILTIN_PHASE_TYPES, MODES)).toEqual([])
    expect(roadmapPhases(listed, 1)).toBe("analysis,implement")
    // No round line at all: the roadmap problem names the grammar, the
    // phases vocabulary (the second problem's known-types list reachable
    // only after a line parses — here it is up front), and both examples.
    const none = RELEASED.split("\n").filter((line) => !/^- R-0|Key work:/.test(line)).join("\n")
    expect(analysisProblems(none, BUILTIN_PHASE_TYPES, MODES)).toEqual([
      "`## Roadmap` plans no round: one line per planned round, `- R-NN <phases> — <goal>` — or `- R-NN <phases> mode <name> — <goal>`, with a registered mode name; omit the slot to use the standing mode — with nothing else between the round id and the dash (bold markers or a parenthetical there breaks the parse; a round's detail goes under the line as prose); <phases> is the round's phases value — a letter preset over admtvk containing m, or comma-separated type ids from the known types (analysis, design, implement, test, acceptance, knowledge), at least one of them implement — for example `- R-01 adm — port the retry ladder with tests` or `- R-01 analysis,implement — port the core and tests`",
    ])
  })

  test("a missing section is a named problem", () => {
    const missing = RELEASED.split("\n## Project brief\n\nA faithful port of the core into the monorepo, tests included.\n").join("\n")
    expect(analysisProblems(missing, BUILTIN_PHASE_TYPES, MODES)).toEqual([
      "docs/analysis.md is missing its `## Project brief` section",
    ])
  })

  test("analysisText: the released text as the survey's planning input; missing or comment-only stays undefined (plans/0085 A1)", async () => {
    const dir = mkdtempSync(join(tmpdir(), "analysis-text-"))
    try {
      // No file: nothing to inject.
      expect(await analysisText(dir)).toBeUndefined()
      // The untouched stub injects nothing (comment-only, the brief's rule).
      mkdirSync(join(dir, "docs"), { recursive: true })
      await Bun.write(join(dir, "docs/analysis.md"), renderAnalysisStub())
      expect(await analysisText(dir)).toBeUndefined()
      // A released analysis injects its text, comments stripped.
      await Bun.write(join(dir, "docs/analysis.md"), RELEASED + "\n<!-- a trailing note -->\n")
      const text = await analysisText(dir)
      expect(text).toContain("Ship the port with the protocol intact.")
      expect(text).toContain("- R-01 adm — port the core and its tests")
      expect(text).not.toContain("<!--")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("resolveRoundPhases: the released line wins, the fallback carries no roadmap, unreleased never rules, m mode never consults (plans/0101 D5)", async () => {
    const dir = mkdtempSync(join(tmpdir(), "analysis-resolve-"))
    try {
      mkdirSync(join(dir, "docs"), { recursive: true })
      // No document: config's value, no roadmap riding along.
      expect(await resolveRoundPhases(dir, 1, "am")).toEqual({ phases: "am" })
      // A filled but unreleased roadmap is not the person's decision yet.
      await Bun.write(join(dir, "docs/analysis.md"), RELEASED.replace("\nClarified: yes", ""))
      expect(await resolveRoundPhases(dir, 1, "am")).toEqual({ phases: "am" })
      expect(await releasedRoadmapRound(dir, 1)).toBeUndefined()
      // Released: the line for the round wins over the fallback, and rides
      // along for the sourced stop line; a round beyond the lines falls back.
      await Bun.write(join(dir, "docs/analysis.md"), RELEASED)
      expect(await resolveRoundPhases(dir, 1, "am")).toEqual({
        phases: "adm",
        roadmap: { round: 1, phases: "adm", goal: "port the core and its tests" },
      })
      expect(await resolveRoundPhases(dir, 3, "am")).toEqual({ phases: "am" })
      expect((await releasedRoadmapRound(dir, 2))?.phases).toBe("mtv")
      // m mode has no phased roadmap: whatever the document plans, the
      // fallback stands (the guard lives in the resolution itself).
      await Bun.write(join(dir, "docs/analysis.md"), RELEASED.replace("- R-01 adm —", "- R-01 amt —"))
      expect(await resolveRoundPhases(dir, 1, "m")).toEqual({ phases: "m" })
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe("the round-brief proposals (plans/0115)", () => {
  // Both proposals re-word their roadmap lines' goals (R-01 narrows the
  // line's "port the core and its tests", R-02 re-voices it), so each
  // carries its `#### Ask vs charter` block — the well-formed shape since
  // plans/0244 D6 (the divergence-keyed requirement's own tests below).
  const WITH_BRIEFS = [
    RELEASED.replace("\nClarified: yes", ""),
    "## Round briefs",
    "",
    "### R-01",
    "",
    "Port the retry ladder and the protocol strings with their tests.",
    "",
    "- Acceptance: the e2e suite passes on the ported core.",
    "",
    "#### Ask vs charter",
    "",
    "The line asks `port the core and its tests`; this round ports the retry ladder and the",
    "protocol strings only — the config port rides R-02's acceptance pass.",
    "",
    "### R-02",
    "",
    "The acceptance pass and the knowledge distillation.",
    "",
    "#### Ask vs charter",
    "",
    "The line's goal — acceptance pass and knowledge — drafted whole; the distillation names",
    "the knowledge work. No narrowing.",
    "",
  ].join("\n")

  test("the section is optional and its subsections parse with bodies to the next heading; comments strip", () => {
    // No section: the floor — nothing parsed, no problems from it.
    expect(roundBriefProposals(RELEASED).size).toBe(0)
    expect(roundBriefNearMisses(RELEASED)).toEqual([])
    expect(analysisProblems(RELEASED, BUILTIN_PHASE_TYPES, MODES)).toEqual([])
    // With it: each subsection's body runs to the next `###`/`##` heading.
    const briefs = roundBriefProposals(WITH_BRIEFS)
    expect(briefs.get(1)).toBe(
      "Port the retry ladder and the protocol strings with their tests.\n\n- Acceptance: the e2e suite passes on the ported core.\n\n" +
        "#### Ask vs charter\n\nThe line asks `port the core and its tests`; this round ports the retry ladder and the\nprotocol strings only — the config port rides R-02's acceptance pass.",
    )
    expect(briefs.get(2)).toBe(
      "The acceptance pass and the knowledge distillation.\n\n#### Ask vs charter\n\nThe line's goal — acceptance pass and knowledge — drafted whole; the distillation names\nthe knowledge work. No narrowing.",
    )
    // Unpadded ids parse, the roadmap's rule; a commented-out subsection is
    // not content.
    const unpadded = WITH_BRIEFS.replace("### R-02", "### R-2").replace("### R-01", "<!-- ### R-09 -->\n### R-1")
    const parsed = roundBriefProposals(unpadded)
    expect(parsed.get(1)).toContain("retry ladder")
    expect(parsed.get(2)).toContain("acceptance pass")
    expect(parsed.has(9)).toBe(false)
  })

  test("an empty subsection and a near-miss heading are named problems — only when the section is present", () => {
    const empty = WITH_BRIEFS.replace(
      "The acceptance pass and the knowledge distillation.\n\n#### Ask vs charter\n\nThe line's goal — acceptance pass and knowledge — drafted whole; the distillation names\nthe knowledge work. No narrowing.\n",
      "",
    )
    expect(analysisProblems(empty, BUILTIN_PHASE_TYPES, MODES)).toEqual([
      "round-brief proposals that hold no content: `### R-02` — fill each with that round's brief (goal, acceptance and release criteria) or remove it; an empty proposal installs nothing",
    ])
    // Near-misses: a level-4 heading or a suffix on the line reads as drafted
    // and never matches its round.
    const near = WITH_BRIEFS.replace("### R-02", "#### R-02").replace("### R-01", "### R-01 — the port round")
    expect(roundBriefNearMisses(near)).toEqual(["### R-01 — the port round", "#### R-02"])
    const problems = analysisProblems(near, BUILTIN_PHASE_TYPES, MODES)
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain("round-brief proposal headings that do not parse")
    expect(problems[0]).toContain("`### R-01 — the port round`; `#### R-02`")
    // The stub's hint section is comments only: no subsections, no problems.
    expect(roundBriefProposals(renderAnalysisStub()).size).toBe(0)
    expect(analysisProblems(renderAnalysisStub(), BUILTIN_PHASE_TYPES, MODES).some((problem) => problem.includes("round-brief"))).toBe(false)
  })

  test("the stub teaches the channel; a well-formed section passes the grammar checks", () => {
    const stub = renderAnalysisStub()
    expect(stub).toContain("## Round briefs")
    expect(stub).toContain("installs the round's proposal verbatim when the round opens")
    expect(analysisProblems(WITH_BRIEFS.replace("\nClarified: yes", "") + "\nClarified: yes\n", BUILTIN_PHASE_TYPES, MODES)).toEqual([])
  })

  test("releasedRoundBriefProposal: released only, empty never installs, the floor is undefined", async () => {
    const dir = mkdtempSync(join(tmpdir(), "analysis-briefs-"))
    try {
      mkdirSync(join(dir, "docs"), { recursive: true })
      // No document, or unreleased: never the person's decision yet.
      expect(await releasedRoundBriefProposal(dir, 1)).toBeUndefined()
      await Bun.write(join(dir, "docs/analysis.md"), WITH_BRIEFS)
      expect(await releasedRoundBriefProposal(dir, 1)).toBeUndefined()
      // Released: the round's proposal body; an empty subsection and a
      // round without one stay undefined.
      await Bun.write(join(dir, "docs/analysis.md"), WITH_BRIEFS + "\nClarified: yes\n")
      expect(await releasedRoundBriefProposal(dir, 1)).toContain("retry ladder")
      expect(await releasedRoundBriefProposal(dir, 2)).toContain("acceptance pass")
      expect(await releasedRoundBriefProposal(dir, 3)).toBeUndefined()
      const empty =
        WITH_BRIEFS.replace(
          "The acceptance pass and the knowledge distillation.\n\n#### Ask vs charter\n\nThe line's goal — acceptance pass and knowledge — drafted whole; the distillation names\nthe knowledge work. No narrowing.\n",
          "",
        ) + "\nClarified: yes\n"
      await Bun.write(join(dir, "docs/analysis.md"), empty)
      expect(await releasedRoundBriefProposal(dir, 2)).toBeUndefined()
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // Plans/0158 D3: the living-governance shape — a valid subsection released
  // long ago, a near-miss heading drafted into the released document later.
  // The release-time near-miss scan never re-runs, so the extractor alone
  // holds the line: the near-miss heading terminates the subsection it
  // follows, its body never riding verbatim into that round's installed
  // brief.
  test("a near-miss heading after a released subsection terminates it — its body never rides into the earlier round's brief (plans/0158 D3)", async () => {
    const doc = `${WITH_BRIEFS}#### R-03 notes\n\nDrafted later; reads as a brief for R-03.\n`
    const briefs = roundBriefProposals(doc)
    expect(briefs.get(2)).toBe(
      "The acceptance pass and the knowledge distillation.\n\n#### Ask vs charter\n\nThe line's goal — acceptance pass and knowledge — drafted whole; the distillation names\nthe knowledge work. No narrowing.",
    )
    expect(briefs.has(3)).toBe(false)
    expect(roundBriefNearMisses(doc)).toEqual(["#### R-03 notes"])
    // The release-time scan still names it where it runs (the project start).
    expect(analysisProblems(doc, BUILTIN_PHASE_TYPES, MODES).some((problem) => problem.includes("#### R-03 notes"))).toBe(true)
    // The install path composes: released, R-02's proposal carries no trace
    // of the near-miss body, R-03 installs nothing.
    const dir = mkdtempSync(join(tmpdir(), "analysis-nearmiss-"))
    try {
      mkdirSync(join(dir, "docs"), { recursive: true })
      await Bun.write(join(dir, "docs/analysis.md"), `${doc}\nClarified: yes\n`)
      const r02 = await releasedRoundBriefProposal(dir, 2)
      expect(r02).toContain("acceptance pass")
      expect(r02).not.toContain("Drafted later")
      expect(await releasedRoundBriefProposal(dir, 3)).toBeUndefined()
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("roundBriefNearMissNote names a released near-miss heading at the round it would have opened (plans/0158 D3)", async () => {
    const dir = mkdtempSync(join(tmpdir(), "analysis-note-"))
    try {
      mkdirSync(join(dir, "docs"), { recursive: true })
      const doc = `${WITH_BRIEFS}#### R-03 notes\n\nDrafted later.\n`
      // Unreleased: never the person's decision yet, no note.
      await Bun.write(join(dir, "docs/analysis.md"), doc)
      expect(await roundBriefNearMissNote(dir, 3)).toBeUndefined()
      await Bun.write(join(dir, "docs/analysis.md"), `${doc}\nClarified: yes\n`)
      const note = await roundBriefNearMissNote(dir, 3)
      expect(note).toContain("#### R-03 notes")
      expect(note).toContain("R-03")
      expect(note).toContain("`### R-NN`")
      // A round the near-miss headings do not name stays quiet (their own
      // opens would name them), and no document at all is the floor.
      expect(await roundBriefNearMissNote(dir, 1)).toBeUndefined()
      rmSync(join(dir, "docs/analysis.md"))
      expect(await roundBriefNearMissNote(dir, 3)).toBeUndefined()
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // Plans/0209 D1 (0165-016): the proposal structured like the round.md it
  // becomes — the stub's own hint invites `####` sections, and round.md's own
  // stub is three `##` sections. The terminator is the round-shaped head
  // alone; every other sub-heading is body.
  test("sub-headings inside a proposal are its body — the sectioned proposal parses whole (plans/0209 D1)", async () => {
    const sectioned = [
      WITH_BRIEFS.replace(
        "Port the retry ladder and the protocol strings with their tests.\n\n- Acceptance: the e2e suite passes on the ported core.",
        ["#### Goal", "", "Port the retry ladder and the protocol strings with their tests.", "", "#### Acceptance criteria", "", "- the e2e suite passes on the ported core", "- the protocol strings byte-checked", "", "#### Release criteria", "", "No process reference in the deliverable."].join("\n"),
      ),
    ].join("\n")
    const briefs = roundBriefProposals(sectioned)
    expect(briefs.get(1)).toContain("#### Goal")
    expect(briefs.get(1)).toContain("#### Release criteria")
    expect(briefs.get(1)).toContain("byte-checked")
    expect(briefs.get(1)).toContain("No process reference in the deliverable.")
    expect(briefs.get(2)).toBe(
      "The acceptance pass and the knowledge distillation.\n\n#### Ask vs charter\n\nThe line's goal — acceptance pass and knowledge — drafted whole; the distillation names\nthe knowledge work. No narrowing.",
    )
    // The grammar checks pass: no false "holds no content" for a proposal
    // opening with a sub-heading, no near-miss named, nothing stranded.
    expect(roundBriefNearMisses(sectioned)).toEqual([])
    expect(analysisProblems(sectioned, BUILTIN_PHASE_TYPES, MODES)).toEqual([])
    // The install path composes: the released sectioned proposal carries
    // its sections verbatim.
    const dir = mkdtempSync(join(tmpdir(), "analysis-sectioned-"))
    try {
      mkdirSync(join(dir, "docs"), { recursive: true })
      await Bun.write(join(dir, "docs/analysis.md"), `${sectioned}\nClarified: yes\n`)
      const proposal = await releasedRoundBriefProposal(dir, 1)
      expect(proposal).toContain("#### Acceptance criteria")
      expect(proposal).toContain("#### Release criteria")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("a `##` heading ends the section — exact heads after it are stranded, a named problem and the round's open note (plans/0209 D1)", async () => {
    const stranded = [
      RELEASED.replace("\nClarified: yes", ""),
      "## Round briefs",
      "",
      "### R-01",
      "",
      "Port the core and its tests.",
      "",
      "## Notes",
      "",
      "Drafting notes live here.",
      "",
      "### R-02",
      "",
      "The acceptance pass.",
      "",
    ].join("\n")
    // R-01 keeps its body to the `##` heading; R-02 never parses. R-01
    // drafts its line's goal verbatim (the D6 floor — no block required),
    // so the stranded head stays this fixture's one problem.
    const briefs = roundBriefProposals(stranded)
    expect(briefs.get(1)).toBe("Port the core and its tests.")
    expect(briefs.has(2)).toBe(false)
    // The release scan names the stranded heads (capped naming, the family
    // convention), teaching the move.
    const problems = analysisProblems(stranded, BUILTIN_PHASE_TYPES, MODES)
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain("round-brief proposals after the section's end: `### R-02`")
    expect(problems[0]).toContain("a `##` heading ends `## Round briefs`")
    // No section or nothing after its end: the floor.
    expect(roundBriefProposals(RELEASED).size).toBe(0)
    const noneAfter = WITH_BRIEFS
    expect(analysisProblems(noneAfter, BUILTIN_PHASE_TYPES, MODES)).toEqual([])
    // The round's open: the note's second arm names the stranded head of the
    // round being opened (released document, living governance); rounds the
    // stranded heads do not name stay quiet.
    const dir = mkdtempSync(join(tmpdir(), "analysis-stranded-"))
    try {
      mkdirSync(join(dir, "docs"), { recursive: true })
      await Bun.write(join(dir, "docs/analysis.md"), stranded)
      expect(await roundBriefNearMissNote(dir, 2)).toBeUndefined()
      await Bun.write(join(dir, "docs/analysis.md"), `${stranded}\nClarified: yes\n`)
      const note = await roundBriefNearMissNote(dir, 2)
      expect(note).toContain("round-brief proposal(s) after the section's end")
      expect(note).toContain("`### R-02`")
      expect(note).toContain("move each above the heading that ends the section")
      // The near-miss arm and the stranded arm compose when both name the
      // round (the near-miss inside the section, the stranded head after its
      // end); the near-miss sentence keeps its own bytes.
      const both = stranded.replace("## Notes", "#### R-02 x\n\nAlso drafted.\n\n## Notes")
      await Bun.write(join(dir, "docs/analysis.md"), `${both}\nClarified: yes\n`)
      const composed = await roundBriefNearMissNote(dir, 2)
      expect(composed).toContain("round-brief heading(s) that do not parse — `#### R-02 x`")
      expect(composed).toContain("round-brief proposal(s) after the section's end — `### R-02`")
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("the stub teaches the heading levels (plans/0209 D1)", () => {
    const stub = renderAnalysisStub()
    expect(stub).toContain("Sub-headings inside a proposal (`#### Acceptance criteria`) are its body")
    // The hint wraps at the comment width — assert each side of the wrap.
    expect(stub).toContain("a `##` -->\n<!-- heading ends this section, so keep every proposal above any later `##` heading")
    // The comment-only stub still parses to nothing.
    expect(roundBriefProposals(stub).size).toBe(0)
  })
})

describe("the ask-vs-charter reconciliation (plans/0244 D6)", () => {
  // Finding 5's shape: the person's ask (the released roadmap line's goal)
  // re-framed at drafting. The channel mechanically holds both texts, so
  // the requirement keys on their divergence — the driver never judges
  // narrowing (P7), it demands the block that lets the person judge (P2).
  const DIVERGENT = [
    RELEASED.replace("\nClarified: yes", ""),
    "## Round briefs",
    "",
    "### R-01",
    "",
    "Classify the five; code defects route to a successor round.",
    "",
  ].join("\n")

  test("a divergent proposal without the block is a named problem; with the block the grammar passes", () => {
    const problems = analysisProblems(DIVERGENT, BUILTIN_PHASE_TYPES, MODES)
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain("round-brief proposals that re-frame their roadmap line's goal with no `#### Ask vs charter` block: `### R-01`")
    expect(problems[0]).toContain("what this round will not do that the goal implied, and where that work goes instead")
    expect(problems[0]).toContain("state it even when the charter drafts the ask whole")
    // The block present with content: the grammar passes — whether it
    // reconciles honestly is the person's read at the release (P7).
    const withBlock = DIVERGENT.replace(
      "Classify the five; code defects route to a successor round.",
      "Classify the five; code defects route to a successor round.\n\n#### Ask vs charter\n\nThe line asks `port the core and its tests`; this charter classifies instead — the port lands in the successor round it names.",
    )
    expect(analysisProblems(withBlock, BUILTIN_PHASE_TYPES, MODES)).toEqual([])
    // The block rides the proposal verbatim (it installs with the body).
    expect(askVsCharterBlock(roundBriefProposals(withBlock).get(1)!)).toBe(
      "The line asks `port the core and its tests`; this charter classifies instead — the port lands in the successor round it names.",
    )
  })

  test("the floor: a proposal drafting its line's goal verbatim — casing aside — needs no block; a round no line covers carries no mechanical ask", () => {
    // Verbatim up to sentence casing: the ask is drafted whole, absence
    // legal, the document reads exactly as before D6 (P10).
    const verbatim = DIVERGENT.replace(
      "Classify the five; code defects route to a successor round.",
      "Port the core and its tests, with the retry ladder intact.",
    )
    expect(analysisProblems(verbatim, BUILTIN_PHASE_TYPES, MODES)).toEqual([])
    expect(askVsCharterBlock(roundBriefProposals(verbatim).get(1)!)).toBeUndefined()
    // R-03 has no roadmap line: no mechanical ask in the channel, the block
    // stays optional.
    const uncovered = DIVERGENT.replace("### R-01", "### R-03")
    expect(analysisProblems(uncovered, BUILTIN_PHASE_TYPES, MODES)).toEqual([])
    // No section at all: nothing of D6 fires (the channel's own floor).
    expect(askVsCharterNearMisses(RELEASED)).toEqual([])
  })

  test("the block's grammar: extraction round-trip to the next heading, an empty block a named problem, the near-miss family named", () => {
    // Extraction: the content under the exact heading, ended by the next
    // heading of any level.
    const body = ["Open.", "", "#### Ask vs charter", "", "The difference, named.", "", "#### Release criteria", "", "No process reference."].join("\n")
    expect(askVsCharterBlock(body)).toBe("The difference, named.")
    expect(askVsCharterBlock("No block here.")).toBeUndefined()
    // An empty block: present, contentless — its own named problem (a block
    // that reads as reconciliation says nothing).
    const emptyBlock = DIVERGENT.replace(
      "Classify the five; code defects route to a successor round.",
      "Classify the five; code defects route to a successor round.\n\n#### Ask vs charter",
    )
    expect(askVsCharterBlock(roundBriefProposals(emptyBlock).get(1)!)).toBe("")
    // One problem, the empty-block arm: its remedy (fill it with the ask
    // restated and the difference named) covers the divergence too — the
    // block stands, it says nothing.
    const problems = analysisProblems(emptyBlock, BUILTIN_PHASE_TYPES, MODES)
    expect(problems).toHaveLength(1)
    expect(problems[0]).toContain("round-brief proposals whose `#### Ask vs charter` block holds no content: `### R-01`")
    // Near-misses: same words, not the frozen spelling — named always (they
    // ride verbatim into an installed brief while never parsing as the
    // block), and under divergence the missing arm fires beside them.
    const near = DIVERGENT.replace(
      "Classify the five; code defects route to a successor round.",
      "Classify the five; code defects route to a successor round.\n\n#### Ask vs. charter\n\nThe difference, named.",
    )
    expect(askVsCharterNearMisses(near)).toEqual(["#### Ask vs. charter"])
    const nearProblems = analysisProblems(near, BUILTIN_PHASE_TYPES, MODES)
    expect(nearProblems).toHaveLength(2)
    expect(nearProblems.some((problem) => problem.includes("ask-vs-charter block headings that do not parse (the block is one heading `#### Ask vs charter` — exactly, like its `#### Acceptance criteria` siblings): `#### Ask vs. charter`"))).toBe(true)
    expect(nearProblems.some((problem) => problem.includes("with no `#### Ask vs charter` block: `### R-01`"))).toBe(true)
    // The level family too: an `### ask vs charter` is body, never the block.
    const leveled = near.replace("#### Ask vs. charter", "### ask vs charter")
    expect(askVsCharterNearMisses(leveled)).toEqual(["### ask vs charter"])
  })

  test("the stub teaches the block", () => {
    const stub = renderAnalysisStub()
    expect(stub).toContain("`#### Ask vs charter` block: the line's goal (the ask) restated beside the drafted")
    expect(stub).toContain("a proposal drafting the goal verbatim needs none")
  })
})

describe("the open-round kind in roadmap lines (plans/0243 B)", () => {
  test("`open` alone in the phases slot is the kind: it establishes implement, never a phase-type id", async () => {
    const text = RELEASED.replace("- R-02 mtv — acceptance pass and knowledge", "- R-02 open — absorb fixes and small features")
    expect(analysisProblems(text, BUILTIN_PHASE_TYPES, MODES)).toEqual([])
    expect(roadmapRounds(text)).toEqual([
      { round: 1, phases: "adm", goal: "port the core and its tests" },
      { round: 2, phases: "implement", goal: "absorb fixes and small features", kind: "open" },
    ])
    // The released reader carries the kind; the resolution threads it.
    expect(roadmapPhases(text, 2)).toBe("implement")
    const dir = mkdtempSync(join(tmpdir(), "auto-open-"))
    try {
      mkdirSync(join(dir, "docs"), { recursive: true })
      writeFileSync(join(dir, "docs/analysis.md"), text)
      expect(await resolveRoundPhases(dir, 2, "adm")).toEqual({
        phases: "implement",
        roadmap: { round: 2, phases: "implement", goal: "absorb fixes and small features", kind: "open" },
        kind: "open",
      })
      // An open line never reads as a phases divergence against config (the
      // kind's "implement" holds by definition, not by comparison).
      expect(await phasesDiverge(dir, "adm", { round: 2, phases: "implement", goal: "", kind: "open" })).toBe(false)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("`open` beside other tokens is the named reserved-word problem, one legal spelling", () => {
    for (const line of ["- R-02 open implement — fixes", "- R-02 implement,open — fixes", "- R-02 analysis, open — fixes"]) {
      const text = RELEASED.replace("- R-02 mtv — acceptance pass and knowledge", line)
      const problems = analysisProblems(text, BUILTIN_PHASE_TYPES, MODES)
      expect(problems.some((problem) => problem.includes("uses `open` beside other phases tokens — `open` is a round kind, not a phase type"))).toBe(true)
    }
  })
})

// The mode slot in roadmap lines (plans/0329, plans/0321 Stage A1): a round's
// mode is declared on its own line — `- R-NN <phases> mode <name> — <goal>` —
// judged at the release against the registered modes and read by the
// recorded-state notes. One legal spelling; every other shape is either a
// line that does not parse or a phases value that does not resolve, both
// named, neither silently a mode-less line.
describe("the mode slot in roadmap lines (plans/0329)", () => {
  const R02 = "- R-02 mtv — acceptance pass and knowledge"
  const withLine = (line: string) => RELEASED.replace(R02, line)
  // A project phase type, as loadPhaseTypes reads it from a file.
  const type = (name: string) => parsePhaseTypeFile(name, `# ${name}\n\n## plan duties\n\nx\n`)
  const PHASES_PROBLEM =
    "is not a phases value (a letter preset over admtvk, or a comma-separated type-id list; known types: analysis, design, implement, test, acceptance, knowledge)"

  test("the slot is the keyword and a name after the phases value; a mode-less line parses exactly as before", () => {
    const before = roadmapRounds(RELEASED)
    for (const entry of before) expect("mode" in entry).toBe(false)
    expect(before).toEqual([
      { round: 1, phases: "adm", goal: "port the core and its tests" },
      { round: 2, phases: "mtv", goal: "acceptance pass and knowledge" },
    ])
    expect(roadmapRounds("- R-05 open mode fix — land the retry fix")).toEqual([
      { round: 5, phases: "implement", goal: "land the retry fix", kind: "open", mode: "fix" },
    ])
    // The ASCII separator and a hyphenated name (a registered mode's own
    // spelling) are the slot too.
    expect(roadmapRounds("- R-01 adm mode clean-room -- port the core")).toEqual([{ round: 1, phases: "adm", goal: "port the core", mode: "clean-room" }])
    // The phases reader is untouched by the slot.
    expect(roadmapPhases("- R-05 open mode fix — land the retry fix", 5)).toBe("implement")
  })

  test("a type id carrying the letters is a type id — at the release too, with the types registered; and a goal may say mode", () => {
    const text = [
      "- R-01 read-mode — a type id carrying the letters",
      "- R-02 adm,mode — a last type id named mode",
      "- R-03 adm, mode — the same, spaced",
      "- R-04 adm,mode mode fix — that type, then the slot",
      "- R-05 adm — port the mode parser",
      "- R-06 adm — mode fix is the goal",
    ].join("\n")
    const rounds = roadmapRounds(text)
    expect(rounds).toEqual([
      { round: 1, phases: "read-mode", goal: "a type id carrying the letters" },
      { round: 2, phases: "adm,mode", goal: "a last type id named mode" },
      { round: 3, phases: "adm,mode", goal: "the same, spaced" },
      { round: 4, phases: "adm,mode", goal: "that type, then the slot", mode: "fix" },
      { round: 5, phases: "adm", goal: "port the mode parser" },
      { round: 6, phases: "adm", goal: "mode fix is the goal" },
    ])
    for (const at of [0, 1, 2, 4, 5]) expect("mode" in rounds[at]!).toBe(false)
    // The release over lines with the types registered: every mode-less line
    // is legal and names nothing. The keyword arm reads a whole token of the
    // slot and only a value that does not resolve — never the tail of a
    // hyphenated id, which the audit found refused as "carries `mode`"
    // (`read-mode,implement`, `mode-switch`, a spaced `deploy-mode`).
    const types = [...BUILTIN_PHASE_TYPES, type("read-mode"), type("mode"), type("mode-switch"), type("deploy-mode")]
    for (const line of [
      "- R-02 read-mode,implement — port the core",
      "- R-02 analysis,mode-switch,implement — port the core",
      "- R-02 mode-switch,implement — the word first in a hyphenated id",
      "- R-02 implement, deploy-mode — spaced",
      "- R-02 analysis,implement,mode — a last type id named mode",
      "- R-02 analysis, implement, mode — the same, spaced",
    ]) {
      expect(analysisProblems(withLine(line), types, MODES), line).toEqual([])
    }
    // A mode line under those types passes the same way.
    expect(analysisProblems(withLine("- R-02 read-mode,implement mode fix — port the core"), types, MODES)).toEqual([])
  })

  test("one legal spelling: anything else is no slot — a line that does not parse, or a phases value that does not resolve", () => {
    // Outside the phases slot's charset: the whole line does not parse.
    const unparsed = [
      "- R-05 open mode:fix — x",
      "- R-05 open mode: fix — x",
      "- R-05 open Mode:fix — x",
      "- R-05 open Mode fix — x",
      "- R-05 open mode Fix — x",
      "- R-05 open mode=fix — x",
      // The slot's separators are the ASCII space alone, as the phases
      // charset's whitespace is: a tab or a non-ASCII space leaves the line
      // unparsed here and on a binary from before the slot alike — no second
      // spelling for a newer binary alone.
      "- R-05 open\tmode fix — x",
      "- R-05 open mode\tfix — x",
      "- R-05 open\u00a0mode fix — x",
      "- R-05 open mode\u2003fix — x",
    ]
    for (const line of unparsed) expect(roadmapRounds(line), line).toEqual([])
    // Inside it but not the slot: the phases group takes the words, and the
    // value cannot resolve — an old binary reads exactly this and refuses.
    expect(roadmapRounds("- R-05 open mode — x")).toEqual([{ round: 5, phases: "openmode", goal: "x" }])
    expect(roadmapRounds("- R-01 adm mode 5x — x")).toEqual([{ round: 1, phases: "admmode5x", goal: "x" }])
    expect(roadmapRounds("- R-01 adm mode -fix — x")).toEqual([{ round: 1, phases: "admmode-fix", goal: "x" }])
    expect(roadmapRounds("- R-01 adm (mode fix) — x")).toEqual([{ round: 1, phases: "adm(modefix)", goal: "x" }])
    // A doubled slot: the last one is the slot and the rest cannot resolve.
    expect(roadmapRounds("- R-01 adm mode fix mode debug — x")).toEqual([{ round: 1, phases: "admmodefix", goal: "x", mode: "debug" }])
    // A name the registry will refuse still parses as a slot, so the release
    // quotes what the person wrote.
    expect(roadmapRounds("- R-01 adm mode fix) — x")).toEqual([{ round: 1, phases: "adm", goal: "x", mode: "fix)" }])
  })

  test("the release judges the slot against the registered modes — an unregistered mode is a named problem, the project's own modes included", () => {
    expect(analysisProblems(withLine("- R-02 open mode fix — absorb fixes"), BUILTIN_PHASE_TYPES, MODES)).toEqual([])
    const unknown = withLine("- R-02 open mode fixx — absorb fixes")
    expect(analysisProblems(unknown, BUILTIN_PHASE_TYPES, MODES)).toEqual([
      'the roadmap line for R-02 names mode "fixx", which is not a registered mode (known modes: migrate, debug, fix, fork, pr); put a registered name after `mode` or omit the slot to use the standing mode',
    ])
    // The same line passes where the project registers that mode: the
    // yardstick is the caller's registry, never a built-in-only default.
    expect(analysisProblems(unknown, BUILTIN_PHASE_TYPES, [...MODES, "fixx"])).toEqual([])
    // A stray character in the name is quoted as written.
    expect(analysisProblems(withLine("- R-02 open mode fix) — absorb fixes"), BUILTIN_PHASE_TYPES, MODES)).toEqual([
      'the roadmap line for R-02 names mode "fix)", which is not a registered mode (known modes: migrate, debug, fix, fork, pr); put a registered name after `mode` or omit the slot to use the standing mode',
    ])
  })

  test("the bare keyword is named as written — never the phases value the capture glued and the person did not write", () => {
    const teaching =
      "carries `mode` but no mode slot parses — the slot is the keyword and a registered mode's name, separated by spaces, after the phases value: `- R-NN <phases> mode <name> — <goal>`; omit the slot to use the standing mode"
    for (const line of [
      "- R-02 open mode — fixes",
      "- R-02 adm mode — fixes",
      "- R-02 adm mode 5x — fixes",
      "- R-02 adm mode -fix — fixes",
      "- R-02 adm (mode fix) — fixes",
    ]) {
      expect(analysisProblems(withLine(line), BUILTIN_PHASE_TYPES, MODES).some((problem) => problem === `the roadmap line \`${line}\` ${teaching}`), line).toBe(true)
    }
    // A `mode` that is a comma-delimited id of the list is a type reference,
    // not the keyword: the phases arm owns the line and says so alone.
    expect(analysisProblems(withLine("- R-02 adm,mode — fixes"), BUILTIN_PHASE_TYPES, MODES)).toEqual([`the roadmap line \`R-02 adm,mode\` ${PHASES_PROBLEM}`])
    // And so does a hyphenated id carrying the letters, the type unregistered.
    expect(analysisProblems(withLine("- R-02 read-mode,implement — fixes"), BUILTIN_PHASE_TYPES, MODES)).toEqual([`the roadmap line \`R-02 read-mode,implement\` ${PHASES_PROBLEM}`])
  })

  test("a spelling outside the charset does not parse: the release names the line and teaches the slot's spelling", () => {
    for (const line of ["- R-02 open mode:fix — fixes", "- R-02 open Mode:fix — fixes", "- R-02 open mode Fix — fixes"]) {
      expect(analysisProblems(withLine(line), BUILTIN_PHASE_TYPES, MODES), line).toEqual([
        `rounds that look planned but do not parse (each planned round is one line \`- R-NN <phases> — <goal>\`, or \`- R-NN <phases> mode <name> — <goal>\`, with a registered mode name; omit the slot to use the standing mode, and put nothing else between the round id and the dash; a non-parsing bullet's round gets no phases advice): ${line}`,
      ])
    }
  })

  test("the open-kind problem and the stub teach the slot where they spell the grammar — a declaration, never a promise of a render", () => {
    const beside = withLine("- R-02 open implement — fixes")
    expect(
      analysisProblems(beside, BUILTIN_PHASE_TYPES, MODES).some((problem) =>
        problem.includes(
          "the open round's line is `- R-NN open — <goal>` alone in its phases slot (no phases list; the kind establishes its single implement phase itself — a mode may still follow, `- R-NN open mode <name> — <goal>`)",
        ),
      ),
    ).toBe(true)
    const stub = renderAnalysisStub()
    expect(stub).toContain("`- R-NN <phases> mode <name> — <goal>` naming the")
    expect(stub).toContain("optionally with `mode <name>`")
    expect(stub).toContain("A line without a mode uses the standing mode")
    expect(stub).toContain("driver records the declared mode in the round's phases.md")
    expect(stub.slice(stub.indexOf("## Round briefs"))).toContain("set the next round's mode on its Roadmap line")
    // Still comment-only: the stub is never releasable.
    expect(analysisProblems(stub, BUILTIN_PHASE_TYPES, MODES).length).toBe(ANALYSIS_SECTIONS.length + 1)
  })

  test("the line's mode rides the line the resolution carries — no second member, and m mode never consults the roadmap", async () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-mode-"))
    try {
      mkdirSync(join(dir, "docs"), { recursive: true })
      writeFileSync(join(dir, "docs/analysis.md"), RELEASED.replace("- R-02 mtv —", "- R-02 open mode fix —"))
      const resolved = await resolveRoundPhases(dir, 2, "adm")
      expect(resolved.roadmap?.mode).toBe("fix")
      expect("mode" in resolved).toBe(false)
      expect(await resolveRoundPhases(dir, 1, "am")).toEqual({ phases: "adm", roadmap: { round: 1, phases: "adm", goal: "port the core and its tests" } })
      expect(await resolveRoundPhases(dir, 2, "m")).toEqual({ phases: "m" })
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  // The mode note's facts (plans/0329's note, re-keyed on the round's record
  // by plans/0321 A2): three compared — the standing mode, the round's index
  // record, the covering line's declaration — and silence where they are one.
  test("modeNote: no record — the line naming another mode than the standing one is the recorded state, established or not; agreement, a mode-less line, an uncovered round and an unreleased roadmap name nothing", async () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-mode-note-"))
    const analysis = (line: string, released = true) => ["# Project analysis", "", line, "", ...(released ? ["Clarified: yes"] : []), ""].join("\n")
    const line = (round: number, phases: string, goal: string, mode?: string) => ({ round, phases, goal, ...(mode !== undefined ? { mode } : {}) })
    try {
      mkdirSync(join(dir, "docs"), { recursive: true })
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-01 mt mode fix — port the core"))
      // Not established yet: the establishment is still to read the line.
      expect(await modeNote(dir, "migrate", 1, undefined)).toEqual({ kind: "unrecorded", line: line(1, "mt", "port the core", "fix"), established: false, loadable: true })
      // Established without a record: the line is read at the establishment alone.
      expect(await modeNote(dir, "migrate", 1, {})).toEqual({ kind: "unrecorded", line: line(1, "mt", "port the core", "fix"), established: true, loadable: true })
      // Agreement is the designed state (0136 D3, for the mode).
      expect(await modeNote(dir, "fix", 1, undefined)).toBeUndefined()
      expect(await modeNote(dir, "fix", 1, {})).toBeUndefined()
      // A mode-less line is the floor: the standing mode.
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-01 mt — port the core"))
      expect(await modeNote(dir, "migrate", 1, undefined)).toBeUndefined()
      // An uncovered round and an unreleased roadmap never rule.
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-02 mt mode fix — later round"))
      expect(await modeNote(dir, "migrate", 1, undefined)).toBeUndefined()
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-01 mt mode fix — port the core", false))
      expect(await modeNote(dir, "migrate", 1, undefined)).toBeUndefined()
      // A line naming a mode that no longer loads still differs and still
      // surfaces (fail loud): whether it loads is the render's to judge.
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-01 mt mode gone-since — port the core"))
      expect(await modeNote(dir, "migrate", 1, undefined)).toEqual({ kind: "unrecorded", line: line(1, "mt", "port the core", "gone-since"), established: false, loadable: false })
      expect(await modeNote(dir, "migrate", 1, { index: "docs/R-01/phases.md" })).toEqual({ kind: "unrecorded", line: line(1, "mt", "port the core", "gone-since"), established: true, loadable: false })
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("modeNote: a record — the round renders under it; noted when it displaces the standing mode or the line no longer names it, silent on agreement", async () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-mode-record-"))
    const analysis = (line: string, released = true) => ["# Project analysis", "", line, "", ...(released ? ["Clarified: yes"] : []), ""].join("\n")
    const line = (round: number, phases: string, goal: string, mode?: string) => ({ round, phases, goal, ...(mode !== undefined ? { mode } : {}) })
    try {
      mkdirSync(join(dir, "docs"), { recursive: true })
      // A record the project cannot load is no recorded state: the reader's
      // problem, judged here once so no caller prints a render that does not
      // happen — the round's own index named when the caller has it.
      expect(await modeNote(dir, "migrate", 1, { mode: "gone-since" })).toEqual({
        kind: "unloadable",
        mode: "gone-since",
        problem:
          'the round\'s phase index (docs/R-NN/phases.md) records mode "gone-since" in its `Mode:` line, which this project cannot load: not a registered mode (known: migrate, debug, fix, fork, pr) — ' +
          "restore the mode's file (.opencode/auto/modes/gone-since.md), or correct the index's `Mode:` line to a registered mode; the round renders under no other mode while the line stands",
      })
      expect(await modeNote(dir, "migrate", 5, { mode: "gone-since", index: "docs/R-05/phases.md" })).toMatchObject({ kind: "unloadable", problem: expect.stringContaining("the round's phase index (docs/R-05/phases.md) records mode \"gone-since\"") })
      // The line still names the record: the round renders under it, and the
      // config value never applies to this round (the phases note's twin).
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-01 mt mode fix — port the core"))
      expect(await modeNote(dir, "migrate", 1, { mode: "fix" })).toEqual({ kind: "recorded", mode: "fix", displaced: true, edited: undefined, line: line(1, "mt", "port the core", "fix") })
      // Agreement everywhere: a record equal to the standing mode.
      expect(await modeNote(dir, "fix", 1, { mode: "fix" })).toBeUndefined()
      // The line edited after the establishment — the round is pinned (P20):
      // another mode, the slot removed, the roadmap no longer covering it.
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-01 mt mode debug — port the core"))
      expect(await modeNote(dir, "migrate", 1, { mode: "fix" })).toEqual({ kind: "recorded", mode: "fix", displaced: true, edited: "another mode", line: line(1, "mt", "port the core", "debug") })
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-01 mt — port the core"))
      expect(await modeNote(dir, "migrate", 1, { mode: "fix" })).toEqual({ kind: "recorded", mode: "fix", displaced: true, edited: "no mode", line: line(1, "mt", "port the core") })
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-02 mt — later round"))
      expect(await modeNote(dir, "migrate", 1, { mode: "fix" })).toEqual({ kind: "recorded", mode: "fix", displaced: true, edited: "no line", line: undefined })
      // A round the released roadmap does not cover, its record the standing
      // mode: an uncovered round establishes the standing mode, which is what
      // the round renders under — no disagreement.
      expect(await modeNote(dir, "fix", 1, { mode: "fix" })).toBeUndefined()
      // The line edited back to the standing mode: the round stays on its
      // record — still displaced, the edit still named.
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-01 mt mode migrate — port the core"))
      expect(await modeNote(dir, "migrate", 1, { mode: "fix" })).toEqual({ kind: "recorded", mode: "fix", displaced: true, edited: "another mode", line: line(1, "mt", "port the core", "migrate") })
      // A record equal to the standing mode displaces nothing; a line naming
      // another mode is still an edit the round will not take, while a
      // mode-less line declares the standing mode — the mode it renders under.
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-01 mt mode debug — port the core"))
      expect(await modeNote(dir, "fix", 1, { mode: "fix" })).toEqual({ kind: "recorded", mode: "fix", displaced: false, edited: "another mode", line: line(1, "mt", "port the core", "debug") })
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-01 mt — port the core"))
      expect(await modeNote(dir, "fix", 1, { mode: "fix" })).toBeUndefined()
      // An unreleased document never rules (the phases' own rule): an edit in
      // the balance reads as no edit — the record stands on its own, and no
      // line is named. So too with no analysis at all.
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-01 mt mode debug — port the core", false))
      expect(await modeNote(dir, "fix", 1, { mode: "fix" })).toBeUndefined()
      expect(await modeNote(dir, "migrate", 1, { mode: "fix" })).toEqual({ kind: "recorded", mode: "fix", displaced: true, edited: undefined, line: undefined })
      rmSync(dir + "/docs/analysis.md")
      expect(await modeNote(dir, "fix", 1, { mode: "fix" })).toBeUndefined()
      expect(await modeNote(dir, "migrate", 1, { mode: "fix" })).toEqual({ kind: "recorded", mode: "fix", displaced: true, edited: undefined, line: undefined })
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })

  test("modeNoteText: one sentence per state, naming the mode the round renders under", async () => {
    const dir = mkdtempSync(join(tmpdir(), "auto-mode-text-"))
    const analysis = (line: string) => ["# Project analysis", "", line, "", "Clarified: yes", ""].join("\n")
    const text = async (standing: string, state: { mode?: string } | undefined, round = 1) => {
      const note = await modeNote(dir, standing, round, state)
      return note === undefined ? undefined : modeNoteText(note, round, standing)
    }
    try {
      mkdirSync(join(dir, "docs"), { recursive: true })
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-05 mt mode fix — land the retry fix"))
      expect(await text("migrate", undefined, 5)).toBe(
        "R-05's line names \"fix\" under the released roadmap of docs/analysis.md — the round is not established yet; its establishment records the line's mode in its index, and the round renders under it",
      )
      expect(await text("migrate", {}, 5)).toBe(
        "R-05's line names \"fix\" under the released roadmap of docs/analysis.md — the round's index records no mode (a round's establishment, alone, reads its line's mode), so it renders under the standing mode \"migrate\"",
      )
      // A line's mode the project cannot load: no promise of a render — the
      // establishment refuses the line (plans/0329 D4).
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-05 mt mode gone-since — land the retry fix"))
      expect(await text("migrate", undefined, 5)).toBe(
        "R-05's line names \"gone-since\" under the released roadmap of docs/analysis.md, a mode the project cannot load — the round is not established yet, and its establishment will refuse the line until the mode does",
      )
      expect(await text("migrate", {}, 5)).toBe(
        "R-05's line names \"gone-since\" under the released roadmap of docs/analysis.md — the round's index records no mode (a round's establishment, alone, reads its line's mode), so it renders under the standing mode \"migrate\"",
      )
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-05 mt mode fix — land the retry fix"))
      expect(await text("migrate", { mode: "fix" }, 5)).toBe('R-05 renders under "fix", recorded in its index at its establishment — the config value never applies to this round')
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-05 mt mode debug — land the retry fix"))
      expect(await text("migrate", { mode: "fix" }, 5)).toBe(
        'R-05 renders under "fix", recorded in its index at its establishment — the config value never applies to this round; its line now names "debug" — a round reads its line\'s mode at its establishment alone, so a later edit of the line never reaches an open one',
      )
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-05 mt — land the retry fix"))
      expect(await text("migrate", { mode: "fix" }, 5)).toBe(
        'R-05 renders under "fix", recorded in its index at its establishment — the config value never applies to this round; its line now names no mode — a round reads its line\'s mode at its establishment alone, so a later edit of the line never reaches an open one',
      )
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-06 mt — later round"))
      expect(await text("migrate", { mode: "fix" }, 5)).toBe(
        'R-05 renders under "fix", recorded in its index at its establishment — the config value never applies to this round; the released roadmap of docs/analysis.md no longer covers the round — a round reads its line\'s mode at its establishment alone, so a later edit of the line never reaches an open one',
      )
      // A record equal to the standing mode displaces nothing; the edit is still named.
      await Bun.write(join(dir, "docs/analysis.md"), analysis("- R-05 mt mode debug — land the retry fix"))
      expect(await text("fix", { mode: "fix" }, 5)).toBe(
        'R-05 renders under "fix", recorded in its index at its establishment; its line now names "debug" — a round reads its line\'s mode at its establishment alone, so a later edit of the line never reaches an open one',
      )
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
