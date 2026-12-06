// The protocol-doc ratchet, server arm (plans/0279's documentation ruling,
// enacted by 0280): the spec lives in auto-core's docs/protocol.md — the
// single source — and this pin holds its route and scope enumerations
// against THIS package's constants (the routes the daemon serves, the
// scopes the store issues, the frame version the bridge speaks), both
// directions. The core arm (auto-core/test/protocol-doc.test.ts) pins the
// version literal, the grant kinds and the stage words. A route or scope
// that lands in code without the doc, or in the doc without code, is red
// either way. plans/0353 widens this arm to the wire serializer: the doc's
// policy layers against the identity home's order, and every grant kind's
// wire step carrying `policy` exactly when the grant carries a record.
import { describe, expect, test } from "bun:test"
import { createRequire } from "node:module"
import { readFileSync } from "node:fs"
import { EXECUTOR_PROTOCOL, WORK_TYPE_IDS } from "@opencode-ai/auto-core/executor-coordinator"
import { LAYER_ORDER } from "@opencode-ai/auto-core/policy-identity"
import { SCOPES } from "../src/store"
import { wireStep } from "../src/executor-worker"
import { executorRoutes, PROTOCOL_VERSION } from "../src/ws-protocol"

// The spec's published doc, resolved by its package specifier (0196 D1: the
// specifier the only route from a shell — never a relative path) and read
// raw: Bun's markdown import attribute transforms cross-package, so the
// ratchet reads the file the specifier resolves to.
const require = createRequire(import.meta.url)
const doc = readFileSync(require.resolve("@opencode-ai/auto-core/docs/protocol.md"), "utf8")

function block(heading: string): string[] {
  const section = doc.split(/^## /m).find((part) => part.startsWith(`${heading}\n`))
  if (section === undefined) throw new Error(`docs/protocol.md carries no "## ${heading}" section`)
  const fenced = /```protocol\n([\s\S]*?)```/.exec(section)
  if (fenced === null) throw new Error(`the "## ${heading}" section carries no \`\`\`protocol block`)
  return fenced[1]!.split("\n").filter((line) => line.trim())
}

describe("protocol-doc ratchet (server, plans/0280)", () => {
  test("the doc's routes equal executorRoutes", () => {
    expect(block("Routes")).toEqual([...executorRoutes])
  })

  test("the doc's scopes equal SCOPES", () => {
    expect(block("Token scopes")).toEqual([...SCOPES])
  })

  test("the frame version and the envelope literal are one version", () => {
    // Two constants, one version: the WS frame stamp and the reply
    // envelope's protocol field carry the same preview literal, and the
    // doc states it once.
    expect(PROTOCOL_VERSION).toBe(EXECUTOR_PROTOCOL)
    expect(block("Wire version")[0]).toBe(`version: ${PROTOCOL_VERSION}`)
  })

  // plans/0353 (0319 Stage C3): the policy record on THIS package's wire.
  // The doc's layer block is held to the identity home's order (the core's
  // constant, read through the specifier), and its letter — every grant
  // kind carries `policy` exactly when the grant carries a record, the key
  // absent otherwise — to the serializer's output over every kind of
  // WORK_TYPE_IDS, both directions: a kind's arm dropping the record, a
  // record-less grant gaining a key, a doc layer the home lacks or the doc's
  // letter missing, each red. The per-kind shapes and the notices' floor
  // live in test/executor-wire.test.ts; the real route in
  // test/executor-e2e.test.ts.
  test("the doc's policy layers equal the home's LAYER_ORDER, and every grant kind's wire step carries `policy` exactly when the grant carries a record (plans/0353)", () => {
    expect(block("The policy record")).toEqual([...LAYER_ORDER].map((layer) => `layer ${layer}`))
    expect(doc).toContain("**`policyDrift`**")
    expect(doc).toContain("**`policy`** — `{ \"layers\": { \"<layer>\": \"<sha256>\" } }`")
    expect(doc).toContain("- **Where it rides.** Every grant kind, wherever a grant is answered —")
    expect(doc).toContain("carries none — no brief is rendered for a notice")
    // One record-less grant of every kind, its keyed shape the wire test's.
    const leased = { lease: "lease", deadline: 1, attempt: 1, workspace: "/w" }
    const INDEX = "docs/R-01/P01-implement/tasks.md"
    const grants = {
      execute: { kind: "execute" as const, id: "T-001 exec 1", unit: "T-001", title: "Task 1", prompt: "brief", budget: 1, ...leased },
      verify: { kind: "verify" as const, id: "T-001 verify 1", unit: "T-001", title: "Task 1", prompt: "brief", budget: 1, ...leased, baseline: "base", head: "head", index: INDEX },
      fix: { kind: "fix" as const, id: "T-001 fix 1", unit: "T-001", title: "Task 1", prompt: "brief", budget: 1, ...leased, head: "head", round: 1 },
      formulate: { kind: "formulate" as const, id: "T-001 formulate 1", unit: "T-001", title: "Task 1", phase: "R-01.P01", index: INDEX, prompt: "brief", budget: 1, ...leased },
      synthesize: { kind: "synthesize" as const, id: "T-001 synthesize 1", unit: "T-001", title: "Task 1", phase: "R-01.P01", index: INDEX, prompt: "brief", budget: 1, ...leased },
      distill: { kind: "distill" as const, id: "R-01.P01 distill 1", unit: "R-01.P01", title: "Implementation", handover: "docs/R-01/P01-implement/handover.md", prompt: "brief", budget: 1, ...leased },
      audit: { kind: "audit" as const, id: "T-001 audit 1", unit: "T-001", title: "Audit", findings: "docs/T-001/findings.md", round: 1, prompt: "brief", budget: 1, ...leased },
    } as const satisfies Record<(typeof WORK_TYPE_IDS)[number], unknown>
    expect(Object.keys(grants)).toEqual([...WORK_TYPE_IDS])
    type Step = Parameters<typeof wireStep>[0]
    const record = { layers: { frame: "a".repeat(64), round: "f".repeat(64) } }
    for (const [kind, grant] of Object.entries(grants) as [keyof typeof grants, Step][]) {
      expect(Object.hasOwn(wireStep(grant), "policy"), kind).toBe(false)
      const wire = wireStep({ ...grant, policy: record } as Step)
      expect(Object.hasOwn(wire, "policy"), kind).toBe(true)
      expect(wire.policy, kind).toBe(record)
      // The doc's shape: `layers` alone, its keys the record's own.
      const policy = wire.policy as { layers: Record<string, string> }
      expect(Object.keys(policy), kind).toEqual(["layers"])
      expect(Object.keys(policy.layers).sort(), kind).toEqual(["frame", "round"])
    }
  })
})
