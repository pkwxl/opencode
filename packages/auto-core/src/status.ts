// Read-only overview (plans/0047 L1, ruling R2): the round → phase → task →
// subtask tree of the current round with states and declared dependencies,
// rendered from the unit files and the runtime state. It replaces reading
// PLAN.md by eye; nothing is written, and no summary file exists (one source
// of truth). Shells print it from their `status` subcommand. Marks: ✓ done,
// ⊘ closed (plans/0053 D16: done for scheduling, not delivered), ▶ current /
// in progress, ⏸ blocked.
// Since plans/0068 S4 (D13) the tree opens with an in-flight lanes section:
// the live lanes read from `.auto/units.json`'s runtime fields (the registry
// D14's orphan scan reads), each with its park worktree and worker pid — the
// one read-model section the lanes design adds, present exactly while a
// parent run holds lanes (a killed parent's leftovers show here too, which
// is the recovery story's first line).
import { join } from "node:path"
import { currentPhase, currentRound, phaseGateProblems, phaseGates, phaseIndexPath, phaseLabel, phaseSurveyDoc, readPhases } from "./phases"
import { phasesLine } from "./banner"
import { ANALYSIS_DOC, roundDirName } from "./docpaths"
import { provenanceComparison } from "./bundle"
import { awaitingFormulation } from "./formulate"
import { loadProjectConfig } from "./config"
import { provenanceFindings } from "./provenance"
import { supersedingPhases } from "./roadmap"
import { shellAdapter, shellProfile, surfaceOf } from "./shell"
import { autoSwitches } from "./switches"
import { checklistTitle, laneRecords, loadPlan, type Task } from "./tasks"
import { wallDeclared } from "./wall"
// The builtin capability records, read for the wall's agent-dependence row
// (plans/0190 D1) through the agent domain's entry modules (D8's rule — the
// re-exports are the seam): the constants are static data, and this read
// starts nothing.
import { OPENCODE_CAPABILITIES } from "./agent/opencode/server"
import { CLAUDE_CAPABILITIES } from "./agent/claude/host"

const TASK_MARK: Record<Task["status"], string> = { pending: " ", in_progress: "▶", blocked: "⏸", done: "✓" }

// A closed task stays done; ⊘ overrides its ✓.
const taskMark = (task: Task) => (task.closed !== undefined ? "⊘" : TASK_MARK[task.status])

function depends(task: Task): string {
  if (task.depends === undefined) return ""
  return task.depends === "none" ? " (depends: none)" : ` (depends: ${task.depends.join(", ") || "∅"})`
}

