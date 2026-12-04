// The roadmap grammar of docs/analysis.md's `## Roadmap` (plans/0084, the
// establishment authority since plans/0101 D5): the machine-parsed round
// lines `- R-NN <phases> — <goal>` and the released readers over them — a
// line rules only once the person released the document with a whole-line
// `Clarified: yes`. Since plans/0243 B a line's phases slot may carry the
// reserved kind word `open` alone — `- R-NN open — <goal>`, the open round
// (the light maintenance kind: one implicit implement phase, no formulation,
// no handover, closing by transfer at the person's `## Close`).
// Since plans/0329 (plans/0321 Stage A1) a line may declare the round's mode
// after its phases value — `- R-NN <phases> mode <name> — <goal>` — one legal
// spelling, the keyword and a registered mode's name, both inside the phases
// slot's charset on purpose: a binary from before the slot reads the line as a
// phases value it cannot resolve and refuses it naming the line, in every
// flow. A spelling outside the charset does not parse there: on the ordinary
// path it meets the roadmap-exhausted stop, whose sentence misstates the
// document, and on an interrupted start it opens the round from config
// unmarked (the slice's measurement, plans/0329). Since plans/0332 transfer
// names a malformed bullet for the next round and holds establishment.
// A line naming no mode is
// the floor. The renders follow the line's mode from the round's index, Stage
// A2's record (plans/0330): the establishment writes the line's mode once
// into the round's `Mode:` line, every render in the round reads it, and an
// index carrying none — every round established before the record — reads
// the standing mode (config `mode`).
// Split from src/analysis.ts (plans/0114 D4, provenance's
// precedent) so the runtime plane reaches the readers beside the pipeline
// (`fix`'s supersession finding names the config key a covering roadmap
// retires); analysis keeps the release grammar gates and the establishment
// resolution that composes these. Pure parsing plus the one file read;
// clarifiedMark comes from the phases domain like analysis's own use of it.
import { join } from "node:path"
import { bundleForIntent, bundleModeNotice } from "./bundle"
import { ANALYSIS_DOC, roundDirName } from "./docpaths"
import { resolveRoundMode } from "./mode"
import { clarifiedMark, type PhaseState } from "./phases"
import { loadPhaseTypes } from "./phases/custom"
import { OPEN_KIND, phasesProblem, resolvePhases, type PhaseTypeEntry } from "./phases/registry"

// One planned round of the roadmap: `- R-01 adm — <goal>`. The phases value
// is the phases grammar (the config key's own) — a letter preset or a comma-separated
// type-id list, spaces around the ids accepted and normalized away on
// capture (a session's natural `a, b, c` list parses; the line grammar must
// accept exactly what the phases grammar accepts, or a correct fix bounces);
// the separator is an em dash, with `--` accepted as the ASCII spelling.
// The optional mode slot (plans/0329) follows the phases value: the keyword
// `mode`, ASCII spaces, and a name beginning with a lowercase letter. A
// registered mode's name is the one legal value, and the registry judges it —
// the release (src/analysis.ts) and the establishment (src/plan.ts) — so no
// second copy of the mode name grammar stands here (P5). The separators are
// the ASCII space alone, as the phases charset's whitespace is: a tab or a
// non-ASCII space in the slot leaves the line unparsed on this binary and on
// one from before the slot alike, no second spelling for a newer binary alone
// (P13). The phases group stays lazy and its charset unchanged: it stops at
// the first point the rest of the line matches, so a legal slot is the slot
// and a phase type id carrying the letters (`read-mode`, a last id named
// `mode`) is still a type id — a valid phases value never holds a space that
// is not beside a comma. A spelling outside the charset (`mode:fix`,
// `Mode:fix`, a capitalized name) does not parse; the bare keyword with no
// name after it parses as a phases value that does not resolve — both are
// named at the release, neither silently a mode-less line.
// Lines that do not match anywhere in the document are prose and ignored —
// the whole-document scan is the survey `Fork:` line's rule (a roadmap line
// under a scratch heading still counts: the person reads the whole file
// before releasing, and so does the driver).
const ROADMAP_LINE = /^\s*[-*]\s*R-(\d+)\s+([a-z][a-z0-9,() -]*?)(?: +mode +([a-z]\S*))?\s+(?:—|--)\s*(.+)$/

// CRLF normalized once at entry (the phase-type file's precedent,
// src/phases/custom.ts): `.` never matches a `\r`, so a CRLF line split on
// `\n` would fail the line grammar without any near-miss to see. Exported so
// the release gate's near-miss scan (analysis.ts) reads the same normalized
// view the reader parses — one grammar, never two verdicts for the same
// bytes (P13).
export const normalizeNewlines = (text: string): string => text.replace(/\r\n/g, "\n")

