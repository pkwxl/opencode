// Config fix (plans/0052 D10/D11): the rule table behind the shell's
// `fix` command. Every key retirement used to be only an error text telling a
// person what to edit; each rule here turns one into an executable step.
// Rules for the rules:
//   - Config layer only: .opencode/auto/config.json and the artifacts init
//     writes from it. Phase-index inconsistencies belong to `plan` (0052 D22).
//   - Three classes. fixable = deterministic and meaning-preserving; manual =
//     report only, never guess (a key outside its range: which value was
//     meant is a human decision); info = recorded state, nothing to
//     repair (plans/0135: the note names an expected posture and its channel,
//     never a person act — it fails no gate and asks nothing of anyone).
//   - Only keys that fail to load or silently lose their meaning are broken.
//     Valid alternative spellings (a phases array, parallel "none") are left
//     alone.
//   - config.json is rewritten from its own raw record, so unknown keys and
//     every key no rule names survive: fix never resets other keys.
//   - The artifact rules render from the config, so they run only when the
//     config loads strictly once the key rules are applied; otherwise they are
//     reported as skipped.
//   - Files a person may have edited (brief.md) are only written when missing,
//     as init does. One exception: moving the retired source/destDir into
//     brief.md (appends to its sections, recognizing its own already-landed
//     block so the interrupted move never appends twice — plans/0215 D1).
//     The host's own configuration file (opencode.json) is no fix surface at
//     all (plans/0296): never written, never read, never judged here.
// validateProjectConfig stays strict: run, status and amend name `fix`
// in a strict failure when a key rule applies (fixHint); `fix --dryrun`
// lists the same findings without writing.
import { join } from "node:path"
import { ensurePointer } from "./agents-block"
import { provenanceComparison } from "./bundle"
import { appendToSection, BRIEF_FILE, BRIEF_SOURCE_HEADING, BRIEF_TARGET_HEADING, writeBrief } from "./brief"
import {
  CONFIG_FILE,
  RETIRED_KEYS,
  retiredValue,
  saveConfigRecord,
  validateProjectConfig,
  type ProjectConfig,
} from "./config"
import {
  ensureGitignore,
  ensureNestedGitignore,
  removeGitignoreEntry,
  retiredGitignoreEntries,
} from "./gitignore"
import { ANALYSIS_DOC, roundDirName } from "./docpaths"
import { formulationPolicyFindings } from "./executor-steps"
import { provenanceFindings } from "./provenance"
import { currentPhase, currentRound, readPhases, type PhaseState } from "./phases"
import { modeNote, modeNoteText, supersedingPhases } from "./roadmap"
import { loadIntents } from "./intent/load"
import { shellProfile } from "./shell"

type FixFinding = {
  class: "fixable" | "manual" | "info"
  // The file the finding is about, relative to the target directory.
  path: string
  problem: string
  // What fix does about it (fixable findings only).
  change?: string
  policyDrift?: true
}

export type FixPlan = {
  // No config.json: there is nothing to fix; the directory needs init. (A
  // directory holding only the legacy .auto/config.json is one of these — the
  // fallback that once wrote the file from the old mode is retired, plans/0331.)
  uninitialized: boolean
  findings: FixFinding[]
  // Why the artifact rules did not run; undefined when they ran.
  skipped?: string
  // The writes behind the fixable findings, applied in this order.
  writes: { path: string; apply: () => Promise<unknown> }[]
}

// The key rules over the raw config.json: the fixed record (undefined when the
// file does not parse) and, when source/destDir move, the new brief text.
type KeyPlan = { uninitialized: boolean; findings: FixFinding[]; record?: Record<string, unknown>; brief?: string }

// The keys `fix` drops every stored copy of, the tool's own floors included —
// the value-sensitive retired keys (the subtask rule's shape, plans/0325 D1;
// the refused opt-ins, plans/0321 B3; the keys with no reader, plans/0328):
// a floor loads ignored and a failing value is strict, and a discard is named
// with its value either way.
const DROPPED_RETIRED_KEYS = [
  "testByDriver",
  "handoverTest",
  "acceptanceGate",
  "contextLimit",
  "idleTime",
  "idleMax",
  "autoNumber",
  "wrapup",
  "lanes",
  "agent",
] as const

// The watchdog's first spelling (plans/0328): never `ProjectConfig` members in
// this corpus's history — the loader read them as fallbacks and fix renamed
// them. The fallbacks are gone, so the loader ignores them like any unknown
// key (a row in RETIRED_KEYS would fail a working project at any value), and
// fix drops each as a named discard: the rename target left with the watchdog.
const WATCHDOG_FIRST_SPELLING = ["verifyIdle", "verifyMax"] as const

