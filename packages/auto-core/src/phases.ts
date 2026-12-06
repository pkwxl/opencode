// Phase state machine (--phases flow) over the phase directory layout (M3.3,
// plans/0047 §3–§4; design lineage plans/0006-phases-design.md). A round
// docs/R-NN/ holds a phase index phases.md (order and membership only, one line
// `- [ ] P01 analysis` per phase) and one directory per phase, P<nn>-<type>/,
// whose todo.md → done.md rename is the phase's completion (U2). Phase state is
// derived: the current phase is the first index entry not done whose
// prerequisites are done (nextReady; serial by default). There is no hidden
// state, so an interrupted run simply re-evaluates. The index replaces the old
// ledger and its `- [done] <letter> …` line protocol, which is retired.
//
// Phase *types* (name, duties, standard artifacts, gate) live in the registry
// src/phases/registry.ts; a project adds its own in .opencode/auto/phases/
// (src/phases/custom.ts, M3.6). Every phase unit carries its resolved type
// entry. The runtime keys a phase by its qualified id R-NN.P<nn> (step resume
// points, stats buckets, resolve records) and routes models by type, so a type
// may occur more than once in a round.
//
// Rounds: one docs/R-NN/ per round, created at round start (establishRound);
// everything written inside is permanent. A phase's tasks are listed in its
// task index P<nn>-<type>/tasks.md (M3.4, src/tasks.ts); the phase directory is
// its own archive, so a handover neither snapshots nor resets anything.
//
// The no-phase mode (phases = "m") is the implicit single phase R-01/P01-implement
// (plans/0047 L2): same layout, same loop, but manual — no planning or handover
// session runs, and the phase stays open so tasks can be appended and re-run.
import { mkdir, readdir, rm, stat } from "node:fs/promises"
import { join } from "node:path"
import { PHASE_ACCEPTANCE_NAME, roundBriefPath, roundDir, roundDirName } from "./docpaths"
import { FORK_LINE, FORK_NEAR_MISS, RECOMMEND, RELEASE_SECTION } from "./document/round-grammar"
import { acceptanceMark, ACCEPTED_MARK, CLARIFIED_MARK, parseResult } from "./document/roles"
import { briefProposal } from "./brief"
import {
  isUnitId,
  nextReady,
  parseIndex,
  parsePhaseDir,
  parseUnitDoc,
  qualifiedId,
  renameUnitDone,
  scanUnitStates,
  tickIndexLine,
  unitProblems,
  unitStatePaths,
  UNIT_PENDING,
  unitDir,
  type UnitDecl,
  type UnitRef,
} from "./document/unit"
import { renderOpenRoundBrief, renderRoundBrief } from "./round-brief"
import { loadPhaseTypes } from "./phases/custom"
import {
  OPEN_KIND,
  phaseType,
  phasesProblem,
  resolvePhases,
  unitArtifactSpecs,
  type PhaseGate,
  type PhaseKey,
  type PhaseTypeEntry,
} from "./phases/registry"

// Validate a phases value — a letter preset (`adm`) or a comma-separated type
// id list (`analysis,security-review,implement`), see resolvePhases — against
// the builtins plus, with dir, the project's custom types. null = invalid (the
// CLI turns it into exit 1; phasesProblem says why). Throws on an invalid
// custom type file.
export function parsePhases(raw: string, dir?: string): PhaseTypeEntry[] | null {
  return resolvePhases(raw, loadPhaseTypes(dir))
}

// —— Phase units ——

// One phase of a round: its unit identity (round + local id + type → the
// directory docs/R-NN/P<nn>-<type>) plus its resolved type entry.
export type PhaseUnit = {
  round: string
  id: string
  type: string
  entry: PhaseTypeEntry
  dir: string
  // `Depends:` in the phase's todo.md / done.md (absent = the previous phase in
  // the index; phases of the same round only).
  depends?: string[] | "none"
}

export function phaseRef(unit: PhaseUnit): UnitRef {
  return { level: "phase", id: unit.id, round: unit.round, type: unit.type }
}

// The qualified phase id R-NN.P<nn> (the runtime key) over the document
// domain's qualifiedId: the phases domain formats its own key through the
// shared unit model, not through the task store's helper (0061 E3 — this
// module no longer imports the driver's task store or shell).
const qualifiedPhase = (unit: PhaseUnit): string => qualifiedId(phaseRef(unit))

// Display label and directory name: P02-design.
export function phaseLabel(unit: PhaseUnit): string {
  return `${unit.id}-${unit.type}`
}

// The type's display name (logs, commit subjects, the phaseName prompt var).
export function phaseName(unit: PhaseUnit): string {
  return unit.entry.name
}

// The phase display name (logs/commit titles): P02-design Design. Lived in
// loop-plan until plans/0105: the read-only person-proxy brief composes the
// gate-stop and boundary lines beside the loop (plan.ts's twins), so the
// one-liner moved home to the phases vocabulary it is made of.
export const phaseTitle = (unit: PhaseUnit): string => `${phaseLabel(unit)} ${phaseName(unit)}`

// The session layer's view of a phase (Opts.phase): the qualified id R-NN.P<nn>
// (unique across rounds; the runtime key of step resume points, stats buckets
// and resolve records) and the type entry.
export function phaseKey(unit: PhaseUnit): PhaseKey {
  return { id: qualifiedPhase(unit), entry: unit.entry }
}

function makeUnit(round: string, id: string, entry: PhaseTypeEntry): PhaseUnit {
  const unit = { round, id, type: entry.type, entry, dir: "" }
  unit.dir = unitDir(phaseRef(unit))
  return unit
}

