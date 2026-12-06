// The constitution drift ratchet (plans/0072 §2 U-B, executed as T-131): the
// four constants of src/prompt-frame.ts — POINTER / COMMIT_PRINCIPLE /
// SUMMARY_PRINCIPLE / REFS_SPEC — are the single source of
// the constitution's wording (a fifth, TEST_PRINCIPLE, retired with the
// refused opt-ins — plans/0321 B3; the retired channel has its own describe
// at the end of this file). Every other carrier (the agent contract, the
// prompt partials and templates, the builtin intent pack and mode text)
// states a constitution rule in its own words or points at the AGENTS.md
// block, and never restates the wording. This suite holds the carriers to
// that, in the chain-writes pattern: a probe table of distinctive phrases per
// rule (each probe validated against its constant so the table cannot rot
// when the wording changes), a scan over the carrier files, and zero hits —
// ever, no budget table. The block's own rendered bytes are frozen (0072's
// amendment), so a probe that stops matching its constant means the constant
// changed illegally, and that failure is the point.
//
// What counts as a restatement: a carrier file containing one of the probe
// phrases verbatim (case-insensitive, minor drift like an inserted "the"
// allowed where the probe says so). Paraphrase drift — same rule, different
// words — is out of the ratchet's reach by design (plans/0072 §4): it is
// caught by the audit cadence, which any edit to a carrier reruns. The
// sanctioned keeps (the mapping's keep rows) are pinned legal below, so a
// probe addition is checked against them too.
import { describe, expect, test } from "bun:test"
import { createHash } from "node:crypto"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join, relative, resolve } from "node:path"
import { AGENTS_BLOCK_END, AGENTS_BLOCK_START, CONSTITUTION, GUIDANCE, renderAgentsBlock, renderConstitutionPreamble } from "../src/agents-block"
import { surfaceOf } from "../src/shell"

const TEMPLATES = resolve(import.meta.dir, "..", "templates")

// The carrier roots (plans/0072 §4): everything under templates/ a session
// reads. templates/README.md is maintainer documentation about the tool, not
// text any session receives, so it is not a carrier. The agent-contract
// template directory templates/.opencode/ left with plans/0296 (the tool
// writes no host configuration any more — the person's own files).
const CARRIER_DIRS = [join(TEMPLATES, "prompts"), join(TEMPLATES, "intents"), join(TEMPLATES, "modes")]

// The probes: distinctive phrases of each constitution constant. Adding a
// probe: it must match its constant (the anti-rot test enforces this) and
// must not occur in a sanctioned keep (the keeps test enforces that).
const PROBES: Record<keyof typeof CONSTITUTION, RegExp[]> = {
  POINTER: [
    /full content and progress/i,
    /reread them if context has been compacted/i,
    /than relying on (your )?session memory/i,
    /renames of phases, tasks and subtasks/i,
    /ticks in their indexes/i,
    /are made by (the )?DRIVER alone/i,
    /you normally don'?t need to read state files/i,
    /when you work under a grant, its prompt already inlines the task/i,
    /AGENTS\.md is not a place for notes/i,
  ],
  // The commit and summary probes re-anchored by plans/0320 (a sanctioned
  // constant change): the two principles were worded for the push run — the
  // driver's commit after a session ended, a summary nobody read — and under
  // pull the coordinator commits at an accepted report and the manual floor
  // tells a grant holder to show its operator a summary.
  COMMIT_PRINCIPLE: [
    /Commit principle:/i,
    /the driver alone commits work/i,
    /when its report is accepted/i,
    /nested sub-repositories first/i,
    /never runs Git staging or commit-type commands/i,
    /nor alters commit history/i,
    /the person'?s own documents are the person'?s own commits/i,
    /Background worth preserving belongs in/i,
  ],
  SUMMARY_PRINCIPLE: [
    /Summary principle:/i,
    /DRIVER is non-interactive/i,
    /never reads chat text/i,
    /closing summary or wrap-up narration/i,
    /by its artifacts and its report/i,
    /nothing may exist only in chat/i,
    /before you report or end the turn/i,
  ],
  REFS_SPEC: [
    /stable-refs design document/i,
    /live only under/i,
    /never move them, never rename them/i,
    /these paths are permanent/i,
    /relative to the target directory root/i,
    /DRIVER neither checks nor rewrites references/i,
    /@<sha>/i,
    /Do not reference state files inside round directories/i,
    /differences across rounds are expressed through separate/i,
  ],
}

