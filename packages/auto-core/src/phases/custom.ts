// Custom phase types (M3.6, plans/0047 §5; root plan open question 6): a
// project defines a phase type in one Markdown file,
// .opencode/auto/phases/<type>.md, and references it by type id in the phases
// value (`analysis,security-review,implement`). The file carries the whole
// registry entry, so one type lives in one file:
//
//   # Security review                 title = display name
//
//   Tasks: yes                        optional; only yes (task-less types stay builtin)
//   Gate: none                        optional; none | a comma list of verdict / acceptance / human
//   Reasoning: deep                   optional; deep | simple, the execute tier (absent = deep)
//   Code-work: yes                    optional; yes | no — the type produces code work
//                                     (plans/0083 D9; absent = no: the level's depth guidance
//                                     does not render for the type)
//   Wall: seal [door …]               optional; plans/0132 D1 — this phase type's close seals
//                                     the reference wall; the door names are the person-owned
//                                     fill at materialization (absent = derived from disk)
//   Phase-artifacts: threat-model.md  optional; standard artifacts in the phase dir
//   Task-artifacts: review.md         optional; standard artifacts in each task dir
//
//   ## plan duties                    required; the phase-plan duty paragraph
//   ## decompose duties               optional; the decompose duty paragraph
//
// Field names and section headings are protocol strings the driver parses
// (plans/0035 §3). A custom type always has tasks: the direct session of a
// task-less phase is knowledge extraction, a builtin concern (F8: keep the
// external surface thin). The decompose session uses the phase-generic
// template body (decompose-m, the variant that renders phaseName and
// phaseDuties).
//
// Loading is synchronous and stateless, like loadModes: callers pass the
// result to the registry lookups, and a phase unit carries its entry.
import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { fieldBlockProblems, parseUnitDoc } from "../document/unit"
import { BUILTIN_PHASE_TYPES, OPEN_KIND, PHASE_GATES, PRESET_FORM, TIERS, builtinTypeText, type PhaseGate, type PhaseTypeEntry, type Tier } from "./registry"

export const PHASE_TYPE_DIR = join(".opencode", "auto", "phases")

// Same shape as mode and intent pack names (the phase directory grammar
// P<nn>-<type> accepts it).
const NAME_PATTERN = /^[a-z][a-z0-9-]*$/

const FIELDS = ["tasks", "gate", "reasoning", "code-work", "wall", "phase-artifacts", "task-artifacts"] as const

// The near-miss scan's vocabulary (0228 D2): FIELDS in its display casing —
// the grammar's own names, matched case-insensitively like the field reader.
const FIELD_SCAN = ["Tasks", "Gate", "Reasoning", "Code-work", "Wall", "Phase-artifacts", "Task-artifacts"] as const
const SECTIONS: Record<string, "planDuties" | "decomposeDuties"> = {
  "plan duties": "planDuties",
  "decompose duties": "decomposeDuties",
}
const EOF_LINE = "<!-- auto: eof -->"

// Driver-owned or protocol file names a standard artifact may not take, per
// unit directory (a phase dir resp. a task dir).
const RESERVED_PHASE_FILES = ["todo.md", "done.md", "tasks.md", "handover.md", "acceptance.md"]
const RESERVED_TASK_FILES = ["todo.md", "done.md", "subtasks.md", "context.md", "shared.md", "report.md", "gaps.md", "handoff.md", "testhandoff.md"]

// Builtins plus the project's custom types. Invalid files throw, naming the
// file (the CLI turns this into an exit-1 usage error). No dir, or no
// directory on disk → the builtins only.
export function loadPhaseTypes(dir?: string): PhaseTypeEntry[] {
  const types = [...BUILTIN_PHASE_TYPES]
  if (!dir) return types
  let files: string[] = []
  try {
    files = readdirSync(join(dir, PHASE_TYPE_DIR))
  } catch (error) {
    const code = error instanceof Error && "code" in error ? String(error.code) : ""
    if (code !== "ENOENT" && code !== "ENOTDIR") throw error
  }
  for (const file of files.sort()) {
    if (!file.endsWith(".md")) continue
    types.push(parsePhaseTypeFile(file.slice(0, -3), readFileSync(join(dir, PHASE_TYPE_DIR, file), "utf8")))
  }
  return types
}

// The resolved raw text of one registered phase type's source (plans/0351,
// 0319 Stage C1's phase stamp; the phases counterpart of mode.ts's
// resolvedModeText): a project type's file — the very bytes loadPhaseTypes
// parsed — or a built-in's canonical entry text (the registry declares
// built-ins; a project file cannot redefine one). Undefined when a project
// type's file cannot be read back: an unresolvable layer carries no stamp,
// never a digest of nothing (P12).
export function resolvedPhaseTypeText(dir: string | undefined, entry: PhaseTypeEntry): string | undefined {
  if (entry.origin === "builtin") return builtinTypeText(entry)
  if (dir === undefined) return undefined
  try {
    return readFileSync(join(dir, PHASE_TYPE_DIR, `${entry.type}.md`), "utf8")
  } catch {
    return undefined
  }
}

