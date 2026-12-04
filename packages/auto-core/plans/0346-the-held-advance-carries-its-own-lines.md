# 0346 — The held advance carries its own lines: the operation reply's stop lines, the daemon's per-operation journal, and the roadmap line's teaching at the advance and at the wire's head sweep (a 46-hour hold) — enacted

Status: **enacted, 2026-12-04.** Ruled the same day on the maintainer's word:
the estate's record below was measured that day and its remedy — six
decisions — fixed in the enacting session's brief; this document states the
ruling in the corpus's form, the reproduction on the committed tree
(`0b6f9f8a7`) beneath it (P19), and the places the code's shape moved the
brief's letter (D3's filter, D5's scope), each with its reason. Amended the
same day by the launching session, twice on the enacting session's report:
the brief had pinned the held head sentence unchanged, and its clause sent
the reader to the console as the lines' only seat — the seat D3 ended; the
sentence now names what follows. And its ruling that the sentence be true
in every case, journal written or not: a held reply keeps its lines when the
journal cannot be written (D3, Decisions). The tool-side answer the
maintainer's instruction of 2026-12-03 names (AGENTS.md,
`d4094e2c4`): nothing in the estate's directories was written or read by this
change — the record is cited, the reproduction is a fixture.

## The field record

Measured read-only on the estate's 12-lane cleanroom, 2026-12-04 — the
brief's record, its facts cited as the brief measured them; the
reproduction beneath ("The finding, reproduced") is this change's own.

1. **The hold.** The daemon's transfer operation held a lane for about 46
   hours (2026-12-03 20:19 to 2026-12-04 18:55, three refusals in one
   sitting) answering `{"code":1,"lines":["⏸ the advance held (exit 1): a
   gate, pending work, a missing distillation, a round-close check, or a
   state error — the daemon's console carries the advance's own lines"]}`.
   The cause existed only in the daemon's console: `⏸ phase flow blocked:
   invalid phases value "asmdtvk"` — the person's roadmap line `- R-01
   asmdtvk — …` in the lane's `docs/analysis.md`, the letterless custom types
   (`survey`, `spec-read`, `audit`) spelled as letters beside the six that
   have them (`a d m t v k`). The daemon writes no journal of its own: the
   data directory's `daemon.log` was last written 2026-12-03 20:20 while the
   live daemon's stdout went to `/tmp/opencode-auto-estate.out.log`
   (launcher-dependent), and the estate's runbook named the stale file. A
   post-release edit of a roadmap line was validated nowhere until the
   advance threw.
2. **The same sentence, three other holds.** It answered three exit-2
   RED-scan holds (the ext4, dm and f2fs lanes): the sitting could not tell
   them from the state error, and had to discover the receipt commit `PLAN
   regression R-01 divergence` and hunt `docs/R-01/regression/1-divergence.md`
   in each tree.
3. **The tails.** The daemon's SSE tail routes heartbeat at 15 s
   (`TAIL_HEARTBEAT_MS`, ../auto-server/src/observe.ts) with no
   `server.timeout(request, 0)`, against Bun's default 10 s request timeout;
   one `warn: Bun.serve() timed out a request after 10 seconds` stands in the
   estate's daemon console. The executor routes already make the call.

## The finding, reproduced

**The mechanics, re-derived at `0b6f9f8a7`.** An operation runs the core's
command in the daemon's process (`transferDeterministic`, a library call);
the command prints its own lines through the core's log seam (`log()`,
src/log.ts) — to that process's stdout, and under a run to `.auto/logs/`;
the daemon's operations open no run log, and stdout is the launcher's. The
operation maps the advance's exit code to one sentence (src/ops.ts
`runTransferOp`: exit 0 the ✓ sentence, otherwise the ⏸ one above); its
design comment reads "The advance's own lines stream to the daemon's console
(the core's log seam); the op answers the exit vocabulary's meaning". So the
lines exist, at the record level, in exactly one place a caller cannot read.

**The field's path is the tail's, not the establishment's.** The lane's
round was established when the line was edited — read from the line's own
shape: `phaseTailDrift` returns before its check when no index stands, and
the establishment's strict check precedes its sync, so the bare refusal is
thrown only past an established round — and the next advance met it at the
unstarted tail's re-derivation (plans/0101 D6, 0206 D3 — every mid-phase
advance re-reads the covering line): `transferAdvance` → the `execute` route
→ `rederiveTail` → `applyTailDrift` (src/plan.ts) → `resolveRoundPhases` →
the released line → `phaseTailDrift` → `phaseSync`, whose check half threw
`invalid phases value "${phases}"` — the bare value, no rule, no home —
answered `⏸ phase flow blocked: …`, exit 1. The establishment's own strict
check (`establishRoundSetup`, 0101 D5) already teaches: it composes
`phasesProblem` and names the line. Two readers of one predicate, one
teaching between them.

**The wire, measured on the pre-fix tree** (the fixture of
test/executor-roadmap-line.test.ts, a scratch script over it):

| State | `ready` on the pre-fix tree | The advance on the pre-fix tree | After the change |
| --- | --- | --- | --- |
| **R-01 established, work pending, its released line edited to `asmdtvk`** — the field's shape | `claimable: ["T-001:execute"]`, `pending: []`; a claim grants | exit 1, one line: `⏸ phase flow blocked: invalid phases value "asmdtvk"` | the wire answers `blocked` `config` actor `person`, the line named and taught, at the preview, the held row and a claim; the advance refuses with the reason and the line's home; the operation's reply carries that line and `full record: <journal>` |
| R-01 complete, R-02's line broken | `done`, `pending: []` | the round-close checks hold first; the establishment's teaching stands behind them | the wire answers R-02's line in place of `done` |
| nothing established, R-01's line broken | the `project-start` gate | exit 2 — the analysis gate re-judges the whole document and already teaches (`the roadmap line \`R-01 asmdtvk\` is not a phases value …`) | the wire answers the line in place of the gate |
| an open round, R-02's line broken | the open round's not-ready wait | the close's round-close checks | byte-identical — the next advance reads no line |
| R-01 established, work pending, R-02's line broken | `claimable: ["T-001:execute"]` | exit 2 — nothing to advance; R-01's own line resolves | byte-identical — R-02's line is a later advance's |

