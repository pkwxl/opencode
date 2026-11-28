# 0332 — Round mode guidance

Stage A4 of [0321](0321-target-directory-surfaces-direction.md), requested
2026-11-28. The roadmap selects the next round's mode. The phase index
records the established round's explicit selection. The standing mode
applies when the index carries no `Mode:` record.

Derives: P2 (the person selects the next round's mode before opening it),
P5 (release and transfer share the malformed-bullet scan), P7 (the driver
checks the line grammar), P8 (transfer names the line and its remedy at
the opening boundary), P10 (the standing-mode default and the uninitialized
status view retain their existing behavior), P12 (an unparseable next line
holds the advance), P19 (the boundary is exercised through real repository
fixtures), P20 (the established round continues under its recorded mode).
Tier touched: operating and the roadmap-grammar requirement.

Premises this ruling changes: 0101 D2 shape 4, 0137 D4, 0329 D6/D7 and
0330 D5. An absent next line still exhausts a released roadmap after close.
Transfer now distinguishes a malformed bullet for that round from absence.
The phase reshape channel from 0137 also carries the optional mode slot.
The recorded-state note from 0330 stays shared with `fix`. The status view
also names the effective mode when there is no difference to report.

## Category scope

| Home | Disposition |
| --- | --- |
| `analysis.ts` and `roadmap.ts` | The analysis stub, round-brief proposal rules and release diagnostics teach the slot and its default. The release and advance reuse one malformed-bullet scan. |
| `agents-block.ts` | The shared preparation primer identifies the current round's mode source and the next round's selection line. |
| `status.ts` and `driver-helper.ts` | Name the effective mode and point phased projects to the next round's selection line. The CLI supplies the standing mode to the helper. |
| `transfer.ts` and `plan.ts` | Transfer reports a malformed next-round bullet and exits 2 before setup. The person-proxy brief repeats the same stop. |
| `../auto/README.md`, `../auto/MANUAL.md`, `templates/README.md` | Place mode selection on the phased roadmap and distinguish it from init and ordinary config revision. |
| `round-brief.ts`, `mode.ts`, `phases.ts`, and the executor renders | The brief still installs verbatim. The stub and open seed keep their bytes for recovery and proposal installation. Mode selection and recording retain the A2 rules. |
| Bundle coherence | The round-release check is A5 and shares 0319 E3's check. |

The failure recorded in 0329 can be reproduced by committing a released R-02
line containing `mode:fix` after a valid R-01 line. The transfer regression
covers both a normal advance and an interrupted R-02 start, then fixes the
line and verifies the R-02 index records `fix`. An unreleased document
continues to carry no roadmap authority. Manual single-phase projects keep
their init channel.

The transfer, analysis, constitution, task-status and driver-helper tests
cover the changed surfaces. The existing two-round fixture still checks mode
selection without amend. The broader Stage A dogfood gate remains in 0321.

Verification: all three packages typechecked. The core suite passed 1,819
tests, the CLI passed 139 with one opt-in skip, and the daemon passed 129.
After the final preparation wording edit, 179 analysis, guidance, prompt
and census tests passed. The prompt goldens and composition inventory
required no regeneration.