// The open-round kind word `OPEN_KIND` lives in the registry's vocabulary
// table (src/phases/registry.ts, plans/0243 B): the reserved word alone in a
// line's phases slot — `- R-05 open — <goal>` — marks the light round kind
// (a single implicit implement phase that never hands over or auto-closes;
// tasks enter through task-add, the round closes by
// transfer once the person fills `## Close`). The word establishes phases
// "implement" by definition; it is never a phase-type id, and `open` beside
// other tokens is a release problem analysis.ts names (one legal spelling).

// `mode` (plans/0329) is present exactly when the line carries the slot — the
// mode the person declared for the round, judged against the registry by the
// release and the establishment; absent on every mode-less line.
export type RoadmapRound = { round: number; phases: string; goal: string; kind?: "open"; mode?: string }

export function roadmapModeNotices(rounds: readonly RoadmapRound[], intent: string | undefined): string[] {
  if (intent === undefined || !rounds.some((entry) => entry.mode !== undefined)) return []
  const bundle = bundleForIntent(intent)
  return rounds.flatMap((entry) => {
    const notice = bundleModeNotice(bundle, entry.mode, `the ${roundDirName(entry.round)} roadmap line in ${ANALYSIS_DOC}`,
      (expected) => `To use the bundle's mode, set \`mode ${expected}\` on the roadmap line of an unopened round.`)
    return notice === undefined ? [] : [notice]
  })
}

// Every roadmap round line in the document, in order (whole-document scan).
// An open-kind line carries `phases: "implement"` (the kind's definition) and
// `kind: "open"`; consumers that compare phases values skip kind lines (the
// divergence predicate below), and the establishment resolves them like any
// other line. The mode slot rides either kind of line.
export function roadmapRounds(text: string): RoadmapRound[] {
  const rounds: RoadmapRound[] = []
  for (const line of normalizeNewlines(text).split("\n")) {
    const match = ROADMAP_LINE.exec(line)
    if (!match) continue
    const round = Number(match[1]!)
    const goal = match[4]!.trim()
    const phases = match[2]!.replace(/\s+/g, "")
    const slot = match[3] === undefined ? {} : { mode: match[3] }
    rounds.push(phases === OPEN_KIND ? { round, phases: "implement", goal, kind: OPEN_KIND, ...slot } : { round, phases, goal, ...slot })
  }
  return rounds
}

// The release check and the next-round stop recognize the same malformed
// bullets. Keep the numeric address even when formatting obscures the slot.
const ROUNDLIKE_BULLET = /^\s*[-*]\s*\*{0,2}\s*R-(\d+)/

export function roadmapNearMisses(text: string, round?: number): string[] {
  return normalizeNewlines(text).split("\n").flatMap((line) => {
    const match = ROUNDLIKE_BULLET.exec(line)
    if (!match || (round !== undefined && Number(match[1]) !== round) || ROADMAP_LINE.test(line)) return []
    const head = line.trim()
    return [head.length > 64 ? `${head.slice(0, 64)}…` : head]
  })
}

// The problem sentence of a released line whose phases value does not
// resolve (plans/0101 D5's letter; one home since plans/0346 D5, which gave
// it a second reader): the round, the value and the rule it broke
// (phasesProblem — the known types named). The establishment appends its
// remedy (src/plan.ts establishRoundSetup), the wire's admission its own
// (src/executor-steps.ts); a reader composes, never re-spells.
export function roadmapLineProblem(round: number, value: string, types: readonly PhaseTypeEntry[]): string {
  return `the roadmap of ${ANALYSIS_DOC} plans ${roundDirName(round)} with "${value}", which this project cannot establish: ${phasesProblem(value, types)}`
}

export async function releasedRoadmapAdvance(dir: string, round: number): Promise<
  { kind: "malformed"; line: string } | { kind: "exhausted" } | undefined
> {
  const raw = await releasedRoadmapText(dir)
  if (raw === undefined) return undefined
  const rounds = roadmapRounds(raw)
  if (rounds.some((entry) => entry.round === round)) return undefined
  const [line] = roadmapNearMisses(raw, round)
  if (line !== undefined) return { kind: "malformed", line }
  if (rounds.length) return { kind: "exhausted" }
  return undefined
}