// The banned wordings: the exact restatement texts U-B collapsed (0072 §6.2's
// duplications K5–K10, K16 and the contradictions' retired sides). They are
// paraphrases of the constitution — the constants' own probes cannot see
// them — so they are banned by name: re-adding any of these texts to a
// carrier fails the ratchet directly. This is the regression arm for the
// consolidation itself; paraphrases beyond this list remain the audit
// cadence's to catch (0072 §4). Each entry names the finding it retired and
// carries its text verbatim (matched case-insensitively as a substring; a
// text that shows up inside a constitution constant belongs in PROBES
// instead — the classification test enforces this).
const BANNED: { finding: string; text: string }[] = [
  // K7: the state-rule partial (retired whole) and the contract's item 5
  { finding: "K7 state-rule", text: "do not run git commit or any other commit command" },
  { finding: "K7 state-rule", text: "git commits are made by the DRIVER" },
  { finding: "K7 state-rule", text: "the index ticks of phases, tasks and subtasks" },
  { finding: "K7 state-rule", text: "do not make them yourself" },
  { finding: "K5 item 5", text: "and do not rewrite commit history" },
  { finding: "K5 item 5", text: "commits all changes in one pass" },
  // K6: the test protocol's retired restatements (contract branch and the
  // whole/subtask inline heads; the operational extras stayed). The protocol
  // itself retired with the refused opt-ins (plans/0321 B3); the texts stay
  // banned so no carrier resurrects it in 0072's own retired wordings.
  { finding: "K5 item 2", text: "Build, test, compile, lint and other commands" },
  { finding: "K6 contract", text: "the DRIVER feeds the exit code and the output file" },
  { finding: "K6 whole/subtask", text: "or similar commands directly inside the session" },
  { finding: "K6 whole/subtask", text: "write the command as a script into the test/ directory" },
  { finding: "K6 whole/subtask", text: "take a long time or produce a lot of output" },
  { finding: "K4 t-duty", text: "Test execution follows the test execution protocol" },
  { finding: "K4 t-duty", text: "scripts are handed to the DRIVER to run" },
  // K8: the state-file ownership restatements
  { finding: "K5 item 2", text: "State files are read-only" },
  { finding: "K5 item 2", text: "the index ticks and the todo.md → done.md renames are maintained" },
  { finding: "K8 subtask", text: "state files are managed by the DRIVER" },
  { finding: "K8 subtask/doc-layout", text: "you must not create, rename or delete them yourself" },
  { finding: "K8 decompose", text: "neither create done.md nor rename them" },
  { finding: "K8 planners", text: "do not create done.md" },
  { finding: "K8 planners", text: "the completion rename is the DRIVER's job" },
  { finding: "K8 planners/handover", text: "the other state files are read-only" },
  { finding: "K8 planners/handover", text: "maintained exclusively by the DRIVER" },
  { finding: "K8 planners/handover", text: "do not run git commit or similar commands yourself" },
  { finding: "K16 chmod", text: "do not change file permissions via chmod or the like" },
  // K9: doc-layout's retired constitution clauses
  { finding: "K9 doc-layout", text: "always use their permanent docs/T-NNN/… path" },
  { finding: "K9 doc-layout", text: "each phase directory's todo.md / done.md are managed" },
  // K10: wrapup's retired reference instructions
  { finding: "K10 wrapup", text: "you must confirm the path exists before writing it" },
  { finding: "K10 wrapup", text: "the DRIVER does not check references afterwards" },
  { finding: "K10 wrapup", text: "do not reference the state files inside the round directory" },
  // K5 item 1: the contract's retired pointer sentences
  { finding: "K5 item 1", text: "reread them after your context has been compacted" },
  // K2: dryrun's retired restatement wording
  { finding: "K2 dryrun", text: "your final message restates the report's key points" },
]

type Hit = { file: string; line: number; rule: string; text: string }

function carrierFiles(): string[] {
  const files: string[] = []
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir).sort()) {
      const p = join(dir, name)
      if (statSync(p).isDirectory()) walk(p)
      else if (/\.md$/.test(name)) files.push(relative(TEMPLATES, p).replaceAll("\\", "/"))
    }
  }
  for (const dir of CARRIER_DIRS) walk(dir)
  return files
}

