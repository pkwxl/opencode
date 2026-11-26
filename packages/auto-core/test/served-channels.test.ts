// The served-channel ratchet (plans/0318): every line the core serves that
// names a driver channel renders through the shell seam — `surfaceOf()`'s
// renderers and `advanceChannel` — so no served line teaches a command the
// serving shell refuses (plans/0193 D3's letter, plans/0283's re-key).
//
// Why a ratchet: the core suite runs under the default profile, where the
// seam renders the historical `<bin> <command> <dir>` wording byte-for-byte
// — so a pin there cannot tell a seam-routed line from a hand-built one.
// That is how 0283's "no served line teaches a dead command" stood with
// some forty lines still hard-coding the retired channels. This suite holds
// the family two ways: a source scan that flags every hand-built channel
// outside the seam (each survivor a conscious, shrinking table row), and
// pins under a service shell's profile — the profile under which the
// defect shows — for the lines cheap to render.
import { describe, expect, test } from "bun:test"
import { readdir } from "node:fs/promises"
import { join } from "node:path"
import { advanceChannel, setShellProfile, surfaceOf } from "../src/shell"
import { analysisAwaitingLines, analysisHeldLines, analysisOpenedLines } from "../src/plan"
import { routePhase } from "../src/phases"
import { withDirFactory } from "./fixtures/dir"

const withDir = withDirFactory("auto-served-")

// A service shell's surface, in the shape packages/auto-server's profile
// carries (the fields this suite renders through, never the shell itself):
// every channel an HTTP operation or the executor protocol, no subcommand.
const SERVER_SURFACE = {
  run: () => "the executor protocol (POST /projects/<p>/executor/claim — execute grants)",
  plan: () => "the plan operation (POST /projects/<p>/plan)",
  transfer: () => "the transfer operation (POST /projects/<p>/transfer)",
  tasks: () => "the task-add operation (POST /projects/<p>/tasks)",
  clarify: () => "the clarify operation (POST /projects/<p>/clarify)",
}
// The default profile restored after every flip (shell.test.ts's restore).
const RESTORE = { program: "opencode-auto run", bin: "opencode-auto", surface: undefined }

async function underServer(fn: () => void | Promise<void>): Promise<void> {
  setShellProfile({ program: "opencode-auto-server", bin: "opencode-auto-server", surface: SERVER_SURFACE })
  try {
    await fn()
  } finally {
    setShellProfile(RESTORE)
  }
}

// —— The source scan ——

// The retired channels (plans/0283's CLI tombstones): no shell serves them
// as a subcommand; each is the seam's to render.
const CHANNEL = "(?:run|plan|transfer|clarify)"
// Only string content is judged: template literals and quoted strings
// (escaped quotes and backticks included).
const STRING = /`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g
const shape = (source: string) => new RegExp(source, "g")
// The measured shapes a hand-built channel takes in the core's source. A
// scan, not a parser: each shape is one the 0318 census found.
const SHAPES: { name: string; pattern: RegExp }[] = [
  // `${bin} run` / `${shellProfile().bin} transfer` — the command spelled
  // after a bin interpolation.
  { name: "bin-command", pattern: shape(`\\$\\{[^{}]*\\b(?:bin|program)\\b[^{}]*\\}\\s+${CHANNEL}\\b`) },
  // `${bin} ${advance}` — the command held in a variable.
  { name: "bin-variable", pattern: shape(`\\$\\{[^{}]*\\b(?:bin|program)\\b[^{}]*\\}\\s*\\$\\{`) },
  // `${bin}-server transfer` — the server binary's retired subcommand.
  { name: "bin-suffix", pattern: shape(`\\$\\{[^{}]*\\b(?:bin|program)\\b[^{}]*\\}-[a-z]+`) },
  // `opencode-auto run <path>` — the command spelled as a literal.
  { name: "literal-command", pattern: shape(`\\bopencode-auto(?:-server)? ${CHANNEL}\\b`) },
  // `run`, `plan --new-task`, `transfer <dir>` — the backticked command,
  // raw or backslash-escaped inside a template literal.
  { name: "backtick-command", pattern: shape("\\\\?`" + CHANNEL + "(?: --?[A-Za-z<>_-]+(?: <[A-Za-z<>-]+>)?| <(?:dir|path|directory)>)*\\\\?`") },
  // "run executes", "plan plans" — the bare command as a sentence's subject.
  { name: "bare-subject", pattern: shape(`(?<![\\w\`./@-])${CHANNEL} (?:executes?|resumes|continues|dispatches|plans|refuses)\\b`) },
]

