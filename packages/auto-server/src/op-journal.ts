// The operation journal (auto-core plans/0346, D2 and D3).
//
// The estate's field record (2026-12-04): the transfer operation held a lane
// for 46 hours answering one fixed sentence — "the daemon's console carries
// the advance's own lines" — while the cause existed only in a console the
// launcher had sent to a file the runbook misnamed; the same sentence
// answered three round-close holds a sitting could not tell apart. The
// operations run the core's commands in this process (src/ops.ts), and a
// command prints its own lines through the core's log seam — to this
// process's stdout, and no further. This module is the record's other half:
//
//   - the scope — every operation's run is wrapped in its own log scope (an
//     AsyncLocalStorage holding that request's buffer); the core log seam's
//     sink (auto-core src/log.ts setLogSink, plans/0346 D1) pushes each
//     printed line into whatever scope the call runs in. The storage is
//     keyed by the async context, never by daemon or request field, so two
//     daemons of one process share it and concurrent operations on different
//     projects never mix lines;
//   - the journal — when the run settles (a reply or a throw), its buffer is
//     written under the data directory, `<data-dir>/ops/<project>/<UTC
//     stamp>-<segment>.log`: one file per run, the lines exactly as printed
//     (the stamp is auto-core's own `run-<stamp>.log` spelling; a same-second
//     run of the same segment takes a numeric suffix). Best-effort, as the
//     core's journals are (P18 — plain files): a write that fails is reported
//     on the daemon's console and never fails the operation — and the held
//     reply keeps its lines (the reply bullet: they ride the buffer, never
//     the file). A run that printed nothing writes nothing;
//   - the reply — a refusal or a hold (a non-200 status, or a nonzero `code`)
//     carries the core's stop lines after the operation's own head sentence:
//     the stop tail (the buffer from its first stop head on; whole when no
//     head stands), then a last line naming the full record — its path, or
//     the write's failure when the journal could not be written (the body
//     then carries no `record`; P12 — a degradation renders its fallback,
//     and the head sentence is true in every case). A served operation
//     carries the `record` field alone. The operation's own
//     sentence — its `error` field and its `lines` — stays first; since the
//     follow-up the transfer operation's held sentence names what follows
//     (its one home, src/ops.ts), and src/ops.ts never learns of the journal
//     (the daemon composes the final body).
//
// The core's log seam stays generic: it knows a consumer of text, never a
// daemon, a data directory or an operation (P14 — the one-way seam).
import { AsyncLocalStorage } from "node:async_hooks"
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { setLogSink } from "@opencode-ai/auto-core/log"
import type { OpOutcome } from "./ops"

// One storage for the whole process: every daemon started in it shares it,
// and a line printed outside any operation's scope reaches no buffer.
const scope = new AsyncLocalStorage<string[]>()

// The core log seam's sink body: the un-stamped text of one printed line.
export function catchLogLine(text: string): void {
  scope.getStore()?.push(text)
}

export type OpRecord = { path: string; lines: string[] }

// One operation as the daemon served it: its outcome; the lines it printed,
// held in memory whatever the journal write did; the record when the journal
// was written; the write's error (its first line) when it was not.
export type JournaledOp = {
  outcome: OpOutcome
  lines: string[]
  record: OpRecord | undefined
  failure: string | undefined
}

// The stamp of the core's own run logs (auto-core src/log.ts setLogFile):
// UTC, to the second — one spelling for both records.
const stamp = (): string => new Date().toISOString().slice(0, 19).replace("T", "_").replaceAll(":", "-")

// One line per printed entry: an entry that carries newlines splits, and a
// blank line is no line.
const linesOf = (entries: readonly string[]): string[] => entries.flatMap((entry) => entry.split("\n")).filter((line) => line.trim() !== "")

