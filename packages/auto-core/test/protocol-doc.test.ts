// The protocol-doc ratchet, core arm (plans/0279's documentation ruling,
// enacted by 0280): docs/protocol.md is the protocol's standing single
// source — every future protocol change amends it in the same change — and
// this pin holds the doc's enumerated vocabularies against the code's
// constants, both directions, so the spec cannot drift from the
// implementation. The core half pins what the core owns: the wire version
// literal, the grant-kind vocabulary, the stage words, the tombstone
// record, the policy record's layers, the trailer key its identities ride
// on a commit and the menu rows carrying it (plans/0353). The server half
// (auto-server/test/protocol-doc.test.ts)
// pins the routes, the scopes, the frame version and the wire serializer's
// record. A vocabulary that grows in code without the doc, or in the doc
// without code, is red either way — the conscious lockstep P13 demands,
// made mechanical.
import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { EXECUTOR_PROTOCOL, executorTypeCatalog, SHARE_STAGE_WORDS, WORK_TYPE_IDS } from "../src/executor-coordinator"
import { ACTOR_OF_REASON, ACTORS, BLOCK_REASONS, WAIT_REASONS } from "../src/executor-steps"
import { LAYER_ORDER, POLICY_TRAILER_PREFIX } from "../src/policy-identity"

const doc = readFileSync(join(import.meta.dir, "..", "docs", "protocol.md"), "utf8")

