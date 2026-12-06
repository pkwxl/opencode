// Prompt-template loading and rendering (copy separated from logic). All
// session prompts live as file templates: built-ins under templates/prompts/
// (embedded into the binary at compile time via `with { type: "file" }`;
// readFileSync resolves the embedded paths in the compiled artifact as well);
// same-named .md files in the target directory's .opencode/auto/prompts/
// override them (_partials.md merges shared partials per section); shells may
// additionally register templates via registerTemplate and individual partial
// sections via registerPartial (the shell extension points after the physical
// package split). Overrides of protocol-sensitive templates/partial sections
// are validated at load time for their tier-1 markers, so an override cannot
// silently drop the anchors the driver parses session output against (the
// two-tier marker model is documented above PROTOCOL_MARKERS).
//
// Template syntax (deliberately minimal; list-shaped data is pre-joined into a
// string by the caller, no loops):
//   {{var}}             variable: a string replaces directly; boolean/undefined
//                       renders empty
//   {{#if x}}…{{/if}}   keep the block content when x is a non-empty string or
//                       true
//   {{^x}}…{{/if}}      the negation of the line above (keep when x is empty/
//                       false/undefined)
//   {{> name}}          shared partial (the `## name` section of _partials.md);
//                       when only whitespace precedes the tag, that whitespace
//                       becomes the partial's indent — alone on its line it
//                       applies to every line, inline it applies only from the
//                       second line on (the first line already carries the
//                       in-template prefix)
// A block/partial tag alone on its line swallows the whole line (standalone
// semantics), so conditional sections can be written without minding blank
// lines.
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import tplDecompose from "../templates/prompts/decompose.md" with { type: "file" }
import tplDecomposeA from "../templates/prompts/decompose-a.md" with { type: "file" }
import tplDecomposeD from "../templates/prompts/decompose-d.md" with { type: "file" }
import tplDecomposeK from "../templates/prompts/decompose-k.md" with { type: "file" }
import tplDecomposeM from "../templates/prompts/decompose-m.md" with { type: "file" }
import tplDecomposeT from "../templates/prompts/decompose-t.md" with { type: "file" }
import tplDecomposeV from "../templates/prompts/decompose-v.md" with { type: "file" }
import tplCloseAudit from "../templates/prompts/close-audit.md" with { type: "file" }
import tplDiagnose from "../templates/prompts/diagnose.md" with { type: "file" }
import tplDigestIndex from "../templates/prompts/digest-index.md" with { type: "file" }
import tplDryrun from "../templates/prompts/dryrun.md" with { type: "file" }
import tplFix from "../templates/prompts/fix.md" with { type: "file" }
import tplFormulateSynthesize from "../templates/prompts/formulate-synthesize.md" with { type: "file" }
import tplParkRelease from "../templates/prompts/park-release.md" with { type: "file" }
import tplPartials from "../templates/prompts/_partials.md" with { type: "file" }
import tplPlanVerify from "../templates/prompts/plan-verify.md" with { type: "file" }
import tplPhaseHandover from "../templates/prompts/phase-handover.md" with { type: "file" }
import tplWhole from "../templates/prompts/whole.md" with { type: "file" }
import tplWrapup from "../templates/prompts/wrapup.md" with { type: "file" }

// Template context: values are string (substitution), boolean (conditionals;
// true renders empty) or undefined.
export type Ctx = Record<string, string | boolean | undefined>

type Node =
  | { kind: "text"; text: string }
  | { kind: "var"; name: string }
  | { kind: "block"; name: string; negated: boolean; children: Node[] }
  | { kind: "partial"; name: string; indent: string; standalone: boolean }

