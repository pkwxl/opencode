// The one init/amend sequence (plans/0193 D4): the check-and-write order both
// shells' entries mirror — baseline load, the
// phase-state read, the mode check, the merge with the dropper semantics, the
// intent pack-existence check, the read-only prefix guard, the prompt-library
// load, init's git bootstrap and commit-identity prerequisite (0073), the
// retired-key warnings, the overwrite gates, the config save, the AGENTS.md
// block sync, init's gitignore set, and the closing lines. (The opencode.json
// and agent-contract writes and the root-symlink stamps they carried are gone
// — plans/0296: the host's configuration file is never the tool's.) The
// shells own their input grammar
// (argv flags / a JSON request body — value validation included), their
// pre-checks' placement, their gate mechanics, their exit mapping and their
// closing-line surfaces — everything else is this module, called with the
// parsed keys, an I/O adapter and a wording record. Before it, each new core
// rule had to be re-enacted in two shells by hand, and the misses were silent
// (0073's bootstrap and 0122/0147's stamps never reached the service shell's
// init; 0137's amend retirement was not enforced there; the gitignore closing
// line lost 0138's committed-surfaces teaching) — 0165-056's whole family.
import { join } from "node:path"
import type { ParallelLevel, ProjectConfig, RetiredKey } from "./config"
import { CONFIG_DEFAULTS, CONFIG_FILE, amendRetiredSentence, formatProjectConfig, loadOverwriteBaseline, loadProjectConfig, mergeProjectConfig, saveProjectConfig } from "./config"
import { fixHint } from "./config-fix"
import { bootstrapRepository, commitIdentityProblem, writeLocalIdentity } from "./git"
import { ensureInitGitignore } from "./gitignore"
import { ensurePointer } from "./agents-block"
import { loadIntents } from "./intent/load"
import { bundleFileMap, bundleForIntent, bundleModeNotice, materializeIntentBundle, standingBundleModeRemedy, type IntentBundle } from "./bundle"
import { BRIEF_FILE, writeBrief } from "./brief"
import { PROVENANCE_FILE, headingLines, parseProvenanceStamp, provenanceStampOfEntries, sha256Text } from "./provenance"
import { loadModes } from "./mode"
import { currentRound, plannedPhaseUnits, readPhases, type PhaseState } from "./phases"
import { loadPhaseTypes } from "./phases/custom"
import { loadPromptLibrary } from "./template"

// The parsed keys a shell hands the sequence — its own grammar's output
// (flags or request fields) mapped to this shell-neutral shape. `explicit`
// holds only the keys the caller gave; the carriers keep the dropper
// spellings separate so an amend cannot keep a stale value (parallel "none",
// treeLanes "off" drop their key; an empty scanExempt or isolate list removes
// the stored one).
export type ConfigOpKeys = {
  explicit: Partial<ProjectConfig>
  // The mode key as the shell's grammar carried it — init's birth choice
  // (a flag value, a request field); amend refuses it outright (plans/0331),
  // so on an amend the sequence never reads it past the belt.
  mode?: string
  parallel?: "none" | ParallelLevel
  treeLanes?: "off" | "auto" | "on"
  scanExempt?: string[]
  isolate?: string[]
}

// The sequence's I/O adapter: the sinks and gates each entry owns. `line`
// prints an informational line (a shell's stdout log, an operation's lines
// array); `refuse` ends the operation with a usage/environment refusal
// (exit 1 on a CLI, the refused outcome on a service shell); `gates` runs the
// overwrite gates when the sequence reaches them (plain init over an existing
// config only) and returns the gate's own refusal lines when it blocks — the
// mechanics (a TTY confirmation with a -f escape, a two-field confirm/
// clean-tree request shape) are the shell's. A shell whose gate is a
// structured outcome of its own (an HTTP 409/428 answer) may throw it from
// the hook instead of returning lines; the context carries the merged config
// and the discarded-key warnings the gate's own body may preview.
export type ConfigOpIo = {
  line: (text: string) => void
  refuse: (lines: string[]) => never
  gates: (context: { config: ProjectConfig; warnings: string[] }) => Promise<string[] | undefined>
}

// The wording record: the surfaces that genuinely differ between shells —
// key spellings (a flag grammar names `--mode`, a request grammar
// `config.mode`), the remedy clauses that must teach the caller's own
// revision grammar, and init's closing line (each shell's advancing surface
// and fresh-project tail are its own).
export type ConfigOpWording = {
  // The mode key's spelling in its refusal ("--mode" | "config.mode").
  modeKey: string
  // The intent key's spelling in its refusal ("--intent" | "config.intent")
  // and the refusal's trailing clause ("" on the CLI; the request-side note
  // that the operation revises the key only — a bundle enters a target
  // through the CLI's init --intent, or through the daemon's staged
  // creation, which hands the parsed bundle to this sequence, 0324 D3).
  intentKey: string
  intentTail: string
  // The identity refusal's flag-pair clause (the CLI teaches --name/--email;
  // a request grammar has no such fields).
  identityPairRemedy: string
  // The amend closing line's given-keys text (each shell's own vocabulary,
  // pre-joined).
  amendGiven: string
  // init's closing line, by phases shape and whether a round is already
  // established (the CLI names its subcommands; a service shell names its
  // operations — the shell's own advancing surface).
  initClosing: (phased: boolean, established: boolean, round: number) => string
}

