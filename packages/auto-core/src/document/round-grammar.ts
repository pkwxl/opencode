// Round preparation grammar shared by the document readers and their teaching.
const FORK_KEY = "Fork"
export const FORK = `${FORK_KEY}:`
export const RECOMMEND = "Recommend:"
export const SETTLED = "Settled:" // The survey's recorded-decision convention.
export const FORK_LINE = new RegExp(String.raw`^\s*(?:[-*]\s*)?${FORK}`)
export const FORK_NEAR_MISS = new RegExp(String.raw`^\s*(?:[-*]\s*)?(?:\d+[.)]\s*)?\*{0,2}${FORK_KEY}\*{0,2}\s*[:：]`)

export const ANALYSIS_HEADING = "## Analysis"
export const GOALS_HEADING = "## Goals"
export const PROJECT_BRIEF_HEADING = "## Project brief"
export const ROADMAP_HEADING = "## Roadmap"
export const ROUND_BRIEFS_HEADING = "## Round briefs"

export const ROUND_GOAL_HEADING = "## Goal"
export const ROUND_ACCEPTANCE_HEADING = "## Acceptance criteria"
export const ROUND_RELEASE_HEADING = "## Release criteria"
export const ROUND_CLOSE_HEADING = "## Close"

const RELEASE = "Release"
export const RELEASE_HEADING = `## ${RELEASE}`
export const RELEASE_SECTION = new RegExp(String.raw`^##\s+${RELEASE}\s*$`)

const MODE_KEY = "mode"
export const ROADMAP_MODE = `${MODE_KEY} <name>`
const DASH = "—"
export const ROADMAP_ASCII_SEPARATOR = "--"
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
export const ROADMAP_LINE = new RegExp(String.raw`^\s*[-*]\s*R-(\d+)\s+([a-z][a-z0-9,() -]*?)(?: +${MODE_KEY} +([a-z]\S*))?\s+(?:${DASH}|${ROADMAP_ASCII_SEPARATOR})\s*(.+)$`)

export function roadmapExample(round = "R-NN", phases = "<phases>", mode?: string): string {
  return `- ${round} ${phases}${mode === undefined ? "" : ` ${MODE_KEY} ${mode}`} ${DASH} <goal>`
}
