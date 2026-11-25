import { describe, expect, test } from "bun:test"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { handoffStatus } from "../src/document/roles"
import { forgetHandover, peekHandover, type Handover } from "../src/handover"

const record: Handover = {
  task: "T-028",
  scope: "docs/T-028/S03/testhandoff.md",
  unit: "subtask 3",
  n: 1,
  script: "/work/test/t028.sh",
  seq: 129,
  pinSession: "ses_pin",
  pinMessage: "msg_9",
}

async function fresh() {
  return await mkdtemp(join(tmpdir(), "auto-handover-"))
}

// The record's writer and the stage determination lived with the push session
// driver (plans/0316); the on-disk record read (the pipeline head's in-flight
// check) and the clear remain, pinned against a directly written file.
describe("in-flight handover record read/clear", () => {
  test("peek by task regardless of scope; missing, corrupt, and cleared", async () => {
    const dir = await fresh()
    try {
      expect(await peekHandover(dir, "T-028")).toBeUndefined()
      await Bun.write(join(dir, ".auto", "handover.json"), "{ not json")
      expect(await peekHandover(dir, "T-028")).toBeUndefined()
      await Bun.write(join(dir, ".auto", "handover.json"), JSON.stringify(record))
      expect(await peekHandover(dir, "T-028")).toEqual(record)
      // A mismatched task is not recalled (the next execution scope must not
      // continue the previous scope's handover).
      expect(await peekHandover(dir, "T-029")).toBeUndefined()
      await forgetHandover(dir)
      expect(await peekHandover(dir, "T-028")).toBeUndefined()
      // Clearing is idempotent
      await forgetHandover(dir)
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  // The sessions' agent profile (plans/0055 §8.2): the record carries it next
  // to pinSession/nextSession, written under a registry; an absent field is
  // the default agent's, so pre-binding records read unchanged.
  test("agent round-trips with the record; absent field = the default agent", async () => {
    const dir = await fresh()
    try {
      const bound: Handover = { ...record, agent: "claude-b" }
      await Bun.write(join(dir, ".auto", "handover.json"), JSON.stringify(bound))
      expect((await peekHandover(dir, "T-028"))?.agent).toBe("claude-b")
      // Without the field the stored shape is the pre-binding one.
      await Bun.write(join(dir, ".auto", "handover.json"), JSON.stringify(record))
      expect(await Bun.file(join(dir, ".auto", "handover.json")).text()).not.toContain("agent")
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })
})

describe("handover-document completeness criteria (F1/F2)", () => {
  test("status line", () => {
    expect(handoffStatus("body\n\nStatus: continue\n")).toBe("continue")
    expect(handoffStatus("body\n\nStatus：done")).toBe("done")
    expect(handoffStatus("body, no status line")).toBeUndefined()
  })

  test("English status line, case-insensitive; pre-flip Chinese no longer read (M3.7)", () => {
    expect(handoffStatus("body\n\nStatus: continue\n")).toBe("continue")
    expect(handoffStatus("body\nStatus: done")).toBe("done")
    expect(handoffStatus("body\nstatus:  DONE  \n")).toBe("done")
    expect(handoffStatus("body\nStatus: continue running\n")).toBeUndefined()
    expect(handoffStatus("write Status: continue at the end")).toBeUndefined()
    expect(handoffStatus("状态: 继续")).toBeUndefined()
    expect(handoffStatus("状态: 完成")).toBeUndefined()
  })

  test("the status line must be whole-line anchored: the body restating the prompt wording must not match (2026-09-17 review H3)", () => {
    // The wording appears mid-sentence (a common shape of the session restating the prompt's instructions)
    expect(handoffStatus("when finished, write out the Status: continue line")).toBeUndefined()
    // A value with a tail (e.g. "continue with the rest") is not a valid status line
    expect(handoffStatus("body\nStatus: continue with the rest\n")).toBeUndefined()
    // Split across lines does not count (the old criterion's \s could swallow the newline)
    expect(handoffStatus("Status:\ncontinue\n")).toBeUndefined()
    // Surrounding whitespace on the line is allowed
    expect(handoffStatus("body\n  Status:  continue  \n")).toBe("continue")
    // Several matching lines: the last one wins (the protocol puts it last)
    expect(handoffStatus("Status: continue\nStatus: done\n")).toBe("done")
    expect(handoffStatus("## Step 2\nStatus: done\n\nnext steps…\n\nStatus: continue\n")).toBe("continue")
  })
})
