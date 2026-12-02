# 0337 — the person-close pipeline wedge: the person-closed unit's wait the wire cannot satisfy, the person commit inside a booked share deadlocked at the HEAD guard, and the zombie settlement runs behind the never-idle worker

> Findings only, nothing enacted. Filed by the estate (the recorded
> adoption site) at its twenty-fourth dispatch sitting, 2026-12-02,
> under the standing instrument (plans/0255's field-record duty; the
> 0290/0295/0297/0299/0300 shape — a record, its remedy families, and
> the site cost measured; the tool's own rulings stay the tool
> session's). The estate's first field record since 0300, first committed
> 2026-12-02 as 0334 on the daemon's checkout line (`auto/R-04`), taking
> that number past the daemon's own seated 0333 (`f2e0a6dc4`) per the
> 0294→0295 precedent. It joins this line as 0337 by the corpus's
> first-commit rule: the core line's own 0334 (layer identities) had stood
> since 2026-11-29, with 0335 and 0336 beside it (plans/0338's Numbering
> section). Docs-only, no op behavior moved — the next ops-driving sitting
> restarts first.

## The finding

Three defects of one lineage — the 0300 wedge family — measured on the
igb lane's R-02.P01 implement phase, the lane standing fenced at T-069
since T-068's close with the same answer read at three consecutive
sitting preflights (sittings 22–24, 2026-11-29 through 2026-12-02),
today's the latest. Each defect small; together they hold the round's
remaining task chain behind a wait no token can satisfy and no
estate-side act may clear — the standing posture (sitting 23,
recorded): the gap's remedy is tool-side work, never estate-side
surgery-by-default, the T-068 surgery a recorded precedent, not a
standing habit.

1. **The person-closed unit's unsatisfiable pipeline wait** — the
   targeted claim for T-069 answers
   `{"kind":"wait","reason":"in-flight","actor":"workflow","detail":"The
   previous share requires settlement or
   verification.","retryAfter":2}` while the tool's own records read
   T-068 done: the share landed `4653a34`, the unit closed by person
   completion (outer `d02b6bb` — the records restored, `todo.md` →
   `done.md`, the index row ticked, `closed: person, no V-verify`) per
   the protocol's own rule that a person-closed unit never verifies.
   The derivation demands settlement-or-verification of a share
   already settled and a unit already person-closed, and serves no
   verify share to any token.
2. **The person commit inside a booked share: the HEAD-move deadlock**
   — the person-class scope amendment (`6bcda92`) landing inside
   T-068's booked window moved HEAD off the booked base `f0342847`;
   the settlement replays the booked share against the committed tree,
   so the second refusal named the seventh path (`todo.md`) and the
   third answered `actor:person` (HEAD ≠ booked base, the lease dead —
   retrying cannot fix it). The claim's derivation hits the HEAD-move
   guard before any sweep (the T-067 same-sitting person-completion
   precedent's arm never fired), and both reconcile arms — the 0287
   dead-letter sweep and the forced reconcile op — answer
   nothing-to-reconcile: booked-with-ended-outcome is neither arm's
   class. Reconcile and the sweep are both blind to the state.
3. **The zombie settlement runs** — the never-idle pendingReport
   worker (0300's flavor 3, still unremedied) respawning behind the
   fence on every re-poll of the unsatisfiable wait: re-polling
   measured (sitting 23) to spawn `run-000019/20/21` — killed under
   that sitting's ruling; zero live runs stand at this filing.

**The field cost, measured:** the lane's R-02.P01 chain — T-069
through T-074, the round's remaining implement work — fenced behind
the wait since T-068's close; the wire's only measured exits are
estate-side surgery (once, ruled) and run kills (symptomatic) — no
wire-side exit exists for any of the three. The prospective defect
stands beside it: T-069..T-074's `Touches:` lines carry the same
six-record-seat omission that fired the T-068 isolation (the plan's
own fix channel owes the sweep before those shares fire the same
refusal) — out of this record's scope, named for the cost it
compounds.

### 1 — the person-closed unit's unsatisfiable pipeline wait

The protocol's own rule and the code's own exits agree: a person-closed
unit is done — the completion channel is `todo.md` renamed `done.md`,
the index row ticked, the park-form status, and 0289's arm-one
precedent books the additive `closed: "person"` facet so the chain
ends over the landing, no verify share following (P3's parenthetical,
the recorded law). The T-069 claim's derivation demands otherwise: its
wait gates the next unit on "settlement or verification" of the
previous share while the durable record reads the unit closed and the
wire serves no verify share to any token — an unsatisfiable wait, the
third sitting in a row measuring it. Whether the closed facet never
booked for this shape (the person-class re-lands landing after the
share's settlement — a booked-with-ended-outcome entry the recorded
reconciliation arms do not cover) or 0289's closed-unit predicate
simply does not reach the targeted-claim arm, the exact seat is the
tool session's code-read to name; the wire behavior and the records
are measured whole.

### 2 — the person commit inside a booked share: the HEAD-move deadlock

The measured chain (T-068, sitting 23): the landing fence refused
`blocked/isolation actor:executor` naming exactly the six record seats
(testplan/test-log + the testhands quartet) the plan's own
`Artifacts:`/acceptance declared and its `Touches:` key did not — the
refusal lawful, the seats genuinely undeclared. The person ruling
amended the scope key (`6bcda92`, a lawful person-class act) — landing
inside the booked window. The settlement then replays the booked share
against the committed tree: the second refusal named the seventh path
(`todo.md`), the third answered `actor:person` — HEAD ≠ base
`f0342847`, the lease dead, retrying cannot fix it. From that instant
every lawful exit is unreachable: the claim's derivation hits the
HEAD-move guard before any sweep, the person-completion arm never
fires, and both reconcile arms answer nothing-to-reconcile (the
sweep's class is a lease that died without a report — expired or
released, never booked (0287); a booked-with-ended-outcome entry is
not that class and not the live-lease class either). Only an
estate-side history move released it — the surgery class the standing
posture confines to recorded precedent.

### 3 — the zombie settlement runs (the never-idle worker, coupled to the wait)

0300's flavor 3 measured again at the fence: `busy()` includes
`pendingReport()` (executor-coordinator.ts :2371), the coordinator
worker idling only when not busy — a pending settlement keeps the run
alive — and the fence's unsatisfiable wait invites re-polls, each
re-poll measured to spawn zombie settlement runs (`run-000019/20/21`,
killed; zero live runs stand). The new fact this chain adds to 0300's
family: the coupling — the unsatisfiable wait (flavor 1) is itself the
re-arm source. A wait the derivation cannot satisfy (no share served,
the record closed) answering `in-flight` keeps both the poller and the
worker armed indefinitely; the kills are symptomatic only.

## Recovery measured (this chain, live)

The T-068 recovery measured end to end (sitting 23, recorded) — the
only exit the HEAD-move class has ever shown: reset the lane branch to
the booked base `f0342847`, the six record seats stashed out of the
share's tree, the ORIGINAL pair retried — **settled clean, the share
landing `4653a34`** — then the person-class re-lands `683723d` (the
Touches amendment) + `d02b6bb` (the records restored, `todo.md` →
`done.md`, the index tick) with the person-close: closed: person, no
V-verify. It released the share and the unit — and did not release the
lane: T-069's claim still answers the unsatisfiable wait, which no
estate-side act may clear under the standing posture. The zombie
runs' recovery is the pre-authorized kill (the error's own remedy
shape, 0300's named channel); symptomatic — the worker re-arms on the
next re-poll while the wait stands.

## Remedy families

1. **The person-closed unit ends its chain (the root):** the claim
   derivation's settlement-or-verification gate joins the durable
   record — a unit whose record reads closed (the person completion's
   own exits: `done.md`, the index tick, the `closed: "person"` facet)
   ends the walk and the next unit grants (0289's preview closed-unit
   predicate the recorded precedent); or the dead-letter sweep's arm
   widens to book the `reconciled` receipt over a
   booked-with-ended-outcome entry whose unit the record closes — the
   entry class neither arm covers today; and the unsatisfiable wait
   answers its terminal instead of `in-flight` once the gate joins.
2. **The HEAD-move deadlock's person-reachable exit:** the settlement's
   HEAD guard (`actor:person`) names its remedy at the refusal — the
   between-shares landing order this chain measured standing (land
   person content between shares, never inside the booked window; the
   stash-first order the recovery used), or the reconcile op
   recognizes the booked-share-with-person-amendments class
   (re-deriving the base from the settled chain's known table), or the
   manual teaches the person-commit vocabulary for the booked window.
3. **The zombie worker (0300's family 3, restated with the coupling):**
   the 409's retry letter names the kill remedy (`DELETE /runs/<id>`
   then re-run the op) when the live run is a coordinator worker, or
   `busy()` drops `pendingReport()` (the worker idles at 30 s, a later
   executor act re-attaches a fresh worker), and flavor 1's fix
   removes the re-arm source the wait now provides.

## Classification

Settlement-grammar defect (the person-closed unit's unsatisfiable
wait — the derivation contradicting the protocol's own person-close
rule) + wire-surface gap (the reconcile arms' blindness to
booked-with-ended-outcome; the HEAD-move deadlock's missing
person-reachable exit) + refusal diagnosability (the wait and the
third refusal name demands no token and no wire act can satisfy). The
fence's own first refusals were lawful — the six record seats
genuinely undeclared in the plan's `Touches:` key, the prospective
defect riding the plan's own fix channel (T-069..T-074 sharing it),
out of this record's scope. No fence behavior wrong; every commit in
the recovery the recorded ruling's; the one surgery a recorded
precedent, not a standing habit. Derives P5, P8, P10, P19.

AUTO-DECISION: filed under the estate's standing channel — the
docs-only numbered record plus its INDEX.md row, one docs-only commit —
on the twenty-fourth sitting's packet; the grounds: plans/0255's
standing field-record duty (the 0300 shape) and three consecutive
sittings measuring the same unsatisfiable fence while the tool tree
carries no record for these flavors (newest numbered 0333 the daemon's
own seated line, the estate's last 0300); the INDEX row the same act's
companion write; this sitting runs no ops after the filing, the
standing /health-lag note holding. Override: the person's
after-the-fact veto.