/** The hand-built channel shapes one source line's string content carries. */
function channelMentions(line: string): string[] {
  const found: string[] = []
  for (const segment of line.match(STRING) ?? []) {
    for (const { name, pattern } of SHAPES) for (const match of segment.matchAll(pattern)) found.push(`${name}: ${match[0]}`)
  }
  return found
}

// The deliberate survivors, each with the home that owes it its fix. The
// table only shrinks: a row is deleted when its home lands, and a row that
// matches no line any more fails the scan (a stale row is drift too). The
// mention count pins each survivor's size — a new retired channel on an
// allowed line fails rather than riding the allowance.
const DEFERRED: { file: string; needle: string; mentions: number; home: string }[] = [
  // The AGENTS.md block's preparation guidance — the push-era working
  // model (the driver inlines the session prompt, `run` executes one
  // session per unit). Substituting channel names leaves the model false;
  // its re-authoring to the pull model is its own ruling.
  { file: "src/agents-block.ts", needle: "const DRIVER_PRIMER = ", mentions: 10, home: "the AGENTS.md block's working model" },
  { file: "src/agents-block.ts", needle: "Current state — project analysis (before round R-01 exists)", mentions: 3, home: "the AGENTS.md block's working model" },
  { file: "src/agents-block.ts", needle: "Current state — round ${round} preparation (the round-start gate, an open round)", mentions: 2, home: "the AGENTS.md block's working model" },
  { file: "src/agents-block.ts", needle: "installs verbatim at the next `transfer`", mentions: 1, home: "the AGENTS.md block's working model" },
  { file: "src/agents-block.ts", needle: "and run `plan` again", mentions: 1, home: "the AGENTS.md block's working model" },
  { file: "src/agents-block.ts", needle: "and run `transfer` again", mentions: 3, home: "the AGENTS.md block's working model" },
  { file: "src/agents-block.ts", needle: "the formulation unit \\`transfer\\` constructs and \\`plan\\` dispatches", mentions: 2, home: "the AGENTS.md block's working model" },
  { file: "src/agents-block.ts", needle: "run `plan` — the planning session consumes it", mentions: 1, home: "the AGENTS.md block's working model" },
  { file: "src/agents-block.ts", needle: "run `transfer` — it reads the input as written", mentions: 3, home: "the AGENTS.md block's working model" },
  // The person-proxy brief's dirty-tree row: it describes the push run's
  // resume mechanic (0149's start-gate exemption), which the executor
  // admission replaced with the in-flight wait and the clean-tree block.
  { file: "src/driver-helper.ts", needle: "run resumes it, and its close commits", mentions: 1, home: "the person-proxy brief's working model" },
  { file: "src/driver-helper.ts", needle: "no manual git work needed, run continues it", mentions: 1, home: "the person-proxy brief's working model" },
  // The planning prompt's width sentence — "this run" is the push run.
  { file: "src/prompt-plan.ts", needle: "This run executes with up to", mentions: 1, home: "the planning prompt's working model" },
  // The standalone work-order routes: unreachable since plans/0283 retired
  // their command and no daemon operation carries them.
  { file: "src/work-order.ts", needle: "then re-run: ${bin} plan ${dir} --adopt", mentions: 1, home: "the work-order module's retirement (the demolition track)" },
  { file: "src/work-order.ts", needle: "then continue with ${bin} run;", mentions: 1, home: "the work-order module's retirement (the demolition track)" },
  { file: "src/work-order.ts", needle: "next: continue with ${bin} run ${dir}", mentions: 2, home: "the work-order module's retirement (the demolition track)" },
  // The seam itself: its renderer builds `<bin> <command>` from the
  // channel name — the one home — and the profile's `program` field (no
  // reader since the session layer died; plans/0318's residual) carries the
  // historical default.
  { file: "src/shell.ts", needle: "const render = (command: string)", mentions: 1, home: "the seam's own renderer" },
  { file: "src/shell.ts", needle: 'program: "opencode-auto run"', mentions: 1, home: "the dead profile field's retirement (the stage-6 residue)" },
]