**Two premises corrected by the measurement.** (1) The brief worded the
class as "validated nowhere until the transfer throws": true of the tail's
reader alone — the establishment's reader and the unestablished project's
analysis gate already teach, so D4's arm is the tail's, and D5's value is
where the wire's answer misleads: a lane that grants looks healthy to every
claimant. (2) The estate's edit was post-establishment; a post-release edit
met before the establishment is caught by the analysis gate at the next
advance (exit 2, taught) — the same defect, a different reader, no bare
line.

**The timeout, measured on Bun 1.4.4** (a scratch server, not the tree): a
streaming response under `idleTimeout: 1` or `2` is cancelled server-side at
the first timer sweep (~4.0 s; `5` → ~8.0 s), frames flowing or not — the
client reads `ECONNRESET`; with `server.timeout(request, 0)` the same stream
outlives the window. The tails' 15 s heartbeat sits past the default 10 s
between every two frames.

## Category scope

The requirement family: **a held operation's own lines** — the record's
reach at the person's stop (what a stop prints, where those lines exist, who
can read them; P18) and each line's teaching (P8). Its home-set, enumerated
at ruling time:

| Home | Carries | This ruling |
| --- | --- | --- |
| `src/log.ts` — `log()`, `vlog()` | every command's printed lines: the terminal, the run's log file | **Changed** (D1): the sink — an optional consumer of each printed line's un-stamped text at the record level; unset, the floor. |
| `src/phases.ts` — `phaseSync` | the phases value's resolution at the index sync; its refusal | **Changed** (D4): the refusal carries `phasesProblem`'s reason and the line's home; every reader of the check half (the sync, `plannedPhaseUnits`, the tail drift) answers the same text. |
| `src/roadmap.ts` — `roadmapLineProblem` | — | **Added**: the unresolvable released line's one problem sentence; the establishment and the admission its two readers (P5). |
| `src/plan.ts` — `establishRoundSetup` | the strict check (0101 D5) and its problem | **Changed** (the sentence read from its one home; the output byte-identical). `applyTailDrift` untouched: its `blocked` arm carries the reason verbatim. |
| `src/executor-steps.ts` — the admission read (`admissionBlock`, `readExecutorAdmissionBlock`, the snapshot) | the person's gates; the snapshot's `config` answers | **Changed** (D5): `readRoadmapLineProblem` reads the line the next advance reads into the snapshot; the block answers it before the project-start gate. |
| `src/executor-coordinator.ts` — `menu`, `select`, `preview`, `heartbeat` | the held row, the claim's answer, the lease arms | Untouched, consistent: the held row and the claim carry the block by the standing derivation; a live lease is answered ahead of the admission (P20). |
| `src/transfer.ts` — the advance's `log()` sites | the stop lines | Untouched, consistent: the lines stay `log()` calls; the reply's composition is the daemon's. |
| `src/phases/registry.ts` — `phasesProblem` | the rule the value broke | Untouched, consistent: the reason's one home. |
| `../auto-server/src/op-journal.ts` | — | **Added** (D2/D3): the scope, the journal, the reply's composition — and the failed-write arm (the launching session's ruling, Decisions). |
| `../auto-server/src/daemon.ts` — the op dispatch; the observability routes | the reply envelope; the SSE responses | **Changed** (D2/D3's wiring; D6's two calls). |
| `../auto-server/src/ops.ts` — `runTransferOp`; the status vocabulary | the head sentence; the vocabulary | **Changed**: the held head sentence reworded to name what follows (the follow-up — D3), the design comment re-read, the vocabulary's comment names the two composed fields. `OpOutcome` untouched — the daemon composes the final body. |
| `../auto-server/src/observe.ts` — the tails, `TAIL_HEARTBEAT_MS` | the streams | Untouched, consistent: the cadence stands; the release is the route's (the executor routes' own placement). |
| `docs/protocol.md` | the admission derivation's prose | **Changed**: one sentence under Gates and terminal steps; no fenced block moves (P13 — `blocked`, `config` and `person` are standing vocabulary). |
| `docs/structure.md` | the module index | **Changed**: two clauses (the Logging row, the Roadmap grammar row). |
| `../auto-server/README.md`, `../auto-server/docs/daemon.md` | the op reply's shape; the data directory | **Changed**: the stop lines and `record`; the journal's location and name; the transfer surface's paragraph (its "The daemon log carries the detailed advance output" named a file the launcher's redirection decides — the record's `daemon.log` was stale while the live output went elsewhere); since the follow-up, the reworded held head sentence quoted and the failed-journal reply's shape named. |
| `packages/auto` — the CLI shell | prints the core's lines itself | Untouched, consistent: no sink installed, byte-identical (P10). |
| `prompts/executor.md` | the claimant's runbook | Untouched, consistent: the answer is the standing `blocked` `config` shape addressed `person`; the person's acts (repair the line, commit) are the manual's standing ones. |
| `test/log.test.ts`, `test/phases.test.ts`, `test/executor-roadmap-line.test.ts` (+ `test/lanes.ts`), `test/executor-steps.test.ts`; `../auto-server/test/ops.test.ts`, `test/observe.test.ts` | the pins | **Changed / Added**: see the enactment table. |
| A non-blocking wire record for a later round's line | — | **Deliberately deferred** — under Residuals. |
| The malformed (near-miss) roadmap bullet at the wire | — | **Deliberately deferred** — under Residuals. |

