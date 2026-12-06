import { chmod, rm } from "node:fs/promises"
import { join } from "node:path"
import { advanceChannel, surfaceOf } from "./shell"
import { reprotect } from "./protect"
import { analysisState, PREPARATION_GUIDANCE, type Guidance } from "./prompt-frame"
import { promptSlots } from "./prompt-slots"

// The opencode-auto block of AGENTS.md: one marker block, content = the
// pointer + the commit principle + the summary principle (the coordinator
// reads artifacts, never chat) + the reference conventions, merged into one
// English text. (A fifth paragraph — the test-execution principle, rendered
// under the `testByDriver` switch — retired with the refused opt-ins,
// plans/0321 B3; its name is never reused.)
// Paragraphs are assembled with array filter/join
// (\n\n separated), not through template.ts's {{#if}} engine — the semantic
// where a tag alone on its line swallows the whole line's newline would
// glue adjacent paragraphs together when a switch is off, losing the
// separating blank line; array joining does not depend on that semantic and
// always separates with exactly one blank line.
// AGENTS.md holds only this block (plus whatever a human wrote around it):
// sessions do not maintain it (plans/0054 D2). The file is gitignored
// (local-only), so session edits would escape the commit and the unit
// rollback; durable knowledge lives in committed docs/ documents instead,
// and the landing fence refuses every AGENTS.md path to a grant holder
// (plans/0282 — the read-only arm protect.ts carried for the push run has
// no caller since the session layer died, plans/0317). It is system context
// reread on every provider turn. Under pull (plans/0279; the wording
// re-authored by plans/0320) its readers are the person's interactive
// coding agent at a preparation stop and the coding agents holding
// same-tree grants — a code worktree is a separate checkout and carries no
// copy (the grant's prompt carries the rules there); init/amend/fix keep
// the block in sync with the config.
export const AGENTS_BLOCK_START = "<!-- opencode-auto:start -->"
export const AGENTS_BLOCK_END = "<!-- opencode-auto:end -->"

// The one canonical block (no name segment).
const CANONICAL_BLOCK = /<!--\s*opencode-auto:start\s*-->[\s\S]*?<!--\s*opencode-auto:end\s*-->/

// Any opencode-auto block with a `:<name>:` segment — the legacy six-block
// format (verify/test/commit/maint/refs) or any future stray marker block;
// does not match the bare start/end canonical block above.
const LEGACY_BLOCK = /<!--\s*opencode-auto:([\w-]+):start\s*-->[\s\S]*?<!--\s*opencode-auto:\1:end\s*-->\n*/g

export { CONSTITUTION, type Guidance } from "./prompt-frame"

// Preserve the static projections used by the constitution ratchet. The
// block itself reads live shell channels on every render.
export const GUIDANCE = {
  ...PREPARATION_GUIDANCE,
  ANALYSIS_STATE: analysisState(true, advanceChannel("m"), surfaceOf().clarify()),
  ANALYSIS_STATE_PHASED: analysisState(false, advanceChannel("am"), surfaceOf().clarify()),
} as const

// The constitution preamble (plans/0076's standalone work orders, T-137): the
// same paragraphs as the block, rendered without the AGENTS.md markers —
// a standalone session may run in an agent that reads no AGENTS.md and never
// sees the auto.md contract, so its work order carries the constitution
// itself. The full constitution, never a trimmed selection.
export function renderConstitutionPreamble(): string {
  return promptSlots.constitution.bind()
}

// The block: the constitution, plus the preparation guidance when a
// preparation stop asked for it (plans/0084). Without `guidance` the bytes
// are exactly the constitution block — the run-time floor the ratchet freezes.
export function renderAgentsBlock(opts: { guidance?: Guidance } = {}): string {
  const paragraphs = [promptSlots.constitution.bind()]
  const guidance = opts.guidance
  if (guidance) {
    const surface = surfaceOf()
    paragraphs.push(
      promptSlots.driverPrimer.bind(),
      promptSlots.assistedPreparation.bind(),
      promptSlots.preparationState.bind(guidance, {
        advance: () => advanceChannel(guidance.manual ? "m" : "am"),
        clarify: () => surface.clarify(),
        tasks: () => surface.tasks(),
      }),
    )
  }
  return `${AGENTS_BLOCK_START}\n${paragraphs.join("\n\n")}\n${AGENTS_BLOCK_END}`
}

