// The project config layer (design doc plans/0004-init-config-agents-design.md
// §A): constitutional options — project properties deciding how sessions are
// told things and how commit semantics operate — are fixed by init into
// .opencode/auto/config.json, versioned, shared with the repository and
// human-editable; unknown keys are ignored (forward compatibility). run only
// controls this one execution and no longer accepts the corresponding options.
// A missing file is the defaults here and nothing else: the legacy
// .auto/config.json fallback (0004 §E's window — the mode alone, read while
// the new file was missing) is retired (plans/0331, measured: no such
// directory in the fleet, and unreachable on the pull path). A directory
// holding only that file is uninitialized to every command; the file itself
// stays where it sank inside gitignore until reset removes it (reset.ts, its
// one standing mention).
import { existsSync, statSync } from "node:fs"
import { chmod, mkdir, rename, rmdir } from "node:fs/promises"
import { dirname, join, resolve } from "node:path"
import { loadIntents } from "./intent/load"
import { DEFAULT_INTENT, PARALLEL_LEVELS, TREE_LANES_SETTINGS, type ParallelLevel, type TreeLanesSetting } from "./intent/types"
import { loadModes } from "./mode"
import { loadPhaseTypes } from "./phases/custom"
import { phasesProblem, resolvePhases } from "./phases/registry"
import { phaseTypeRoleProblems } from "./switches"

export { PARALLEL_LEVELS, type ParallelLevel }

export type ProjectConfig = {
  // Must be a name registered in loadModes(dir). The standing mode —
  // init-stamped machinery (plans/0321's selection rule): the mode a round's
  // renders read where its index records none, and m mode's posture, fixed at
  // birth. A round's own mode is declared by the `mode <name>` slot of its
  // roadmap line and recorded in its index (src/mode.ts, plans/0330); amend
  // revises this key no more than it revises `phases` (plans/0331).
  mode: string
  // The active intent pack (plans/0079 §2, unblocking 0031 D2): a pack name
  // loadIntents(dir) resolves — the built-in default, or one of the target
  // directory's .opencode/auto/intents/<name>.md files (a materialized intent
  // bundle's pack among them). Absent = the default pack, and the key is not
  // written for default-only projects; set with init/amend --intent (init
  // --intent <bundle> materializes the bundle and stamps its own name).
  // Composition stays degenerate (0031 F8): the key selects, never merges.
  intent?: string
  // A letter preset (a subsequence of admtvk containing m, design doc
  // plans/0006-phases-design.md §A) or a comma-separated list of phase type
  // ids (custom types from .opencode/auto/phases/ included, must contain
  // implement, M3.6); "m" = no phases declared, a single run. config.json may
  // also hold a JSON array; it is normalized to the comma string on load.
  phases: string
  // The target's own build command, run in the target directory by the
  // round-close gate (M4.2, plans/0049 G8/G9). Optional, hand-edited; absent =
  // the build check is skipped.
  build?: string
  // How hard planning sessions work to make tasks independent (MP.1, plans/0046
  // D8/D10; never an activation input since plans/0125 D1): the level picks the
  // `## parallelism` intent subsection injected into the planning templates.
  // Absent = none (nothing injected, today's prompts byte for byte). Planning
  // guidance and the worktree landing-conflict posture alone — concurrency
  // itself is --max-sessions' alone.
  parallel?: ParallelLevel
  // The execution tier of the lanes machinery (plans/0096 D10, the 0068
  // amendment): off (absent, the default) = Tier 0 — process parallelism in
  // one tree, no worktrees; auto = the preflight probe (reflink capability
  // against the working tree) deciding between Tier 0 and Tier 1's sparse
  // CoW materialization; on = Tier 2,
  // today's full worktree per lane, unconditionally. Set with init/amend
  // --tree-lanes; the `parallel` level above stays the planning-guidance key,
  // its prompt rendering unchanged.
  treeLanes?: TreeLanesSetting
  // Path globs, relative to the target directory, of deliverable files the
  // driver's two content scans skip (plans/0059 X2): the P1 prohibition scan
  // (process-document paths in added lines, at unit close-out and at round
  // close) and the whole-unit document terminator scan. For a deliverable
  // that legitimately holds process-shaped strings or terminator-free
  // Markdown, such as a tool's own test fixtures and prompt templates. A glob
  // naming a directory covers the files under it. Absent (or []) = none; set
  // with init/amend --scan-exempt, shared with the repository like every key.
  scanExempt?: string[]
  // Branch isolation (plans/0074, ruled 2026-10-04 §5.4): nested repositories,
  // by repository-relative path, that a round's establishment puts on the
  // branch auto/R-NN so the driver's per-session commits land there while the
  // repository's original branch never moves. The name avoids the tombstoned
  // source/destDir. The target root itself is never a member (validated) — it
  // is the driver's record repository, and its history is the audit trail.
  // Absent (or []) = none; set with init/amend --isolate (repeatable), shared
  // with the repository like every key.
  isolate?: string[]
  // The executor lease clock's budget (plans/0260): whole minutes of advisory
  // wall-clock budget every executor grant carries (the wire `budget` field);
  // the lease window (budget + 5 minutes of grace) and the hard age cap
  // (twice the window) are the lease grammar's fixed relations of it, computed
  // from whichever budget is in force. Hand-edited like build
  // (no init flag); strictly validated at load so a hand edit hears the same
  // refusal init would. Absent = the coordinator's default 60 (plans/0246
  // D4 c), the clock byte-identical (P10).
  executorLease?: number
}