// The first ```protocol fenced block under a `## <heading>` section, its
// non-empty lines. The doc's vocabulary blocks are the machine-checked
// half of the spec; the prose around them is the human half.
function block(heading: string): string[] {
  const section = doc.split(/^## /m).find((part) => part.startsWith(`${heading}\n`))
  if (section === undefined) throw new Error(`docs/protocol.md carries no "## ${heading}" section`)
  const fenced = /```protocol\n([\s\S]*?)```/.exec(section)
  if (fenced === null) throw new Error(`the "## ${heading}" section carries no \`\`\`protocol block`)
  return fenced[1]!.split("\n").filter((line) => line.trim())
}

describe("protocol-doc ratchet (core, plans/0280)", () => {
  test("the doc's wire version equals the code's literal", () => {
    const [stated] = block("Wire version")
    expect(stated).toBe(`version: ${EXECUTOR_PROTOCOL}`)
    expect(EXECUTOR_PROTOCOL).toBe(0.1)
  })

  test("the doc's grant kinds equal WORK_TYPE_IDS and the catalog's work ids", () => {
    expect(block("Grant kinds")).toEqual([...WORK_TYPE_IDS])
    // The catalog renders exactly the same ids beside its two person
    // entries — one vocabulary, two renderings (P5).
    const catalog = executorTypeCatalog()
    expect(Object.keys(catalog)).toEqual([...WORK_TYPE_IDS])
  })

  test("the doc's stage words equal the coordinator's table", () => {
    expect(block("Share stage words")).toEqual([...SHARE_STAGE_WORDS])
  })

  // 0308: the stop addressing — the actor vocabulary and the family-default
  // table ride the same both-directions pin as every other vocabulary, so
  // no stop reason and no actor lands without its doc line, and no doc
  // line names a word the code does not carry. The Record's own totality
  // (compile-enforced) guarantees the table covers every reason.
  test("the doc's stop addressing equals the code's actors and default table (plans/0308)", () => {
    const entries = block("Gates and terminal steps")
    expect(entries.filter((line) => line.startsWith("actor "))).toEqual([...ACTORS].map((actor) => `actor ${actor}`))
    expect(entries.filter((line) => line.startsWith("wait "))).toEqual([...WAIT_REASONS].map((reason) => `wait ${reason} ${ACTOR_OF_REASON[reason]}`))
    expect(entries.filter((line) => line.startsWith("blocked "))).toEqual([...BLOCK_REASONS].map((reason) => `blocked ${reason} ${ACTOR_OF_REASON[reason]}`))
  })

  test("the tombstone section names the retired pre-0280 version literal", () => {
    const entries = block("Tombstones")
    expect(entries.length).toBeGreaterThanOrEqual(1)
    expect(entries[0]).toContain("protocol: 1")
    expect(entries[0]).toContain("premature")
  })

  // 0325 D3: a block reason that leaves the wire has no code tombstone — no
  // answer can carry it once the arm is gone — so the spec's Tombstones block
  // is the record. The pin holds the record to the vocabulary's absence, both
  // directions: the line names the reason, and no reason of that name exists.
  test("the tombstone section records the retired block reason, and the vocabulary no longer carries it (plans/0325)", () => {
    expect(block("Tombstones").filter((line) => line.startsWith("block reason: "))).toEqual([
      "block reason: subtask — the executor's subtask requirement (plans/0246; plans/0325): the option is retired, whole-task sessions the only mode; a stored subtask other than off or ondemand answers blocked config",
    ])
    expect(BLOCK_REASONS).not.toContain("subtask")
    expect(Object.keys(ACTOR_OF_REASON)).not.toContain("subtask")
  })

  test("the spec names itself the single source and the ratchet its enforcement", () => {
    expect(doc).toContain("single, maintained specification")
    expect(doc).toContain("protocol-doc ratchet")
  })

  // plans/0349 D2/D4: the ledger's hand-back facet is a vocabulary item of
  // the record (P18 — a script reading .auto/executor-progress.json must
  // find its meaning in the spec), outside the fenced wire blocks. The pin
  // holds the doc's cap paragraph to the coordinator's one writer and one
  // reader, both directions: the facet lands here with the code that
  // writes it, and the doc's paragraph never names a reading the code
  // keeps another way.
  test("the doc names the ledger's handed-back facet beside the coordinator's writer and reader (plans/0349)", () => {
    expect(doc).toContain("The attempt cap (plans/0349).")
    expect(doc).toContain("carry the ledger's `handedBack` facet and stop counting")
    expect(doc).toContain("the grant's `attempt` the ordinal under that")
    expect(doc).toContain("the `reconcile` operation naming the unit")
    const coordinator = readFileSync(join(import.meta.dir, "..", "src", "executor-coordinator.ts"), "utf8")
    expect(coordinator).toContain("handedBack: true as const")
    expect(coordinator).toContain("entry.handedBack !== true")
  })

  // plans/0350 D1/D2: the booking's stale-report retirement facet is a
  // vocabulary item of the record (P18) like the hand-back's, and the refused
  // report's exit a rule of the ledger's reconciliation — both named in the
  // spec's prose beside the coordinator's one writer and its readers, both
  // directions: the facet lands here with the code that books it, and the
  // doc's paragraph never names a reading the code keeps another way.
  test("the doc names the stale report's retirement facet and the refused report's exit beside the coordinator's writer and readers (plans/0350)", () => {
    expect(doc).toContain("The refused report's exit (plans/0350).")
    expect(doc).toContain("the booking's `retireReport` facet")
    expect(doc).toContain("booked before the removal")
    expect(doc).toContain("the `reconciled` receipt with the provenance\n`person-completion`")
    expect(doc).toContain("The class is the never-staged booking alone")
    const coordinator = readFileSync(join(import.meta.dir, "..", "src", "executor-coordinator.ts"), "utf8")
    // The facet: one booking site (ahead of the removal), the verify arm and
    // the post-staging proof its readers.
    expect(coordinator).toContain("retireReport?: true")
    expect(coordinator.match(/booking = \{ \.\.\.booking, retireReport: true \}/g)).toHaveLength(1)
    expect(coordinator.match(/booking\.retireReport/g)).toHaveLength(3)
    // The booking: one writer, the provenance literal, the sweep at the head
    // of every serialized act beside its two siblings.
    expect(coordinator).toContain('const receipt: ReconciledReceipt = { kind: "reconciled", by: "person-completion" }')
    expect(coordinator).toContain("await reconcileCompletedReports()")
    expect(coordinator.match(/completeBookedReport\(/g)).toHaveLength(3)
  })

  // plans/0353 (0319 Stage C3): the policy record's layers are a vocabulary
  // of the record (P18) and the spec's block their one enumeration — pinned
  // to the identity home's LAYER_ORDER, the order every record renders in,
  // both directions: a layer the home names lands in the doc with the code
  // that resolves it, and a doc line names no layer the home lacks.
  test("the doc's policy layers equal the identity home's LAYER_ORDER (plans/0353)", () => {
    expect(block("The policy record")).toEqual([...LAYER_ORDER].map((layer) => `layer ${layer}`))
  })

  // plans/0353: the record's definition is the spec's and the menu is the
  // core's — one ruled relationship, held from both sides. The doc names the
  // field at each surface that carries it (the envelope paragraph, the
  // ready/claim/brief/heartbeat letters, the menu's lead-in, the commit's
  // carrier beside the stage words) and states the two floors (no key for
  // no record; a notice carries none); the producers are the menu's two row
  // constructions in the coordinator and the grant's own property on every
  // kind in the steps. A doc sentence without its producer, or a producer
  // without its sentence, is red. The behavior lives in
  // test/policy-wire.test.ts (every kind's row against the claim that
  // follows it, the lease row over a tree that moves after the claim, the
  // lease arm's zero renders, the ledger's old-shape floor); the wire's
  // serializer in auto-server's arm.
  test("the doc names the policy record at each surface, beside the menu's two row constructions and the grant's own property on every kind (plans/0353)", () => {
    const coordinator = readFileSync(join(import.meta.dir, "..", "src", "executor-coordinator.ts"), "utf8")
    const steps = readFileSync(join(import.meta.dir, "..", "src", "executor-steps.ts"), "utf8")
    // The definition, once, and its two floors.
    expect(doc).toContain("## The policy record")
    expect(doc).toContain("**`policy`** — `{ \"layers\": { \"<layer>\": \"<sha256>\" } }`")
    expect(doc).toContain("no `policy` key at all — never `null`")
    expect(doc).toContain("the value is the coordinator's own record, untouched")
    expect(doc).toContain("carries none — no brief is rendered for a notice")
    expect(doc).toContain("Each `menu.leases` row on `ready` and `heartbeat`")
    // Named at each surface: the envelope paragraph, the four routes'
    // letters, the menu's lead-in, the commit's carrier.
    expect(doc).toContain("defined once under The policy record (plans/0353)")
    expect(doc).toContain("every `claimable` and `leases` row carrying its")
    expect(doc).toContain("`policy` record (under The policy record), or a wait/blocked/terminal")
    expect(doc).toContain("its claimed `policy` included, never a fresh")
    expect(doc).toContain("rows carrying each lease's claimed `policy` (under The policy record)")
    expect(doc).toContain("row of both carries the `policy` record of the composition its grant renders")
    expect(doc).toContain("the commit name one composition")
    // The trailer key the two surfaces name — the receipt's evidence and the
    // commit's carrier — is the identity home's prefix: both literals are
    // asserted through POLICY_TRAILER_PREFIX, so a prefix change in the home
    // is red at the spec (and at the manual, the manual-prompts ratchet's
    // arm) before a document names a key no commit carries.
    const trailerKey = `\`${POLICY_TRAILER_PREFIX}<Layer>\``
    expect(doc).toContain(`carries the same identities as\n  ${trailerKey} trailers (under Share stage words)`)
    expect(doc).toContain(`that grant's\n${trailerKey} lines — one per layer of the grant's \`policy\` record`)
    // The producers: the menu's rows pass the record through as it is — an
    // own property exactly when the grant carries one — and every grant
    // kind carries it as its own.
    expect(coordinator).toContain('touches?: readonly string[]; policy?: PolicyRecord }[]')
    expect(coordinator).toContain('Pick<Grant, "kind" | "deadline" | "attempt"> & { policy?: PolicyRecord } & PolicyDriftNotice)[]')
    expect(coordinator).toContain("...(step.policy !== undefined ? { policy: step.policy } : {})")
    expect(coordinator).toContain("...(policy !== undefined ? { policy } : {})")
    expect(steps).toContain("type PolicyStamp = { policy?: PolicyRecord }")
    // Five kinds intersect the stamp in the preview union; the two follow-up
    // previews are the stamp's own intersection.
    expect(steps.match(/& PolicyStamp\)/g)).toHaveLength(5)
    expect(steps.match(/= PolicyStamp & \{/g)).toHaveLength(2)
    expect(steps.match(/& PolicyStamp\)|= PolicyStamp & \{/g)).toHaveLength(WORK_TYPE_IDS.length)
  })
})
