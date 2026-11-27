// The demand table (plans/0324 D2): the grammar — every cell rule, each
// refusal an entry naming its row and the expected grammar — and the
// reader's floor (absent, tableless and empty documents read as undefined;
// a project with no table renders the menu byte-identically, P10). The
// menu's rows live in test/executor-steps.test.ts; the survey's taught
// header in test/bundle.test.ts.
import { afterEach, describe, expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { DEMAND_COLUMNS, DEMAND_STATES, parseDemandTable, readDemandTable, type DemandEntry, type DemandMalformed, type DemandRow } from "../src/demands"
import { ASSURANCE_DOC, DEMANDS_DOC } from "../src/docpaths"
import { roleOf } from "../src/document/roles"

const HEADER = `| ${DEMAND_COLUMNS.join(" | ")} |`
const SEPARATOR = `| ${DEMAND_COLUMNS.map(() => "---").join(" | ")} |`
const row = (...cells: string[]): string => `| ${cells.join(" | ")} |`
// Prose and the head stand above the rows — the first row is line 7, the
// second line 8: a refusal that cannot name a row id names its line.
const table = (...rows: string[]): string => ["# Demands", "", "Prose may stand around the table.", "", HEADER, SEPARATOR, ...rows, ""].join("\n")

const OPEN = row("D-01", "a capability the home does not publish", "the consuming seam", "its consumers", "open", "soft", "—", "—")
const CHARTERED = row("D-02", "a routed capability", "its seam", "its consumers", "chartered", "hard", "home R-03", "ruling 7")
const AFTER = row("D-03", "a capability after the refused row", "its seam", "its consumers", "open", "soft", "-", "")

const rowsOf = (entries: DemandEntry[]): DemandRow[] => entries.filter((entry): entry is DemandRow => !("malformed" in entry))
const refusals = (entries: DemandEntry[]): string[] => entries.filter((entry): entry is DemandMalformed => "malformed" in entry).map((entry) => entry.malformed)

describe("the demand table's grammar (plans/0324 D2)", () => {
  test("every well-formed row is an entry carrying its cells, in table order — whatever its state", () => {
    const entries = parseDemandTable(table(OPEN, CHARTERED,
      row("D-04", "a published capability", "s", "c", "published", "soft", "home R-04", "ruling 8"),
      row("D-100", "a wired capability", "s", "c", "wired", "hard", "home R-05", "ruling 9"),
      // A withdrawn row keeps whatever cells it carries — the tool judges no content.
      row("D-05", "a withdrawn capability", "s", "c", "withdrawn", "soft", "home R-06", "ruling 10"),
    ))
    expect(entries).toEqual([
      { id: "D-01", capability: "a capability the home does not publish", consumedAt: "the consuming seam", consumers: "its consumers", state: "open", blocking: "soft", homeRound: "", ruling: "" },
      { id: "D-02", capability: "a routed capability", consumedAt: "its seam", consumers: "its consumers", state: "chartered", blocking: "hard", homeRound: "home R-03", ruling: "ruling 7" },
      { id: "D-04", capability: "a published capability", consumedAt: "s", consumers: "c", state: "published", blocking: "soft", homeRound: "home R-04", ruling: "ruling 8" },
      // Three digits carry over naturally (the T-NNN discipline).
      { id: "D-100", capability: "a wired capability", consumedAt: "s", consumers: "c", state: "wired", blocking: "hard", homeRound: "home R-05", ruling: "ruling 9" },
      { id: "D-05", capability: "a withdrawn capability", consumedAt: "s", consumers: "c", state: "withdrawn", blocking: "soft", homeRound: "home R-06", ruling: "ruling 10" },
    ])
    expect(DEMAND_STATES).toEqual(["open", "chartered", "published", "wired", "withdrawn"])
  })

  test("an empty cell is an em dash, a hyphen or blank — one reading; the row's keys are the columns in camelCase", () => {
    for (const empty of ["—", "-", "", "   "]) {
      const [entry] = rowsOf(parseDemandTable(table(row("D-01", "a capability", empty, empty, "open", "soft", empty, empty))))
      expect(entry, JSON.stringify(empty)).toEqual({ id: "D-01", capability: "a capability", consumedAt: "", consumers: "", state: "open", blocking: "soft", homeRound: "", ruling: "" })
    }
    // The wire's own shape (the menu adds `kind` and `document` and nothing
    // else): each column a key, the space gone and the next letter capital.
    const camel = (column: string): string => column.replace(/ ([a-z])/g, (_, letter: string) => letter.toUpperCase())
    expect(Object.keys(rowsOf(parseDemandTable(table(OPEN)))[0]!)).toEqual([...DEMAND_COLUMNS].map(camel))
  })

  test("CRLF line endings and the prose around the table read the same", () => {
    expect(parseDemandTable(table(OPEN, CHARTERED).replaceAll("\n", "\r\n"))).toEqual(parseDemandTable(table(OPEN, CHARTERED)))
    const bare = [HEADER, SEPARATOR, OPEN].join("\n")
    expect(parseDemandTable(bare)).toEqual(parseDemandTable(table(OPEN)))
  })

  // Each refusal, one rule at a time: a malformed row is one entry carrying
  // the parser's message — naming the row (its id, or its line when it
  // carries none) and the expected grammar — and the rows around it read on.
  test("each refusal names its row and the expected grammar; the rows around it read on", () => {
    const grammar = `| ${DEMAND_COLUMNS.join(" | ")} |`
    const cases: Array<[string, string, string]> = [
      ["a short row", `| D-01 | a capability |`, `docs/demands.md: row "D-01" carries 2 cell(s), exactly 8 required (${grammar})`],
      ["a wide row", row("D-01", "a capability", "s", "c", "open", "soft", "—", "—", "extra"), `docs/demands.md: row "D-01" carries 9 cell(s), exactly 8 required (${grammar})`],
      ["an id-less row, named by its line", row("—", "a capability", "s", "c", "open", "soft", "—", "—"), "docs/demands.md: line 8: a row is missing its id (D-NN)"],
      ["a short id", row("D-1", "a capability", "s", "c", "open", "soft", "—", "—"), 'docs/demands.md: row "D-1": id must be D-NN (D- and at least two digits), got: D-1'],
      ["the workspace's own id shape", row("SD-01", "a capability", "s", "c", "open", "soft", "—", "—"), 'docs/demands.md: row "SD-01": id must be D-NN (D- and at least two digits), got: SD-01'],
      ["an id declared twice", row("D-01", "another capability", "s", "c", "open", "soft", "—", "—"), 'docs/demands.md: the table declares row "D-01" twice'],
      ["a missing capability", row("D-02", "—", "s", "c", "open", "soft", "—", "—"), 'docs/demands.md: row "D-02" is missing its capability'],
      ["a state off the vocabulary", row("D-02", "a capability", "s", "c", "pending", "soft", "—", "—"), 'docs/demands.md: row "D-02": state must be open, chartered, published, wired or withdrawn, got: pending'],
      ["an empty state", row("D-02", "a capability", "s", "c", "", "soft", "—", "—"), 'docs/demands.md: row "D-02": state must be open, chartered, published, wired or withdrawn, got: (empty)'],
      ["a blocking off the vocabulary", row("D-02", "a capability", "s", "c", "open", "maybe", "—", "—"), 'docs/demands.md: row "D-02": blocking must be soft or hard, got: maybe'],
      ["a chartered row with no home round", row("D-02", "a capability", "s", "c", "chartered", "soft", "-", "ruling 7"), 'docs/demands.md: row "D-02": a chartered demand names its home round — the cell is empty'],
      ["a published row with no ruling", row("D-02", "a capability", "s", "c", "published", "soft", "home R-03", "—"), 'docs/demands.md: row "D-02": a published demand names its ruling — the cell is empty'],
      ["a wired row with no home round", row("D-02", "a capability", "s", "c", "wired", "hard", "", ""), 'docs/demands.md: row "D-02": a wired demand names its home round — the cell is empty'],
    ]
    for (const [name, bad, message] of cases) {
      const entries = parseDemandTable(table(OPEN, bad, AFTER))
      expect(refusals(entries), name).toEqual([message])
      expect(rowsOf(entries).map((entry) => entry.id), name).toEqual(["D-01", "D-03"])
    }
  })

  test("a head that is not the grammar is one entry — the head's message — and no rows", () => {
    // The workspace's own interim shape: four other columns, and a well-formed row below.
    const other = `| id | capability | seat | baseline round |\n| --- | --- | --- | --- |\n${OPEN}`
    expect(parseDemandTable(["# Demands", "", other].join("\n"))).toEqual([
      { malformed: `docs/demands.md: the table's header must be exactly "| ${DEMAND_COLUMNS.join(" | ")} |" (the frozen grammar, plans/0324 D2)` },
    ])
    // The separator is the head's second line.
    const message = "docs/demands.md: the table's second line must be the markdown separator row (| --- | --- | …), one cell per column"
    expect(parseDemandTable([HEADER, OPEN, CHARTERED].join("\n"))).toEqual([{ malformed: message }])
    expect(parseDemandTable([HEADER, "| --- |", OPEN].join("\n"))).toEqual([{ malformed: message }])
    expect(parseDemandTable(HEADER)).toEqual([{ malformed: message }])
  })

  test("one contiguous table: a second table is one entry naming its line, and its rows are never read", () => {
    const second = "docs/demands.md: line 7: a second table — one contiguous table is the grammar; prose may stand around it, a second table may not"
    expect(parseDemandTable([HEADER, SEPARATOR, OPEN, "", "Some prose.", "", HEADER, SEPARATOR, CHARTERED].join("\n"))).toEqual([
      rowsOf(parseDemandTable(table(OPEN)))[0],
      { malformed: second },
    ])
    // A head that is not the grammar reads no row of its own and still
    // names the second table below it (line 7 again).
    expect(parseDemandTable(["# Demands", "", "| id | capability |", "| --- | --- |", OPEN, "", HEADER, SEPARATOR, CHARTERED].join("\n"))).toEqual([
      { malformed: `docs/demands.md: the table's header must be exactly "| ${DEMAND_COLUMNS.join(" | ")} |" (the frozen grammar, plans/0324 D2)` },
      { malformed: second },
    ])
  })

  test("the reader never throws: whatever stands in the file reads as rows and refusals", () => {
    for (const text of ["", "|", "||", "| a | b |", HEADER, `${HEADER}\n${SEPARATOR}\n|`, `\n${SEPARATOR}\n${OPEN}\n|`, "| D-01 | a capability | s | c | OPEN | SOFT | x | y |"]) {
      expect(() => parseDemandTable(text), JSON.stringify(text)).not.toThrow()
      for (const entry of parseDemandTable(text)) expect("malformed" in entry || typeof entry.id === "string").toBe(true)
    }
  })
})

describe("the reader's floor and the table's home (plans/0324 D2)", () => {
  const dirs: string[] = []
  afterEach(() => {
    for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true })
  })
  const project = (): string => {
    const dir = mkdtempSync(join(tmpdir(), "auto-demands-"))
    dirs.push(dir)
    mkdirSync(join(dir, "docs"), { recursive: true })
    return dir
  }
  const put = (dir: string, text: string): void => {
    mkdirSync(dirname(join(dir, DEMANDS_DOC)), { recursive: true })
    writeFileSync(join(dir, DEMANDS_DOC), text)
  }

  test("undefined when the document is absent, holds no table, or the table is empty — never an error (P10)", async () => {
    const dir = project()
    expect(await readDemandTable(dir)).toBeUndefined()
    put(dir, "# Demands\n\nNo demand stands yet.\n")
    expect(await readDemandTable(dir)).toBeUndefined()
    put(dir, table())
    expect(await readDemandTable(dir)).toBeUndefined()
    // The document with no docs/ directory at all.
    const bare = mkdtempSync(join(tmpdir(), "auto-demands-"))
    dirs.push(bare)
    expect(await readDemandTable(bare)).toBeUndefined()
  })

  test("a table with a row or a refusal is defined — a malformed table is never read as no demand (P12)", async () => {
    const dir = project()
    put(dir, table(OPEN, CHARTERED))
    expect(await readDemandTable(dir)).toEqual(parseDemandTable(table(OPEN, CHARTERED)))
    put(dir, table(row("SD-01", "a capability", "s", "c", "open", "soft", "—", "—")))
    expect(await readDemandTable(dir)).toEqual([{ malformed: 'docs/demands.md: row "SD-01": id must be D-NN (D- and at least two digits), got: SD-01' }])
  })

  test("the table's home: docs/demands.md beside the assurance table, freeform to the landing fence", () => {
    expect(DEMANDS_DOC).toBe(join("docs", "demands.md"))
    expect(ASSURANCE_DOC).toBe(join("docs", "assurance.md"))
    // The fence is not widened (plans/0324's held disposition): as the
    // catalog and the assurance table are, the table is freeform — an
    // execute or fix share may write it, declared or inside its scope.
    expect(roleOf(DEMANDS_DOC)).toBe("freeform")
  })
})