Tier touched is requirement (no principle moves; no operating default flips).

Premises this ruling changes: the op reply's design comment in
../auto-server/src/ops.ts — "The advance's own lines stream to the daemon's
console … the op answers the exit vocabulary's meaning": the streaming and
the vocabulary stand, the console's exclusivity does not (re-read under
Decisions); the enacting brief's own "the head sentence stays first and
unchanged" — released by the launching session's follow-up: it stays first,
and names what follows (re-read under Decisions); 0067's "`lines`, the CLI's
own output" (the status vocabulary's
letter) — widened by the two composed fields; 0101 D6's tail re-derivation —
re-read and standing (its refusal's letter changes, its moment and scope
not); 0101 D5's strict check — re-read and standing (now the sentence's one
home, a second reader); 0329's line grammar — untouched (a line that parses
and does not resolve was always its refused case; the wire now answers it
too).

## The ruling

**D1 — the log seam gains a sink.** `setLogSink(consumer)` in src/log.ts:
`log()`, and `vlog()` where it records (verbose or audit), hand the consumer
the un-stamped text of each printed line, one call per line, after the
terminal and the file have had it. Process-global like the switches beside
it; undefined is the floor. A consumer that throws is silenced — the file
write's own rule (the log side never throws into a turn). The seam knows a
consumer of text: never a daemon, a data directory or an operation.
Derives P14 (the core never knows the shell — the host injects a consumer;
five lines, no shell knowledge), P10 (unset, byte-identical — the CLI shell
installs none), P12 (a printed line is no longer lost between the terminal
and the file), P18 (the seam by which a plain-file record is written).