const globalProbes = (flags: string) => (re: RegExp) => new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`)

// The scan: every probe (constant-derived regex and banned literal) against
// every carrier file's text.
function scanTexts(texts: Record<string, string>): Hit[] {
  const probes: [string, RegExp][] = Object.entries(PROBES).flatMap(([rule, list]) => list.map((re) => [rule, re] as [string, RegExp]))
  const g = globalProbes("g")
  const hits: Hit[] = []
  for (const [file, raw] of Object.entries(texts)) {
    const starts: number[] = [0]
    for (let k = 0; k < raw.length; k++) if (raw[k] === "\n") starts.push(k + 1)
    const lineOf = (idx: number): number => {
      let lo = 0
      let hi = starts.length - 1
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1
        if (starts[mid]! <= idx) lo = mid
        else hi = mid - 1
      }
      return lo + 1
    }
    const lowered = raw.toLowerCase()
    for (const [rule, probe] of probes) {
      for (const m of raw.matchAll(g(probe))) {
        const line = lineOf(m.index!)
        const end = raw.indexOf("\n", m.index!)
        hits.push({ file, line, rule, text: raw.slice(starts[line - 1]!, end === -1 ? raw.length : end).trim() })
      }
    }
    for (const { finding, text } of BANNED) {
      const at = lowered.indexOf(text.toLowerCase())
      if (at >= 0) {
        const line = lineOf(at)
        const end = raw.indexOf("\n", at)
        hits.push({ file, line, rule: `banned(${finding})`, text: raw.slice(starts[line - 1]!, end === -1 ? raw.length : end).trim() })
      }
    }
  }
  return hits
}

// Every carrier's text, read once: the drift scan below and the retired
// channel's scan at the end of this file both read them.
const texts: Record<string, string> = Object.fromEntries(carrierFiles().map((file) => [file, readFileSync(join(TEMPLATES, file), "utf8")]))

describe("constitution drift ratchet", () => {
  test("no carrier restates a constitution wording — the flat rule", () => {
    // One home for the constitution's wording: src/prompt-frame.ts. Any
    // carrier containing a probe phrase names its site below and belongs
    // reworded to its own voice (or deleted) — never added to a budget.
    const sites = scanTexts(texts).map((hit) => `templates/${hit.file}:${hit.line} [${hit.rule}]: ${hit.text}`)
    expect(sites.join("\n")).toBe("")
    expect(scanTexts(texts).length).toBe(0)
  })

  test("the probe table still sees the constitution", () => {
    // Guards the ratchet against vacuously passing: every probe must match
    // its own constant today, and every rule carries a probe floor. A probe
    // that stops matching means the constant's wording changed — the block's
    // bytes are frozen (0072's amendment), so that failure is loud on
    // purpose; re-anchor the probe only together with a sanctioned constant
    // change, never to silence a hit.
    for (const [rule, probes] of Object.entries(PROBES) as [keyof typeof CONSTITUTION, RegExp[]][]) {
      expect(probes.length, rule).toBeGreaterThanOrEqual(5)
      for (const probe of probes) expect(probe.test(CONSTITUTION[rule]), `${rule}: ${probe}`).toBe(true)
    }
    // Classification: a banned wording is a paraphrase outside the constants
    // (one matching a constant belongs in PROBES, where the anti-rot check
    // applies), and the banned list is non-trivial (the regression arm for
    // the collapse itself).
    for (const { finding, text } of BANNED) {
      for (const constant of Object.values(CONSTITUTION)) expect(constant.toLowerCase().includes(text.toLowerCase()), `banned ${finding}: ${text}`).toBe(false)
    }
    expect(BANNED.length).toBeGreaterThanOrEqual(20)
  })

  test("a planted restatement is caught; the sanctioned keeps stay legal", () => {
    // The scanner pinned on synthetic input (the chain-writes pattern):
    // planting any constitution constant — or any of the retired restatement
    // wordings — into a carrier-shaped text must produce a hit naming the
    // rule, while the mapping's keep rows (texts the person's approved
    // mapping sanctions verbatim) must scan clean, so the probe tables stay
    // compatible with exactly those keeps.
    for (const [rule, text] of Object.entries(CONSTITUTION) as [keyof typeof CONSTITUTION, string][]) {
      const planted = scanTexts({ "prompts/planted.md": `Do the work.\n${text}\nEnd the work.` })
      expect(planted.length, rule).toBeGreaterThan(0)
      expect(planted.every((hit) => hit.rule === rule || hit.rule.startsWith("banned(")), rule).toBe(true)
      expect(planted[0]!.file).toBe("prompts/planted.md")
    }
    // The retired wordings return verbatim, exactly as a regression would
    // re-add them: each banned text is caught by its own entry (a longer
    // retired phrase may also trip a shorter one it contains — "the other
    // state files are read-only" contains the contract item's "State files
    // are read-only" — both hits are correct).
    for (const { finding, text } of BANNED) {
      const planted = scanTexts({ "prompts/regression.md": `Constraints:\n1. ${text}.\n2. End the session.` })
      expect(planted.length, finding).toBeGreaterThanOrEqual(1)
      expect(planted.some((hit) => hit.rule === `banned(${finding})`), finding).toBe(true)
      expect(planted.every((hit) => hit.rule.startsWith("banned(")), finding).toBe(true)
    }
    // The keeps (0072 §6.3 keep rows, verbatim today):
    const keeps: Record<string, string> = {
      // E1 keep: the contract's AGENTS.md note (auto.md item 2 tail)
      "agent/auto.md": "AGENTS.md carries the DRIVER's opencode-auto marker block (pointer/commit/summary/reference conventions,\nmerged into a single <!-- opencode-auto:start --> to <!-- opencode-auto:end --> block) and is not a place for notes:\nrecord anything worth keeping in docs/ documents instead.",
      // E2a's surviving instance: the contract's read-only/chmod sentence
      "agent/auto.md (chmod)": "For the duration of the session AGENTS.md and opencode.json are read-only — you must not edit them,\nand must not restore their write permission with chmod or the like.",
      // E5/R12 keep: the dryrun highlights channel (K2 resolved on the dryrun side; the block is frozen)
      "prompts/dryrun.md": "your final message is this run's printed highlights — the DRIVER takes it as the report's key points (the run asks for that one line, so it is not the closing summary the AGENTS.md constitution bans).",
      // wrapup's status sentence (E4's flagged instance there was the state-rule include, not this lead)
      "prompts/wrapup.md": "3. The task status is recorded by the DRIVER in one pass after the session ends.",
      // R6 keep: ground-state's ledger wording ("git commit records" is a thing not to infer from, not a prohibition)
      "prompts/ground-state": "ticks are maintained by the DRIVER once each subtask session ends and do not change during a session;\nnever infer whether this task is done from other tasks' documents, handovers or git commit records",
    }
    const keepHits = scanTexts(keeps)
    expect(keepHits.map((hit) => `${hit.file} [${hit.rule}] ${hit.text}`)).toEqual([])
  })

  test("one source, two renderings: the preamble is the block's body", () => {
    // The seam T-137 consumes (plans/0076's standalone work orders): the
    // preamble renders exactly the block's paragraphs, so the AGENTS.md
    // block and the exported constitution can never drift apart. The
    // renderers take no switch (the test principle's left with plans/0321
    // B3): four paragraphs, the block the preamble between its markers.
    const block = renderAgentsBlock()
    const preamble = renderConstitutionPreamble()
    expect(block).toBe(`${AGENTS_BLOCK_START}\n${preamble}\n${AGENTS_BLOCK_END}`)
    expect(block.startsWith(`${AGENTS_BLOCK_START}\nThis directory is driven by opencode-auto.`)).toBe(true)
    expect(block.endsWith(`${AGENTS_BLOCK_END}`)).toBe(true)
    expect(preamble.split("\n\n")).toHaveLength(4)
    expect(preamble.split("\n\n")).toEqual([CONSTITUTION.POINTER, CONSTITUTION.COMMIT_PRINCIPLE, CONSTITUTION.SUMMARY_PRINCIPLE, CONSTITUTION.REFS_SPEC])
  })

  test("the preparation guidance renders beside the constitution only when asked (plans/0084)", () => {
    // The execution floor stays byte-identical without `guidance` (the test
    // above holds it); with it, the primer, the assist rule and the state's
    // own text ride inside the markers — the whole delivery surface for the
    // assisted-preparation states, pinned so the guidance cannot silently
    // shrink to nothing.
    expect(GUIDANCE.DRIVER_PRIMER.length).toBeGreaterThan(500)
    expect(GUIDANCE.ASSIST_RULE).toContain("never invent the person's answer")
    expect(GUIDANCE.ANALYSIS_STATE).toContain("determines the key work of the rounds that follow")
    // The roadmap line is machine grammar and the state teaches it as that:
    // a decorated bullet (`- **R-01 (import) — goal**`) reads like the format
    // but never parses — naming the shape alone left sessions no standard to
    // fix by.
    expect(GUIDANCE.ANALYSIS_STATE).toContain("one machine-parsed line per round")
    expect(GUIDANCE.ANALYSIS_STATE).toContain("does not parse")
    // The line's optional mode slot (plans/0329) is named where the grammar
    // is: the statement that nothing else stands between the round id and the
    // dash stays true to the grammar, which grew the slot after the phases
    // value — the phrase "nothing else between them" without it would teach a
    // grammar the release no longer holds.
    expect(GUIDANCE.ANALYSIS_STATE).toContain("with optionally `mode <name>` after the phases value")
    expect(GUIDANCE.ANALYSIS_STATE).toContain("whose mode is not registered")
    // The state calls the slot a declaration and promises no render ahead of
    // the round's index (Stage A2): nothing on the surface says a line with a
    // mode takes anything but the standing mode.
    expect(GUIDANCE.ANALYSIS_STATE).toContain("a line without it uses the standing mode")
    expect(GUIDANCE.ANALYSIS_STATE).not.toContain("takes the standing mode")
    expect(GUIDANCE.ANALYSIS_STATE_PHASED).toContain("with optionally `mode <name>` after the phases value")
    for (const guidance of [
      { kind: "analysis", manual: true },
      { kind: "round", round: "R-01", manual: true },
      { kind: "phase", phase: "R-01.P01", inputPath: "docs/R-01/P01-implement/plan-input.md", scaffold: "- What this step is for", manual: true },
      { kind: "analysis", manual: false },
      { kind: "round", round: "R-01", manual: false },
      { kind: "phase", phase: "R-01.P01", inputPath: "docs/R-01/P01-implement/plan-input.md", scaffold: "- What this step is for", manual: false },
    ] as const) {
      const rendered = renderAgentsBlock({ guidance })
      expect(rendered.startsWith(`${AGENTS_BLOCK_START}\nThis directory is driven by opencode-auto.`)).toBe(true)
      expect(rendered.endsWith(`${AGENTS_BLOCK_END}`)).toBe(true)
      expect(rendered).toContain(GUIDANCE.DRIVER_PRIMER)
      expect(rendered).toContain(GUIDANCE.ASSIST_RULE)
      expect(rendered.length).toBeGreaterThan(renderAgentsBlock().length)
    }
    expect(renderAgentsBlock({ guidance: { kind: "analysis", manual: true } })).toContain(GUIDANCE.ANALYSIS_STATE)
    expect(renderAgentsBlock({ guidance: { kind: "round", round: "R-02", manual: true } })).toContain("round R-02 preparation")
    expect(renderAgentsBlock({ guidance: { kind: "phase", phase: "R-01.P02", inputPath: "docs/R-01/P02-design/plan-input.md", scaffold: "s", manual: true } })).toContain(
      "phase R-01.P02 preparation",
    )
    expect(renderAgentsBlock({ guidance: { kind: "phase", phase: "R-01.P02", inputPath: "docs/R-01/P02-design/plan-input.md", scaffold: "s", manual: true } })).toContain(
      "docs/R-01/P02-design/plan-input.md",
    )
    // The next-lines carry the mode's channel through the seam (plans/0101
    // D7, the wording re-keyed to pull by plans/0320): a phased state names
    // the transfer operation's construct → review → `formulate` grant →
    // execute grants rhythm, an m-mode state the plan operation alone (D8)
    // — the branch cannot silently collapse to one wording. The expected
    // channel is the seam's own render, so the pin holds under the default
    // profile's historical wording and a service shell's alike.
    const plan = surfaceOf().plan()
    const transfer = surfaceOf().transfer()
    expect(renderAgentsBlock({ guidance: { kind: "analysis", manual: false } })).toContain(GUIDANCE.ANALYSIS_STATE_PHASED)
    expect(GUIDANCE.ANALYSIS_STATE_PHASED).toContain(`written by ${transfer}`)
    expect(GUIDANCE.ANALYSIS_STATE_PHASED).toContain(`the next advance — ${transfer} — installs the approved brief`)
    expect(GUIDANCE.ANALYSIS_STATE).toContain(`the next advance — ${plan} — installs the approved brief`)
    expect(GUIDANCE.ANALYSIS_STATE_PHASED).not.toContain(`the next advance — ${plan} — installs`)
    // The round-brief proposal channel (plans/0115): both analysis states
    // teach the section, the round state names the drafting alternative only
    // phased (m mode installs at its establishment, never later), and the
    // primer carries the channel once for both modes.
    expect(GUIDANCE.ANALYSIS_STATE).toContain("## Round briefs")
    expect(GUIDANCE.ANALYSIS_STATE_PHASED).toContain("## Round briefs")
    expect(GUIDANCE.ANALYSIS_STATE).toContain("installs the round's proposal verbatim when the round opens")
    const phasedRound = renderAgentsBlock({ guidance: { kind: "round", round: "R-01", manual: false } })
    expect(phasedRound).toContain("an `### R-01` proposal under `## Round briefs` of `docs/analysis.md`, committed, installs verbatim at the round's open")
    expect(phasedRound).toContain("The drafting can travel the released analysis instead")
    expect(phasedRound).toContain(`call ${transfer} again — it constructs the first phase's plan task`)
    expect(phasedRound).not.toContain("it stops where the phase's tasks enter")
    const manualRound = renderAgentsBlock({ guidance: { kind: "round", round: "R-01", manual: true } })
    expect(manualRound).toContain(`call ${plan} again — it stops where the phase's tasks enter`)
    expect(manualRound).not.toContain(`call ${transfer} again`)
    expect(manualRound).not.toContain("The drafting can travel the released analysis instead")
    const phasedPhase = renderAgentsBlock({
      guidance: { kind: "phase", phase: "R-01.P01", inputPath: "docs/R-01/P01-implement/plan-input.md", scaffold: "s", manual: false },
    })
    expect(phasedPhase).toContain(`call ${transfer} — it reads the input as written into the phase's plan task`)
    expect(phasedPhase).not.toContain("this mode constructs no formulation unit")
    expect(
      renderAgentsBlock({ guidance: { kind: "phase", phase: "R-01.P01", inputPath: "docs/R-01/P01-implement/plan-input.md", scaffold: "s", manual: true } }),
    ).toContain("this mode constructs no formulation unit, so no grant plans the phase")
    // The primer carries the boundary grammar once for both modes, the m-mode
    // exception as a parenthetical (D7).
    expect(GUIDANCE.DRIVER_PRIMER).toContain("The person brackets the boundaries, and the driver does nothing by push")
    expect(GUIDANCE.DRIVER_PRIMER).toContain("re-derives it before constructing")
    expect(GUIDANCE.DRIVER_PRIMER).toContain("no boundary vocabulary")
    expect(GUIDANCE.DRIVER_PRIMER).toContain("The current round uses the `Mode:` record")
    expect(GUIDANCE.DRIVER_PRIMER).toContain("select the next round's mode before it opens by adding `mode <name>`")
    expect(GUIDANCE.DRIVER_PRIMER).toContain("installs verbatim when its round opens")
  })
})