async function srcFiles(dir: string): Promise<string[]> {
  const out: string[] = []
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...(await srcFiles(path)))
    else if (entry.name.endsWith(".ts") && !entry.name.endsWith(".d.ts")) out.push(path)
  }
  return out.sort()
}

describe("the served-channel ratchet (plans/0318)", () => {
  test("the scan bites: every hand-built shape is flagged, the seam's renderings are not", () => {
    expect(channelMentions('const a = `next: ${bin} run ${dir}`')).toEqual(["bin-command: ${bin} run"])
    expect(channelMentions('const a = `next: ${shellProfile().bin} clarify ${dir}`')).toEqual(["bin-command: ${shellProfile().bin} clarify"])
    expect(channelMentions("const a = `${bin} ${advance} ${dir}`")).toEqual(["bin-variable: ${bin} ${"])
    expect(channelMentions("const a = `the next ${bin}-server transfer`")).toEqual(["bin-suffix: ${bin}-server"])
    expect(channelMentions('const a = "run it with opencode-auto run <path>"')).toEqual(["literal-command: opencode-auto run"])
    expect(channelMentions("const a = \"Added by `plan --new-task`\"")).toEqual(["backtick-command: `plan --new-task`"])
    expect(channelMentions("const a = `execute the unit with \\`run\\``")).toEqual(["backtick-command: \\`run\\`"])
    expect(channelMentions('const a = "(`run` executes; the boundary follows)"')).toEqual(["backtick-command: `run`"])
    expect(channelMentions('const a = "m — the manual single phase (plan plans, run executes)"')).toEqual(["bare-subject: plan plans", "bare-subject: run executes"])
    // Not channel teachings: the seam's own renderings, the operations'
    // names as nouns, a commit title, a live command.
    expect(channelMentions('const a = `next: ${surfaceOf().run(dir)} to continue`')).toEqual([])
    expect(channelMentions("const a = `the next act, ${advanceMention}, opens`")).toEqual([])
    expect(channelMentions("const a = `the next transfer operation re-derives the tail`")).toEqual([])
    expect(channelMentions("const a = `PLAN clarify (${ANALYSIS_DOC})`")).toEqual([])
    expect(channelMentions("const a = `next: ${bin} close <ref> ${dir}`")).toEqual([])
    expect(channelMentions("const a = `run ${surface.plan(dir)} to establish the round`")).toEqual([])
  })

  test("no core line builds a retired channel by hand outside the deferred table, and every table row still matches", async () => {
    const root = join(import.meta.dir, "..", "src")
    const stray: string[] = []
    const matched = new Set<number>()
    for (const file of await srcFiles(root)) {
      const rel = join("src", file.slice(root.length + 1))
      const text = await Bun.file(file).text()
      for (const [index, line] of text.split("\n").entries()) {
        const stripped = line.trimStart()
        if (stripped.startsWith("//") || stripped.startsWith("*") || stripped.startsWith("/*")) continue
        const mentions = channelMentions(line)
        if (mentions.length === 0) continue
        const rows = DEFERRED.map((row, at) => ({ row, at })).filter(({ row }) => row.file === rel && line.includes(row.needle))
        if (rows.length !== 1) {
          stray.push(`${rel}:${index + 1} — ${mentions.length} hand-built channel(s), ${rows.length} table rows: ${mentions.join(" | ")}`)
          continue
        }
        matched.add(rows[0]!.at)
        if (rows[0]!.row.mentions !== mentions.length) stray.push(`${rel}:${index + 1} — the table holds ${rows[0]!.row.mentions} mention(s), the line carries ${mentions.length}: ${mentions.join(" | ")}`)
      }
    }
    expect(stray.join("\n")).toBe("")
    const stale = DEFERRED.filter((_row, at) => !matched.has(at)).map((row) => `${row.file} — "${row.needle}"`)
    expect(stale.join("\n")).toBe("")
  })
})