// Idempotently syncs AGENTS.md's opencode-auto block: renders the block
// and compares it with the canonical block already in the file (bare
// opencode-auto:start/end) — identical content is left alone, differing
// content replaces the whole block, a missing one is
// appended; every other opencode-auto block with a name segment in the file
// (legacy six-block format or any stray marker block) is deleted. The
// legacy bare-pointer block itself matches the canonical-block regex, so it
// goes through the replace branch and is superseded by the new merged
// content, while the other five named blocks are cleaned up by the delete
// branch — that is the migration path from the old format to the new one.
// dryRun computes the result without writing, so `fix` can print its plan first.
// `guidance` (plans/0084) renders a preparation state beside the
// constitution: a preparation stop (the analysis stub, a round establishment,
// a phase's planning input) passes it so the person's agent reads the step's
// instructions; init, amend and fix call without it, rendering the block
// back to the constitution alone.
export async function ensurePointer(
  directory: string,
  opts: { dryRun?: boolean; guidance?: Guidance } = {},
): Promise<{ block: "inserted" | "replaced" | "unchanged"; legacyRemoved: number }> {
  const agentsFile = join(directory, "AGENTS.md")
  const existing = await Bun.file(agentsFile).text().catch(() => "")
  let text = existing

  let legacyRemoved = 0
  text = text.replace(LEGACY_BLOCK, () => {
    legacyRemoved++
    return ""
  })
  // The collapse is a removal cleanup, never a normalization pass: gated on
  // the legacy blocks actually removed, the person's own prose is never
  // touched when the driver block is unchanged (plans/0158 D2 — deliberate
  // 3+ blank lines in the person's prose are theirs to keep, and rewriting
  // them would be a write outside the driver's block reported "unchanged").
  if (legacyRemoved) {
    text = text.replace(/\n{3,}/g, "\n\n")
    text = text.replace(/\n{2,}$/, "\n")
  }

  const rendered = renderAgentsBlock(opts)
  const match = CANONICAL_BLOCK.exec(text)
  let block: "inserted" | "replaced" | "unchanged"
  if (!match) {
    text = text ? `${text.trimEnd()}\n\n${rendered}\n` : `# AGENTS.md\n\n${rendered}\n`
    block = "inserted"
  } else if (match[0] === rendered) {
    block = "unchanged"
  } else {
    text = text.slice(0, match.index) + rendered + text.slice(match.index + match[0].length)
    block = "replaced"
  }

  if (!opts.dryRun && text !== existing) {
    // A killed run can leave the file read-only (protect.ts): unlock before
    // writing, then reprotect — a no-op unless a run is protecting it.
    await chmod(agentsFile, 0o644).catch(() => {})
    await Bun.write(agentsFile, text)
    await reprotect(agentsFile)
  }
  return { block, legacyRemoved }
}

// The inverse of ensurePointer (used by reset): removes the canonical block
// and any legacy named blocks, keeping the rest of the file (the user's own
// prose) verbatim. Each removal cleans only the seam it creates: the
// blank-line run where the block stood collapses to at most one blank line,
// and a seam ending the file normalizes the tail to one newline
// (ensurePointer's own gated tail rule) — the person's bytes elsewhere
// (leading whitespace, deliberate blank-line runs away from every seam,
// trailing blank lines no seam touched) keep their bytes: the cleanup is a
// removal act, never a normalization pass over their prose (plans/0158 D2's
// law, extended to the removal path, plans/0239 D2a). If after removal the
// prose is down to the bare `# AGENTS.md` heading shell — i.e. the file was
// created by ensurePointer in the first place — it reports emptied and the
// caller deletes the whole file. dryRun only computes the result without
// writing, so reset can print the list first and confirm.
export async function removePointer(
  directory: string,
  opts: { dryRun?: boolean } = {},
): Promise<{ removed: boolean; emptied: boolean }> {
  const agentsFile = join(directory, "AGENTS.md")
  const existing = await Bun.file(agentsFile).text().catch(() => undefined)
  if (existing === undefined) return { removed: false, emptied: false }

  // Collect the spans to cut (the legacy replace keeps its matches in place
  // so both patterns' offsets stay valid against the same text), then splice
  // right-to-left.
  let removed = false
  const spans: Array<[number, number]> = []
  let text = existing.replace(LEGACY_BLOCK, (match, _name, offset: number) => {
    spans.push([offset, offset + match.length])
    removed = true
    return match
  })
  const match = CANONICAL_BLOCK.exec(text)
  if (match) {
    spans.push([match.index, match.index + match[0].length])
    removed = true
  }
  let tailSeam = false
  for (const [start, end] of spans.sort((a, b) => b[0] - a[0])) {
    const before = text.slice(0, start)
    const after = text.slice(end)
    const open = before.match(/\n*$/)?.[0].length ?? 0
    const close = after.match(/^\n*/)?.[0].length ?? 0
    if (/^\n*$/.test(after)) tailSeam = true
    const kept = Math.min(open + close, 2)
    text = before.slice(0, before.length - open) + "\n".repeat(kept) + after.slice(close)
  }
  if (tailSeam) text = text.replace(/\n+$/, "\n")

  const trimmed = text.trim()
  const emptied = removed && (trimmed === "" || trimmed === "# AGENTS.md")
  if (!opts.dryRun && removed) {
    if (emptied) await rm(agentsFile, { force: true })
    else {
      await chmod(agentsFile, 0o644).catch(() => {})
      await Bun.write(agentsFile, text)
    }
  }
  return { removed, emptied }
}