export const CONFIG_DEFAULTS: ProjectConfig = {
  mode: "migrate",
  phases: "m",
}

export const CONFIG_FILE = join(".opencode", "auto", "config.json")

// Load + validate: file missing → the defaults; bad JSON / a key out of range /
// an unregistered mode (loadModes) → throw (the error names the key and what it
// expects), which the CLI side turns into exit code 1. Both run and init go
// through this entry.
export async function loadProjectConfig(dir: string): Promise<ProjectConfig> {
  return validateProjectConfig(await readConfigRecord(dir), dir)
}

// A retired key found in config.json, with the value it held and why it is gone.
export type RetiredKey = { key: string; value: unknown; why: string }

// The baseline of a full-overwrite init (plans/0052 D4). The overwrite drops
// retired keys anyway, so they are returned for the caller to report instead
// of failing the load — a stored `commit: false` or `source` would otherwise
// block the very re-init that clears it. Every other key is validated as
// strictly as loadProjectConfig does; an amend still loads strictly, since it
// would carry the retired keys over.
export async function loadOverwriteBaseline(dir: string): Promise<{ config: ProjectConfig; retired: RetiredKey[] }> {
  const raw = await readConfigRecord(dir)
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return { config: validateProjectConfig(raw, dir), retired: [] }
  const record = { ...(raw as Record<string, unknown>) }
  const retired: RetiredKey[] = []
  for (const [key, rule] of Object.entries(RETIRED_KEYS)) {
    if (!rule.retired(record[key])) continue
    retired.push({ key, value: record[key], why: rule.why })
    delete record[key]
  }
  return { config: validateProjectConfig(record, dir), retired }
}

// The parsed config.json, or the defaults when it is missing.
async function readConfigRecord(dir: string): Promise<unknown> {
  const text = await Bun.file(join(dir, CONFIG_FILE)).text().catch(() => undefined)
  if (text === undefined) return { ...CONFIG_DEFAULTS }
  try {
    return JSON.parse(text)
  } catch (error) {
    throw new Error(`${CONFIG_FILE} is not valid JSON: ${error instanceof Error ? error.message : String(error)}`)
  }
}