// Built-in template registry: adding a built-in = add the file + one
// `with { type: "file" }` import and register it here (user customization /
// overrides go through the target directory's .opencode/auto/prompts/, no
// source change needed).
const embedded: Record<string, string> = {
  decompose: tplDecompose,
  "decompose-a": tplDecomposeA,
  "decompose-d": tplDecomposeD,
  "decompose-k": tplDecomposeK,
  "decompose-m": tplDecomposeM,
  "decompose-t": tplDecomposeT,
  "decompose-v": tplDecomposeV,
  // The close-audit unit's task body (plans/0244 D5): the due rows, the
  // measured delta and the audit artifact grammar (the findings document +
  // its `Result:` verdict) rendered into the todo the ordinary whole-task
  // session reads — the round's last task unit, constructed by the driver at
  // the close arms (src/close-audit.ts).
  "close-audit": tplCloseAudit,
  // The blockage diagnosis session (plans/0082 §4 D4/D5): the mode brief +
  // dossier prompt whose reply is the strictly parsed remediation plan.
  diagnose: tplDiagnose,
  "digest-index": tplDigestIndex,
  dryrun: tplDryrun,
  // The verification loop's fix session (plans/0083 D4): run-fix.md as driver
  // machinery — the gap list + the task document in, exactly the listed gaps
  // out, under the pack's repair discipline.
  fix: tplFix,
  // The formulation synthesis constructor session (plans/0097 D3): the
  // evidential sources in, the Sources brief + obligation ledger out between
  // strict delimiters.
  "formulate-synthesize": tplFormulateSynthesize,
  // The dependency park's release note (plans/0096 D7): the resumed task's
  // first dispatch carries it — the blocker's id, how it ended and the
  // re-merge surface (the blocker's changed paths ∩ the task's Touches:).
  "park-release": tplParkRelease,
  "plan-verify": tplPlanVerify,
  "phase-handover": tplPhaseHandover,
  whole: tplWhole,
  wrapup: tplWrapup,
  _partials: tplPartials,
}

// Former built-ins remain reserved. Project-only and shell-only names still
// follow the ordinary extension rules.
const RETIRED_TEMPLATES = new Set([
  "_mode-brief", "classify-error", "context-base", "default-check", "fanout",
  "final-task", "formulate-fidelity", "handoff-steer", "implement-plan",
  "infer-source", "knowledge", "number-recovery", "phase-append", "phase-plan",
  "prior-knowledge", "review", "review-fix", "split-rejected", "step-up",
  "stuck-hint", "subtask", "test-continue", "test-handover", "test-result",
  "test-wrapup", "understand", "usage-note-info", "usage-note-winddown",
  "verify-judge", "verify-script-gen",
])

