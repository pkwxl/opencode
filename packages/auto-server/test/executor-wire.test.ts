// 0290 F4's wire pins (plans/0294): the per-kind serializer alone, detached
// from the coordinator — (b) the verify grant's budgetless wire (the share's
// clock rides `deadline`, the coordinator's ledger holding the budget the
// 0260 renewal reads — the site measured null against the heartbeat letter's
// documented derivation), and (d) the execute grant's landed context riding
// the re-grant over a unit with a landed share, the key itself absent on a
// fresh unit (never a null). 0308 adds the addressing pins: the `actor`
// field carried on every wait/blocked arm, and `retryAfter` stamped only on
// the workflow-addressed waits (a person-act wait carrying one taught the
// reading agent to poll a gate forever — the ruled defect). 0353 inverts
// 0352's absence pin: the policy record rides every grant kind.
import { expect, spyOn, test } from "bun:test"
import { perform, wireStep } from "../src/executor-worker"
import { PROTOCOL_VERSION, type StepRequest } from "../src/ws-protocol"

type Step = Parameters<typeof wireStep>[0]
type Kind = Extract<Step, { lease: string }>["kind"]

test("the execute grant's landed context: carried over a landed share, the key absent on a fresh unit", () => {
  const execute = {
    kind: "execute" as const, id: "T-064 exec 2", unit: "T-064", title: "Task 64", prompt: "the whole-task brief",
    budget: 60, lease: "lease", deadline: 1, attempt: 1, workspace: "/w", answerCursor: null,
  }
  // A fresh unit: no landed share exists, the grant carries no context —
  // the byte-identical floor (the pre-change wire).
  expect(wireStep(execute)).not.toHaveProperty("landed")
  // The re-grant over a landed share: the prior share's id and its landing
  // commit ride the grant (0276's per-unit context discipline).
  const regrant = wireStep({ ...execute, landed: { id: "T-064 exec 1", commit: "07d4a27" } })
  expect(regrant.landed).toEqual({ id: "T-064 exec 1", commit: "07d4a27" })
  expect(regrant.budget).toBe(60)
})

test("the verify grant carries no budget — the clock rides deadline (the heartbeat letter's derivation)", () => {
  const verify = {
    kind: "verify" as const, id: "T-064 verify 1", unit: "T-064", title: "Task 64", prompt: "the wrap-up brief",
    budget: 60, lease: "lease", deadline: 1, attempt: 1, workspace: "/w", answerCursor: null,
    baseline: "base", head: "head", index: "docs/R-01/P01-implement/tasks.md",
  }
  const wire = wireStep(verify)
  // The coordinator stamps a budget on every grant (the ledger's own
  // renewal clock, 0260); the wire's follow-up arm omits it — the share
  // lives on `deadline` and the menu's renewed lease rows.
  expect(wire).not.toHaveProperty("budget")
  expect(wire.baseline).toBe("base")
  expect(wire.head).toBe("head")
  expect(wire.deadline).toBe(1)
})

test("the addressing pins (plans/0308): actor rides every stop arm, retryAfter stamps only workflow waits", () => {
  // blocked: the renamed pair (code/remedy) carries the actor beside them.
  const blocked = wireStep({ kind: "blocked", reason: "isolation", actor: "person", detail: "Inspect the state." })
  expect(blocked).toEqual({ kind: "blocked", code: "isolation", actor: "person", remedy: "Inspect the state." })
  // A workflow wait keeps the poll clock; a person-act wait never carries
  // one (end the session, render the remedy — the field, never prose
  // inference, keys the regime).
  expect(wireStep({ kind: "wait", reason: "not-ready", actor: "workflow", detail: "Waiting on T-001." }))
    .toEqual({ kind: "wait", reason: "not-ready", actor: "workflow", detail: "Waiting on T-001.", retryAfter: 2 })
  expect(wireStep({ kind: "wait", reason: "not-ready", actor: "person", detail: "Add work or close the round." }))
    .toEqual({ kind: "wait", reason: "not-ready", actor: "person", detail: "Add work or close the round." })
  expect(wireStep({ kind: "wait", reason: "lease-held", actor: "executor", detail: "Retry the claim.", deadline: 1 }))
    .toEqual({ kind: "wait", reason: "lease-held", actor: "executor", detail: "Retry the claim." })
  // The human gate renders as the wait/gate answer carrying its person
  // actor — the field generalizing what that arm's detail already taught.
  expect(wireStep({ kind: "human", gate: "survey-release", document: "docs/R-01/survey.md" }))
    .toEqual({ kind: "wait", reason: "gate", actor: "person", detail: expect.stringContaining("A person must attend survey-release in docs/R-01/survey.md") })
})

