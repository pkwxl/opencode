// Intent bundles (plans/0079 §3): the named policy bundle that turns "an
// intent" from a prompt-content pack (0031's degenerate form) into a
// materializable unit — one directory carrying custom phase-type files, an
// intent pack, a mode, and a manifest with the phase sequence and config
// stamps. Init materializes its files into the target's
// .opencode/auto/{phases,intents,modes}/ and stamps the config keys. Prompt
// rendering reads these project surfaces. Selection checks use the bundle's
// declarations for advisory comparison.
//
// Sources: a directory on disk (bundle.json plus the phases/ intents/ modes/
// subtrees) or a shell registration (registerIntentBundle, the
// registerTemplate pattern — a shell ships bundles without the core
// embedding template files). Parsing validates every piece through the
// existing per-surface parsers (parsePhaseTypeFile, parseIntentFile,
// parseModeFile) plus the pack's nested semantic grammars (guaranteesProblem,
// testLanesProblem — plans/0221 D1) and resolves the manifest's phase
// sequence against the builtins plus the bundle's own types, so a refused
// parse writes nothing; materialization then writes the original file texts
// verbatim.
import { readFileSync } from "node:fs"
import { chmod, mkdir, readdir, rename, rmdir } from "node:fs/promises"
import { basename, dirname, join } from "node:path"
import { PROVENANCE_FILE, compareProvenance, modeSelectionStamp, parseProvenanceStamp, provenanceStampOf, renderProvenanceStamp, selectionDriftRows, type ProvenanceComparison, type ProvenanceStamp, type SelectionDriftRow, type SelectionStamp } from "./provenance"
import { parseAssuranceTable } from "./assurance"
import { parseIntentFile } from "./intent/load"
import { guaranteesProblem } from "./intent/guarantees"
import { testLanesProblem } from "./intent/test-lanes"
import type { ParallelLevel } from "./intent/types"
import { parseModeFile, resolvedModeText } from "./mode"
import { parsePhaseTypeFile } from "./phases/custom"
import { BUILTIN_PHASE_TYPES, PRESET_FORM, phasesProblem, resolvePhases, type PhaseTypeEntry } from "./phases/registry"
import { ANALYSIS_DOC, ASSURANCE_DOC } from "./docpaths"
import cleanroomManifest from "../templates/bundles/cleanroom/bundle.json" with { type: "file" }
import cleanroomSurvey from "../templates/bundles/cleanroom/phases/survey.md" with { type: "file" }
import cleanroomSpecRead from "../templates/bundles/cleanroom/phases/spec-read.md" with { type: "file" }
import cleanroomAudit from "../templates/bundles/cleanroom/phases/audit.md" with { type: "file" }
import cleanroomPack from "../templates/bundles/cleanroom/intents/cleanroom.md" with { type: "file" }
import cleanroomMode from "../templates/bundles/cleanroom/modes/cleanroom.md" with { type: "file" }
import cleanroomAssuranceSeed from "../templates/bundles/cleanroom/docs/assurance.md" with { type: "file" }
import faithfulManifest from "../templates/bundles/faithful/bundle.json" with { type: "file" }
import faithfulSurvey from "../templates/bundles/faithful/phases/survey.md" with { type: "file" }
import faithfulPack from "../templates/bundles/faithful/intents/faithful.md" with { type: "file" }
import faithfulMode from "../templates/bundles/faithful/modes/faithful.md" with { type: "file" }
import faithfulLeanManifest from "../templates/bundles/faithful-lean/bundle.json" with { type: "file" }
import faithfulLeanSurvey from "../templates/bundles/faithful-lean/phases/survey.md" with { type: "file" }
import faithfulLeanPack from "../templates/bundles/faithful-lean/intents/faithful-lean.md" with { type: "file" }
import faithfulLeanMode from "../templates/bundles/faithful-lean/modes/faithful-lean.md" with { type: "file" }

const BUNDLE_MANIFEST = "bundle.json"

// A bundle as files: relative path → content. The allowed keys are
// bundle.json, phases/<type>.md, intents/<name>.md, modes/<name>.md and —
// the one document seed a bundle may carry (plans/0244 D2/D7) —
// docs/assurance.md, the assurance-table seed materialized into the target's
// docs/ tree at init (create-only; see materializeIntentBundle).
export type IntentBundleFiles = Record<string, string>

