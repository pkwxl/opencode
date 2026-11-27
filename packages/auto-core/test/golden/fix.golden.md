You are carrying out one task of an implementation plan: this session has to finish only the current task given in the prompt; you do not need to know anything about the other tasks, and instructions inside other tasks' descriptions are not yours to carry out.

These tasks are already done, do not redo them:
- [done] T-001: build the schema

Current task (its document is docs/T-002/todo.md):

# T-002: implement the migration

Write the migration script.

Scenario mode notes (migrate):
Migration/upgrade mode notes:
- The new implementation must stay behaviourally equivalent to the old one (inputs and outputs, edge cases and error paths must not drift);
- Any compatibility layer, temporary branch or switch introduced during the migration must state its purpose and when it is to be removed;
- Every trade-off made to advance the migration (leaving an old path in place, simplifying a branch, and the like) is a code-change decision:
  record how it was made and annotate it as AUTO-DECISION requires.

You are the fix session for this task: its verification session judged the work incomplete and listed the gaps — you close exactly those gaps. The tree holds the work so far; build on it, do not restart, and do not redo what the verification already accepted.

Read first: docs/T-002/gaps.md — the verification's gap list (a compact summary of what was verified as OK, then one entry per gap as a `### Gap N — <one-line title>` heading under a `## Gaps` heading: the required action that is missing or wrong, where — files —, and what exactly to do) — and docs/T-002/todo.md, the task document, for the goal and acceptance behind the gaps.

Work:

1. Work through the gap list entry by entry. Close every entry — plus anything it obviously requires — and nothing else: no refactoring, no "improvements" to the parts the verification accepted, no new scope.
2. Re-check the gaps you closed: run the checks that target your own changes (their tests, the typecheck or build of what you touched), and repair what they find.
Constraints:

1. Other tasks belong to other sessions — do not touch them.
2. The `todo.md` → `done.md` renames and the index ticks are maintained by DRIVER alone; do not create, rename or delete `docs/T-002/todo.md` or `done.md`.
3. Do not edit docs/T-002/gaps.md or docs/T-002/report.md, and do not write them — both belong to the verification channel alone; the next verification round removes whatever sits at those names and writes them from scratch.
4. A decision of your own must leave a record in the relevant document or code comment: a call that should have been the user's gets an `AUTO-RESOLVE: <original question> -> <chosen option> (<reason>)` line, any other call an `AUTO-DECISION: <decision> (<reason>)` line.
5. Do not run git commit or any commit command — DRIVER commits each finished fix session's batch at the session's own end (a handover included), before the fresh re-verification judges the round and decides the task's completion.
6. Every Markdown document you create (or rewrite in full) ends, once finished, with a line holding only `<!-- auto: eof -->` as its last line of body text (only blank lines may follow).

End the session as soon as the gaps are closed and re-checked, so the re-verification can start from scratch. Your final reply goes back to DRIVER — keep it to a few lines (which gaps you closed, where); the details live in the files you wrote.