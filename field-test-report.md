# Field-test report — 2026-11-29

The real-work test of the merged `auto-core` snapshot (f2e0a6dc4, 0333),
run on the person's real target (`/workspace/aseo`) over the daemon,
followed by 0319 Stage B enacted on `auto-core-work`. This report is the
run's own record; the corpus-side gate records live in plans/0321 (Stage A)
and plans/0336 (Stage B).

## Phase 1 — the green check

All three packages, development worktree at f2e0a6dc4, clean:

| Package | typecheck | tests |
|---|---|---|
| auto-core | clean | 1820 pass, 0 fail (matches 0333's record) |
| auto (CLI) | clean | 140 pass, 1 skip (the opt-in), 0 fail |
| auto-server (daemon) | clean | 129 pass, 0 fail |

## Phase 2 — the config migration

`/workspace/aseo/.opencode/auto/config.json`: the eight retired keys
deleted (contextLimit, subtask, testByDriver, handoverTest, autoNumber,
wrapup, idleTime, idleMax — the 0325/0327/0328 tombstones); mode/phases/
scanExempt/isolate kept byte-for-byte. Committed as 7ab9e01 (the init
clean-tree gate demanded the commit; `-f` was the less safe path).

## Phase 3 — re-init from the merged tree

- `census/` (the 0316/0317 demolition reachability census, 4576 lines of
  real content) committed first: 975ec83.
- Bare `init` stamped defaults (stateless full overwrite — mode migrate,
  phases m; the person's attributes were never lost, git held them). The
  correct form re-ran init with the person's constitutional attributes as
  flags: `init --mode migrate --phases mk --scan-exempt <the 9 declared
  paths> --isolate opencode` — the final stamp carries all four keys
  exactly as the pre-migration file held them.
- `install-prompts` resynced the manual floor (prompts/executor.md,
  manifest-pinned, sha256-07bbb2d3…); the ten push-era prompt files left
  alone (they became R-03's work).
- Boundary commits: 417f37f (bare-init stamp + prompt suite), ad79f4e
  (the flagged re-stamp).
- `status` rendered the full historical record (R-01/R-02, T-109..T-147
  all done) plus 0332's mode-selection teaching line for R-03.

## Phase 4 — the field measurement

The daemon: **already running** (started before this task, data dir
`/home/wxl/.config/opencode-auto/estate`, build line f2e0a6dc4 — the
0319 Stage E "upgraded binary" condition met). Reused, never restarted;
its live run on another project untouched. aseo registered; three tokens
issued (operator with all five scopes; producer and verifier
executor-scoped, token-distinct per the verify rule).

### The gate's first measurement — two consecutive rounds under two modes, no amend

**R-03 under the standing mode `migrate`** (established by transfer from
the R-02 close; the round brief filled as the person: retire the ten
stale push-era prompt files):

| Unit | Grant | Lease | Producer commit | Verify | Done |
|---|---|---|---|---|---|
| T-148 formulate | f3209974 | formulate | 47864f8 (+ planned docs 56e5b74) | PASS, b35ee81 | 702290f |
| T-149 execute | 9f27f94e | execute | d8a7ac0 (−1482 lines: ten prompts deleted, prompts/README.md note) | PASS, 140ccf9 | 7ea93c9 |
| T-150 execute | 9b94dcf1 | execute (read-only audit, handoff) | a8e0158 | PASS, 018ddae | 9467492 |
| R-03.P01 distill | 29632cbd | distill | 8e2fe5d | (terminal, no verify) | — |
| R-03.P02 distill | f53ea5b5 | distill | 62c70b6 | (terminal) | — |

Boundary: PLAN transition P01→P02 (c9ee689); flow complete (c80e2cc);
close listing (5891ae3); round closed, round-close checks passed.

**R-04 under the line-declared `mode fix`** (the released roadmap's line;
`Mode: fix` stamped into the phase index at establishment; branch
isolation landed `auto/R-04` in the nested repo):

| Unit | Grant | Lease | Producer commit | Verify | Done |
|---|---|---|---|---|---|
| T-151 formulate | c6c1461e | formulate | ba2c9e8 | PASS | (close-out landed) |
| T-152 execute | 0d167799 | execute | 603dafc (four dead-worktree scripts deleted −144 lines, two checkers repaired) | PASS | a58a48f |
| T-153 execute | e7b235d9 | execute (regression audit, handoff) | 9d2a8bf | PASS | (close-out landed) |
| T-154 execute | 6afba527 | execute (status.sh repair, added via task-add) | 91a52a3 | PASS | (close-out landed) |
| R-04.P01 distill | 39bfcecb | distill | ee7c300 | (terminal) | — |
| R-04.P02 distill | 56889d66 | distill | eb0fc04 | (terminal) | — |

Boundary: PLAN transitions 78b50cf, 9de71fc; close listing (3190151);
round closed, round-close checks passed.

**No amend**: `git diff ad79f4e HEAD -- .opencode/auto/config.json` is
empty — the config byte-identical from the init re-stamp through the R-04
close. Verdicts: ten units, ten PASS verdicts on record, zero FAIL, zero
fix rounds.

### The gate's second measurement — the mid-round line edit

R-03's own roadmap line edited `mode migrate` → `mode fix` while the
round was open: the rendered mode line byte-identical before and after
(`MODE-RENDER-IDENTICAL` — the standing mode and the absent record win
over the line for an established round). R-04's recorded mode displaced
the standing value in every render (`the config value never applies to
this round`). Both halves recorded in plans/0321's gate section (commit
41c7798).

**0321 Stage A's field gate: passes.**

### Wire-protocol findings (recorded, none blocking)

- A report without the `channel` field answers `wait lease-held`
  (sameHolder compares the channel) — the executor prompt's helper sends
  the channel on every act; the miss cost one retry.
- An untargeted claim by the verifier channel leased T-150's execute
  share — released immediately, re-claimed by the producer; token
  distinctness held by discipline, not enforced on untargeted claims.
- The distill handover's third heading is grammar-checked verbatim: two
  `(later rounds and human review)` parentheticals were refused
  (`blocked commitFailed, actor executor`), fixed, and the same report
  replayed — the replayable-block design working as specified.
- Task-add appends to the index end: T-154 landed after T-153 in index
  order; T-153's acceptance was narrowed through the person's todo-input
  channel before its claim (the person act the protocol names).

## Phase 5 — the corpus record

plans/0321's Stage A gate line and plans/0333's closing line updated to
the measured state; their INDEX rows amended (commit 41c7798). The daemon
was left running: it was the person's, shared with other live projects —
stopping it was never this task's right. Every coordinator run this task
spawned is terminal (`killed` after settlement); no stray processes.

## Phase 6 — 0319 Stage B enacted (on `auto-core-work`, unmerged)

| Slice | Commit | Content |
|---|---|---|
| 0334 (B1) | 9807c8a | `IdentityLayer`/`layerIdentity`/`compositionIdentity` in provenance.ts; the write-only `Runtime.todoDigest` retired (write drops, type field drops, stored values shed at `sanitizedRuntime`). |
| 0335 (B2) | 9cad26b | The sidecar's additive `selection` field — the standing mode's identity at materialization, digested by the one writer after the files land; `selectionDriftRows` the named-drift comparison. The first draft's caller-side digest refused every bundle-supplied mode (4 CLI + 9 daemon fixtures red) — ruled and fixed in-slice (the digest belongs after the files land). |
| 0336 (B3) | 5642280 | The census inventory pins per-combination composition identities (0322's scope amended); `init --intent` consults the stamp (the ℹ drift line, never a refusal); `status` renders one ⚠ per changed built-in, named by its selection name. |

**Stage B's gate measured — passes** (throwaway real project through the
development CLI; the merged snapshot predates the slice): the sidecar
states the content from the repository alone (`bundle: faithful`,
`bundleDigest: 06325ee3…`, `selection: {mode: faithful, modeIdentity:
4b18c11c…}`); the aged stamp rendered exactly `⚠ intent bundle "faithful"
changed since it was selected` and `⚠ mode "faithful" changed since it
was selected`; quiet at fresh and after the consult re-materialized.

Final suite counts: core **1828** (+8 over the merge), CLI **142** (+2,
the one opt-in skip retained), daemon **129** — all green, all three
typechecked.

**Not merged**: `auto-core` stays at f2e0a6dc4; the four commits
(41c7798, 9807c8a, 9cad26b, 5642280) are the person's merge to review.

## Every deviation and decision

1. **Delegated person-commits in aseo** (each between leases, none
   mid-unit; the driver's unit commits stayed exclusive): census/
   (975ec83, the prompt's authorized act), the config migration
   (7ab9e01), the bare-init boundary (417f37f), the R-02 close listing
   (f3a5b96 — the transfer hold's named cause), the R-03 round brief
   (a222562), R-03's close listing + roadmap (5891ae3), the roadmap
   release + stub removal (1e4e97f), the R-04 establishment boundary
   (16b60a6), the R-04 round brief (bbed3e0), T-154's sharpened inputs,
   T-153's narrowed acceptance, R-04's close listing (3190151). Each is
   a person document act the protocol assigns (blocked cleanTree →
   actor person; the round-close gate's checks 3; the round-start gate).
2. **Two delegated commits beyond the prompt's letter** (7ab9e01,
   417f37f + the rest): init's clean-tree gate demanded a clean tree
   before each stamp; `-f` was the less safe path. All recorded here.
3. **The daemon not stopped** — pre-existing, shared, other projects
   live on it; "leave no stray processes" honored for this task's own.
4. **`--force` never used** anywhere; every refusal answered through its
   taught remedy.
5. **R-04 established twice** — the first establishment predated the
   roadmap's `Clarified: yes` release (an unreleased roadmap never
   rules), so it took the standing mode; the empty stub was removed and
   the round re-established from the released line. Recorded in the
   corpus record (plans/0321's gate section).
