// The project brief .opencode/auto/brief.md (plans/0052 D9, superseded by
// plans/0081 D11): the project's *constants* — what this project is, where
// the reference/source lives, where the deliverable goes, the constraints
// every round must respect; read by every planning session of every round.
// Lifetime (plans/0133): the brief is the person's *latest approved*
// re-statement, never an accumulating file — installBriefProposal below
// replaces it wholesale, so the newer approval is the whole brief. Two gates
// install it: the analysis release installs the provisional constants at the
// project start (goal, inputs, target, constraints), and every human-gated
// survey release installs the completed or revised ones (the re-work bundles'
// survey adds the wall kind, the platform contract, the reference door and
// the round's scope posture). A hand edit between approvals is silently
// replaced at the next install — the file lives in the driver-owned plane
// precisely because of that replace semantics; the person's channel is the
// proposal (and the rare manual override below), never the pen. The duty
// split stated with it: docs/analysis.md is the engagement contract (its
// narrative sections the standing background the surveys read, its
// `## Roadmap` lines and `## Round briefs` proposals living law), the brief
// the standing constants the sessions read — newest approval wins.
// Nothing requires the person to fill or maintain it by hand, and init
// never writes it (plans/0133 D9 — the seed channel retired): the analysis
// owns the brief from the start — the survey phase's closing task proposes
// a `## Project brief` section, the person's `Clarified: yes` approves it,
// and the driver installs that section verbatim (D15.2, plan.ts
// installApprovedBrief). `amend --brief <text> | --brief-file <path>` stays
// the person's rare manual override — the revision channel, never the
// start's.
// The stub-and-hand-edit model (0052 D9) and reset's remove-while-stub rule
// retired with this; a bare re-init writes no brief file (D11.1, §7 A5).
// The headings are scaffolding the driver never parses (0052 §7); `fix`
// writes under `## Source` / `## Target` when it moves the retired keys here.
import { chmod, mkdir, rename, rmdir } from "node:fs/promises"
import { basename, dirname, join } from "node:path"
import { allowWrite, reprotect } from "./protect"
import { CLARIFIED_MARK } from "./document/roles"
import { PROJECT_BRIEF_HEADING } from "./document/round-grammar"
import { stripComments, stubbedText } from "./round-brief"

export const BRIEF_FILE = join(".opencode", "auto", "brief.md")

export const BRIEF_SOURCE_HEADING = "## Source"
export const BRIEF_TARGET_HEADING = "## Target"

// The survey's brief proposal heading (plans/0081 D15.1): the section the
// survey phase's closing task writes beside its evidence, approved by the
// person's `Clarified: yes` and installed verbatim on release (D15.2).
export const BRIEF_PROPOSAL_HEADING = PROJECT_BRIEF_HEADING

// The brief as planning input: undefined when the file is missing, empty or
// holds only comments (comment-only text injects nothing — an installed or
// amended brief always carries real text).
export async function projectBriefText(dir: string): Promise<string | undefined> {
  const raw = await Bun.file(join(dir, BRIEF_FILE)).text().catch(() => undefined)
  return raw === undefined ? undefined : stubbedText(raw)
}

// Document-level punctuation is never brief content (plans/0133 D8, the
// aster-mig baseline's installed brief the field case): a survey whose
// `## Project brief` section is the document's last carries the person's
// release mark inside the section body. The eof terminator and any other
// HTML comment are stripped ahead of the extraction — the round-brief
// extractor's discipline (analysis.ts roundBriefProposals) exactly, the two
// proposal channels one rule since plans/0158: comments are hints, never
// installed content.
const BRIEF_DOC_PUNCTUATION = new Set([CLARIFIED_MARK])

