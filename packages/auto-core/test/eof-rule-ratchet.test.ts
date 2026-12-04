// The eof-rule's exemption list, held to the role table (plans/0347 D2).
//
// The terminator rule's partial (templates/prompts/_partials.md, `eof-rule`)
// names the document kinds the driver's scan exempts, in the target's own
// terms. That list is a duplicate of the policy table's `eofScan: false`
// rows (ROLE_POLICIES, src/document/roles.ts — the policy's one home,
// M2.3), and this ratchet is what holds the two together (P5: a duplicate
// held by a ratchet that only shrinks): a role the table exempts must be
// named, a role it scans must not be, and every path the list names must
// classify to an exempt role. The list is read off the partial as a session
// receives it, each path shape classified by `roleOf` itself — never a
// second table of roles.
//
// The field record (plans/0347): 19 of 26 child sessions discussed the
// terminator, every formulate child and every verify child ruling on
// whether the task index, the handoff and the coverage map carry it. The
// rule said "every Markdown document" and "The DRIVER validates finished
// artifacts against exactly this", and never which kinds the scan skips;
// measured on the table, one of the three is exempt (the handoff) and the
// other two are scanned documents that follow the rule — so the partial
// names the two near-misses beside the list.
import { afterEach, describe, expect, test } from "bun:test"
import { ROLE_POLICIES, roleOf, type DocumentRole } from "../src/document/roles"
import { renderText, usePromptLibrary } from "../src/template"

// The list's two anchors in the partial's prose: the exemption opens after
// the lead and closes at the tail. Rewording either is a conscious change
// that moves this file with it (the manual-prompts ratchet's discipline).
const LEAD = "the DRIVER never demands the terminator of exactly these kinds:"
const TAIL = "Nothing else is exempt:"

// The templates' path notation → a path the classifier reads: the id
// placeholders become real digits, the phase type a real type.
const PLACEHOLDERS: readonly (readonly [string, string])[] = [
  ["NNN", "001"],
  ["NN", "01"],
  ["<nn>", "01"],
  ["<seq>", "1"],
  ["<type>", "implement"],
]
const classifiable = (token: string): string => PLACEHOLDERS.reduce((path, [from, to]) => path.replaceAll(from, to), token)

const EXEMPT: readonly DocumentRole[] = (Object.entries(ROLE_POLICIES) as [DocumentRole, { eofScan: boolean }][])
  .filter(([, policy]) => !policy.eofScan)
  .map(([role]) => role)

// One eof-rule section's exemption list, judged against the table: the
// backticked path shapes between the anchors, and the problems of that
// naming (empty = the list equals the table's exempt rows).
function exemptionList(section: string): { tokens: string[]; roles: DocumentRole[]; problems: string[] } {
  const lead = section.indexOf(LEAD)
  const tail = section.indexOf(TAIL)
  if (lead < 0) return { tokens: [], roles: [], problems: ["the eof-rule no longer opens its exemption list after the lead-in"] }
  if (tail < lead) return { tokens: [], roles: [], problems: ["the eof-rule no longer closes its exemption list after the lead-in"] }
  const tokens = [...section.slice(lead + LEAD.length, tail).matchAll(/`([^`]+)`/g)].map((match) => match[1]!)
  if (!tokens.length) return { tokens, roles: [], problems: ["the eof-rule's exemption list names no document"] }
  const problems: string[] = []
  const roles = tokens.map((token) => {
    const role = roleOf(classifiable(token))
    if (ROLE_POLICIES[role].eofScan) problems.push(`the eof-rule's exemption list names \`${token}\` — the role table scans the ${role} role`)
    return role
  })
  for (const role of EXEMPT) {
    if (!roles.includes(role)) problems.push(`the eof-rule's exemption list does not name the ${role} documents the role table exempts`)
  }
  return { tokens, roles, problems }
}

// The built-in section as a session receives it (the decompose family's and
// wrapup's prompts carry it through `{{> eof-rule}}`).
const section = (): string => {
  usePromptLibrary(undefined)
  return renderText("{{> eof-rule}}", {})
}

afterEach(() => usePromptLibrary(undefined))

