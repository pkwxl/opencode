import { afterEach, expect, test } from "bun:test"
import { createHash, randomUUID } from "node:crypto"
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { parseIntentBundle, registerIntentBundle, resolveIntentBundle, type IntentBundleFiles } from "@opencode-ai/auto-core/bundle"
import { CONFIG_FILE } from "@opencode-ai/auto-core/config"
import { git } from "@opencode-ai/auto-core/git"
import { PROVENANCE_FILE } from "@opencode-ai/auto-core/provenance"
import { startDaemon } from "../src/daemon"
import { openProjectCreation } from "../src/project-creation"
import { OP_DEFINITIONS } from "../src/ops"
import { applyServerProfile } from "../src/profile"
import { DaemonStore } from "../src/store"

const fixtures: string[] = []
afterEach(() => {
  for (const dir of fixtures.splice(0)) rmSync(dir, { recursive: true, force: true })
})

function fixture() {
  const path = mkdtempSync(join(tmpdir(), "open-project-"))
  fixtures.push(path)
  const root = join(path, "root")
  mkdirSync(root, { mode: 0o700 })
  return { root, store: new DaemonStore(join(path, "store")), path }
}

const linuxTest = process.platform === "linux" ? test : test.skip

// The two creation requests the recovery loop runs over: the plain one, and
// one selecting a bundle by name (plans/0324 D3) — the record holds the
// config alone, so every retry re-resolves the bundle and the wiped stage
// re-materializes it.
const REQUESTS = [
  ["the plain request", {}],
  ["a bundle-selected request", { intent: "cleanroom" }],
] as const

for (const [label, config] of REQUESTS) {
  for (const point of ["booked", "directory", "partial-init", "initialized", "published", "registered"]) {
    linuxTest(`recovers open creation after the process dies at ${point} (${label})`, async () => {
      const { root, store } = fixture()
      const creationSource = new URL("../src/project-creation.ts", import.meta.url).href
      const profileSource = new URL("../src/profile.ts", import.meta.url).href
      const storeSource = new URL("../src/store.ts", import.meta.url).href
      const child = Bun.spawn([process.execPath, "-e", `
        import { join } from "node:path";
        import { readdirSync, writeFileSync } from "node:fs";
        import { openProjectCreation } from ${JSON.stringify(creationSource)};
        import { applyServerProfile } from ${JSON.stringify(profileSource)};
        import { DaemonStore } from ${JSON.stringify(storeSource)};
        const [root, dataDir, point, config] = process.argv.slice(1);
        applyServerProfile();
        const creation = openProjectCreation(new DaemonStore(dataDir), (current) => {
          if (current === "directory" && point === "partial-init") {
            const stage = readdirSync(root).find((name) => name.startsWith(".auto-create-"));
            writeFileSync(join(root, stage, "AGENTS.md"), "Interrupted init");
            process.kill(process.pid, "SIGKILL");
          }
          if (current === point) process.kill(process.pid, "SIGKILL");
        });
        const result = await creation.request("owner", { directory: join(root, "widget"), config: JSON.parse(config) });
        console.error(JSON.stringify(result));
        await creation.close();
      `, root, store.dataDir, point, JSON.stringify(config)], { stderr: "pipe", stdout: "ignore" })
      await child.exited
      expect({ signal: child.signalCode, stderr: await new Response(child.stderr).text() }).toEqual({ signal: "SIGKILL", stderr: "" })

      const directory = join(root, "widget")
      expect(store.listProjects()).toHaveLength(point === "registered" ? 1 : 0)
      expect(existsSync(directory)).toBe(point === "published" || point === "registered")
      applyServerProfile()
      const creation = openProjectCreation(store)
      try {
        expect(await creation.request("intruder", { directory })).toMatchObject({ status: 409 })
        expect(await creation.request("owner", { directory, config: { treeLanes: "on" } })).toMatchObject({ status: 409 })
        const result = await creation.request("owner", { directory, config })
        expect(result).toMatchObject({ status: 200, body: { project: { name: "widget", directory } } })
        expect(await creation.request("owner", { directory, config })).toEqual(result)
        expect(store.listProjects()).toHaveLength(1)
        expect(readdirSync(root)).toEqual(["widget"])
        // plans/0325 D2 and plans/0328: the creation adds no floor of its own
        // — a created project's config carries none of the retired keys.
        const created = await Bun.file(join(directory, CONFIG_FILE)).json()
        expect(created).toMatchObject({ ...config })
        for (const key of ["subtask", "testByDriver", "handoverTest", "acceptanceGate", "contextLimit", "idleTime", "idleMax", "autoNumber", "wrapup", "lanes", "agent"]) {
          expect(created, key).not.toHaveProperty(key)
        }
        expect(existsSync(join(directory, ".opencode/auto/intents/cleanroom.md"))).toBe("intent" in config)
        expect(existsSync(join(directory, ".git"))).toBe(true)
        expect(await Bun.file(join(directory, "AGENTS.md")).text()).not.toContain("Interrupted init")
      } finally {
        await creation.close()
      }
    })
  }
}