// Retired keys (tombstones). A stored retired value fails loading strictly
// with its own fix: ignoring it like an unknown key would hide that its meaning
// is gone. The names stay reserved forever — no future key may reuse one, or a
// stale config would be quietly reinterpreted (plans/0052 D3; the process-doc
// root of plans/0036 F18 therefore needs a name other than destDir).
export const RETIRED_KEYS: Record<string, { retired: (value: unknown) => boolean; why: string; message: (value: unknown) => string }> = {
  // 2026-09-15, plans/0021-commit-boundary-design.md D7: the unit-commit clean
  // gate, SHA baseline and recovery rollback anchor all assume commits are on.
  // 2026-09-29 (plans/0061 R13): the key went with the code-side switch the
  // git seam replaced — every stored value but true now fails (a stored true
  // loads and is ignored like an unknown key; before the deletion "none"/1
  // died in booleanOf's type check instead, likewise strictly — one strict
  // failure traded for another, so no stored value changed meaning).
  commit: {
    retired: (value) => value !== undefined && value !== true,
    why: "unified commit is a completion condition",
    message: () =>
      "commit: false is retired (unified commit is a completion condition, see plans/0021-commit-boundary-design.md): remove the key or set it to true",
  },
  // D13, 2026-09-21, plans/0044 D2: the acceptance a stored `true` asks for no
  // longer runs. `false`, which init used to write, is ignored like any unknown key.
  verify: {
    retired: (value) => value === true,
    why: "task-level acceptance was removed",
    message: () => "verify is retired (task-level acceptance was removed; plan acceptance work as tasks or use the v phase): remove the key",
  },
  // M6.1: before it named the coding agent, the key named the agent
  // contract; plans/0328 (plans/0321 B2) retired the key whole — under the
  // executor protocol the tool starts no session, so nothing selects an
  // agent. "opencode", the default spelling the loader alone accepted (init
  // wrote no key), loads and is ignored; "claude", a pre-M6.1 contract name
  // and every other value fail strictly.
  agent: {
    retired: (value) => value !== undefined && value !== "opencode",
    why: "the tool starts no session under the executor protocol — each agent claiming a grant brings its own host",
    message: (value) =>
      `agent: ${JSON.stringify(value)} is retired (the tool starts no session under the executor protocol — each agent claiming a grant brings its own host, plans/0321 B2): remove the key`,
  },
  // plans/0052 D3: the migration parameters were only ever forwarded into the
  // phase-planning prompt, so they are project facts (brief content, plans/
  // 0133's duty split) and belong in brief.md.
  source: migrationParameter("source"),
  destDir: migrationParameter("destDir"),
  // 2026-11-27, plans/0325 D1: the option is retired — whole-task sessions
  // are the only mode, the pipeline it selected having left with the push
  // session layer. Value-sensitive by `verify`'s precedent (0044 D2): `off`
  // and `ondemand` are the spellings the tool itself wrote (init's default,
  // the bundle stamp, the flag's and the API's acceptances — ondemand read
  // as off since 0130 D1), naming the only mode there is, so they load and
  // are ignored like an unknown key; every other value — auto, true, the
  // boolean true, a typo — named a mode that no longer exists and fails
  // strictly. `fix` drops every stored copy, named with its value.
  subtask: {
    retired: (value) => value !== undefined && value !== "off" && value !== "ondemand",
    why: "whole-task sessions are the only mode",
    message: (value) => `subtask: ${JSON.stringify(value)} is retired (whole-task sessions are the only mode, plans/0325): remove the key`,
  },
  // 2026-11-27, plans/0321 B3 (the maintainer's word at B0: retire), on
  // plans/0320 (a)'s docket: the refused opt-ins. Under the executor protocol
  // no grant hands its tests to a driver and no test handover document is
  // written — the admission refused a project setting either key, so the
  // option could block a project and enable nothing. Value-sensitive by
  // `subtask`'s precedent (plans/0325 D1): `false` is the spelling init
  // itself wrote under every project (CONFIG_DEFAULTS), naming the only mode
  // there is, so it loads and is ignored like an unknown key; `true` named a
  // channel that no longer exists and fails strictly — one refusal traded for
  // another (`blocked` `config` carrying this message where the admission's
  // own refusal stood), no stored value changing meaning. `fix` drops every
  // stored copy, named with its value.
  testByDriver: {
    retired: (value) => value !== undefined && value !== false,
    why: "no grant hands its tests to a driver under the executor protocol",
    message: (value) => `testByDriver: ${JSON.stringify(value)} is retired (no grant hands its tests to a driver under the executor protocol, plans/0321 B3): remove the key`,
  },
  handoverTest: {
    retired: (value) => value !== undefined && value !== false,
    why: "no test handover document is written under the executor protocol",
    message: (value) => `handoverTest: ${JSON.stringify(value)} is retired (no test handover document is written under the executor protocol, plans/0321 B3): remove the key`,
  },
  // Hand-edited only (no init flag; init never wrote it). An empty list is
  // the spelling of "no type is gated" — the only state there is — and loads
  // ignored; a non-empty list gated builtin types through a config channel
  // that no longer exists. The gate itself stays a phase type's own: a
  // custom type declares `Gate: acceptance` (src/phases/custom.ts), which the
  // executor path honors (phaseGates) — the message teaches that remedy.
  acceptanceGate: {
    retired: (value) => value !== undefined && !(Array.isArray(value) && value.length === 0),
    why: "a phase type declares its own gates — `Gate: acceptance` in its .opencode/auto/phases/<type>.md",
    message: (value) =>
      `acceptanceGate: ${JSON.stringify(value)} is retired (a phase type declares its own gates — \`Gate: acceptance\` in its .opencode/auto/phases/<type>.md, plans/0321 B3): remove the key`,
  },
  // 2026-11-28, plans/0328 (plans/0321 B2): the keys with no reader. Measured
  // at c2a727009, each reader left with the push session layer (0317) before
  // the direction's docket was written, and the default's behavior already
  // held whatever the stored value — so by 0225 D3's first track the
  // tombstone is the retirement: no warning release. Value-sensitive by
  // `subtask`'s precedent (plans/0325 D1): the floors the tool itself wrote
  // (CONFIG_DEFAULTS, under every project init wrote) load and are ignored
  // like an unknown key; every other value fails strictly, naming what
  // stands. `fix` drops every stored copy, the floors included, named with
  // its value (config-fix.ts).
  contextLimit: {
    retired: (value) => value !== undefined && value !== 64,
    why: "a coding agent holding a grant carries its own context window — the tool renders none",
    message: (value) =>
      `contextLimit: ${JSON.stringify(value)} is retired (a coding agent holding a grant carries its own context window — the tool renders none, plans/0321 B2): remove the key`,
  },
  idleTime: {
    retired: (value) => value !== undefined && value !== 10,
    why: "the script watchdog left with the push run — the tool's only clock is the lease (`executorLease`)",
    message: (value) =>
      `idleTime: ${JSON.stringify(value)} is retired (the script watchdog left with the push run — the tool's only clock is the lease, the \`executorLease\` key, plans/0321 B2): remove the key`,
  },
  idleMax: {
    retired: (value) => value !== undefined && value !== 0,
    why: "the script watchdog left with the push run — the tool's only clock is the lease (`executorLease`)",
    message: (value) =>
      `idleMax: ${JSON.stringify(value)} is retired (the script watchdog left with the push run — the tool's only clock is the lease, the \`executorLease\` key, plans/0321 B2): remove the key`,
  },
  autoNumber: {
    retired: (value) => value !== undefined && value !== true,
    why: "auto numbering is always on — task numbers never repeat (the floor derivation)",
    message: (value) =>
      `autoNumber: ${JSON.stringify(value)} is retired (auto numbering is always on — task numbers never repeat, the floor derivation, plans/0321 B2): remove the key`,
  },
  wrapup: {
    retired: (value) => value !== undefined && value !== true,
    why: "the wrap-up grant always renders",
    message: (value) => `wrapup: ${JSON.stringify(value)} is retired (the wrap-up grant always renders, plans/0321 B2): remove the key`,
  },
  // Hand-edited only (no init flag). An empty object is the spelling of
  // "no knob declared" — the loader's own accepted form of nothing declared —
  // and loads ignored; anything else named tier-1 knobs no path reads.
  lanes: {
    retired: (value) => value !== undefined && !(typeof value === "object" && value !== null && !Array.isArray(value) && Object.keys(value).length === 0),
    why: "the tier-1 knobs have no reader; `treeLanes: \"on\"` adds a plain worktree",
    message: (value) =>
      `lanes: ${JSON.stringify(value)} is retired (the tier-1 knobs have no reader; \`treeLanes: "on"\` adds a plain worktree, plans/0321 B2): remove the key`,
  },
}