const phaseId = (position: number) => `P${String(position).padStart(2, "0")}`

// Paths inside a phase directory (repository-relative, permanent once written).
export const phaseHandoverDoc = (unit: PhaseUnit): string => join(unit.dir, "handover.md")
// The acceptance record (phaseAcceptance role): drafted by the handover session,
// signed by a human; read by the acceptance gate (plans/0049 G7).
export const phaseAcceptanceDoc = (unit: PhaseUnit): string => join(unit.dir, PHASE_ACCEPTANCE_NAME)
// The verdict of a verdict-gated phase (the builtin acceptance type's standard
// artifact), read by the verdict gate.
export const phaseVerdictDoc = (unit: PhaseUnit): string => join(unit.dir, "verdict.md")
// The phase type's standard artifacts resolved into this phase's directory.
export const phaseArtifacts = (unit: PhaseUnit) => unitArtifactSpecs(unit.entry.phaseArtifacts, unit.dir)

// —— Phase index (docs/R-NN/phases.md) ——

export const PHASE_INDEX_NAME = "phases.md"

export function phaseIndexPath(round: number): string {
  return join(roundDir(round), PHASE_INDEX_NAME)
}

const INDEX_NOTE =
  "Phase index (opencode-auto): order and membership only. A phase is complete when its directory holds done.md; the driver ticks the line when it renames todo.md."

// The round-kind field line (plans/0243 B): `Kind: open` directly under the
// index title — the open round's durable, write-once kind record. The kind is
// pinned at establishment (the roadmap line's `open` word); a phases value
// never changes it, and the round's phase list never drifts (the kind's
// single implicit implement phase is its definition). Absent = a normal
// round (every pre-0243 index). Any other value is a problem (fail loud):
// the only kinds the driver writes are the ones it can honor.
const KIND_LINE = /^Kind:\s*(\S+)\s*$/m

// The round's mode record (plans/0321 A2): `Mode: <name>` directly under the
// index title, beside the Kind line — the write-once record of the mode the
// round's released roadmap line declared (plans/0329's slot), read by every
// render in the round. The record is the line's declaration at the
// establishment, nothing else: a line naming no mode writes none (every
// index written before the record, m mode), and an absent line is the
// standing mode — config `mode`. A later edit of the roadmap changes the
// next round, never an open one (P20, by construction: the one writer below
// keeps an existing index's record or its absence). The name is read as
// grammar here, as the Kind line is; whether it still loads is judged where
// the mode is consumed (resolveRoundMode, src/mode.ts — this module does not
// reach the mode layer, and an index is no mode registry's client).
// One legal spelling (P13), and a line that reads as a record to a person
// without being one is named, never silently absent: the remedy the reader
// names is a hand correction of this very line, so a correction that misses
// — `mode: fix`, an indented or list-marked `Mode: fix`, a second word after
// the name, a `Mode:` with no name — must not drop without a word (P8, P12).
// The separators are spaces and tabs alone: a name on the line below a bare
// `Mode:` is no record, it is the near-miss named.
const MODE_LINE = /^Mode:[ \t]*(\S+)[ \t]*$/m
const MODE_NEAR_MISS = /^\s*[-*]?\s*mode[ \t]*[:：]/i

function renderPhaseIndex(round: string, units: readonly PhaseUnit[], done: ReadonlySet<string> = new Set(), open = false, mode?: string): string {
  const lines = units.map((unit) => `- [${done.has(unit.id) ? "x" : " "}] ${unit.id} ${unit.type}`)
  return [`# Phases (${round})`, ...(open ? [`Kind: ${OPEN_KIND}`] : []), ...(mode !== undefined ? [`Mode: ${mode}`] : []), "", INDEX_NOTE, "", ...lines, ""].join("\n")
}

// A phase's todo.md as written at round start: the qualified id and display
// name as the title, the field block (Type), the eof terminator.
export function renderPhaseTodo(unit: PhaseUnit): string {
  return [`# ${qualifiedPhase(unit)}: ${phaseName(unit)}`, "", `Type: ${unit.type}`, "", "<!-- auto: eof -->", ""].join("\n")
}

export type PhaseState = {
  round: number
  index: string
  phases: PhaseUnit[]
  // Ids whose done.md exists.
  done: Set<string>
  // Closed phases (plans/0053 D16): done ids whose done.md field block carries
  // `Closed: <reason>` → the reason. Still done for scheduling (currentPhase,
  // doneTypes), but not delivered.
  closed: Map<string, string>
  // The open-round kind (plans/0243 B): the index's `Kind: open` line — the
  // round's single implicit implement phase never hands over or auto-closes;
  // tasks enter through task-add, and the round closes by
  // transfer at the person's `## Close`.
  open: boolean
  // The round's mode record (plans/0321 A2): the index's `Mode: <name>` line —
  // the mode the round's renders run under, the roadmap line's declaration as
  // the establishment recorded it. Absent = the standing mode (config
  // `mode`); see MODE_LINE above. The name alone: its loading is the render's
  // to judge (resolveRoundMode, src/mode.ts).
  mode?: string
}