// A parsed bundle: everything materialization and stamping need. The file
// entries keep the original texts — validation parses them, materialization
// writes them verbatim.
export type IntentBundle = {
  // The bundle's name; also the pack name and, when the bundle carries a
  // mode file, the mode name.
  name: string
  // The phases value to stamp: the comma form of full type ids, never the
  // letter preset (plans/0079 §5), resolving against the builtins plus the
  // bundle's own types and containing implement.
  phases: string
  // The mode stamp: the manifest's `mode`, else the bundle's own mode file's
  // name when present, else none (the default mode stays).
  mode?: string
  // Further config stamps the manifest may carry.
  stamps: { parallel?: ParallelLevel }
  // The bundle's parsed custom phase types: the entries a caller validating
  // the stamped phases value before materialization needs beside the types
  // already on disk (init's prefix guard).
  types: PhaseTypeEntry[]
  // The materializable files (repository-relative suffix → text). docs holds
  // the target-document seeds (today: docs/assurance.md alone) — kept apart
  // from the .opencode/auto surfaces because they install differently
  // (create-only, never provenance-tracked; the seeded document is the
  // target's own data from the first edit on, P15/P5).
  files: { phases: Record<string, string>; pack?: string; mode?: string; docs?: Record<string, string> }
}

// Same naming discipline as mode and intent pack files (the shared rule the
// three surfaces keep in their own copies).
const NAME_PATTERN = /^[a-z][a-z0-9-]*$/

const SUBDIRS = ["phases", "intents", "modes"] as const