// plans/0345 D3 (the field's measurement, 2026-12-04): a coordinator throw
// reached the wire as a fixed string — no run id, no message — with the
// trace only in the run's 8 KiB tail under the read scope, where an
// executor-scoped token is refused; the holder's side read the 500s as
// coordinator corruption and reloaded the coordinator over a state a
// completed write cleared by itself. The 500 names its run and the error's
// first line; the stack still goes to the run tail.
test("a coordinator throw names its run and the error's first line — the stack stays in the run tail (plans/0345)", async () => {
  const seen = spyOn(console, "error").mockImplementation(() => {})
  try {
    const request: StepRequest = { v: PROTOCOL_VERSION, type: "step-request", id: "req-7", route: "ready", token: "worker", body: {} }
    const failing = {
      ready: async () => { throw new Error("task index docs/R-01/P03-design/tasks.md is invalid: docs/T-018/ has neither todo.md nor done.md.\n    at loadPlan (src/tasks.ts:552)\n    at async snapshotStep (src/executor-steps.ts:512)") },
    } as unknown as Parameters<typeof perform>[0]
    const reply = await perform(failing, request, "0b6f9f8a7", "run-000003")
    expect(reply).toMatchObject({ v: PROTOCOL_VERSION, type: "step-done", id: "req-7", status: 500 })
    expect(reply.body).toEqual({
      error: "The coordinator could not process the request: task index docs/R-01/P03-design/tasks.md is invalid: docs/T-018/ has neither todo.md nor done.md. (run run-000003; GET /runs/run-000003 carries the full trace — read scope)",
      run: "run-000003",
    })
    // The trace still reaches the run tail — the whole error, stack included.
    expect(seen).toHaveBeenCalledTimes(1)
    expect(String((seen.mock.calls[0] as unknown[])[0])).toContain("at async snapshotStep (src/executor-steps.ts:512)")
    // A thrown non-Error and an empty message still name the run.
    const bare = { ready: async () => { throw "a bare string" } } as unknown as Parameters<typeof perform>[0]
    expect((await perform(bare, request, "line", "run-000004")).body).toEqual({
      error: "The coordinator could not process the request: a bare string (run run-000004; GET /runs/run-000004 carries the full trace — read scope)",
      run: "run-000004",
    })
    const empty = { ready: async () => { throw new Error("") } } as unknown as Parameters<typeof perform>[0]
    expect((await perform(empty, request, "line", "run-000005")).body).toEqual({
      error: "The coordinator could not process the request: an error with no message (run run-000005; GET /runs/run-000005 carries the full trace — read scope)",
      run: "run-000005",
    })
    // The request-class refusals keep their 400 and their own message: an
    // unknown lease pair is the holder's to correct, never a tool fault.
    const refused = await perform({} as unknown as Parameters<typeof perform>[0], { ...request, route: "claim", body: { kind: "telepath" } }, "line", "run-000006")
    expect(refused.status).toBe(400)
    expect(refused.body).toEqual({ error: 'Executor "kind" must be execute, verify, fix, formulate, synthesize, distill, or audit.' })
  } finally {
    seen.mockRestore()
  }
})

