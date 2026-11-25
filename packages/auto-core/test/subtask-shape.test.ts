// Unit tests for src/doccheck.ts (session-boundary-hardening design
// §4.3/§4.6, S3/S3c) — the shape check's pure functions (non-trivial +
// last-line terminator, the on/off rule) — and git.ts's unitChangedFiles,
// the D6 whole-unit scan's basis. The close-out loop that consumed them
// (runSubtask's artifact shape check, D2/D4/D6) was the push driver's; its
// findings ride the executor protocol and the adopt collect now
// (work-order.test.ts, executor-steps.test.ts).

import { rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { describe, expect, test } from "bun:test"
import { docShapeProblems, endsWithEof, EOF_MARK, MIN_DOC_CHARS, shapeCheckOn } from "../src/doccheck"
import { eofScanExempt } from "../src/document/roles"
import { unitBaseline, unitChangedFiles } from "../src/git"
import { freshRepo, git } from "./fixtures/runner"

// A fresh document that is non-trivial and ends with the terminator on the
// last line (the filler wording avoids the section names, keeping the
// section-anchor cases distinct).
const filler = "Placeholder filler material. ".repeat(30)
const properDoc = `# Record\n\n${filler}\n\n${EOF_MARK}\n`

describe("doccheck pure functions (non-trivial + last-line terminator)", () => {
  test("endsWithEof: the terminator alone on the last line (trailing blank lines and in-line whitespace tolerated; any body after it fails)", () => {
    expect(endsWithEof(`# Title\n\nBody\n${EOF_MARK}`)).toBe(true)
    expect(endsWithEof(`# Title\n\nBody\n${EOF_MARK}\n\n`)).toBe(true)
    expect(endsWithEof(`# Title\n\nBody\n ${EOF_MARK} \n`)).toBe(true)
    expect(endsWithEof(`# Title\n\nBody`)).toBe(false)
    expect(endsWithEof(`${EOF_MARK}\nappended after the terminator\n`)).toBe(false)
    expect(endsWithEof("")).toBe(false)
  })

  test("docShapeProblems: too short and missing terminator are separate findings; the threshold boundary just passes", () => {
    expect(docShapeProblems(properDoc, "docs/a.md")).toEqual([])
    const atThreshold = `# T\n\n${"x".repeat(MIN_DOC_CHARS)}\n${EOF_MARK}\n`
    expect(docShapeProblems(atThreshold, "docs/a.md")).toEqual([])
    const stub = `# T\n\n(omitted)\n${EOF_MARK}\n`
    expect(docShapeProblems(stub, "docs/a.md")).toEqual([`docs/a.md: content too short (${stub.trim().length} chars < threshold ${MIN_DOC_CHARS}), suspected stub or truncation`])
    const long = `# T\n\n${filler}\n`
    expect(docShapeProblems(long, "docs/a.md")).toEqual([`docs/a.md: missing last-line terminator (the last line of body text must be ${EOF_MARK})`])
  })

  test("shapeCheckOn: off under dryrun / an empty baseline (non-git, or the no-commit double) / a testHandover finish", () => {
    const baseline = [{ root: "/x", sha: "abc1234" }]
    expect(shapeCheckOn({}, baseline, false)).toBe(true)
    expect(shapeCheckOn({ dryrun: true }, baseline, false)).toBe(false)
    expect(shapeCheckOn({}, undefined, false)).toBe(false)
    expect(shapeCheckOn({}, [], false)).toBe(false)
    expect(shapeCheckOn({}, baseline, true)).toBe(false)
  })

  test("eofScanExempt: driver state files / the phase index / .auto/ / the handover document family are exempt; ordinary documents are not", () => {
    for (const rel of [
      "docs/R-01/phases.md",
      ".auto/state.md",
      "docs/T-001/handoff.md",
      "docs/T-001/testhandoff.md",
      "docs/T-001/testhandoff-2.md",
      "docs/T-001/S01/testhandoff.md",
    ]) {
      expect(eofScanExempt(rel), rel).toBe(true)
    }
    // Retired layouts carry no exemption any more (M3.7): PLAN.md and the old flat handoff names are plain files.
    // The host's own opencode.json left the driver-state set with plans/0296: a plain file.
    for (const rel of ["docs/T-001/report.md", "docs/T-001/S01/record.md", "README.md", "docs/notes.md", "PLAN.md", "docs/T-001.testhandoff.md", "opencode.json"]) {
      expect(eofScanExempt(rel), rel).toBe(false)
    }
  })
})

describe("unitChangedFiles (the D6 basis)", () => {
  test("baseline..worktree: committed changes / unstaged modifications / untracked new files all listed; deletions excluded", async () => {
    const dir = await freshRepo()
    try {
      await Bun.write(join(dir, "a.md"), "a\n")
      await Bun.write(join(dir, "b.md"), "b\n")
      await git(dir, "add", "-A")
      await git(dir, "commit", "-q", "-m", "init")
      const baseline = await unitBaseline(dir)
      await Bun.write(join(dir, "c.md"), "c\n")
      await git(dir, "add", "c.md")
      await git(dir, "commit", "-q", "-m", "mid")
      await Bun.write(join(dir, "a.md"), "a\nedited\n")
      await Bun.write(join(dir, "d.md"), "d\n")
      await rm(join(dir, "b.md"))
      const files = await unitChangedFiles(dir, baseline)
      expect(files.unreadable).toBe(false)
      expect(files.files).toEqual(new Set(["a.md", "c.md", "d.md"]))
    } finally {
      await rm(dir, { recursive: true, force: true })
    }
  })

  test("an empty baseline (non-git / gate off) returns the empty set", async () => {
    expect((await unitChangedFiles(join(tmpdir(), "nonexistent-dir"), [])).files).toEqual(new Set())
  })
})
