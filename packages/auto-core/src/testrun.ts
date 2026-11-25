// File operations for --test-by-driver test execution: consuming the test
// request marker, script execution and output archiving, the test-handover
// document chain's cleanup. The steer-construction family (Steer,
// handoffSteer, fillUsageNote, steerWall) and the handover-document
// restoration (restoreTestHandoffs) retired with the push session layer
// (plans/0317); what remains serves the executor path's test channel
// (work-order's adopt step) and close's chain cleanup.
// **This module depends on no session-driving code** — the
// plans/0024-module-split-plan.md §D.2 boundary this split dissolved stands.
// Split out of src/runner.ts (plans/0024-module-split-plan.md S6, pure move).

import { chmod, mkdir, readdir, realpath, rm } from "node:fs/promises"
import { join, resolve, sep } from "node:path"
import { archivedTestHandoff, latestHandoffSeq } from "./docpaths"
import { removeIfUntracked } from "./git"
import { log } from "./log"
import type { Opts } from "./opts"
import { codeWork } from "./phases/registry"
import type { Task } from "./tasks"
import type { TestRunInfo } from "./prompt"
import { runScript, scriptTmpDir } from "./script"

// --test-by-driver's test execution protocol state (shared by watch and
// runExecSession, persistent across sessions and runs): tmp is the driver
// working directory under the target directory (tmp/); seq is the sequential
// archive number (initialization scans existing tmp/test.<n>.out files for
// the maximum — every execution produces an .out, so it is the numbering
// basis; the test/ script-path form produces no extra .sh, the inline form
// produces tmp/test.<n>.sh); handoffFile is the --handover-test handover
// document's absolute path (named by execution scope: a subtask gets
// docs/<id>/S<two-digit seq>/testhandoff.md, a whole task / fix round gets
// docs/<id>/testhandoff.md); handover is the switch; limit is the cap on
// context already used (the raw config.contextLimit; the handover
// steer uses twice that); last is the most recent execution's info (the
// continuation prompt cites its output path).
// task/unit/handovers feed the handover freeze commit (#1) its commit
// message — watch holds neither the task nor the execution-scope label, they
// travel down through this structure; startUsed is the criterion's fallback
// value (see testHandoverDue).
export type TestRun = {
  dir: string
  tmp: string
  handoffFile: string
  handover: boolean
  limit: number
  seq: number
  task: Task
  unit: string
  // The body of the handover commit's subject: this execution unit's commit
  // title (a subtask gets `T-NNN S<n> <subtask title>`, a whole task gets
  // `T-NNN exec <title>`, a fix round gets `T-NNN fix <round>.<session>
  // <short title>` — plans/0148 D1); the handover commit appends
  // `test handover #<n>[ freeze]` after it — same subject as the commit that
  // completes the unit, so in git history one look shows which subtask these
  // intermediate commits belong to.
  subject: string
  // Short label for logs and the terminal (`T-NNN S<n>` / `T-NNN`): most
  // handover-related log lines happen outside the session banner (freeze,
  // close-out, recovery decisions and sequential-mode script execution all
  // happen after the session ends) — a bare task number would not show which
  // subtask it is.
  label: string
  handovers: number
  startUsed: number
  last?: TestRunInfo
  // The script already frozen, waiting to execute after the handover
  // close-out. The marker tmp/test.sh is consumed at the very moment of the
  // freeze — the session still has wrap-up ahead of it, and a leftover
  // marker would be misread by the next round; execution is postponed until
  // after commit #2 and closed out by runExecSession. Cleared once executed.
  // A refused request (plans/0171 D1: the marker named an existing path
  // outside the project root) carries its reason — the deferred execution
  // renders the refusal instead of running the snapshot.
  pending?: { script: string; seq: number; refused?: string }
  // One-shot flag of the "wrap-up check" state: seeded in two places — the
  // H1 branch of interruption recovery (§I; this round's session was forked
  // from the freeze point to redo the handover wrap-up, and the wrap-up
  // instruction already went out with the first prompt), and the spot in
  // watch where the freeze steer is delivered successfully (when the session
  // errors mid wrap-up and the retry loop forks it to continue, the new watch
  // instance goes straight into the wrap-up check on this flag instead of
  // misjudging the completed wrap-up as a natural finish and losing the whole
  // handover). In both cases, when the session goes idle the handover
  // document is checked directly instead of treating it as an ordinary
  // finish. Cleared after use (runExecSession resets it after every
  // runSession return).
  resumeWrapup?: boolean
}