// Read a round's phase index and the state files of its phases (round defaults
// to the current round). undefined = no index (the round was never
// established). Throws with fix-it guidance when the index is unusable: a
// problem line, an unknown type (builtin or .opencode/auto/phases/), or a
// phase directory with both or neither of todo.md / done.md; an invalid custom
// type file throws its own message. A type may be listed more than once.
export async function readPhases(dir: string, round?: number): Promise<PhaseState | undefined> {
  const n = round ?? (await currentRound(dir))
  const index = phaseIndexPath(n)
  const text = await Bun.file(join(dir, index)).text().catch(() => undefined)
  if (text === undefined) return undefined
  const types = loadPhaseTypes(dir)
  const parsed = parseIndex(text, "phase")
  const problems = [...parsed.problems]
  const phases: PhaseUnit[] = []
  for (const entry of parsed.entries) {
    const type = entry.title.split(/\s+/)[0] ?? ""
    const found = phaseType(type, types)
    if (!found) {
      problems.push(`${entry.id}: unknown phase type "${type}" (known: ${types.map((item) => item.type).join(", ")})`)
      continue
    }
    phases.push(makeUnit(roundDirName(n), entry.id, found))
  }
  if (!phases.length && !problems.length) problems.push("no phases listed")
  const scan = await scanUnitStates(dir, phases.map(phaseRef))
  for (const bad of scan.illegal) {
    const unit = phases.find((item) => item.id === bad.id)!
    problems.push(`${unit.dir}/ has ${bad.kind === "both" ? "both todo.md and done.md" : "neither todo.md nor done.md"}`)
  }
  for (const unit of phases) {
    const paths = unitStatePaths(phaseRef(unit))
    const doc = await Bun.file(join(dir, scan.done.has(unit.id) ? paths.complete : paths.pending)).text().catch(() => "")
    const depends = parseUnitDoc(doc).depends
    if (depends !== undefined) unit.depends = depends
  }
  if (!problems.length) problems.push(...unitProblems("phase", phases.map(phaseDecl)))
  // The round-kind field (plans/0243 B): `Kind: open` or absent; anything
  // else is a problem, never a silently ignored word.
  const kind = KIND_LINE.exec(text)
  let open = false
  if (kind) {
    if (kind[1] !== OPEN_KIND) problems.push(`unknown round kind "${kind[1]}" (the Kind line is either absent or \`Kind: ${OPEN_KIND}\`)`)
    else open = true
  }
  // The mode record (plans/0321 A2): the line's name as written, or absent.
  // Present exactly when the index carries the line, so every index written
  // before the record reads as it did. A line that reads as a record without
  // being the one spelling is a problem of the index (MODE_LINE above).
  const mode = MODE_LINE.exec(text)?.[1]
  for (const line of text.split("\n")) {
    if (!MODE_NEAR_MISS.test(line) || MODE_LINE.test(line)) continue
    problems.push(
      `the line \`${line.trim()}\` reads as a mode record but is not one — the record is one line, \`Mode: <name>\`, starting at the line's head: ` +
        "the keyword with a capital M, a colon, a space and a registered mode's name, nothing else on the line; correct the line or remove it",
    )
  }
  if (problems.length) {
    throw new Error(
      `phase index ${index} is invalid: ${problems.join("; ")}. ` +
        "Index lines are `- [ ] P<nn> <type>`, each with a directory P<nn>-<type>/ holding exactly one of todo.md / done.md " +
        "(`Depends:` in it names phases of this round); fix it manually and re-run",
    )
  }
  return { round: n, index, phases, done: scan.done, closed: scan.closed, open, ...(mode !== undefined ? { mode } : {}) }
}

// The phase index (routing already validated it; re-read here only for the
// done set and the order, missing/invalid treated as empty). Formerly
// src/loop-plan.ts's (plans/0053 A2); its home moved here with plans/0235's
// split so every planning-family module reads it without a cycle.
export async function phaseState(directory: string): Promise<PhaseState> {
  return (await readPhases(directory).catch(() => undefined)) ?? { round: 0, index: "", phases: [], done: new Set(), closed: new Map(), open: false }
}

const phaseDecl = (unit: PhaseUnit): UnitDecl => ({ id: unit.id, ...(unit.depends !== undefined ? { depends: unit.depends } : {}) })

// The phase to work on: the first ready one (nextReady over the index and the
// phases' `Depends:` fields; without them the serial order). undefined = every
// phase is done.
export function currentPhase(state: Pick<PhaseState, "phases" | "done">): PhaseUnit | undefined {
  const id = nextReady(state.phases.map(phaseDecl), state.done)
  return state.phases.find((unit) => unit.id === id)
}

// Types of the completed phases in index order (the shells' continue
// precheck and prefix guard compare it against the resolved phases value).
export function doneTypes(state: Pick<PhaseState, "phases" | "done">): string[] {
  return state.phases.filter((unit) => state.done.has(unit.id)).map((unit) => unit.type)
}

// Write or update a round's phase index from a phases value: the index plus a
// directory with todo.md per phase. Idempotent. On an existing index the
// matching prefix (same position, same type) is kept; the rest is replaced,
// which is allowed only for phases that are not done and whose directory holds
// nothing but todo.md — anything else throws before a file is touched.
// `open` (plans/0243 B) renders the Kind line — the caller passes it only at
// an open round's establishment; an existing index's kind is preserved below.
// `mode` (plans/0321 A2) renders the Mode line the same way: the caller
// passes the line's declared mode at the establishment alone, and an existing
// index keeps its record or its absence.
export async function syncPhaseIndex(dir: string, round: number, phases: string, open = false, mode?: string): Promise<PhaseUnit[]> {
  const { units, existing, keep } = await phaseSync(dir, round, phases)
  const name = roundDirName(round)
  if (existing) {
    if (keep === existing.phases.length && keep === units.length) return existing.phases
    for (const stale of existing.phases.slice(keep)) await rm(join(dir, stale.dir), { recursive: true, force: true })
  }
  for (const unit of units.slice(keep)) {
    await mkdir(join(dir, unit.dir), { recursive: true })
    const todo = join(dir, unit.dir, UNIT_PENDING)
    if (!(await Bun.file(todo).exists())) await Bun.write(todo, renderPhaseTodo(unit))
  }
  // The round kind is write-once: a re-sync of an open round's index keeps
  // the Kind line (the kind's phase list is its definition; the drift check
  // below pins it, so this render only happens at the establishment). The
  // mode record (plans/0321 A2) is write-once the same way, and a phased
  // round's tail re-sync does re-render its index: an existing index keeps
  // its record — or its absence, a round established before its line named a
  // mode never gains one — and only an index written here first takes the
  // caller's. The establishment is thus the record's one writer (P20).
  await Bun.write(join(dir, phaseIndexPath(round)), renderPhaseIndex(name, units, existing?.done ?? new Set(), existing?.open ?? open, existing ? existing.mode : mode))
  return units
}

