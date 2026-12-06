// The composition census (plans/0319 Stage A1; plans/0322): every live
// prompt surface — whole, wrapup, fix, phase-handover,
// formulate-synthesize, park-release, digest-index, close-audit, the
// formulation floor, the AGENTS.md block — rendered over every built-in
// combination: the default pack and each shipped bundle's pack, each under
// the modes a project may select, for every phase type the materialized
// project carries. Per render the census records which layer sections bound
// and under which context keys, flags a variable the context does not
// supply and a tag left in an output, and pins the inventory as a
// committed file (test/golden/composition-census.inventory.json;
// regenerate with UPDATE_GOLDEN=1 — a diff there is a composition change
// and is reviewed as one).
//
// How it sees inside a render: the engine's own walk reports what it read
// (observeRenders, src/template.ts) — the assembly points see the context
// they pass, never the reads. A layer section is identified by its content
// (the pack/mode/type-file text the engine was handed), never by a label
// the caller volunteers; a section that reaches an output as data — the
// charter through {{charters}}, a todo's Acceptance — is found by its text
// in the output and recorded apart from the engine-bound ones. The
// renderers mirror the executor's call shapes (each cites its call site);
// the path witnesses (test/composition-census-paths.test.ts) hold each
// mirror to the production derivation over a real project, through the
// `witnesses` ids this test pins.
import { afterAll, beforeAll, describe, expect, test } from "bun:test"
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { CONSTITUTION, GUIDANCE, renderAgentsBlock, type Guidance } from "../src/agents-block"
import { renderCloseAuditBody } from "../src/close-audit"
import { ASSURANCE_DOC, taskDocPaths } from "../src/docpaths"
import { CLARIFIED_MARK } from "../src/document/roles"
import { FORK, RECOMMEND, RELEASE_HEADING, ROADMAP_HEADING, ROADMAP_MODE, ROUND_CLOSE_HEADING, SETTLED, roadmapExample } from "../src/document/round-grammar"
import { formulationAcceptance } from "../src/formulate"
import { synthesisSources, synthesizePromptText } from "../src/formulate-synthesis"
import { parseGuaranteeAsserts, resolvedVerifyPlan, verifyPlanCharterText } from "../src/intent/guarantees"
import { loadIntents } from "../src/intent/load"
import { DEFAULT_INTENT } from "../src/intent/types"
import { renderDigestIndex } from "../src/knowledge"
import { type ModeSpec } from "../src/mode"
import { planInputPath } from "../src/plan-input"
import { forkLines, forksWithoutRecommend, phaseHandoverDoc, phaseTitle, type PhaseUnit } from "../src/phases"
import { type PhaseTypeEntry } from "../src/phases/registry"
import { existingTaskList, planDutyText, renderFormulationTodo } from "../src/prompt-plan"
import { renderFix, renderParkRelease, renderPhaseHandover, renderWhole, renderWrapup } from "../src/prompt"
import { promptSlots } from "../src/prompt-slots"
import { roadmapRounds } from "../src/roadmap"
import { parsePartials } from "../src/template"
import { promptViews, taskStatePaths } from "../src/tasks"
import { planOf } from "./fixtures/units"
import { DELTA, DELTA_HEADING, DUE, WITNESSED, combo, contexts, eventRow, hasCharter, leftoverTags, rowKeyId, rowKey, signature, traced, type Combo, type EventRow, type EventSig } from "./helpers/census"

const UPDATE = process.env.UPDATE_GOLDEN === "1"
const INVENTORY = join(import.meta.dir, "golden", "composition-census.inventory.json")

