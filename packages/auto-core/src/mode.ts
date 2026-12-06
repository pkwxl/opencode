// The -m/--mode layer (design doc A.1): prompt-level scenario guidance that does
// not affect the driver's scheduling state machine.
// Modes are managed as file templates — built-ins in templates/modes/<name>.md
// (embedded at compile time via `with { type: "file" }`; adding a built-in mode =
// add the file + one import), and the target directory's
// .opencode/auto/modes/<name>.md may add a mode or override a same-named
// built-in, so a new mode needs zero source changes.
// Injection points of the two ModeSpec texts: init → the mode preamble of the
// phase-planning session (plans/0006-phases-design.md §E, consumed from P2);
// exec → the notes section of execution-class prompts (decompose / whole task /
// wrapup / fix — the fix session since plans/0319 Stage A2: it closes the gaps
// the verification judged under notes it had not seen).
import { readFileSync } from "node:fs"
import { overlayMarkdownFiles } from "./overlay"
import builtinMigrate from "../templates/modes/migrate.md" with { type: "file" }
import builtinDebug from "../templates/modes/debug.md" with { type: "file" }
import builtinFix from "../templates/modes/fix.md" with { type: "file" }
import builtinFork from "../templates/modes/fork.md" with { type: "file" }
import builtinPr from "../templates/modes/pr.md" with { type: "file" }

export type ModeSpec = {
  name: string
  // Mode preamble of the phase-planning session: scenario definition, task
  // arrangement principles.
  init: string
  // Mode notes appended to execution-class prompts (decompose / whole task /
  // wrapup / fix).
  exec: string
}

// Mode file protocol: first line `# <name>` (must match the file name), both
// sections present, no unknown section.
const SECTIONS = ["init", "exec"]

// Sections of the retired final-review loop (plans/0044 D1): a project mode
// file written before the retirement still loads; their bodies are ignored.
const RETIRED_SECTIONS = ["final: audit", "final: validate", "final: finalize"]

// Load all modes: the built-in registry plus the target directory's
// .opencode/auto/modes/<name>.md (a same-named file overrides the built-in;
// the shared overlay loader reads the directory and enforces the name
// grammar). Invalid files throw (the CLI turns this into an exit-1 usage
// error). With dir omitted, only the built-ins are loaded.
// The built-in family (plans/0243 A): migrate the migration posture, debug
// and fix the post-completion maintenance postures, fork the divergent-copy
// posture, pr the review-ready change-set posture — all scenario prose only
// (the 0079 §5 ruling: a mode never shapes phases or scheduling; the light
// work shape is the open round's, entered by a roadmap line).
export function loadModes(dir?: string): Record<string, ModeSpec> {
  const modes: Record<string, ModeSpec> = {
    migrate: parseModeFile("migrate", readFileSync(builtinMigrate, "utf8")),
    debug: parseModeFile("debug", readFileSync(builtinDebug, "utf8")),
    fix: parseModeFile("fix", readFileSync(builtinFix, "utf8")),
    fork: parseModeFile("fork", readFileSync(builtinFork, "utf8")),
    pr: parseModeFile("pr", readFileSync(builtinPr, "utf8")),
  }
  if (!dir) return modes
  for (const file of overlayMarkdownFiles(dir, "modes", "mode")) {
    modes[file.name] = parseModeFile(file.name, file.text)
  }
  return modes
}

// The resolved raw text of one registered mode (plans/0335, 0319 B2's
// selection stamp's input; the formulation todo's mode stamp reads the same
// text since plans/0351): the target directory's overlay file when the
// name is overridden there, else the built-in's own text — the same
// resolution order loadModes applies, handed to the identity home as the
// layer's resolved content. Undefined when the name resolves to nothing
// (the caller refuses loudly; P12 — a mode that passed the registered check
// but resolves to no text is a state error, never a silent digest of
// nothing).
export function resolvedModeText(dir: string | undefined, name: string): string | undefined {
  return resolvedModeSource(dir, name)?.text
}