// —— The lines under a service shell's profile ——

describe("the seam: the clarify channel and the advance channel (plans/0318)", () => {
  test("the default renders the historical CLI wording — the core suite's floor", () => {
    const surface = surfaceOf()
    expect(surface.clarify("/tmp/proj")).toBe("opencode-auto clarify /tmp/proj")
    expect(surface.clarify()).toBe("opencode-auto clarify")
    expect(advanceChannel("m")).toBe("opencode-auto plan")
    expect(advanceChannel("m", "/tmp/proj")).toBe("opencode-auto plan /tmp/proj")
    expect(advanceChannel("am", "/tmp/proj")).toBe("opencode-auto transfer /tmp/proj")
  })

  test("a service shell's profile renders every channel as its operation; the mode split rides the seam", async () => {
    await underServer(() => {
      const surface = surfaceOf()
      expect(surface.clarify("/tmp/proj")).toBe("the clarify operation (POST /projects/<p>/clarify)")
      expect(surface.clarify()).toBe("the clarify operation (POST /projects/<p>/clarify)")
      expect(advanceChannel("m", "/tmp/proj")).toBe("the plan operation (POST /projects/<p>/plan)")
      expect(advanceChannel("mt", "/tmp/proj")).toBe("the transfer operation (POST /projects/<p>/transfer)")
    })
  })

  test("the analysis release lines name the clarify operation and the mode's advance — never `<bin> clarify <dir>`", async () => {
    const dir = "/tmp/proj"
    await underServer(() => {
      const opened = analysisOpenedLines(dir, "transfer").join("\n")
      expect(opened).toContain("then release it: the clarify operation (POST /projects/<p>/clarify) writes the `Clarified: yes` line and commits it")
      expect(opened).toContain("and re-run: the transfer operation (POST /projects/<p>/transfer) — the approved brief is installed")
      const awaiting = analysisAwaitingLines(dir, "plan", 1).join("\n")
      expect(awaiting).toContain("then release it — the clarify operation (POST /projects/<p>/clarify) writes the `Clarified: yes` line")
      expect(awaiting).toContain("then re-run: the plan operation (POST /projects/<p>/plan) — the approved")
      expect(awaiting).toContain("resolve its 1 open Fork: line(s)")
      const held = analysisHeldLines(dir, "transfer", ["a problem"]).join("\n")
      expect(held).toContain("commit, then re-run: the transfer operation (POST /projects/<p>/transfer)")
      for (const lines of [opened, awaiting, held]) {
        expect(lines).not.toContain("opencode-auto-server clarify")
        expect(lines).not.toContain("opencode-auto-server transfer")
        expect(lines).not.toContain("opencode-auto-server plan")
      }
    })
  })

  test("the phase router's missing-index refusal names the caller's rendered advance, never a command built from the bin", async () => {
    await withDir(async (dir) => {
      await underServer(async () => {
        const missing = await routePhase(dir, { loadPlan: async () => ({ tasks: [] }), advance: advanceChannel("m") })
        expect(missing.type).toBe("blocked")
        if (missing.type === "blocked") {
          expect(missing.reason).toContain("phase index docs/R-01/phases.md is missing; establish the round with the plan operation (POST /projects/<p>/plan) first")
          expect(missing.reason).not.toContain("opencode-auto-server")
        }
        const phased = await routePhase(dir, { loadPlan: async () => ({ tasks: [] }), advance: advanceChannel("mt") })
        if (phased.type === "blocked") expect(phased.reason).toContain("establish the round with the transfer operation (POST /projects/<p>/transfer) first")
      })
    })
  })
})