// Whether a stored key holds a retired value (the rules above); `fix` drops or
// moves exactly these (config-fix.ts).
export function retiredValue(key: string, value: unknown): boolean {
  return RETIRED_KEYS[key]?.retired(value) ?? false
}

function migrationParameter(key: string) {
  return {
    retired: (value: unknown) => value !== undefined,
    why: "the migration source and target are intent — state them in the project analysis's `## Project brief` proposal (or `amend --brief`), or in the planning input",
    message: (value: unknown) =>
      `${key} is retired (the migration source and target are intent, not configuration): ` +
      `copy its value ${JSON.stringify(value)} into .opencode/auto/brief.md, then remove the key`,
  }
}

// For init: only explicitly given keys override the existing values, the rest
// are kept (a key of undefined counts as not given); returns the complete
// config to write back.
export function mergeProjectConfig(existing: ProjectConfig, explicit: Partial<ProjectConfig>): ProjectConfig {
  const given = Object.fromEntries(Object.entries(explicit).filter(([, value]) => value !== undefined))
  return { ...existing, ...given }
}

// The plain full write of the persisted config; called only by init and
// amend (outside the protect period) and by fix's apply — all through
// saveConfigRecord's write-tmp-then-rename below. The rename replaces the
// entry, so a stale read-only bit (protect.ts chmods this file 0444 during
// run; the bit survives a killed run) no longer blocks the healing write —
// rename needs the directory's write, not the file's (the pre-0215 in-place
// write had to chmod first or fail EACCES forever).
export async function saveProjectConfig(dir: string, config: ProjectConfig): Promise<void> {
  await saveConfigRecord(dir, config)
}