// Protocol markers are two-tiered (M1.3, plans/0033; open question 3 of the
// root plan): tier-1 = driver-enforced protocol anchors (the strings the
// driver itself parses out of session output, or whose loss silently breaks
// the driver↔session contract) — an override missing any of them is rejected
// at load time as a usage error; tier-2 = intent content (quality bars,
// duties, governance) — marker-free by definition, it lives in intent packs
// and is never guarded here. Everything currently listed below is tier-1.
const PROTOCOL_MARKERS: Record<string, string[]> = {
  // The decompose family's full grammar (plans/0220 D1): the checklist format,
  // the context.md / todo.md artifact paths (M1.0 merged session, plans/0030),
  // the `Artifacts:` declaration token (declaredArtifacts in
  // document/spec.ts — an override dropping it teaches a decomposition whose
  // checklist parses to zero declared-output specs, silently removing every
  // per-subtask existence/shape check), and the scope file's two section
  // headings (SUBTASK_TODO_SECTIONS, the shape checker's anchors). The sets
  // are pinned to the parser's own grammar by test/template.test.ts.
  decompose: ["- [ ]", "context.md", "todo.md", "Artifacts:", "## Scope", "## Artifacts"],
  "decompose-a": ["- [ ]", "context.md", "todo.md", "Artifacts:", "## Scope", "## Artifacts"],
  "decompose-d": ["- [ ]", "context.md", "todo.md", "Artifacts:", "## Scope", "## Artifacts"],
  "decompose-k": ["- [ ]", "context.md", "todo.md", "Artifacts:", "## Scope", "## Artifacts"],
  "decompose-m": ["- [ ]", "context.md", "todo.md", "Artifacts:", "## Scope", "## Artifacts"],
  "decompose-t": ["- [ ]", "context.md", "todo.md", "Artifacts:", "## Scope", "## Artifacts"],
  "decompose-v": ["- [ ]", "context.md", "todo.md", "Artifacts:", "## Scope", "## Artifacts"],
  // The execution family's handover and split protocols (plans/0220 D2): the
  // status values are what handoffStatus (document/roles.ts) parses a handover
  // document by — an override teaching none sends a due session to the
  // handover wall with no protocol (the handover protocol retries once, then
  // blocks) — and {{handoffFile}} is the handover's write target.
  fix: ["{{taskBlock}}", "{{gapsFile}}", "Status: continue", "Status: done", "{{handoffFile}}"],
  // The whole-task session: every status handoffStatus parses (park is
  // whole's alone — the dependency-park directive), the handover and split
  // file paths, and the adaptive split's two protocol fields (Depends:/
  // Artifacts:, both driver-parsed from subtasks.md lines) — an override may
  // re-voice them, never silently drop the channels.
  whole: ["Status: park", "Status: continue", "Status: done", "{{handoffFile}}", "{{subtasksFile}}", "Depends:", "Artifacts:"],
  // The plan-step consistency verifier (plans/0080 §5): the driver parses the
  // reply's `Consistent:` line verbatim, and an override must still show the
  // charter and the prompt under review — a verdict without both is a check
  // of nothing.
  "plan-verify": ["Consistent:", "{{charter}}", "{{prompt}}"],
  // The formulation synthesis constructor (plans/0097 D3): the driver parses
  // the reply's delimiters and closing Rationale line verbatim, and an
  // override must still show the charters, the sources and the reply path —
  // a brief and ledger synthesized against nothing, a reply written nowhere
  // (plans/0347 D1: the path is the grant's one write surface).
  "formulate-synthesize": ["SOURCES-BRIEF", "LEDGER", "Rationale:", "{{charters}}", "{{sources}}", "{{replyPath}}"],
  // Literal copy of document/roles HANDOVER_SECTIONS (template is
  // intent-domain with frozen imports; test/template.test.ts pins the match).
  "phase-handover": ["## Key decisions", "## Constraints and pitfalls", "## Required reading for the next phase", "## Artifact index", "{{handover}}"],
  // Retained for overrides of the retired prior-knowledge session.
  "prior-knowledge": ["DONE", "{{file}}"],
  // The blockage diagnosis session (plans/0082 §4 D5): the driver parses the
  // remediation plan's sections strictly (blockage.ts parseRemediationPlan)
  // and the charter line is the read-only discipline where the adapter
  // cannot enforce it — an override dropping either breaks the contract.
  diagnose: ["## Analysis", "## Options", "## Escalation", "Recommendation:", "{{dossier}}", "{{file}}"],
  // The capped digest's index form (plans/0061 R3/A7): the index lines are
  // the form's entire content — an override dropping {{index}} would send a
  // cap notice with no data (the figure slots are filled at render time,
  // like the usage notes').
  "digest-index": ["{{index}}"],
  // The wrap-up = verification session (plans/0083): the two verdict forms of
  // the single result line, plus the FAIL channel's target — an override
  // dropping gaps.md converts every FAIL verdict into a hidden blockage (the
  // shape gate re-prompts for a file the session was never told to write).
  wrapup: ["Result: PASS", "Result: FAIL", "gaps.md"],
  // The close-audit unit's task body (plans/0244 D5): the three task sections
  // (the constructor splits the rendered body on them — renderTaskTodo writes
  // them back), the verdict vocabulary verbatim (0083, the adjudication
  // receipt the driver parses), and the due rows + findings document the
  // session's whole assignment hangs on.
  "close-audit": ["## Goal", "## Scope", "## Acceptance", "Result: PASS", "Result: FAIL", "{{dueRows}}", "{{findingsDoc}}"],
  // The dependency park's release note (plans/0096 D7): the blocker id and
  // the handover path are the note's whole content — an override dropping
  // either steers a resumption at nothing.
  "park-release": ["{{blocker}}", "{{handoffFile}}"],
}