// Remove a handover document and all its archived copies: the handover chain
// closes within one unit's execution; when the unit completes (or the stale
// cleanup runs on a non-recovery path) the whole chain is cleared — left for
// the next execution scope it would be misread as a continuation basis and
// would veto session reuse forever. Historical handover content is carried by
// git commits, not kept around in worktree files.
export async function removeHandoffChain(dir: string, handoff: string, untrackedOnly = false): Promise<void> {
  for (let n = await latestHandoffSeq(dir, handoff); n > 0; n--) {
    const rel = archivedTestHandoff(handoff, n)
    if (untrackedOnly) await removeIfUntracked(dir, rel)
    else await rm(join(dir, rel), { force: true })
  }
  if (untrackedOnly) await removeIfUntracked(dir, handoff)
  else await rm(join(dir, handoff), { force: true })
}

// Archive numbering continuation: scans existing test.<n>.out under tmp/ for
// the maximum number (every execution produces an .out, so both the test/
// script-path form and the inline form are covered); not overwritten across
// sessions or runs. A missing directory starts from 0.
export async function latestTestSeq(tmp: string): Promise<number> {
  let max = 0
  for (const file of await readdir(tmp).catch(() => [] as string[])) {
    max = Math.max(max, Number(/^test\.(\d+)\.out$/.exec(file)?.[1] ?? 0))
  }
  return max
}

// The shared delete-only-if-untracked implementation is removeIfUntracked in
// src/git.ts (narrowed in F4 semantics; the stale cleanup of the steer
// handover document handoff.md reuses the same one); tracked copies are left
// to the recovery state machine — deleting one equals creating a dirty area.

// —— The unservable request (plans/0142 D1) ——
//
// The channel's derived condition (0083 D9) leaves a session whose phase is
// not code work with NO marker machinery at all — nothing watches tmp/test.sh,
// nothing executes it, nothing says so. A session there may still write the
// marker: the task's own document (formulated in the same phase) or a gap
// list instructs the driver test protocol by name, and AGENTS.md's principle
// plus the run banner teach the channel from the config flag alone. The T-058
// incident measured what 0083 D9's "a stray marker is inert" ruling missed:
// the marker is not stray — it is a deliberate request nobody will serve — and
// left on disk it reads as wiring to every later session (the incident's
// re-verification "verified" it as exactly right, twice). The drop is
// therefore consumed and surfaced at every scope's close, never silent: this
// amends D9's housekeeping ruling the way 0126 D3 amended the doc-lane case
// (an unservable request is consumed and refused, never left for the next
// session to misread).

// Whether the driver test channel serves the session at all: the derived
// condition negated, dryrun excluded (the floor — nothing runs, nothing
// consumes). Covers both dead worlds: the config flag off outright, and the
// flag on over a phase whose type is not code work.
function testChannelOffFor(opts: Pick<Opts, "testByDriver" | "dryrun" | "phase">): boolean {
  if (opts.dryrun) return false
  return !(opts.testByDriver && codeWork(opts.phase?.entry))
}

// The unservable marker's consume and its one wording (plans/0142 D1; the
// split for the adopt step, plans/0206 D1): the adopt step carries the
// line in its own outcome lines — the command's result output, not the run's
// log stream, is its canonical surface. One wording, two presentations, no
// double print. Returns undefined when there is nothing to drop.
export async function dropDeadTestMarker(
  dir: string,
  opts: Pick<Opts, "testByDriver" | "dryrun" | "phase">,
  label: string,
): Promise<{ why: string; line: string } | undefined> {
  if (!testChannelOffFor(opts)) return undefined
  const marker = join(scriptTmpDir(dir), "test.sh")
  if (!(await Bun.file(marker).exists())) return undefined
  await rm(marker, { force: true })
  const why = opts.testByDriver ? `the phase (${opts.phase?.entry.type ?? "implement"}) is not a code-work phase` : "--test-by-driver is off"
  return {
    why,
    line: `⚠ ${label} left tmp/test.sh — a driver-test request — but ${why}, so the channel will never serve it; the request was not executed and the marker was consumed (a leftover would read as wiring for later sessions)`,
  }
}