// Writes a raw config record as it is (`fix` rewrites the file from its own
// record, so unknown keys and keys no rule names survive).
//
// Write-tmp-then-rename (plans/0215 D3, 0165-157): config.json is committed
// state, and a kill mid-in-place-write leaves an unparsable file that blocks
// the very commands that would rewrite it (init's loadOverwriteBaseline
// throws, fix reports "not valid JSON" as manual — the healing commands
// refuse to heal). The tmp lives in .auto/ — the driver workdir whose
// untracked strays the ignore law declares never-dirt (0141) — takes its own
// ordinal beside the pid (the concurrent-writers discipline of resume.ts),
// and is chmod 0644 before the rename so the file's mode is exactly what the
// pre-0215 write guaranteed.
let writeSeq = 0
export async function saveConfigRecord(dir: string, record: object): Promise<void> {
  const file = join(dir, CONFIG_FILE)
  const tmp = join(dir, ".auto", `.config.json.${process.pid}.${++writeSeq}.tmp`)
  await mkdir(join(dir, ".auto"), { recursive: true })
  await mkdir(dirname(file), { recursive: true })
  await Bun.write(tmp, JSON.stringify(record, null, 2) + "\n")
  await chmod(tmp, 0o644).catch(() => {})
  await rename(tmp, file)
  // The person commands never leave the driver workdir's directory behind:
  // a best-effort rmdir over an empty .auto (the lock's own discipline — it
  // removes the directory only when it created it, and a fresh project
  // stays without one until a driver runs).
  await rmdir(join(dir, ".auto")).catch(() => {})
}

// The one-line config summary shared by run's startup banner and status.
// The phases key rides nowhere in it (plans/0137): init-stamped machinery,
// not a person surface — the operative phase list shows in the phase
// progress line and the status tree beside this summary.
export function formatProjectConfig(config: ProjectConfig): string {
  return (
    `mode ${config.mode}${config.intent !== undefined && config.intent !== DEFAULT_INTENT ? ` · intent ${config.intent}` : ""}` +
    (config.build ? " · build set" : "") +
    (config.parallel ? ` · parallel ${config.parallel}` : "") +
    (config.treeLanes ? ` · tree-lanes ${config.treeLanes}` : "") +
    (config.scanExempt?.length ? ` · scan-exempt ${config.scanExempt.join(",")}` : "") +
    (config.isolate?.length ? ` · isolate ${config.isolate.join(",")}` : "")
  )
}

// The keys amend refuses outright — init-stamped machinery whose one channel
// is the roadmap line: `phases` since plans/0137 D1, `mode` since plans/0331
// (plans/0321 Stage A3; the flag and the amend operation's request key are
// tombstones, init keeping the birth choice). The table is what the revision
// table below and the shells' flag lists read, and the retirement sentence
// has one home: the CLI's parse-site refusal, the request grammar's shape
// phase and the sequence's belt (config-op.ts) each render it after their own
// head — the lockstep 0193 D2 gave the revision hints (this file's comment on
// that table records the drift it closed).
export const AMEND_RETIRED_KEYS = ["phases", "mode"] as const
export type AmendRetiredKey = (typeof AMEND_RETIRED_KEYS)[number]

export function isAmendRetiredKey(key: string): key is AmendRetiredKey {
  return (AMEND_RETIRED_KEYS as readonly string[]).includes(key)
}

// Why amend refuses the key and where the channel is — the sentence every
// retirement refusal renders after its head (`-m/--mode is retired on amend:
// `, `--phases is retired on amend: `, `config.mode is retired on amend: `, …).
// The phases' is the literal the three sites carried before plans/0331, byte
// for byte (pinned). The mode's ends where an m-mode project's act is: it has
// no roadmap, so the line cannot reach it — the standing mode is re-stamped
// by a re-init alone (`init -m`, the full overwrite, its gates the person's).
export function amendRetiredSentence(key: AmendRetiredKey): string {
  switch (key) {
    case "phases":
      return (
        "a round's phases reshape by moving or adding its `- R-NN <phases> — <goal>` line in docs/analysis.md " +
        "(an uncovered round becomes covered the moment its line exists; the next transfer re-derives the unstarted tail) — " +
        "the config key is init-stamped machinery, chosen at init alone (the single-phase mode fixed at birth)"
      )
    case "mode":
      return (
        "a round's mode is declared by the `mode <name>` slot of its `- R-NN <phases> mode <name> — <goal>` line in docs/analysis.md " +
        "(recorded in the round's index at its establishment — a later edit of the line changes the next round, never an open one; a line with no slot runs under the standing mode) — " +
        "the config key is that standing mode, init-stamped machinery chosen at init alone, re-stamped by a re-init alone (`init -m`, the full overwrite) — m mode has no roadmap, so there that is the only channel"
      )
  }
}