// The phase units syncPhaseIndex would leave in the round, found without
// writing: it throws exactly what the sync would throw. Lets init validate
// before its first write (plans/0052 D7).
// types defaults to the directory's loaded phase types; a caller installing
// an intent bundle (plans/0079 §3) passes the bundle's parsed entries beside
// them, so the guard reconciles the round against the value the bundle will
// materialize, not the types that exist before its files land.
export async function plannedPhaseUnits(dir: string, round: number, phases: string, types: readonly PhaseTypeEntry[] = loadPhaseTypes(dir)): Promise<PhaseUnit[]> {
  const { units, existing, keep } = await phaseSync(dir, round, phases, types)
  return existing && keep === existing.phases.length && keep === units.length ? existing.phases : units
}

// The drift between a round's established phase index and a phases value
// (plans/0053 D34): the index's unstarted tail vs the units a sync would
// leave. The stop lines render from the struct — run shows the two full
// phase lists, plan pairs the tails after `keep`. undefined = nothing to
// re-sync: m mode has no phase lifecycle to drift (checked first, before
// any read); a missing index is an establish, not a drift; a complete
// round's index is history, the value then applies to the next round plan
// establishes (checked before the sync, so a value that would drop
// completed phases still returns undefined here); and an index in sync
// with the value matches plannedPhaseUnits exactly. A value the sync
// refuses (dropping a completed phase, a directory that holds work)
// surfaces as the error plannedPhaseUnits throws — the callers stop with
// it instead of re-syncing.
export type PhaseTailDrift = {
  round: number
  // The index's phases, and the units the sync would leave, in full.
  index: PhaseUnit[]
  planned: PhaseUnit[]
  // The length of the shared prefix (same position, same directory) the
  // sync keeps; the tails after it are the drift.
  keep: number
}

export async function phaseTailDrift(dir: string, round: number, phases: string): Promise<PhaseTailDrift | undefined> {
  if (phases === "m") return undefined
  const existing = await readPhases(dir, round)
  if (!existing) return undefined
  if (existing.open) return undefined // the kind's phase list is pinned (plans/0243 B)
  if (existing.phases.every((unit) => existing.done.has(unit.id))) return undefined
  const { units, keep } = await phaseSync(dir, round, phases)
  if (keep === existing.phases.length && keep === units.length) return undefined
  return { round, index: existing.phases, planned: units, keep }
}

// syncPhaseIndex's read and check half: the desired units, the current index
// and the length of their shared prefix.
async function phaseSync(dir: string, round: number, phases: string, types: readonly PhaseTypeEntry[] = loadPhaseTypes(dir)): Promise<{ units: PhaseUnit[]; existing: PhaseState | undefined; keep: number }> {
  const desired = resolvePhases(phases, types)
  // The refusal teaches (plans/0346 D4): the reason (phasesProblem — the
  // rule the value broke, the known types named) and where a round's value
  // comes from. In practice an unresolvable value reaches this check from
  // the roadmap alone — the config key is strict-validated at its load and
  // at the request — and a released line is judged once, at its release:
  // the estate's edit past the release (2026-12-04) met the advance as the
  // bare `invalid phases value` and named neither the rule nor the line.
  if (!desired) {
    throw new Error(
      `invalid phases value "${phases}" — ${phasesProblem(phases, types)} ` +
        "(a round's phases value comes from its `- R-NN <phases> — <goal>` line under ## Roadmap in docs/analysis.md: " +
        "the release gate judges a line once, and an edit after the release is caught here, at the advance)",
    )
  }
  const name = roundDirName(round)
  const units = desired.map((entry, i) => makeUnit(name, phaseId(i + 1), entry))
  const existing = await readPhases(dir, round)
  let keep = 0
  if (existing) {
    while (keep < existing.phases.length && keep < units.length && existing.phases[keep]!.dir === units[keep]!.dir) keep++
    for (const stale of existing.phases.slice(keep)) {
      if (existing.done.has(stale.id)) throw new Error(`phases "${phases}" would drop the completed phase ${stale.dir}/ from ${existing.index}`)
      const held = (await readdir(join(dir, stale.dir)).catch(() => [] as string[])).filter((file) => file !== UNIT_PENDING)
      if (held.length) {
        throw new Error(`phases "${phases}" would drop ${stale.dir}/ from ${existing.index}, but it already holds work (${held.join(", ")}); move it away manually first`)
      }
    }
  }
  return { units, existing, keep }
}

// The survey document of a human-gated phase (plans/0081 D14): the phase
// directory's survey.md — written by the survey pipeline's closing task,
// clarified by the person. The `Fork:` lines and the `Clarified: yes` line
// are driver protocol strings (whole-line, case-sensitive, like the other
// gate marks); a missing survey is a gate problem, never a silent pass (§7
// A6).
const SURVEY_NAME = "survey.md"
export const phaseSurveyDoc = (unit: PhaseUnit): string => join(unit.dir, SURVEY_NAME)