// An override still carrying a pre-flip spelling (`状态: 继续`, …) fails here:
// the dual-read layer was retired with the legacy layouts (M3.7, root open
// question 17), so the old spelling would be dead text the parser never reads.
const lacksMarker = (content: string) => (marker: string) => !content.includes(marker)

// Tier-1 markers for shared partial sections (M1.3): the target directory's
// _partials.md overlay merges per section; overriding one of these sections
// must preserve the anchors the driver depends on — the eof doc-shape marker,
// the state-file exclusivity surface, and the question/annotation protocol
// (AUTO-RESOLVE/AUTO-DECISION lines are what src/resolve.ts scans for in the
// session's documents). Sections not listed here are marker-free.
const PARTIAL_MARKERS: Record<string, string[]> = {
  "eof-rule": ["<!-- auto: eof -->"],
  // The renames are the exclusivity surface since the CURRENT.md mirror
  // retired (plans/0054 D3); every pre-retirement overlay carries it too.
  "state-rule": ["todo.md → done.md"],
  "task-depends": ["Depends:", "Depends: none", "Touches:"],
  "task-decompose": ["Decompose:"],
  "subtask-depends": ["Depends:", "Depends: none", "Touches:"],
  "question-rule": ["question tool", "AUTO-RESOLVE", "AUTO-DECISION"],
}

// Dynamic registries: shells register additional templates (registerTemplate)
// and individual shared-partial sections (registerPartial), each with optional
// tier-1 markers. Stored apart from the built-ins so they survive
// project library loads; same-named registrations take precedence over
// built-ins, and target-directory overrides always win over both.
const registered: Record<string, string> = {}
const registeredMarkers: Record<string, string[]> = {}
const registeredPartials: Record<string, string> = {}
const registeredPartialMarkers: Record<string, string[]> = {}

export type PromptLibrary = {
  readonly templates: Readonly<Record<string, string>>
  readonly partials: Readonly<Record<string, string>>
  readonly cache: Map<string, Node[]>
}

let baseLibrary: PromptLibrary | undefined

// A template file may close with the document terminator line (the doc-shape
// mark an edited Markdown file ends with). It is file metadata, not prompt
// text: loading drops it, so the rendered prompt is the same with or without it.
// AUTO-RESOLVE: may a template file carry a trailing `<!-- auto: eof -->` line? -> yes, loading strips it (edited Markdown files must end with the terminator, while rendered prompts must stay byte-identical).
// AUTO-RESOLVE: does the stripping stay now that a project can exempt its template directories from the terminator scan (config scanExempt)? -> yes (a project overlay under .opencode/auto/prompts/ is a deliverable file the scan covers unless the project lists it, so both choices must render the same; and the builtin templates that already end with the line would otherwise put it into prompts)
const TEMPLATE_EOF = "<!-- auto: eof -->"

function readTemplate(path: string): string {
  const text = readFileSync(path, "utf8").trim()
  const lines = text.split("\n")
  return lines[lines.length - 1]!.trim() === TEMPLATE_EOF ? lines.slice(0, -1).join("\n").trim() : text
}

function readOverlayDir(dir: string): string[] {
  try {
    return readdirSync(dir)
  } catch (error) {
    const code = error instanceof Error && "code" in error ? String(error.code) : ""
    if (code !== "ENOENT" && code !== "ENOTDIR") throw error
    return []
  }
}

const PROMPT_OVERLAY_DIR = ".opencode/auto/prompts"

function promptOverlayFiles(dir: string): string[] {
  return readOverlayDir(join(dir, PROMPT_OVERLAY_DIR)).filter((file) => file.endsWith(".md")).sort()
}