async function planKeys(dir: string): Promise<KeyPlan> {
  const text = await Bun.file(join(dir, CONFIG_FILE)).text().catch(() => undefined)
  if (text === undefined) return { uninitialized: true, findings: [] }
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch (error) {
    return { uninitialized: false, findings: [{ class: "manual", path: CONFIG_FILE, problem: `not valid JSON: ${error instanceof Error ? error.message : String(error)}` }] }
  }
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    return { uninitialized: false, findings: [{ class: "manual", path: CONFIG_FILE, problem: "must be a JSON object" }] }
  }
  let record = { ...(raw as Record<string, unknown>) }
  const findings: FixFinding[] = []
  const drop = (key: string, problem: string, change = "drop the key") => {
    findings.push({ class: "fixable", path: CONFIG_FILE, problem, change })
    delete record[key]
  }
  if (retiredValue("commit", record.commit)) drop("commit", "commit: false is retired (unified commit is a completion condition)")
  if ("verify" in record) drop("verify", `verify: ${JSON.stringify(record.verify)} is retired (task-level acceptance was removed)`)
  // plans/0325 D1: every stored copy, the tool's own `off` included (the
  // value-sensitive retired key — off and ondemand load ignored, the rest
  // fail strictly; a discard is named with its value either way).
  if ("subtask" in record) drop("subtask", `subtask: ${JSON.stringify(record.subtask)} is retired (whole-task sessions are the only mode)`)
  // plans/0321 B3 and plans/0328: every stored copy, the tool's own floors
  // included (the value-sensitive retired keys — a floor loads ignored, the
  // rest fails strictly; a discard is named with its value either way).
  for (const key of DROPPED_RETIRED_KEYS) {
    if (key in record) drop(key, `${key}: ${JSON.stringify(record[key])} is retired (${RETIRED_KEYS[key].why})`)
  }
  for (const key of WATCHDOG_FIRST_SPELLING) {
    if (key in record) drop(key, `${key}: ${JSON.stringify(record[key])} is retired (the script watchdog left with the push run — neither spelling has a reader)`)
  }
  let brief: string | undefined
  let briefRead: string | undefined
  for (const [key, heading, lines] of [
    ["source", BRIEF_SOURCE_HEADING, sourceLines],
    ["destDir", BRIEF_TARGET_HEADING, targetLines],
  ] as const) {
    if (!(key in record)) continue
    // The stub model retired (plans/0081 D11): a missing brief starts empty —
    // appendToSection adds the heading — and is no finding of its own.
    if (brief === undefined) {
      brief = (await Bun.file(join(dir, BRIEF_FILE)).text().catch(() => undefined)) ?? ""
      briefRead = brief
    }
    const body = lines(record[key])
    // The interrupted-move shape (plans/0215 D1): applyFix writes the brief
    // before the config, so a kill between the two writes leaves the moved
    // value on disk while the config still holds the retired key — the
    // re-derivation must recognize its own block, not append it again. A
    // hand move following the retired-key message's own teaching lands the
    // same bytes and is recognized the same way; a differently-worded value
    // never matches and keeps the append below.
    if (sectionHolds(brief, heading, body)) {
      drop(key, `${key} is retired (the migration source and target are intent, not configuration)`, `its value already sits in ${BRIEF_FILE} under ${heading}; drop the key`)
      continue
    }
    brief = appendToSection(brief, heading, body)
    drop(key, `${key} is retired (the migration source and target are intent, not configuration)`, `move its value into ${BRIEF_FILE} under ${heading}, then drop the key`)
  }
  // The brief text is returned only when a move actually changed it (plans/
  // 0215 D1): the interrupted re-run derives the disk it already wrote, so
  // its plan carries the config write alone.
  return { uninitialized: false, findings, record, brief: brief !== undefined && brief !== briefRead ? brief : undefined }
}