// Parse a bundle's files; throws naming the offending part, writing nothing.
// Everything the manifest claims is checked here: the name grammar, the
// comma-form phase sequence against the builtins plus the bundle's own
// types, the one-pack/one-mode rule (each named exactly like the bundle),
// and the stamp values' config shapes.
export function parseIntentBundle(files: IntentBundleFiles): IntentBundle {
  const manifestText = files[BUNDLE_MANIFEST]
  if (manifestText === undefined) throw new Error(`an intent bundle needs a ${BUNDLE_MANIFEST} manifest`)
  let raw: unknown
  try {
    raw = JSON.parse(manifestText)
  } catch (error) {
    throw new Error(`${BUNDLE_MANIFEST} is not valid JSON: ${error instanceof Error ? error.message : String(error)}`)
  }
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) throw new Error(`${BUNDLE_MANIFEST} must be a JSON object`)
  const manifest = raw as Record<string, unknown>
  // The bundle grammar's own tombstone (plans/0325 D2): the `subtask` stamp
  // retires with the config key it stamped. Refused by name ahead of the
  // unknown-field line below, so a manifest still carrying it hears the
  // retirement — a refused parse writes nothing, here and at POST /projects.
  if ("subtask" in manifest) {
    throw new Error(`${BUNDLE_MANIFEST} subtask is retired (plans/0325): whole-task sessions are the only mode — remove the stamp`)
  }
  // plans/0328 (plans/0321 B2): the `wrapup` stamp likewise — the config key
  // it stamped is retired (the wrap-up grant always renders).
  if ("wrapup" in manifest) {
    throw new Error(`${BUNDLE_MANIFEST} wrapup is retired (plans/0321 B2): the wrap-up grant always renders — remove the stamp`)
  }
  const known = ["name", "phases", "mode", "parallel"]
  const unknownFields = Object.keys(manifest).filter((key) => !known.includes(key))
  if (unknownFields.length) throw new Error(`${BUNDLE_MANIFEST} has unknown field(s) ${unknownFields.join(", ")} (available: ${known.join(", ")})`)
  const name = manifest.name
  if (typeof name !== "string" || !NAME_PATTERN.test(name)) {
    throw new Error(`${BUNDLE_MANIFEST} name must be a lowercase letter followed by letters/digits/hyphens; got ${JSON.stringify(name)}`)
  }
  // The file layout: the three subtrees beside the manifest, plus the one
  // document seed (plans/0244 D2: the assurance table docs/assurance.md —
  // exactly that path, the core's own protocol constant; a wider docs/
  // subtree waits for a second real consumer, P21).
  const layout = new Map<string, string>()
  for (const [path, text] of Object.entries(files)) {
    if (path === BUNDLE_MANIFEST) continue
    const slash = path.indexOf("/")
    if (path !== ASSURANCE_DOC && (!path.endsWith(".md") || slash === -1 || !(SUBDIRS as readonly string[]).includes(path.slice(0, slash)))) {
      throw new Error(`intent bundle file "${path}" is outside the bundle layout (allowed: ${SUBDIRS.map((sub) => `${sub}/*.md`).join(", ")} and ${ASSURANCE_DOC} beside ${BUNDLE_MANIFEST})`)
    }
    layout.set(path, text)
  }
  // Phase types: parsed through the custom-type parser, so a bundle's types
  // meet the same rules as a project's hand-dropped ones. The parsed entries
  // ride the bundle (the caller's pre-materialization checks need them).
  const phaseFiles: Record<string, string> = {}
  const custom: PhaseTypeEntry[] = []
  const types: PhaseTypeEntry[] = [...BUILTIN_PHASE_TYPES]
  for (const path of [...layout.keys()].filter((key) => key.startsWith("phases/")).sort()) {
    const type = path.slice("phases/".length, -".md".length)
    const entry = parsePhaseTypeFile(type, layout.get(path)!)
    types.push(entry)
    custom.push(entry)
    phaseFiles[type] = layout.get(path)!
  }
  // The phases value: the comma form of full type ids only (plans/0079 §5 —
  // a manifest is machine-stamped and never uses the human letter shorthand),
  // resolving against the builtins plus the bundle's own types.
  const phases = manifest.phases
  if (typeof phases !== "string" || !phases.trim()) throw new Error(`${BUNDLE_MANIFEST} phases is required (the comma form of phase type ids, e.g. "spec-read,design,implement,test,audit")`)
  if (PRESET_FORM.test(phases)) {
    throw new Error(`${BUNDLE_MANIFEST} phases "${phases}" is a letter preset; a bundle manifest uses the comma form of full type ids (plans/0079 §5), e.g. "analysis,design,implement"`)
  }
  if (resolvePhases(phases, types) === null) throw new Error(`${BUNDLE_MANIFEST} phases is invalid: ${phasesProblem(phases, types)}`)
  // The pack: exactly one, named exactly like the bundle (the config's
  // intent key selects it by that name).
  const packPaths = [...layout.keys()].filter((key) => key.startsWith("intents/"))
  if (packPaths.length !== 1) {
    throw new Error(`an intent bundle carries exactly one intent pack (intents/${name}.md, named like the bundle); found ${packPaths.length}`)
  }
  const packName = packPaths[0]!.slice("intents/".length, -".md".length)
  if (packName !== name) throw new Error(`the intent pack intents/${packName}.md must be named like the bundle ("${name}") — the config's intent key selects it by that name`)
  const pack = parseIntentFile(name, layout.get(packPaths[0]!)!)
  // The pack's nested semantic grammars judged at the parse's own moment
  // (plans/0221 D1): parseIntentFile rules the section/subsection shapes but
  // reads the guarantees and test-lanes bodies as prose — without this the
  // malformed class passed init's validate-before-write boundary and failed
  // only at every later run's preflight, after materialization. The assert
  // phase qualifiers and verify-plan-* keys validate against the builtin
  // letters plus the bundle's OWN custom types (a bundle is a self-contained
  // policy unit; the template half of guaranteesProblem stays with run
  // preflight — no library exists at this layer, the split plans/0220 D3
  // ruled). A clean pack changes nothing: both return undefined.
  const guaranteeProblem = guaranteesProblem(pack, custom.map((entry) => entry.type))
  if (guaranteeProblem !== undefined) throw new Error(guaranteeProblem)
  const laneProblem = testLanesProblem(pack)
  if (laneProblem !== undefined) throw new Error(laneProblem)
  // The assurance-table seed judges at the parse's own moment too (the 0221
  // D1 discipline, the parseAssuranceTable home): a shipped seed that does
  // parse under the landed table grammar previously materialized clean and
  // failed only at the materialized project's close gate, after init wrote
  // it. A seed that parses to no rows seeds nothing — refused the same way.
  const docs: Record<string, string> = {}
  if (layout.has(ASSURANCE_DOC)) {
    try {
      const rows = parseAssuranceTable(layout.get(ASSURANCE_DOC)!)
      if (!rows.length) throw new Error(`${ASSURANCE_DOC}: the table declares no rows`)
    } catch (error) {
      throw new Error(`the bundle's ${ASSURANCE_DOC} seed does not parse: ${error instanceof Error ? error.message : String(error)}`)
    }
    docs[ASSURANCE_DOC] = layout.get(ASSURANCE_DOC)!
  }
  // The mode: at most one, also named like the bundle.
  const modePaths = [...layout.keys()].filter((key) => key.startsWith("modes/"))
  if (modePaths.length > 1) throw new Error(`an intent bundle carries at most one mode (modes/${name}.md, named like the bundle); found ${modePaths.length}`)
  let modeStamp: string | undefined
  if (modePaths.length === 1) {
    const modeName = modePaths[0]!.slice("modes/".length, -".md".length)
    if (modeName !== name) throw new Error(`the mode modes/${modeName}.md must be named like the bundle ("${name}")`)
    parseModeFile(name, layout.get(modePaths[0]!)!)
    modeStamp = name
  }
  if (manifest.mode !== undefined) {
    if (typeof manifest.mode !== "string" || !manifest.mode.trim()) {
      throw new Error(`${BUNDLE_MANIFEST} mode must be a registered mode's name (the config's mode stamp); got ${JSON.stringify(manifest.mode)}`)
    }
    modeStamp = manifest.mode
  }
  // The further stamps: config-shaped values only.
  const stamps: IntentBundle["stamps"] = {}
  if (manifest.parallel !== undefined) {
    if (typeof manifest.parallel !== "string" || manifest.parallel === "none" || !(["low", "medium", "high"] as readonly string[]).includes(manifest.parallel)) {
      throw new Error(`${BUNDLE_MANIFEST} parallel must be low|medium|high (none is the absence of the stamp); got ${JSON.stringify(manifest.parallel)}`)
    }
    stamps.parallel = manifest.parallel as ParallelLevel
  }
  return {
    name,
    phases,
    ...(modeStamp !== undefined ? { mode: modeStamp } : {}),
    stamps,
    types: custom,
    files: {
      phases: phaseFiles,
      pack: layout.get(packPaths[0]!),
      ...(modePaths.length ? { mode: layout.get(modePaths[0]!) } : {}),
      ...(Object.keys(docs).length ? { docs } : {}),
    },
  }
}

// Write a parsed bundle's files into the target directory's
// .opencode/auto/ surfaces; returns the repository-relative paths written.
// The config stamps are the caller's (init's) to apply — materialization
// writes files only, never config. Each write is write-tmp-then-rename
// (plans/0215 D3, 0165-157 — the init-time twin of applySync's writes; a
// kill mid-in-place-write truncates a committed pack file): the tmp lives
// in .auto/ (the driver workdir whose untracked strays the ignore law
// declares never-dirt, 0141), takes its own ordinal beside the pid, and is
// chmod 0644 before the rename; parent directories are created as
// Bun.write would have created them.
// Beside the files it lands the provenance sidecar (plans/0100 D1): the
// committed record of exactly these bytes, so preflight/fix/status/sync can
// later tell current from stale from person-edited against the running
// binary's bundle. Re-running init rewrites it with the same digests.
let writeSeq = 0

// materializeIntentBundle lands the bundle's files and, beside them, the
// provenance sidecar — now carrying the selection stamp (plans/0335, 0319
// B2) when the caller names the standing mode: the one writer of the
// sidecar's selection record (init/amend both reach it through this one
// function). The mode's identity digests HERE — after the bundle's own
// files have landed and before the sidecar writes — because a
// bundle-supplied mode resolves to its landed overlay file, which does not
// exist before this function runs; the caller naming the mode alone keeps
// the "at selection" state exactly what the materialized tree now governs
// with.
export async function materializeIntentBundle(dir: string, bundle: IntentBundle, selection?: { mode: string }): Promise<string[]> {
  const written: string[] = []
  const workdir = join(dir, ".auto")
  const write = async (rel: string, text: string) => {
    const target = join(dir, rel)
    const tmp = join(workdir, `.${basename(target)}.${process.pid}.${++writeSeq}.tmp`)
    await mkdir(dirname(tmp), { recursive: true })
    await mkdir(dirname(target), { recursive: true })
    await Bun.write(tmp, text)
    await chmod(tmp, 0o644).catch(() => {})
    await rename(tmp, target)
    written.push(rel)
  }
  try {
    for (const [type, text] of Object.entries(bundle.files.phases)) {
      await write(join(".opencode", "auto", "phases", `${type}.md`), text)
    }
    if (bundle.files.pack !== undefined) await write(join(".opencode", "auto", "intents", `${bundle.name}.md`), bundle.files.pack)
    if (bundle.files.mode !== undefined) await write(join(".opencode", "auto", "modes", `${bundle.name}.md`), bundle.files.mode)
    // The document seeds (plans/0244 D2/D7): create-only, unlike every
    // .opencode/auto surface above. The assurance table is the target's own
    // living data the moment it stands — the audits cite it, the close-audit
    // rewrites its baselines — so a re-materialization (or a bundle arriving
    // at an existing project) never overwrites it: the seed births, the
    // person and their rounds own every later byte. An existing project
    // gets nothing forced (P2/P15); transcribing its last audit into rows
    // stays the person's manual act, taught in the seed's own prose.
    for (const [rel, text] of Object.entries(bundle.files.docs ?? {})) {
      if (await Bun.file(join(dir, rel)).exists()) continue
      await write(rel, text)
    }
    let selectionStamp: SelectionStamp | undefined
    if (selection !== undefined) {
      const modeText = resolvedModeText(dir, selection.mode)
      if (modeText === undefined) throw new Error(`the selected mode "${selection.mode}" resolved to no mode file`)
      selectionStamp = modeSelectionStamp(selection.mode, modeText)
    }
    await write(PROVENANCE_FILE, renderProvenanceStamp(provenanceStampOf(bundle.name, bundleFileMap(bundle), selectionStamp, bundle.mode ?? null)))
  } finally {
    // Never leave the driver workdir's directory behind (the lock's own
    // discipline): the rmdir rides only over an empty .auto, so an in-flight
    // sibling or a live run's lock keeps it standing.
    await rmdir(workdir).catch(() => {})
  }
  return written
}

// The repository-relative file map a materialization of this bundle writes
// (exactly materializeIntentBundle's set, minus the document seeds): the
// detection and sync callers resolve the running bundle by name and hand
// this map to the provenance comparison. Forward-slash keys on purpose —
// they live in the committed sidecar, where node:path's separator would not
// stay portable. The docs seeds stay out deliberately (plans/0244 D7): the
// sidecar covers the tool-owned .opencode/auto surfaces sync may refresh;
// the assurance table is born as the bundle's bytes but is the target's own
// data from the first edit on — a provenance delta on it would teach sync
// to revert the person's audits and baselines, the one write this surface
// must never make.
export function bundleFileMap(bundle: IntentBundle): Record<string, string> {
  const files: Record<string, string> = {}
  for (const [type, text] of Object.entries(bundle.files.phases)) {
    files[[".opencode", "auto", "phases", `${type}.md`].join("/")] = text
  }
  if (bundle.files.pack !== undefined) files[[".opencode", "auto", "intents", `${bundle.name}.md`].join("/")] = bundle.files.pack
  if (bundle.files.mode !== undefined) files[[".opencode", "auto", "modes", `${bundle.name}.md`].join("/")] = bundle.files.mode
  return files
}

// The detection orchestration (plans/0100 D3): read the sidecar, resolve the
// running binary's bundle by the stamp's name, compare. undefined when there
// is no sidecar (a hand-written pack is person-owned by construction), the
// sidecar does not parse (the unstamped floor — never a failure), or the
// bundle no longer resolves (a directory bundle that went missing has
// nothing to compare against). Never throws; the pure comparison and the
// message formatters live in src/provenance.ts.
export async function provenanceComparison(dir: string): Promise<ProvenanceComparison | undefined> {
  const stamp = await readBundleProvenance(dir)
  if (stamp === undefined) return undefined
  const files = await resolveIntentBundle(stamp.bundle)
  if (files === undefined) return undefined
  const binary = bundleFileMap(parseIntentBundle(files))
  const disk: Record<string, string> = {}
  for (const path of Object.keys(stamp.files)) {
    const onDisk = await Bun.file(join(dir, path)).text().catch(() => undefined)
    if (onDisk !== undefined) disk[path] = onDisk
  }
  return compareProvenance(stamp, disk, binary)
}

// The selection drift's read side (plans/0319 Stage B3, plans/0336): the
// sidecar's selection compared against the running binary's own built-ins —
// the rows name which one changed since it was selected. Empty on every
// floor: no sidecar, an unparsable one, a bundle the binary no longer
// resolves, or a pre-0335 stamp with no selection. Detection state only
// (P8) — status renders the changed rows, sync remains the upgrade act.
export async function selectionDrift(dir: string): Promise<SelectionDriftRow[]> {
  const stamp = await readBundleProvenance(dir)
  if (stamp === undefined) return []
  const files = await resolveIntentBundle(stamp.bundle)
  const binary = files !== undefined ? bundleFileMap(parseIntentBundle(files)) : undefined
  const modeText = stamp.selection !== undefined ? resolvedModeText(dir, stamp.selection.mode) : undefined
  return selectionDriftRows(stamp, { ...(binary !== undefined ? { bundleFiles: binary } : {}), ...(modeText !== undefined ? { modeText } : {}) })
}

// The built-in bundles (the load.ts pattern: a shipped bundle = one directory
// under templates/bundles/ + one table entry; the files embed at compile time
// via `with { type: "file" }` — the only way the compiled binary sees them —
// and read lazily on first resolve). The shipped cleanroom bundle (0079 §1.1's
// validating instance) is the Clean-Room Redesign protocol: survey (the
// sizing-and-forks front phase with the human clarification gate, plans/0081
// D14), spec-read and audit custom types around the builtin
// design/implement/test flow, the
// cleanroom pack (the repair duties the bounded repair loop consumes as
// content), and the cleanroom mode carrying the clean-room boundary. Beside
// it the intent family's other two postures (0080 §6), both on the builtin
// admtv skeleton plus one custom type each — the survey (0081 D14) leading
// the phase list: faithful (behavior and structure: the reference is the
// primary input, parity is the bar) and faithful-lean (external behavior
// exactly, internals free, legacy debt deliberately shed).
let builtinTable: Record<string, IntentBundleFiles> | undefined
function builtinBundles(): Record<string, IntentBundleFiles> {
  if (!builtinTable) {
    builtinTable = {
      cleanroom: {
        "bundle.json": readFileSync(cleanroomManifest, "utf8"),
        "phases/survey.md": readFileSync(cleanroomSurvey, "utf8"),
        "phases/spec-read.md": readFileSync(cleanroomSpecRead, "utf8"),
        "phases/audit.md": readFileSync(cleanroomAudit, "utf8"),
        "intents/cleanroom.md": readFileSync(cleanroomPack, "utf8"),
        "modes/cleanroom.md": readFileSync(cleanroomMode, "utf8"),
        // The assurance-table seed (plans/0244 D2/D7): the eight standing
        // audit dimensions as rows, installed create-only into the target's
        // docs/assurance.md — the due set the re-keyed audit duty plans
        // against, and the cover-set gate's row vocabulary.
        "docs/assurance.md": readFileSync(cleanroomAssuranceSeed, "utf8"),
      },
      faithful: {
        "bundle.json": readFileSync(faithfulManifest, "utf8"),
        "phases/survey.md": readFileSync(faithfulSurvey, "utf8"),
        "intents/faithful.md": readFileSync(faithfulPack, "utf8"),
        "modes/faithful.md": readFileSync(faithfulMode, "utf8"),
      },
      "faithful-lean": {
        "bundle.json": readFileSync(faithfulLeanManifest, "utf8"),
        "phases/survey.md": readFileSync(faithfulLeanSurvey, "utf8"),
        "intents/faithful-lean.md": readFileSync(faithfulLeanPack, "utf8"),
        "modes/faithful-lean.md": readFileSync(faithfulLeanMode, "utf8"),
      },
    }
  }
  return builtinTable
}

// The shell registrations (the registerTemplate pattern): a shell ships
// bundles in-process; registering a name again replaces it, and a
// registration shadows the same-named built-in (registered > built-in, the
// template library's precedence).
const registered = new Map<string, IntentBundleFiles>()

export function registerIntentBundle(name: string, files: IntentBundleFiles): void {
  if (!name.trim() || name.includes("\n")) throw new Error("a registered intent bundle needs a non-empty one-line name")
  registered.set(name, { ...files })
}

// The names a request may select a bundle by — the built-ins beside the
// registrations: tests assert the table, and the daemon's staged creation
// reads it to tell a bundle's name from a plain pack's, by name and never a
// directory (plans/0324 D3). The shells register, resolveIntentBundle
// consumes.
export function registeredIntentBundles(): string[] {
  return [...new Set([...Object.keys(builtinBundles()), ...registered.keys()])].sort()
}

export async function readBundleProvenance(dir: string): Promise<ProvenanceStamp | undefined> {
  return parseProvenanceStamp(await Bun.file(join(dir, PROVENANCE_FILE)).text().catch(() => ""))
}

type BundleMode = Pick<IntentBundle, "name" | "mode">

export function bundleForIntent(intent: string | undefined): IntentBundle | undefined {
  const files = intent === undefined ? undefined : namedBundleFiles(intent)
  return files === undefined ? undefined : parseIntentBundle(files)
}

// The selected pack uses its materialized bundle's recommendation. Older
// sidecars can only resolve it through the named registry.
export function bundleModeForIntent(intent: string | undefined, stamp?: ProvenanceStamp): BundleMode | undefined {
  if (intent === undefined) return undefined
  if (stamp?.bundle === intent && stamp.bundleMode !== undefined) return { name: intent, mode: stamp.bundleMode ?? undefined }
  return bundleForIntent(intent)
}

// The bundle's stamp is the expected selection, including manifest overrides.
// A bundle that makes no mode selection has no mismatch to report.
export function bundleModeNotice(
  bundle: BundleMode | undefined,
  mode: string | undefined,
  selection: string,
  remedy: (expected: string) => string,
): string | undefined {
  if (bundle?.mode === undefined || mode === undefined || mode === bundle.mode) return undefined
  return `⚠ mixed composition: ${selection} selects mode "${mode}" and intent bundle "${bundle.name}" selects "${bundle.mode}". ${remedy(bundle.mode)}`
}

export function standingBundleModeRemedy(phases: string, expected: string): string {
  return phases === "m"
    ? "Choose an intent that fits the standing mode. The standing mode is set at init."
    : `To use the bundle's mode in the next round, set \`mode ${expected}\` on its roadmap line in ${ANALYSIS_DOC}.`
}

// Resolve a bundle source: a registered name (shell-shipped, or shadowing a
// built-in), a built-in bundle name, or a directory holding bundle.json (its
// phases/ intents/ modes/ subtrees read in). undefined = the source names no
// bundle (the value is a plain pack name instead).
export async function resolveIntentBundle(source: string): Promise<IntentBundleFiles | undefined> {
  const files = namedBundleFiles(source)
  if (files !== undefined) return { ...files }
  return readBundleDirectory(source)
}

function namedBundleFiles(name: string): IntentBundleFiles | undefined {
  const builtins = builtinBundles()
  return registered.get(name) ?? (Object.hasOwn(builtins, name) ? builtins[name] : undefined)
}

async function readBundleDirectory(path: string): Promise<IntentBundleFiles | undefined> {
  const manifest = await Bun.file(join(path, BUNDLE_MANIFEST)).text().catch(() => undefined)
  if (manifest === undefined) return undefined
  const files: IntentBundleFiles = { [BUNDLE_MANIFEST]: manifest }
  for (const sub of SUBDIRS) {
    const dir = join(path, sub)
    let names: string[]
    try {
      names = Array.from(await readdir(dir))
    } catch (error) {
      const code = error instanceof Error && "code" in error ? String(error.code) : ""
      if (code === "ENOENT" || code === "ENOTDIR") continue
      throw error
    }
    for (const name of names.sort()) {
      if (!name.endsWith(".md")) throw new Error(`the intent bundle's ${sub}/ holds a non-markdown file "${name}"`)
      files[`${sub}/${name}`] = await Bun.file(join(dir, name)).text()
    }
  }
  // The one document seed (plans/0244 D2): read when present, never scanned.
  const seed = await Bun.file(join(path, ASSURANCE_DOC)).text().catch(() => undefined)
  if (seed !== undefined) files[ASSURANCE_DOC] = seed
  return files
}
