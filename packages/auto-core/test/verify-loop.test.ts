// The wrap-up prompt's ledger half (plans/0097 D8): a formulation task with
// an obligations ledger judges the wrap-up row by row — the framing, the
// rows and the row-named gap form ride the prompt; without a ledger the
// holistic judgment stands word-for-word and none of the framing appears.
// The verification loop itself (0083) was the push driver's; its behaviour
// lives on in the executor coordinator's verify shares (executor-steps.test.ts).
import { describe, expect, test } from "bun:test"
import { renderWrapup } from "../src/prompt"
import { promptFacts } from "../src/prompt-facts"
import { promptViews } from "../src/tasks"
import { taskDocPaths } from "../src/docpaths"

describe("the per-row wrap-up of a ledger-bearing formulation task (0097 D8)", () => {
  const views = promptViews({ dir: "/repo", phase: "R-01.P01", index: "docs/R-01/P01-implement/tasks.md", tasks: [], closed: new Map() }, {
    id: "T-001",
    title: "Formulate the Implementation tasks",
    status: "pending",
    attempts: 0,
    body: ["## Goal", "", "G.", "", "## Scope", "", "Frame.", "", "## Obligations ledger", "", '- O-01 | round.md | "cover the parser errors" | the tests exercise them', "", "## Acceptance", "", "A."].join("\n"),
    formulate: "R-01.P01",
  })
  const ledger = ["- O-01 | round.md | \"cover the parser errors\" | the tests exercise them"].join("\n")

  test("with a ledger: the framing, the rows and the row-named gap form ride the prompt", () => {
    const text = renderWrapup(promptFacts(), views.plan, views.task, taskDocPaths("T-001"), { ledger })
    expect(text).toContain("judge it row by row")
    expect(text).toContain("The obligations ledger under judgment:")
    expect(text).toContain(ledger)
    expect(text).toContain("docs/T-001/coverage.md")
    expect(text).toContain("a gap against the ledger names its row")
  })

  test("without a ledger: the holistic judgment word-for-word, none of the framing", () => {
    const plain = renderWrapup(promptFacts(), views.plan, views.task, taskDocPaths("T-001"), {})
    expect(plain).not.toContain("row by row")
    expect(plain).not.toContain("obligations ledger under judgment")
  })
})