// plans/0353 (0319 Stage C3 — 0352's absence pin inverted): the policy record
// rides every grant kind — the grant's own record passed through untouched
// (the very object, no projection), an own property present exactly when the
// grant carries one, the key itself absent otherwise (never a null); the
// wire's other bytes identical with and without it. A notice carries none:
// no brief is rendered for a wait, a blocked answer or a terminal, so there
// is no composition to record — a `policy` reaching such a step is dropped
// like any field the arm does not name.
test("the policy record rides every grant kind — present and the grant's own object with a record, the key absent without one; a notice carries none (plans/0353)", () => {
  const HEX64 = (seed: string) => seed.repeat(64 / seed.length)
  const record = { layers: { frame: HEX64("a"), intent: HEX64("b"), mode: HEX64("c"), phase: HEX64("d"), unit: HEX64("e") } }
  const leased = { lease: "lease", deadline: 1, attempt: 1, workspace: "/w", answerCursor: null }
  const INDEX = "docs/R-01/P01-implement/tasks.md"
  const grants = {
    execute: { kind: "execute" as const, id: "T-064 exec 2", unit: "T-064", title: "Task 64", prompt: "the whole-task brief", budget: 60, ...leased },
    verify: { kind: "verify" as const, id: "T-064 verify 1", unit: "T-064", title: "Task 64", prompt: "the wrap-up brief", budget: 60, ...leased, baseline: "base", head: "head", index: INDEX },
    fix: { kind: "fix" as const, id: "T-064 fix 1.1", unit: "T-064", title: "Task 64", prompt: "the fix brief", budget: 60, ...leased, head: "head", round: 1 },
    formulate: { kind: "formulate" as const, id: "T-004 formulate 1", unit: "T-004", title: "Formulate the Implement tasks", phase: "R-01.P01", index: INDEX, prompt: "the planning brief", budget: 60, ...leased },
    synthesize: { kind: "synthesize" as const, id: "T-004 synthesize 1", unit: "T-004", title: "Formulate the Implement tasks", phase: "R-01.P01", index: INDEX, prompt: "the sources brief", budget: 60, ...leased },
    distill: { kind: "distill" as const, id: "R-01.P01 distill 1", unit: "R-01.P01", title: "P01-implement Implementation", handover: "docs/R-01/P01-implement/handover.md", prompt: "the handover brief", budget: 60, ...leased },
    audit: { kind: "audit" as const, id: "T-002 audit 1", unit: "T-002", title: "Adjudicate the due assurance rows (R-01)", findings: "docs/T-002/findings.md", round: 1, prompt: "the audit brief", budget: 60, ...leased },
  } as const satisfies Record<Kind, unknown>
  for (const [kind, grant] of Object.entries(grants) as [Kind, Step][]) {
    // Without a record: the pre-ruling wire, no key at all.
    const bare = wireStep(grant)
    expect(Object.hasOwn(bare, "policy"), kind).toBe(false)
    // With one: the grant's own object beside an unchanged step.
    const stamped = { ...grant, policy: record } as Step
    const wire = wireStep(stamped)
    expect(Object.hasOwn(wire, "policy"), kind).toBe(true)
    expect(wire.policy, kind).toBe(record)
    expect(wire.policy, kind).toEqual(record)
    const { policy, ...rest } = wire
    expect(rest, kind).toEqual(bare)
  }
  // A partial record passes through as it is — no layer is completed or
  // reordered on the wire.
  const partial = { layers: { round: HEX64("f"), frame: HEX64("a") } }
  expect(wireStep({ ...grants.synthesize, policy: partial } as Step).policy).toBe(partial)
  // The notices: no composition to record, and an extra `policy` dropped.
  const notices = [
    { kind: "wait", reason: "not-ready", actor: "workflow", detail: "Waiting." },
    { kind: "blocked", reason: "isolation", actor: "person", detail: "Inspect." },
    { kind: "settled", unit: "T-064", commit: "07d4a27", detail: "Booked." },
    { kind: "phase-boundary", phase: "R-01.P01", problems: [] },
    { kind: "done" },
    { kind: "human", gate: "project-start", document: "docs/analysis.md" },
  ]
  for (const notice of notices) {
    expect(Object.hasOwn(wireStep(notice as Step), "policy")).toBe(false)
    expect(wireStep({ ...notice, policy: record } as Step)).toEqual(wireStep(notice as Step))
  }
})

test("policy drift survives report settlement and routing to a terminal step", async () => {
  const policyDrift = { layers: ["mode"] } as const
  const coordinator = {
    report: async () => ({ kind: "landed", commit: "landed", policyDrift }),
    next: async () => ({ kind: "done" }),
  } as unknown as Parameters<typeof perform>[0]
  const request: StepRequest = {
    v: PROTOCOL_VERSION, type: "step-request", id: "req-drift", route: "report", token: "worker",
    body: { step: "T-001 exec 1", lease: "lease", outcome: "ended" },
  }
  const reply = await perform(coordinator, request, "line", "run-1")
  expect(reply.status).toBe(200)
  expect(reply.body).toMatchObject({ step: { kind: "done", policyDrift } })
})