// Consumption of the request marker (pins down the script to run this time,
// takes one archive sequence number): tmp/test.sh existing is the request;
// deleted right after reading so it can be requested again. The content has
// two forms —
// (1) a path pointing at a script under test/ (relative to the working
// directory, e.g. test/build.sh): run that script directly (the script itself
// is already in git under test/, no separate archiving needed); the criterion
// is **a single line with no newline after trim** — printf/echo writes often
// carry a trailing newline and must not fall into the inline fallback because
// of it: the inline snapshot would have bash execute that path as a command,
// a script missing +x yields exit code 126 and the AI debugs it for nothing.
// The path form also best-effort adds +x — the AI forgetting chmod is the
// norm, the driver adds it itself, no session debugging needed. The path form
// is accepted only when the candidate's realpath stays inside the project
// root (plans/0171 D1): a session confined by the external-directory deny
// writing an absolute or ../ path must not steer the driver — outside the
// agent's own permission system — into chmod 0755 and executing an arbitrary
// file (a private key, a sealed reference repository's script through a root
// symlink; chmod follows symlinks, so the containment is judged on the
// resolved path, not the spelling). A single-line request naming an existing
// file outside the root is refused: the marker is consumed, the request is
// snapshotted for audit, and the execution renders the refusal instead of
// running anything (falling back to the inline form would have bash execute
// the named path as a command line — the outside script would still run);
// (2) an inline script (the fallback for when the AI did not pin the script
// into test/ per the protocol): write the content whole to tmp/test.<n>.sh,
// keeping the execution snapshot for audit.
// A test handover calls this first at the very moment of the freeze — the
// marker must be taken away before the session continues its wrap-up
// (otherwise a marker rewritten during wrap-up makes the driver run the wrong
// script), and the inline form must also be materialized at the same moment
// as the freeze commit.
// The consumed request marker's resolution (the shape TestRun.pending holds,
// named for the engine's PendingTest): the pinned script, its archive
// sequence number, and — for a request the confinement rule refused
// (plans/0171 D1) — the refusal the execution renders instead of running.
export type PendingTestResolution = { script: string; seq: number; refused?: string }

export async function resolveTestScript(test: Pick<TestRun, "dir" | "tmp" | "seq">): Promise<PendingTestResolution> {
  const seq = ++test.seq
  const marker = join(test.tmp, "test.sh")
  const content = await Bun.file(marker).text()
  const line = content.trim()
  const candidate = resolve(test.dir, line)
  let script: string
  let refused: string | undefined
  // A single line after trim that points at an existing file inside the
  // project root (realpath-resolved: a symlink under the root pointing out
  // is an escape, and so is an absolute path or a ../ spelling) → run that
  // test/ script (the protocol's first choice); an existing file outside the
  // root → refused (never executed); anything else falls back to the inline
  // script.
  if (!line.includes("\n") && (await Bun.file(candidate).exists())) {
    const real = await realpath(candidate).catch(() => undefined)
    const root = await realpath(test.dir).catch(() => test.dir)
    if (real !== undefined && (real === root || real.startsWith(root + sep))) {
      // best-effort add of the execute bit: exec on a script missing +x gets
      // EACCES; failure (read-only filesystem and the like) is silent —
      // runScript still has the exec-bash fallback for non-executable scripts.
      await chmod(candidate, 0o755).catch(() => {})
      script = candidate
    } else {
      refused =
        `the request names the path \`${line}\`, which resolves ${real === undefined ? "to an unreadable path" : `to ${real}`} — outside this project's root; ` +
        `the driver-run test channel executes a script under test/ (a path inside the project) or an inline script, never a path outside the project`
      script = join(test.tmp, `test.${seq}.sh`)
      await Bun.write(script, content)
      log(`⚠ the test request ${join(test.tmp, "test.sh")} names a path outside the project root; refused and not executed (the protocol accepts a script under test/ or an inline script)`)
    }
  } else {
    script = join(test.tmp, `test.${seq}.sh`)
    await Bun.write(script, content)
  }
  await rm(marker, { force: true })
  return { script, seq, ...(refused ? { refused } : {}) }
}

// The execution kernel for a known script path (the caller consumes the
// request marker first — resolveTestScript — then runs the pinned script; a
// test handover calls it directly to execute the test.pending consumed at the
// freeze — the marker was taken away long before, there is no second read).
// Every execution takes a new
// archive sequence number; the output is always tmp/test.<n>.out. A refused
// resolution (plans/0171 D1) renders its reason as the run's whole output
// with exit code 125 and executes nothing — the request is answered, not
// silently dropped, and nothing outside the project root ever runs.
export async function runTestScript(test: TestRun, opts: Opts, script: string, seq = ++test.seq, refused?: string): Promise<TestRunInfo> {
  const out = join(test.tmp, `test.${seq}.out`)
  await mkdir(test.tmp, { recursive: true })
  if (refused !== undefined) {
    await Bun.write(out, `${refused}\n`)
    const info: TestRunInfo = { script, code: 125, ms: 0, timedOut: false, out, seq }
    test.last = info
    return info
  }
  const run = await runScript(test.dir, script, { idleMs: opts.idleMs, maxMs: opts.maxMs, out })
  log(
    `  ⚙ ${test.label} test script exit code ${run.code}${run.timedOut ? ` (timed out: ${run.timeoutReason === "max" ? "absolute duration cap exceeded" : "no output for too long"})` : ""}, took ${run.ms}ms, script: ${script}, output: ${out}`,
  )
  const info: TestRunInfo = {
    script,
    code: run.code,
    ms: run.ms,
    timedOut: run.timedOut,
    timeoutReason: run.timeoutReason,
    out,
    seq,
    // The side-effect guard's finding rides along (plans/0083 D11): the
    // steered-back renders name it.
    ...(run.violation ? { violation: run.violation } : {}),
  }
  test.last = info
  return info
}