// Parse one type file; throws with the file path and the offending part.
export function parsePhaseTypeFile(type: string, text: string): PhaseTypeEntry {
  const where = `phase type file ${join(PHASE_TYPE_DIR, `${type}.md`)}`
  const nameProblem = typeNameProblem(type)
  if (nameProblem) throw new Error(`${where}: ${nameProblem}`)
  const lines = text.replace(/\r\n/g, "\n").split("\n")
  if (!/^#\s+\S/.test(lines[0]?.trim() ?? "")) throw new Error(`${where} must start with a title line "# <display name>"`)
  const doc = parseUnitDoc(text)
  const name = lines[0]!.trim().replace(/^#\s+/, "")
  const unknown = Object.keys(doc.fields).filter((key) => !(FIELDS as readonly string[]).includes(key))
  if (unknown.length) {
    throw new Error(`${where} has unknown field(s) ${unknown.join(", ")} (available: Tasks, Gate, Reasoning, Code-work, Wall, Phase-artifacts, Task-artifacts)`)
  }
  // The field block's near-miss scan (0228 D2, enacting 0165-077): a blank
  // line between fields, a comment after the title, `Wall :`, `Wall：` or
  // `**Wall:**` ended the block and silently dropped `Wall:` (the cleanroom
  // boundary) or `Gate:` (the person's gate) — strictness covered only a
  // misspelt key inside the contiguous block. The file is hand-edited by
  // design (0132 D1's person-owned fill), so the load throws with the line.
  const nearMiss = fieldBlockProblems(text, FIELD_SCAN)
  if (nearMiss.length) throw new Error(`${where}: ${nearMiss.join("; ")}`)
  const tasks = (doc.fields.tasks ?? "yes").toLowerCase()
  if (tasks === "no") {
    throw new Error(`${where}: Tasks: no is not supported (a custom phase type always plans and runs tasks; task-less phases are builtin only)`)
  }
  if (tasks !== "yes") throw new Error(`${where}: Tasks must be yes; got "${doc.fields.tasks}"`)
  const gates = gateList(where, doc.fields.gate)
  const reasoning = reasoningTier(where, doc.fields.reasoning)
  const codeWork = codeWorkFlag(where, doc.fields["code-work"])
  const wall = wallDecl(where, doc.fields.wall)
  const phaseArtifacts = artifactList(where, "Phase-artifacts", doc.fields["phase-artifacts"], RESERVED_PHASE_FILES)
  const taskArtifacts = artifactList(where, "Task-artifacts", doc.fields["task-artifacts"], RESERVED_TASK_FILES)
  const sections = parseSections(where, lines)
  if (!sections.planDuties) throw new Error(`${where} needs a non-empty "## plan duties" section (the phase planning session's duties)`)
  return {
    type,
    name,
    dutiesRef: type,
    planDuties: sections.planDuties,
    ...(sections.decomposeDuties ? { decomposeDuties: sections.decomposeDuties } : {}),
    decomposeTemplate: "decompose-m",
    phaseArtifacts,
    taskArtifacts,
    hasTasks: true,
    gates,
    reasoning,
    ...(codeWork !== undefined ? { codeWork } : {}),
    ...(wall !== undefined ? { wall } : {}),
    origin: "project",
  }
}

// `Gate:` — none, or a comma list of distinct gates (M4.2, plans/0049 G7).
function gateList(where: string, raw: string | undefined): PhaseGate[] {
  const value = (raw ?? "none").trim().toLowerCase()
  if (value === "none") return []
  const items = value.split(",").map((item) => item.trim())
  const bad = items.filter((item) => !(PHASE_GATES as readonly string[]).includes(item))
  if (bad.length || new Set(items).size !== items.length) {
    throw new Error(`${where}: Gate must be none or a comma list of distinct ${PHASE_GATES.join(" / ")}; got "${raw}"`)
  }
  return items as PhaseGate[]
}

// `Code-work:` — whether the type's sessions produce code work (plans/0083
// D9, beside `Reasoning:`): the level's depth guidance renders for code-work
// phases alone. Absent = no: a custom type declares itself code-producing
// explicitly; `yes` turns it on. Like the sibling fields the value is read
// case-insensitively, and an empty line fails like any other value that is
// not yes or no.
function codeWorkFlag(where: string, raw: string | undefined): boolean | undefined {
  if (raw === undefined) return undefined
  const value = raw.trim().toLowerCase()
  if (value !== "yes" && value !== "no") throw new Error(`${where}: Code-work must be yes or no; got "${raw}"`)
  return value === "yes"
}

// `Wall:` (plans/0132 D1) — the sealed reference wall's declaration, additive
// beside `Gate:`. The value is the keyword `seal` (this phase type's close
// seals the wall) optionally followed by the reference door names — top-level
// entry names, space or comma separated, the person-owned fill at
// materialization (the shipped bundle carries the semantics only; the doors
// derive from disk when the fill is absent, exactly the 0122 root-symlink
// derivation). A door name must be a single top-level segment: no `/`, not
// `.`/`..` — the wall removes top-level symlinks, never a path inside the
// project. Read case-insensitively on the keyword like the sibling fields;
// an unknown keyword fails naming the grammar (P13: the vocabulary grows
// only by lockstep).
function wallDecl(where: string, raw: string | undefined): { doors: string[] } | undefined {
  if (raw === undefined) return undefined
  const value = raw.trim()
  const [keyword, ...rest] = value.split(/[\s,]+/).filter(Boolean)
  if (keyword === undefined) throw new Error(`${where}: Wall is empty (omit the field for none)`)
  if (keyword.toLowerCase() !== "seal") throw new Error(`${where}: Wall must be seal [door …]; got "${raw}"`)
  const doors = rest.map((door) => door.replace(/^`+|`+$/g, ""))
  const bad = doors.filter((door) => !door || door === "." || door === ".." || door.includes("/"))
  if (bad.length) throw new Error(`${where}: Wall door(s) must be top-level entry names without "/" (bad: ${bad.join(", ")}); got "${raw}"`)
  return { doors: [...new Set(doors)] }
}

// `Reasoning:` — the execute tier of the type's task sessions (plans/0055 §5).
// Absent = deep: a custom type exists because its work is special, and the
// conservative default costs money, not correctness. The field is project
// content, versioned with the type file; the operator's model registry never
// sets it (§3).
// AUTO-RESOLVE: is the Reasoning value case-sensitive? -> no, `Deep` reads as deep (the Tasks and Gate values of the same field block are read case-insensitively, and the field names are too)
// AUTO-RESOLVE: does an empty `Reasoning:` line mean the default? -> no, it fails like any other value that is not deep or simple (an empty Tasks or Gate value fails the same way; leaving the line out is how a file takes the default)
function reasoningTier(where: string, raw: string | undefined): Tier {
  if (raw === undefined) return "deep"
  const value = raw.trim().toLowerCase()
  if (!(TIERS as readonly string[]).includes(value)) throw new Error(`${where}: Reasoning must be ${TIERS.join(" or ")}; got "${raw}"`)
  return value as Tier
}

// undefined = usable as a custom type id. Model-routing role words are reserved
// too, but that list belongs to the driver (switches.ts phaseTypeRoleProblems,
// checked where the driver loads the types; D8: this domain stays below it).
// The roadmap's kind word `open` is reserved as well (plans/0243 B, one
// conscious lockstep with the roadmap grammar): a custom type named `open`
// could never be established by a roadmap line, so the load refuses it here.
export function typeNameProblem(type: string): string | undefined {
  if (!NAME_PATTERN.test(type)) return "the file name must be a lowercase letter followed by letters/digits/hyphens"
  if (BUILTIN_PHASE_TYPES.some((entry) => entry.type === type)) return `"${type}" is a builtin phase type and cannot be redefined`
  if (type === OPEN_KIND) return `"${type}" is reserved (the roadmap line's open-round kind word, plans/0243); pick another name`
  if (PRESET_FORM.test(type)) return `"${type}" reads as a letter preset (only admtvk letters); pick a name with another letter`
  return undefined
}

function artifactList(where: string, field: string, raw: string | undefined, reserved: string[]) {
  if (raw === undefined) return []
  const paths = raw
    .split(/[\s,]+/)
    .map((token) => token.replace(/^`+|`+$/g, ""))
    .filter(Boolean)
  if (!paths.length) throw new Error(`${where}: ${field} is empty (omit the field for none)`)
  for (const path of paths) {
    if (path.startsWith("/") || path.split("/").includes("..")) {
      throw new Error(`${where}: ${field} path "${path}" must be relative to the unit directory, without ..`)
    }
    if (reserved.includes(path)) throw new Error(`${where}: ${field} path "${path}" is a driver-owned file name`)
  }
  return paths.map((path) => ({ path, label: path, role: "artifact" as const }))
}

function parseSections(where: string, lines: string[]): Partial<Record<"planDuties" | "decomposeDuties", string>> {
  const bodies = new Map<"planDuties" | "decomposeDuties", string[]>()
  let current: "planDuties" | "decomposeDuties" | undefined
  for (const line of lines.slice(1)) {
    const heading = /^##\s+(.+?)\s*$/.exec(line)
    if (heading) {
      const key = SECTIONS[heading[1]!.toLowerCase()]
      if (!key) throw new Error(`${where} has unknown section "## ${heading[1]}" (available: ## plan duties, ## decompose duties)`)
      if (bodies.has(key)) throw new Error(`${where} repeats section "## ${heading[1]}"`)
      bodies.set(key, [])
      current = key
      continue
    }
    if (line.trim() === EOF_LINE) continue
    if (current) bodies.get(current)!.push(line)
  }
  const out: Partial<Record<"planDuties" | "decomposeDuties", string>> = {}
  for (const [key, body] of bodies) {
    const text = body.join("\n").trim()
    if (text) out[key] = text
  }
  return out
}