// The block under pull (plans/0320): the constitution's reader changed with
// the push session layer's demolition — the person's interactive coding
// agent at a preparation stop, and the coding agents holding same-tree
// grants — so every sentence whose subject was the driver-run session is
// re-worded to what the executor protocol does. These pins hold the new
// letter; the probes above hold it against the carriers.
describe("the block under pull (plans/0320)", () => {
  // The grant kinds (docs/protocol.md's pinned block; the protocol-doc
  // ratchet holds that list to WORK_TYPE_IDS).
  const KINDS = ["execute", "verify", "fix", "formulate", "synthesize", "distill", "audit"]

  test("the primer teaches the pull model: grants, the coordinator's commits, no session the driver starts", () => {
    const primer = GUIDANCE.DRIVER_PRIMER
    for (const kind of KINDS) expect(primer, kind).toContain(`\`${kind}\``)
    expect(primer).toContain("the driver does nothing by push — it starts no session itself")
    expect(primer).toContain("the person's acts are document writes and the driver's deterministic operations")
    expect(primer).toContain("The coordinator stages and commits each share its report settles — a grant holder never commits")
    expect(primer).toContain("the formulation unit the transfer operation constructs from the round brief and the phase's `plan-input.md`")
    expect(primer).toContain("the next transfer operation re-derives it before constructing")
    expect(primer).toContain("the person closes the round by filling `## Close` and calling the transfer operation")
    // The push run's subjects are gone.
    for (const retired of ["The commands bracket the boundaries", "`run` executes", "dispatched by `plan`", "`transfer` advances", "`plan` and `run` alone drive it", "DRIVER commits everything after each session"]) {
      expect(primer, retired).not.toContain(retired)
    }
    expect(primer.match(/\bDRIVER\b/g) ?? []).toHaveLength(2)
  })

  test("the primer's grammar teaching keeps the push-era text — the re-authoring touched no grammar sentence; one subtask sentence left with plans/0321 B3", () => {
    const primer = GUIDANCE.DRIVER_PRIMER
    for (const sentence of [
      "How opencode-auto works — the model a preparation plan must fit: work runs in rounds, one permanent `docs/R-NN/` directory per round.",
      "A round holds phases (`docs/R-NN/P<nn>-<type>/`, from the round's phases value — builtin types a analysis, d design, m implement, t test, v acceptance, k knowledge, plus custom types in `.opencode/auto/phases/`)",
      "Progress is the `todo.md` → `done.md` rename, made by DRIVER alone; `phases.md` and `tasks.md` are membership indexes DRIVER ticks.",
      "A phase ends with a distilled `handover.md` for the next; gates hold for the person's mark where the phase type declares one (`Clarified: yes` on a survey, `Accepted: yes` on acceptance, a `Result: PASS|FAIL` verdict), and a round closes only with its `round.md` `## Close` section in place.",
      "An open round — the roadmap line's `open` kind — carries no formulation and no handover",
      "The round brief travels the same document: a released `### R-NN` proposal under `## Round briefs` of `docs/analysis.md` installs verbatim when its round opens, and a round without one keeps the hand-written `round.md` of the round-start gate.",
      "Tasks may carry `Depends:`/`Touches:` fields to shape their order; everything under `docs/T-*`, `docs/R-*` and `.auto/` is process record the deliverable never references (P1).",
    ]) {
      expect(primer, sentence.slice(0, 48)).toContain(sentence)
    }
  })

  test("the commit principle names the pull trigger and the person's own commits", () => {
    const principle = CONSTITUTION.COMMIT_PRINCIPLE
    expect(principle).toContain("the coordinator, the driver's per-project worker, stages and commits a grant's work when its report is accepted, root by root (nested sub-repositories first, then this repository)")
    expect(principle).toContain("A session working under a grant never runs Git staging or commit-type commands — `git commit`/`amend`/`rebase` — nor alters commit history.")
    expect(principle).toContain("The person's own documents are the person's own commits")
    expect(principle).toContain("Background worth preserving belongs in `docs/` documents, which the coordinator commits with the work.")
    for (const retired of ["after a session ends", "one unified recursive commit", "no session should ever run", "DRIVER's commit picks up automatically"]) {
      expect(principle, retired).not.toContain(retired)
    }
  })

  test("the summary principle is scoped to the coordinator's reading — never a blanket ban", () => {
    const principle = CONSTITUTION.SUMMARY_PRINCIPLE
    expect(principle).toContain("DRIVER is non-interactive and never reads chat text — the coordinator judges a grant's work by its artifacts and its report, never by a closing summary or wrap-up narration, so nothing may exist only in chat.")
    expect(principle).toContain("write them before you report or end the turn; a closing narration has no reader but the person at your side, if any.")
    // The manual floor tells a holder to show its operator a summary
    // (prompts/executor.md: "Show the summary and end at `done`"), and the
    // person's interactive agent — the block's reader at a preparation stop
    // — has a reader at its side: the blanket ban contradicted both.
    for (const retired of ["do not produce a closing summary", "pure wasted tokens with no reader", "many unattended agent sessions back-to-back", "once the required file writes are done, end the turn"]) {
      expect(principle, retired).not.toContain(retired)
    }
  })

  test("the pointer scopes the inlined task to a grant", () => {
    const pointer = CONSTITUTION.POINTER
    expect(pointer).toContain("When you work under a grant, its prompt already inlines the task for that turn, so you normally don't need to read state files separately.")
    expect(pointer).not.toContain("The session prompt already inlines the task for this turn")
  })

  test("the reference conventions' digest (re-pinned at plans/0327 B3) and the assist rule's stay byte-identical (sha256 over the constant)", () => {
    // plans/0320's docket: the assist rule was true under pull as written.
    // The test principle left with plans/0321 B3; the reference conventions
    // changed by that ruling alone (the `S<nn>/` storage clause and the test
    // handover's document name out — the retired channel's teachings), and
    // the digest is re-pinned here with the ruling.
    const sha = (text: string) => createHash("sha256").update(text).digest("hex").slice(0, 16)
    expect(sha(CONSTITUTION.REFS_SPEC)).toBe("ccce58c7b35055db")
    expect(sha(GUIDANCE.ASSIST_RULE)).toBe("7af25efaed5ced61")
  })

  test("no state text points at the unreachable scaffold print; the planning input is the person's own commit", () => {
    // `plan --scaffold`, `plan --round` and `plan --phase` left with their
    // command (plans/0283); the daemon's plan operation takes `input` alone.
    for (const state of [GUIDANCE.ANALYSIS_STATE, GUIDANCE.ANALYSIS_STATE_PHASED]) expect(state).not.toContain("--scaffold")
    const manualPhase = renderAgentsBlock({ guidance: { kind: "phase", phase: "R-01.P01", inputPath: "docs/R-01/P01-implement/plan-input.md", scaffold: "s", manual: true } })
    const phasedPhase = renderAgentsBlock({ guidance: { kind: "phase", phase: "R-01.P01", inputPath: "docs/R-01/P01-implement/plan-input.md", scaffold: "s", manual: false } })
    expect(phasedPhase).toContain("commit it before the construction runs")
    expect(manualPhase).toContain("commit it once it holds the person's intent")
    expect(phasedPhase).not.toContain("the driver commits it unchanged")
    expect(manualPhase).not.toContain("the driver commits it unchanged")
  })

})

