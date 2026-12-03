// The docs-truth pin (auto-core plans/0227, 0166 step 067): this package's
// surfaces that name the code — daemon.md's honestly-absent list and ops.ts's
// status-vocabulary comment — hold the truth the served surface rules
// (0165-221's live half, 0165-222; the finding's other two comments were
// verified healed at HEAD and recorded in the ruling, D4). The 0221/0225/
// 0226 docs-pin pattern: if either surface silently reverts to the drift the
// review measured, this pin goes red rather than the shell's boundary
// description outrunning what it serves again. Anchoring a needle means
// moving it in the same change as a sanctioned ruling, never to silence it.
// Widened by plans/0340 to the coordinator worker's idle-out — a lifecycle
// sentence that stood unpinning from 0301 to 0340 while the code drifted the
// other way (the spec said a pending settlement keeps the run active; the
// worker's idle read did): one window, the four surfaces naming it held to
// each other.
import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const daemon = readFileSync(join(import.meta.dir, "..", "docs", "daemon.md"), "utf8")
const ops = readFileSync(join(import.meta.dir, "..", "src", "ops.ts"), "utf8")
const daemonSource = readFileSync(join(import.meta.dir, "..", "src", "daemon.ts"), "utf8")
const worker = readFileSync(join(import.meta.dir, "..", "src", "executor-worker.ts"), "utf8")
const readme = readFileSync(join(import.meta.dir, "..", "README.md"), "utf8")
// The protocol spec lives in auto-core — the server's protocol-doc ratchet
// reads it by the same route.
const protocol = readFileSync(require.resolve("@opencode-ai/auto-core/docs/protocol.md"), "utf8")
const idleSentence = "ends by itself 30 seconds after its last executor request"

// The corrected surfaces (0227 D2/D4): [name, doc, needle].
const TRUTH_PINS: [name: string, doc: string, needle: string][] = [
  // The honestly-absent list names release and install-prompts beside the
  // five standing rows (the section's own standard: stated once and plainly).
  ["daemon.md release row", daemon, "`release` (the person's release gate"],
  ["daemon.md install-prompts row", daemon, "`install-prompts` (the manual-driver prompt suite's resync"],
  // The deterministic plan operation replaced push planning. The remaining
  // 501 guards an unexpected loop outcome from task-add.
  ["ops.ts 501 fallback", ops, "501 a routing fact this version does not serve (the\n// task-add fallback guard)."],
  // The worker's idle window (plans/0340): the constant, the daemon's
  // refusal clause (one source, both letters), the README and the spec name
  // the same number — a change to the window moves all four or goes red.
  ["executor-worker.ts idle window", worker, "const IDLE_MS = 30_000"],
  ["daemon.ts idle-out clause", daemonSource, idleSentence],
  ["README idle-out sentence", readme, idleSentence],
  ["protocol.md idle-out sentence", protocol, idleSentence],
]

// The retired wordings: the drift the findings measured. Their return is the
// surface drifting behind the served surface again, caught directly.
const RETIRED: [name: string, doc: string, needle: string][] = [
  ["ops.ts's probe-not-exposed clause", ops, "the models probe is not exposed"],
  // The never-idle worker's sentences (plans/0340): the spec stated it, the
  // README and the daemon's refusal taught the stop as the only route.
  ["protocol.md's pending-settlement-keeps-the-run sentence", protocol, "A pending settlement keeps its coordinator run active."],
  ["README's stop-only remedy", readme, "409 response gives the coordinator’s stop route"],
  ["daemon.ts's stop-only retry", daemonSource, "To stop the active coordinator"],
]

describe("server docs truth (0227)", () => {
  test("the corrected surfaces carry their truth needles", () => {
    for (const [name, doc, needle] of TRUTH_PINS) {
      expect(doc.includes(needle), `${name}: ${needle}`).toBe(true)
    }
  })

  test("the retired wordings are gone", () => {
    for (const [name, doc, needle] of RETIRED) {
      expect(doc.includes(needle), `${name}: ${needle}`).toBe(false)
    }
  })

  test("the pin tables themselves are non-empty and named", () => {
    expect(TRUTH_PINS.length).toBe(7)
    expect(RETIRED.length).toBe(4)
  })
})
