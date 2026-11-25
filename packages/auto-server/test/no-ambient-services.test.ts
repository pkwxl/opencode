// The core boundary, shell side — one rule, one home:
//
// The specifier-only rule (auto-core plans/0196 D3, finding 0165-174): a
// shell reaches the core through the package specifier alone — no relative
// import may escape this package into any sibling (the core, another
// shell, the repo root). The exports map is the declared seam, and it
// cannot see relative imports (0196's probe: they resolve straight past
// it), so the route rule lives here, where the boundary's shell side is
// visible. The exports question itself is RULED OPEN by 0196 D1 (`./*`
// stays, pinned core-side in the import-direction suite); this guard holds
// this shell's side of it.
// (The suite's other half — the ambient-holder boundary of plans/0194, the
// scan over `@opencode-ai/auto-core/services` — retired with plans/0317: its
// subject module is gone from the core.)
import { describe, expect, test } from "bun:test"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"

// A relative specifier named in an import (static `from "…"`, dynamic
// `import("…")`) — the only forms that can carry a reach-around.
const RELATIVE_SPECIFIER = /(?:from\s*|import\(\s*)["'](\.{1,2}\/[^"']+)["']/g

// Every .ts file under this package's src/ and test/, package-relative.
function pkgFiles(): string[] {
  const pkg = join(import.meta.dir, "..")
  const files: string[] = []
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir).sort()) {
      const p = join(dir, name)
      if (statSync(p).isDirectory()) walk(p)
      else if (name.endsWith(".ts")) files.push(relative(pkg, p).replaceAll("\\", "/"))
    }
  }
  for (const sub of ["src", "test"]) walk(join(pkg, sub))
  return files
}

// Pure: the relative specifiers of each entry whose resolved path leaves the
// package root — the reach-around shapes (0196 D3).
function escapeImports(entries: Array<{ file: string; text: string }>, pkgRoot: string): string[] {
  const hits: string[] = []
  for (const e of entries) {
    for (const m of e.text.matchAll(RELATIVE_SPECIFIER)) {
      const resolved = resolve(pkgRoot, dirname(e.file), m[1]!)
      if (!resolved.startsWith(pkgRoot + "/")) hits.push(`${e.file}: ${m[1]}`)
    }
  }
  return hits
}

describe("the specifier-only boundary (auto-core plans/0196 D3)", () => {
  // The one file the real-sources scan must skip: this suite itself — its
  // bite rows below quote the violation shapes as data, and a scanner that
  // flags its own examples would force the examples out of the suite.
  const SELF = "test/no-ambient-services.test.ts"

  test("no src or test file reaches outside this package by a relative import", () => {
    const pkgRoot = resolve(import.meta.dir, "..")
    const files = pkgFiles().filter((f) => f !== SELF)
    // The scan reads real sources: both planes are present, never a vacuous
    // pass (measured at 0196: no escape exists — this guard holds it so).
    expect(files).toContain("src/worker.ts")
    expect(files.some((f) => f.startsWith("test/"))).toBe(true)
    const hits = escapeImports(files.map((file) => ({ file, text: readFileSync(join(pkgRoot, file), "utf8") })), pkgRoot)
    expect(hits.join("\n")).toBe("")
  })

  test("the scan bites: every relative-escape shape flagged, in-package and bare paths not", () => {
    const pkgRoot = "/pkg"
    // The reach-around into the core — static, from the transport module…
    expect(escapeImports([{ file: "src/worker.ts", text: `import { unitViolations } from "../../auto-core/src/git"` }], pkgRoot)).toEqual(["src/worker.ts: ../../auto-core/src/git"])
    // …and dynamic, from a test (the two shapes a map cannot see)…
    expect(escapeImports([{ file: "test/ws-protocol.test.ts", text: `const core = await import("../../auto-core/src/tasks")` }], pkgRoot)).toEqual(["test/ws-protocol.test.ts: ../../auto-core/src/tasks"])
    // …while relative paths staying inside the package are legitimate…
    expect(escapeImports([{ file: "test/worker.test.ts", text: `import { x } from "../src/worker"` }], pkgRoot)).toEqual([])
    expect(escapeImports([{ file: "src/web/client.ts", text: `import { y } from "../request"` }], pkgRoot)).toEqual([])
    // …and the package specifier is the sanctioned route, not a violation…
    expect(escapeImports([{ file: "src/worker-interactive.ts", text: `import { requestControl } from "@opencode-ai/auto-core/interactive"` }], pkgRoot)).toEqual([])
    // …and prose without a quoted relative specifier after from/import( is
    // not an import (headers may teach the rule they enforce).
    expect(escapeImports([{ file: "src/worker-interactive.ts", text: `// reach the core only through @opencode-ai/auto-core/* — never a relative path out` }], pkgRoot)).toEqual([])
  })
})