// Compare effective overlay text with the running library before the project
// overrides it. Custom names and new partial sections have no base to compare.
export function promptOverlayNotices(dir: string): string[] {
  const base = loadPromptLibrary()
  const notices: string[] = []
  for (const file of promptOverlayFiles(dir)) {
    const name = file.slice(0, -3)
    const path = `${PROMPT_OVERLAY_DIR}/${file}`
    if (RETIRED_TEMPLATES.has(name)) {
      notices.push(`⚠ ${path}: retired prompt template — remove this overlay before rendering prompts`)
    } else if (name === "_partials") {
      const sections = parsePartials(readTemplate(join(dir, path)))
      for (const [section, body] of Object.entries(sections)) {
        if (Object.hasOwn(base.partials, section) && body !== base.partials[section]) {
          notices.push(`⚠ ${path}: section ${section} differs from the running prompt library — review the override`)
        }
      }
    } else if (Object.hasOwn(base.templates, name) && readTemplate(join(dir, path)) !== base.templates[name]) {
      notices.push(`⚠ ${path}: differs from the running prompt library — review the override`)
    }
  }
  return notices
}

// Resolve a snapshot for one composition. Only the shared shell/built-in
// base is cached across calls; each project read sees its current files.
export function loadPromptLibrary(dir?: string): PromptLibrary {
  if (baseLibrary === undefined) {
    const templates: Record<string, string> = {}
    for (const [name, path] of Object.entries(embedded)) templates[name] = readTemplate(path)
    Object.assign(templates, registered)
    const partials = { ...parsePartials(templates["_partials"]!), ...registeredPartials }
    baseLibrary = { templates, partials, cache: new Map() }
  }
  if (!dir) return baseLibrary
  try {
    return loadProjectOverlay(baseLibrary, dir)
  } catch (error) {
    if (error instanceof TemplateError) throw error
    throw new TemplateError(`could not load prompt overlays for ${dir}: ${error}`, { cause: error })
  }
}

function loadProjectOverlay(base: PromptLibrary, dir: string): PromptLibrary {
  const overlayDir = join(dir, PROMPT_OVERLAY_DIR)
  const files = promptOverlayFiles(dir)
  if (!files.length) return base
  const templates = { ...base.templates }
  const partials = { ...base.partials }
  const markers = { ...PROTOCOL_MARKERS, ...registeredMarkers }
  const partialMarkers = { ...PARTIAL_MARKERS, ...registeredPartialMarkers }
  for (const file of files) {
    const name = file.slice(0, -3)
    if (RETIRED_TEMPLATES.has(name)) {
      throw new TemplateError(`prompt template overlay ${PROMPT_OVERLAY_DIR}/${file} uses retired name "${name}" — remove the overlay; sync --dryrun lists retired prompt files`)
    }
    const content = readTemplate(join(overlayDir, file))
    if (name === "_partials") {
      // Per-section merge with tier-1 marker validation per overridden
      // section (same enforcement as template-level markers).
      const sections = parsePartials(content)
      for (const [section, body] of Object.entries(sections)) {
        const missing = (partialMarkers[section] ?? []).filter(lacksMarker(body))
        if (missing.length) {
          throw new TemplateError(
            `shared-partial overlay ${join(".opencode", "auto", "prompts", file)}: section ${section} is missing required protocol content: ${missing.join(", ")}` +
              ` (protocol lines are what the driver parses session output by, and cannot be removed)`,
          )
        }
      }
      Object.assign(partials, sections)
      continue
    }
    const missing = (markers[name] ?? []).filter(lacksMarker(content))
    if (missing.length) {
      throw new TemplateError(
        `prompt template overlay ${join(".opencode", "auto", "prompts", file)} is missing required protocol content: ${missing.join(", ")}` +
          ` (protocol lines are what the driver parses session output by, and cannot be removed)`,
      )
    }
    templates[name] = content
  }
  return { templates, partials, cache: new Map() }
}