// Lines of the tree; problems (missing or invalid indexes) become ⚠ lines so
// the view never fails.
export async function renderStatus(dir: string): Promise<string[]> {
  const round = await currentRound(dir)
  const lines: string[] = []
  // The bundle provenance rows (plans/0100 D3): one ⚠ row per stale or
  // person-edited managed file, the same shape as fix's manual findings —
  // detection everywhere, and no read of the tree depends on it. Computed
  // first so the broken-tree paths below still surface it.
  const provenance: string[] = []
  {
    const comparison = await provenanceComparison(dir)
    if (comparison !== undefined) for (const finding of provenanceFindings(comparison)) provenance.push(`⚠ ${finding.path}: ${finding.problem}`)
  }
  // The wall's agent dependence (plans/0190 D1): a declared wall seals —
  // and its standing deny holds — only under an agent that carries
  // opencode.json's external_directory posture into its sessions. The
  // statically chosen adapter's record says whether it does (a
  // shell-injected agent profile is the shell's own declaration, out of
  // this read's reach — a shell wanting the row registers its adapter's
  // record). Detection, not a gate: the close itself refuses; this row
  // teaches before the seal moment. Beside provenance so the broken-tree
  // paths below still surface it.
  {
    if (await wallDeclared(dir)) {
      const chosen =
        shellProfile().agent === undefined
          ? (autoSwitches().agent ?? (await loadProjectConfig(dir).catch(() => undefined))?.agent ?? "opencode")
          : undefined
      const carries =
        chosen === undefined
          ? true // the shell's own profile — not this read's to judge
          : chosen === "opencode"
            ? OPENCODE_CAPABILITIES.externalDirectory === true
            : chosen === "claude"
              ? CLAUDE_CAPABILITIES.externalDirectory === true
              : shellAdapter(chosen)?.capabilities.externalDirectory === true
      if (!carries)
        provenance.push(
          `⚠ the sealed wall's standing deny and the working-directory knowledge boundary reach sessions only through an agent that carries permission.external_directory; this project's agent (${chosen}) translates none of it — the wall's close refuses under it (plans/0190; the built-in opencode adapter carries it)`,
        )
    }
  }
  let state
  try {
    state = await readPhases(dir)
  } catch (error) {
    return [...provenance, `⚠ ${error instanceof Error ? error.message : String(error)}`]
  }
  // The rounds' opening command (plans/0053 D31, re-keyed by plans/0101 D4):
  // phased projects advance with transfer, m mode keeps plan (transfer
  // refuses m mode) — the pointer names whichever the config's phases value
  // runs. The warning rides the one shared phases line (plans/0193 D1): the
  // same renderer the run banner prints, through the served surface.
  if (!state) {
    return [...provenance, await phasesLine(dir)]
  }
  // The in-flight lanes section (plans/0068 D13, S4): first, like the shell's
  // live-lock line — the fact a watcher polls for. Registry order, each lane
  // with its worktree (the park path, repository-relative) and the worker's
  // pid; an entry without a pid degrades to the worktree alone.
  const lanes = await laneRecords(dir)
  if (lanes.length) {
    lines.push(`lanes in flight (${lanes.length}):`)
    for (const lane of lanes) {
      lines.push(`  [▶] ${lane.unit} (worktree ${lane.worktree.replaceAll("\\", "/")}${lane.pid !== undefined ? `, pid ${lane.pid}` : ""})`)
    }
  }
  lines.push(...provenance)
  // The roadmap supersession (plans/0114 D2, divergence-only since 0136): a
  // released roadmap line covering the current round is that round's phase
  // list (plans/0101 D5) — the config key then never applies to the round.
  // The note surfaces only a real divergence (supersedingPhases, roadmap.ts's
  // one composition — the same derivation config-fix's finding reads): an
  // agreeing pair is the designed state and names nothing, so nobody reads
  // agreement as drift. The line names the round's own channel so nobody
  // amends the key "to clean up". m mode never consults the roadmap; a
  // config-governed round (no analysis, unreleased, or the roadmap plans no
  // line for it) names nothing — the key is its live establishment authority.
  const config = await loadProjectConfig(dir).catch(() => undefined)
  const superseded = config !== undefined && config.phases !== "m" ? await supersedingPhases(dir, config.phases, round) : undefined
  if (superseded !== undefined) {
    lines.push(
      `ℹ phases (config "${config!.phases}"): ${roundDirName(round)}'s line establishes "${superseded.phases}" under the roadmap of ${ANALYSIS_DOC} — the config value never applies to this round; reshape by moving its \`${roundDirName(round)} <phases> — <goal>\` line there`,
    )
  }
  const current = currentPhase(state)
  // An open round names its kind (plans/0243 B): the phase count never moves
  // until the person closes the round, so the line teaches the rhythm instead
  // of reading as a stalled round.
  lines.push(
    state.open
      ? `${roundDirName(round)} (open round — absorbs tasks through task-add, executes with execute grants, closes at its round.md ## Close via the transfer operation)`
      : `${roundDirName(round)} (${state.done.size}/${state.phases.length} phases done)`,
  )
  for (const phase of state.phases) {
    // Closed before done, as in formatPhases: the two views agree.
    const mark = state.closed.has(phase.id) ? "⊘" : state.done.has(phase.id) ? "✓" : phase === current ? "▶" : " "
    let tasks: Task[]
    try {
      tasks = (await loadPlan(dir, phase)).tasks
    } catch (error) {
      lines.push(`  [${mark}] ${phaseLabel(phase)}`)
      lines.push(`      ⚠ ${error instanceof Error ? error.message : String(error)}`)
      continue
    }
    // The awaiting-clarification note (plans/0081 D14.3): a human-gated phase
    // whose tasks are all done, whose survey exists and still records open
    // forks (or a proposed brief) — the round is waiting on the person, and
    // status says so, naming the reshape channel beside the release (plans/
    // 0101 D6 — the held boundary is the designed reshape moment; the one
    // channel since plans/0137: the roadmap line, a round becoming covered
    // the moment its line exists). The missing-survey state is not this
    // note's (plans/0209 D3, 0165-104: the survey is the session's to write,
    // never the person's — 0081 D14 — so an unstarted survey phase renders
    // plain, and the tasks-all-done condition keeps the in-writing survey
    // quiet too). Beside it the review-seam note (plans/0101 D3/D4): the
    // current phase's plan task stands constructed and not yet dispatched —
    // the round waits on the formulate grant's dispatch or its rejection
    // (fix the todo's inputs, re-run the transfer operation). Both channels
    // render through the served surface (plans/0318).
    const surveyPresent = await Bun.file(join(dir, phaseSurveyDoc(phase))).exists()
    const awaiting =
      !state.done.has(phase.id) &&
      tasks.length > 0 &&
      tasks.every((task) => task.status === "done") &&
      surveyPresent &&
      (await phaseGateProblems(dir, phase, phaseGates(phase))).some((problem) => problem.startsWith("clarification:"))
    const awaitingPlan = phase === current ? awaitingFormulation(tasks, phase) !== undefined : false
    const reshapeNote = `where the findings reshape the round, move or add its \`${roundDirName(round)} <phases> — <goal>\` line in ${ANALYSIS_DOC} (the unstarted phases re-derive at the next transfer)`
    const surface = surfaceOf()
    lines.push(
      `  [${mark}] ${phaseLabel(phase)}${awaiting ? ` (awaiting your clarification — resolve the Fork: lines of its survey.md, or accept their \`Recommend:\` defaults with \`Clarified: yes\`: ${surface.clarify(dir)} writes and commits the line; ${reshapeNote})` : ""}${awaitingPlan ? ` (plan task awaiting your review — once approved, a coding agent plans the phase under the \`formulate\` grant; or fix the todo's inputs and re-run: ${surface.transfer(dir)})` : ""}`,
    )
    for (const task of tasks) {
      const checklist = task.checklist ?? []
      const count = checklist.length ? ` [subtasks ${checklist.filter((item) => item.done).length}/${checklist.length}]` : ""
      const attempts = task.attempts && task.status !== "done" ? ` (attempts: ${task.attempts})` : ""
      lines.push(`      [${taskMark(task)}] ${task.id} ${task.title}${depends(task)}${count}${attempts}`)
      if (task.status === "done") continue
      checklist.forEach((item, i) => {
        // The 60-char-capped display title (plans/0065 F3): item line-wrapping
        // is a social contract between decompose sessions, the cap is not —
        // raw item text can be a multi-kilobyte single line.
        lines.push(`          [${item.done ? "✓" : " "}] S${String(i + 1).padStart(2, "0")} ${checklistTitle(item.text)}`)
      })
    }
  }
  return lines
}