// The person's release line in a survey (D14.3): its presence simultaneously
// releases the phase and approves the proposed project brief (D15.2). The
// literal lives in document/roles (its grammar's module, since plans/0133 D8
// — the proposal extractors strip it as document punctuation) and is
// re-exported here, the gates' reader.
export { CLARIFIED_MARK } from "./document/roles"

// The `Fork:` lines a survey records (D14.2), in document order: each a scope
// fork stated with its options, project-level consequences and one
// `Recommend:` default. A list marker before the word is accepted
// ("- Fork: …"). Exported since plans/0116: the clarify command prints the
// lines it is about to accept the defaults of — the review is the command's
// own output, so it reads the same scan the gate's counters share.
export function forkLines(text: string): string[] {
  return text.split("\n").filter((line) => FORK_LINE.test(line))
}

// Near-miss fork lines (plans/0169 D3): a line whose first word, after list
// markers, emphasis or a number, is `Fork` with a colon — `1. Fork: …`,
// `**Fork:** …` — reads as a fork decision to a person but never parses as
// one, so the gate holds it until normalized to the `Fork:` grammar or
// removed. A decision line the scan cannot read must not pass unread.
export function nearMissForkLines(text: string): string[] {
  return text.split("\n").filter(
    (line) => FORK_NEAR_MISS.test(line) && !FORK_LINE.test(line),
  )
}

// The count of the survey's `Fork:` lines (the gate's open-fork check).
export function surveyForks(text: string): number {
  return forkLines(text).length
}

// Fork lines missing their `Recommend:` default (plans/0085 A3): the person
// decides from consequences plus one default, so a bare fork line is a gate
// problem, not merely poor style — the check is the marker's presence, the
// same tolerance as every other protocol string.
export function forksWithoutRecommend(text: string): number {
  return forkLines(text).filter((line) => !line.includes(RECOMMEND)).length
}

// Whether the person released the document (D14.3, scoped by plans/0169 D1):
// the mark counts as a whole line inside a trailing `## Release` section —
// the forward channel, `clarify` writes it, a region no session template
// carries — or as the legacy flush-left whole line the analysis stub and the
// driver-helper brief teach the person to hand-write and commit (kept
// counting so already-released documents stay released). Indented and fenced
// lines never count, anywhere: a session's "the person writes:" example —
// indented or inside a fence — is not the person's release.
export function clarifiedMark(text: string): boolean {
  let region = false
  let fence = false
  for (const line of text.split("\n")) {
    if (/^\s*```/.test(line)) {
      fence = !fence
      continue
    }
    if (fence) continue
    if (RELEASE_SECTION.test(line)) {
      region = true
      continue
    }
    // The legacy flush-left shape: no leading whitespace (an indented
    // example is never the person's release), the trailing \r of a CRLF
    // document tolerated like every trim-based protocol read.
    if (line.trim() === CLARIFIED_MARK && !/^\s/.test(line)) return true
    if (region && line.trim() === CLARIFIED_MARK) return true
  }
  return false
}

// The gates a phase must pass before it is marked done (plans/0049 G7): its
// type's own — a builtin type's fixed list, a custom type's `Gate:` line
// (src/phases/custom.ts), which may declare acceptance itself. (A config
// `acceptanceGate` once added the acceptance gate to listed builtin types;
// the key retired with the refused opt-ins, plans/0321 B3 — the type's own
// declaration is the one channel.)
export function phaseGates(unit: PhaseUnit): PhaseGate[] {
  return [...unit.entry.gates]
}

// Why a phase may not be marked done yet; empty = every gate passes.
// - verdict: verdict.md `Result: FAIL` blocks; no file or no result line
//   passes, like a task report without one (the run does not stop);
// - acceptance: acceptance.md must end its `Accepted:` lines with the
//   human's `Accepted: yes`;
// - human (plans/0081 D14.3): the phase directory's survey.md must exist
//   (a missing survey is a gate problem, never a silent pass), and when it
//   records at least one `Fork:` line the phase holds open — the acceptance
//   gate's control point, an awaiting-person pause, not a failure — until
//   the person's `Clarified: yes` line; a survey with zero `Fork:` lines
//   completes the phase like an ungated one. While held, fork lines missing
//   their `Recommend:` default are a second clarification problem (plans/
//   0085 A3): the person cannot decide from consequences alone.
export async function phaseGateProblems(dir: string, unit: PhaseUnit, gates: readonly PhaseGate[]): Promise<string[]> {
  const problems: string[] = []
  if (gates.includes("verdict")) {
    const doc = phaseVerdictDoc(unit)
    const result = parseResult(await Bun.file(join(dir, doc)).text().catch(() => ""))
    if (result?.type === "fail") problems.push(`verdict: ${doc} concludes Result: FAIL${result.reason ? ` (${result.reason})` : ""}`)
  }
  if (gates.includes("acceptance")) {
    const doc = phaseAcceptanceDoc(unit)
    const text = await Bun.file(join(dir, doc)).text().catch(() => undefined)
    if (text === undefined) problems.push(`acceptance: ${doc} is missing`)
    else if (!acceptanceMark(text).accepted) problems.push(`acceptance: ${doc} has no \`${ACCEPTED_MARK}\` line`)
  }
  if (gates.includes("human")) {
    const doc = phaseSurveyDoc(unit)
    const text = await Bun.file(join(dir, doc)).text().catch(() => undefined)
    if (text === undefined) {
      problems.push(`clarification: ${doc} is missing — the survey must exist before the phase can complete`)
    } else {
      const forks = surveyForks(text)
      const nearMiss = nearMissForkLines(text).length
      const proposal = briefProposal(text)
      // The person-pending shapes (plans/0169 D2/D3): open forks, a proposed
      // brief (whatever the fork count — the release mark approves both in
      // one act, D15.2), and near-miss fork lines the scan cannot read. All
      // hold awaiting the person; none completes the phase unread.
      if (nearMiss > 0 && !clarifiedMark(text)) {
        problems.push(
          `clarification: ${doc} carries ${nearMiss} near-miss Fork line(s) (\`1. Fork:\`, \`**Fork:**\`) the scan cannot read — normalize them to start with \`Fork:\` (or remove them) before the release; the release accepts exactly the strict lines' \`Recommend:\` defaults`,
        )
      }
      if ((forks > 0 || proposal !== undefined) && !clarifiedMark(text)) {
        problems.push(
          forks > 0 && proposal === undefined
            ? `clarification: ${doc} records ${forks} open Fork: line(s) — awaiting the person (add \`${CLARIFIED_MARK}\` to release the phase; it accepts every line's \`Recommend:\` default, overrides go beside the lines)`
            : forks > 0
              ? `clarification: ${doc} records ${forks} open Fork: line(s) and proposes a \`## Project brief\` — awaiting the person (add \`${CLARIFIED_MARK}\` to release the phase; it accepts every line's \`Recommend:\` default and installs the proposed brief, overrides go beside the lines)`
              : `clarification: ${doc} proposes a \`## Project brief\` — awaiting the person (add \`${CLARIFIED_MARK}\` to release the phase; the release installs the proposal as the project brief)`,
        )
        const bare = forksWithoutRecommend(text)
        if (bare > 0) {
          problems.push(
            `clarification: ${doc} has ${bare} Fork: line(s) without a \`Recommend:\` default — the person decides from project consequences plus one default`,
          )
        }
      }
    }
  }
  return problems
}

