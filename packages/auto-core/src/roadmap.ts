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
// unmarked (the slice's measurement, plans/0329). A line naming no mode is
// the floor. The renders follow the line's mode from the round's index, Stage
// A2's record; until then every round renders under the standing mode (config
// `mode`), and the notes and the establishment stop say so.
// Split from src/analysis.ts (plans/0114 D4, provenance's
// precedent) so the runtime plane reaches the readers beside the pipeline
// (`fix`'s supersession finding names the config key a covering roadmap
// retires); analysis keeps the release grammar gates and the establishment
// resolution that composes these. Pure parsing plus the one file read;
// clarifiedMark comes from the phases domain like analysis's own use of it.
import { join } from "node:path"
import { ANALYSIS_DOC } from "./docpaths"
import { clarifiedMark } from "./phases"
import { loadPhaseTypes } from "./phases/custom"
import { OPEN_KIND, resolvePhases } from "./phases/registry"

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
  const raw = await Bun.file(join(dir, ANALYSIS_DOC)).text().catch(() => undefined)
  if (raw === undefined || !clarifiedMark(raw)) return undefined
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

// The covering line whose mode is other than the standing one (plans/0329,
// the recorded-state class of 0135/0136 applied to the mode): undefined when
// the round is not covered, when its line names no mode (the floor — the round
// runs under config `mode`) and when it names the standing mode (agreement,
// the designed state — 0136 D3's rule, nothing surfaces to read as drift).
// Mode names compare literally: a mode has one name and no preset/list
// duality, so no registry resolves the comparison. A line naming a mode that
// no longer loads still differs and still surfaces (fail loud, P12); whether
// the name loads is the release's and the establishment's to judge, never
// this note's. m mode is the caller's guard, as for the phases: it never
// consults the roadmap.
export async function supersedingMode(dir: string, standingMode: string, round: number): Promise<RoadmapRound | undefined> {
  const covered = await releasedRoadmapRound(dir, round)
  return covered?.mode !== undefined && covered.mode !== standingMode ? covered : undefined
}

// The released roadmap's lines as a set (plans/0101 D2 shape 4): undefined
// when no analysis exists, when it is unreleased, or when it plans no line
// at all — such a project never promised a roadmap, so its rounds keep falling
// back to config `phases` forever. A roadmap that plans any line governs the
// sequence's end: the round past its last line meets transfer's
// roadmap-exhausted stop, not a silent config round.
export async function releasedRoadmapRounds(dir: string): Promise<RoadmapRound[] | undefined> {
  const raw = await Bun.file(join(dir, ANALYSIS_DOC)).text().catch(() => undefined)
  if (raw === undefined || !clarifiedMark(raw)) return undefined
  const rounds = roadmapRounds(raw)
  return rounds.length ? rounds : undefined
}

export { ROADMAP_LINE }
