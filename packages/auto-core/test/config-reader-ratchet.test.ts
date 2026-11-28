// The reader ratchet (plans/0321 B1; plans/0326): every key the project
// config declares earns its place. It names a behavioral reader in this
// package's source — a site where the key's value changes what the pull
// path does — or its standing as init-stamped machinery (`mode`, `phases`)
// — or it stands in the docket below: a key with no reader the executor
// honors, named with the slice that retires it.
//
// Why a ratchet: plans/0321's census found three kinds of state sharing
// config.json — three selections, five declarations, and twelve keys no
// grant reads, push-era carriage whose readers left with the driver-run
// sessions and the test channel. Nothing noticed them go. The docket is
// the measured floor (one at this landing: the census's twelve, less
// `subtask` — plans/0325 S1 — less the three refused opt-ins — plans/0327,
// Stage B3 — less the seven keys with no reader, `agent` among them —
// plans/0328, Stage B2, measured with a reader here and found false under
// pull: the row left with the key) and only goes down: a row leaves when its slice retires the key and the
// pinned size leaves with it, a row whose key is gone fails (a stale row
// is drift too), and a row joining is growth against this ratchet's own
// letter — it fails until the pinned size is raised, in the open.
//
// What it sees, and what it does not (plans/0321's residual, kept): a
// key's cited reader, never the reader's effect or its reach — a key read
// once, in code nothing calls, or to no effect passes, and review holds
// those lines. A citation proves a property read by the key's name on a
// line of code; which object's property, the corpus's review decides. The
// feed from the config into an operation's option stands in the shells,
// which the core neither imports nor scans (P14), and is review-held
// there. An `unread` row is the census's own tracing (its `found` is the
// citation). (A `refused` class stood here for the three opt-ins the
// admission refused, its rows held to `configBlock`'s body and executed
// through the admission's pure derivation; plans/0327 — Stage B3 — took the
// last of them and the class with them: a refused key returns now only as a
// retired key in `RETIRED_KEYS`, where test/config.test.ts holds its home
// and test/executor-steps.test.ts its answer.)
import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { CONFIG_DEFAULTS, CONFIG_KEY_SPELLINGS } from "../src/config"

const ROOT = join(import.meta.dir, "..")

// A line of this package's source that reads a key, cited exactly: the
// citation cannot outlive the read it names.
type Site = { file: string; needle: string }
type Standing = { what: string; reads: Site[] }

// The keys that hold their place by a reader — plans/0321's census: the
// selections and the declarations. (`agent` stood here on plans/0326 D5's
// open question; plans/0328 measured the reader's claim false under pull — a
// status row naming a refusal that cannot fire — and the row left with the
// key. A citation proves a read, never its effect: this is that review.)
// `what` names the behavior, for the reader of this table; the sites are
// what the ratchet holds.
const READERS: Record<string, Standing> = {
  intent: {
    what: "the pack every grant's prompt renders under — the snapshot's facts (0079 §2)",
    reads: [{ file: "src/executor-steps.ts", needle: "promptFacts({ dir, intent: config.intent })" }],
  },
  build: {
    what: "the round close's build check, run in the target directory under a watchdog (0049 G8/G9; 0237 D3)",
    reads: [{ file: "src/round-close.ts", needle: "} else if (opts.build) {" }],
  },
  scanExempt: {
    what: "the P1 process-reference scan's exemptions — counted at the round close, enforced at the person's release (0059 X2)",
    reads: [{ file: "src/round-close.ts", needle: "(await unitAddedLines(dir, baseline)).lines, opts.scanExempt," }],
  },
  isolate: {
    what: "the round establishment's branch isolation of the nested repositories (0074)",
    reads: [{ file: "src/plan.ts", needle: "if (opts.isolate?.length) {" }],
  },
  executorLease: {
    what: "every grant's lease budget — the window and the cap derive from it (0260)",
    reads: [{ file: "src/executor-coordinator.ts", needle: "(await loadProjectConfig(dir)).executorLease ?? DEFAULT_LEASE_BUDGET_MINUTES" }],
  },
  treeLanes: {
    what: "the lane tier — `on` alone is read: a ready task declaring Touches takes a separate worktree (0096 D10); `auto` has no reader (plans/0326's first measurement)",
    reads: [{ file: "src/executor-coordinator.ts", needle: '?.treeLanes === "on"' }],
  },
}