// Record a phase as complete: rename its todo.md to done.md and tick its index
// line (U2/U3). This is the single choke point for phase completion — the
// handover path and its interruption recovery both go through it — so the
// phase gates (0036 D8, plans/0049 G7) are checked here, where neither path
// can bypass them. Returns the gate problems; when there are any, nothing is
// renamed and the phase stays on its handover route. Idempotent.
export async function completePhase(dir: string, unit: PhaseUnit, gates: readonly PhaseGate[] = []): Promise<string[]> {
  const problems = await phaseGateProblems(dir, unit, gates)
  if (problems.length) return problems
  await renameUnitDone(dir, phaseRef(unit))
  await tickIndexLine(join(dir, "docs", unit.round, PHASE_INDEX_NAME), unit.id)
  return []
}

// Phase routing (D.2): blocked = an environment error such as an invalid or
// missing phase or task index (the CLI turns it into exit 1 with fix-it
// guidance). The routes carry the current phase's plan, loaded once here
// through the caller's read: the phases domain takes the task-index read and
// the advance channel as call inputs (0061 E3), so a driver caller passes
// tasks.ts's loadPlan and the shell's rendered channel (the shell seam's
// advanceChannel — the domain never builds a command from the bin,
// plans/0318) — the reads it already does — and P is the loaded plan's type,
// of which only the task statuses are read here.
export type PhaseRoute<P> =
  | { type: "complete" } // every phase done
  | { type: "plan"; phase: PhaseUnit; plan: P } // no tasks listed yet → planning session
  | { type: "execute"; phase: PhaseUnit; plan: P } // tasks left to run
  | { type: "handover"; phase: PhaseUnit; plan: P } // all of this phase's tasks done → handover
  | { type: "blocked"; reason: string }

export async function routePhase<P extends { tasks: readonly { status: string }[] }>(
  dir: string,
  deps: { loadPlan: (dir: string, phase: PhaseUnit) => Promise<P>; advance: string },
): Promise<PhaseRoute<P>> {
  const reason = (error: unknown) => (error instanceof Error ? error.message : String(error))
  let state: PhaseState | undefined
  try {
    state = await readPhases(dir)
  } catch (error) {
    return { type: "blocked", reason: reason(error) }
  }
  if (!state) {
    return {
      type: "blocked",
      // The rounds' opening command (plans/0053 D31, re-keyed by plans/0101
      // D4): phased projects advance with transfer, m mode keeps plan
      // (transfer refuses it) — the pointer names whichever the caller's
      // phases value runs, like status.ts's missing-index row; the caller
      // renders it (the mode split is the shell seam's, plans/0318).
      reason: `phase index ${phaseIndexPath(await currentRound(dir))} is missing; establish the round with ${deps.advance} first`,
    }
  }
  const phase = currentPhase(state)
  if (!phase) return { type: "complete" }
  let plan: P
  try {
    plan = await deps.loadPlan(dir, phase)
  } catch (error) {
    return { type: "blocked", reason: reason(error) }
  }
  if (plan.tasks.some((task) => task.status !== "done")) return { type: "execute", phase, plan }
  if (plan.tasks.length) return { type: "handover", phase, plan }
  return { type: "plan", phase, plan }
}

// The blocked-flow stop vocabulary (plans/0102, the invariants-6 funnel):
// every consumer of routePhase — and the phase machinery it fronts
// (readPhases, loadPlan, the tail-drift guards) — prints the blocked reason
// through these two forms, so the wording cannot drift across plan,
// transfer, close and the person-proxy brief. phaseFlowBlockedLine is
// the ⏸-prefixed terminal form; phaseFlowBlockedText is the bare message,
// the form the retired push run's status failure event carried.
function phaseFlowBlockedText(reason: string): string {
  return `phase flow blocked: ${reason}`
}

