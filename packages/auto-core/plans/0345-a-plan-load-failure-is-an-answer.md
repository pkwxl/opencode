# 0345 — A plan-load failure is an answer: the head of every wire act refusing a half-written task index (the estate's 500 class, two flavors) — the wire's answer, the 500 that names its run and the formulation brief's write order, enacted

Status: **ruling 2026-12-04, enacted the same day on the maintainer's word.**
A field record measured live on 2026-12-04 (the estate's "executor sitting
32"), a persistent flavor standing beside it from the night before, and one
question underneath both: what the coordinator answers when the phase's
plan does not load. The answer the wire gave was a 500 carrying a fixed
string — no run id, no message — and the estate's automation did what a
500 teaches: it reloaded the coordinator, three times, over a state a
completed write cleared by itself. This change rules the structural end in
the tool's own code (AGENTS.md, the maintainer's instruction of 2026-12-03:
a field issue is answered tool-side, never by touching the target's state):
the refusal is an answer addressed to the role whose move clears it, a live
lease's renewal survives it, the 500 that remains names its run, and the
brief that produced the window orders its writes so the window closes. Every
row below was reproduced on the committed tree (`0b6f9f8a7`) before any
change (P19) — including two throw sites beyond the one the record's run
tails showed, and two premises of the brief the measurement corrected.

## The field record

During a live `formulate` share the holder wrote the phase's task index
first and its task documents one by one. Every wire act on that lane —
`ready`, `heartbeat` — runs the head sweep, which reads the executor
snapshot; the snapshot's `loadPlan` refused the listed row whose
`docs/T-NNN/` held neither `todo.md` nor `done.md`:
`task index docs/R-01/P03-design/tasks.md is invalid: docs/T-018/ has
neither todo.md nor done.md; … fix it manually and re-run`. The throw is a
plain Error; `composed()` converts only the pack's and the engine's refusals
into answers, so it flew to the worker, whose catch answered
`500 {"error":"The coordinator could not process the request."}` — a fixed
string; the stack only in the run's 8 KiB tail (`GET /runs/<id>`, the read
scope, where the estate's executor-scoped token is refused). Two run tails
carried the same frames, one per storage driver (btrfs and overlayfs):
`loadPlan (src/tasks.ts:552) → snapshotStep (src/executor-steps.ts:512) →
composed (src/executor-steps.ts:454)`.

The effect ran past the answer. The hub's renewal loop rides the holder's
heartbeat and ends on any non-2xx; its writer child dies with it. So the
renewals stopped inside the write window (the estate's watch exited 65),
the lease ran toward expiry, and the hub read the 500s as coordinator
corruption: three proxy rulings, three operator stops (`DELETE /runs/…`)
that only coincided with the children finishing. A persistent flavor stands
beside the transient one — the night before, a person-class commit
(`9202f75`) landed an index row before its unit document on another lane,
and every act answered 500 until the estate reverted the commit (its record
blames a "settledChain walk" class; the same state reproduced on the
committed tree rejects from the loader, before any history walk runs — the
same three sites as the transient flavor). The estate now carries
"coordinator corruption → DELETE /runs reload" as a lesson.

## The code, measured at `0b6f9f8a7`

Three readers load the current phase's plan on the wire, at four call
sites, and all three threw the plain Error. (1) The snapshot's `loadPlan`
(`src/executor-steps.ts`, `snapshotStep`) — the site the run tails show.
(2) `readExecutorParkPlan` — the menu's parked-wait read, the scope
candidates', the claim route's — uncomposed: shadowed by (1) on the
committed tree (the menu reads the admission at its head), it would have
rejected every act (1)'s conversion let through. (3) The head sweep's
completion read (`src/executor-coordinator.ts`,
`unitCompleted`): strict over the current phase since 0341 kept the
pre-existing strictness, reached from the dead-letter reconciliation and
the continuation re-derivation whenever a dead lease or a landed
continuation stands — the state the write window itself produces once the
renewals stop. (4) The settlement's park-directive check, over
`readExecutorParkPlan` again. The reproduction, on the committed tree:

| State | The act on the committed tree | After the change |
|---|---|---|
| a committed index row without its document, no lease | every act rejects — the loader's message from `loadPlan` ← `snapshotStep` ← `composed` | every act answers the person's `blocked/unreadable`: the loader's message, then "the index as committed is the person's edit: restore the row's document or remove the row, commit, and re-run" |
| the same row uncommitted | the same rejection | the workflow's `wait/in-flight`: "the phase's task index is being written (<message>): a formulation share lists its task rows before their documents — the answer clears when the holder finishes; nothing to reload" |
| a live formulation lease over the write window (the record's own shape) | through the daemon, on the pre-fix worker: the holder's `heartbeat` answers `500 {"error":"The coordinator could not process the request."}` | 200 — the deadline renewed before the menu reads; the lease arm's menu reads the lease alone, a fresh claimant the live lease's own `lease-held` |
| the lease dead inside the window | every act rejects from `unitCompleted` ← `reconcileDeadLetters` ← `serialize`, one frame deeper than the tails showed | the sweep declines (nothing books over a record that cannot be read); the act answers the wait; the person's forced arm books the dead lease by name without the plan |
| the row's directory with uncommitted paths over a committed index | rejects | in flight — the document may be a save away |
| a unit field's grammar problem (`Depends:` naming a task that does not exist) | rejects | the same shape, the clause naming the plan: committed the person's edit, uncommitted a writer mid-act |
| a throw that is not the loader's refusal | rejects | rejects (P12 — a fault of the tool is not a document problem) |

**Two premises corrected by the measurement.** (1) The brief traced the
sweep to the snapshot (`serialize` → `reconcileDeadLetters` →
`readExecutorSnapshot`); the code reads the plan directly, strictly, one
frame deeper — `unitCompleted` — so converting the snapshot alone would
have left the dead-lease state rejecting every act. (2) The brief's
discriminator — "the index file modified or untracked relative to HEAD, or
the listed row's unit directory absent from HEAD" — read as a union classes
the persistent flavor as in flight: its row's directory is absent from HEAD
and from the working tree alike, and no writer exists for the wait to
name. Enacted as the reading both of the brief's labeled cases imply:
in flight exactly when an uncommitted change stands among the refused
paths; committed otherwise.

## Category scope

The requirement family: **the wire's answer class at the head of every
act** — the refusal that is answered instead of thrown, where 0319 Stage
A2 opened it (the policy read's `blocked` `config`, `composed()`'s two
classes), 0287's sweep and 0341's completion read touch the same head, and
0308's addressing rules who each answer names. Its home-set, enumerated at
ruling time:

| Home | Carries | This ruling |
| --- | --- | --- |
| `src/tasks.ts` — `loadPlan` | The loader's refusal of a phase's plan: the index lines, each listed row's state documents, the orphan formulation unit, the field grammar | **Changed.** The two throws are typed — `PlanLoadError` (a subclass; the messages byte-identical) carrying `refusal: { index, rows, state }`, the paths the refusal read; `declinePlanLoad` is the lenient read's arm (the refusal declines, any other throw re-thrown). |
| `src/executor-steps.ts` — `composed` | The answer class of the snapshot and the two derivations that read it (0319 Stage A2, enacted 0323) | **Changed.** A third answered class: the loader's refusal, through `planLoadAnswer`. |
| `src/executor-steps.ts` — `planLoadAnswer`, `planLoadInFlight` | — | **Added.** The answer and its reading. |
| `src/executor-steps.ts` — `readExecutorSnapshot`, `readExecutorPreview`, `readExecutorFollowUp` | The composed entry points | **Changed** (the directory passed to `composed`; nothing else). |
| `src/executor-steps.ts` — `readExecutorParkPlan` | The menu's parked waits, the scope candidates, the claim route's declaration, the settlement's park-directive check | **Changed.** A refusing plan declines to undefined — the same act's admission carries the answer for every menu-side caller; the settlement's caller keeps its standing refusal (under Residuals). |
| `src/executor-coordinator.ts` — `unitCompleted` | The completion read of both sweeps (0287; 0289; 0338; 0341) | **Changed.** The loader's refusal declines over the current phase (conservative: nothing books); any other throw still fails the act. |
| `src/executor-coordinator.ts` — `menu`, `select`, `scopeCandidates`, `reconcileDeadLetters`, `reconcileContinuations`, `heartbeat`, `settleShare` | The wire acts | Untouched, consistent: `menu()` reads the admission first and the lease arm returns the lease alone (0319 Stage A2's pin, byte-identical); `select()` answers a live serial lease before the plan; the renewal precedes the menu. |
| `src/prompt-plan.ts` — the formulation brief's format protocol | The driver's document-grammar teaching (0221's renderer-owned class) | **Changed.** The write order. |
| `../auto-server/src/executor-worker.ts` — `perform` | The one act's performance and its catch | **Changed.** Exported for the pin; the 500 body names the run and the error's first line. |
| `../auto-server/src/executor-bridge.ts`, `ws-protocol.ts`, `daemon.ts` | The reply typing and the relay | Untouched, consistent: `StepDone.body` is a record, the daemon relays `reply.body` unchanged, the run id reaches the worker as the spawn payload's `transport.run`. |
| `../auto-server/src/executor-hub.ts` — `renew`, `serveGrant` | The holder's renewal loop and the child's lifetime | Untouched — under Residuals. |
| `test/executor-snapshot.test.ts` (+ `test/lanes.ts` row) | — | **Added.** Nine tests: the two flavors, the live lease's window, the dead lease at the sweep, the reading's arms, the other refusal classes, the throw that still flies. |
| `../auto-server/test/executor-wire.test.ts`, `../auto-server/test/executor-e2e.test.ts` | — | **Changed.** One test each: the 500's body at the serializer; the half-written index through the daemon and a source-run worker. |
| `test/golden/formulation-todo-*.golden.md` | The formulation brief's frozen renders | **Changed.** Nine files, the four added lines each. |
| `test/golden/composition-census.inventory.json` | Which sections bind | Untouched, consistent: a wording-only change moves no binding. |
| `docs/protocol.md` | The standing spec | **Changed** (prose; no fenced block moved): the reply envelope's 500, and one paragraph on the plan-load answer. |
| `prompts/executor.md` | The manual floor | Untouched, consistent: the actor regime already covers both rows — a workflow wait is slept on, a person block ends the session with the remedy rendered. |
| `docs/principles.md`, `docs/structure.md` | — | Untouched, consistent: no principle moves; no module's responsibility changes. |
| `AGENTS.md` (one navigation line), `plans/INDEX.md` | — | **Changed.** |

Tier touched is operating — a ruled defect fix (P10's exemption: a defect
is never masked by a floor).

## The ruling

**(D1) A plan-load failure inside the snapshot is an answer, never a
throw.** `loadPlan`'s two refusals are typed (`PlanLoadError` — the message
byte-identical, every other reader unchanged) and `composed()`, the class
every snapshot read passes through, answers the third class beside the
pack's and the engine's: any other throw still flies. The answer is
addressed by what git reads of the refusal (P6: derived from the working
tree at the answer, nothing persisted) — `statusEntriesRead` through the
git seam, over the refusal's own paths (the index file and the task
directories it named):

- *In flight* — an uncommitted change among them (a modified or untracked
  index, a row's document written or deleted but not committed):
  `wait/in-flight actor:workflow`, "the phase's task index is being written
  (<the loader's message>): a formulation share lists its task rows before
  their documents — the answer clears when the holder finishes; nothing to
  reload". The worker stamps `retryAfter: 2` as on every workflow wait.
- *Committed* — all clean against HEAD, the invalid state HEAD's own:
  `blocked/unreadable actor:person`, "<the loader's message> — the index as
  committed is the person's edit: restore the row's document or remove the
  row, commit, and re-run". An unreadable status reads committed too — the
  conservative direction; the person's remedy is never lost to a reading
  git could not make.

The discriminator's call is the measurement's, not the brief's
parenthetical's: in flight exactly when an uncommitted change stands among
the refused paths. The persistent flavor — a committed row whose directory
is absent from HEAD and from the tree alike — has no writer for a wait to
name and reads committed; a directory present but untracked reads in
flight (the document may be a save away). The brief's two sentences name
the measured class; the loader's other refusals — an index line, the orphan
formulation unit, a unit field — answer in the same shape with a clause
naming the plan ("the phase's plan is being edited (<message>) — the answer
clears when the writer finishes; nothing to reload"; "… — the plan as
committed is the person's edit: correct what the message names, commit, and
re-run"): one wording that blamed a formulation share for a `Depends:`
typo would be a diagnosis guessed, not read (P12).

The two companion sites end with it: `readExecutorParkPlan` declines (the
same act's admission read carries the answer — it precedes every menu-side
caller), and the head sweep's `unitCompleted` declines over the current
phase's refusal (0341's strictness amended: nothing books over a record
that cannot be read, the person's forced arm still books by name without
the plan, and the act's own snapshot answers). The reproduction showed the
sweep's read one frame deeper than the run tails — the state the window
itself produces once the renewals stop.

Derives: P12 (the refusal surfaced as an answer carrying the loader's
message and its remedy — never a 500 nobody can act on; the conservative
direction at the unreadable status and the sweep's decline; any other
throw still flies), P6 (committed-or-in-flight derived from the working
tree at the answer; nothing persisted), P7 (the reading is path grammar —
status entries against the refusal's paths; no content judged), P19 (the
field record, and every row reproduced on the committed tree before the
change). Amends 0341's strictness clause and 0319 Stage A2's `composed()`
classes.

**(D2) A live lease's renewal is never lost to it.** The heartbeat arm
renews before it builds the menu — the deadline is persisted before any
snapshot is read — so the plan-load refusal in the menu's head read can no
longer fail the renewal or the request: the wire answers 200 with the
renewed lease. The row's ride is narrower than the brief's parenthetical
assumed, and the measurement says where: `menu()` reads the admission at
its head and the lease arm returns the lease alone — 0319 Stage A2's
pinned behavior, kept byte-identical (P10) — and `select()` answers a live
serial lease's `lease-held` before the plan's answer. So under the record's
own shape (a live formulation lease) the holder reads its renewal, a fresh
claimant reads the lease as over any state, and the row computed at the
head read is dropped with every admission refusal; the row rides the menu
(the held row, 0287) and the step-shaped acts once no live lease stands —
the dead lease after expiry, the hand-edit flavors, a scoped lane's
neighbor. All three measured and pinned; the lease arm itself untouched.

Derives: P20 (in-flight work never destroyed — the renewal stands over the
window; the writer child lives), P10 (the lease arm and the live-lease
answer byte-identical), P8 (each answer at its own moment: the lease's
answer while a lease stands, the plan's when none does).

**(D3) The 500 body names its run.** `perform`'s catch:
`{ error: "The coordinator could not process the request: <the error's
first line> (run <id>; GET /runs/<id> carries the full trace — read
scope)", run: "<id>" }`. The run id is the spawn payload's `transport.run`
— the daemon writes it at `startRun`; the bridge's reply typing
(`StepDone.body`, a record) admits the field and the daemon relays the body
unchanged; `console.error` still carries the whole error to the run tail.
A thrown non-Error and an empty message still name the run; the 400 class
keeps its own message and no run field. The first line is the message's
whole first line, unbounded as the brief wrote it — the loader's message
joins every problem it read, and the holder's side needs the cause more
than it needs a bound.

Derives: P12 (fail loud — the wire names the run and the cause; a fixed
string is a swallowed failure), P8 (the line teaches its remedy: the route
to the trace), P13 (no step vocabulary moves; `run` is additive on the
error envelope, the spec's envelope sentence amended in the same change).

**(D4) The formulation brief prescribes the write order.** One sentence in
the format protocol (`src/prompt-plan.ts`, the driver's document-grammar
teaching — 0221's renderer-owned class): every planned task document
(`docs/T-NNN/todo.md`) is written first; the task index's rows are appended
last, in one write; then the coverage map (the synthesis shape, the one
that carries one) and the handoff — because the coordinator reads the plan
at every wire act, and a listed row without its document makes the phase
unreadable until the document exists: unlisted task documents are
tolerated (the loader's orphan guard reaches a `Formulate:` unit alone), a
listed row without one never is. The nine formulation goldens moved by the
four lines; the composition census's inventory did not move (a wording-only
change binds nothing).

Derives: P15 (the order is the driver's own grammar, taught where the
documents are written — code assembles no other copy), P8 (the teaching
closes the window at its source; the answer stands for the holder that
writes the old way anyway), P20.

**Declined here.**

- *Catching every throw at the snapshot's `loadPlan` call.* An I/O fault
  inside the loader would have carried the row-without-document remedy; the
  typed refusal lets the document problem answer and the tool fault fly
  (P12).
- *The discriminator as the brief's parenthetical union.* Read literally it
  classes the persistent flavor — the flavor (b) was written for — as a
  workflow wait naming a holder that does not exist. The measurement decides
  between a brief's label and its parenthetical: the label.
- *Carrying the row onto the live lease's menu.* It needs the lease arm to
  read past the lease, against 0319 Stage A2's pin; the renewal and the 200
  are the deliverable, and the row rides wherever the lease arm does not
  return first.
- *A tolerant loader for the continuation route* (a successor formulating
  over a dead holder's uncommitted rows): a second loading mode in the one
  loader, built on a state the field has not recorded as a wedge. Under
  Residuals, with its trigger.
- *A live-writer condition on the wait* (the ledger at the answer): the
  snapshot has no ledger and the steps module never reads one. Under
  Residuals.
- *The hub waiting out a non-2xx heartbeat.* P20's own ground, but the
  hub's module and its own ruling; the known class no longer reaches it.
  Under Residuals.
- *Bounding the 500's first line, or a manual line.* The message is the
  loader's own; the actor regime already reads both rows.

## Decisions

- **0341 is amended in its strictness clause.** "The same reads as before,
  in the same order and with the same strictness over the current phase":
  the current phase's plan refusing to load now declines the completion
  read — nothing books over a record that cannot be read, the same
  direction the history clause already took — and the act's snapshot
  answers the refusal. The phase-a-boundary-has-left clause, the owning
  phase's resolution and every booked class stand.
- **0319 Stage A2 is amended in `composed()`'s classes.** "A
  `PromptGuaranteeError` … a `TemplateError` … any other throw still flies":
  the loader's refusal joins the two answered classes; "any other throw
  still flies" stands, pinned.
- **The loader's own letter stands.** `loadPlan`'s "throws with fix-it
  guidance" is the loader's still — typed, its message unchanged — and
  every reader off the executor wire reads it as before.

premises this ruling changes: 0341's strictness over the current phase;
0319 Stage A2's enumeration of `composed()`'s answered classes ("any other
throw still flies (P12)" — re-read and standing for every throw outside the
three answered classes, the loader's refusal having joined them); the
executor protocol's envelope sentence (400/500
replies carry `{ "error": "…" }` — a 500 now carries `run` beside it);
0095's formulation brief (the format protocol gains the order the loader
always implied); 0308's liveness ruling — a workflow wait is "grounded in
claimable work" or cleared by "the lease deadline, the sweep, or the next
wire act": the in-flight wait is grounded in a writer the snapshot cannot
see, named under Residuals.

Derives P6 (the committed-or-in-flight reading derived from the working
tree at the answer, nothing persisted; the dead-letter sweep still re-derives
from disk and books nothing over an unreadable record), P7 (path grammar
alone — status entries against the refusal's paths), P8 (each answer at its
own moment and each line teaching its remedy: the lease's answer under a
live lease, the plan's when none stands, the 500 naming the route to its
trace, the brief teaching the order where the documents are written), P10
(the lease arm, the live-lease answers, every standing suite and the
composition census byte-identical — pinned; a defect fix changes every
run), P12 (the refusal surfaced with the loader's message; conservative at
the unreadable status and the sweep's decline; any other throw still flies),
P13 (no vocabulary act — `wait`/`in-flight`, `blocked`/`unreadable`, the
actors `workflow` and `person` reused as they stand; `run` additive on the
error envelope with the spec's sentence amended in the same change), P15
(the brief's order is renderer-owned document-grammar teaching; the nine
goldens its record), P19 (the field record cited, every row reproduced on
the committed tree, the wire's 500 measured through the daemon on the
pre-fix worker, the tests red there and green after), P20 (in-flight work
never destroyed — the renewal precedes the menu, the writer child lives,
the sweep books nothing over a record it cannot read), P21 (built for the
measured class; the tolerant loader, the live-writer condition, the hub's
wait-out and the row's carry declined, each with its reason and trigger).
Amends 0341's strictness clause and 0319 Stage A2's class list as restated
above.

## Residuals

- **A dead writer's uncommitted rows.** The in-flight wait names a holder;
  when the holder died inside the window (rows listed, no document, no
  lease) the wait never clears and no step derives over the rows — every
  derivation needs a loaded plan. The state is legible (the menu's row
  carries the loader's message and the paths) and a person's edit clears
  it; before this ruling the same state was a 500 on every act. Trigger: a
  field record of a hub polling a wait that never clears — then the
  live-writer condition (the ledger at the answer) or the tolerant loader
  for the continuation route.
- **The hub's renewal loop ends on any non-2xx.** A transient 500 — a tool
  fault, the class that still flies — takes the writer child with it, as
  the field measured. P20's wait-out belongs to the hub's own ruling.
  Trigger: a field record of a hub dying on a 500 a retry would have
  cleared.
- **The settlement's park read over an unreadable plan.** A park directive
  reported while the phase's plan refuses to load refuses with the standing
  letter ("The parked task is outside the current phase.") — replayable,
  never a 500, but naming the phase where the plan is the cause; the menu
  carries the true cause at the same state. Trigger: a field record of the
  letter.
- **The holder never reads the row on its own menu** — the lease arm drops
  every admission refusal (0319's pin, kept). The writer is told the order
  by the brief (D4), not by the wire. Trigger: a record of a holder that
  needed it mid-lease.
- **The unreadable-status arm is reachable by a race alone** — two
  consecutive status reads, the tree's and the refusal's; pinned through
  the seam by call order. Trigger: none recorded.

## Site-side

No estate-side act is owed. The lesson the estate carries — "coordinator
corruption → DELETE /runs reload" — answers a class the tool no longer
produces: on the first daemon build carrying this change (the daemon is the
person's to restart; its coordinator workers load the working tree's
source as they spawn) a mid-write window answers the wire instead of
failing it, a committed row without its document names the person's edit
and its remedy, and a 500 that remains names its run and its cause. The
rows the record's commit landed (`9202f75`) are the estate's to restore or
remove; nothing in the estate's directories was written — the record is
cited, not re-measured.

## Measurement

Red on the committed tree (`0b6f9f8a7`), green after. The new core suite:
nine tests, all rejecting there with the loader's own message — eight from
the snapshot's `loadPlan` (the frames the run tails carried), the dead-lease
test from `unitCompleted` one frame deeper. The wire: through the daemon
and a source-run worker on the pre-fix code, the holder's heartbeat over the
write window answered `500 {"error":"The coordinator could not process the
request."}` (eleven expectations passing before it — the claim and the
window's write); after, forty-four. The counts, before → after: the core
suite 1,882 tests across 111 files (16,412 expectations) → 1,891 across 112
(16,463; the nine of the new suite); the daemon suite 131 across 19 (1,883
expectations) → 133 across 19 (1,935; the 500's wire pin, the half-written
index e2e); the CLI 141 passed and 1 skipped across 3 files (2,084
expectations), untouched; `tsgo --noEmit` clean in the three packages. The
ratchets green: the protocol-doc ratchets in both packages (the fenced
blocks unchanged), the composition census and its path witnesses (the
inventory unmoved — wording alone), the prompt trio (103 tests), the lane
manifest, the import direction. The goldens: nine formulation files, four
lines each, nothing else moved.

## The records

The INDEX row (`plans/INDEX.md`, after 0343):

| doc | what it ruled | status | principles | code homes | release |
|---|---|---|---|---|---|
| 0345-a-plan-load-failure-is-an-answer | Enacts the field record of 2026-12-04 (the estate's executor sitting 32) — during a live formulate share the holder listed its task rows before their documents, the snapshot's `loadPlan` refused the row without its document, and the plain Error flew past `composed()` to the worker's 500 (a fixed string: no run id, no message; the hub's renewal loop died with the writer child, three operator stops over a state a completed write cleared) — with the persistent flavor beside it (a person-class commit, `9202f75`, landing a row before its document; every act 500 until the revert). Reproduced on the committed tree (`0b6f9f8a7`): three readers load the current phase's plan on the wire, and all three threw — the snapshot's `loadPlan` (the run tails' frames), `readExecutorParkPlan` (the menu's parked-wait read, shadowed by the first), and the head sweep's `unitCompleted` one frame deeper than the tails showed (0341's kept strictness, reached once the lease dies). The ruling: (D1) a plan-load failure is an answer, never a throw — `loadPlan`'s refusals typed (`PlanLoadError`, messages byte-identical), `composed()` answering the third class beside the pack's and the engine's; in flight (`wait/in-flight actor:workflow` — the workflow waits the writer out) exactly when an uncommitted change stands among the refused paths (the index and the refused rows' directories against HEAD through the git seam; the brief's union corrected by measurement — it would have made the persistent flavor a wait naming no writer), else the person's `blocked/unreadable` with the loader's message and its remedy, an unreadable status reading committed; the park read and the sweep's completion read decline over the same refusal, the person's forced arm still booking by name. (D2) the heartbeat renews before the menu reads — a live lease's renewal never lost to it; the lease arm and the live lease's own answer byte-identical (0319's pin), the row riding the menu and the steps where no live lease stands. (D3) the 500 body names its run and the error's first line (`run` from the spawn payload's transport; the trace still in the run tail). (D4) the formulation brief orders the writes — documents first, the index rows last in one write (nine goldens, the census inventory unmoved). Declined: the catch-all at `loadPlan`, the discriminator's literal union, the row's carry onto the live lease's menu, a tolerant continuation loader, a live-writer condition on the wait, the hub's wait-out, a bounded first line. Amends 0341's strictness clause and 0319 Stage A2's `composed()` classes; the loader's own throw stands. Residuals: a dead writer's uncommitted rows (a wait that never clears, legible and person-cleared), the hub's renewal ending on any non-2xx, the settlement's park letter over an unreadable plan, the holder never reading the row on its own menu — each with its trigger | active-authority | P6, P7, P8, P10, P12, P13, P15, P19, P20, P21 | src/tasks.ts (`PlanLoadError`, `declinePlanLoad`), src/executor-steps.ts (`composed`, `planLoadAnswer`, `planLoadInFlight`, `readExecutorParkPlan`), src/executor-coordinator.ts (`unitCompleted`), src/prompt-plan.ts, ../auto-server/src/executor-worker.ts (`perform`), test/executor-snapshot.test.ts (+ test/lanes.ts), test/golden/formulation-todo-*.golden.md, ../auto-server/test/executor-wire.test.ts, ../auto-server/test/executor-e2e.test.ts, docs/protocol.md (prose), AGENTS.md, plans/INDEX.md | (open — ships with the next release) |

The navigation line (`AGENTS.md`, under *Executor protocol and daemon (the
pull path)*):

- The head sweep's plan-load answer (a half-written or invalid task index
  answers the wire — the workflow's wait while uncommitted, the person's
  blocked once committed — never a 500; the 500 body names its run; the
  formulation brief orders documents before index rows) → `src/tasks.ts`
  (`PlanLoadError`) + `src/executor-steps.ts` (`composed`, `planLoadAnswer`)
  + `src/executor-coordinator.ts` (`unitCompleted`) + `src/prompt-plan.ts` +
  `../auto-server/src/executor-worker.ts` + `test/executor-snapshot.test.ts`
  (0345)