async function releasedRoadmapText(dir: string): Promise<string | undefined> {
  const raw = await Bun.file(join(dir, ANALYSIS_DOC)).text().catch(() => undefined)
  return raw !== undefined && clarifiedMark(raw) ? raw : undefined
}

export function nextRoundModeText(round: number): string {
  return `To select a mode for ${roundDirName(round)}, use \`- ${roundDirName(round)} <phases> mode <name> — <goal>\` under ## Roadmap in ${ANALYSIS_DOC} before the round opens. Omit \`mode <name>\` to use the standing mode.`
}

export function roundModeText(round: number, recorded: string | undefined, standing: string): string {
  const name = roundDirName(round)
  return recorded === undefined
    ? `${name} renders under the standing mode "${standing}"`
    : `${name} renders under "${recorded}", recorded in its phase index at establishment`
}

// The roadmap's phases value for one round, undefined when the roadmap plans
// no line for it (the person diverged, or the roadmap ends before it).
export function roadmapPhases(text: string, round: number): string | undefined {
  return roadmapRounds(text).find((entry) => entry.round === round)?.phases
}

// The released roadmap's line for one round, undefined when no analysis
// exists, when it is not released yet (no whole-line `Clarified: yes` — an
// unreleased roadmap is not the person's decision and never rules), or when
// the roadmap plans no line for the round.
export async function releasedRoadmapRound(dir: string, round: number): Promise<RoadmapRound | undefined> {
  const raw = await releasedRoadmapText(dir)
  if (raw === undefined) return undefined
  return roadmapRounds(raw).find((entry) => entry.round === round)
}

// The resolved comparison behind the divergence note (plans/0136): both
// values resolve through the same registry the round's establishment uses,
// so a letter preset and its type-id list spell one value and the note
// surfaces only a real divergence. A line value that fails to resolve reads
// as divergent (fail loud, P12): it is the person's word and establishment
// will judge it; the config side is strict-loaded before every caller
// reaches here. An open-kind line (plans/0243 B) never diverges: its phases
// slot is a round kind, not a phases value — comparing it against config
// would be a category error, and the kind's "implement" holds by definition.
export async function phasesDiverge(dir: string, configPhases: string, covered: RoadmapRound): Promise<boolean> {
  if (covered.kind === OPEN_KIND) return false
  const types = loadPhaseTypes(dir)
  const resolved = (value: string) => resolvePhases(value, types)?.map((entry) => entry.type).join(",")
  const configIds = resolved(configPhases)
  return configIds === undefined || configIds !== resolved(covered.phases)
}

// The covering line whose phases diverge from the config key's — undefined
// when the round is not covered, and when it is covered but agrees (the
// designed state: the line establishes exactly what init stamped, and no
// note surfaces to read as drift).
export async function supersedingPhases(dir: string, configPhases: string, round: number): Promise<RoadmapRound | undefined> {
  const covered = await releasedRoadmapRound(dir, round)
  return covered !== undefined && (await phasesDiverge(dir, configPhases, covered)) ? covered : undefined
}

// The mode note's facts for one round (plans/0329's recorded-state note for
// the line's slot, re-keyed on the round's record by plans/0321 A2). Until
// the record the note compared the line's mode with the standing one alone —
// the line was all there was. A round now renders under its index's record
// (`Mode: <name>`, written once at the establishment), and the line is what
// the *next* establishment reads: the note compares three — the standing
// mode (config `mode`), the record, and the covering line's declaration —
// and surfaces when they are not one mode, each disagreement named with
// which one the round renders under (two homes, and the person is told
// which wins — 0137's diagnosis, 0329's rule). `state` is the round's phase
// index as readPhases read it; undefined = no round established. Undefined
// again = agreement everywhere, the designed state (0136 D3's rule, nothing
// surfaces to read as drift): a mode-less line, a record equal to the
// standing mode, a line still naming the record. The caller guards m mode,
// as for the phases: it never consults the roadmap.
export type ModeNote =
  // The round carries no record while its line names a mode other than the
  // standing one — plans/0329's note, made true by what the round does:
  // `established` says whether an establishment is still to read the line,
  // and `loadable` whether the mode it names still loads — the note promises
  // a render only when the establishment will not refuse the line.
  | { kind: "unrecorded"; line: RoadmapRound; established: boolean; loadable: boolean }
  // The round's record names a mode the project cannot load: nothing of the
  // round renders under it, so this is no recorded state — the caller's
  // warning, the reader's own problem (named with the round's index). Judged
  // here, once, so no caller can print a render that does not happen.
  | { kind: "unloadable"; mode: string; problem: string }
  // The round renders under `mode`, its record. `displaced`: other than the
  // standing mode, so the config value never applies to this round. `edited`:
  // the covering line of a released roadmap no longer declares the record —
  // its slot rewritten ("another mode") or removed ("no mode") after the
  // establishment, or the roadmap no longer covering the round ("no line");
  // undefined while the line declares it (its slot, else the standing mode)
  // and whenever no released roadmap rules (an unreleased document is
  // mid-edit, never a decision).
  | { kind: "recorded"; mode: string; displaced: boolean; edited: "another mode" | "no mode" | "no line" | undefined; line: RoadmapRound | undefined }