// The frozen-key revision hints — the To-change clause of a constitutional
// key's refusal, one table both shells render from (plans/0193 D2; before it
// the CLI's amendHint and the service shell's CONFIG_KEYS mirrored each other
// and drifted: phases taught `amend --phases`, the command 0137 retired).
// Each flag-shaped key maps to its amend revision tail; both key spellings
// (file and flag) map to the same tail. The clause names the CLI's `amend`
// command in every shell — both shells' standing shape (plans/0067 §三 item
// 5's remainder re-read by 0193: the CLI stays the named escape hatch beside
// any daemon; a service shell's own revision surface is its operation, the
// flag tail spelling its request field). The keys amend refuses outright (the
// table above) map to the roadmap teaching instead: neither changes after
// init — the file edit the other keys' clause offers would bypass the ruling
// the line carries (a round's phases, a round's mode) — so neither carries
// such an offer, and the rule is read from the table, not restated per key.
export type ConfigKeyRevision = {
  // The To-change clause rendered after "To change: ".
  clause: string
  // Whether ", or edit .opencode/auto/config.json directly" applies (no key
  // amend refuses outright — see above).
  file: boolean
}

const AMEND_COMMAND = "opencode-auto amend <dir>"

const CONFIG_KEY_HINTS: Record<string, string> = {
  parallel: "--parallel <value>",
  intent: "--intent <value>",
  treeLanes: "--tree-lanes <value>",
  "tree-lanes": "--tree-lanes <value>",
  isolate: "--isolate <value>",
  scanExempt: "--scan-exempt <value>",
  "scan-exempt": "--scan-exempt <value>",
}

// The two init-stamped keys' revision clauses (0137's teaching and the mode's,
// restated as a refusal's remedy): the roadmap line is the one channel.
const PHASES_REVISION =
  "nothing on amend — a round's phases reshape by moving or adding its `- R-NN <phases> — <goal>` line in docs/analysis.md " +
  "(the config key is init-stamped machinery, chosen at init alone; the single-phase mode fixed at birth)"
const MODE_REVISION =
  "nothing on amend — a round's mode is declared by the `mode <name>` slot of its `- R-NN <phases> mode <name> — <goal>` line in docs/analysis.md " +
  "(recorded in the round's index at its establishment; the config key is the standing mode a record-less round reads, init-stamped machinery chosen at init alone " +
  "and re-stamped by a re-init alone — `init -m`, the full overwrite, m mode's only channel, since it has no roadmap)"

export function configKeyRevision(key: string): ConfigKeyRevision {
  if (isAmendRetiredKey(key)) return { clause: key === "phases" ? PHASES_REVISION : MODE_REVISION, file: false }
  const tail = CONFIG_KEY_HINTS[key]
  return { clause: `${AMEND_COMMAND} ${tail ?? `--${key} <value>`}`, file: true }
}

// Every spelling a frozen-key refusal names (the file spellings and the
// CLI's flag spellings of the same keys — a request or command line may carry
// either). Unchanged by plans/0331, its order pinned: the mode leads as it
// always did. (The CLI's own frozen-key refusal reads its flag table,
// CONFIG_FLAGS — this list is the spellings' one enumeration.)
export const CONFIG_KEY_SPELLINGS: readonly string[] = ["mode", ...Object.keys(CONFIG_KEY_HINTS), "phases"]

// The refusal for a standing mode the registry does not hold — the belt both
// shells keep under a registry that moves between the strict load and their
// own read (the strict load refuses the name first: validateProjectConfig
// above, so no entry reaches this arm without that race). The remedy names
// the two acts that exist — restore the mode's file, or correct the key by
// hand — and says why amend is not among them: the key is init-stamped
// machinery (plans/0331). One home — the CLI's loadRunConfig and the daemon's
// strictConfig render it — because an arm no entry reaches is an arm no
// behavior test can hold: its text is pinned where it lives.
export function unregisteredModeRefusal(mode: string, supported: readonly string[]): string {
  return (
    `configured mode "${mode}" is not registered (currently supported: ${supported.join(", ")}); ` +
    `to fix: restore the mode's file (.opencode/auto/modes/${mode}.md — which also re-declares a built-in a newer release retired), ` +
    `or correct the \`mode\` value in ${CONFIG_FILE} by hand — the key is init-stamped machinery no amend revises (a round's own mode is declared on its roadmap line)`
  )
}