// Register an additional template (called by shells at startup): text is the
// full template body (same template syntax as built-ins); markers declare the
// tier-1 protocol anchors a target-directory override must preserve (same
// semantics as PROTOCOL_MARKERS; omitted = not protocol-sensitive). Re-
// registering replaces the previous registration. `_partials` is rejected:
// shared partials register per section via registerPartial. Registrations
// take effect in subsequently loaded libraries.
export function registerTemplate(name: string, text: string, markers?: string[]): void {
  if (!name) throw new Error("template name must not be empty")
  if (RETIRED_TEMPLATES.has(name)) throw new TemplateError(`prompt template "${name}" is retired`)
  if (name === "_partials") throw new Error("shared partials register per section (registerPartial) or are overridden via the target directory's _partials.md; whole-file registration is not accepted")
  const content = text.trim()
  if (!content) throw new Error(`template ${name} must not be empty`)
  registered[name] = content
  if (markers && markers.length) registeredMarkers[name] = markers
  else delete registeredMarkers[name]
  baseLibrary = undefined
}

// Register one shared-partial section (M1.3, plans/0033): the registerTemplate
// counterpart for the `_partials` surface. name is the section name
// (`## <name>` in _partials.md); a same-named registration replaces the
// built-in section. markers declare tier-1 anchors that a target-directory
// _partials.md overlay must preserve when overriding this section. Takes
// effect in subsequently loaded libraries. Project overlays take precedence.
export function registerPartial(name: string, text: string, markers?: string[]): void {
  if (!name) throw new Error("partial name must not be empty")
  const content = text.trim()
  if (!content) throw new Error(`partial ${name} must not be empty`)
  registeredPartials[name] = content
  if (markers && markers.length) registeredPartialMarkers[name] = markers
  else delete registeredPartialMarkers[name]
  baseLibrary = undefined
}

// —— The render observer (plans/0322, the composition census) ——
//
// What one engine call read, reported from inside the walk to an observer a
// test installs: the engine is the only place that knows which names a
// template, a pack section or a mode text actually read under the context
// it was handed — the assembly points see the context they pass, never the
// reads. With no observer installed the walk is exactly what it was (the
// byte-identical floor, P10); the census installs one, and since plans/0351
// an identity derivation collects through `collectRenders` — the same
// events, composed with any observer already installed (the census's bracket
// nests inside a production derivation and keeps its events).

// One variable or condition read: supplied = the context carries the key
// (its value may still be undefined — a slot the caller declared empty).
export type RenderRead = { name: string; supplied: boolean }

export type RenderEvent = {
  // "template": a registry render (renderTemplate); "text": renderText —
  // a pack/mode section, a type file's duties, an inline text.
  kind: "template" | "text"
  // The registry name of a template render.
  name?: string
  // The source the nodes were parsed from (the template body or the text).
  text: string
  // The shared partials reached, with their resolved text, in visit order.
  partials: (readonly [name: string, text: string])[]
  // The context the call was handed.
  ctx: Ctx
  // Every name read, in first-read order.
  reads: RenderRead[]
}

export type RenderObserver = (event: RenderEvent) => void

let observer: RenderObserver | undefined

// Install (or, with undefined, uninstall) the render observer.
export function observeRenders(next: RenderObserver | undefined): void {
  observer = next
}

// What one SYNCHRONOUS composition read through the engine (plans/0319
// Stage C1, plans/0351): the composition's render calls, with every event
// they emitted. The frame layer's identity is of the library texts a render
// actually reached (src/policy-identity.ts `frameTextsOf`) — the engine
// alone knows which they were under the context it was handed. The collector
// composes with an observer already installed: that observer keeps seeing
// every event (the census's bracket over a production derivation holds), and
// the bracket restores it whatever the render throws. The rendered bytes are
// the walk's own, observer or none. Synchronous only — the observer is module
// state, so a bracket spanning an await would collect another operation's
// renders into this composition; an async composition brackets each of its
// render calls.
export function collectRenders<T>(render: () => T): { out: T; events: RenderEvent[] } {
  const events: RenderEvent[] = []
  const prior = observer
  observeRenders(
    prior === undefined
      ? (event) => {
          events.push(event)
        }
      : (event) => {
          events.push(event)
          prior(event)
        },
  )
  try {
    return { out: render(), events }
  } finally {
    observeRenders(prior)
  }
}