// Whether the section already holds `body` as a byte-exact run of whole
// lines (plans/0215 D1 — the move's recognition of its own landed block; the
// section bounds are appendToSection's own grammar). Never a content match:
// only the rendering the tool itself derives from the record can hit.
function sectionHolds(text: string, heading: string, body: string): boolean {
  const lines = text.split("\n")
  const start = lines.findIndex((line) => line.trim() === heading)
  if (start === -1) return false
  let end = lines.findIndex((line, i) => i > start && /^#{1,2}\s/.test(line.trim()))
  if (end === -1) end = lines.length
  const section = lines.slice(start + 1, end)
  const block = body.trimEnd().split("\n")
  for (let i = 0; i + block.length <= section.length; i++) {
    let holds = true
    for (let j = 0; j < block.length; j++) {
      if (section[i + j] !== block[j]) {
        holds = false
        break
      }
    }
    if (holds) return true
  }
  return false
}

// The retired keys as brief text, worded like the retired phase-plan inputs.
function sourceLines(value: unknown): string {
  const source = value as { dir?: unknown; path?: unknown } | null
  if (typeof source?.dir === "string" && typeof source.path === "string") {
    return [
      `- Source-system directory (relative to the working directory): \`${source.dir}\``,
      `- Source-module path (relative to the source-system directory): \`${source.path}\``,
    ].join("\n")
  }
  return `- Migration source (moved from ${CONFIG_FILE}): \`${JSON.stringify(value)}\``
}

function targetLines(value: unknown): string {
  if (typeof value === "string") return `- Migration-target directory (relative to the working directory): \`${value}\` — migrated code is written here`
  return `- Migration target (moved from ${CONFIG_FILE}): \`${JSON.stringify(value)}\``
}

// Computes the whole plan without writing: the shell prints it, gates and
// confirms, then applies exactly these writes (applyFix).
export async function planFix(dir: string): Promise<FixPlan> {
  const keys = await planKeys(dir)
  if (keys.uninitialized) return { uninitialized: true, findings: [], writes: [] }
  const findings = [...keys.findings]
  const writes: FixPlan["writes"] = []
  if (keys.brief !== undefined) {
    const brief = keys.brief
    writes.push({ path: BRIEF_FILE, apply: () => writeBrief(dir, brief) })
  }
  const record = keys.record
  if (!record) return { uninitialized: false, findings, writes, skipped: `${CONFIG_FILE} does not parse` }
  if (keys.findings.some((finding) => finding.class === "fixable")) writes.push({ path: CONFIG_FILE, apply: () => saveConfigRecord(dir, record) })
  let config: ProjectConfig
  try {
    config = validateProjectConfig(record, dir)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    findings.push({ class: "manual", path: CONFIG_FILE, problem: message.startsWith(`${CONFIG_FILE} `) ? message.slice(CONFIG_FILE.length + 1) : message })
    return { uninitialized: false, findings, writes, skipped: `${CONFIG_FILE} does not load` }
  }
  const fixable = (path: string, problem: string, change: string, apply: () => Promise<unknown>) => {
    findings.push({ class: "fixable", path, problem, change })
    writes.push({ path, apply })
  }

  // The block embeds intent-pack text, so it renders against the project's packs.
  let packs: string | undefined
  try {
    loadIntents(dir)
  } catch (error) {
    packs = error instanceof Error ? error.message : String(error)
  }
  if (packs !== undefined) findings.push({ class: "manual", path: "AGENTS.md", problem: `the opencode-auto block renders from the intent packs, which do not load: ${packs}` })
  else {
    const preview = await ensurePointer(dir, { dryRun: true })
    const problems = [
      ...(preview.block === "inserted" ? ["the opencode-auto block is missing"] : []),
      ...(preview.block === "replaced" ? ["the opencode-auto block differs from the current config render"] : []),
      ...(preview.legacyRemoved ? [`${preview.legacyRemoved} legacy/stray opencode-auto marker block(s)`] : []),
    ]
    if (problems.length) {
      fixable("AGENTS.md", problems.join("; "), "write the current block and remove the stray ones", () => ensurePointer(dir))
    }
  }

  if (await ensureGitignore(dir, { dryRun: true })) fixable(".gitignore", "lacks the tmp/ or .auto/ entry", "append the missing entries", () => ensureGitignore(dir))
  // The nested-repository entries (plans/0138): init stamps the set at init
  // time; a repository that appears later (or a pre-0138 clone whose partial
  // .gitignore never carried them) would be absorbed by the parent's unified
  // commit as a gitlink.
  if ((await ensureNestedGitignore(dir, { dryRun: true })).length) {
    fixable(".gitignore", "lacks an entry for a nested git repository in the tree", "append the entry (the parent's unified commit would otherwise absorb the repository as a gitlink)", () => ensureNestedGitignore(dir))
  }
  // The retired entries (plans/0138): pre-0138 init ignored the .gitignore
  // itself, so it never reached git — every fresh clone lost the whole ignore
  // set (the first run's housekeeping commit then tracking a partial file).
  // The self-entry is the tool's own surface: stripped here, the file
  // surfaces untracked and lands in git with the next commit. (The
  // /opencode.json entry left this family with plans/0296 — the file is the
  // person's, and a line about it is theirs to own or drop.)
  const retired = await retiredGitignoreEntries(dir)
  if (retired.includes("/.gitignore")) {
    fixable(".gitignore", "holds the retired /.gitignore entry (the ignore set is a tracked project surface since plans/0138 — a self-ignored file never reached git, and every fresh clone lost the whole set)", "remove the entry (the file surfaces untracked and lands in git with the next commit)", () => removeGitignoreEntry(dir, "/.gitignore"))
  }

  // The bundle provenance findings (plans/0100 D3): manual only — a charter
  // change is not meaning-preserving, so the class stays out of the fixable
  // set by the rule table's own contract, and `sync` owns the write side.
  // Report-only: the write list gains nothing, and the findings appear
  // exactly when a stamp exists and a managed file is stale or edited.
  {
    const comparison = await provenanceComparison(dir)
    if (comparison !== undefined) {
      for (const finding of provenanceFindings(comparison)) findings.push({ class: "manual", path: finding.path, problem: finding.problem })
    }
  }
  // The roadmap supersession (plans/0114 D2, divergence-only since 0136): a
  // released roadmap's line for the current round is that round's phase list
  // (plans/0101 D5) — the config key then silently loses its meaning for the
  // round. Nothing is wrong with the config: the person reshapes rounds by
  // moving roadmap lines, and a valid key is never rewritten — so the note is
  // info, not manual (plans/0135): an expected posture recorded against
  // "cleaning up" the key, it names no person act, exits 0 alone, and no edit
  // of the file could clear it. It fires only on a real divergence
  // (supersedingPhases resolves both values through the establishment
  // registry): an agreeing pair is the designed state — the line establishes
  // exactly what init stamped — and no note surfaces to read as drift. m mode
  // never consults the roadmap; a round the roadmap does not cover keeps the
  // key as its live establishment authority and names nothing.
  const round = await currentRound(dir)
  if (config.phases !== "m") {
    const superseded = await supersedingPhases(dir, config.phases, round)
    if (superseded !== undefined) {
      findings.push({
        class: "info",
        path: CONFIG_FILE,
        problem: `phases (config "${config.phases}"): ${roundDirName(round)}'s line establishes "${superseded.phases}" under the released roadmap of ${ANALYSIS_DOC} — nothing to repair (reshape the round by moving its line)`,
      })
    }
  }
  // The mode's note (plans/0329, re-keyed on the round's record by plans/0321
  // A2): the standing mode, the round's index record and its covering
  // line's declaration, compared (modeNote, roadmap.ts — the same facts
  // `status` renders). The record is read with the index's one reader; an
  // index that does not read is no mode finding of fix's (phase-index
  // inconsistencies belong to `plan`, 0052 D22), so the note waits on it.
  // A record naming a mode the project cannot load is no recorded state —
  // every step of the round that renders under the mode is refused until it
  // loads again — so, while the round has a current phase, it is manual:
  // report only, never a guess between restoring the mode and correcting
  // the line, the two remedies the problem names. A complete round renders
  // nothing and is no finding (the executor answers `done` there). The note
  // itself is m-guarded, the roadmap's; the record's refusal is not.
  let state: PhaseState | undefined
  let readable = true
  try {
    state = await readPhases(dir, round)
  } catch {
    readable = false
  }
  if (readable) {
    const phase = state && currentPhase(state)
    if (phase !== undefined) {
      for (const finding of await formulationPolicyFindings(dir, phase)) findings.push({ class: "info", ...finding, policyDrift: true })
    }
    const note = await modeNote(dir, config.mode, round, state)
    if (note?.kind === "unloadable") {
      if (state !== undefined && currentPhase(state) !== undefined) findings.push({ class: "manual", path: state.index, problem: note.problem })
    } else if (note !== undefined && config.phases !== "m") {
      findings.push({ class: "info", path: CONFIG_FILE, problem: `mode (config "${config.mode}"): ${modeNoteText(note, round, config.mode)}; nothing to repair` })
    }
  }
  // A missing brief is no longer a finding (plans/0081 D11): omitted seed
  // writes no file, and the analysis phase proposes the brief in its round.
  return { uninitialized: false, findings, writes }
}

export async function applyFix(plan: FixPlan): Promise<void> {
  for (const write of plan.writes) await write.apply()
}

// The plan as the shell prints it (and the tests read it): one line per finding.
export function formatFixPlan(plan: FixPlan): string {
  const line = (finding: FixFinding) =>
    finding.class === "fixable"
      ? `  fix: ${finding.path}: ${finding.problem} → ${finding.change}`
      : `  ${finding.class}: ${finding.path}: ${finding.problem}`
  return [...plan.findings.map(line), ...(plan.skipped ? [`  skipped: the AGENTS.md block and .gitignore checks (${plan.skipped})`] : [])].join("\n")
}

// The hint a strict config failure ends with when a key rule would repair it
// (0052 D11): undefined when none applies.
export async function fixHint(dir: string): Promise<string | undefined> {
  const keys = await planKeys(dir)
  return keys.findings.some((finding) => finding.class === "fixable") ? `fix: ${shellProfile().bin} fix ${dir}` : undefined
}