// The retired test channel (plans/0321 B3, on plans/0320 (a)'s docket — the
// maintainer's word at B0: retire): the three keys (`testByDriver`,
// `handoverTest`, `acceptanceGate`), the block's test principle, the
// `test-protocol` partial and the test handover's document left the live
// surfaces in one lockstep. 0072 §4 names its trigger — any edit to a
// carrier reruns the audit's contradiction case — and this change's case is
// made mechanical: no carrier and no block constant names the channel, so
// its resurrection is the ratchet's failure, not a reader's recollection.
describe("the retired test channel (plans/0321 B3)", () => {
  // The channel's names, as a carrier would teach them: the flags, the
  // marker protocol, the handover document, the block's principle and the
  // render keys that keyed its arms.
  const NAMES = [
    "testByDriver",
    "handoverTest",
    "acceptanceGate",
    "--test-by-driver",
    "--handover-test",
    "tmp/test.sh",
    "testhandoff",
    "Test principle:",
    "test-protocol",
    "{{#if testByDriver}}",
    "{{#if handoverTest}}",
    "{{testHandoffFile}}",
    "test-handover",
  ]

  test("no carrier names the channel", () => {
    const sites: string[] = []
    for (const [file, text] of Object.entries(texts)) {
      for (const name of NAMES) if (text.includes(name)) sites.push(`templates/${file}: ${name}`)
    }
    expect(sites.join("\n")).toBe("")
  })

  test("no Markdown file under templates/ names the channel — the bundles and the README included", () => {
    // 0072's carriers are three directories; a bundle's own documents and
    // the templates README sit outside them and are read by people and by
    // the materializer alike, so the retired channel's names are refused
    // there too (measured clean at the landing; this pin holds it).
    const files: string[] = []
    const walk = (dir: string): void => {
      for (const name of readdirSync(dir).sort()) {
        const p = join(dir, name)
        if (statSync(p).isDirectory()) walk(p)
        else if (/\.md$/.test(name)) files.push(relative(TEMPLATES, p).replaceAll("\\", "/"))
      }
    }
    walk(TEMPLATES)
    const sites: string[] = []
    for (const file of files) {
      const text = readFileSync(join(TEMPLATES, file), "utf8")
      for (const name of NAMES) if (text.includes(name)) sites.push(`templates/${file}: ${name}`)
    }
    // The walk covers more than the three carrier directories (the bundles'
    // documents and the README among them), so the scan is not the one above.
    expect(files.length).toBeGreaterThan(Object.keys(texts).length)
    expect(sites.join("\n")).toBe("")
  })

  test("the block is four paragraphs and none names the channel; the renderers take no switch", () => {
    expect(Object.keys(CONSTITUTION)).toEqual(["POINTER", "COMMIT_PRINCIPLE", "SUMMARY_PRINCIPLE", "REFS_SPEC"])
    for (const constant of [...Object.values(CONSTITUTION), GUIDANCE.DRIVER_PRIMER, GUIDANCE.ASSIST_RULE, GUIDANCE.ANALYSIS_STATE, GUIDANCE.ANALYSIS_STATE_PHASED]) {
      for (const name of NAMES) expect(constant.includes(name), name).toBe(false)
    }
    expect(renderConstitutionPreamble().split("\n\n")).toHaveLength(4)
    // The block does not vary with any config: a stored floor, a guidance
    // aside, renders the same constitution.
    expect(renderAgentsBlock({ guidance: { kind: "analysis", manual: true } })).toContain(renderConstitutionPreamble())
  })

  test("the primer drops the subtask sentence and keeps the acceptance sentence — the gate is the phase type's own", () => {
    const primer = GUIDANCE.DRIVER_PRIMER
    expect(primer).not.toContain("decompose into subtasks")
    expect(primer).not.toContain("S<nn>")
    // Measured at the landing: the sentence says "where the phase type
    // declares one", and the executor honors a type's own `Gate:` list
    // (phaseGates, src/executor-steps.ts) — it names no config key.
    expect(primer).toContain("gates hold for the person's mark where the phase type declares one (`Clarified: yes` on a survey, `Accepted: yes` on acceptance, a `Result: PASS|FAIL` verdict)")
  })

  test("the conventions: the pointer names no checklist and the storage clause no S<nn>/; the names with a standing grammar stay", () => {
    const pointer = CONSTITUTION.POINTER
    expect(pointer).not.toContain("subtasks.md")
    expect(pointer).toContain("A task's own documents hold its full content and progress — `docs/T-NNN/todo.md` (goal, scope, acceptance): reread them")
    // The driver-exclusive rule over the subtask level stays: the state-file
    // grammar stands (the fence, the status count, close's refusal — plans/
    // 0325 D5 holds it with 0256 stage 6).
    expect(pointer).toContain("renames of phases, tasks and subtasks and the ticks in their indexes are made by DRIVER alone")
    const refs = CONSTITUTION.REFS_SPEC
    expect(refs).not.toContain("S<2-digit-seq>")
    expect(refs).not.toContain("subtask artifacts")
    // The storage list keeps locating the files a standing grammar reads.
    expect(refs).toContain("`context`/`subtasks`/`report`/`gaps`/`handoff`/`testplan.md`, and the test-lane receipts `testhands/<lane id>.md`); each round has one round directory")
  })
})
