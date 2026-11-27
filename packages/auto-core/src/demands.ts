// The demand table (plans/0324 D2): docs/demands.md, the assurance table's
// twin (0244 D2) — target-declared committed data, one row per capability a
// project consumes from a home it does not own and the pinned home does not
// publish: the record the capability duty (0324 D1) names a demand by. The
// core knows the grammar, never a row's meaning (P7, P16) — what a demand is
// for and where it routes are the person's; a project with no table keeps
// today's behavior exactly (P10 — the reader answers undefined and the menu
// renders nothing). The grammar, the assurance table's shape — one markdown
// pipe table in the file, prose around it free:
//   | id | capability | consumed at | consumers | state | blocking | home round | ruling |
//   |----|------------|-------------|----------|-------|----------|------------|--------|
//   | D-01 | a capability the home does not publish | the consuming seam | its consumers | open | soft | — | — |
// — id: `D-NN`, unique, never renumbered (the table's diff key); state: open
// | chartered | published | wired | withdrawn; blocking: soft | hard; a
// chartered, published or wired row names its home round and its ruling. An
// empty cell is `—`, `-` or blank. One contiguous table is the grammar:
// every line that begins with a pipe is table, and a second table may not
// stand in the document.
//
// Where the assurance reader throws on a malformed row (its callers render
// the named problem), this reader never throws: it is read at the executor
// menu, and a row that fails its grammar is listed as malformed carrying the
// parser's message — never hidden, never read as no demand (P12), and never
// touching a claim (P8: the rows record and surface, they hold nothing).
// Direction: a document-domain leaf over docpaths' path alone.
import { join } from "node:path"
import { DEMANDS_DOC } from "./docpaths"

// The frozen vocabularies (plans/0324 D2, P13 — additive-only; retirements go
// through tombstones).
export type DemandState = "open" | "chartered" | "published" | "wired" | "withdrawn"
export type DemandBlocking = "soft" | "hard"

export const DEMAND_STATES: readonly DemandState[] = ["open", "chartered", "published", "wired", "withdrawn"]
const ROUTED: readonly DemandState[] = ["chartered", "published", "wired"]
const BLOCKINGS: readonly DemandBlocking[] = ["soft", "hard"]

export const DEMAND_COLUMNS = ["id", "capability", "consumed at", "consumers", "state", "blocking", "home round", "ruling"] as const

// The row is the wire's own shape — the menu's `demand` row adds `kind` and
// `document` to it and nothing else (one grammar, no projection, P5); the
// keys are the columns in camelCase.
export type DemandRow = {
  // The stable row id (the table's diff key, never renumbered).
  id: string
  // The capability the home does not publish (free text).
  capability: string
  // Where the project consumes it (free text; "" = not yet seated).
  consumedAt: string
  // What consumes it (free text).
  consumers: string
  state: DemandState
  blocking: DemandBlocking
  // The home's round a routed demand names ("" = none).
  homeRound: string
  // The ruling that routed it ("" = none).
  ruling: string
}

// A row that failed its grammar: the parser's message, naming the row (its
// id, or its line when it carries none) and the expected grammar.
export type DemandMalformed = { malformed: string }

// The table's reading, in table order.
export type DemandEntry = DemandRow | DemandMalformed

const DEMAND_ID = /^D-\d{2,}$/

type Line = { at: number; cells: string[] }

// One pipe-table line's cells (the assurance reader's own split): split on |,
// the outer empties dropped, every cell trimmed.
const tableCells = (line: string): string[] =>
  line
    .split("|")
    .slice(1, -1)
    .map((text) => text.trim())

// An empty cell as the person may write it — an em dash, a hyphen or nothing
// — reads as "".
const cell = (text: string): string => (text === "" || text === "—" || text === "-" ? "" : text)

// A vocabulary as a refusal teaches it: comma-joined, `or` before the last.
const listed = (words: readonly string[]): string => `${words.slice(0, -1).join(", ")} or ${words.at(-1)}`

// The table's head: the header exactly the grammar's columns, then the
// markdown separator row. A head that is not the grammar is one malformed
// row — the head's own message — and no rows.
function headProblem(table: Line[]): string | undefined {
  const head = table[0]!
  if (head.cells.length !== DEMAND_COLUMNS.length || head.cells.some((text, i) => text.toLowerCase() !== DEMAND_COLUMNS[i])) {
    return `${DEMANDS_DOC}: the table's header must be exactly "| ${DEMAND_COLUMNS.join(" | ")} |" (the frozen grammar, plans/0324 D2)`
  }
  const separator = table[1]
  if (separator === undefined || separator.cells.length !== DEMAND_COLUMNS.length || separator.cells.some((text) => !/^:?-{3,}:?$/.test(text))) {
    return `${DEMANDS_DOC}: the table's second line must be the markdown separator row (| --- | --- | …), one cell per column`
  }
}