// Value ranges match the CLI-side parse*; unknown keys are ignored (forward
// compatibility), missing keys fall back to the defaults.
export function validateProjectConfig(raw: unknown, dir: string): ProjectConfig {
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) throw new Error(`${CONFIG_FILE} must be a JSON object`)
  const record = raw as Record<string, unknown>
  for (const [key, rule] of Object.entries(RETIRED_KEYS)) {
    if (rule.retired(record[key])) throw new Error(`${CONFIG_FILE} ${rule.message(record[key])}`)
  }
  const pick = (key: keyof ProjectConfig) => (record[key] === undefined ? CONFIG_DEFAULTS[key] : record[key])
  const mode = stringOf("mode", pick("mode"))
  const modes = loadModes(dir)
  if (!modes[mode]) {
    throw new Error(`${CONFIG_FILE} mode value "${mode}" is not registered (currently supported: ${Object.keys(modes).join(", ")})`)
  }
  // The intent key validates the way mode does (plans/0079 §2): the value
  // must name a pack the loader resolves; a missing pack is a strict failure
  // fix reports as a manual finding (fix never resets a key — the person
  // restores the pack file or amends the key).
  const intent = record.intent === undefined ? undefined : stringOf("intent", record.intent)
  if (intent !== undefined) {
    const packs = loadIntents(dir)
    if (!packs[intent]) {
      throw new Error(`${CONFIG_FILE} intent value "${intent}" is not a loaded intent pack (available: ${Object.keys(packs).sort().join(", ")})`)
    }
  }
  const rawPhases = pick("phases")
  const phases = Array.isArray(rawPhases) && rawPhases.every((item) => typeof item === "string") ? rawPhases.join(",") : rawPhases
  if (typeof phases !== "string") {
    throw new Error(`${CONFIG_FILE} phases must be a letter preset (e.g. m, amt, admtvk) or a list of phase type ids (e.g. "analysis,security-review,implement")`)
  }
  const types = loadPhaseTypes(dir)
  const clashes = phaseTypeRoleProblems(types.filter((entry) => entry.origin === "project").map((entry) => entry.type))
  if (clashes.length) throw new Error(clashes.join("\n"))
  if (resolvePhases(phases, types) === null) throw new Error(`${CONFIG_FILE} phases is invalid: ${phasesProblem(phases, types)}`)
  return {
    mode,
    intent,
    phases,
    build: record.build === undefined ? undefined : stringOf("build", record.build),
    parallel: parallelOf(record.parallel),
    treeLanes: treeLanesOf(record.treeLanes),
    scanExempt: scanExemptOf(record.scanExempt),
    isolate: isolateOf(record.isolate, dir),
    executorLease: executorLeaseOf(record.executorLease),
  }
}

// parallel: none|low|medium|high; absent and "none" both mean none (undefined),
// so a config without the key and one saying "none" load the same.
function parallelOf(value: unknown): ParallelLevel | undefined {
  if (value === undefined || value === "none") return undefined
  if (typeof value !== "string" || !(PARALLEL_LEVELS as readonly string[]).includes(value)) {
    throw new Error(`${CONFIG_FILE} parallel must be none|${PARALLEL_LEVELS.join("|")}`)
  }
  return value as ParallelLevel
}

// treeLanes (plans/0096 D10): off|auto|on; absent and "off" both mean the
// default tier (undefined, Tier 0), so a config without the key and one
// saying "off" load the same — the parallel/"none" precedent.
function treeLanesOf(value: unknown): TreeLanesSetting | undefined {
  if (value === undefined || value === "off") return undefined
  if (typeof value !== "string" || !(TREE_LANES_SETTINGS as readonly string[]).includes(value)) {
    throw new Error(`${CONFIG_FILE} treeLanes must be off|${TREE_LANES_SETTINGS.join("|")} (the execution tier of the lanes machinery; off is the default)`)
  }
  return value as TreeLanesSetting
}

// executorLease (plans/0260, discharging 0246 §C's deferral): an integer in
// 1..1440 — minutes of advisory wall-clock budget the executor coordinator's
// grants carry; the lease window and hard age cap derive from it there
// (budget + 5 minutes of grace, twice the window), so the one value tunes the
// whole clock. Absent = undefined (the coordinator's default 60), the
// ceiling one day (1440).
function executorLeaseOf(value: unknown): number | undefined {
  if (value === undefined) return undefined
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1 || value > 1440) {
    throw new Error(`${CONFIG_FILE} executorLease must be an integer in 1..1440 (minutes; the executor lease budget — window and cap derive from it)`)
  }
  return value
}