// plans/0325, "An in-flight creation at the upgrade": every record the
// pre-0325 daemon booked holds the creation floor it added under the
// request's own config — `subtask: "off"`, a key since retired. Read as it
// stands, the retry of the same request computes another config and answers
// the 409 whose remedy can never succeed, the name and its stage owned by a
// record nothing clears. The read drops that member alone: the record is the
// request's again, takes the request's config and saves it, and the creation
// goes on — a `booked` record through the whole staged init, an
// `initialized` one publishing its stage as it stands (its config.json
// keeping a stored copy the loader ignores).
linuxTest("a ledger record the pre-0325 daemon booked — config carrying the retired `subtask: \"off\"` floor — is adopted by the retry of its request (plans/0325)", async () => {
  const { root, store } = fixture()
  const ledger = join(store.dataDir, "project-creation")
  mkdirSync(ledger, { recursive: true, mode: 0o700 })
  const rootInfo = statSync(root, { bigint: true })
  const identityOf = (dir: string) => {
    const info = statSync(dir, { bigint: true })
    return { dev: String(info.dev), ino: String(info.ino) }
  }
  const recordPath = (name: string) => join(ledger, `${createHash("sha256").update(join(root, name)).digest("hex").slice(0, 24)}-${name}.json`)
  const recordOf = (name: string, config: string, stage: string, extra: Record<string, unknown> = {}) => ({
    root: { dev: String(rootInfo.dev), ino: String(rootInfo.ino) },
    directory: join(root, name),
    owner: "owner",
    config,
    stage,
    ...extra,
  })
  const readRecord = (name: string) => JSON.parse(readFileSync(recordPath(name), "utf8")) as { config: string }
  // The old daemon's shape at its two open checkpoints: `booked` (the stage
  // named, not yet made) and `initialized` (the stage holding a finished
  // init, its config.json still carrying the floor).
  const bookedStage = `.auto-create-${randomUUID()}`
  writeFileSync(recordPath("booked"), JSON.stringify(recordOf("booked", '{"subtask":"off"}', bookedStage)), { mode: 0o600 })
  const staged = join(root, "staged")
  const stagedDir = `.auto-create-${randomUUID()}`
  mkdirSync(join(root, stagedDir), { mode: 0o700 })
  chmodSync(join(root, stagedDir), 0o700)
  mkdirSync(join(root, stagedDir, ".opencode", "auto"), { recursive: true })
  writeFileSync(join(root, stagedDir, ".opencode", "auto", "config.json"), `${JSON.stringify({ subtask: "off" })}\n`)
  writeFileSync(
    recordPath("staged"),
    JSON.stringify(recordOf("staged", '{"subtask":"off"}', stagedDir, { identity: identityOf(join(root, stagedDir)), initialized: true })),
    { mode: 0o600 },
  )
  // A record differing from the retry by more than the floor stays another
  // request's: the same 409 as before, the record left as it was found.
  const otherStage = `.auto-create-${randomUUID()}`
  writeFileSync(recordPath("other"), JSON.stringify(recordOf("other", '{"treeLanes":"on","subtask":"off"}', otherStage)), { mode: 0o600 })
  applyServerProfile()
  const creation = openProjectCreation(store)
  try {
    // booked: the retry is the same request — the record takes the request's
    // config, the staged init runs through publication, no key is written.
    expect(await creation.request("owner", { directory: join(root, "booked") })).toMatchObject({ status: 200, body: { project: { name: "booked" } } })
    expect(readRecord("booked").config).toBe("{}")
    const config = await Bun.file(join(root, "booked", CONFIG_FILE)).json()
    expect(config).toMatchObject({ mode: "migrate", phases: "m" })
    expect(config).not.toHaveProperty("subtask")
    expect(readdirSync(root)).not.toContain(bookedStage)
    // initialized: the stage publishes as it stands, its stored copy kept —
    // the loader ignores the tool's own spelling.
    expect(await creation.request("owner", { directory: staged })).toMatchObject({ status: 200, body: { project: { name: "staged" } } })
    expect(readRecord("staged").config).toBe("{}")
    expect(await Bun.file(join(staged, CONFIG_FILE)).json()).toEqual({ subtask: "off" })
    // the other request's record: refused, untouched, its stage left alone
    const refused = await creation.request("owner", { directory: join(root, "other") })
    expect(refused).toMatchObject({ status: 409 })
    expect(String(refused.body.error)).toContain("A different creation request owns this project name")
    expect(readRecord("other").config).toBe('{"treeLanes":"on","subtask":"off"}')
    expect(existsSync(join(root, otherStage))).toBe(false)
    expect(readdirSync(root).sort()).toEqual(["booked", "staged"])
    expect(store.listProjects().map((project) => project.name).sort()).toEqual(["booked", "staged"])
  } finally {
    await creation.close()
  }
})