export function renderTemplate(name: string, ctx: Ctx, library = loadPromptLibrary()): string {
  if (RETIRED_TEMPLATES.has(name)) throw new TemplateError(`prompt template "${name}" is retired`)
  const text = library.templates[name]
  if (text === undefined) throw new Error(`unknown prompt template: ${name}`)
  return renderTraced(library, name, text, parseCached(library, text), ctx)
}

// Render inline layer text using the same shared partials as the frame.
export function renderText(text: string, ctx: Ctx, library = loadPromptLibrary()): string {
  return renderTraced(library, undefined, text, parseTemplate(text), ctx)
}

type RenderTrace = { partials: RenderEvent["partials"]; reads: RenderRead[]; seen: Set<string> }

function noteRead(trace: RenderTrace, name: string, ctx: Ctx): void {
  if (trace.seen.has(name)) return
  trace.seen.add(name)
  trace.reads.push({ name, supplied: Object.hasOwn(ctx, name) })
}

function renderTraced(library: PromptLibrary, name: string | undefined, text: string, nodes: Node[], ctx: Ctx): string {
  if (observer === undefined) return renderNodes(library, nodes, ctx, 0)
  const trace: RenderTrace = { partials: [], reads: [], seen: new Set() }
  const out = renderNodes(library, nodes, ctx, 0, trace)
  observer({ kind: name === undefined ? "text" : "template", ...(name !== undefined ? { name } : {}), text, partials: trace.partials, ctx, reads: trace.reads })
  return out
}

// Template names currently in effect (tests assert the built-ins are complete).
export function promptTemplateNames(library = loadPromptLibrary()): string[] {
  return Object.keys(library.templates).sort()
}

// Parse the `## <name>` sections of _partials.md into a partial table; the
// leading H1 and any prose outside a section are ignored, and section bodies
// have leading/trailing blank lines trimmed.
export function parsePartials(text: string): Record<string, string> {
  const partials: Record<string, string> = {}
  let name: string | undefined
  let lines: string[] = []
  const flush = () => {
    if (name === undefined) return
    while (lines.length && !lines[0].trim()) lines.shift()
    while (lines.length && !lines[lines.length - 1].trim()) lines.pop()
    partials[name] = lines.join("\n")
  }
  for (const line of text.split("\n")) {
    const heading = /^##\s+(\S+)\s*$/.exec(line)
    if (heading) {
      flush()
      name = heading[1]
      lines = []
      continue
    }
    if (name !== undefined) lines.push(line)
  }
  flush()
  return partials
}

function parseCached(library: PromptLibrary, text: string): Node[] {
  let nodes = library.cache.get(text)
  if (!nodes) {
    nodes = parseTemplate(text)
    library.cache.set(text, nodes)
  }
  return nodes
}

// The overlay loader and the template engine report declaration errors to
// the render's caller. An unknown registry template name is a caller error.
export class TemplateError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = "TemplateError"
  }
}

