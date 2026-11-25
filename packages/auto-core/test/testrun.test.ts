// Unit tests for src/testrun.ts: test-script freezing (resolveTestScript)
// and the driver-executed refusal path (runTestScript). The handover steer
// construction (handoffSteer), the usage handover criteria (sessionHandoverDue)
// and the test-handover scene restoration (restoreTestHandoffs) retired with
// the push session layer (plans/0317) — their describes went with them.
// Split out of test/runner.test.ts (plans/0024-module-split-plan.md S18, pure move).

import { afterEach, beforeEach, describe, expect, test } from "bun:test"
import { mkdtemp, mkdir, rm, stat, symlink, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { resolveTestScript, runTestScript } from "../src/testrun"

// Consumption of the request marker (test-handover sequencing E1): the
// sequential state settles the script and takes the marker away at the freeze
// moment, execution is deferred until after the handover close-out — so
// "resolving the script" must be testable independently of "running it".
describe("resolveTestScript (consuming the tmp/test.sh request marker)", () => {
  let dir = ""
  let tmp = ""

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), "auto-test-script-"))
    tmp = join(dir, "tmp")
    await mkdir(tmp, { recursive: true })
  })
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true })
  })

  test("test/ path shape: takes that script directly, no tmp/test.<n>.sh produced", async () => {
    await mkdir(join(dir, "test"), { recursive: true })
    await writeFile(join(dir, "test", "build.sh"), "echo hi")
    await writeFile(join(tmp, "test.sh"), "test/build.sh")
    const run = { dir, tmp, seq: 0 }
    expect(await resolveTestScript(run)).toEqual({ script: join(dir, "test", "build.sh"), seq: 1 })
    expect(await Bun.file(join(tmp, "test.1.sh")).exists()).toBe(false)
  })

  // The criterion is "single line after trim": printf/echo writes usually
  // carry a trailing newline — the norm for AI-written files — and must not
  // fall into the inline fallback for that (the inline snapshot has bash run
  // the path as a command; a script without +x gets 126).
  test("trailing newline after the path: judged as a single line after trim, still the test/ path shape", async () => {
    await mkdir(join(dir, "test"), { recursive: true })
    await writeFile(join(dir, "test", "build.sh"), "echo hi")
    await writeFile(join(tmp, "test.sh"), "test/build.sh\n")
    const pending = await resolveTestScript({ dir, tmp, seq: 0 })
    expect(pending).toEqual({ script: join(dir, "test", "build.sh"), seq: 1 })
    expect(await Bun.file(join(tmp, "test.1.sh")).exists()).toBe(false)
  })

  // AI-written scripts often miss chmod +x: the path shape gets a best-effort
  // fix from the driver, no session-side troubleshooting needed.
  test("test/ path shape: the driver adds chmod +x when the script lacks the execute bit", async () => {
    await mkdir(join(dir, "test"), { recursive: true })
    const target = join(dir, "test", "build.sh")
    await writeFile(target, "echo hi", { mode: 0o644 })
    await writeFile(join(tmp, "test.sh"), "test/build.sh")
    const pending = await resolveTestScript({ dir, tmp, seq: 0 })
    expect(pending.script).toBe(target)
    const mode = (await stat(target)).mode & 0o777
    expect(mode & 0o111).not.toBe(0)
  })

  test("inline shape fallback: written whole as tmp/test.<n>.sh, preserving the execution snapshot", async () => {
    await writeFile(join(tmp, "test.sh"), "set -e\necho inline\n")
    const run = { dir, tmp, seq: 4 }
    const pending = await resolveTestScript(run)
    expect(pending).toEqual({ script: join(tmp, "test.5.sh"), seq: 5 })
    expect(await Bun.file(pending.script).text()).toBe("set -e\necho inline\n")
  })

  test("single line but pointing at a nonexistent file: treated as an inline script (not misjudged as a path)", async () => {
    await writeFile(join(tmp, "test.sh"), "make check")
    const run = { dir, tmp, seq: 0 }
    const pending = await resolveTestScript(run)
    expect(pending.script).toBe(join(tmp, "test.1.sh"))
    expect(await Bun.file(pending.script).text()).toBe("make check")
  })

  // The path form's confinement (plans/0171 D1, enacting S11-04): a request
  // naming an existing file outside the project root is refused — the driver
  // must not chmod 0755 and execute an arbitrary path (a private key, a
  // sealed reference repository's script) outside the agent's own permission
  // system. The refusal is an answer: the marker is consumed, the request
  // snapshotted for audit, and runTestScript renders the reason at exit 125
  // instead of executing anything (the inline fallback would have bash run
  // the named path as a command line).
  test("a path outside the project root: refused, never chmodded, never executed — the refusal rendered as the run's output", async () => {
    const outside = await mkdtemp(join(tmpdir(), "auto-test-outside-"))
    try {
      const target = join(outside, "outside-secret.txt")
      await writeFile(target, "echo should-never-run", { mode: 0o600 })
      await writeFile(join(tmp, "test.sh"), target)
      const pending = await resolveTestScript({ dir, tmp, seq: 0 })
      expect(pending.seq).toBe(1)
      expect(pending.refused).toContain("outside this project's root")
      expect(pending.script).toBe(join(tmp, "test.1.sh"))
      expect(await Bun.file(join(tmp, "test.sh")).exists()).toBe(false)
      const mode = (await stat(target)).mode & 0o777
      expect(mode).toBe(0o600)
      const info = await runTestScript({ dir, tmp, label: "T-001", seq: 1 } as never, {}, pending.script, pending.seq, pending.refused)
      expect(info.code).toBe(125)
      expect(await Bun.file(info.out).text()).toContain("outside this project's root")
    } finally {
      await rm(outside, { recursive: true, force: true })
    }
  })

  test("a symlink under the root pointing outside is an escape: the containment judges the resolved path, not the spelling", async () => {
    const outside = await mkdtemp(join(tmpdir(), "auto-test-outside-"))
    try {
      const target = join(outside, "reference.sh")
      await writeFile(target, "echo reference", { mode: 0o600 })
      await mkdir(join(dir, "test"), { recursive: true })
      await symlink(target, join(dir, "test", "via-link.sh"))
      await writeFile(join(tmp, "test.sh"), "test/via-link.sh")
      const pending = await resolveTestScript({ dir, tmp, seq: 0 })
      expect(pending.refused).toContain("outside this project's root")
      expect((await stat(target)).mode & 0o777).toBe(0o600)
    } finally {
      await rm(outside, { recursive: true, force: true })
    }
  })

  test("the marker is deleted once read and the sequence increments: a marker rewritten during the session wrap-up cannot make the driver run the wrong script", async () => {
    await writeFile(join(tmp, "test.sh"), "echo one")
    const run = { dir, tmp, seq: 0 }
    expect((await resolveTestScript(run)).seq).toBe(1)
    expect(await Bun.file(join(tmp, "test.sh")).exists()).toBe(false)
    expect(run.seq).toBe(1)

    await writeFile(join(tmp, "test.sh"), "echo two")
    expect((await resolveTestScript(run)).seq).toBe(2)
    expect(run.seq).toBe(2)
  })
})