describe("the eof-rule's exemption list is the role table's exempt rows (plans/0347 D2)", () => {
  test("every exempt role is named, every named path is an exempt role — the list equals the table", () => {
    // The table is non-trivial, so the equality cannot hold vacuously.
    expect(Object.keys(ROLE_POLICIES).length).toBeGreaterThanOrEqual(14)
    expect(EXEMPT.length).toBeGreaterThanOrEqual(1)
    const { roles, problems } = exemptionList(section())
    expect(problems.join("\n")).toBe("")
    expect([...new Set(roles)].sort()).toEqual([...EXEMPT].sort())
    // The rule's own sentences stand as before the clause joined them.
    const text = section()
    expect(text).toContain("every Markdown document you create (or rewrite in full) during this task must end")
    expect(text).toContain("The DRIVER validates finished artifacts")
    expect(text).toContain("documents that already existed beforehand\nneed no retrofit")
    expect(text).not.toMatch(/\{\{|\}\}/)
  })

  test("measured on the table: of the three documents the field's sessions ruled on, the handoff is exempt and the task index and the coverage map are scanned", () => {
    expect(ROLE_POLICIES[roleOf("docs/T-015/handoff.md")].eofScan).toBe(false)
    expect(ROLE_POLICIES[roleOf(classifiable("docs/R-NN/P<nn>-<type>/handover.md"))].eofScan).toBe(false)
    // The near-miss the clause resolves: the PHASE index is exempt; a
    // phase's TASK index is an artifact the table scans.
    expect(roleOf("docs/R-01/phases.md")).toBe("ledger")
    expect(ROLE_POLICIES.ledger.eofScan).toBe(false)
    expect(roleOf("docs/R-01/P01-implement/tasks.md")).toBe("artifact")
    expect(ROLE_POLICIES.artifact.eofScan).toBe(true)
    expect(roleOf("docs/T-004/coverage.md")).toBe("coverage")
    expect(ROLE_POLICIES.coverage.eofScan).toBe(true)
    // The clause states it: the two follow the rule, named after the list.
    expect(section()).toContain("Nothing else is exempt: a phase's task index (`tasks.md`) and a coverage map\n(`coverage.md`) follow the rule above.")
  })

  test("a planted list is judged: a scanned kind named, an exempt kind dropped, an anchor moved (the scanner pinned on synthetic text)", () => {
    const real = section()
    const analysis = /\n?and the project analysis \(`docs\/analysis\.md`\)/
    expect(analysis.test(real)).toBe(true)
    // A scanned document joins the list.
    expect(exemptionList(real.replace(analysis, " and the project analysis (`docs/analysis.md`, `docs/T-NNN/report.md`)")).problems).toEqual([
      "the eof-rule's exemption list names `docs/T-NNN/report.md` — the role table scans the artifact role",
    ])
    // The near-miss itself, planted as exempt: a phase's task index.
    const index = exemptionList(real.replace("the phase index (`docs/R-NN/phases.md`)", "the phase index (`docs/R-NN/phases.md`, `docs/R-NN/P<nn>-<type>/tasks.md`)"))
    expect(index.problems).toEqual(["the eof-rule's exemption list names `docs/R-NN/P<nn>-<type>/tasks.md` — the role table scans the artifact role"])
    // A path the classifier reads as the deliverable side.
    expect(exemptionList(real.replace(analysis, " and the project analysis (`docs/analysis.md`, `README.md`)")).problems).toEqual([
      "the eof-rule's exemption list names `README.md` — the role table scans the freeform role",
    ])
    // An exempt kind falls out of the list.
    expect(exemptionList(real.replace(analysis, "")).problems).toEqual(["the eof-rule's exemption list does not name the analysisDoc documents the role table exempts"])
    // Both sides of the equality named in one failure.
    expect(exemptionList(real.replace("(`docs/analysis.md`)", "(`README.md`)")).problems).toEqual([
      "the eof-rule's exemption list names `README.md` — the role table scans the freeform role",
      "the eof-rule's exemption list does not name the analysisDoc documents the role table exempts",
    ])
    // An anchor reworded away, or the list left with no path.
    expect(exemptionList(real.replace(LEAD, "the DRIVER skips:")).problems).toEqual(["the eof-rule no longer opens its exemption list after the lead-in"])
    expect(exemptionList(real.replace(TAIL, "Everything else:")).problems).toEqual(["the eof-rule no longer closes its exemption list after the lead-in"])
    expect(exemptionList(`Document terminator discipline: \`<!-- auto: eof -->\`. ${LEAD} the DRIVER's own state. ${TAIL} everything else carries it.`).problems).toEqual([
      "the eof-rule's exemption list names no document",
    ])
  })

  test("the templates' notation classifies as written once its placeholders are real — the shapes the list is written in", () => {
    for (const [token, role] of [
      [".auto/", "driverState"],
      [".opencode/auto/config.json", "driverState"],
      [".opencode/auto/brief.md", "driverState"],
      ["docs/R-NN/phases.md", "ledger"],
      ["docs/T-NNN/handoff.md", "handoff"],
      ["docs/R-NN/P<nn>-<type>/handover.md", "handoff"],
      ["docs/R-NN/P<nn>-<type>/acceptance.md", "phaseAcceptance"],
      ["docs/R-NN/round.md", "roundBrief"],
      ["docs/R-NN/P<nn>-<type>/plan-input.md", "planningInput"],
      ["docs/R-NN/report-for-user.md", "userReport"],
      ["docs/R-NN/blockage-<seq>.md", "blockage"],
      ["docs/T-NNN/gaps.md", "gaps"],
      ["docs/analysis.md", "analysisDoc"],
    ] as const) {
      expect(roleOf(classifiable(token)), token).toBe(role)
      expect(ROLE_POLICIES[role].eofScan, token).toBe(false)
    }
    // Unnormalized, the notation is no path the classifier knows — the
    // table above is what makes the list readable.
    expect(roleOf("docs/T-NNN/handoff.md")).toBe("freeform")
  })
})