// plans/0348: the creation's init is the daemon's init operation, so a
// request's letter preset is stored as the comma form of its type ids ("m",
// the no-phase single-run mode's marker, as written). The retry of the same
// request stays the same request — a retried preset is idempotent.
linuxTest("a request naming a letter preset creates a project whose config carries the comma form of its type ids; m is stored as written (plans/0348)", async () => {
  const { root, store } = fixture()
  applyServerProfile()
  const creation = openProjectCreation(store)
  const configOf = (name: string) => Bun.file(join(root, name, CONFIG_FILE)).json()
  try {
    for (const [phases, stored] of [["adm", "analysis,design,implement"], ["m", "m"]] as const) {
      const request = { directory: join(root, phases), config: { phases } }
      const result = await creation.request("owner", request)
      expect(result).toMatchObject({ status: 200, body: { project: { name: phases, directory: join(root, phases) } } })
      expect(await configOf(phases)).toMatchObject({ mode: "migrate", phases: stored })
      expect(await creation.request("owner", request)).toEqual(result)
      expect(await configOf(phases)).toMatchObject({ phases: stored })
    }
  } finally {
    await creation.close()
  }
})

linuxTest("creation is always mounted (plans/0284) and the projects grant authorizes the complete request", async () => {
  const { root, path, store } = fixture()
  const { token: reader } = store.issueToken("read", "reader")
  const { token: owner } = store.issueToken("projects", "creator")
  // No boot-time roots anymore (plans/0284): a plain daemon serves POST
  // /projects, the request naming the directory itself.
  const daemon = await startDaemon({ dataDir: store.dataDir, port: 0 })
  const request = (url: string, token: string, body: object) => fetch(`${url}/projects`, {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  try {
    expect((await request(daemon.url, reader, { directory: join(root, "widget") })).status).toBe(403)
    expect((await request(daemon.url, owner, { directory: "relative/widget" })).status).toBe(400)
    expect((await request(daemon.url, owner, { directory: join(path, "absent", "widget") })).status).toBe(400)
    expect((await request(daemon.url, owner, { directory: join(root, "widget"), config: { treeLanes: "maybe" } })).status).toBe(400)
    for (const config of [
      { mode: "typo" },
      { intent: "typo" },
      { handoverTest: true },
      { testByDriver: true },
      { acceptanceGate: [] },
      { subtask: "off" },
      // plans/0328: the keys with no reader — the creation refuses each
      // through the same parse, a stored floor's value alike.
      { agent: "claude" },
      { contextLimit: 64 },
      { idleTime: 10 },
      { idleMax: 0 },
      { autoNumber: true },
      { wrapup: true },
      { lanes: {} },
    ]) {
      const refused = await request(daemon.url, owner, { directory: join(root, "widget"), config })
      expect(refused.status, JSON.stringify(config)).toBe(400)
      expect(await refused.json()).toMatchObject({ error: expect.stringContaining(`config.${Object.keys(config)[0]}`) })
    }
    expect(readdirSync(root)).toEqual([])
    const created = await request(daemon.url, owner, { directory: join(root, "widget") })
    expect(await created.json()).toMatchObject({ project: { name: "widget" } })
    expect(created.status).toBe(200)
    expect(store.resolveProject("widget")?.directory).toBe(join(root, "widget"))
    renameSync(join(root, "widget"), join(root, "original"))
    symlinkSync(path, join(root, "widget"), "dir")
    expect(store.resolveProject("widget")).toBeUndefined()
  } finally {
    await daemon.stop()
  }
})

linuxTest("root and destination replacements do not redirect writes or publish partial projects", async () => {
  const { root, path, store } = fixture()
  const outside = join(path, "outside")
  mkdirSync(outside)
  applyServerProfile()
  const creation = openProjectCreation(store, (point) => {
    if (point === "directory") {
      renameSync(root, join(path, "original"))
      symlinkSync(outside, root, "dir")
    }
  })
  try {
    expect(await creation.request("owner", { directory: join(root, "widget") })).toMatchObject({ status: 409 })
    expect(readdirSync(outside)).toEqual([])
    expect(store.resolveProject("widget")).toBeUndefined()
  } finally {
    await creation.close()
  }
  rmSync(root)
  renameSync(join(path, "original"), root)
  const occupied = openProjectCreation(store, (point) => {
    if (point === "initialized") mkdirSync(join(root, "occupied"))
  })
  try {
    expect(await occupied.request("owner", { directory: join(root, "occupied") })).toMatchObject({ status: 409 })
    expect(readdirSync(join(root, "occupied"))).toEqual([])
    expect(store.resolveProject("occupied")).toBeUndefined()
  } finally {
    await occupied.close()
  }
})

linuxTest("a new project inside a Git worktree has its own repository", async () => {
  const { root, path, store } = fixture()
  expect(await git(path, ["init", "-b", "outer"])).toMatchObject({ code: 0 })
  const outerConfig = await Bun.file(join(path, ".git/config")).text()
  applyServerProfile()
  const creation = openProjectCreation(store)
  try {
    expect(await creation.request("owner", { directory: join(root, "widget") })).toMatchObject({ status: 200 })
    const directory = join(root, "widget")
    expect(await git(directory, ["rev-parse", "--show-toplevel"])).toMatchObject({ code: 0, out: `${directory}\n` })
    expect(await git(path, ["symbolic-ref", "--short", "HEAD"])).toMatchObject({ code: 0, out: "outer\n" })
    expect(await Bun.file(join(path, ".git/config")).text()).toBe(outerConfig)
  } finally {
    await creation.close()
  }
})

// A registered bundle the creation selects by name (plans/0324 D3): its
// manifest stamps a config key the shipped bundles do not (parallel), so the
// stamp and the request's key that outranks it are both measured. (The
// manifest once stamped subtask, and wrapup until plans/0328; a manifest
// carrying either is the bundle grammar's tombstone — plans/0325, plans/0328 —
// measured in the refusals below.)
const CREATION_FIXTURE: IntentBundleFiles = {
  "bundle.json": JSON.stringify({ name: "creation-fixture", phases: "implement", parallel: "high" }),
  "intents/creation-fixture.md": "# creation-fixture\n\n## acceptance\n\n### result-line\n\nWrite `Result: PASS`.\n",
  "modes/creation-fixture.md": "# creation-fixture\n\n## init\n\nFixture init.\n\n## exec\n\nFixture mode.\n",
}
registerIntentBundle("creation-fixture", CREATION_FIXTURE)
registerIntentBundle("broken-fixture", { ...CREATION_FIXTURE, "bundle.json": "{ not json" })
registerIntentBundle("retired-fixture", {
  ...CREATION_FIXTURE,
  "bundle.json": JSON.stringify({ name: "creation-fixture", phases: "implement", subtask: "off" }),
})
registerIntentBundle("retired-wrapup-fixture", {
  ...CREATION_FIXTURE,
  "bundle.json": JSON.stringify({ name: "creation-fixture", phases: "implement", wrapup: false }),
})

const text = (directory: string, rel: string) => Bun.file(join(directory, rel)).text()

linuxTest("a bundle-selected creation materializes the bundle and stamps its manifest (plans/0324 D3)", async () => {
  const { root, store } = fixture()
  applyServerProfile()
  const creation = openProjectCreation(store)
  const directory = join(root, "widget")
  // The resolver's own bundle: what the CLI's init --intent would write.
  const bundle = parseIntentBundle((await resolveIntentBundle("cleanroom"))!)
  try {
    const request = { directory, config: { intent: "cleanroom" } }
    const result = await creation.request("owner", request)
    expect(result).toMatchObject({ status: 200, body: { project: { name: "widget", directory } } })
    // The stamps: the manifest's phases, the bundle's own mode, its name —
    // and no subtask (plans/0325: the shipped manifest carries none, the
    // creation adds no floor).
    const config = await Bun.file(join(directory, CONFIG_FILE)).json()
    expect(config).toMatchObject({
      intent: "cleanroom",
      mode: "cleanroom",
      phases: "survey,spec-read,design,implement,test,audit",
    })
    expect(config).not.toHaveProperty("subtask")
    // The materialized surfaces are the resolved bundle's bytes, the
    // provenance sidecar and the one document seed with them.
    for (const [type, content] of Object.entries(bundle.files.phases)) {
      expect(await text(directory, `.opencode/auto/phases/${type}.md`)).toBe(content)
    }
    expect(bundle.files).toMatchObject({
      pack: await text(directory, ".opencode/auto/intents/cleanroom.md"),
      mode: await text(directory, ".opencode/auto/modes/cleanroom.md"),
      docs: { "docs/assurance.md": await text(directory, "docs/assurance.md") },
    })
    expect(await Bun.file(join(directory, PROVENANCE_FILE)).json()).toMatchObject({ bundle: "cleanroom" })
    // No demand table: the bundle layout's one document seed stands (0324 D2).
    expect(existsSync(join(directory, "docs/demands.md"))).toBe(false)
    expect(readdirSync(root)).toEqual(["widget"])
    // A retried request is idempotent: the same answer, the same bytes.
    const pack = await text(directory, ".opencode/auto/intents/cleanroom.md")
    expect(await creation.request("owner", request)).toEqual(result)
    expect(await text(directory, ".opencode/auto/intents/cleanroom.md")).toBe(pack)
  } finally {
    await creation.close()
  }
})

linuxTest("a registered bundle is selected by name like a built-in; a key the request names wins over the manifest's stamp (plans/0324 D3)", async () => {
  const { root, store } = fixture()
  applyServerProfile()
  const creation = openProjectCreation(store)
  try {
    // The manifest stamps parallel high: the request's own key wins.
    const named = join(root, "named")
    expect(await creation.request("owner", { directory: named, config: { intent: "creation-fixture", parallel: "low" } })).toMatchObject({ status: 200 })
    expect(await Bun.file(join(named, CONFIG_FILE)).json()).toMatchObject({ intent: "creation-fixture", mode: "creation-fixture", phases: "implement", parallel: "low" })
    // With no key named, the manifest's stamp stands — and the creation
    // floors nothing beneath it (plans/0325: the `subtask: "off"` the
    // creation once added is gone with the key).
    const stamped = join(root, "stamped")
    expect(await creation.request("owner", { directory: stamped, config: { intent: "creation-fixture" } })).toMatchObject({ status: 200 })
    expect(await Bun.file(join(stamped, CONFIG_FILE)).json()).toMatchObject({ parallel: "high" })
    expect(await Bun.file(join(stamped, CONFIG_FILE)).json()).not.toHaveProperty("subtask")
    for (const directory of [named, stamped]) {
      expect(await text(directory, ".opencode/auto/intents/creation-fixture.md")).toBe(CREATION_FIXTURE["intents/creation-fixture.md"])
      expect(await text(directory, ".opencode/auto/modes/creation-fixture.md")).toBe(CREATION_FIXTURE["modes/creation-fixture.md"])
    }
  } finally {
    await creation.close()
  }
})

linuxTest("an unknown name, a bundle directory and a failing bundle answer 400, and so does mode or phases beside a bundle — nothing booked (plans/0324 D3)", async () => {
  const { root, path, store } = fixture()
  // A real bundle on disk: a path is the CLI's form, and is never read here.
  const onDisk = join(path, "bundle-on-disk")
  for (const [rel, content] of Object.entries(CREATION_FIXTURE)) {
    mkdirSync(dirname(join(onDisk, rel)), { recursive: true })
    writeFileSync(join(onDisk, rel), content)
  }
  applyServerProfile()
  const creation = openProjectCreation(store)
  const ask = (config: Record<string, unknown>) => creation.request("owner", { directory: join(root, "widget"), config })
  try {
    for (const intent of ["typo", onDisk]) {
      const refused = await ask({ intent })
      expect(refused.status).toBe(400)
      expect(refused.body.error).toContain("config.intent must name an intent pack available to a new project, or a bundle by name")
      expect(refused.body.error).toContain("cleanroom")
    }
    const broken = await ask({ intent: "broken-fixture" })
    expect(broken).toMatchObject({ status: 400, body: { error: expect.stringContaining('config.intent "broken-fixture": bundle.json is not valid JSON') } })
    // plans/0325 D2: a manifest still carrying the retired subtask stamp
    // fails its parse — the creation answers 400 with the retirement.
    const retired = await ask({ intent: "retired-fixture" })
    expect(retired).toMatchObject({
      status: 400,
      body: {
        error: expect.stringContaining(
          'config.intent "retired-fixture": bundle.json subtask is retired (plans/0325): whole-task sessions are the only mode — remove the stamp',
        ),
      },
    })
    // plans/0328: the wrapup stamp likewise — the creation answers 400 with
    // the retirement, and the nothing-booked check below covers it.
    const retiredWrapup = await ask({ intent: "retired-wrapup-fixture" })
    expect(retiredWrapup).toMatchObject({
      status: 400,
      body: {
        error: expect.stringContaining('config.intent "retired-wrapup-fixture": bundle.json wrapup is retired (plans/0321 B2): the wrap-up grant always renders — remove the stamp'),
      },
    })
    for (const [config, omission] of [
      [{ intent: "cleanroom", mode: "m" }, "omit config.mode"],
      [{ intent: "cleanroom", phases: "m" }, "omit config.phases"],
      [{ intent: "cleanroom", mode: "cleanroom", phases: "survey,implement" }, "omit config.mode and config.phases"],
    ] as const) {
      const refused = await ask(config)
      expect(refused.status).toBe(400)
      expect(refused.body.error).toContain(omission)
      // The standing arms would have refused the bundle's own values.
      expect(refused.body.error).not.toContain("must name a registered mode")
      expect(refused.body.error).not.toContain("config.phases is invalid")
    }
    // Nothing booked: no record, no stage, no project — and the name stays free.
    const ledger = join(store.dataDir, "project-creation")
    expect(existsSync(ledger) ? readdirSync(ledger) : []).toEqual([])
    expect(readdirSync(root)).toEqual([])
    expect(store.listProjects()).toEqual([])
    expect(await ask({ intent: "cleanroom" })).toMatchObject({ status: 200 })
  } finally {
    await creation.close()
  }
})

linuxTest("the init operation over an existing project keeps its standing rule: the intent key is revised and no bundle is materialized (plans/0324 D3)", async () => {
  const { root, store } = fixture()
  applyServerProfile()
  const creation = openProjectCreation(store)
  try {
    expect(await creation.request("owner", { directory: join(root, "widget") })).toMatchObject({ status: 200 })
  } finally {
    await creation.close()
  }
  const project = store.listProjects()[0]!
  const init = OP_DEFINITIONS.find(({ segment }) => segment === "init")!
  const run = (config: Record<string, unknown>) =>
    init.run({ project, body: { config, cleanTree: true, confirm: true }, query: new URLSearchParams() })
  // A bundle the target does not hold: the pack-existence refusal, in the
  // standing words — the API revises the key only.
  const refused = await run({ intent: "cleanroom" })
  expect(refused).toMatchObject({ status: 409, body: { code: 1 } })
  expect(refused.body.error).toContain("config.intent must be a loaded intent pack")
  expect(refused.body.error).toContain("this operation revises the key only")
  // A pack the target already holds: the key is revised, nothing is written.
  mkdirSync(join(project.directory, ".opencode/auto/intents"), { recursive: true })
  await Bun.write(
    join(project.directory, ".opencode/auto/intents/site-pack.md"),
    "# site-pack\n\n## quality\n\n### test-lanes\n\ndivergence:\nCommand: true\nCost: regression\nSurfaces: .\nExclusive: no\n\n",
  )
  expect(await run({ intent: "site-pack" })).toMatchObject({ status: 200 })
  expect(await Bun.file(join(project.directory, CONFIG_FILE)).json()).toMatchObject({ intent: "site-pack" })
  for (const rel of [".opencode/auto/intents/cleanroom.md", ".opencode/auto/modes/cleanroom.md", ".opencode/auto/phases/survey.md"]) {
    expect(existsSync(join(project.directory, rel))).toBe(false)
  }
})