// scanExempt (plans/0059 X2): an array of usable globs; absent or [] = none.
function scanExemptOf(value: unknown): string[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    throw new Error(`${CONFIG_FILE} scanExempt must be an array of path globs (relative to the target directory)`)
  }
  const problems = value.flatMap((glob) => scanExemptProblem(glob) ?? [])
  if (problems.length) throw new Error(`${CONFIG_FILE} scanExempt: ${problems.join("; ")}`)
  return value.length ? value : undefined
}

// Why one scan-exemption glob is unusable, undefined when it is fine: the
// scans see repository-relative paths, so an absolute glob or one climbing
// out with `..` could never match, and an empty one says nothing. Shared by
// the config load and the shells' --scan-exempt parse.
export function scanExemptProblem(glob: string): string | undefined {
  if (!glob.trim()) return "an empty glob"
  if (glob.trim() !== glob) return `"${glob}" has surrounding whitespace`
  if (glob.startsWith("/") || /^[A-Za-z]:[\\/]/.test(glob)) return `"${glob}" is absolute (globs match paths relative to the target directory)`
  if (glob.replaceAll("\\", "/").split("/").includes("..")) return `"${glob}" climbs out of the target directory (..)`
  return undefined
}

// A comma-separated glob list as a flag gives it: commas inside a brace group
// (`{a,b}`) belong to the glob, every entry is trimmed, and empty entries are
// dropped.
export function splitGlobList(text: string): string[] {
  const out: string[] = []
  let depth = 0
  let current = ""
  for (const char of text) {
    if (char === "{") depth++
    else if (char === "}" && depth > 0) depth--
    if (char === "," && depth === 0) {
      out.push(current)
      current = ""
      continue
    }
    current += char
  }
  out.push(current)
  return out.map((glob) => glob.trim()).filter(Boolean)
}

// isolate (plans/0074 §2.1, U-L1): an array of repository-relative paths to
// nested repositories under branch isolation; absent or [] = none. The shape
// rules are scanExempt's (relative, nothing climbing out); beyond them each
// path must name an existing directory holding a .git entry (a repository
// repoRoots finds — isolation's branch operations run there) and must not be
// the target root itself: the root is the driver's record repository, never a
// member. Validated at load so a hand edit hears the same refusal init does.
// AUTO-DECISION: the .git requirement goes beyond the acceptance's "rejects
// the target root or a nonexistent path" — a designated path that is no
// repository would otherwise pass load and die at round establishment with a
// bare git error (or worse, a subdirectory of a repository, where no branch
// checkout means isolation); the key's ruled surface is "paths to nested
// repositories", so load enforces exactly that.
function isolateOf(value: unknown, dir: string): string[] | undefined {
  if (value === undefined) return undefined
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    throw new Error(`${CONFIG_FILE} isolate must be an array of nested-repository paths (relative to the target directory)`)
  }
  const problems = value.flatMap((path) => isolateProblem(dir, path) ?? [])
  if (problems.length) throw new Error(`${CONFIG_FILE} isolate: ${problems.join("; ")}`)
  if (new Set(value).size !== value.length) throw new Error(`${CONFIG_FILE} isolate lists a path twice`)
  return value.length ? value : undefined
}

// Why one isolate path is unusable, undefined when it is fine. The checks
// beyond the shape rules need the filesystem, hence the sync probes — the
// config load stays synchronous, and init/amend's --isolate parse reuses this
// so both layers answer the same (the shell's fast feedback, the load's
// hand-edit backstop).
export function isolateProblem(dir: string, path: string): string | undefined {
  if (!path.trim()) return "an empty path"
  if (path.trim() !== path) return `"${path}" has surrounding whitespace`
  if (path.startsWith("/") || /^[A-Za-z]:[\\/]/.test(path)) return `"${path}" is absolute (isolate paths are relative to the target directory)`
  if (path.replaceAll("\\", "/").split("/").includes("..")) return `"${path}" climbs out of the target directory (..)`
  const root = resolve(dir)
  const abs = resolve(dir, path)
  if (abs === root) {
    return `"${path}" is the target root itself — the root is the driver's record repository and is never a member of isolate`
  }
  const info = statSync(abs, { throwIfNoEntry: false })
  if (!info) return `"${path}" does not exist under ${dir}`
  if (!info.isDirectory()) return `"${path}" is not a directory`
  if (!existsSync(join(abs, ".git"))) {
    return `"${path}" holds no .git — isolate designates nested repositories (the directories repoRoots finds)`
  }
  return undefined
}

function stringOf(key: string, value: unknown): string {
  if (typeof value !== "string" || !value) throw new Error(`${CONFIG_FILE} ${key} must be a non-empty string`)
  return value
}
