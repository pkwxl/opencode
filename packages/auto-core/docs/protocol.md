# The executor protocol

The single, maintained specification of the executor wire — the protocol an
external coding agent speaks with a project's coordinator over the daemon's
executor routes. Every future protocol change amends this document in the
same change; numbered plans record rulings and history, never the spec. The
doc is enforced by the protocol-doc ratchet (`test/protocol-doc.test.ts` in
this package and in `auto-server`): the enumerated vocabularies below —
routes, grant kinds, the record's layers, stage words, scopes, the
tombstone list — are pinned against the code's constants, both directions,
so the spec cannot drift from the implementation.

The daemon's own HTTP surface (runs, observability, the operations, the
whitelist, token issue) is documented in the server package's
[README](../../auto-server/README.md) and
[docs/daemon.md](../../auto-server/docs/daemon.md); this document covers the
executor protocol alone.

The coordinator is model-free — it performs no model calls. Every grant's
LLM work belongs to whichever coding-agent session claims it: any host, any
model, the claimant's own configuration; no grant kind implies a host. The
daemon spawns no agent session — its only child is the coordinator worker.

## Wire version

```protocol
version: 0.1
```

**`0.1`, preview.** Adding and removing routes, kinds, scopes and stage
words stay open while `0.1` carries; the exit criterion is sustained field
testing (the practice rounds recorded under 0255's instrument), never a
freeze claim, and any future freeze is its own ruling. The literal appears
in two places: every successful reply envelope's `protocol` field, and the
`v` field of every WebSocket step frame (the coordinator bridge). A frame
or client speaking a different version fails loudly at the handshake, both
versions named.

The reply envelope: every 200 reply body carries
`{ "protocol": <version>, …payload }`; 400/500 replies carry
`{ "error": "…" }`, a 500 beside it `run` — the coordinator run's id, with
the error's first line in the message and the full trace in that run's tail
under the read scope (plans/0345: the body was a fixed string, and the
holder's side could name neither the run nor the cause). The executor acts'
payload shapes: `ready` answers
`{ "build", "menu" }`, every other act `{ "step" }` — the leased grant or
the wait/blocked/terminal notice under the `step` key (plans/0294: the
key the site's first parse missed, named). A leased grant carries its
`policy` record under `step`, and the menu's rows carry theirs — the field
defined once under The policy record (plans/0353).

## Routes

`POST /projects/<project>/executor/<route>` over the daemon, authenticated
with a Bearer token; the coordinator bridge carries the same routes as
WebSocket step-request frames.

```protocol
ready
claim
brief
report
heartbeat
release
```

- **ready** — the dispatch menu: `claimable` units with their claimable
  kinds, the caller's live `leases`, the `types` restriction catalog, the
  `pending` person items — every `claimable` and `leases` row carrying its
  `policy` record (under The policy record). The envelope carries `build`
  beside `protocol` —
  the bridge's own line: a stamped build names its commit, a source-mode
  bridge names the tool tree's own commit plus dirt at its spawn (`dev`
  only when git cannot name the tree), the daemon's `/health` `line` the
  comparison home (plans/0270, its source-mode line widened plans/0293).
  Idempotent; safe to poll.
- **claim** — take the next step (untargeted), or a targeted
  `{ task, kind }`. Answers under `step`: a leased grant carrying its
  `policy` record (under The policy record), or a wait/blocked/terminal
  notice. A held lease answers the same grant (brief refresh) for its
  holder.
- **brief** — re-read the live grant's brief for `{ task, kind }`; for a
  held lease the same grant — its claimed `policy` included, never a fresh
  derivation's — is re-answered for its holder. Asked under
  another token or channel than the claiming pair, the live lease answers
  the holder-mismatch wait, never the grant and never an error (plans/0344,
  under The addressing of stops). If a report is
  booked and still lacks a receipt, the original token and channel can also
  retrieve that grant to recover its step id and lease for a settlement
  retry. Booking ends lease renewal. The ask
  channel's paging arms (`cursor`, the `answers`/`next` walk) died with
  the question route (plans/0282): the request carries no `cursor` field
  and the reply attaches no answers.
- **report** — `{ step, lease, outcome: ended|failed, note? }`: the share's
  result. `ended` settles (the coordinator stages, commits, closes out);
  `failed` books the attempt without landing. Ambiguous delivery: retry the
  same report; a same-token claim resumes settlement first. Sent under
  another token or channel than the claiming pair, a live lease answers the
  holder-mismatch wait — addressed `executor`, the move the sender's:
  resend with the pair that claimed the grant (plans/0344, under The
  addressing of stops). A late report
  over a dead lease whose unit the record already closed is answered with
  the `reconciled` receipt (plans/0287): the lease ended without the share —
  the receipt says so, whatever outcome the report claims. A landed receipt
  carrying the continuation flag — the holder's `Status: continue` handoff
  statement — holds the designed continuation until the person's evidence
  corrects it: an amended (committed) Status line or the unit's completion
  strips the flag at the next wire act's sweep (plans/0289), the verify
  share following the corrected receipt; a completion-closed landing carries
  `closed: "person"` and never verifies (a person-closed unit is done). The
  completion is evidence about the unit, never about the flag: any landed
  share whose unit the record reads done is re-booked with the same facet at
  the next wire act's sweep (plans/0338) — the landing stands in history, the
  chain ends over it, the next unit's claim grants. The record is read where
  the unit lives — its own phase's plan, the phase the unit's document names,
  wherever the boundary stands (plans/0341) — so a unit of a phase the
  boundary has already left reads done where it was closed. The person's direct
  commits — plain commits carrying none of the coordinator's stage trailers
  — pass wherever the wire walks history (plans/0274), and inside an execute
  share's report window a booking that never staged lands the share over
  them (plans/0339): provided every path they changed lies outside the
  grant's write surface, the next act that runs the settlement — the
  original pair's retry or any claim — commits the share onto the person's
  commits, nothing reset and nothing else persisted. A staged booking, any
  other kind's window, a commit touching the share's own write surface, a
  merge, or a commit in the driver's grammar the ledger did not book keeps
  the refusal, its letter naming the booked base and the order that releases
  it: set the commits aside without losing them, return the branch to the
  base with the share's own edits in place, retry, and bring the commits
  back after the share settles — person commits belong between shares. A
  refused settlement books no receipt: the report stands booked `ended` until
  the settlement lands — or the person completes the unit, the refused
  report's exit (plans/0350, the paragraph after the attempt cap): a booked
  report that never staged, over a unit the record reads done, books the
  `reconciled` receipt (`by: "person-completion"`, the holder's note kept and
  the refusal's cause appended) at the next wire act when the landing guard
  refuses it, and at the settlement's own refusal otherwise; the share's
  uncommitted edits are then the person's to commit, restore or discard. A
  booking that staged holds its tree (the staging
  wrote it before the hooked commit); when the checkout no longer carries
  the booked tree, the refusal names it, the share's paths and the command
  that reproduces them — `git restore --source=<tree>` over those paths, then
  the retry — so a share whose work the checkout lost is restored, never
  abandoned (plans/0342).
- **heartbeat** — renew the listed leases and read the menu, its `leases`
  rows carrying each lease's claimed `policy` (under The policy record). The
  renewal window derives from the lease's own budget, capped at twice it
  (plans/0260) — the coordinator's ledger holds that clock; verify and
  fix grants carry no `budget` field on the wire (plans/0294), their
  shares living on `deadline` and the menu's renewed lease rows. A listed
  pair the caller's token and channel do not hold, or that is no longer
  live (its report booked, released, expired), renews nothing and is
  named: the returned menu carries one `not-ready` row per refused pair,
  addressed `executor` — resend under the claiming pair, or stop writing
  under a dead one (plans/0344). An unknown pair still fails the request.
- **release** — surrender a live lease without a report; a release made
  while the lease is live spends no attempt (a lease that lapses unreported,
  or a `failed` report, spends one — the attempt cap, under Gates and
  terminal steps). Under another token or channel than the claiming pair, a
  live lease answers the same holder-mismatch wait as `report`.
- **report** carries `note`; a holder blocked on a cause outside its
  permitted writes is answered `blocked` naming the person-necessary cause
  in the detail — no escalation channel exists anywhere (plans/0282): the
  plain `blocked` answer with its remedy is the whole surface, the round
  waiting until a person looks at the state. A coding agent blocked
  mid-grant resolves the block itself and records its decision in its
  artifact (the prompts' standing AUTO-DECISION rule).

## Grant kinds

The work vocabulary — `WORK_TYPE_IDS`, each its own grant shape and landing
fence:

```protocol
execute
verify
fix
formulate
synthesize
distill
audit
```

- **execute** — a task unit's whole-task share. Address: the task id. The
  grant carries `prompt` (the whole-task brief), `budget`, `lease`,
  `deadline`, `attempt`, `workspace`, `answerCursor`; over a unit with a
  landed share, `landed` — the prior share's id and its landing commit
  (0276's per-unit context discipline; plans/0294 — the holder reads its
  unit's already-landed state from the grant, not the tree). Writes: the
  unit's effective scope — its declared `touches` plus the unit's own
  `docs/T-NNN/` directory, by construction whether or not the planner
  declared it (the lane protocol's test plan, log and receipts live there;
  the same set at every tier, plans/0343) — or, for a unit that declares
  nothing, the freeform floor; plus the handoff document.
- **verify** — the independent wrap-up judgment over a landed execute
  share. Requires a different token from the producer. Carries no
  `budget` — the share's clock rides `deadline` (the heartbeat letter,
  plans/0294). Writes exactly one
  artifact: a PASS `report.md` — the share's sole changed path, closing
  with its machine-read `Result: PASS` line (the last `Result:` line
  governs) before the `<!-- auto: eof -->` terminator — or a countable
  FAIL `gaps.md`, written alone (the report absent) with its
  `Result: FAIL` line and one `### Gap` heading per gap. A report an earlier
  verdict left tracked in the unit directory (a hand-reopened unit's second
  verification, a person-class adoption) is retired by the settlement as a
  driver effect beside the gap list's landing — the booking's `retireReport`
  facet, booked before the removal, so one verdict artifact stands after the
  landing; a share whose own change set is that report's removal settles the
  same way, a share that modified the tracked report is refused with the
  restore, and an untracked report is the holder's to remove — never the
  coordinator's to delete (plans/0350). A PASS
  close-out ticks the index row and renames `todo.md` → `done.md`
  (driver-exclusive shapes, the coordinator's alone). A FAIL opens a fix
  round. A same-token claim over its own booked report answers the terminal
  `settled` naming the booked commit.
- **fix** — a repair round over a FAIL verdict. Carries the gap context;
  the settlement retires the consumed gap list. Writes: the unit's effective
  scope as execute's, plus the handoff. A fix round over a
  formulation unit carries the formulation context (`phase`, `index`); over
  a close-audit unit, the audit context (`findings`).
- **formulate** — the phase's planning session as claimable work. Address:
  the formulation unit's own task id; `phase` and `index` ride the grant.
  Writes the formulation family: the phase's task index, the planned tasks'
  pending documents (minus the unit's own input todo), the coverage map,
  the handoff. If a graceful stop precedes planning output, the holder can
  write only the unit's handoff with `Status: continue` and report `ended`.
  The continuation lands and the next formulation share resumes planning.
  A share that changes planning output still passes the full formulation
  checks, including coverage when its input carries an obligations ledger
  and the planned declarations read against the fence — a planned task
  whose `Artifacts:` names a path its own share's landing would refuse is
  answered at the settlement with the remedy (plans/0343).
- **synthesize** — the formulation construction's re-voicing session.
  The grant addresses the formulation unit by task id and includes
  `phase`, `index`, and the `formulate-synthesize` prompt with its
  evidential sources. The holder writes its reply (the prescribed
  `<<<SOURCES-BRIEF …` / `<<<LEDGER …` blocks plus the `Rationale:` line)
  at the unit's `todo.md` path — the one write surface, the reply channel.
  Each obligation or conflict row begins with a literal dash and space.
  Settlement reads the reply and restores the booked input todo before
  validation. On a validation refusal, write the complete corrected reply
  at the same path before retrying the original report.
  The settlement validates mechanically (the ledger grammar, the seeded
  sequence, the quote anchoring, the guarantee asserts), composes the
  synthesized todo and lands it through the standing construction path —
  one `PLAN formulate` commit under the `phase-synthesize` stage. Terminal:
  no verify share follows a synthesis; the unit continues as formulate
  work over the synthesized todo. Derives only while the standing todo is
  the floor (its Scope carries no obligations ledger), a charter resolves,
  and `OPENCODE_AUTO_SYNTHESIS` is enabled. Transfer preserves a synthesized
  todo while its floor digest and its recorded intent, mode, phase, and
  round identities still match. An unstamped todo uses the floor digest
  alone. Frame identity drift alone has no effect on a matching floor digest.
  A changed floor digest, an invalidating layer change, or a transfer
  request with `resynthesize: true` reconstructs the floor and lets an
  eligible executor claim synthesis again. The successful transfer review
  names any detected changes to the recorded layers.
- **distill** — the phase-boundary distillation (the handover document).
  Address: the phase's qualified id; `handover` (the one write path) rides
  the grant. Terminal: no verify share follows a distillation; the
  completion rename and tick are the person's transfer act. A taskless phase
  can claim distill without a task index. For a matching interrupted push
  handover, transfer asks the person to review and resolve uncommitted
  changes before retrying. On a clean tree, transfer clears the retired
  session record and either advances using the handover already on disk or
  directs the person to claim distill.
- **audit** — the round's standing close-audit adjudication session.
  Address: the standing unit's task id; `findings` and `round` ride the
  grant. The share lands whatever its verdict (the no-fix rule: a FAIL
  finding is the person's, surfaced at the round's close, never a repair
  input).

Claim addresses are the durable records' own shapes: task ids for
task-shaped units (execute/verify/fix/formulate/audit producers), the
qualified phase id for the boundary (distill).

Every grant carries the record of the composition its `prompt` was rendered
under, and so does every row of the menu — the execution-time composition
exists nowhere else (plans/0319 Stage C3; plans/0353). The field is defined
once, in the section after this one, and named at each surface that carries
it.

## The policy record

The record of a grant's composition: which content each layer of its `prompt`
was rendered under. The layers, in the record's order:

```protocol
layer frame
layer intent
layer mode
layer phase
layer round
layer unit
```

- **`policy`** — `{ "layers": { "<layer>": "<sha256>" } }`: one full sha256
  over the resolved text of each layer the composition bound, in the order
  above. A layer that bound nothing is absent from the object; a grant
  carrying no record has no `policy` key at all — never `null`. On the wire
  the value is the coordinator's own record, untouched. The frame is the
  prompt-library text the prompt's render read; intent the resolved pack;
  mode the resolved mode file; phase the phase type's entry; round the
  source documents a formulation composition bound; unit the unit's own
  document. Which layers a kind binds is the derivation's answer, never the
  reader's to infer (measured per kind in plans/0352).
- **Where it rides.** Every grant kind, wherever a grant is answered —
  `claim`, `brief`, a held lease's re-answer — and the menu's two rows: each
  `claimable` row the record a claim of that row would be granted under,
  each `leases` row the record claimed at its issuance, read from the ledger
  and never re-derived (a mode amended inside a report window moves the next
  grant's record and no live row's). A wait, blocked or terminal notice
  carries none — no brief is rendered for a notice — and a receipt's
  evidence is the commit it names, which carries the same identities as
  `Auto-Policy-<Layer>` trailers (under Share stage words).
- **What it is for.** The record names which content produced the unit: a
  reader comparing two records sees which layer's content moved between
  them. It orders nothing — which record is newer is `build`'s and Git
  history's to say. A grant from before the policy record existed is worked
  the same and has no live comparison.
- **`policyDrift`** — `{ "layers": ["mode", ...] }` lists the layers whose
  current identities differ from the claim, in policy layer order.
  `{ "unavailable": true }` means the current composition could not be
  resolved. The key is absent when the records agree or no claim record
  exists.
- **Where drift rides.** Each `menu.leases` row on `ready` and `heartbeat`
  compares the caller's live lease. A held `claim` or `brief`, an accepted
  `release`, and a `report` of a live lease or pending booking return the
  notice on `step` if one applies. A report's notice follows its reply even
  when the reply routes to the next step. Drift is advisory. Follow the
  original brief through settlement or release the lease to let a new claim
  render from the current policy. The person controls changes to policy
  sources. The claimed `policy` remains the source of the share's trailers.

## The menu, the catalog, and the fence

`ready`'s menu lists `claimable` units and the caller's live `leases`; every
row of both carries the `policy` record of the composition its grant renders
under (under The policy record) — a claimable row the record a claim of it
would grant, a lease row the record claimed at its issuance, read from the
ledger and never re-derived. Beside them the menu carries:

- **`types`** — the restriction catalog, one letter per kind, rendered from
  the same tables the landing fence reads: `never` (the standing refusal
  set as path grammar plus `git: "coordinator-only"` — the coordinator
  alone stages and commits) and `writes` (the per-kind artifact paths, with
  the scope letter: `unit-effective` — the declaration plus the unit's own
  task directory, the same set at every tier (plans/0343) — plus the
  `undeclared: "freeform"` floor, or `none`).
- **`pending`** — the pending person items: `gate` rows (the gate and its
  document), derived from the documents; `demand` rows after them
  (plans/0324 D2) — the project's demands on a home it does not own, read
  from the demand table `docs/demands.md` at every menu, a holder with live
  leases reading them as a fresh claimant does: one row per `open` or
  `chartered` demand in table order, carrying the table's own cells (`id`,
  `capability`, `consumedAt`, `consumers`, `state`, `blocking`,
  `homeRound`, `ruling`), and a row that fails the table's grammar listed
  as `malformed` with the parser's message — never hidden, never read as
  no demand; they record and surface and hold nothing: no claim is refused
  for them, and what a demand routes is the person's; a `heartbeat`'s
  refused renewals ride ahead of them, one `executor`-addressed `not-ready`
  row per pair (the heartbeat route's letter); and — when the
  claimable set is empty — the lane's own held row (plans/0287): the
  derivation's first `wait`/`blocked` answer (`kind`, `reason`, `actor`,
  `detail` — the step vocabulary's own shapes), so an empty `claimable`
  never sits beside a silent cause (0285's honesty gap). A producer
  token's menu over its landed share rides the same rule with the
  settled-holder derivation — `not-ready`, `workflow`: the unit awaits
  verification by a different token, the evidence booked at the named
  commit (plans/0344) — while the verifying token reads the verify grant
  claimable. The `not-ready`
  detail names its cause class (plans/0294): the ledger's continuation pin
  — its remedy the person's document channels — the plan's dependency edge
  naming the units waited on, or the index's own status.
- **`waiting`** — the parked units (plans/0308): `{ unit, title, blocker }`
  rows for every unit whose recorded park names a blocker not yet done —
  the dependency waits ordinary progress clears (the blocker is, or
  becomes, claimable work), surfaced so a non-claimable unit reads as
  waiting instead of absent. Workflow-addressed by definition: no row is
  ever the person's move. The mutual-park exception — this list with
  nothing else ready — answers as the `blocked` `mutualPark` held row,
  the person's reorder.

The landing fence admits per grant exactly: the standing refusal set
refused for every kind (the driver workdir `.auto/`/`tmp/`, the config
directory, every `AGENTS.md`, the unit state documents `todo.md`/`done.md`,
the index family `phases.md`/`tasks.md`, `subtasks.md`),
then the per-kind arms stated above. The scope arm is one set at every
tier — the reservation the scoped tiers persist and the serial floor's
declared scope are both the declaration plus the unit's own task directory,
so a unit's own records land wherever its share does (plans/0343) — and
the driver-exclusive documents inside that directory stay refused. An
out-of-scope edit blocks the settlement replayable; a never-set cause
(every offending path refused for every kind) is the person's.

The settlement is grammars alone (P7): the fence admits the write
**surface**, the collect judges the **grammar** — the per-kind validations
(the formulation collect's fixed prefix and planned-document problems, the
handover's four mandatory sections, the findings' `Result:` line and
due-row naming, the verify report/gap shapes) are the same mechanical
checks the push path ran. Content quality is acceptance work and the
person's boundaries, never the coordinator's judgment.

## Gates and terminal steps

The person's gates derive from document state (the admission derivation):
`project-start` (no round established) and `survey-release` (the survey's
human gate, `Fork:`/`Clarified:` regions in the survey document). The same
admission answers, as the person's `blocked` `config`, a released roadmap
line the next advance reads and cannot establish — judged by the
establishment's own strict check and taught at the wire before any grant,
while a live lease stands over it (plans/0346). The
person's acts are document writes and the daemon's deterministic
operations — the release act is the `clarify` operation (or the document
edit itself), the boundary advance the `transfer` operation, and the
executor ledger's dead-letter reconciliation the `reconcile` operation
(plans/0287, its booked non-landing class widened plans/0292; the sweep
itself runs automatically at every wire act, booking dead leases and
booked `without-landing` receipts whose units the record closed — read in
the unit's own phase's plan, or the boundary's own round's index, never at
the current boundary (plans/0341) — the
operation is the person's forced arm, naming a unit whose dead lease or
booked `without-landing` receipt books whatever the unit's state, and, the
unit's step standing at the attempt cap, handing that step back — the
paragraph after this one, plans/0349); the
same sweep re-derives a booked continuation whose evidence the
person corrected — the handoff's Status line amended, or the unit completed
(plans/0289; evidence-gated alone, the operation naming a unit whose
continuation still stands answering with the two document channels) — and
ends the chain over any landed share whose unit the person completed, the
plain landing included (plans/0338; evidence-gated the same way — a named
unit of that class books through the sweep, its line the operation's
answer); a never-staged booked report over a unit the record reads done books
the same receipt at the next wire act when the landing guard refuses it —
the one exception to the pending report being the settlement's own and never
a sweep's (plans/0339; plans/0350), a sweep writing the ledger alone and so
booking only what provably cannot land; a named unit whose booked report
awaits its settlement answers with the channel that resumes it — the original
pair's retry or any claim — while the unit stands open, and over a completed
unit the operation runs that settlement itself, so the op answers with the
booking on every tier (plans/0350);
the menu's `pending` list names the awaiting gate and its document.

The attempt cap (plans/0349). Three spent entries under one step id — a
lease that lapsed unreported, a `failed` report, a takeover; never a release
made while the lease was live — answer every claim on that step with the
person's `blocked attemptsExhausted`, the same stop for every token (the
producer's own claim reads it in place of `settled`: at the cap no different
token performs the verification). The line names the person's two moves:
complete the unit (its `done.md`, committed — it closes without the share),
or hand the step back with the `reconcile` operation naming the unit. The
hand-back is the forced arm's second effect: after its booking, the step's
spent entries carry the ledger's `handedBack` facet and stop counting —
they stay in the record, history never rewritten; the next claim grants the
step again under its own id, the grant's `attempt` the ordinal under that
id (never reset), and a later re-exhaustion is the person's call again. The
unit-less sweep never restores; a unit the record reads done is declined by
name (the completion is the cap's other exit); the handover chains' bounds
(plans/0168 D1) are another class, restored by nothing — their lines name
the person's document channels, the completion or the handoff's Status-line
amendment.

The refused report's exit (plans/0350). A FAIL verification share lands over
a stale tracked `report.md`: the settlement retires the report as a driver
effect, booked before the removal as the booking's `retireReport` facet (the
fix arm's `retireGaps` shape), and the gap list is the unit's one standing
verdict artifact after the landing — measured on the estate (the settlement
refused the gap list beside an adopted report, then the report's own
deletion, and no move of the verifier's could land it) and on the committed
tree for a hand-reopened unit's second verification alike. A
report the share modified is the holder's uncommitted work and is refused
with the restore; an untracked report has no history to return to and is the
holder's to remove. A refused report stays booked; over a unit the person
then completed it books the `reconciled` receipt with the provenance
`person-completion` — never landed, nothing of it staged or committed, the
holder's first note kept and the refusal's cause appended in the booking's
note. The class is the never-staged booking alone (no `intent`, and so no
`landing` or `close`): the one shape of which that assertion holds by
construction, with no walk and no guess. Three seats write it through one
booking: the head sweep, at every wire act, when the landing guard refuses
the share (the guard's own question, asked without running the settlement —
nothing that could still land is pre-empted); the settlement's own refusal,
wherever a claim, the original pair's retry or the operation runs it; and
the `reconcile` operation naming the unit, which runs that settlement over a
completed unit. The receipt ends the ledger's claim as 0287's does — the
reservation releases, the unit's follow-up stands no longer, and the lane's
next unit is claimable on the menu and to an untargeted claim; the share's
uncommitted edits, if any stand, are the person's, and the clean-tree gate
names them at the next claim. A booked report that staged is never this
class's: a share that landed books its landed receipt through the settlement's
witness arms before any refusal, and the crashed landing above a person's
commit keeps the order it always kept (plans/0339's standing residual).

A pending settlement does not keep its coordinator run active (plans/0340 —
until it, it did: 0300's finding 3, 0337's finding 3): the worker stays
while a lease is live or a request stands inside its idle window, and a
coordinator with no live lease
ends by itself 30 seconds after its last executor request — a booked report
is the ledger's, re-derived by whichever coordinator serves the next act,
its pair re-served by `brief`. While a run is live and blocks a project
write operation, the daemon’s HTTP 409 response names both routes: let the
coordinator end (stand any polling down — every poll is a request that
keeps it), or stop it with `DELETE /runs/<id>` (control scope). The
operator retries the operation once the run reaches a terminal state.

The step vocabulary a claim can answer beside the grants: `wait` (with
`reason`: `lease-held`, `in-flight`, `gate`, `not-ready` and a
`retryAfter` where it applies), `blocked` (`isolation`, `commitFailed`,
`attemptsExhausted`, `fixBudget`, `config`, `unreadable`, `cleanTree`,
`mutualPark`), `human` (a gate naming its document),
`phase-boundary` (the phase awaiting the person's transfer), `settled` (the
same-token terminal naming the booked commit), and `done` (the round
complete).

A phase plan that refuses to load is an answer in the same vocabulary
(plans/0345): every wire act reads the snapshot at its head, and the
loader's refusal — a listed row whose `docs/T-NNN/` holds neither state
document, an index line, a unit field — answers as the step instead of a
thrown error. While the refused paths are uncommitted (the index file or
the refused rows' directories differ from HEAD) the answer is the
workflow's `wait` `in-flight`, clearing when the writer finishes; once
committed, the person's `blocked` `unreadable`, the loader's message its
remedy. The head sweep's completion read declines over the same refusal —
nothing books over a record that cannot be read — and a live lease's
heartbeat renews before the menu reads, so the renewal is never lost to it.

### The addressing of stops (plans/0308)

Every `wait` and `blocked` answer carries an `actor` field — the role
whose move clears the stop, the protocol's liveness ruling: **with every
role playing properly, the workflow never halts**, because every answer is
progress, a workflow wait grounded in claimable work, or a stop naming an
actor whose repertoire can clear it. No unaddressed stop exists. The
vocabulary:

```protocol
actor workflow
actor executor
actor person
actor operator
wait lease-held workflow
wait in-flight workflow
wait gate person
wait not-ready workflow
blocked isolation person
blocked commitFailed person
blocked attemptsExhausted person
blocked fixBudget person
blocked config person
blocked unreadable person
blocked cleanTree person
blocked mutualPark person
```

The table is the family **default**; the field is authoritative per
answer — the splitting causes carry their literal at construction (a
`commitFailed` settlement refusal the holder corrects answers `executor`
against the git-mechanical family default; an `isolation` whose workspace
the holder can restore likewise; the person-act `not-ready` waits — an
open round with no pending tasks, the ledger's continuation pin, a target
no index carries — answer `person` against the dependency family's
default). A non-holder's act over a live lease joins them (plans/0344): the
grant's holder is the token and channel that claimed it, so a `report`,
`release` or `brief` sent under another pair answers `lease-held`
addressed `executor` — the move is the sender's, resend with the claiming
token and channel — and no `retryAfter` rides it; a refused heartbeat
renewal rides the menu as a `not-ready` row, `executor` likewise. The
token is never named — the channel is, as the family default names it. A
lease another channel genuinely holds (a claim on a lane it holds) keeps
the family default. Each actor's clearing repertoire:

- **workflow** — no one must act: the dependency's completion, the lease
  deadline, the sweep, or the next wire act clears it. `retryAfter` stamps
  only these waits (a person-act wait carrying one taught the reading
  agent to poll a gate forever — the ruled defect this fixed).
- **executor** — the lease's own holder: correct its own artifact and
  retry the same report, release the lease, or park the unit. Never a
  write outside the grant's own surface. Or the sender of an act under
  the wrong token or channel (plans/0344): resend it under the pair that
  claimed the grant, or stop writing under a lease that is no longer live.
- **person** — the project's authority: the document writes, the
  `clarify`/`transfer`/`reconcile` operations, config amendment,
  replanning, closing a unit, direct git on the project. An exhausted step
  is handed back by the `reconcile` operation naming its unit (the attempt
  cap, above); completing a unit also ends a refused report booked over it
  (the refused report's exit, above).
- **operator** — the daemon's human: stop the run (`DELETE /runs/<id>`),
  restart the daemon, inspect the tool tree. The rare invariant-violation
  and worktree-machinery causes.

The gate and boundary kinds name the person by their own semantics
(`human`, `phase-boundary`, `done`); `settled` names the holder's ended
claim; the grants are progress. A reading agent ends its session for
`person` and `operator` answers (rendering the remedy for the named
role), corrects and retries for `executor`, and polls or takes other work
for `workflow`.

## Share stage words

Every coordinator commit carries the `Auto-Stage` trailer; the protocol's
own stage words (each the push family's own word, never an invented one):

```protocol
exec
wrapup
fix
phase-formulate
phase-synthesize
phase-handover
close-audit
park
done
clarify
```

The first seven are the per-kind share words; `park` is the dependency-park
share; `done` is the verify close-out; `clarify` is the gate release
commit. Nested-root landings add the lane family's `landing` /
`landing-sync` / `merge-repair` words on the main tree. A commit the
coordinator makes over a grant carries beside its stage word that grant's
`Auto-Policy-<Layer>` lines — one per layer of the grant's `policy` record
(under The policy record), the same identities (plans/0352): the wire and
the commit name one composition. A grant without a record renders no line.

## Token scopes

The daemon's authorization tiers (`SCOPES` in the server's store):

```protocol
read
control
config
executor
projects
```

The executor routes require `executor`.

## The project lifecycle

The registry the whole surface resolves against is itself served over REST
(plans/0284): `GET /projects` lists it (the `read` scope), `POST /projects`
creates into it (`projects` scope) and `DELETE /projects/<project>` removes
from it (`projects` scope). Creation is generalized beyond the retired
`--open` roots: the request names the directory to create — `{"directory":
"<absolute path>"}`, the destination's own parent the anchor (operator-owned,
no group or public write), the basename the project name (a `"name"` field
overrides), an optional `"config"` object the init the staged creation runs
with. A `config.intent` naming a bundle the daemon holds — built-in, or
registered by the shell — selects it (plans/0324 D3): the creation resolves
and parses the bundle before booking (a name, never a directory; a failing
parse answers 400 with its message and books nothing), the staged init
materializes it and stamps the manifest's phases, mode, parallel
and wrapup where the request gave none — the CLI's `init --intent`
derivation — and a request naming `mode` or `phases` beside it answers 400,
teaching the omission. A value naming no bundle stays a plain pack name.
The staged init is the one place the API materializes a bundle: the init
operation over an existing project revises the `intent` key only. The
staging is the same engine: a private stage directory, the init,
the no-replace publication, the registration — every kill point
re-derivable, a retried request idempotent. Removal refuses 409 beside a
live coordinator or run (the stop taught: `DELETE /runs/<id>`, the run id
named) and beside a run lock held by a driver the daemon does not know (the
same shared condition the CLI's `unregister` meets); past both, the entry
is removed — the directory itself is never touched.

Add one task to the current phase with `POST /projects/<project>/tasks`
using the `control` scope and a one-line `title`. The push append planner
is retired. If the plan operation receives an input that would have
started an implied append, it returns 409 and points to task-add. To
revise a phase plan through formulation, update the phase's planning
inputs.

## Tombstones

The compatibility record — vocabulary this spec has removed. A removed
route, kind, scope, stage word or block reason is listed here with its
ruling, never silently reused (ids are never reused).

```protocol
protocol: 1 — premature: the pre-0280 literal, retired by 0279's version ruling (preview-open at 0.1; old clients fail loudly at the handshake)
routes: question, answer — the ask channel (plans/0282): the holder's question route and the person claim/answer arms; a blocked coding agent resolves its block itself, the person acts on documents and the deterministic ops
scopes: answer, person, person-questions, person-releases — the person grants (plans/0282); six scopes remained then
worker payloads: options, switches, plan, transfer, lane — the push run carriage (plans/0282); the executor coordinator is the only spawn, its payload {executor, directory, transport}
POST /runs — the plain push run starter (plans/0282); the executor route is the only run starter
GET /, /app.js, /session — the web client (plans/0282); the daemon serves coding agents only
cli commands: run, plan, transfer, clarify, _lane (opencode-auto) and transfer <dir> (opencode-auto-server) — the push CLI commands (plans/0283): their channels are the daemon's operations and the protocol's grants, and each binary answers the word with a permanent usage tombstone naming the surface
scope: probe — the model probe's tier (plans/0296): the models surface is gone with the push carriage — the tool spawns no agent session, ever, so no session is ever spawned to probe; five scopes remain
cli command: models (opencode-auto) — the model registry's surface (plans/0296): the registry was push-mode carriage (the tool spawns no agent session, ever); the binary answers the word with a permanent usage tombstone naming the severance
block reason: subtask — the executor's subtask requirement (plans/0246; plans/0325): the option is retired, whole-task sessions the only mode; a stored subtask other than off or ondemand answers blocked config
```