// Init-stamped machinery: stamped at birth, each still naming its reader.
// Neither is a person surface after init — `phases` since 0137 D2, never
// revised after init; `mode` by plans/0321's selection rule — the standing
// mode, its amend channel a tombstone since plans/0331 (Stage A3: the flag and
// the amend operation's request key refuse, init keeping the birth choice).
const MACHINERY: Record<string, Standing> = {
  mode: {
    what:
      "the standing mode — the fallback a round's renders read where its index records none: the round's own mode is its index's record since plans/0321 Stage A2 (plans/0330), read beside the standing value at the same sites — the snapshot's grants, the construction's floor; " +
      "the same standing value the mode note compares the record and the roadmap line's slot against (plans/0329, re-keyed on the record)",
    reads: [
      { file: "src/executor-steps.ts", needle: "resolveRoundMode(dir, round.mode, config.mode, round.index)" },
      { file: "src/executor-steps.ts", needle: "resolveRoundMode(dir, state.mode, config.mode, state.index)" },
      { file: "src/roadmap.ts", needle: "resolveRoundMode(dir, state.mode, standingMode, state.index)" },
      { file: "src/status.ts", needle: "modeNote(dir, config.mode, round, state)" },
    ],
  },
  phases: {
    what: "the round's phase list where no released roadmap line covers the round — the one resolution the establishment and the drift checks share (0101 D5)",
    reads: [{ file: "src/plan.ts", needle: "resolveRoundPhases(dir, round, opts.phases)" }],
  },
}

// The docket: the keys with no reader the executor honors, each with the
// slice that retires it (plans/0321's Stage B) and what the census found —
// `unread`: nothing branches on the value; `found` is the tracing.
type DocketRow = { key: string; owner: string; found: string }
const DOCKET: DocketRow[] = [
  // plans/0321 B2 — the six keys with no reader — left the docket with their
  // keys (plans/0328, Stage B2): each reader had gone with the push session
  // layer before the bullet was written, so the tombstone was the retirement.
  // plans/0321 B4 — pinned to plans/0319's docket: a prune, or a re-key to
  // the worktree tier; not re-owned here.
  {
    key: "parallel",
    owner: "plans/0321 B4 (plans/0319's docket)",
    found: "src/prompt.ts and src/prompt-plan.ts read an option the executor path never feeds",
  },
]

// The docket's size — pinned, and it only goes down. A row leaves when its
// slice retires the key, and the number leaves with it. A row joining is a
// key with no reader entering config.json, the growth this ratchet exists
// to refuse: it fails here, and passes only by raising this number in the
// open — a ruling's act, never a quiet one.
const DOCKET_SIZE = 1

// The property names of `ProjectConfig`, read from its own declaration: a
// type has no runtime export, and a second list of the keys would be the
// mirror P5 refuses. Every line of the body is a member this reader knows
// or a comment — a member in a syntax it cannot read is a named failure,
// never a skipped line, since a skipped member is a key no arm sees. A
// declaration it cannot find is the same failure.
const DECLARATION = "\nexport type ProjectConfig = {\n"
const MEMBER = /^ {2}(?:readonly )?([A-Za-z_$][A-Za-z0-9_$]*)\??:\s/
function projectConfigKeys(source: string): string[] {
  const open = source.indexOf(DECLARATION)
  if (open === -1) throw new Error("src/config.ts: `export type ProjectConfig = {` not found — this ratchet reads the type's own keys; re-anchor it to the declaration's new shape")
  const body = open + DECLARATION.length
  const close = source.indexOf("\n}\n", body)
  if (close === -1) throw new Error("src/config.ts: the ProjectConfig declaration does not close — this ratchet reads the type's own keys; re-anchor it to the declaration's new shape")
  const keys: string[] = []
  for (const line of source.slice(body, close).split("\n")) {
    if (line.trim() === "" || line.trimStart().startsWith("//")) continue
    const member = MEMBER.exec(line)
    if (!member) throw new Error(`src/config.ts: a ProjectConfig member this ratchet cannot read — "${line.trim()}" — widen the reader; a skipped member is a key no arm sees`)
    keys.push(member[1]!)
  }
  return keys
}