// The `## Project brief` proposal inside a survey (plans/0081 D15.1): the
// section body between the heading and the next level-1/2 heading, comments
// stripped, or undefined when the survey carries none or the body is empty.
// Pure, so the release arms that install it (src/plan.ts) and the tests
// share one extraction.
export function briefProposal(surveyText: string): string | undefined {
  const lines = stripComments(surveyText).split("\n")
  const start = lines.findIndex((line) => line.trim() === BRIEF_PROPOSAL_HEADING)
  if (start === -1) return undefined
  let end = lines.findIndex((line, i) => i > start && /^#{1,2}\s/.test(line.trim()))
  if (end === -1) end = lines.length
  let last = end
  while (last > start + 1 && !lines[last - 1]!.trim()) last--
  const body = lines.slice(start + 1, last).filter((line) => !BRIEF_DOC_PUNCTUATION.has(line.trim())).join("\n").trim()
  return body || undefined
}

// Appends `body` to the end of the `heading` section of a brief (before the
// next level-1 or level-2 heading), adding the heading at the end when absent.
export function appendToSection(text: string, heading: string, body: string): string {
  const trimmed = text.trimEnd()
  if (!trimmed) return `${heading}\n\n${body.trimEnd()}\n`
  const lines = trimmed.split("\n")
  const start = lines.findIndex((line) => line.trim() === heading)
  if (start === -1) return `${trimmed}\n\n${heading}\n\n${body.trimEnd()}\n`
  let end = lines.findIndex((line, i) => i > start && /^#{1,2}\s/.test(line.trim()))
  if (end === -1) end = lines.length
  let last = end
  while (last > start + 1 && !lines[last - 1]!.trim()) last--
  const rest = lines.slice(end)
  return [...lines.slice(0, last), "", body.trimEnd(), ...(rest.length ? ["", ...rest] : [])].join("\n") + "\n"
}

// The brief's whole-file writes all run through this one home — the install
// below, fix's move write (config-fix.ts) and amend --brief (config-op.ts):
// write-tmp-then-rename (plans/0215 D3, 0165-157), because brief.md is
// committed state and a kill mid-in-place-write truncates the project's
// constants. The tmp lives in .auto/ — the driver workdir whose untracked
// strays the ignore law declares never-dirt (0141) — takes its own ordinal
// beside the pid (resume.ts's concurrent-writers discipline), and is chmod
// 0644 before the rename. The rename also replaces a stale read-only bit a
// killed run left behind (rename needs the directory's write, not the
// file's); the install's reprotect runs after it, on the new inode.
let writeSeq = 0
export async function writeBrief(dir: string, text: string): Promise<void> {
  const target = join(dir, BRIEF_FILE)
  const tmp = join(dir, ".auto", `.${basename(BRIEF_FILE)}.${process.pid}.${++writeSeq}.tmp`)
  await mkdir(dirname(tmp), { recursive: true })
  await mkdir(dirname(target), { recursive: true })
  await Bun.write(tmp, text)
  await chmod(tmp, 0o644).catch(() => {})
  await rename(tmp, target)
  // Never leave the driver workdir's directory behind (the lock's own
  // discipline): the rmdir rides only over an empty .auto.
  await rmdir(dirname(tmp)).catch(() => {})
}

// The commit seam the brief install runs through: the free commitTree of
// git.ts and the run's git service share this shape, so the prelude's install
// (the free function) and the advance's (through its ctx.git seam, the
// no-commit test double included) are one implementation. The optional paths
// parameter is the install's own pathspec (plans/0207 D1) — a seam that
// ignores it
// (the doc-lane decorator, a three-argument test double) keeps its own
// scoping, exactly as before.
type BriefCommitter = (
  dir: string,
  task: { id: string; title: string },
  info: { stage: string; subject: string },
  paths?: readonly string[],
) => Promise<{ ok: boolean; failures?: Array<{ rel: string; error: string }> }>

// Install an approved brief proposal (plans/0081 D15.2, generalized by
// plans/0084): write the proposal verbatim into .opencode/auto/brief.md — one
// mechanical copy, a driver-exclusive write through protect (D6c), its own
// `brief-install` commit — and return the log lines. Idempotent: an installed
// equal brief writes nothing — and still runs the commit (plans/0209 D2,
// 0165-103: the interrupted-install shape, the family member installRound-
// Brief's own recovery — a kill between the write and the commit leaves the
// brief uncommitted, and the re-run's commit over the pathspec stages it;
// commitTree skips a clean repository, so the no-op re-run is identical in
// tree and log). `source` names the document the proposal was approved in
// (the survey of a human-gated phase, or the pre-round project analysis) for
// the log line, the commit subject and — since plans/0207 D1 (0165-013) —
// the commit's pathspec: the install commits exactly `[BRIEF_FILE, source]`,
// the brief plus the document the approval was read from (a hand-released
// document still uncommitted rides the install as its evidence; a released-
// and-committed one contributes nothing), never the person's unrelated
// uncommitted work — the release consumptions run ahead of the clean gate,
// and what they fold is unlisted otherwise. Inside the push loop the tree
// was clean, so the pathspec was behavior-neutral there except that the
// install no longer absorbed the completion rename that preceded it — the
// transition commit keeps the phase's close-out booking. The commit failure
// is a warning line, never a throw — the caller's stop owns the exit code.
export async function installBriefProposal(dir: string, source: string, proposal: string, commit: BriefCommitter): Promise<string[]> {
  const target = join(dir, BRIEF_FILE)
  const equal = (await Bun.file(target).text().catch(() => "")) === `${proposal}\n`
  if (!equal) {
    await allowWrite(target)
    await writeBrief(dir, `${proposal}\n`)
    await reprotect(target)
  }
  const settled = await commit(dir, { id: "PLAN", title: `brief install (${source})` }, {
    stage: "brief-install",
    subject: `PLAN brief install the approved project brief (from ${source})`,
  }, [BRIEF_FILE, source])
  if (!settled.ok) {
    return [
      `⚠ the approved project brief was written to ${BRIEF_FILE} but its commit failed: ` +
        `${(settled.failures ?? []).map((failure) => `${failure.rel}: ${failure.error}`).join("; ")}. Commit manually and re-run`,
    ]
  }
  return [`✓ approved project brief installed: ${source} \`${BRIEF_PROPOSAL_HEADING}\` section → ${BRIEF_FILE}`]
}
