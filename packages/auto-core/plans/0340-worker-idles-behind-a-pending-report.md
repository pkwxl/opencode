# 0340 — The coordinator worker idles out behind a pending report: the never-idle half of the ops wedge (field record 0337, remedy family 3; 0300's flavor 3), enacted

Status: **enacted, 2026-12-03.** The estate's eleventh field record,
plans/0337 (`0337-person-close-pipeline-wedge.md`), measured three defects
of one lineage on the igb lane's R-02.P01; its remedy family 1 was enacted
by plans/0338 and family 2 by plans/0339, each deferring family 3 — "the
zombie worker (0300's family 3, restated with the coupling)". This change
enacts family 3's never-idle half. The letter half has stood since 0301:
the 409 beside a live coordinator names `DELETE /runs/<id>` and the
terminal-state check. The half that stood unremedied: `busy()` — the one
read the coordinator worker's idle loop makes — counted a booked report
awaiting its settlement, so the worker never idled out behind one, and the
daemon's operation refusal beside a live run fenced the person's own forced
arm for as long as the report pended, its remedy naming a terminal state
the worker structurally never reached. Every row below was reproduced on
the committed tree (`b17f78c15`) before any change (P19).

## The finding, reproduced

The shape: a share's report **booked `ended` without a receipt** — its
settlement refused (the landing fence's `blocked/isolation` over an
undeclared seat; the field's shape for T-029 and T-068 alike) — and nothing
else standing: the lease dead at the booking, no request in flight, no
poller. On the pre-fix tree:

| State (measured on the pre-fix tree) | The worker's run | The run lock | `POST /projects/<p>/reconcile {"unit": …}` |
|---|---|---|---|
| the booked report, one idle window (30 s) past the last act and far past it — 45 s (the wire pin's deadline), 105 s (the probe) | `running`, live | held | 409: `To stop the active coordinator, DELETE /runs/<id> with control scope. Once GET /runs/<id> (read scope) shows a terminal state, retry the operation.` |
| a 2 s poller standing (the field's re-poll) | one run, live across the whole 70 s | held | 409, the same letter |
| a 35 s poller, three polls | one run, live across the whole 105 s; every poll warm, 13–18 ms | held | 409 at t+105 s |
| the coordinator's own read — a booked report alone (the serial tier; the doc tier once the sibling's lease died) | `busy()` **true** | | |
| the floors beside it — a live lease, alone or beside the booked report | `busy()` true | | |
| a settled lane (no entries; a `without-landing` receipt) | `busy()` false | | |

The person's forced arm — the operation built for the ledger's states the
record cannot evidence — was refused by the daemon's own guard with a
remedy that could not succeed without a kill: 0300's finding 3, measured
again. The kill was not nothing (0301 taught it); it was the only route.

**Why `busy()` counted the booked report — the evidence.** Not a ruling.
The predicate was born with the clause in `b52ed40fb` ("Land the serial
executor preview (0248–0251)", 2026-11-19 01:20 UTC) as `last !== undefined
&& (live(last, now()) || !!(last.booking && !last.booking.receipt))`,
carrying no comment, and the commit's message names no lifecycle ruling.
`7a2ceff7b` ("Land concurrent executor leases (0253–0254)", the same day,
02:10 UTC) widened "the last entry" to "some entry" — the concurrency
change's mechanical generalization, its only touch on the predicate — and
neither 0253's nor 0254's text rules the worker's life (0254: "The protocol
retains the same polling, fencing and recovery surface"). The ruled
condition was and is 0246 D5's — "idle out when no channel is attached and
no step is in flight, releasing the lock; respawn on the next attach
re-derives state from disk (P6)" — its term defined by 0248 D8: "a channel
is attached while it holds a live lease or has made a request within the
idle window … the coordinator idles out when no channel is attached and no
step is in flight". A booked report is neither: its lease died at the
booking (`live()` reads `!entry.booking`), and its request completed with
the settlement's own answer. No plan from 0246 to 0339 adds it. The clause
read a booked report as a step in flight, and nothing pinned the reading:
no test ever called `busy()` (no `.busy(` in any test home), and the spec's
sentence stating it — "A pending settlement keeps its coordinator run
active", 0301's — had no pin either.

**What the worker's staying alive protected — enumerated; nothing
load-bearing.** `busy()` has one consumer, the worker's idle loop
(`../auto-server/src/executor-worker.ts`). The state a coordinator holds
that is not on disk is exactly four bindings: `entries` (the mirror of
`.auto/executor-progress.json`, read whole at open), `tail` and `closed`
(the serialization chain — empty the moment no request is active) and
`reconciliationLines` (this session's sweep-line buffer; every line is also
logged at its booking — the worker's output, kept as the run record's tail).
The coordinator sets no
timer and launches no background work; a settlement runs inside the
report's or a claim's own request, never beside it — the loop's `active > 0`
already covers it. The design treats the worker as disposable in exactly
this state: the first executor e2e test stops the daemon with a booked
report standing and recovers it from disk after the restart, and 0301's
wire regression kills the worker behind one, runs the operation (200) and
re-serves the pair. Nor did the refusal protect the directory: the worker
is spawned on first attach (the executor route's own demand), so after
every daemon restart — "the next ops-driving sitting restarts first",
0337's own note — the operations already run in the pending-report state
until the next executor act re-spawns a worker. The protection held only
while a worker happened to be alive.

## Category scope

The requirement family: **the coordinator worker's idle-out condition** —
the lifecycle 0246 D5 ruled and 0248 D8 defined, read at the operation
refusal that stands beside a live run (the 0287 family's operation surface).
Its home-set, enumerated at ruling time:

| Home | Disposition |
| --- | --- |
| `src/executor-coordinator.ts` — `busy()` | **Changed.** The predicate reads the live leases alone; its comment states the ruled condition and why a booked report stands outside it. |
| `src/executor-coordinator.ts` — `pendingReport()`, `select`'s and `report`'s `in-flight` waits, `claim`'s settlement resumption, `brief`'s read-back, the reconcile operation's named-unit letter, both sweeps | Untouched, consistent: the booked report stays the derivation's fence — no grant behind it, one settlement at a time. This ruling moves who holds the worker, never what the ledger answers. |
| `../auto-server/src/executor-worker.ts` — the idle loop | Untouched in code, **Changed** in comment alone (the idle read's meaning). `IDLE_MS`, `active`, `lastActivity` and the re-arm stand. |
| `../auto-server/src/daemon.ts` — the operation 409's letter and the project-deletion 409's letter | **Changed.** One clause (`IDLE_OUT`), two letters: the idle-out named beside the stop. The gates (`liveRunOn`, `opInFlight`, the 423 lock answer) are untouched. |
| `../auto-server/src/daemon.ts` — `settle`, the spawn on first attach, the run-state vocabulary | Untouched, consistent: exit 0 → `completed` and the respawn are the standing machinery (0246 D5). |
| `../auto-server/src/executor-bridge.ts` | Untouched, consistent (the idle-out's teardown window is recorded under Residuals). |
| `../auto-server/src/ops.ts` — `runReconcile`'s header comment | **Changed** (comment alone). The operation's code and usage letter are untouched: it opens the coordinator once the directory is free. |
| `../auto-server/src/executor-hub.ts`, `prompts/executor.md` | Untouched, consistent: the holder side's reading does not move — a workflow wait still sleeps `retryAfter` and rechecks; the manual teaches waits by `actor`, never the worker's life. |
| `test/executor-idle.test.ts` (with its `test/lanes.ts` row) | **Added.** Five tests: the defect in both tiers, the live-lease floor, the settled-lane floor, the exit's lossless re-derivation. |
| `../auto-server/test/executor-e2e.test.ts` | **Changed.** One test waiting the real window: the refusal inside it, the exit, the terminal run, the operation's answer, the re-attach. |
| `../auto-server/test/docs-truth.test.ts` | **Changed.** The window's four surfaces pinned together; the never-idle wordings retired. |
| `docs/protocol.md` | **Changed** (prose, no fenced block moved): the gates paragraph's lifecycle sentence. |
| `../auto-server/README.md` | **Changed:** the lifecycle sentence beside the spawn on demand, the operator paragraph, the deletion's letter description. |
| `../auto-server/docs/daemon.md` | Untouched, consistent: it states the refusal generically ("the entry reaches a terminal state on its own") — true before and after, never the never-idle. |
| `AGENTS.md` (one navigation line), `plans/INDEX.md` | **Changed:** a pointer; the row, with the amended rows' notes (0248, 0300, 0301, 0337, 0338, 0339). |
| A terminal letter for the waits a poller re-polls, a spawn hysteresis, a seam for the idle window, the loop's arm under a throwing read, the hub's handling of a closed bridge | **Deliberately deferred** — each with its reason and trigger under Residuals. |

Tier touched is operating.

Premises this ruling changes: 0301's third decision — restated under
Decisions. Re-read and standing: 0246 D5 and 0248 D8 (the code returns to
them), 0253 and 0254 (the predicate was never theirs). Discharged: 0337's
family 3, 0338's and 0339's deferrals of it, 0339's coupling residual.

## The ruling

**A booked report is not an attach.** `busy()` reads the live leases alone:
true while any lease is live, false otherwise. The worker ends one idle
window (30 s) after its last act when it holds no live lease and no request
is in flight — behind a pending report as behind a settled lane — and the
run reaches `completed`; a later executor act spawns a fresh worker, the
standing respawn (0246 D5). Nothing else moves: the booked report stays the
derivation's fence (no grant behind it, one report at a time, the settlement
on the original pair's retry or any claim), the booking stays the ledger's,
and `brief` re-serves the pair (0301).

**The person's arm reaches without a kill.** With the report alone
standing, the operation waits no longer than the window: the run completes
by itself, and the reconcile operation opens the coordinator and answers
0339's letter for the named unit. Inside the window the operation is still
refused 409 — the worker is alive, a request just stood — and 0301's letter
still names the stop; the terminal state that letter names now arrives
without it.

**The refusal names both routes.** One clause, `IDLE_OUT`, in the two
letters a live run answers — the operation 409 and the project-deletion
409: the coordinator's own end when it holds no live lease, the poller's
part in that, and the stop beside them for a coordinator that holds a lease
or for sooner. The line teaches the least destructive remedy first and
keeps the one that always works (P8).

**The poller is the remaining attach — by rule.** Every request inside the
window is an attach (0248 D8): an agent re-polling a workflow wait at its
`retryAfter` keeps the worker alive and the operation refused — measured,
one run live across 70 s of 2 s polling, before and after alike. That is
the ruled definition, not a defect: the letter teaches it ("let any polling
stand down"), and the stop stays for a poller the person cannot stand down.
Family 1 (0338) removed the measured source of unsatisfiable re-polls; a
terminal letter for the waits that remain stays 0338's decline.

**Declined here.**

- *A seam for the idle window* (a switch, a payload field) to shorten the
  wire pin's wait: no consumer (P21), and a vocabulary act for a test's
  convenience (P13). The pin waits the real window.
- *Decoupling `busy()` from the serialize head*: the sweeps ride the idle
  poll as they ride every wire act; unmeasured as a cost, untouched (P10).
- *The loop's conservative arm flipped*: `coordinator.busy().catch(() =>
  true)` keeps a coordinator whose idle read throws alive — P12's own
  direction; unmeasured (Residuals).
- *A spawn hysteresis* for the fresh-worker-per-act-after-a-gap shape:
  measured below, unmeasured as a cost (Residuals).

## Decisions

- **0301's third decision is amended in its premise; its letter stands.**
  "When a live coordinator holds the directory, the write refusal names its
  actual `DELETE /runs/<id>` and the terminal-state check before retry.
  Stopping the run releases the lock." The premise — that the stop is the
  route to that terminal state — no longer holds: a coordinator holding no
  live lease reaches it by itself one idle window after its last act. The
  refusal names both routes; the stop, the terminal-state check and "the
  booking survives for a successor" are untouched, and 0301's wire
  regression runs green and unedited beside the new pin.
- **0300's remedy 3 is discharged by its second disjunct.** "the 409's
  retry letter names the kill remedy …, or `busy()` drops `pendingReport()`
  …, or the daemon README states the wedge shape": 0301 enacted the first,
  this ruling the second, and the README's sentence now states the
  lifecycle where it stated the wedge. 0300's finding 3 stands as the
  record; its other two findings were 0301's.
- **0246 D5 and 0248 D8 are re-read and stand.** The ruled condition never
  included the booked report; this ruling returns the code to it. 0246's
  two recorded costs are re-read in the same change. Its declined
  per-step short-lived workers ("lock churn between steps opens a
  concurrent-writer window") is not reached: the worker stays for every
  live lease and every request inside the window, as before. Its residual
  "between a coordinator's idle-out and its respawn the directory is
  briefly unlocked" gains the pending-report state among the states that
  reach it (Residuals).
- **0253 and 0254 are re-read and stand.** `busy()` was not theirs: the
  clause predates them by fifty minutes and neither text rules the worker's
  life. `7a2ceff7b`'s widening of the predicate to "some entry" was the
  concurrency generalization and stays.
- **0337's family 3, 0338's and 0339's deferrals of it, and 0339's coupling
  residual are discharged.** The record's three families are enacted
  (0338, 0339, 0340). 0339's "The operation names the channel" said the
  operation "is refused 409 until the run is stopped"; the run now ends by
  itself, and "the operation's teaching line becomes reachable without the
  stop — its letter already stands", as its Residuals foresaw.

Derives P2 (the person's forced arm reaches without a kill — the worker's
own end one window after the last act, the operation running unrefused; the
refusal naming the no-stop route first and the stop always), P5 (one
predicate at its one home — the booked report's fence stays
`pendingReport()`'s alone, `busy()` keeping no second reading of it; one
clause, two letters; the window's number held to one constant by one pin),
P6 (nothing persisted; the exit loses nothing — the booking on disk,
re-derived by the next coordinator, the pair re-served, the settlement
resumed on the original pair over the repaired tree), P8 (each refusal
names both routes; the docs-truth pin holds the four surfaces that name the
window to each other — the sentence that stood unpinning from 0301 to
here), P10 (the floors: a live lease keeps the worker alive, alone and
beside the booked report; a request inside the window keeps it alive; the
healthy lane's answers and ledger bytes unchanged — the standing suites
green untouched, 0301's regression unedited; the read is never a writer),
P12 (the booked report is not guessed an attach — the ruled definition
decides; the loop's conservative arm under a throwing read stands), P13 (no
vocabulary act — the run states, the wait reasons and the actors unchanged;
the letters are rendering, their pins moved in the same change), P19 (every
row measured on the committed tree before the change, the pins red there
and green after; the re-poll shapes, the spawn's cost and the teardown
window measured, none built for), P20 (nothing destroyed — the pending
report, the holder's uncommitted edits and the pair all kept; an in-flight
request keeps the worker by the loop's own `active`), P21 (no seam built
for the window; every unmeasured neighbor recorded with its trigger).
Amends 0301's third decision's premise as restated above.

## Residuals

- **A poller is the remaining attach.** An agent re-polling a workflow wait
  faster than the window keeps the run live and the operation refused, by
  0248 D8's definition; the refusal teaches the stand-down and the stop.
  Trigger: a field record of the operation refused past the window beside a
  poller the person cannot stand down.
- **A fresh worker per act after an idle gap.** Measured: three polls 35 s
  apart minted three runs, each `completed` one window after its act; the
  poll after each gap paid one spawn (256–410 ms) where a warm act costs
  15–16 ms. Each run is a registry record (the terminal bound, 50, evicts
  the oldest), and `GET /projects/<p>/log` reads the newest run's tail.
  Before this ruling the same polls reused one immortal run. Trigger: a
  record of the latency or the churn mattering.
- **The idle-out's teardown window** — 0246's standing residual, its reach
  now including the pending-report state. Between the worker's socket close
  and the daemon's `settle` an executor act meets the bridge's standing 503
  ("The coordinator bridge closed. Reconcile the request before
  retrying."). Measured narrow: the lock released at report+30.000 s and
  the run settled 5 ms later; three single acts at +3, +5 and +8 ms were
  all served 200 through a fresh spawn. The hub throws on a non-OK `ready`
  or `claim` (it retries `release` and `report` alone), so a hub meeting
  the window exits with the error — its launcher's restart re-attaches.
  Trigger: a record.
- **A throwing idle read.** The loop's `.catch(() => true)` keeps a
  coordinator whose `busy()` rejects — a sweep throwing on every read —
  alive: the same wedge shape behind a failing coordinator, every act
  answering 500 beside it. Unmeasured; P12's direction kept. Trigger: a
  record of a failing coordinator that never idles.
- **A live lease keeps the worker to its deadline** — a holder that
  vanished leaves the run up until the lease expires, by the lease's design
  (the lease is the protocol's only liveness truth). Unchanged; named so
  the refusal's "no live lease" is read exactly.
- **The idle poll still rides the serialize head** while a lease is live —
  the cross-phase flavor's plan read per poll (0338's residual) now costs
  it once per window instead of once per poll. Untouched.

## Site-side

The igb lane stands as 0339 left it, no live run standing. No estate-side
act is owed. On the first daemon build carrying this change (the daemon is
the person's to restart): a coordinator behind a pending report ends 30 s
after the lane's last executor act — `GET /runs/<id>` reads `completed` —
and the person's reconcile operation then runs without a stop, answering
0339's letter for a named unit. Where an agent still polls a wait, the run
stays, by rule, and the 409 teaches the stand-down beside `DELETE
/runs/<id>`. A poll slower than the window re-attaches a fresh worker per
act (a new run id each), every one ending by itself a window later: the
run listing shows completed runs accumulating where it showed one live run,
and nothing is owed for them.

## Measurement

Red on the unfixed tree, green after. The coordinator suite: of its five
tests the two defect tests fail there (`busy()` true with the booked report
alone, in the serial tier and in the doc tier once the sibling's lease
died) and the three floors pass on both, as floors must. The wire pin fails
there at its 45 s deadline — "The worker never idled out behind the
pending report", the run `running`, the lock held — and passes after in
31.1 s: the 409 inside the window naming both routes, the run `completed`
with code 0, the lock free, the operation's 200 carrying 0339's letter, the
ledger's bytes and HEAD unchanged across the exit and the operation, a
later act re-attaching a new live run and `brief` re-serving the booked
pair. 0301's regression and the lifecycle test, which pin the moved
letters, pass unedited. The window is real time — the pin costs the daemon
suite one idle window per run. Before the change, on the same tree: the
core suite 1,840 tests across 108 files, the daemon 130 across 19, the CLI
141 with one standing skip. After: the core suite passed 1,845 tests
(1,840 + 5 new) across 109 files in three consecutive runs (the new suite
five alone), the daemon 131 (130 + 1 new) in three consecutive runs — its
wall time 30 s to 61 s, the wire pin's one real window — and the CLI 141
(one standing skip; the package untouched); `tsgo --noEmit` clean in all
three packages; the documentation ratchets green (the protocol-doc ratchets
in both packages, the docs-truth pin widened to the window's four surfaces,
the manual-prompts ratchet, the lane manifest).

Measured on scratch directories through the public daemon and recorded,
built for nothing: before the change a 2 s poller and a 35 s poller each
kept one run live for the whole probe (70 s and 105 s), every poll warm at
13–18 ms, the operation 409 throughout; after it the 2 s poller keeps one
run live (the attach by rule) and the 35 s poller mints one run per poll —
three runs, each `completed` one window after its act — the poll after each
gap paying one spawn (256 ms, 410 ms; the cold first spawn 292–309 ms)
against a 15–16 ms warm act, the operation answering 200 between polls.
The idle-out itself: the lock released 30.000 s after the refused report,
the run settled 5 ms later.
