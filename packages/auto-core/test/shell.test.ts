// The shell profile module (src/shell.ts): the profile setter's idempotence
// and the lane launcher seam's retirement posture (plans/0283: the default
// launcher is gone with the push lane workers — no default spawns, a
// host-registered launcher is the only source). The agent-adapter
// registration point (plans/0055 §8.8, registerAgentAdapter) retired with the
// model registry (plans/0317): the adapters map and shellAdapter stay the
// reserved seam status.ts's wall read consults.
import { afterEach, describe, expect, test } from "bun:test"
import { setShellProfile, shellProfile } from "../src/shell"

// setShellProfile merges over the current profile, so the restore names the
// keys the tests touched (an auditLog left on would stamp every later log
// line with a timestamp).
afterEach(() => {
  setShellProfile({ program: "opencode-auto run", auditLog: false })
})

describe("setShellProfile", () => {
  test("partial updates merge idempotently over the defaults", () => {
    expect(shellProfile().program).toBe("opencode-auto run")
    setShellProfile({ program: "migrate run", auditLog: true })
    setShellProfile({ program: "migrate run" })
    const profile = shellProfile()
    expect(profile.program).toBe("migrate run")
    expect(profile.auditLog).toBe(true)
    expect(profile.configDir).toBe("opencode-auto")
  })
})

describe("the lane launcher seam (plans/0283: the push lane workers retired)", () => {
  test("the default profile registers no launcher — the core spawns no lane workers; a host registration is the only source", () => {
    // The default launcher (the `_lane` self-invocation, plans/0213 D1) is
    // retired with the push lane workers, and the lane dispatch machinery
    // with plans/0317: the profile field stays the reserved seam a host that
    // owns worker processes may still register.
    expect(shellProfile().laneLauncher).toBeUndefined()
    const worker = { exited: Promise.resolve(0) }
    setShellProfile({ laneLauncher: () => worker })
    expect(shellProfile().laneLauncher!("/tmp/wt", "T-001")).toBe(worker)
    setShellProfile({ laneLauncher: undefined })
    expect(shellProfile().laneLauncher).toBeUndefined()
  })
})
