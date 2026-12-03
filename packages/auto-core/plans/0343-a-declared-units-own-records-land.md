# 0343 — The record-seat class: a declared unit's own records refused by the landing fence (twelve field recoveries) — the own-directory rule at every tier and the formulation collect answering the fence early, enacted

Status: **enacted, 2026-12-03.** The estate's twelfth recovery of one class
(igb `4c80f8e`, 2026-12-03 — "the stash-first receipts class, its twelfth
instance"): a declared unit's share carried its own test-lane records —
`testplan.md`, `test-log.md`, `testhands/*.md` under the unit's own
`docs/T-NNN/` — and the landing fence refused them after the work was done;
the person stashed the records out, let the share settle, and restored them
after. plans/0337 named the first refusals lawful ("the six record seats
genuinely undeclared in the plan's `Touches:` key, the prospective defect
riding the plan's own fix channel") and plans/0338's Site-side repeated it;
the plan's own channel swept the seats in (`683723d`, `204c5f9`) and the next
share landed (`4c80f8e`) — the patch working per unit, the next plan
formulated the same way meeting the same refusal. This change rules the
structural end — the tool-side answer the maintainer's instruction of
2026-12-03 names (AGENTS.md, `d4094e2c4`): a field issue is never resolved
by modifying the target's state, and the first question is the systemic one
— a structural rule in the code, a check at planning time, a teaching in
the manual; the instruction reverses the same day's direct amendment of an
adoption site's plan documents, the sweep this record cites. Every answer
below was reproduced on the committed tree (`e5299a017`) before any change
(P19); two of the brief's premises are corrected by the measurement, the
admission question it left open is closed by it, and the candidates
declined are named below.

## The finding, reproduced

**The field, measured read-only** (the igb lane at `4d297ee`, and its
history): before the sweep, T-068's `Touches:` named its two source seats
(`683723d^`) and T-069's its one (`204c5f9^`); `Artifacts:` named the source
seats, `docs/T-NNN/handoff.md` and the four `docs/T-NNN/testhands/*.md`
receipts; `testplan.md` and `test-log.md` sat in neither key — the lane
protocol produces them. After `204c5f9`, T-068..T-074 declare the six seats
beside the code (T-069 exec 2 carried `test-log.md` and settled with no
recovery). The plan holds ten units (T-067..T-076) and 54 declared
artifacts; T-075 declares `docs/T-075/`, T-076 the shared
`docs/capability-catalog.md` beside `docs/T-076/` — the documentation tier.

**The mechanics, re-derived.** The fence (`permitted`,
src/executor-coordinator.ts) refuses the standing set first (the workdir,
`.opencode`, every `AGENTS.md`, `todo.md`/`done.md`, `subtasks.md`, the index
family), admits the handoff, then reads `entry.scope ?? entry.touches`. The
scoped tiers — the documentation-scoped same-tree lease and the worktree
lane — persist a **reservation** at the claim: `scopedDecision` computes
`docScope(route.task)`, plans/0099 D1's own-directory rule — the declared
`Touches:` plus the unit's own `docs/T-NNN/`, "always … whether or not the
planner listed the directory". A declared unit on the **serial floor**
carries the raw declaration and nothing else (`touches`, no `scope`; the
grant itself carries neither — the menu's `claimable[].touches` is the
wire's per-unit declaration). So the rule 0099 wrote for "everything the
design calls its scope" reached two of the three tiers. And
`roleOf("docs/T-NNN/testplan.md")` is `artifact`, never `freeform`
(`PROCESS_DOCS` matches every `docs/T-*` path; roles.ts's "free-content
family" is the standardization boundary's sense, not the role) — so the
undeclared floor's `roleOf(path) === "freeform"` refuses the records too.

| State (measured on the pre-fix tree `e5299a017`) | The share's report, or the act | After the change |
|---|---|---|
| **declared serial floor** (igb's tier — every unit declares, no lane tier): code beside its own `testplan.md`, `test-log.md`, `testhands/*.md` | `blocked/isolation actor:executor "Resolve out-of-scope edits before replaying: docs/T-001/test-log.md, docs/T-001/testhands/build.md, docs/T-001/testplan.md."` — the holder's own remedy; the records set aside, the share lands | **lands**; the records in the share's commit, the verify closing the unit over them |
| declared serial floor, a **fix round** rewriting a receipt | `"Resolve out-of-scope edits before replaying: docs/T-001/testhands/build.md."` | lands |
| declared serial floor, the **lease dead**, the records retained in the tree; a successor's claim | `blocked/isolation actor:person "The previous attempt's workspace needs inspection before continuation."` — no executor move; the person stashing the records | grants; the share lands with the retained records |
| declared serial floor, the person's **in-window commit under the unit's own directory** | lands over it (0339's class — the walk's line; the commit outside the raw declaration) | refused — 0339's surface cause naming the path, the order; the order releases it |
| **undeclared floor**: the same records | **refused, the same letter** — 0259's ruled floor, not "lands" | byte-identical |
| **doc tier** | lands (the reservation is `docScope`'s) | byte-identical |
| **worktree lane** | **lands already** — the same reservation since 0099/0253 (0259's residual 1) | byte-identical |
| **the admission** (scoped tiers, the neighbor's lease dead): a sibling declaring only a shared file INSIDE the reserved unit's own directory (raw declarations disjoint — 0099 D1's own case); a sibling declaring `docs/`, or `src/` in the lane tier | `wait/in-flight "T-001 reserves an overlapping scope until settlement."`; a disjoint sibling grants | byte-identical |
| the serial floor with a live declared unit | `wait/lease-held` — the reservation whole-tree | byte-identical |
| **the park release note** (0096 D7): the blocker declared and wrote an evidence doc under the parked task's own directory — 0259's own shape | the resumed task's re-merge surface names nothing of it (the note intersects the raw `Touches:`) | names it — the surface reads the same set |

**Two premises corrected, one question closed.** (1) The brief's control
"the undeclared floor (lands)" measured false: both serial floors refuse the
records identically, so the declaration narrows nothing — the field's class
is the declared serial floor's missing own-directory rule, and 0259's
explicit P10 floor for the undeclared unit
("an undeclared unit's every `docs/T-*`/`docs/R-*` write still refuses",
pinned by `test/executor-steps.test.ts`) is kept byte-identical. (2) The
worktree lane is not the class: its reservation was `docScope`'s already.
So the class is **one tier**, the declared serial floor — where every
formulated unit of a project without `treeLanes` runs. (3) The admission
question is closed by measurement: the scoped tiers already compare
**effective** scopes on both sides (`scopedDecision`: the candidate's
`docScope` against each reserved neighbor's persisted scope — the exact
case 0099 D1 said a raw comparison would miss); the raw `readyUnits`
comparison retired with the push scheduler (0317 — `readyTasks` carries no
`touches` clause at all); the serial floor's reservation is whole-tree. No
admission moves.

**Why the holder had no move.** The refusal is addressed `executor` — "the
holder's own uncommitted edit remains its remedy" — but the remedy is to set
the records aside: the unit's `todo.md` is never-set, so the declaration is
the person's to amend (T-068's `6bcda92`, inside the booked window — the
chain plans/0337 measured into the HEAD-move deadlock). At landing the work
is done and the planner is gone; at formulation the planning session holds
both declarations. That asymmetry is the complement's ground.

## Category scope

The requirement family: **the landing fence's effective scope** — the unit's
write surface as 0248 D5 ruled it and 0259 restored it (`entry.scope ??
entry.touches`, the never-list dominating), the scoped tiers' reservation
(0253), 0099 D1's own-directory rule — together with its early moment, the
formulation collect's reading of the planned declarations (0276 D5). Its
home-set, enumerated at ruling time:

| Home | Disposition |
| --- | --- |
| `src/lane-scope.ts` — `docScope` | **Changed** (its comment, and the parameter widened to a readonly declaration): the rule's one home, its letter now every declared unit the fence judges. The name is 0099's and stays. |
| `src/executor-coordinator.ts` — `permitted` | **Changed.** The scope line: a reservation where the scoped tiers persisted one, else the same set derived from the entry's claim-time declaration through `docScope`. |
| `src/executor-coordinator.ts` — `formulationProblems`, `artifactScopeProblems` | **Changed**, **Added.** The complement: every planned task's `Artifacts:` read through `permitted`. |
| `src/task-handoff.ts` — `parkReleaseNote` | **Changed.** The re-merge surface (0096 D7 — the blocker's changed paths ∩ the parked task's scope) reads `docScope`'s set for a declared task; a task that declares nothing keeps "everything it changed". The template's copy ("files this task also touches") stays true. |
| `src/executor-coordinator.ts` — `scopedDecision`'s reservation, `scopeCandidates`, `reserved()`, `serialReservation()`, `siblingDirt`, `reportedChanges`, `settleShare`'s fence call, `neverSetRows` | Untouched, consistent: the reservation is `docScope`'s as before; the entry's `touches` and `scope` persist exactly as before (the serial reservation keys on `scope`'s absence — never populated here); the refusal's actor and letter unchanged. |
| `src/executor-coordinator.ts` — `landingBase` (0339), `preview`'s continuation check, `fixing`'s workspace check | Untouched in code: each reads the one predicate, so each answer moves with it — the takeover and the fix continuation now pass over retained records; 0339's bound narrows by the own directory (pinned). |
| `src/executor-coordinator.ts` — `executorTypeCatalog`, `neverPaths`, `driverExclusive`, `standingRefusal`, the formulation family arm | Untouched, consistent: the letter `unit-effective` is the ruling's own word for the set (its definition moves in the spec and the manual); the never-set precedes every scope arm. |
| `src/executor-steps.ts` — the execute step's `touches`, the fix follow-up's | Untouched, consistent: the wire carries the raw declaration (P13 — no payload moves; P10 — every scoped-tier grant byte-identical). |
| `src/tasks.ts` — `readyTasks`, `newTaskProblems`, `plannedTaskProblems`, `unitProblems` | Untouched, consistent: no `touches` comparison since 0317; the per-task document grammar stands; the complement lives beside the fence's predicate (tasks.ts never imports upward). |
| `src/document/roles.ts` — `roleOf`; `src/document/spec.ts` — `taskArtifactSpecs` | Untouched, consistent: the undeclared floor's reading; the declaration's one parser (the park's own). |
| `src/task-handoff.ts` — `parkCheck` | Untouched, consistent: `Artifacts:` keeps its one gate; the fence still never reads the declaration. |
| `test/executor-own-records.test.ts` (+ `test/lanes.ts` row) | **Added.** Thirteen tests: the defect (execute, fix, takeover), the never-set inside the own directory, the widening's bound, the floors (undeclared, the persisted entry, doc tier, lane tier, admission), the release note's surface, 0339's moved bound, the collect's three. |
| `test/executor-catalog.test.ts` | **Changed.** The declared arm over a declaration that does not cover the own directory, derived through `docScope`; the record seats join the corpus. |
| `test/executor-steps.test.ts`, `test/executor-worktree.test.ts`, `test/executor-head-move.test.ts`, `test/executor-staged-replay.test.ts`, `test/executor-continuation.test.ts`, `test/executor-dead-letter.test.ts`, `test/executor-idle.test.ts`, `test/executor-formulate.test.ts` | Untouched, consistent: green across the change — 0259's pins, 0339's, the formulate lifecycle's; no letter they pin moved. |
| `docs/protocol.md` | **Changed** (prose, no fenced block moved): the execute and fix bullets' write letters, the catalog's scope letter, the fence paragraph, the formulate bullet's checks. |
| `docs/structure.md` | **Changed** (the Doc lanes row alone): the fence's letter it summarized in passing ("only the declared `Touches`") corrected to the rule's, and `docScope` named the effective scope's one home. |
| `docs/principles.md` | Untouched, consistent: no principle moves; the ruling derives and amends plans' premises alone. |
| `prompts/executor.md` | **Changed:** one clause on the execute/fix write-surface sentence. `test/manual-prompts-ratchet.test.ts` **Changed**: one coupling arm (the sentence ↔ the derivation's anchors). |
| `templates/prompts/whole.md`, `templates/prompts/wrapup.md` (the doc-lane line), `src/formulate.ts` (the charter), `templates/prompts/_partials.md` | Untouched, consistent: the doc-lane concurrency line states the doc tier's letter and stays true; no teaching line moves (declined below). |
| `../auto-server/*` | Untouched, consistent: the shells never read `touches`; the wire's shapes unchanged. |
| `AGENTS.md` (one navigation line), `plans/INDEX.md` | **Changed.** |
| An undeclared unit's own records | **Deliberately deferred** — 0259's ruled floor; trigger under Residuals. |
| The catalog's per-unit carriage | **Deliberately deferred** — under Residuals. |

Tier touched is operating.

Premises this ruling changes: 0099 D1's tier bound, 0259's tier letter and
its `entry.scope ?? entry.touches` reading, 0096 D7's re-merge surface, 0339's
bound 4, 0276 D5's enumeration of the collect; 0337's and 0338's framing of
the defect as the plan's own discharged; 0248 D5 re-read and standing —
restated under Decisions.

## The ruling

**(A) The own directory by construction, at every tier.** The fence's one
predicate reads a declared unit's effective scope as `docScope`'s set — the
declared `Touches:` plus the unit's own `docs/T-NNN/` — wherever the unit
runs: the reservation the scoped tiers persisted at the claim, and now the
same set derived at the fence for a serial-floor entry from its claim-time
declaration. `docScope` is the rule's one home (P5): three readers, no second
derivation, nothing persisted (the entry carries `touches` and `scope` as
before — the set is derived from the claim-time declaration, never re-read
from the plan mid-lease, 0339's standing decline). The third reader is the
park release note's re-merge surface (0096 D7 — "the blocker's changed paths
∩ the parked task's scope"), which read the raw declaration: a blocker that
wrote under the parked task's own directory moved a file inside its write
surface that the successor was never told to re-read. A declared unit's own
records land with its share whether or not the planner listed them; the
execute and fix kinds share the arm. The lane tier needed nothing (its
reservation was already the rule's); the class was the serial floor's
declared unit alone.

**What stays refused.** The standing refusal set precedes every scope arm:
inside the own directory `todo.md`, `done.md`, `subtasks.md` are the
driver's, the index family and every `AGENTS.md` beside them — pinned for
the declared serial unit, the records in the same share not named. Every
path outside the declaration and the own directory fences by name as
before — a sibling's directory included. An undeclared unit keeps the
freeform-only floor byte-identical (0259's ruling; the measurement found
the class in the declaration's reach, not its absence). 0339's bound
follows the one predicate: a person's in-window commit under the unit's own
directory is no longer provably disjoint from the share — refused with the
surface cause and the order, which releases it; a commit outside it lands
the share over it exactly as 0339 pinned.

**The admission does not move.** Measured: the scoped tiers compare
effective scopes on both sides already, the serial floor's reservation is
whole-tree. The raw comparison 0099 named retired with the push scheduler.

**(B) The formulation collect reads the fence.** `formulationProblems`
reads, for every task the session planned (never the formulation unit or the
fixed prefix's pre-existing rows), each `Artifacts:` path through
`permitted` — the same predicate the share's landing will apply. A refused
path is a collect problem in the standing invalid-document voice:
`blocked/commitFailed actor:executor "the formulation output is invalid:
docs/T-005/todo.md declares \`docs/shared.md\` in \`Artifacts:\` outside the
unit's write surface — the landing fence would refuse the share carrying
it. Add it to \`Touches:\` …, or drop it from \`Artifacts:\`"` — replayable,
nothing landed, the remedy a write inside the formulation family (0276 D5).
Three arms, each naming the remedy that works: a path outside both the
declaration and the own directory (declare it, or drop it); a driver-exclusive
document (no declaration admits it — drop it); a unit that declares nothing
(the freeform-only floor stated while the planner can still declare the own
directory). The own directory needs no declaration, so the lane protocol's
records pass by construction — measured on the field: the igb plan as it
stands passes (ten units, 54 declared artifacts, none refused), and its
pre-sweep shapes — T-068's four receipts, T-069's four, T-073's five outside
the raw declaration — are exactly what (A) absorbs. The moment is the
formulation settlement's own work (P8: the collect judges grammar and
refuses invalid output), the remedy the planner's (P20: advise where it can
be acted on); a recorded finding was declined — the collect has no
non-blocking channel, and a plan that carried the inconsistency to landing
would meet the refusal the class measured.

**Declined here.**

- *Extending the own directory to the undeclared floor.* 0259 ruled and
  pinned that floor byte-identical (P10); the field's units all declare; the
  brief requires the floor. (B) answers the undeclared shape earlier
  instead, where a declaration exists to fix. Recorded with its trigger.
- *The wire carrying the effective scope* (the grant's or the menu's
  `touches` listing the own directory): a payload act for every declared
  unit on every tier (P13, P10) to state what the type-level letter
  `unit-effective` and the manual now state once; the shells read nothing.
  Recorded with its trigger.
- *Making `Artifacts:` the fence's input.* The fence judges the claim-time
  declaration; the artifacts declaration is the park's honesty gate's input
  (0096 D6), and a share may land paths no declaration names. (B) relates
  the two at the moment both are written.
- *A planner- or session-facing teaching line* (the charter, the partials,
  the whole-task prompt): (A) ends the class regardless of what a planner
  writes; (B)'s refusal teaches its remedy; the doc-lane line stays true.
  Templates untouched — no composition-census movement.
- *Changing the admission to read effective scopes*: it already does.
- *A second predicate for `landingBase`* over the raw declaration, to keep
  0339's class byte-identical: one path predicate is 0339's own ground (P5).

## Decisions

- **0099 D1 is amended in its tier bound.** "The effective scope of a doc
  unit … plus its own `docs/T-NNN/` directory, always … Everything the
  design calls 'its scope' … means this set": the rule reaches every
  declared unit the fence judges, the serial floor's included. D1's
  admission comparison ("never by changing `readyUnits` for the worktree
  lanes") stands as written and is now the coordinator's own comparison
  (`scopedDecision`, effective on both sides — measured); `readyUnits`
  itself retired with the push scheduler.
- **0259 is amended in its tier letter.** "The unit's effective scope —
  `entry.scope ?? entry.touches` … the declared `Touches:` on the serial
  tier" and residual 1's "the serial tier (scope = the declared `Touches:`)":
  the serial tier's declared scope is now `docScope`'s set too, so one set
  serves at every tier. Its never-list, its verify branch and its undeclared
  floor stand byte-identical (the floor re-measured: the undeclared unit's
  own records refuse). Its residual 2 ("the fence never reads `Artifacts:`")
  stands; the collect now does, through the fence's predicate.
- **0248 D5 is re-read and stands.** "The unit's effective scope (its
  `Touches:` declaration resolved)": the resolution is `docScope`'s at every
  tier — the letter was always wider than the serial floor's reading.
- **0096 D7 is amended in the re-merge surface's scope.** "The blocker's
  changed paths ∩ the parked task's `Touches:`": the parked task's scope is
  the effective one — a declared task's `Touches:` plus its own directory
  through `docScope`, an undeclared task's "everything it changed" unchanged.
  The note's purpose, its bound (15 paths) and its template are untouched.
- **0339 is amended in bound 4's set.** "Every path they changed outside the
  grant's write surface": the own directory joins the surface for a declared
  serial unit, so an in-window commit under it keeps the refusal — narrower
  than before by exactly that directory, the refusal's letter and order
  unchanged and releasing. The other three bounds and the lane tier's pin
  (`docs/T-001/todo.md`, never-set) are untouched.
- **0276 D5 is amended in the collect's enumeration.** "The unit's own row
  … the first attempt's fixed prefix …, `plannedTaskProblems` …, and the
  coverage check": the planned `Artifacts:` declarations read against the
  fence join the list, in the same voice and classification. The push
  checks' decline and the escalation table stand.
- **0337's prospective defect and 0338's Site-side line are discharged.**
  "The prospective defect riding the plan's own fix channel, T-069..T-074
  sharing it" and "the plan's fix channel's to amend before that share
  reports": the sweep was the per-unit patch; this ruling is the structural
  end — a plan formulated the same way now lands.

Derives P2 (the no-move refusal ends — the holder's records land, a
successor continues over retained work, and the planner meets the
inconsistency while holding the remedy; 0339's narrowed refusal keeps an
order the person can execute), P3 (the records are the share's own work —
landed by the coordinator's commit and judged by the token-distinct verify
with the code; completion still never self-reported), P4 (the commit right
untouched — the share commit the coordinator's, staged and hooked as
before; the records inside it), P5 (one home, `docScope`; one path
predicate, `permitted`, read by the fence, the landing base, the sibling
dirt and now the collect; the declaration's parser the park's own; no
second table), P6 (nothing persisted — the set derived at the fence from the
claim-time declaration the entry already carries; idempotent on replay), P7
(path grammar alone — a declaration's paths against the fence's tables; the
plan's content never judged), P8 (each finding at its own moment — the
landing refusal unchanged for what stays outside, the collect's refusal at
the formulation settlement teaching the remedy that works; the manual and
the spec state the rule in lockstep with the code), P10 (the undeclared
floor, the doc tier, the lane tier, the admission, the wire's shapes and the
persisted entry byte-identical — pinned; the standing suites green
untouched), P12 (the never-set precedes; the undeclared floor conservative
as ruled; 0339's bound conservative by construction — a commit inside the
surface refused, never guessed disjoint), P13 (no vocabulary act — the
letter `unit-effective`, the wire's `touches`, the refusal's reasons and
actors unchanged; the manual's clause pinned by the ratchet's new arm in the
same change), P16 (no project fact in code — the own directory is the unit
id's own shape), P17 (declared concurrency unchanged — the admission
measured effective on both sides, the serial reservation whole-tree), P19
(every row of the table reproduced on the committed tree, the field plan and
its history measured read-only, the tests red there and green after), P20
(in-flight work never destroyed — the records land with the share, a dead
lease's retained records continue, the person's kept commit re-lands after
0339's order), P21 (built for the measured class; the wire act, the teaching
line, the undeclared floor and the artifacts-as-fence-input declined, each
with its reason; the neighbors recorded with their triggers). Amends 0099
D1's tier bound, 0259's tier letter, 0096 D7's re-merge surface, 0339's
bound 4 and 0276 D5's enumeration as restated above.

## Residuals

- **An undeclared unit's own records stay refused** — 0259's ruled floor,
  measured again here. The remedy is the declaration (and (B) states it at
  formulation for any `Artifacts:` path). Trigger: a field record of the
  class on an undeclared unit.
- **The catalog's per-unit carriage** — the menu's `touches` lists the
  declaration alone, so a provisioner reading it without the type-level
  letter and the manual under-allows the own directory; the igb fleet
  provisions nothing (no record of a sandbox). Trigger: a record of a
  provisioned fleet's sandbox denying a unit its own records.
- **(B)'s reach beyond the own directory** — a shared document declared in
  `Artifacts:` but not in `Touches:`, a driver-exclusive artifact, an
  undeclared unit's process-tree artifact — has no instance in the igb plan
  (measured: none refused). The ground is structural: at landing the holder
  cannot amend the declaration. Trigger: the arm's first field refusal, or a
  record of a plan that passed (B) and was refused at landing for an
  `Artifacts:` seat (a gap in the predicate).
- **The own directory's standing posture follows the rule to the serial
  floor**: an execute share's own `report.md` is admitted there as it is on
  the scoped tiers (measured on the doc tier — the verify writes its report
  from scratch, the prompt's rule standing). Unchanged by this ruling beyond
  the tier count. Trigger: a record of a verify judging a session-written
  report.
- **A record seat under an ignore rule** stays invisible to the fence and
  the landing — 0249's standing floor, untouched. Trigger: a record.

## Site-side

No estate-side act is owed — now or again for this class. The plan's own
sweep (`683723d`, `204c5f9` — the six record seats declared in `Touches:` on
T-068..T-074, between shares with the daemon stopped) becomes redundant
under this ruling and is never harmful: a declaration that already covers a
seat admits it as before, and `docScope` adds the own directory beside it —
the effective scope of a swept unit is the same set with or without the
seats. No unit needs its seats declared again: under the maintainer's
instruction of 2026-12-03 such an amendment is never a session's to make,
and under this ruling it is not the estate's to need. T-069 exec 2's
`test-log.md` landed by the sweep and lands by construction now. T-075 and
T-076 declare `docs/T-NNN/` already (the doc tier). On the first daemon
build carrying this change — the daemon is the person's to restart; its
coordinator workers load the working tree's source as they spawn — a
formulated-the-same-way plan's next unit carries its own records past the
fence, and a plan whose `Artifacts:` names a path the fence would refuse is
answered at the formulation settlement. Nothing in the estate's directories
was written: the plan and its history were read.

## Measurement

Red on the unfixed coordinator, green after: of the thirteen tests in the new
suite the nine defect tests fail on the committed tree (`e5299a017`, an
export of it — the working tree's source never reverted under the live
daemon) and the four floors pass on both, as floors must. Before the change,
on the same tree: the core suite 1,868 tests across 110 files, the daemon
131 across 19. After: the core suite passed 1,882 tests (1,868 + 13 in the
new suite + 1 coupling arm) across 111 files in three consecutive runs; the
daemon suite 131 across 19 and the CLI 141 (one standing skip), both packages
untouched by the change; `tsgo --noEmit` clean in the three packages; the
documentation ratchets green (the protocol-doc ratchets in both packages,
the manual-prompts ratchet with its new arm, the lane manifest, the import
direction). The predicate's cost: `docScope` is string arithmetic over the
declaration (no read); the collect's one document read per planned task, on
the refused path and the clean alike. The field's plan through the
complement's predicate: ten units, 54 declared artifacts, none refused.