// Parse the table. Every well-formed row is an entry whatever its state (the
// menu selects the ones it lists); a row that fails its grammar is an entry
// carrying the refusal, and the rows around it are read on.
export function parseDemandTable(text: string): DemandEntry[] {
  const lines: Line[] = []
  text.split("\n").forEach((raw, at) => {
    if (raw.trim().startsWith("|")) lines.push({ at: at + 1, cells: tableCells(raw.trim()) })
  })
  // A document with no table at all is the floor's twin, not an error.
  if (!lines.length) return []
  // One contiguous table: a pipe-carrying line that does not follow the one
  // above it starts a second table, refused as one entry naming its line.
  const blocks: Line[][] = []
  for (const line of lines) {
    const block = blocks.at(-1)
    if (block && block.at(-1)!.at === line.at - 1) block.push(line)
    else blocks.push([line])
  }
  const [table, ...others] = blocks as [Line[], ...Line[][]]
  const secondTable = (block: Line[]): DemandMalformed => ({
    malformed: `${DEMANDS_DOC}: line ${block[0]!.at}: a second table — one contiguous table is the grammar; prose may stand around it, a second table may not`,
  })
  const head = headProblem(table)
  if (head !== undefined) return [{ malformed: head }, ...others.map(secondTable)]
  const entries: DemandEntry[] = []
  const ids = new Set<string>()
  for (const line of table.slice(2)) {
    const first = line.cells[0] ?? ""
    const where = DEMAND_ID.test(first) ? `row "${first}"` : `line ${line.at}`
    if (line.cells.length !== DEMAND_COLUMNS.length) {
      entries.push({ malformed: `${DEMANDS_DOC}: ${where} carries ${line.cells.length} cell(s), exactly ${DEMAND_COLUMNS.length} required (| ${DEMAND_COLUMNS.join(" | ")} |)` })
      continue
    }
    const [idCell, capabilityCell, consumedAtCell, consumersCell, stateCell, blockingCell, homeRoundCell, rulingCell] = line.cells as [
      string, string, string, string, string, string, string, string,
    ]
    const id = cell(idCell)
    if (!id) {
      entries.push({ malformed: `${DEMANDS_DOC}: ${where}: a row is missing its id (D-NN)` })
      continue
    }
    if (!DEMAND_ID.test(id)) {
      entries.push({ malformed: `${DEMANDS_DOC}: row "${id}": id must be D-NN (D- and at least two digits), got: ${id}` })
      continue
    }
    if (ids.has(id)) {
      entries.push({ malformed: `${DEMANDS_DOC}: the table declares row "${id}" twice` })
      continue
    }
    ids.add(id)
    const capability = cell(capabilityCell)
    if (!capability) {
      entries.push({ malformed: `${DEMANDS_DOC}: row "${id}" is missing its capability` })
      continue
    }
    const state = DEMAND_STATES.find((word) => word === cell(stateCell))
    if (state === undefined) {
      entries.push({ malformed: `${DEMANDS_DOC}: row "${id}": state must be ${listed(DEMAND_STATES)}, got: ${stateCell || "(empty)"}` })
      continue
    }
    const blocking = BLOCKINGS.find((word) => word === cell(blockingCell))
    if (blocking === undefined) {
      entries.push({ malformed: `${DEMANDS_DOC}: row "${id}": blocking must be ${listed(BLOCKINGS)}, got: ${blockingCell || "(empty)"}` })
      continue
    }
    const homeRound = cell(homeRoundCell)
    const ruling = cell(rulingCell)
    if (ROUTED.includes(state) && !homeRound) {
      entries.push({ malformed: `${DEMANDS_DOC}: row "${id}": a ${state} demand names its home round — the cell is empty` })
      continue
    }
    if (ROUTED.includes(state) && !ruling) {
      entries.push({ malformed: `${DEMANDS_DOC}: row "${id}": a ${state} demand names its ruling — the cell is empty` })
      continue
    }
    entries.push({ id, capability, consumedAt: cell(consumedAtCell), consumers: cell(consumersCell), state, blocking, homeRound, ruling })
  }
  return [...entries, ...others.map(secondTable)]
}

// Read the project's table; undefined when the document is absent, holds no
// table, or the table holds no entry — the P10 floor, never an error (a read
// that fails reads as absent, the assurance reader's own rule).
export async function readDemandTable(dir: string): Promise<DemandEntry[] | undefined> {
  const text = await Bun.file(join(dir, DEMANDS_DOC)).text().catch(() => undefined)
  if (text === undefined) return undefined
  const entries = parseDemandTable(text)
  return entries.length ? entries : undefined
}
