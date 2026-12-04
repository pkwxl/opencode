// The protocol-doc ratchet, core arm (plans/0279's documentation ruling,
// enacted by 0280): docs/protocol.md is the protocol's standing single
// source — every future protocol change amends it in the same change — and
// this pin holds the doc's enumerated vocabularies against the code's
// constants, both directions, so the spec cannot drift from the
// implementation. The core half pins what the core owns: the wire version
// literal, the grant-kind vocabulary, the stage words, the tombstone
// record. The server half (auto-server/test/protocol-doc.test.ts) pins the
// routes, the scopes and the frame version. A vocabulary that grows in
// code without the doc, or in the doc without code, is red either way —
// the conscious lockstep P13 demands, made mechanical.
import { describe, expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { EXECUTOR_PROTOCOL, executorTypeCatalog, SHARE_STAGE_WORDS, WORK_TYPE_IDS } from "../src/executor-coordinator"
import { ACTOR_OF_REASON, ACTORS, BLOCK_REASONS, WAIT_REASONS } from "../src/executor-steps"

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
})