// Text → node tree. A block/partial tag "alone on its line" (only whitespace
// before it and after it on the same line) swallows the whole line; an inline
// occurrence is handled in place. The closing tag is always written {{/if}}.
function parseTemplate(text: string): Node[] {
  const roots: Node[] = []
  const stack: Extract<Node, { kind: "block" }>[] = []
  const emit = (node: Node) => {
    const parent = stack[stack.length - 1]
    if (parent) parent.children.push(node)
    else roots.push(node)
  }
  let pos = 0
  while (pos < text.length) {
    const start = text.indexOf("{{", pos)
    if (start === -1) {
      emit({ kind: "text", text: text.slice(pos) })
      break
    }
    const end = text.indexOf("}}", start + 2)
    if (end === -1) {
      emit({ kind: "text", text: text.slice(pos) })
      break
    }
    const tag = text.slice(start + 2, end).trim()
    const marker = tag[0]
    if (marker === "#" || marker === "^" || marker === "/" || marker === ">") {
      const lineStart = text.lastIndexOf("\n", start) + 1
      const before = text.slice(lineStart, start)
      const lineBreak = text.indexOf("\n", end + 2)
      const rest = text.slice(end + 2, lineBreak === -1 ? text.length : lineBreak)
      const alone = /^[ \t]*$/.test(before) && /^[ \t]*$/.test(rest)
      emit({ kind: "text", text: text.slice(pos, alone ? lineStart : start) })
      // A block tag alone on its line swallows the whole line (including the
      // trailing newline); a partial alone on its line keeps the trailing
      // newline (the partial stands for content lines — swallowing it would
      // glue adjacent lines together) and swallows only the tag and the
      // trailing whitespace.
      pos = alone
        ? marker === ">"
          ? lineBreak === -1
            ? text.length
            : lineBreak
          : lineBreak === -1
            ? text.length
            : lineBreak + 1
        : end + 2
      if (marker === "/") {
        if (tag !== "/if" && tag !== "/") throw new TemplateError(`unknown closing tag: {{${tag}}} (only {{/if}} is supported)`)
        if (!stack.pop()) throw new TemplateError("unmatched {{/if}}")
        continue
      }
      let name = tag.slice(1).trim()
      if (marker === "#" && name.startsWith("if ")) name = name.slice(3).trim()
      if (!name) throw new TemplateError(`empty tag name: {{${tag}}}`)
      if (marker === ">") {
        emit({ kind: "partial", name, indent: /^[ \t]*$/.test(before) ? before : "", standalone: alone })
        continue
      }
      const block: Node = { kind: "block", name, negated: marker === "^", children: [] }
      emit(block)
      stack.push(block as Extract<Node, { kind: "block" }>)
      continue
    }
    emit({ kind: "text", text: text.slice(pos, start) })
    if (!tag) throw new TemplateError("empty tag name: {{}}")
    emit({ kind: "var", name: tag })
    pos = end + 2
  }
  const open = stack[stack.length - 1]
  if (open) throw new TemplateError(`unclosed {{${open.negated ? "^" : "#if"} ${open.name}}}`)
  return roots
}

// The trace is undefined on every unobserved render (the walk below reads
// it per node and nothing else changes).
function renderNodes(library: PromptLibrary, nodes: Node[], ctx: Ctx, depth: number, trace?: RenderTrace): string {
  let out = ""
  for (const node of nodes) {
    if (node.kind === "text") out += node.text
    else if (node.kind === "var") {
      if (trace) noteRead(trace, node.name, ctx)
      const value = ctx[node.name]
      out += typeof value === "string" ? value : ""
    } else if (node.kind === "partial") out += renderPartial(library, node, ctx, depth, trace)
    else {
      if (trace) noteRead(trace, node.name, ctx)
      if (Boolean(ctx[node.name]) !== node.negated) out += renderNodes(library, node.children, ctx, depth, trace)
    }
  }
  return out
}

function renderPartial(library: PromptLibrary, node: Extract<Node, { kind: "partial" }>, ctx: Ctx, depth: number, trace?: RenderTrace): string {
  if (depth > 8) throw new TemplateError(`partials nested too deep (likely a circular reference): ${node.name}`)
  const body = library.partials[node.name]
  if (body === undefined) throw new TemplateError(`unknown prompt partial: ${node.name} (check the section names in _partials.md)`)
  if (trace) trace.partials.push([node.name, body])
  const text = renderNodes(library, parseCached(library, body), ctx, depth + 1, trace)
  if (!node.indent) return text
  const indented = text.split("\n").join(`\n${node.indent}`)
  return node.standalone ? node.indent + indented : indented
}