export function resolvedModeSource(dir: string | undefined, name: string): { text: string; overlay: boolean } | undefined {
  if (dir !== undefined) {
    for (const file of overlayMarkdownFiles(dir, "modes", "mode")) {
      if (file.name === name) return { text: file.text, overlay: true }
    }
  }
  const builtins: Record<string, string> = {
    migrate: builtinMigrate,
    debug: builtinDebug,
    fix: builtinFix,
    fork: builtinFork,
    pr: builtinPr,
  }
  const path = Object.hasOwn(builtins, name) ? builtins[name] : undefined
  // The built-in's import is a reference to its file, never the file's text:
  // the absolute path under `bun run` / `bun test`, the embedded-files path
  // (`/$bunfs/root/<name>-<id>.md`) inside a compiled binary — the reference
  // loadModes reads through above. Read, not returned (plans/0351's
  // measurement: this arm returned the reference, so a built-in's identity
  // was the digest of a path — machine-dependent in development, a
  // build-local name in the binary — and no content change moved it).
  return path === undefined ? undefined : { text: readFileSync(path, "utf8"), overlay: false }
}

// Parse a mode file's content; throws on an invalid file, naming the missing or
// offending section.
export function parseModeFile(name: string, text: string): ModeSpec {
  const lines = text.split("\n")
  const title = /^#\s+(.+?)\s*$/.exec(lines[0] ?? "")
  if (!title || title[1] !== name) throw new Error(`mode file ${name}.md must start with "# ${name}"`)
  const bodies = new Map<string, string[]>()
  let section: string | undefined
  for (const line of lines.slice(1)) {
    const heading = /^##\s+(.+?)\s*$/.exec(line)
    if (heading) {
      section = heading[1]
      if (RETIRED_SECTIONS.includes(section)) {
        section = undefined
        continue
      }
      if (!SECTIONS.includes(section)) {
        throw new Error(`mode file ${name}.md has unknown section "## ${section}" (available: ${SECTIONS.map((key) => `## ${key}`).join(", ")})`)
      }
      if (!bodies.has(section)) bodies.set(section, [])
      continue
    }
    if (section) bodies.get(section)!.push(line)
  }
  const body = (key: string) => trimBody(bodies.get(key) ?? []).join("\n")
  const missing = SECTIONS.filter((key) => !body(key))
  if (missing.length) {
    throw new Error(`mode file ${name}.md is missing sections: ${missing.map((key) => `## ${key}`).join(", ")}`)
  }
  return {
    name,
    init: body("init"),
    exec: body("exec"),
  }
}

// The mode a round renders under (plans/0321 A2 — the selection rule's one
// reader): the name its phase index records (`Mode: <name>`, written once at
// the establishment from the round's roadmap line), else the standing mode —
// config `mode`, the fallback for every round whose index carries no record.
// Loaded from the project's registry here and nowhere else on a render path:
// every construction and grant in the round takes its ModeSpec from this one
// resolution (P5 — the record has one reader), so the round's mode cannot
// differ between two prompts of one round. A name the registry does not hold
// — a mode file removed since the round was established, or a built-in a
// newer binary retired — is never a silent drop to another mode and never a
// mode-less render: it is answered as a problem naming its remedy (P12), and
// each path answers in its own shape (the executor's `blocked` `config`, the
// construction's failed question, the composition's person-owned refusal).
// A mode FILE that does not parse is another matter, and not this reader's:
// `loadModes` throws the loader's own message, as it does for the config's
// strict load ahead of every render (plans/0329 D4 — the line may be right).
// The standing mode is judged by the same yardstick while it is here: the
// config's strict load refuses an unregistered one before any render reads
// this, so that arm is the conservative floor, not a second config
// validation. `index` is the round's own index path, named in the remedy —
// a person told to correct a line is told which file; the pattern stands in
// where no round is in hand.
export type RoundModeResolution = { ok: true; name: string; spec: ModeSpec } | { ok: false; name: string; problem: string }

export function resolveRoundMode(dir: string, recorded: string | undefined, standing: string, index = "docs/R-NN/phases.md"): RoundModeResolution {
  const modes = loadModes(dir)
  const name = recorded ?? standing
  if (Object.hasOwn(modes, name)) return { ok: true, name, spec: modes[name]! }
  const known = `known: ${Object.keys(modes).join(", ")}`
  return {
    ok: false,
    name,
    problem:
      recorded !== undefined
        ? `the round's phase index (${index}) records mode "${name}" in its \`Mode:\` line, which this project cannot load: not a registered mode (${known}) — ` +
          `restore the mode's file (.opencode/auto/modes/${name}.md), or correct the index's \`Mode:\` line to a registered mode; the round renders under no other mode while the line stands`
        : `the config's standing mode "${name}" is not a registered mode (${known})`,
  }
}

function trimBody(lines: string[]): string[] {
  const copy = [...lines]
  while (copy.length && !copy[0].trim()) copy.shift()
  while (copy.length && !copy[copy.length - 1].trim()) copy.pop()
  return copy
}