// The journal of one run: exclusive creation, so a same-second run of the
// same segment never overwrites its predecessor.
function writeJournal(dataDir: string, project: string, segment: string, lines: readonly string[]): OpRecord {
  const directory = join(dataDir, "ops", project)
  mkdirSync(directory, { recursive: true })
  const base = `${stamp()}-${segment}`
  for (let n = 1; ; n++) {
    const path = join(directory, `${base}${n === 1 ? "" : `-${n}`}.log`)
    try {
      writeFileSync(path, `${lines.join("\n")}\n`, { flag: "wx" })
      return { path, lines: [...lines] }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error
    }
  }
}

// The write failure as the record's line carries it: the error's first line
// (a filesystem error's detail can run past one).
const firstLine = (error: unknown): string =>
  (error instanceof Error ? error.message : String(error)).split("\n")[0]?.trim() || "the error carried no text"

// Runs one operation inside its own log scope and journals the lines it
// printed — on a reply and on a throw alike (the lines before a death are
// the record too). A journaling failure is loud on the console and never
// reaches the operation's outcome: the lines stay in the result (the held
// reply keeps them, opReplyBody) and the failure rides beside them.
export async function journaled(
  dataDir: string,
  project: string,
  segment: string,
  run: () => Promise<OpOutcome>,
): Promise<JournaledOp> {
  const entries: string[] = []
  let record: OpRecord | undefined
  let failure: string | undefined
  const outcome = await scope.run(entries, run).finally(() => {
    const lines = linesOf(entries)
    if (!lines.length) return
    try {
      record = writeJournal(dataDir, project, segment, lines)
    } catch (error) {
      failure = firstLine(error)
      console.error(`the ${segment} operation's journal for ${project} could not be written under ${dataDir}/ops:`, error)
    }
  })
  return { outcome, lines: linesOf(entries), record, failure }
}

// A stop head — the corpus's own markers (auto-core src/log.ts, the round
// close's rendering): the terminal stop `⏸`, a checks lead `⚠`, a failure
// `✗`; unindented, where the indented line under a head is its detail.
const STOP_HEAD = /^(⏸|⚠|✗)/

// The stop tail: the buffer from its first stop head on — the head, its
// indented detail and its next lines. The `✓` and `ℹ` records before the
// head (what landed on the way to the stop) are the journal's alone, the
// full-record line naming it. A buffer with no head carries whole: a failure
// rendered without one (`round establishment failed: …`) hides nothing.
export function stopTail(lines: readonly string[]): string[] {
  const at = lines.findIndex((line) => STOP_HEAD.test(line))
  return at === -1 ? [...lines] : lines.slice(at)
}

// The final reply body over an operation's own. The held shape carries the
// stop tail and the full-record line after the operation's `lines` — both
// read from the run's own lines, so a journal that could not be written
// takes nothing from the reply: the tail still rides, the record's line
// names the failure instead of a path, and the body carries no `record`
// (P12 — a degradation renders its fallback, never a clean claim; the held
// head sentence is true in every case, journal written or not). The served
// shape carries the `record` field alone. An operation that printed nothing
// answers exactly its own body.
export function opReplyBody(served: JournaledOp): Record<string, unknown> {
  const { outcome, lines, record, failure } = served
  if (!lines.length) return { ...outcome.body }
  const held = outcome.status !== 200 || (typeof outcome.body.code === "number" && outcome.body.code !== 0)
  const body: Record<string, unknown> = { ...outcome.body }
  if (held) {
    const own = Array.isArray(outcome.body.lines) ? (outcome.body.lines as string[]) : []
    const fullRecord = record === undefined ? `full record: not written (${failure ?? "the error carried no text"})` : `full record: ${record.path}`
    body.lines = [...own, ...stopTail(lines), fullRecord]
  }
  if (record !== undefined) body.record = record.path
  return body
}

// The daemon's one handle (called once per start): installs the core log
// seam's sink — the same function every time, so the daemons of one process
// never displace one another — and binds the journal to the data directory.
export function openOpJournal(dataDir: string): {
  journaled: (project: string, segment: string, run: () => Promise<OpOutcome>) => Promise<JournaledOp>
} {
  setLogSink(catchLogLine)
  return { journaled: (project, segment, run) => journaled(dataDir, project, segment, run) }
}
