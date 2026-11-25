// The usage module's surviving pin: the conservative token estimate
// (MA.5's calibration). The MA.2 tier matrix (usageSource and its decision
// rules) retired with the push session layer (plans/0317) — the matrix's
// describes went with it.
import { describe, expect, test } from "bun:test"
import { estimateTokens } from "../src/usage"

describe("estimateTokens", () => {
  test("estimate is conservative for CJK text", () => {
    expect(estimateTokens("")).toBe(0)
    expect(estimateTokens("abcd")).toBe(2)
    expect(estimateTokens("上下文")).toBe(3)
  })
})