// The run's channels beyond the keys: the CLI-only grammar (a bundle install,
// the brief revision, the identity pair) arrives as optional input; a request
// grammar leaves them absent and the sequence skips their branches.
export type ConfigOpInput = {
  kind: "init" | "amend"
  dir: string
  keys: ConfigOpKeys
  io: ConfigOpIo
  wording: ConfigOpWording
  bundle?: IntentBundle
  bundleIntent?: string
  briefSeed?: string
  identity?: { name: string; email: string }
}

const textOf = (error: unknown): string => (error instanceof Error ? error.message : String(error))

// The sequence itself. Every check precedes the first write (0052 D7): a
// refusal leaves config.json, the templates, AGENTS.md, .gitignore and docs/
// untouched (the one deliberate exception is 0073's bootstrap, which by
// design runs before the gates — an empty repository left behind by a later
// refusal is `rm -rf .git` away from undone, the bootstrap's own ruling).
export async function runConfigSequence(input: ConfigOpInput): Promise<ProjectConfig> {
  const { kind, dir, keys, io, wording } = input
  const amend = kind === "amend"
  const { line, refuse } = io

  // The keys amend refuses outright, on every shell, before any value
  // validation (a retired key's value is never judged): init-stamped
  // machinery whose one channel is the roadmap line — `phases` since plans/
  // 0137 D1, `mode` since plans/0331 (plans/0321 Stage A3). (The CLI refuses
  // its flag at parse time and the request grammar at its shape phase; the
  // sequence's refusal is the belt beneath both — the sentence one function's,
  // src/config.ts.)
  if (amend && keys.explicit.phases !== undefined) {
    refuse([`the phases key is retired on amend: ${amendRetiredSentence("phases")}`])
  }
  if (amend && keys.mode !== undefined) {
    refuse([`the mode key is retired on amend: ${amendRetiredSentence("mode")}`])
  }

  // The baseline: amend loads the existing config strictly (it would carry a
  // retired key over); a full overwrite reads tolerantly and names each
  // retired key it discards (0052 D4) — the re-init that clears them must not
  // be blocked by them.
  // `!` definite assignment: the catch arms end in refuse (never) — the
  // variables are assigned on every path that continues.
  let existing!: ProjectConfig
  let discarded: RetiredKey[] = []
  try {
    if (amend) existing = await loadProjectConfig(dir)
    else ({ config: existing, retired: discarded } = await loadOverwriteBaseline(dir))
  } catch (error) {
    const lines = [textOf(error)]
    const hint = await fixHint(dir)
    if (hint) lines.push(hint)
    refuse(lines)
  }
  // build (0049 G9) has no flag, so a full-overwrite init keeps it rather
  // than silently erasing it; scanExempt and isolate (0074) have their flags
  // and follow the stateless overwrite.
  const handEdited = { build: existing.build }
  const base: ProjectConfig = amend ? existing : { ...CONFIG_DEFAULTS, ...handEdited }

  const liveRound = await currentRound(dir)
  let phaseState: PhaseState | undefined
  try {
    phaseState = await readPhases(dir, liveRound)
  } catch (error) {
    refuse([textOf(error)])
  }

  const modeName = keys.mode ?? base.mode
  let modes!: Record<string, unknown>
  try {
    modes = loadModes(dir)
  } catch (error) {
    refuse([textOf(error)])
  }
  if (!modes[modeName]) {
    refuse([`${wording.modeKey} must be a registered mode (currently supported: ${Object.keys(modes).join(", ")}); defaults to migrate`])
  }

  // The merge: explicit keys over the baseline; the list keys ride whole when
  // non-empty.
  const config = mergeProjectConfig(base, {
    ...keys.explicit,
    mode: modeName,
    ...(keys.scanExempt?.length ? { scanExempt: keys.scanExempt } : {}),
    ...(keys.isolate?.length ? { isolate: keys.isolate } : {}),
  })
  // The bundle's stamps (0079 §3) fill only what the person did not give
  // explicitly — a flag always wins over the manifest.
  if (input.bundle) {
    if (keys.explicit.phases === undefined) config.phases = input.bundle.phases
    if (keys.mode === undefined && input.bundle.mode !== undefined) config.mode = input.bundle.mode
    if (keys.explicit.parallel === undefined && input.bundle.stamps.parallel !== undefined) config.parallel = input.bundle.stamps.parallel
    config.intent = input.bundle.name
    if (input.bundle.mode !== undefined && !modes[input.bundle.mode] && !input.bundle.files.mode) {
      refuse([`--intent ${input.bundleIntent}: the bundle's manifest mode "${input.bundle.mode}" is not a registered mode (currently supported: ${Object.keys(modes).join(", ")})`])
    }
  }
  // The intent pack-existence check (0079 §2), judged on the merged value: a
  // parsed bundle satisfies itself — its pack materializes before the config
  // write below.
  if (config.intent !== undefined && config.intent !== input.bundle?.name && !loadIntents(dir)[config.intent]) {
    const packs = loadIntents(dir)
    refuse([`${wording.intentKey} must be a loaded intent pack (currently available: ${Object.keys(packs).sort().join(", ")}); defaults to the built-in default pack${wording.intentTail}`])
  }
  // The key droppers: an amend would otherwise keep the old value.
  if (keys.parallel === "none") delete config.parallel
  if (keys.treeLanes === "off") delete config.treeLanes
  if (keys.scanExempt !== undefined && !keys.scanExempt.length) delete config.scanExempt
  if (keys.isolate !== undefined && !keys.isolate.length) delete config.isolate

  // The read-only prefix guard, one per command (0053 D31–D32): a value that
  // would drop a completed phase or a directory holding work could never be
  // re-synced; skipped when the current round is complete (the value then
  // applies to the next round). A bundle's phase types are not on disk until
  // materialization, so the guard sees them beside the loaded ones.
  const roundComplete = !!phaseState && phaseState.phases.every((unit) => phaseState.done.has(unit.id))
  if (!roundComplete) {
    try {
      await plannedPhaseUnits(dir, liveRound, config.phases, input.bundle ? [...loadPhaseTypes(dir), ...input.bundle.types] : undefined)
    } catch (error) {
      refuse([
        `${textOf(error)}. A mid-round phases change must keep the current round's completed phases and the phase directories that hold work; ` +
          "once the current round is complete, any value applies to the next round the advance opens",
      ])
    }
  }

  // The prompt library and intent packs: loading early surfaces override
  // problems at init time already.
  try {
    loadPromptLibrary(dir)
    loadIntents(dir)
  } catch (error) {
    refuse([textOf(error)])
  }

  // Commit capability prerequisite (plain init only; amend touches an
  // already-working project): the unified commit is the completion
  // condition. The git bootstrap (0073) runs first and prints loudly — in a
  // directory inside no work tree, init creates the repository itself; there
  // is deliberately no --no-git escape hatch. Every shell's init bootstraps
  // (0193 D4: the service shell's runs used to complete with no commit
  // anywhere — no unified commit, no rollback anchor, no Auto-Stage history).
  if (!amend) {
    const bootstrap = await bootstrapRepository(dir)
    if (bootstrap.type === "failed") {
      refuse([
        `cannot initialize a git repository in ${dir}: ${bootstrap.error}. ` +
          "The driver commits after every session (the unified commit is the completion condition), so init requires one; " +
          "create the repository yourself (git init) and re-run, or fix the underlying git problem",
      ])
    }
    if (bootstrap.type === "created") {
      line(`✓ initialized git repository (branch ${bootstrap.branch}) in ${dir} — the driver's record and rollback need it`)
    }
    const problem = await commitIdentityProblem(dir)
    if (problem) {
      if (input.identity !== undefined) {
        const error = await writeLocalIdentity(dir, input.identity)
        if (error) refuse([`cannot write the repository-local commit identity in ${dir}: ${error}`])
        line("✓ commit identity written as repository-local config (user.name/user.email from --name/--email; never --global)")
      } else {
        refuse([
          `git cannot commit in ${dir}: ${problem}. The driver commits after every session, so init requires a repository that can commit; ` +
            `configure an identity first, e.g. git config --global user.name <name> and git config --global user.email <email> ` +
            `(drop --global to configure this repository only)${wording.identityPairRemedy}`,
        ])
      }
    }
  }

  const warnings = discarded.map((item) => `⚠ full overwrite drops the retired key ${item.key} = ${JSON.stringify(item.value)}: ${item.why}`)
  const modeNotice = bundleModeNotice(input.bundle ?? bundleForIntent(config.intent), config.mode, "the standing config", (expected) => {
    if (!amend && input.bundle) return `Omit ${wording.modeKey} when installing this bundle to use its mode.`
    if (!amend) return `Use ${wording.modeKey} "${expected}" at init to align the selection.`
    return standingBundleModeRemedy(config.phases, expected)
  })
  if (modeNotice !== undefined) warnings.push(modeNotice)
  for (const warning of warnings) line(warning)

  // The mistouch gates (plain init overwriting an existing config only — a
  // fresh directory has nothing to overwrite, and amend discards no key):
  // injected, clean-tree then the person's confirmation, each in the shell's
  // own mechanics.
  if (!amend && (await Bun.file(join(dir, CONFIG_FILE)).exists())) {
    const gate = await io.gates({ config, warnings })
    if (gate) refuse(gate)
  }

  // The bundle's files join the write phase here (0079 §3): every check has
  // passed, so the materialization lands with the config that names it.
  if (input.bundle) {
    // The selection stamp's mode half (plans/0335, 0319 B2): the standing
    // mode's name rides the materialization; the writer digests the mode's
    // resolved text itself, after the bundle's files land — a
    // bundle-supplied mode resolves to its landed overlay file, which only
    // exists then. The mode passed the registered check above; a text that
    // still resolves to nothing fails the materialization loudly (P12).
    // The consult (plans/0319 Stage B3, plans/0336): an existing sidecar
    // naming the same bundle is read before the re-materialization, and a
    // selection whose content the incoming bundle changed is named in the
    // output — the person's informed moment, never a refusal (idempotent
    // re-init stays; P8's detection, the drift named where it happens).
    const existing = parseProvenanceStamp(await Bun.file(join(dir, PROVENANCE_FILE)).text().catch(() => ""))
    if (existing !== undefined && existing.bundle === input.bundle.name) {
      const incoming = provenanceStampOfEntries(input.bundle.name, Object.fromEntries(Object.entries(bundleFileMap(input.bundle)).map(([path, text]) => [path, { sha256: sha256Text(text), headings: headingLines(text) }])))
      if (incoming.bundleDigest !== existing.bundleDigest) {
        line(`ℹ intent bundle "${input.bundle.name}": the built-in changed since this project selected it — materializing the current bytes; person-edited files stay untouched (sync's rules; the selection drift also renders on status)`)
      }
    }
    let written!: string[]
    try {
      written = await materializeIntentBundle(dir, input.bundle, { mode: config.mode })
    } catch (error) {
      refuse([`--intent ${input.bundleIntent}: materializing the bundle into ${dir} failed: ${textOf(error)}`])
    }
    line(`✓ intent bundle "${input.bundle.name}" materialized (${written.join(", ")})`)
  }

  try {
    await saveProjectConfig(dir, config)
  } catch (error) {
    refuse([`failed to write ${CONFIG_FILE}: ${textOf(error)}`])
  }
  line(`⚙ project config (${CONFIG_FILE}): ${formatProjectConfig(config)}`)

  // The brief revision channel (the CLI's amend --brief; a request grammar
  // has none): the text verbatim.
  if (input.briefSeed !== undefined) {
    const existed = await Bun.file(join(dir, BRIEF_FILE)).exists()
    await writeBrief(dir, `${input.briefSeed.trimEnd()}\n`)
    line(
      existed
        ? `replaced: ${BRIEF_FILE} (the brief, verbatim)`
        : `created: ${BRIEF_FILE} (the person's manual word, verbatim — the next approved proposal replaces the whole file; every planning session reads it)`,
    )
  }

  // The AGENTS.md block, idempotently synced from the current config.
  const ensured = await ensurePointer(dir)
  line(
    ensured.block === "inserted"
      ? "appended: AGENTS.md opencode-auto block"
      : ensured.block === "replaced"
        ? "refreshed: AGENTS.md opencode-auto block (differed from the current config render)"
        : "already exists, skipped: AGENTS.md opencode-auto block (up to date)",
  )
  if (ensured.legacyRemoved) line(`cleaned: removed ${ensured.legacyRemoved} legacy/stray opencode-auto marker block(s) from AGENTS.md`)

  // Plain init writes the full ignore set in one pass; amend never touches
  // it. The file itself is a committed project surface (0138) — the closing
  // line teaches the person to commit it with the rest, on every shell.
  if (!amend) {
    const appended = await ensureInitGitignore(dir)
    if (appended.length)
      line(
        `updated: .gitignore now ignores ${appended.join(", ")} (driver workdir, local-only files and nested git repositories; ` +
          "the file itself is a committed project surface — commit it with the config layer)",
      )
  }

  if (amend) {
    line(`✓ amended (${wording.amendGiven}); the other keys are unchanged. Review the change and commit it`)
    return config
  }

  // init's closing line (0053 D31, re-keyed by 0101 D4): the rounds' opening
  // command — transfer on a phased project, plan in m mode — through the
  // shell's own advancing surface, with the fresh-project pointer naming the
  // assisted analysis (0084).
  line(wording.initClosing(config.phases !== "m", phaseState !== undefined, liveRound))
  return config
}