export async function modeNote(dir: string, standingMode: string, round: number, state: Pick<PhaseState, "mode"> & { index?: string } | undefined): Promise<ModeNote | undefined> {
  const released = await releasedRoadmapRounds(dir)
  const covered = released?.find((entry) => entry.round === round)
  if (state?.mode === undefined) {
    if (covered?.mode === undefined || covered.mode === standingMode) return undefined
    // The line's mode is the establishment's to judge (plans/0329 D4); the
    // note only says whether the round will render under it.
    const loadable = resolveRoundMode(dir, undefined, covered.mode).ok
    return { kind: "unrecorded", line: covered, established: state !== undefined, loadable }
  }
  const resolved = resolveRoundMode(dir, state.mode, standingMode, state.index)
  if (!resolved.ok) return { kind: "unloadable", mode: state.mode, problem: resolved.problem }
  const displaced = state.mode !== standingMode
  // The line judges nothing unless a released roadmap rules (the phases' own
  // rule): an unreleased document is not the person's decision, so a round
  // in the balance of an edit reads as no edit. What a ruling line declares
  // is its slot, else the standing mode — a mode-less line and an uncovered
  // round both establish the standing mode, so a record equal to it disagrees
  // with neither.
  const declared = covered?.mode ?? standingMode
  const edited =
    released === undefined || declared === state.mode
      ? undefined
      : covered === undefined
        ? "no line"
        : covered.mode === undefined
          ? "no mode"
          : "another mode"
  return displaced || edited !== undefined ? { kind: "recorded", mode: state.mode, displaced, edited, line: covered } : undefined
}

// The note as one sentence, the one wording `status` and `fix` both render
// beside their own prefix — the recorded-state class (0135, 0136): the
// caller adds "nothing to repair"; the note names no person act. (The
// unrecorded-unestablished sentence is `fix`'s alone to print: `status`
// returns on a missing index before its notes.) An unloadable record is no
// sentence of this note's — its problem is returned for the caller's warning.
export function modeNoteText(note: ModeNote, round: number, standingMode: string): string {
  const name = roundDirName(round)
  const roadmap = `the released roadmap of ${ANALYSIS_DOC}`
  if (note.kind === "unloadable") return note.problem
  if (note.kind === "unrecorded") {
    if (!note.established) {
      return note.loadable
        ? `${name}'s line names "${note.line.mode}" under ${roadmap} — the round is not established yet; its establishment records the line's mode in its index, and the round renders under it`
        : `${name}'s line names "${note.line.mode}" under ${roadmap}, a mode the project cannot load — the round is not established yet, and its establishment will refuse the line until the mode does`
    }
    return `${name}'s line names "${note.line.mode}" under ${roadmap} — the round's index records no mode (a round's establishment, alone, reads its line's mode), so it renders under the standing mode "${standingMode}"`
  }
  const head = `${name} renders under "${note.mode}", recorded in its index at its establishment${note.displaced ? " — the config value never applies to this round" : ""}`
  if (note.edited === undefined) return head
  const now = note.edited === "no line" ? `${roadmap} no longer covers the round` : `its line now names ${note.edited === "no mode" ? "no mode" : `"${note.line!.mode}"`}`
  return `${head}; ${now} — a round reads its line's mode at its establishment alone, so a later edit of the line never reaches an open one`
}

// The released roadmap's lines as a set (plans/0101 D2 shape 4): undefined
// when no analysis exists, when it is unreleased, or when it plans no line
// at all — such a project never promised a roadmap, so its rounds keep falling
// back to config `phases` forever. A roadmap that plans any line governs the
// sequence's end: the round past its last line meets transfer's
// roadmap-exhausted stop, not a silent config round.
export async function releasedRoadmapRounds(dir: string): Promise<RoadmapRound[] | undefined> {
  const raw = await releasedRoadmapText(dir)
  if (raw === undefined) return undefined
  const rounds = roadmapRounds(raw)
  return rounds.length ? rounds : undefined
}

export { ROADMAP_LINE }
