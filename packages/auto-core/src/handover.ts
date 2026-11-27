import { rm } from "node:fs/promises"
import { join } from "node:path"

// Interruption recovery of the test handover (--handover-test), see
// plans/0023-test-handover-early-design.md §I.
//
// The on-disk record of the identity information the observables cannot
// derive (the pending script, the session anchor available for a fork); the
// file-state × commit-state stage determination lived with the push session
// driver and retired with it (plans/0316).

// In-flight handover record (.auto/handover.json): stores only what the
// observables cannot derive. Losing the record does not disable the mechanism —
// file and commit state still determine the stage; it only degrades to "not
// knowing which script to run, no session to fork", continuing from the most
// recent test output.
export type Handover = {
  task: string
  // Path of the handover document relative to the target directory
  // (docs/<id>/testhandoff.md or docs/<id>/S<kk>/testhandoff.md), doubling as the
  // execution scope identity — the record is valid for this scope only.
  scope: string
  // For commit message construction (watch does not hold the execution scope
  // label; it is carried down through the freeze point).
  unit: string
  n: number
  // The pending script and archive sequence number obtained by consuming
  // tmp/test.sh at the freeze moment; the run itself happens only after the
  // handover close-out.
  script?: string
  seq?: number
  // The agent profile the recorded sessions live on (plans/0055 §8.2), next
  // to their ids: session ids are agent-local, so the record carries the
  // agent of `pinSession`/`nextSession`. Written only under a model registry
  // (without one the file stays byte-identical); an absent field means the
  // default agent's session, so records written before the binding stay
  // valid.
  agent?: string
  // The session and last message id at the freeze moment: when the wrap-up is
  // unfinished, a new session is forked from here to redo the wrap-up (a fork
  // copies the messages before target, so the anchor is the one **after** the
  // last message).
  pinSession?: string
  pinMessage?: string
  // The continuation session opened after close-out: it can itself be
  // interrupted; recovery forks from it.
  nextSession?: string
  // Persisted execution result of the freeze-point script (F6 revision,
  // 2026-09-17): written into the record as soon as the close-out run settles —
  // a local script always finishes except on power loss/forced kill, so having
  // run counts as complete and recovery never runs it again, referencing the
  // persisted output through this record (see the design document
  // plans/0023-test-handover-early-design.md §M).
  // A structured declaration (it once mirrored the render layer's
  // TestRunInfo — that type left with the driver-run test channel,
  // plans/0327 B3 — and avoids a handover → prompt reverse dependency).
  ran?: {
    script: string
    seq: number
    code: number
    ms: number
    timedOut: boolean
    timeoutReason?: "idle" | "max"
    out: string
  }
}

const FILE = join(".auto", "handover.json")

// The in-flight record of any scope (no scope check): the pipeline head uses it
// to decide "does this task have a test handover in flight" — when in flight,
// no stale cleanup happens and the handover document goes to the recovery state
// machine.
export async function peekHandover(dir: string, task: string): Promise<Handover | undefined> {
  const raw = await Bun.file(join(dir, FILE)).text().catch(() => undefined)
  if (!raw) return undefined
  try {
    const parsed = JSON.parse(raw) as Partial<Handover>
    return parsed.task === task && typeof parsed.n === "number" ? (parsed as Handover) : undefined
  } catch {
    return undefined
  }
}

export async function forgetHandover(dir: string): Promise<void> {
  await rm(join(dir, FILE), { force: true })
}