**D2 — every operation's run has its own scope, and a journal.** The daemon
wraps each `op.run` in a per-request log scope (an `AsyncLocalStorage`
holding that request's buffer; the core seam's sink — installed once per
daemon start, the same function every time — pushes each line into whatever
scope the call runs in). The storage is keyed by the async context, never by
daemon or request field: two daemons of one process share it, and concurrent
operations on different projects never mix lines. When the run settles (a
reply or a throw), the buffer is written under the data directory —
`<data-dir>/ops/<project>/<YYYY-MM-DD_HH-MM-SS>-<segment>.log`, UTC to the
second (the core's own `run-<stamp>.log` spelling), exclusive creation with a
numeric suffix on a same-second run of the same segment (exercised live by
the probe) — the lines exactly as printed, one file per run, nothing else.
A run that printed nothing writes nothing and carries no `record`. A write
that fails is loud on the daemon's console and never reaches the operation's
outcome — the held reply keeps its lines (D3's failed-write arm).
Derives P6 (the scope is derived from the call's own context — nothing
persisted beyond the journal file, no request state, no registry entry),
P18 (a plain file under the daemon's own data directory, readable without
the daemon; best-effort as the core's journals are), P12 (a journaling
failure surfaced, never swallowed, never failing the operation), P17 (the
one writer per file is its own request; scopes disjoint by construction),
P20 (an operation's outcome never turns on its record).

**D3 — the reply carries the core's stop lines.** After `op.run` returns,
the daemon composes the final body over the operation's own: a refusal or a
hold (a non-200 status, or a nonzero `code`) appends to `lines` the **stop
tail** — the run's own lines from the first stop head (`⏸`, `⚠` or `✗` at a
line's start; the corpus's own markers) to the end, or all of them when no
head stands — then a last line naming the full record, `full record: <journal
path>`. The tail and that line read the buffer — the daemon's memory of the
run, never the file — so when the journal could not be written (the launching
session's ruling: the head sentence true in every case, journal written or
not) the tail still rides and the last line names the failure instead,
`full record: not written (<the error's first line>)`, the body carrying no
`record`. A served operation carries the `record` field alone — and its own
body alone when the write failed, claiming no lines. The operation's head
sentence stays first and the `error` field carries it; since the launching
session's follow-up the transfer operation's held sentence names what
follows — `⏸ the advance held (exit N): a gate, pending work, a missing
distillation, a round-close check, or a state error — the advance's own lines
follow; the full record is named last` (the enacting brief had pinned it
unchanged; its old clause named the console as the lines' seat, which this
decision ended); `ops.ts` composes
none of it (`OpOutcome` untouched — the daemon composes, the cleaner seam:
one module, `src/op-journal.ts`, owns the scope, the file and the reply).
The filter, decided by reading what a held advance prints: every hold's
block is a `⏸` head, its indented detail and its next line(s) (`gateStopLines`,
`roundCloseRefusalLines` — the `⚠` lead under the head — the wall's and the
analysis gate's lines); what precedes the head is the `✓` and `ℹ` record of
what landed on the way (a constructed audit unit, an installed brief), the
journal's alone. Unbounded by design — the tail is the stop's own rendering,
the same lines the CLI prints. Derives P8 (every surfaced line teaches its
remedy — the stop's own teaching reaches the caller; the fixed sentence
taught only a console), P12 (a hold is answered by its cause — three
RED-scan holds and a state error are told apart by their lines; a journal
that cannot be written renders its fallback — the lines still delivered,
the failure named in the record's line — never a clean claim), P18 (the
record outlives the console: a file, a path in the reply), P5 (one home for
the composition; the sentence's one spelling stays `ops.ts`'s), P2 (the
person's bracket is reached with its cause — nothing consumed, the stop
surfaced whole).

**D4 — the tail re-derivation's refusal teaches.** `phaseSync`'s throw
carries `phasesProblem(phases, types)` and the line's home: `invalid phases
value "…" — <the rule the value broke, the known types named> (a round's
phases value comes from its \`- R-NN <phases> — <goal>\` line under ##
Roadmap in docs/analysis.md: the release gate judges a line once, and an
edit after the release is caught here, at the advance)`. It surfaces through
`phaseFlowBlockedLine` as `⏸ phase flow blocked: …`, exit 1, and through D3
in the reply. In practice an unresolvable value reaches this check from the
roadmap alone — the config key is strict-validated at its load and at the
request. Derives P8 (the refusal names the rule, the known types — the
field's letterless three among them — and where the line lives), P12 (fail
loud with the cause, never a bare value), P5 (`phasesProblem` the reason's
one home; the teaching composed, not re-spelled).

**D5 — the wire's admission answers the line the next advance reads.** The
snapshot reads the released roadmap line the next advance reads
(`readRoadmapLineProblem`) and judges it by the establishment's own strict
check — `resolvePhases(phases, loadPhaseTypes(dir)) === null`; present, the
admission block answers `blocked { reason: "config", actor: "person", detail:
"<the establishment's problem sentence> — repair the line under ## Roadmap
and commit" }` before the project-start gate. The preview, the menu's held
row and a claim carry it; a live lease stands over it — the coordinator
answers the lease ahead of the admission (`preview`, `select`, `heartbeat`
renew first), exactly as the standing `config` block is treated (P20,
pinned). The sentence is the establishment's — one home,
`roadmapLineProblem` in src/roadmap.ts, two readers. **The reason is
`config`**: the class every declared surface the person repairs answers here
(the policy read's grammars, the render gate's refusals, the mode record's
refusal, the retired subtask's stored value); `unreadable` names a
repository git cannot read — the admission's own first arm. **The scope is
the line the NEXT advance reads, and no other** — each state's own reader in
src/transfer.ts: an established round not yet complete reads its own
(`rederiveTail`, the field's shape); a complete round reads the next
round's (`roundOpen` → `establishStop`); a directory with no index reads the
round `currentRound` names (`projectStart`); an open round's next advance is
its close, which reads none. m mode never consults the roadmap
(`resolveRoundPhases`' own short-circuit) and neither does the arm; a
custom-type table that does not load is its readers' failure, as it is the
establishment's. The brief worded the trigger "any released line"; the
measurement narrows it — a later round's line and a spent line are answered
at their own advance, where the establishment (0101 D5) and D3 now teach —
because blocking an open round's in-flight grants on a line nothing reads
for rounds to come is a finding enforced before its moment. Derives P8 (the finding
blocks at the advance that reads it — the wire's own deferral target; the
held row teaches the repair), P20 (in-flight grants are never destroyed or
held for a later round's line; a live lease renews through the refusal),
P12 (the wire no longer grants over a line every advance refuses — the
uncertain reading resolves toward the person's stop), P19 (the scope is the
measured consumer's: the field's shape, reproduced; the wider scope has no
instance), P21 (built for the line the next advance reads; the wider trigger
declined with its own), P6 (derived from the released document at every
read; nothing persisted).

**D6 — the streams release the request timeout.** The two streaming
observability routes (`log`/`events` through `tailResponse`,
`status-events`) call `server.timeout(request, 0)` before returning the
stream — the executor routes' own call. The plain `status` read keeps the
default. Derives P12 (a stream that dies silently is a degradation; the
release removes the quiet cut and the warn), P19 (the timeout measured on
the runtime before the change: the sweep, the reset, the release), P20 (an
observer's connection is not destroyed under a live run).

**Declined.**

- *Returning the lines from `transferDeterministic`* (an outcome object
  beside the exit code): dozens of `log()` sites across the advance's
  callees, each an edit to thread a collector; the CLI prints them as they
  are. The sink reads the lines where they are printed.
- *A process-global buffer* behind the sink: concurrent operations on
  different projects would mix their lines; the scope is the async
  context's.
- *`ops.ts` composing the reply* (the journal's knowledge in every op): one
  module owns the composition; the ops keep their vocabulary.
- *A header on the journal* (the op, the project, the exit code): the name
  carries the segment and the time, the directory the project; the reply's
  own body is the HTTP record. A plain file of lines.
- *A cap on the stop tail*: the tail is the stop's rendering; a bound is a
  residual with its trigger.
- *Judging every released line at the wire* (the brief's letter): D5's
  scope, with its reason there; and *a non-blocking wire record for the
  lines not yet read* — the menu's `pending` carries gate and demand rows
  by kinds the coordinator owns (another unit's file); recorded under
  Residuals.
- *A timing test for D6 at the default timeout*: past 10 s a run; the pin
  reads the call (the daemon's server wrapped at `Bun.serve` for the test
  alone), red without the two calls, and the runtime's behavior is
  measured in the scratch experiment the ruling cites.

## Decisions

- **0067's operation reply is amended in its `lines` letter.** "Body carries
  `code`, the CLI's own exit code, and `lines`, the CLI's own output": the
  daemon composes two fields over every body — `record`, and on a refusal
  the stop tail inside `lines`. The op's own lines stay the CLI's.
- **The op reply's design comment is re-read.** "The advance's own lines
  stream to the daemon's console (the core's log seam)": the streaming
  stands — the console still carries them — and is no longer the whole of
  it: the lines are caught per request, journaled, and the stop tail rides
  the held reply. The comment says so.
- **The held head sentence is reworded** (the launching session's
  follow-up, the same day — the enacting brief's "the head sentence stays
  first and unchanged" released on the enacting session's seventh residual).
  `⏸ the advance held (exit N): a gate, pending work, a missing
  distillation, a round-close check, or a state error — the daemon's console
  carries the advance's own lines` named the console as the lines' seat and
  was true only there; the reply now carries them, and the sentence says
  what follows it: `… — the advance's own lines follow; the full record is
  named last`. It is prose in its one home (src/ops.ts `runTransferOp`), no
  protocol vocabulary — no ratchet moves; the success sentence stands (a
  served reply's `record` names its journal, and it claims no lines). Both
  claims are the daemon's composition by construction — every held exit of
  the advance prints at least one line (a scan of src/transfer.ts at this
  tree; the one indirect exit's helper prints its own `⚠` line), and the
  record's line is appended last — and failed together in one degraded
  state, a journal write that could not be made, until the ruling below
  closed it.
- **The held reply keeps its lines when the journal cannot be written** (the
  launching session's ruling, the same day, on the enacting session's
  proposal: the head sentence is true in every case, journal written or
  not). The buffer is the reply's source, the file the durable copy —
  `JournaledOp` carries the run's lines beside the record and the write's
  error, and `opReplyBody` reads the lines for the tail whatever the file
  did. The record's line comes last either way — the path, or `not written
  (<the error's first line>)` — and the `record` field rides only a written
  journal. A served operation is unaffected: its line claims no lines, its
  body is its own with or without a `record`. Derives P12 (a degradation
  renders its fallback — the lines still reach the caller, the failure is
  named in the record's line, the console stays loud; never a clean claim),
  P20 (an operation's outcome never turns on its record), P5 (the
  composition's one home; no second journal location and no retry — a
  durable write that failed is not a transient fault to wait out), P18 (the
  record a plain file whenever it can be one). Measured: with the
  bare-body return restored, the test reads the head alone; with the
  change, green.
- **0101 D5 and D6 are re-read and stand.** The establishment's strict
  check and the tail's re-derivation are the two readers of one predicate;
  the sentence they share has one home, and the tail's refusal now teaches
  as the establishment's does. Their moments and scopes are unchanged.
- **0293/0223's executor-route timeout placement is re-read and stands**:
  the observability routes join it.

Derives P2 (the person's stop reaches them with its cause — the hold, the
gate, the line — never a sentence pointing elsewhere), P5 (one home each:
the sentence, the reason, the composition; the sink the one seam), P6 (the
scope derived per call; nothing persisted beyond the journal), P7 (the stop
head is a marker grammar — `⏸`/`⚠`/`✗` at a line's start — never a reading
of content), P8 (each finding at its moment — the tail's refusal and the
wire's answer where the advance reads the line, the reply's stop lines where
the stop is; every line teaching its remedy), P10 (the floors pinned: no
sink, a resolvable line, an unreleased roadmap, m mode, a spent or later
line, an open round, the CLI shell — byte-identical), P12 (fail loud: the
bare value, the fixed sentence, the silent grant, the quiet cut and the
clean claim over a failed journal each ended), P13 (no vocabulary act — `blocked`, `config`, `person` standing; the
protocol-doc ratchet green in both packages; the head sentence prose in its
one home, reworded there alone), P14 (the core's seam generic; the daemon's knowledge in the daemon), P16
(no project fact in code — the estate's lane names appear in this record
alone), P18 (a plain file, a path in the reply, readable without the
daemon), P19 (the field record cited; the reproduction, the red-then-green
suites and the timeout measured on the committed tree and the runtime
before any change), P20 (a live lease stands over the wire's refusal; the
observer's stream is not cut; an operation's outcome never turns on its
record), P21 (built for the measured consumer; the
wider wire scope, the header, the cap and the timing test declined, each
with its reason). Amends 0067's `lines` letter as restated above.

## Enactment

| The change | The test home |
| --- | --- |
| D1 `setLogSink`, `deliver` (src/log.ts) | `test/log.test.ts` — the un-stamped text of every printed line, a silenced `vlog` reaching nothing, a throwing sink never throwing into the turn, unset the floor |
| D2/D3 `src/op-journal.ts`; the dispatch's wiring and `openOpJournal` (../auto-server/src/daemon.ts) | `../auto-server/test/ops.test.ts` — a held advance (exit 2, the analysis gate) carrying its stop lines and `full record:` behind its head sentence — pinned with both its claims, a stop line following it and the record's line last — the journal holding the same lines, a served advance carrying `record` alone; two operations on two projects started together, each journal its own lines alone; a journal path that cannot be written (a file where the directory should be) — the held reply keeps its stop lines, its last line names the failure, no `record`, a served operation unaffected; the exit-1 arm with D4's teaching in the reply |
| D4 `phaseSync`'s refusal (src/phases.ts) | `test/phases.test.ts` — the message for the estate's spelling (the letterless three named) and a preset-form failure, at the sync, the planned units and the tail drift; `test/executor-roadmap-line.test.ts` — the advance's own output, exit 1, the teaching line |
| D5 `readRoadmapLineProblem`, the admission arm, the snapshot field (src/executor-steps.ts); `roadmapLineProblem` (src/roadmap.ts); its reader in `establishRoundSetup` (src/plan.ts) | `test/executor-roadmap-line.test.ts` (+ `test/lanes.ts`) — the field's shape (preview, admission, the held row, a claim, the repair); the floors (resolvable, unreleased, m mode); the scope (a later line, a spent line, a complete round's next line, an unestablished project's first, an open round); a live lease's heartbeat renewing |
| D6 the two `server.timeout(request, 0)` calls (../auto-server/src/daemon.ts) | `../auto-server/test/observe.test.ts` — the three SSE routes release their request's timeout, the status read untouched |
| The vocabulary's letter, the journal's location and name, the tails' release (README, docs/daemon.md) | `../auto-server/test/docs-truth.test.ts` green (the pinned surfaces unmoved) |
| The admission derivation's sentence (docs/protocol.md); the two index clauses (docs/structure.md) | `test/protocol-doc.test.ts`, `../auto-server/test/protocol-doc.test.ts` — green, no fenced block moved |
| `AGENTS.md` (one navigation line), `plans/INDEX.md` | this document |

## Residuals

- **A later round's line and a spent line have no non-blocking record at the
  wire** before their own advance: the admission blocks only where the next
  advance reads; a note for the rest wants a `pending` row kind the
  coordinator owns (another unit's file at ruling time). Trigger: a field
  record of a later line met late at its establishment.
- **The malformed (near-miss) roadmap bullet keeps the wire's standing
  answer** (`project-start`, or a grant): it parses as no line, so no
  reader of the phases value sees it; the advance teaches at its own stop
  (`roadmapAdvanceStop`, 0332). Trigger: a field record of a claimant
  reading `project-start` over a malformed bullet.
- **The stop tail is unbounded.** It is the stop's own rendering; a gate
  listing thousands of problems would flood a reply as it floods a
  terminal. Trigger: a reply whose tail floods a reader.
- **A thrown operation's 500 body carries no `record`** (the journal of the
  lines before the death is written, the reply is the daemon's error).
  Trigger: a record where the lines before a throw were needed at the
  caller.
- **The first journal of a daemon process may lead with the core's one-time
  switches line** (`⚙ experimental switches (full): …` — the server profile
  records verbose detail, the sink rides the record level). Never a stop
  head, so never in a reply's tail. Trigger: a reader misled by it.
- **The 500 path and the daemon's own 409s are not journaled** (no
  operation ran). Trigger: a record.
- **A held operation that printed nothing answers its own body alone.** The
  transfer head sentence's first claim would then be unmet — no line follows
  — and no instance stands: every held exit of the advance prints at least
  one line (the scan under Decisions); the journal-write half of this
  residual the launching session's ruling closed (Decisions). Trigger: a
  transfer held reply with no line after its head.

## Site-side

No estate-side act is owed. The lanes' lines are the person's documents: the
repair D4 and D5 teach — restore the line to a value that resolves (the
letterless types by their ids, comma-separated) and commit — is the estate's
to make, never a session's. On the first daemon build carrying this change —
the daemon is the person's to restart — a held transfer answers its own
lines, and a lane whose round line does not resolve answers `blocked`
`config` at `ready` instead of granting. Nothing in the estate's directories
was written or read by this change.

## Measurement

Red on the unfixed tree, green after. `test/executor-roadmap-line.test.ts`
on `0b6f9f8a7`: three of its four tests fail (the field's shape, the scope,
the live lease) and the floors test passes — as floors must; after the
change 4 of 4. `../auto-server/test/observe.test.ts`'s timeout pin with D6's
two calls removed: `Received: []`; restored: green. The journal's three tests
green on the first run after the change; one of their own expectations was
corrected by the run (the switches line — residual 5).

Before the change, on `0b6f9f8a7`: the core suite 1,882 tests across 111
files, the daemon suite 131 across 19, the CLI 141 (one standing skip)
across 3 — all passing. After: the core suite 1,888 tests across 112 files,
the daemon suite 135 across 19, the CLI 141 (one standing skip) across 3 —
all passing, 0 fail; `tsgo --noEmit` clean in the
three packages; the documentation ratchets green (the protocol-doc ratchets
in both packages, the lane manifest, the import direction, the docs-truth
pin).

The probe (a daemon from the working tree on port 46003 — never the
estate's — a throwaway data directory under /tmp, a temp project seeded by
hand with config `am`, an established R-01 and a released analysis; the
daemon killed afterwards): the transfer over the resolvable line answered
409 exit 2 — the head sentence, `⏸ nothing to advance: R-01.P01 analysis
still holds 1 pending task(s) — execute them first: the executor protocol
(POST /projects/<p>/executor/claim — execute grants); the boundary follows
their completion`, `full record:
/tmp/probe-0346/data/ops/proj/2026-12-04_12-53-58-transfer.log`; after the
person's edit past the release, committed, 409 exit 1 — the head sentence,
D4's `⏸ phase flow blocked: invalid phases value "asmdtvk" — unknown phase
type(s) asmdtvk (known: analysis, design, implement, test, acceptance,
knowledge) (a round's phases value comes from its …)`, `full record:
/tmp/probe-0346/data/ops/proj/2026-12-04_12-53-58-transfer-2.log` (the
same-second suffix arm, live); `executor/ready` answered `claimable: []`
and the held row `{ kind: "blocked", reason: "config", actor: "person",
detail: "the roadmap of docs/analysis.md plans R-01 with \"asmdtvk\", which
this project cannot establish: … — repair the line under ## Roadmap and
commit" }`; both journals held exactly their reply's lines; the log tail
opened with no timeout warn.

The follow-up (the held head sentence): the pin moved with the sentence.
`../auto-server/test/ops.test.ts` reads the reply over the live daemon
harness and asserts both of the sentence's claims — the head first, a stop
line following it, one `full record:` line and it last. The probe above ran
on the enacting commit, with the earlier sentence; its captured shapes
stand, the head being one line before and after. The suites after the
follow-up: the counts above, 0 fail; `tsgo --noEmit` clean in the three
packages.

The ruling's change (the failed-write arm): its test red with the
pre-change bare-body return restored at the top of `opReplyBody` — the held
reply's lines read as the head alone — and green with the change. The suites
after it: the daemon suite 136 across 19, the core suite and the CLI as
above, 0 fail; `tsgo --noEmit` clean in the three packages.

## The record

The INDEX row (plans/INDEX.md, after row 0343):

| doc | what it ruled | status | principles | code homes | release |
| --- | --- | --- | --- | --- | --- |
| 0346-the-held-advance-carries-its-own-lines | Enacts the estate's record of 2026-12-04 (the 46-hour hold): a person's edit of a round's released roadmap line past its release AND past its establishment — the letterless custom types spelled as letters, `asmdtvk` — was validated nowhere; every advance's unstarted-tail re-derivation threw one bare line (`⏸ phase flow blocked: invalid phases value "asmdtvk"`, exit 1), the daemon's transfer operation answered one fixed sentence naming a console the launcher had sent to a file the runbook misnamed, and the wire kept granting the round's units (`claimable: [T-001:execute]`, `pending: []`) — reproduced on the committed tree (`0b6f9f8a7`) before any change. Six decisions: D1 the core's log seam gains a sink (`setLogSink` — the un-stamped text at the record level; a consumer, never daemon knowledge); D2/D3 every operation's run is wrapped in its own log scope (an `AsyncLocalStorage` keyed by the async context — concurrent operations on different projects never mix lines) and journaled under the data directory (`<data-dir>/ops/<project>/<UTC stamp>-<segment>.log`, plain lines, best-effort), and a refused or held reply carries the core's stop tail — the buffer from its first stop head (`⏸`/`⚠`/`✗`) on, whole when none stands — behind the head sentence, which the launching session's follow-up reworded to name what follows (`… — the advance's own lines follow; the full record is named last`), ending in `full record: <path>` — or, when the journal cannot be written (the launching session's ruling: the head sentence true in every case), the stop lines still riding the buffer and `full record: not written (<the error's first line>)` last, no `record`; a served reply carries `record` alone (the daemon composes the body; `ops.ts` composes none of it); D4 the tail re-derivation's refusal teaches — `phasesProblem`'s reason and the line's home (the estate's teaching names the letterless types); D5 the wire's admission answers, as the person's `blocked` `config`, the released roadmap line the NEXT advance reads and cannot establish (the establishment's own strict check; one sentence, `roadmapLineProblem` — an established round not yet complete reads its own line, a complete round the next round's, an unestablished directory the round `currentRound` names, an open round's next advance none) — at the preview, the menu's held row and a claim, before the project-start gate; the brief's "any released line" narrowed to the line the next advance reads (P8's moment, P20's in-flight grants, P21's measured consumer), a live lease standing over it; D6 the two SSE observability routes release the request timeout (`server.timeout(request, 0)` — Bun 1.4.4 measured: a stream under `idleTimeout` 1 or 2 cancelled at the first timer sweep ~4 s, frames flowing or not, against the tails' 15 s heartbeat). Two premises of the brief corrected by measurement: the field's path is the tail re-derivation, not the establishment (whose strict check already teaches); the estate's edit was post-establishment — one met before it is caught by the analysis gate, taught. Measured on the change: a daemon's first journal leads with the core's one-time switches line (the profile records verbose detail, the sink rides the record level). Premises this ruling changes: the op reply's design comment ("The advance's own lines stream to the daemon's console") — the streaming stands, the console's exclusivity does not; 0067's `lines` is "the CLI's own output" widened by the composed fields. Declined: returning lines from `transferDeterministic` (dozens of `log()` sites), a process-global buffer (concurrent operations would mix), a header on the journal, a timing test at the default timeout. Residuals: a later round's or a spent line has no non-blocking wire record before its own advance (trigger: a field record of a later line met late); the malformed (near-miss) roadmap bullet keeps the wire's `project-start`/grant answer (trigger: a record); the stop tail is unbounded (trigger: a reply whose tail floods a reader); a thrown operation's 500 body and the daemon's own 409s carry no `record` (trigger: a record); a daemon's first journal may lead with the core's one-time switches line (trigger: a reader misled by it); a held operation that printed nothing answers its own body alone — no instance: every held exit of the advance prints a line (trigger: a transfer held reply with no line after its head) | active-authority | P2, P5, P6, P7, P8, P10, P12, P13, P14, P16, P18, P19, P20, P21 | src/log.ts (`setLogSink`), src/phases.ts (`phaseSync`), src/roadmap.ts (`roadmapLineProblem`), src/plan.ts (`establishRoundSetup`, the reader), src/executor-steps.ts (`readRoadmapLineProblem`, `admissionBlock`), ../auto-server/src/op-journal.ts, ../auto-server/src/daemon.ts, ../auto-server/src/ops.ts (the held head sentence, comments), test/log.test.ts, test/phases.test.ts, test/executor-roadmap-line.test.ts (+ test/lanes.ts), ../auto-server/test/ops.test.ts, ../auto-server/test/observe.test.ts, ../auto-server/README.md, ../auto-server/docs/daemon.md, docs/protocol.md (prose), docs/structure.md, AGENTS.md, plans/INDEX.md | (open — ships with the next release) |

The AGENTS.md navigation line (under *Executor protocol and daemon (the pull
path)*):

- The held advance carries its own lines (the op reply's stop lines, the
  daemon's per-op journal in the data dir, the roadmap line's teaching at
  the advance and at the wire's head sweep) → `src/log.ts` + `src/phases.ts`
  + `src/roadmap.ts` (`roadmapLineProblem`) + `src/executor-steps.ts` (the
  admission read) + `../auto-server/src/op-journal.ts` +
  `../auto-server/src/daemon.ts` (0346)