test("declared template slots name keys their shipped consumers read (0319 D1)", () => {
  const dir = join(import.meta.dir, "..", "templates", "prompts")
  const read = (name: string) => readFileSync(join(dir, name), "utf8")
  const partials = parsePartials(read("_partials.md"))
  for (const { consumers } of Object.values(promptSlots)) {
    for (const consumer of consumers) {
      if (consumer.includes(" / ")) continue
      const [surface, key] = consumer.split(".")
      const text = surface!.startsWith("partial/") ? partials[surface!.slice("partial/".length)]! : read(`${surface}.md`)
      const keys = [...text.matchAll(/\{\{\s*(?:#if\s+|\^\s*)?(\w+)\s*\}\}/g)].map((match) => match[1])
      expect(keys, consumer).toContain(key)
    }
  }
})

test("round grammar in preparation and shipped policy agrees with the document readers (0319 D6)", () => {
  const analysis = renderAgentsBlock({ guidance: { kind: "analysis", manual: false } })
  const round = renderAgentsBlock({ guidance: { kind: "round", round: "R-05", manual: false, open: true } })
  for (const literal of [ROADMAP_HEADING, roadmapExample(), ROADMAP_MODE, FORK, RECOMMEND, CLARIFIED_MARK]) {
    expect(analysis).toContain(`\`${literal}\``)
  }
  expect(round).toContain(`\`${ROUND_CLOSE_HEADING}\``)
  expect(roadmapRounds(roadmapExample("R-05", "implement", "migrate"))).toMatchObject([{ round: 5, phases: "implement", mode: "migrate" }])

  const fork = `- ${FORK} Choose the scope. ${RECOMMEND} Keep the current boundary.`
  expect(forkLines(fork)).toEqual([fork])
  expect(forksWithoutRecommend(fork)).toBe(0)

  const root = join(import.meta.dir, "..", "templates", "bundles")
  for (const name of readdirSync(root).sort()) {
    const survey = readFileSync(join(root, name, "phases", "survey.md"), "utf8")
    for (const literal of [FORK, RECOMMEND, SETTLED, CLARIFIED_MARK.split(" ")[0]!, RELEASE_HEADING]) {
      expect(survey, name).toContain(`\`${literal}\``)
    }
    const pack = readFileSync(join(root, name, "intents", `${name}.md`), "utf8")
    expect(pack, name).toContain(ASSURANCE_DOC)
  }
})

// —— the matrix's fixed inputs ——

// The task every execution surface renders: one task done before it, one
// pending after it. The done list and the task block are data — the unit
// layer — and stay fixed while the layers around them vary.
const NOTATION = `## T-001: build the schema [done]
Modeling.

## T-002: implement the migration [pending]
Write the migration script.

## T-003: write the API [pending]
REST endpoints.
`
const PLAN = planOf(NOTATION, "/repo")
const TASK = PLAN.tasks[1]!
const DOCS = taskDocPaths(TASK.id)
const VIEWS = promptViews(PLAN, TASK)

// The unit the synthesize grant is claimed by (the phase's standing
// formulation unit) — its pending todo is the reply path the brief names
// (plans/0347 D1), a fixed input like the task above.
const SYNTHESIS_UNIT = "T-004"

// The plan the ledger variant renders over: a verify grant over a
// formulation unit — the only unit whose todo carries an obligations ledger
// — finds every planned unit pending (a phase's planned tasks cannot run
// while its formulation unit stands), so its done list is empty. The same
// task, the same fixed inputs; the unit layer's one other shape.
const NOTATION_PENDING = `## T-001: build the schema [pending]
Modeling.

## T-002: implement the migration [pending]
Write the migration script.

## T-003: write the API [pending]
REST endpoints.
`
const PENDING = planOf(NOTATION_PENDING, "/repo")
const PENDING_TASK = PENDING.tasks[1]!
const PENDING_VIEWS = promptViews(PENDING, PENDING_TASK)

const unitOf = (entry: PhaseTypeEntry): PhaseUnit => ({ round: "R-01", id: "P02", type: entry.type, entry, dir: `docs/R-01/P02-${entry.type}` })
const phaseOf = (entry: PhaseTypeEntry) => ({ id: "R-01.P02", entry })

// The canonical floor input — readFormulationBaseInput's input1
// (src/executor-steps.ts:752-768) with every optional round input present,
// so the row shows the most a floor can bind.
function floorInput(c: Combo, entry: PhaseTypeEntry, mode: ModeSpec) {
  const unit = unitOf(entry)
  return {
    phase: entry,
    phaseId: "R-01.P02",
    taskIndex: `${unit.dir}/tasks.md`,
    numberStart: 4,
    existingTasks: existingTaskList([{ id: "T-003", title: "A task already listed", status: "pending" }]),
    brief: "The project brief (fixed input).",
    round: "# Round R-01\n\n## Goal\n\nThe round's goal (fixed input).",
    analysis: "## Analysis\n\nThe approved analysis (fixed input).",
    input: "The planning input (fixed input).",
    inputPath: planInputPath(unit),
    handovers: "### Prior phase (docs/R-01/P01-prior/handover.md)\n\nThe prior phase's handover (fixed input).",
    prevRound: "The prior round's conclusions (fixed input).",
    mode,
    trimmedPhases: false,
    delta: DELTA,
    charter: formulationAcceptance(c.facts, entry),
  }
}

// The obligations ledger a synthesized formulation todo carries (plans/0097
// D8) — the verify grant's per-row input: one canonical row of the ledger
// grammar, the unit layer's fixed input like the task.
const LEDGER = "- O-01 | phase duties | \"The canonical obligation (fixed input).\" | a task that delivers it"

// The unit facts and shapes a surface renders under besides its serial
// route — each its own row. The doc lane's fact (plans/0099 D11) on the
// execute and the verify renders. A phase's standing formulation unit: the
// execute-shaped render over it — the formulate grant's own brief in a fresh
// phase, and the execute step every follow-up over the unit renders and
// discards — and the verify render over it when its todo carries an
// obligations ledger (plans/0097 D8); both find every planned unit pending
// (the all-pending plan above). A formulation unit declares no `Touches:`,
// so the lane and the standing shapes never meet. All fed under the executor
// (plans/0319 Stage A2); the proxy-answer list the push wrap-up also fed has
// no producer there and is no variant.
type Fact = { docLane?: true; standing?: true; ledger?: true }
type Scope = { c: Combo; entry: PhaseTypeEntry; mode: ModeSpec } & Fact
const FACTS: Record<string, Fact[]> = {
  whole: [{}, { docLane: true }, { standing: true }],
  wrapup: [{}, { docLane: true }, { ledger: true }],
}

// The per-type surfaces, each rendered the way its production call site
// renders it. `reaches` says which phase types the surface can be claimed
// for; an unreachable (type, surface) pair gets no row.
const SURFACES: Record<string, { reaches: (entry: PhaseTypeEntry) => boolean; render: (s: Scope) => string }> = {
  // The execute, formulate and audit grants: renderWhole over the claimed
  // unit (src/executor-steps.ts:263, 302, 320 — one option shape, three
  // sites). A taskless phase has no task unit to claim. The doc-lane fact
  // reaches the execute site alone — the formulation and the close-audit
  // unit declare no `Touches:`, never a doc lane.
  whole: {
    reaches: (entry) => entry.hasTasks,
    render: ({ c, entry, mode, docLane, standing }) =>
      renderWhole(c.facts, standing ? PENDING_VIEWS.plan : VIEWS.plan, standing ? PENDING_VIEWS.task : VIEWS.task, DOCS, { phase: phaseOf(entry), mode, continuation: false, docLane }),
  },
  // The verify grant (src/executor-steps.ts:975-989): the landed share's
  // commit range; the doc lane's fact over a documentation-scoped unit and
  // the ledger over a ledger-bearing formulation unit — that one over the
  // all-pending plan its derivation finds.
  wrapup: {
    reaches: (entry) => entry.hasTasks,
    render: ({ c, entry, mode, docLane, ledger }) =>
      renderWrapup(c.facts, ledger ? PENDING_VIEWS.plan : VIEWS.plan, ledger ? PENDING_VIEWS.task : VIEWS.task, DOCS, {
        mode,
        phase: phaseOf(entry),
        commitRange: "a1b2c3d..e4f5a6b",
        ...(docLane ? { docLane: true } : {}),
        ...(ledger ? { ledger: LEDGER } : {}),
      }),
  },
  // The fix grant (src/executor-steps.ts:964-968): the mode's exec notes
  // ride the template's mode block (plans/0319 Stage A2); no doc-lane
  // clause — the push path fed that fact to whole and wrapup alone.
  fix: {
    reaches: (entry) => entry.hasTasks,
    render: ({ c, entry, mode }) => renderFix(c.facts, VIEWS.plan, VIEWS.task, DOCS, { mode, phase: phaseOf(entry), continuation: false }),
  },
  // The distill grant (src/executor-steps.ts:374-380): the next phase's
  // title and the phase's closed tasks; no acceptance draft under pull.
  "phase-handover": {
    reaches: () => true,
    render: ({ c, entry }) =>
      renderPhaseHandover(c.facts, {
        phase: entry,
        handover: phaseHandoverDoc(unitOf(entry)),
        next: phaseTitle({ ...unitOf(entry), id: "P03" }),
        closedTasks: [{ id: "T-001", title: "A closed task", reason: "superseded (fixed input)" }],
      }),
  },
  // The synthesize grant (src/executor-steps.ts:247-264 over the assembly
  // of :646-733): the resolved charter, the duty paragraph under the
  // phase's name alone, the evidential sources, and the reply path — the
  // granted unit's pending todo, constructed as the grant constructs it
  // (plans/0347 D1). A pack without a charter for the phase never derives
  // the grant.
  "formulate-synthesize": {
    reaches: (entry) => entry.hasTasks,
    render: ({ c, entry }) => {
      const charters = verifyPlanCharterText(resolvedVerifyPlan(c.facts.pack, entry))!
      const sources = synthesisSources({
        brief: "The project brief (fixed input).",
        roundPath: "docs/R-01/round.md",
        round: "The round brief (fixed input).",
        analysis: "The approved analysis (fixed input).",
        humanGated: entry.gates.includes("human"),
        planInput: { path: planInputPath(unitOf(entry)), text: "The planning input (fixed input)." },
        handoverDocs: [{ path: "docs/R-01/P01-prior/handover.md", text: "The prior phase's handover (fixed input)." }],
        prevRound: "The prior round's conclusions (fixed input).",
      })
      return synthesizePromptText(c.facts, {
        charters,
        duties: planDutyText(c.facts, entry),
        sources: sources.sources,
        missing: sources.missing,
        entry,
        replyPath: taskStatePaths(SYNTHESIS_UNIT).pending,
      })
    },
  },
  // The formulation floor — the pull path's one planning document, the
  // transfer operation's construction (src/transfer.ts:289, 296 over
  // src/executor-steps.ts:769): the canonical input with its measured
  // delta dropped exactly where the floor render drops it.
  "formulation-floor": {
    reaches: (entry) => entry.hasTasks,
    render: ({ c, entry, mode }) => {
      const todo = renderFormulationTodo(c.facts, { ...floorInput(c, entry, mode), delta: undefined })
      return [todo.goal, "", "## Scope", "", todo.scope, "", "## Acceptance", "", todo.acceptance].join("\n")
    },
  },
}

// The close-audit unit's task body (src/close-audit.ts:183-212): the
// template rendered into a task document.
function closeAuditBody(c: Combo, delta: string | undefined): string {
  const body = renderCloseAuditBody({ round: 1, taskId: "T-004", rows: DUE, ...(delta !== undefined ? { delta } : {}) }, c.facts.pack, "m")
  return [body.goal, body.scope, body.acceptance].join("\n\n")
}

// The surfaces no layer reaches through the engine: fed by data alone (the
// blocker's end, the digest figures, the due rows), each rendered under
// every combination — the single row claims the invariance the renders
// prove.
const INVARIANTS: Record<string, Record<string, (c: Combo) => string>> = {
  // The park's release note (src/task-handoff.ts:66-78 over
  // src/prompt.ts:573-584), appended to a resumed unit's execute prompt.
  "park-release": {
    "no-merged-files": (c) => renderParkRelease(c.facts, { blocker: "T-001", ended: "completed", files: [], handoffFile: DOCS.handoff, more: 0 }),
    "merged-files": (c) => renderParkRelease(c.facts, { blocker: "T-001", ended: "closed without completing (superseded)", files: ["src/shared.ts", "src/other.ts"], handoffFile: DOCS.handoff, more: 2 }),
  },
  // The capped digest's index form (src/knowledge.ts).
  "digest-index": {
    capped: (c) => renderDigestIndex([{ file: "docs/R-01/P02-implement/handover.md", tokens: 21_400 }], { total: 48_300, cap: 16_000 }, c.facts.pack, "m"),
  },
  "close-audit": {
    plain: (c) => closeAuditBody(c, undefined),
    "with-delta": (c) => closeAuditBody(c, DELTA),
  },
}

// The AGENTS.md block joins its preparation slots without template evaluation.
// The census records the layer
// sections whose text it carries, each found by content. The phase state's
// scaffold is the active pack's `## planning-input` (src/transfer.ts:745-
// 752); the other states are the same under every pack.
const BLOCK_STATES: Array<[string, (scaffold: string) => Guidance | undefined]> = [
  ["constitution", () => undefined],
  ["analysis-manual", () => ({ kind: "analysis", manual: true })],
  ["analysis-phased", () => ({ kind: "analysis", manual: false })],
  ["round-open", () => ({ kind: "round", round: "R-05", manual: false, open: true })],
  ["round-phased", () => ({ kind: "round", round: "R-05", manual: false })],
  ["round-manual", () => ({ kind: "round", round: "R-05", manual: true })],
  ["phase-manual", (scaffold) => ({ kind: "phase", phase: "R-01.P02", inputPath: "docs/R-01/P02-implement/plan-input.md", scaffold, manual: true })],
  ["phase-phased", (scaffold) => ({ kind: "phase", phase: "R-01.P02", inputPath: "docs/R-01/P02-implement/plan-input.md", scaffold, manual: false })],
]
const BLOCK_CONSTANTS: Record<string, string> = { ...CONSTITUTION, ...GUIDANCE }

// —— the inventory ——

type Key = { type?: string; shape?: string } & Fact
type Row = Key & { pack: string; [name: string]: unknown }
type Inventory = {
  combinations: Array<{ pack: string; modes: string[]; types: string[]; stamped: string[] }>
  // The carried identities (plans/0319 Stage B3, plans/0336): per pack, the
  // composition identity over its bound (layer, identity) pairs and the
  // per-layer digests beneath it — the content ratchet beside the
  // structure rows (a wording change moves these; a re-composition does
  // not).
  identities: Record<string, { composition: string; layers: Record<string, string> }>
  sources: Record<string, string[]>
  contexts: Record<string, string[]>
  surfaces: Record<string, Row[]>
  // Each witnessed composition's id — the key the path witnesses hold
  // their production derivations to.
  witnesses: Record<string, string>
  // The canonical inputs — the key sets the path witnesses hold the
  // production derivations to.
  inputs: Record<string, string[]>
  unbound: Record<string, string[]>
  summary: Record<string, number>
}

const ROW_KEYS = ["pack", "type", "shape", "docLane", "standing", "ledger", "modes", "packs", "refused", "events", "data", "sources", "deltaBlock", "leftover"]
const rowLine = (row: Row) => `{${ROW_KEYS.filter((key) => key in row).map((key) => `${JSON.stringify(key)}:${JSON.stringify(row[key])}`).join(",")}}`

// One record per line, so a composition change reads as a line diff.
function inventoryText(inv: Inventory): string {
  const lines: string[] = ["{"]
  const block = (title: string, entries: Array<[string, unknown]>) => {
    lines.push(`  "${title}": {`)
    entries.forEach(([key, value], i) => lines.push(`    ${JSON.stringify(key)}: ${JSON.stringify(value)}${i < entries.length - 1 ? "," : ""}`))
    lines.push(`  },`)
  }
  lines.push(`  "combinations": [`)
  inv.combinations.forEach((c, i) => lines.push(`    ${JSON.stringify(c)}${i < inv.combinations.length - 1 ? "," : ""}`))
  lines.push(`  ],`)
  block("identities", Object.entries(inv.identities).map(([pack, identity]) => [pack, { composition: identity.composition, layers: Object.fromEntries(Object.entries(identity.layers).sort(([a], [b]) => a.localeCompare(b))) }]))
  block("sources", Object.entries(inv.sources))
  block("contexts", Object.entries(inv.contexts))
  lines.push(`  "surfaces": {`)
  Object.entries(inv.surfaces).forEach(([surface, rows], i, all) => {
    lines.push(`    ${JSON.stringify(surface)}: [`)
    rows.forEach((row, j) => lines.push(`      ${rowLine(row)}${j < rows.length - 1 ? "," : ""}`))
    lines.push(`    ]${i < all.length - 1 ? "," : ""}`)
  })
  lines.push(`  },`)
  block("witnesses", Object.entries(inv.witnesses))
  block("inputs", Object.entries(inv.inputs))
  block("unbound", Object.entries(inv.unbound))
  lines.push(`  "summary": ${JSON.stringify(inv.summary, null, 4).replaceAll("\n", "\n  ")}`, "}")
  return `${lines.join("\n")}\n`
}

describe("the composition census (plans/0319 Stage A1; plans/0322)", () => {
  const combos: Combo[] = []
  const dirs: string[] = []
  // surface → merge key → row. The merge key carries what the row elides:
  // the mode-agnostic events (modes share a row), the pack (the data-fed
  // surfaces and the pack-invariant block states share a row).
  const buckets = new Map<string, Map<string, Row>>()
  const bound = new Set<string>() // `${pack}|${src}` — rendered through the engine
  const dataBound = new Set<string>() // `${pack}|${src}` — carried as text in an output
  const tally = { renders: 0, refused: 0, unsupplied: 0, leftover: 0, unidentified: 0 }
  // Every engine render with its output and events — the data-bound pass
  // reads them once the engine-bound set is complete.
  const rendered: Array<{ c: Combo; output: string; events: EventSig[]; row: Row }> = []
  const witnesses: Record<string, string> = {}

  // Add one render to its row: the modes (or packs) that produced the same
  // composition share it.
  const addRow = (surface: string, mergeKey: unknown[], row: Row, underKey: "modes" | "packs", under: string): Row => {
    const bucket = buckets.get(surface) ?? new Map<string, Row>()
    const id = JSON.stringify(mergeKey)
    const existing = bucket.get(id)
    if (existing) (existing[underKey] as string[]).push(under)
    else bucket.set(id, { ...row, [underKey]: [under] })
    buckets.set(surface, bucket)
    return existing ?? bucket.get(id)!
  }
  // One engine-rendered surface: the events, the flags, the engine-bound
  // sections.
  const censusRender = async (c: Combo, render: () => string) => {
    const tracedRender = await traced(render)
    tally.renders++
    const events = signature(c, tracedRender.events)
    tally.unsupplied += events.reduce((sum, sig) => sum + sig.unsupplied.length, 0)
    tally.unidentified += events.filter((sig) => sig.src === "text:unidentified").length
    const leftover = tracedRender.output === undefined ? [] : leftoverTags(tracedRender.output)
    tally.leftover += leftover.length
    for (const sig of events) for (const src of [sig.src, ...sig.partials]) bound.add(`${c.pack}|${src}`)
    return { ...tracedRender, events, leftover }
  }

  beforeAll(async () => {
    // The census projects carry only the shipped bundle content.
    const bundles = readdirSync(join(import.meta.dir, "..", "templates", "bundles")).sort()
    for (const name of [DEFAULT_INTENT, ...bundles]) {
      const c = await combo(name)
      combos.push(c)
      if (c.dir !== undefined) dirs.push(c.dir)
    }
  })
  afterAll(() => {
    for (const dir of dirs) rmSync(dir, { recursive: true, force: true })
  })

  test("every live surface over every built-in combination — the inventory", async () => {
    for (const c of combos) {
      for (const entry of c.types) {
        for (const modeName of Object.keys(c.modes).sort()) {
          for (const [surface, spec] of Object.entries(SURFACES)) {
            // The synthesize grant derives only where a charter resolves.
            if (!spec.reaches(entry) || (surface === "formulate-synthesize" && !hasCharter(c, entry))) continue
            // Each unit fact the surface renders under beside its serial
            // route — its own row, under the fact the executor feeds.
            for (const fact of FACTS[surface] ?? [{}]) {
              const scope: Scope = { c, entry, mode: c.modes[modeName]!, ...fact }
              const { output, refusal, events, leftover } = await censusRender(c, () => spec.render(scope))
              const key: Key = { type: entry.type, ...fact }
              if (refusal !== undefined) {
                // The pack's own asserts refused the composition: recorded as
                // an outcome, with the calls that preceded the refusal.
                tally.refused++
                addRow(surface, [c.pack, entry.type, fact, "refused", rowKey(events), refusal], { pack: c.pack, ...key, refused: refusal, events: events.map(eventRow) }, "modes", modeName)
                continue
              }
              const row = addRow(
                surface,
                [c.pack, entry.type, fact, rowKey(events)],
                { pack: c.pack, ...key, events: events.map(eventRow), ...(surface === "formulation-floor" ? { deltaBlock: output!.includes(DELTA_HEADING) } : {}), ...(leftover.length ? { leftover } : {}) },
                "modes",
                modeName,
              )
              const witnessed = `${surface}|${c.pack}|${entry.type}${fact.docLane ? "|doc-lane" : fact.ledger ? "|ledger" : fact.standing ? "|standing" : ""}`
              if (WITNESSED.includes(witnessed)) witnesses[witnessed] = rowKeyId(rowKey(events))
              rendered.push({ c, output: output!, events, row })
            }
          }
        }
      }
      for (const [surface, shapes] of Object.entries(INVARIANTS)) {
        for (const [shape, render] of Object.entries(shapes)) {
          const { output, refusal, events, leftover } = await censusRender(c, () => render(c))
          if (refusal !== undefined) tally.refused++
          const row = addRow(
            surface,
            [shape, refusal ?? JSON.stringify(events)],
            { pack: "*", shape, ...(refusal !== undefined ? { refused: refusal } : { events: events.map(eventRow) }), ...(leftover.length ? { leftover } : {}) },
            "packs",
            c.pack,
          )
          if (output !== undefined) rendered.push({ c, output, events, row })
        }
      }
      const scaffold = promptSlots.planningInputScaffold.bind(loadIntents(c.dir), c.pack)
      for (const [state, make] of BLOCK_STATES) {
        const guidance = make(scaffold)
        const block = await traced(() => renderAgentsBlock(guidance ? { guidance } : {}))
        tally.renders++
        if (block.events.length !== 0) throw new Error(`the AGENTS.md block rendered through the engine (${c.pack}/${state}) — its exit moved; the census reads it as an engine surface`)
        // The sections the block carries, each found by its content: the
        // constitution and guidance constants, then the pack's sections.
        const carried = (candidates: Record<string, string>, prefix: string) => Object.entries(candidates).filter(([, text]) => block.output!.includes(text)).map(([name]) => `${prefix}/${name}`)
        const sources = [...carried(BLOCK_CONSTANTS, "frame:block"), ...[...c.index].filter(([text]) => block.output!.includes(text)).map(([, ids]) => ids.join("|"))]
        for (const src of sources) if (!src.startsWith("frame:block/")) dataBound.add(`${c.pack}|${src}`)
        const leftover = leftoverTags(block.output!)
        tally.leftover += leftover.length
        // The block varies by pack through the phase state's scaffold alone
        // (and by no config since plans/0321 B3 — the test principle's
        // switch left with the refused opt-ins).
        const packScoped = state.startsWith("phase")
        addRow(
          "agents-block",
          [packScoped ? c.pack : "", state, packScoped ? "" : JSON.stringify(sources)],
          { pack: packScoped ? c.pack : "*", shape: state, sources, ...(leftover.length ? { leftover } : {}) },
          "packs",
          c.pack,
        )
      }
    }

    // A pack's `### asserts` reaches no output by design: the gate reads it
    // on every gated render (renderPrompt), so a pack that declares it has
    // bound it — never an unbound section.
    for (const c of combos) if (parseGuaranteeAsserts(c.facts.pack) !== undefined) bound.add(`${c.pack}|intent:pack/guarantees/asserts`)

    // The data-bound pass: a section the engine did not render in a render
    // but whose text stands in that render's output (the charter a
    // synthesize prompt and a todo's Acceptance carry verbatim).
    for (const { c, output, events, row } of rendered) {
      const engine = new Set(events.flatMap((sig) => [sig.src, ...sig.partials]))
      const data = [...c.index].filter(([text, ids]) => output.includes(text) && !ids.every((id) => engine.has(id))).flatMap(([, ids]) => ids).sort()
      for (const src of data) dataBound.add(`${c.pack}|${src}`)
      if (data.length) row.data = data
    }

    // The rows' order: the combination's, then the phase type's, the
    // shape's (as text), then the row's own flags.
    const packRank = (pack: string) => (pack === "*" ? combos.length : combos.findIndex((c) => c.pack === pack))
    const rank = (row: Row) => [row.shape === undefined ? 0 : 1, packRank(row.pack), row.type === undefined ? -1 : combos[packRank(row.pack)].types.findIndex((entry) => entry.type === row.type)]
    const surfaces = Object.fromEntries(
      [...buckets].map(([surface, bucket]) => {
        const rows = [...bucket.values()]
        for (const row of rows) for (const key of ["modes", "packs"]) if (row[key] !== undefined) (row[key] as string[]).sort()
        rows.sort((a, b) => {
          const left = rank(a)
          const right = rank(b)
          for (let i = 0; i < left.length; i++) if (left[i] !== right[i]) return left[i]! - right[i]!
          return `${a.shape ?? ""}${Number(a.docLane ?? 0)}${Number(a.standing ?? 0)}${Number(a.ledger ?? 0)}`.localeCompare(`${b.shape ?? ""}${Number(b.docLane ?? 0)}${Number(b.standing ?? 0)}${Number(b.ledger ?? 0)}`)
        })
        return [surface, rows]
      }),
    )
    const unbound = Object.fromEntries(combos.map((c) => [c.pack, c.sources.filter((src) => !bound.has(`${c.pack}|${src}`) && !dataBound.has(`${c.pack}|${src}`))]))
    // The contexts the rows reference — never every shape the helper's map
    // ever saw. That map is module state, and the path witnesses share the
    // module when bun runs both suites in one worker: a witness rendering a
    // shape the matrix does not would otherwise join the inventory.
    const referenced = new Set(Object.values(surfaces).flatMap((rows) => rows.flatMap((row) => ((row.events as EventRow[] | undefined) ?? []).map((event) => event.ctx))))
    const inventory: Inventory = {
      combinations: combos.map((c) => ({ pack: c.pack, modes: Object.keys(c.modes).sort(), types: c.types.map((entry) => entry.type), stamped: c.stamped })),
      identities: Object.fromEntries(combos.map((c) => [c.pack, c.identity])),
      sources: Object.fromEntries(combos.map((c) => [c.pack, c.sources])),
      contexts: Object.fromEntries([...contexts].filter(([id]) => referenced.has(id)).sort(([a], [b]) => a.localeCompare(b))),
      surfaces,
      witnesses,
      inputs: { "formulation-floor": Object.keys(floorInput(combos[0]!, combos[0]!.types[0]!, Object.values(combos[0]!.modes)[0]!)) },
      unbound,
      summary: {
        renders: tally.renders,
        rows: Object.values(surfaces).reduce((sum, rows) => sum + rows.length, 0),
        refusedRenders: tally.refused,
        unsuppliedReads: tally.unsupplied,
        leftoverTags: tally.leftover,
        unidentifiedTexts: tally.unidentified,
        unboundSections: Object.values(unbound).reduce((sum, srcs) => sum + srcs.length, 0),
      },
    }
    // Every witnessed composition was rendered.
    expect(Object.keys(witnesses).sort()).toEqual([...WITNESSED].sort())
    // The two flags that must stay at zero say so in a failure of their own.
    expect(tally.leftover, "a tag left in a composed output").toBe(0)
    expect(tally.unidentified, "a text no combination's index names").toBe(0)
    const text = inventoryText(inventory)
    if (UPDATE) {
      mkdirSync(join(import.meta.dir, "golden"), { recursive: true })
      writeFileSync(INVENTORY, text)
      return
    }
    if (!existsSync(INVENTORY)) throw new Error(`inventory missing: ${INVENTORY} (regenerate with UPDATE_GOLDEN=1)`)
    expect(text).toBe(readFileSync(INVENTORY, "utf8"))
  })
})