export function phaseFlowBlockedLine(reason: string): string {
  return `⏸ ${phaseFlowBlockedText(reason)}`
}

// Phase progress line (run banner and status): ✓ = done, ⊘ = closed (done
// without delivering; replaces ✓), ▶ = current. An open round names its kind
// (plans/0243 B): the round's one phase never completes until the person
// closes the round, and the marker keeps a reader from reading it as stalled.
export function formatPhases(state: Pick<PhaseState, "phases" | "done" | "closed" | "open">): string {
  const current = currentPhase(state)
  const mark = (unit: PhaseUnit) => (state.closed.has(unit.id) ? "⊘" : state.done.has(unit.id) ? "✓" : unit === current ? "▶" : "")
  const sides = state.phases.map((unit) => `${phaseLabel(unit)}${mark(unit)}`).join(" ")
  return state.open ? `${sides} (open round)` : sides
}

// —— Rounds (plans/0006-phases-design.md §M; round-directory plan) ——

// Round directory name docs/R-NN/: two-digit zero padding, natural carry;
// created at round start.
const ROUND_DIR_RE = /^R-(\d+)$/

// Phase directory name P<nn>-<type> inside a round directory.
const PHASE_DIR_RE = /^P\d{2,}-[a-z][a-z0-9-]*$/

// The qualified phase id's parse (plans/0341): `R-01.P02` — the runtime key
// qualifiedPhase formats — back to its round number and local id, judged by
// the two grammars that format it (ROUND_DIR_RE above, the id shape's own
// isUnitId); undefined for any other shape, the caller's conservative arm.
// One home beside the formatter: the executor ledger's completion read
// (src/executor-coordinator.ts) locates a unit's own phase by it.
export function parseQualifiedPhase(id: string | undefined): { round: number; id: string } | undefined {
  const [round, local, extra] = id?.split(".") ?? []
  const digits = round === undefined ? undefined : ROUND_DIR_RE.exec(round)
  return !digits || local === undefined || extra !== undefined || !isUnitId("phase", local) ? undefined : { round: Number(digits[1]), id: local }
}

// Current round (derived, no persisted state): round directories are created
// at round start, so the current round is the highest R-NN (no +1); a
// brand-new project is round 1. Only directories count (the readdir carries
// withFileTypes; a regular file named like a round — a stray export, a
// person's notes — is not a round, the sibling check of
// legacyLayoutProblem below).
export async function currentRound(dir: string): Promise<number> {
  const entries = await readdir(join(dir, "docs"), { withFileTypes: true }).catch(() => [])
  let max = 0
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const round = ROUND_DIR_RE.exec(entry.name)
    if (round) max = Math.max(max, Number(round[1]))
  }
  return Math.max(max, 1)
}

// Number of a new round (for round start): the current round + 1 once it is
// established (its phase index exists), otherwise the current derived value —
// a new project is 1, and a round directory left without an index by an
// interrupted continue is still being established, so continue re-runs on the
// same number (plans/0049 G6).
export async function nextRound(dir: string): Promise<number> {
  const round = await currentRound(dir)
  return (await roundEstablishing(dir, round)) || !(await roundRoot(dir, round)) ? round : round + 1
}

// Whether a round's directory exists without its phase index: an interrupted
// establishRound (continue crashed between mkdir and the index write).
export async function roundEstablishing(dir: string, round: number): Promise<boolean> {
  if (!(await roundRoot(dir, round))) return false
  return !(await Bun.file(join(dir, phaseIndexPath(round))).exists())
}

// Legacy layout detection (M3.7, plans/0047 R3): old-layout projects are not
// read — no compatibility read, no migration. Two shapes mark one:
// - a root PLAN.md (every pre-M3.4 layout had one, file or symlink);
// - a round directory docs/R-NN that holds entries but no P<nn>-<type>/
//   phase directory (the letter layout's handovers/, phase-docs/, PLAN.md).
// An empty round directory is not legacy: establishRound creates it right
// before the phase directories, so a crash in between leaves exactly that.
// Returns the usage-error message, or undefined for a new-layout (or empty)
// project.
export async function legacyLayoutProblem(dir: string): Promise<string | undefined> {
  const found: string[] = []
  if (await stat(join(dir, "PLAN.md")).then(() => true, () => false)) found.push("root PLAN.md")
  const entries = await readdir(join(dir, "docs"), { withFileTypes: true }).catch(() => [])
  for (const entry of entries) {
    if (!entry.isDirectory() || !ROUND_DIR_RE.test(entry.name)) continue
    const inner = await readdir(join(dir, "docs", entry.name), { withFileTypes: true }).catch(() => [])
    if (inner.length && !inner.some((item) => item.isDirectory() && PHASE_DIR_RE.test(item.name))) {
      found.push(`docs/${entry.name}/ without phase directories`)
    }
  }
  if (!found.length) return undefined
  return `legacy layout: start a new project (found ${found.join(", ")}; old-layout projects are not supported by this version — finish them on the auto-core release they started with)`
}

// A round's directory (repository-relative) when it exists.
export async function roundRoot(dir: string, round: number): Promise<string | undefined> {
  const root = roundDir(round)
  return (await stat(join(dir, root)).then((s) => s.isDirectory(), () => false)) ? root : undefined
}