// Read at collection, so every key is its own test — the census's count is
// the runner's own red lines.
const KEYS = projectConfigKeys(readFileSync(join(ROOT, "src/config.ts"), "utf8"))

// A cited file's text; undefined when the file is gone, so a dead citation
// fails with the ratchet's own remedy and never a bare ENOENT.
const sources = new Map<string, Promise<string | undefined>>()
const source = (file: string) => {
  let text = sources.get(file)
  if (text === undefined) sources.set(file, (text = Bun.file(join(ROOT, file)).text().catch(() => undefined)))
  return text
}

const standingsOf = (key: string) => [key in READERS && "READERS", key in MACHINERY && "MACHINERY", DOCKET.some((row) => row.key === key) && "the docket"].filter(Boolean)

describe("the reader ratchet (plans/0321 B1; plans/0326)", () => {
  test("the enumeration is the type's own declaration, agreeing with the two runtime tables", () => {
    expect(KEYS.length).toBeGreaterThan(0)
    expect(KEYS.filter((key, at) => KEYS.indexOf(key) !== at), "the declaration lists a key twice").toEqual([])
    // The loader's defaults and the revision hints' file spellings are
    // runtime constants over the same keys; the read agrees with both.
    for (const key of Object.keys(CONFIG_DEFAULTS)) expect(KEYS, `CONFIG_DEFAULTS names ${key}; the declaration's members do not`).toContain(key)
    for (const spelling of CONFIG_KEY_SPELLINGS.filter((spelling) => !spelling.includes("-"))) {
      expect(KEYS, `CONFIG_KEY_SPELLINGS names ${spelling}; the declaration's members do not`).toContain(spelling)
    }
  })

  test("no table names a key that is gone, and the docket only goes down", () => {
    const stale = [...Object.keys(READERS), ...Object.keys(MACHINERY), ...DOCKET.map((row) => row.key)].filter((key) => !KEYS.includes(key))
    expect(stale.join(", "), "keys a table still names after leaving ProjectConfig — remove their rows (the docket only goes down; a retired key takes its row)").toBe("")
    expect(DOCKET.map((row) => row.key).filter((key, at, all) => all.indexOf(key) !== at), "the docket lists a key twice").toEqual([])
    expect(
      DOCKET.length,
      `the docket holds ${DOCKET.length} keys and pins ${DOCKET_SIZE} — a row leaves with its key (the number leaves with it); the number never rises: a key with no reader joining config.json is the growth this ratchet refuses, and takes a ruling`,
    ).toBe(DOCKET_SIZE)
  })

  for (const key of KEYS) {
    test(`${key} names a behavioral reader, its machinery standing, or the slice that retires it — once`, () => {
      const standings = standingsOf(key)
      expect(
        standings.length,
        standings.length === 0
          ? `${key}: names no reader and stands in no docket row — cite in READERS (or MACHINERY, if init-stamped) the site in src/ that reads it ` +
              "(a key read once and to no effect passes; review holds that line), or, if nothing reads it, retire it; docketing it is a ruling, " +
              "the docket's size never rising"
          : `${key}: stands in ${standings.join(" and ")} — one standing per key`,
      ).toBe(1)
    })
  }

  for (const [key, entry] of [...Object.entries(READERS), ...Object.entries(MACHINERY)]) {
    test(`the citation for ${key} still reads the key on a line of code where it is cited`, async () => {
      expect(entry.reads.length, `${key}: cites no site`).toBeGreaterThan(0)
      for (const { file, needle } of entry.reads) {
        expect(file, `${key}: a citation names a file of this package's src/ — "${file}" is not one`).toMatch(/^src\/.+\.ts$/)
        expect(needle, `${key}: the citation "${needle}" does not read the key as a property`).toMatch(new RegExp(`\\.${key}(?![A-Za-z0-9_$])`))
        const text = await source(file)
        const cited = (text ?? "").split("\n").filter((line) => line.includes(needle))
        expect(
          cited.find((line) => !/^\s*(\/\/|\*|\/\*)/.test(line)),
          `${key}: cited at ${file}, and no line of code holds the citation — the file, the read or the line's life is gone (a comment is not a reader); cite the site that reads it now, or, if nothing does, docket the key by ruling`,
        ).toBeDefined()
      }
    })
  }
})