// Round start (docs/R-NN, created at round start; everything inside is
// permanent — never renamed, moved or deleted):
// ① create the round directory (existing = idempotent resume, contents kept);
// ② the phase index and phase directories from `phases` (syncPhaseIndex);
// ③ the round brief stub round.md (written once; a human fills it in and
//    commits it with the rest of the setup — the round-start gate, plans/0049
//    G1/G2); phased flows only.
// The root AGENTS.md is not snapshotted into the round (AGENTS.md.bak retired,
// plans/0054 D1): it holds only the block the driver renders from the config.
// The no-phase mode ("m") establishes R-01 with its single implement phase the
// same way. The round defaults to currentRound (init / first run); a new round
// passes nextRound.
// An open round (plans/0243 B, `opts.open` from a released `open` roadmap
// line): the index records the Kind line and the brief is pre-seeded with the
// line's goal — the person's G1 review edits or accepts it, so the light
// round still opens bracketed by their round-start commit. A line naming a
// mode (plans/0329's slot) is recorded the same way (plans/0321 A2,
// `opts.mode`): the index's write-once Mode line, read by every render in
// the round — the establishment is its one writer, the caller having judged
// the name against the registry before anything is written.
export async function establishRound(dir: string, opts: { phases: string; round?: number; open?: { goal: string }; mode?: string }): Promise<{ round: number; root: string }> {
  const round = opts.round ?? (await currentRound(dir))
  const root = roundDir(round)
  await mkdir(join(dir, root), { recursive: true })
  await syncPhaseIndex(dir, round, opts.phases, opts.open !== undefined, opts.mode)
  // The no-phase mode has no round loop (plans/0048 §2), so no brief.
  const brief = join(dir, roundBriefPath(round))
  if (opts.phases !== "m" && !(await Bun.file(brief).exists())) {
    await Bun.write(brief, opts.open ? renderOpenRoundBrief(round, opts.open.goal) : renderRoundBrief(round))
  }
  return { round, root }
}

// Whether the current (or named) round is an open round (plans/0243 B): the
// one predicate every open-aware consumer reads (transfer's never-closing
// intercept, plan's open-round routes, the read-outs) — derived from the
// index's Kind
// line, no persisted state. A missing or unreadable index is not open (the
// caller's own routing names the real problem).
export async function roundIsOpen(dir: string, round?: number): Promise<boolean> {
  const state = await readPhases(dir, round).catch(() => undefined)
  return state?.open === true
}

// Knowledge documents of a round: the standard artifacts of its knowledge
// phase directories (P<nn>-knowledge/kb.md), repository-relative.
export async function roundKnowledgeDocs(dir: string, round: number): Promise<string[]> {
  const root = roundDir(round)
  const knowledge = phaseType("knowledge")!
  const names = (await readdir(join(dir, root), { withFileTypes: true }).catch(() => []))
    .filter((entry) => entry.isDirectory() && parsePhaseDir(entry.name)?.type === knowledge.type)
    .map((entry) => entry.name)
    .sort()
  return names.flatMap((name) => unitArtifactSpecs(knowledge.phaseArtifacts, join(root, name)).map((spec) => spec.path))
}

// Previous round's conclusions (injected into the new round's first phase
// planning session): ① an index of its phase directories; ② the full handover
// of its last completed phase; ③ its knowledge documents in full. Only
// distilled documents are injected; the session can open anything else from
// the index. A closed phase's index line carries ` (closed: <reason>)` (D16).
// No previous round directory, or nothing in it → undefined.
// Lenient: an unusable index drops ② and the closed suffixes, since a digest is
// prompt input and strict failure belongs to the routing's own readPhases.
export async function prevRoundDigest(dir: string): Promise<string | undefined> {
  const prev = (await currentRound(dir)) - 1
  if (prev < 1) return undefined
  const root = await roundRoot(dir, prev)
  if (!root) return undefined
  const dirs = (await readdir(join(dir, root), { withFileTypes: true }).catch(() => []))
    .filter((entry) => entry.isDirectory() && parsePhaseDir(entry.name))
    .map((entry) => entry.name)
    .sort()
  const state = await readPhases(dir, prev).catch(() => undefined)
  const last = state?.phases.filter((unit) => state.done.has(unit.id)).at(-1)
  const handover = last ? phaseHandoverDoc(last) : undefined
  const handoverText = handover ? await Bun.file(join(dir, handover)).text().catch(() => undefined) : undefined
  const knowledge: Array<{ file: string; text: string }> = []
  for (const file of await roundKnowledgeDocs(dir, prev)) {
    const text = await Bun.file(join(dir, file)).text().catch(() => "")
    if (text.trim()) knowledge.push({ file, text })
  }
  if (!dirs.length && !handoverText?.trim() && !knowledge.length) return undefined
  const parts = [`### Previous round (round ${prev}) phase directory index (${root}/)\n`]
  // AUTO-DECISION: a directory is matched to its phase by id alone (ids are
  // unique within a round's index), not by the full directory path.
  const closedSuffix = (name: string) => {
    const reason = state?.closed.get(parsePhaseDir(name)!.id)
    return reason === undefined ? "" : ` (closed: ${reason})`
  }
  parts.push(dirs.map((name) => `- ${root}/${name}/${closedSuffix(name)}`).join("\n"))
  if (handover && handoverText?.trim()) {
    parts.push(`\n### Previous round final handover (${handover})\n`)
    parts.push(handoverText.trim())
  }
  for (const doc of knowledge) {
    parts.push(`\n### Previous round migration knowledge (${doc.file})\n`)
    parts.push(doc.text.trim())
  }
  return parts.join("\n")
}
