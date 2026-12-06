# Glossary (中文 ↔ English)

The canonical English term for each concept we discuss in Chinese. Code, comments, docs, logs and CLI output are English; conversations with people and coding agents are often Chinese. This table maps one to the other. When you write or translate, use the English column. When you ask an agent something in Chinese, add the English term (or the identifier) so it finds the right code.

## How to use

- **One concept, one English term.** Prose uses the English column exactly. Identifiers may compress it (`wrapup`, `closeout`); prose does not (wrap-up, close-out).
- **Name the English term when a Chinese word is ambiguous.** 交接, 回退, 降级 and 台账 each cover several mechanisms here. See [Confusable terms](#confusable-terms).
- **Protocol literals and file names are not vocabulary.** Strings the driver parses and file names are written verbatim, never translated or paraphrased ([Protocol literals](#protocol-literals), `plans/0035`).
- **Chinese comments still in `src/`** are translated on touch; translate them with this table.
- **Missing term?** Take the term the owning module's header comment uses and add a row in the same change. One row per concept: a rejected synonym goes under [Confusable terms](#confusable-terms), not into a second row.

## Repository and packages

| 中文 | English | Code / notes |
|---|---|---|
| 核心 | core | `packages/auto-core` (`@opencode-ai/auto-core`, no bin) |
| 外壳、壳 | shell | A CLI package that depends on the core one way |
| 通用壳 | general shell | `packages/auto`, bin `opencode-auto` |
| 简易壳 | simple shell | `packages/auto-migrate` (frozen `migrate` branch) |
| 服务壳 | service shell | `packages/auto-server`, bin `opencode-auto-server` (headless daemon + worker, on the auto-core branch; the daemon/hub/bridge vocabulary lives in its `docs/daemon.md`) |
| 外壳画像 | shell profile | `setShellProfile` (`src/shell.ts`) |
| 差异注入 | difference injection | Only through extension points |
| 扩展点 | extension point | `setShellProfile` / `registerTemplate` / parameter passing |
| 单向依赖 | one-way dependency | Shells → core; "the core does not know shells" |
| 接入清单 | onboarding checklist | `shell-contract.md` E (shells), F (agent adapters) |
| 核心快照 | core snapshot | The core copy a shell branch carries |
| 逻辑拆包 / 物理拆包 | logical / physical package split | Done 2026-09-05 |
| 集成分支 | integration branch | Former role of `auto` |
| 冻结 | frozen | `migrate` and `auto` since 2026-09-22 |
| 合回 | merge back | Always into `auto-core` |
| 目标目录 | target directory | The project the driver runs on, not this repository |
| driver、驱动程序 | driver | The orchestration program as a whole; `runner` is one module of it |
| 编排面 | orchestration plane | The driver modules, above the domains |
| 域 | domain | intent / phases / document / agent / driver (D8, `structure.md`) |
| 依赖方向 | dependency direction | Enforced by `test/import-direction.test.ts` |

## Run structure

| 中文 | English | Code / notes |
|---|---|---|
| 轮、轮次 | round | `R-NN`, `docs/R-NN/` |
| 阶段 | phase | `P<nn>-<type>/`, qualified id `R-NN.P<nn>` |
| 阶段类型 | phase type | `src/phases/registry.ts`; custom types in `.opencode/auto/phases/<type>.md` |
| 预设字母 | preset letter | `admtvk` in `--phases` ([Phase types](#phase-types)) |
| 阶段索引 | phase index | `docs/R-NN/phases.md` (order and membership only) |
| 任务 | task | `T-NNN`, `docs/T-NNN/` |
| 任务索引 | task index | The phase's `tasks.md` (order and membership only) |
| 子任务 | subtask | `S<nn>` (positional), `docs/T-NNN/S<nn>/` |
| 子任务清单 | subtask checklist | `docs/T-NNN/subtasks.md` |
| 单元 | unit | Generic for phase / task / subtask (unit model, `src/document/unit.ts`) |
| 执行单元 | execution unit | A unit with a commit boundary: task, subtask, standalone hidden task |
| 隐藏任务 | hidden task | Driver-created work outside the task index (handover distillation, knowledge extraction, blockage diagnosis, …); *standalone* when it is its own execution unit |
| 伪任务 | pseudo task | The task record a bypass session runs under |
| 全限定编号 | qualified id | `T-068.S01`, `R-01.P02` |
| 字段块 | field block | `Phase:` / `Depends:` / `Touches:` lines in `todo.md` |
| 就绪 | ready | `nextReady`: first unit not done whose dependencies are done |
| 建轮 | round establishment | `establishRound`, run by `transfer` in a phased project (under the released roadmap's line) and by `plan`'s prelude in m mode (`plans/0053` D4; 0101 D2/D4) |
| 推进命令 | advance command | `transfer` (`plans/0101`): one person-bracketed boundary per invocation — project start, phase boundary, round close, round open |
| 轮关闭 | round close | `src/round-close.ts` |
| 无阶段模式 | no-phase mode | The implicit `R-01/P01-implement` |
| 流水线 | pipeline (task pipeline) | `runTask`: decompose → subtasks or whole → wrap-up → close-out |
| 计划流水线 | planned pipeline | Retired with plans/0325 (the `subtask` option — whole-task sessions are the only mode): its `--subtask true` named a decompose session that writes the checklist upfront, one session per subtask, then the wrap-up — what `auto` meant before `plans/0059` |
| 自适应拆分 | adaptive decomposition | Retired with plans/0325 (the `subtask` option — whole-task sessions are the only mode): its `--subtask auto` (the default was flipped to `off` on 2026-10-04, `plans/0059` D1's later ruling) named one lead session; a split only where the guard finds it pays |
| 阶段循环 / 任务循环 / 子任务循环 | phase loop / task loop / subtask loop | `loop-phase.ts` / `loop-task.ts` / `execute.ts` |
| 阶段路由 | phase routing | Route values `complete` / `plan` / `execute` / `handover` / `blocked` |
| 边界停止 | boundary stop | run's default `--boundary stop` shape: the run ends at the current phase's clean end naming `transfer`; `--boundary flow` the continuous crossing (`plans/0101` D1) |

Unit and outcome states:

| 中文 | English | Code / notes |
|---|---|---|
| 待处理、待办 | pending | `pending` |
| 进行中 | in progress | `in_progress` |
| 完成 | done / completed | Unit status `done` (`done.md`); outcome `completed` |
| 阻塞 | blocked | Outcome `blocked`, exit 2 |
| 未完成 | incomplete | Outcome `incomplete` |
| 脏(工作区) | dirty | Outcome `dirty`; the clean gate failed |
| 回退 pending | revert to pending | Unit status goes back to `pending` for a person; exit 2 |
| 二态不变量 | two-state invariant | Exactly one of `todo.md` / `done.md` exists |

Lanes (parallel execution, `plans/0068`):

| 中文 | English | Code / notes |
|---|---|---|
| 泳道 | lane | One schedulable unit executing in isolation: a worker child process + its worktree + its branch (`src/lanes.ts`). *Taken* while in flight, *landed* when merged back |
| 宽度 | width | `--max-sessions`: the maximum number of concurrent lanes (0068); documentation waves run at the width out of the box, code parallelism the deliberate `--tree-lanes` choice (0126); width ≥ 2 under a `parallel` level is true concurrency |
| 工作树泳道 | tree lanes | Worktree-isolated lanes: `--tree-lanes` `on` (a full worktree per lane) / `auto` (sparse CoW worktrees materialized over the unit's `Touches`, the reflink probe deciding) / off (process parallelism, one tree — the default) — the code-depth key beside `--parallel` (`treeTiers`, `src/lanes.ts`, plans/0126) |
| 泳道工作进程启动器 | lane worker launcher | The shell profile's `laneLauncher` (`src/shell.ts`, plans/0068 §6.4 D2): spawns the child that runs one lane's unit-scoped runAll in its worktree — absent = the default, re-invoking this shell's CLI (`_lane <dir> --unit <id>`), the self-invocation derived per process shape (`selfInvoke`: a Bun-compiled binary re-invokes itself, plans/0213 D1) |
| 约束启动器 | confinement launcher | The daemon's per-project sandbox entry (`serve --launch <script>`, `packages/auto-server/docs/daemon.md`, plans/0162 D4): the worker and its lane children run inside the launcher's confinement; its environment overlay is the one lawful env route to a run (the daemon's spawn filter drops the ambient `OPENCODE_AUTO_*` layer by design) |
| 工作树停放区 | park | `.auto/worktrees/` — where lane worktrees live (gitignored, skipped by the repo walk) |
| 合入 | landing | The parent's serialized merge of a lane's branch into the main tree's branch (`Auto-Stage: landing` + `landing-sync`); **not** *merge back* (合回), which is this repository's branch flow into `auto-core` and never a target-repo operation |
| 泳道报告 | lane report | `.auto/lane.json` in the worktree: the structured outcome the parent reads at lane exit |
| 文档泳道 | doc lanes | Same-tree concurrency for `docs/`-scoped units (`plans/0099`): `docEligible`, the doc-scheduler branch of the task loop |
| 回归泳道 | regression lane | The complete tier of the two-level pass (`src/regression.ts`, plans/0098): a `Cost: regression` row's full-gate suite run as one background lane at unit boundaries, over a disposable reflink copy of the clean tree — the preliminary tier (cheap lanes, the anchor, the verify session) closes tasks and releases dependents; the phase-close hold awaits a covering green receipt |
| 回归收据 | regression receipt | `docs/R-NN/regression/<seq>-<lane>.md`: the complete-pass evidence of a `Cost: regression` lane (`plans/0098`); "receipt" alone also names a test-lane `testhands/` receipt |
| 主进程 / 父进程 | parent | The `run` process in the target directory: preflight, phase loop, planning sessions, scheduler, landings, phase/round close |

## Phase types

| Letter | `type` | Name | 中文 |
|---|---|---|---|
| `a` | `analysis` | Analysis | 分析 |
| `d` | `design` | Design | 设计 |
| `m` | `implement` | Implementation | 实现(旧称:迁移实现) |
| `t` | `test` | Testing | 测试 |
| `v` | `acceptance` | Acceptance | 验收 |
| `k` | `knowledge` | Knowledge distillation | 知识提炼 |

## Sessions and prompts

| 中文 | English | Code / notes |
|---|---|---|
| 会话 | session | An AI session; never "conversation" or "chat" |
| 会话驱动 | session driving | `runner` → `execute` → `exec-session` → `session` → `attempt` → `watch` |
| 回合 | turn | One `watch()` drive of a live session — the turn engine's unit of work (`src/engine/`, 0061) |
| 回合主干 | turn spine | `src/engine/spine.ts` (0061): one turn's single input queue — external and synthetic inputs run one at a time through the arbitration table over the concern slices, with the fx audit and the finalize procedure |
| 关注点 | concern | One file per concern, `src/engine/concerns/` (0061): owns exactly one `TurnState` slice and its cells in the arbitration table (guard, transcript, windows, stuck, questions, failure, recovery, liveness, usage, stepUp, test) |
| 仲裁表 | arbitration table | The spine's declared input → concern rows, one per input kind, run top to bottom (`test/turn-arbitration.test.ts` checks its shape, 0061 §4.5) |
| 理解 | understand | Merged into the decompose session |
| 分解 | decompose (noun: decomposition) | `decompose*.md` |
| 整体执行 | whole-task session | `whole.md`: a task run without subtasks |
| 主导会话 | lead session (the lead) | auto's whole-task session: `whole.md` with the context-budget protocol and the split clause (`executeWhole(…, lead)`) |
| 拆分 | split | The lead's hand-off of its remaining work: `subtasks.md`, one line per stream, written at execution time (`src/split.ts`) |
| 拆分条款 | split clause | `whole.md`'s `{{#if adaptive}}` split rule: 2–5 streams with their own files, each substantial, only after the first usage notice |
| 拆分守卫 | split guard | The driver's mechanical check of a split — 2–5 lines, a valid graph, no path shared by independent streams, the lead at half the wall; *taken* or *rejected* (`splitProblems`, `splitUsageReached`) |
| 流 | stream | One line of a taken split: a subtask by layout (`S<nn>`), run in a fork of the lead with the `fanout.md` delta |
| 扇出 | fan-out | Running a taken split's streams, each forked from the lead (`runSubtask` with the split, `leadForkBase`) |
| 拆分点 | split point | `.auto/units.json` `split`: each repository's HEAD after the lead's commit, kept with the lead's final figure (`leadUsed`) |
| 收尾 | wrap-up | The AI session that writes the task report; `wrapup.md`, `src/wrapup.ts` |
| 收口 | close-out | The driver's mechanical checks and commit after a unit; runner `closeout` step |
| 阶段规划 | phase planning | The formulation task — the phase's first task unit (`plans/0095`): the transfer operation constructs its driver-owned `docs/T-NNN/todo.md` and stops for review, a coding agent plans the phase over it as the `formulate` grant (`renderFormulationTodo`; the texts say so since plans/0320 — the push `plan` dispatch retired with the session layer); the former `phase-plan`/`implement-plan` templates retired with it |
| 公式化任务 | formulation task | The phase's planning as its first task unit (`plans/0095`) — see phase planning |
| 阶段交接 | phase handover | `phase-handover.md` |
| 交接提炼 | handover distillation | The bypass session that writes the phase handover |
| 旁路会话 | bypass session | A session outside the task pipeline that must produce a file (`requireArtifact`) |
| 下发 | dispatch | `attempt.ts` (single dispatch) |
| 复用(会话) | reuse | Continue an existing session instead of creating one |
| 分叉 | fork | |
| 分叉基 | fork base | `ensureForkBase`, `forkBase` |
| 会话链 | session chain | `SessionChain` |
| 插话 | steer | A message into a live session (`--interactive`, handover hint, stuck hint) |
| 插话文本 | interjection | The injected text; prefix `[DRIVER]` |
| 自然结束 | natural finish | The session ended by itself, not by the driver |
| 带反馈重提示 | re-prompt with feedback | Via `forkEndedSession` |
| 冷启动 | cold start | A new session with the full prompt |
| 执行范围 | execution scope | The task or subtask a session works in |
| 上下文上限 | context limit | Retired with plans/0328 (the keys with no reader): the config's `contextLimit` named a session budget the driver fed its sessions — under the executor protocol a coding agent holding a grant brings its own context window; the tool's own formulation cap stays (`DEFAULT_CONTEXT_LIMIT`, the prior-round digests' quarter) |
| 用量 | usage | Token usage |
| 截断 | truncation (truncated output) | `step-finish reason=length` |
| 失联探针 | liveness probe | `probeSession` |
| 半开连接 | half-open connection | |
| 看门狗 | watchdog | Retired with plans/0328 (the keys with no reader): `idleTime` / `idleMax` governed the driver-run scripts' no-progress window — the watchdog left with the push run and the tool's only clock is the lease (`executorLease`); the script runner's own options (`idleMs` / `maxMs`, `src/script.ts`) stay the build watchdog's |
| 死循环检测 | stuck-loop detection | `src/stuck.ts`, `OPENCODE_AUTO_STUCK` |
| 摘要 | digest | |
| 权威状态接地 | ground state | The `ground-state` partial |
| 提示词 | prompt | |
| 模板 | template | `templates/prompts/*.md` |
| 片段 | partial | `_partials.md`, `registerPartial` |
| 模式 | mode | `-m/--mode`, `templates/modes/` |
| 意图 | intent | What the user wants; opposite of mechanism |
| 机制 | mechanism | What the driver enforces |
| 意图包 | intent pack | `templates/intents/default.md`, `### <key>` subsections |
| agent 合约 | agent contract | Retired with plans/0296 (the opencode severance): the tool renders no contract and writes no host configuration — `CONTRACT_AGENT` remains the push layer's dead-path constant |
| 金样 | golden file | `test/golden/*.golden.md` |

Executor protocol (the service shell's reverse-control posture, `plans/0246`):

| 中文 | English | Code / notes |
|---|---|---|
| 执行器 | executor | A session started in any coding agent that drives work through the protocol: it sends the standing requests (`ready`/`claim`/`brief`/`report`/`heartbeat`/`release`) to the service shell's per-project endpoint and works the step its lease grants — the reverse-control posture, the loop turned inside out; the runbook `prompts/executor.md` (solo worker and hub postures); never a fourth `AgentClient` adapter (the adapter model presumes push) |
| 协调器 | coordinator | The per-project worker inside the service shell that holds the run lock — the sole writer of shared git state and the admission authority behind every lease grant (`packages/auto-server/src/executor-worker.ts` over core `src/executor-coordinator.ts` + `src/executor-steps.ts`); in this posture the server **is** the driver (P4: the executor prompt teaches no git grammar at all) |
| 策略记录 | policy record | The per-layer identities of the composition a grant's prompt was rendered under — `{ layers: { <layer>: <sha256> } }` (`src/policy-identity.ts`, the layers frame, intent, mode, phase, round, unit); carried as `policy` on every grant and on the menu's rows of the executor wire (`plans/0353`), as `Policy-<Layer>:` stamps on the formulation todo (`plans/0351`) and as `Auto-Policy-<Layer>:` trailers on the coordinator's commits (`plans/0352`); read, never authored |

## Documents and protocols

| 中文 | English | Code / notes |
|---|---|---|
| 产物、产出 | artifact | Declared with `Artifacts:` |
| 交付物 | deliverable | What the project ships; opposite of process document |
| 过程文档 | process document | `docs/T-*`, `docs/R-*`, `.auto/`; deliverables must not reference them (P1) |
| 文档角色 | document role | `roleOf` (`src/document/roles.ts`) |
| 产物规格 | artifact spec | `src/document/spec.ts` |
| 预期产物清单 | expected artifact list | Parsed from the `Artifacts:` declarations |
| 产物索引 | artifact index | Section of the phase handover |
| 状态文件 | state file | `todo.md` / `done.md`, index ticks |
| driver 独占状态 | driver-exclusive state | Written only by the driver; read-only for sessions |
| 运行期状态 | runtime state | `.auto/units.json` (status, attempts, fork base) |
| 当前任务镜像 | current-task mirror | Retired: `CURRENT.md` is no longer written (plans/0054 D3); preflight deletes one an earlier release left |
| 勾选 | tick | `- [x]` |
| 台账 | ledger | Live uses: the proxy-answer ledger `.auto/resolves.json` and the obligation ledger of a synthesized formulation (`coverage.md` O-/C- rows, `plans/0097`). The phase ledger is retired (the phase index replaced it) |
| 义务台账 | obligation ledger | The synthesized formulation's quote-anchored O-/C- rows in `docs/T-NNN/coverage.md` (`plans/0097`) |
| 交接文档 | handover document | `handoff.md`; `testhandoff-<n>.md` — the test handover's, a retired channel's file the close removes (plans/0327 B3) |
| 形检 | shape check | `src/doccheck.ts` |
| 非平凡 | non-trivial | Shape-check criterion |
| 终止符 | eof marker | `<!-- auto: eof -->` |
| 零落盘 | zero-write | The session wrote nothing |
| 协议串 | protocol string | A literal the driver parses (`plans/0035`) |
| 协议标记 | protocol marker (tier-1 / tier-2) | `PROTOCOL_MARKERS`, `PARTIAL_MARKERS` |
| 双读 | dual-read | The parser accepts old and new spellings |
| 锁步 | lockstep | Parser, template and tests change in one commit |
| 翻转 | flip | Switch a protocol string to its new spelling |
| 稳定引用 | stable reference | `src/docpaths.ts` |
| 引用检查 | reference check | Retired 2026-09-28 (`plans/0061` A3): the checker, its `OPENCODE_AUTO_REF_CHECK` switch and its `deleted`/`archived`/`historical` exemption markers are gone; keeping references valid is each session's own work (the AGENTS.md block and the wrap-up prompt say so) |
| 报告结果行 | report result line | `Result: PASS` / `Result: FAIL` |
| 结论 | verdict | |
| 自报 | self-report | Never a completion criterion |
| 轮简报 | round brief | `docs/R-NN/round.md` |
| 简报、项目简报 | project brief | `.opencode/auto/brief.md` (`src/brief.ts`); "the brief" when the round brief is not in play; the person's latest approved project constants — each approved `## Project brief` proposal (the analysis release, then every survey release) replaces the whole file, newest approval wins; no brief word before the analysis release (`init --brief` retired with plans/0133 D9; `amend --brief` the person's post-release manual override) |
| 权威顺序 | authority order | See [Prompt authority order](#prompt-authority-order) |
| 项目分析 | project analysis | The pre-round `docs/analysis.md` (`src/analysis.ts`): the engagement contract — analysis, goals, brief proposal, roadmap — released once by `Clarified: yes`; the `## Roadmap` lines and `## Round briefs` proposals stay living law, the narrative sections the standing background the surveys read. Not the `a` analysis phase (a round's phase, its own documents) |
| 项目简报桩 | project brief stub | Retired with `plans/0081` D11 (the stub-and-hand-edit model): `init` writes no brief stub, a bare re-init writes no brief file, and a missing or comment-only brief injects nothing into planning; `reset` always keeps the brief |
| 需求、需求行 | demand | `docs/demands.md` (`src/demands.ts`, plans/0324 D2): a capability the deliverable consumes from a *shared home* that the pinned home does not publish — recorded as one row of the demand table (ids `D-NN`; states open, chartered, published, wired, withdrawn; blocking soft or hard), never as code; the executor menu lists the open and chartered rows as `pending` `demand` rows, and the tool derives no act from a state — routing is the person's. The *capability* here is the deliverable's consumed one, not the agent's `AgentCapabilities` |
| 共享归属 | shared home | The home a project does not own whose published capabilities the deliverable consumes — named by the brief with its pin (plans/0324 D1); a capability it does not publish at the pin is a *demand*, consumed at its published surface, never copied privately |

## Prompt authority order

The six layers are listed in authority order. The frame sets the protocol
boundaries. Within those boundaries, intent leads the policy order. The
same order supplies the composition identity and the policy record
(`LAYER_ORDER` in `src/policy-identity.ts`).

1. `frame` owns the prompt and document protocol.
2. `intent` owns the charter, including its quality bars, governance and acceptance rules. A charter can name authoritative evidence, such as distilled specification notes or a behavior baseline.
3. `mode` sets the scenario's planning and execution posture within the charter.
4. `phase` sets the work shape, duties, artifacts and gates within that posture.
5. `round` carries approved project and round inputs. The project brief governs project constants and the round brief governs round scope, with the latest approval winning within each. The approved project analysis settles questions the briefs leave open. The planning input works within those decisions, and handovers and other evidence inform the work.
6. `unit` specifies the task within the preceding layers.

A lower document may narrow the charter's walls and permissions. Widening
them requires a decision at the charter's authority. The shipped packs'
`### precedence` sections state how the charter and its designated
evidence govern round inputs and lower prompt blocks. The same section
supplies formulation, whole-task, wrap-up and fix text through the
precedence slot. See plans/0134 and plans/0359.

## Git, completion and gates

| 中文 | English | Code / notes |
|---|---|---|
| 统一提交 | unified commit | `src/git.ts`; sessions never commit |
| 提交边界 | commit boundary | `plans/0021` |
| 完成判定 | completion condition | "Committing is the completion condition" |
| driver 提交 | driver commit | Carries the `Auto-Stage:` trailer; one the coordinator makes over an executor grant carries that grant's `Auto-Policy-<Layer>:` lines beside it (`plans/0352`) |
| 门禁 | gate | |
| clean 门禁 | clean gate | Requires a clean worktree before a unit starts |
| 脏区 | dirty area | Uncommitted changes that block the clean gate |
| 基线 | baseline | Unit baseline, SHA baseline (`unitBaseline`) |
| 收口校验 | close-out check | `unitViolations` |
| 嵌套仓库 | nested repository | `Auto-Nested:` trailer |
| 遗留自愈 | carryover | `beginUnit` commits driver state-file leftovers |
| 补提交 | backfill commit | A commit that records work already on disk |
| 回滚 | rollback | Git-level undo of a unit |
| 人工门 | human gate | `plans/0049` |
| 阶段门 | phase gate | `plans/0036` |
| 验收门 | acceptance gate | A phase type's own `Gate: acceptance` (custom types, `src/phases/custom.ts`); config `acceptanceGate` — which gated builtin types — retired with plans/0327 B3 (a builtin type carries no acceptance gate) |
| 知识边界 | knowledge boundary | The working-directory boundary (`src/external-dirs.ts`, plans/0122; 0147): an out-of-tree read denies in unattended runs unless the person's `external_directory` allow covers it — every top-level root symlink contributes the allow, and the reference target stays read-only (an `edit` deny in every form the live tools ask, 0188 D3); the sealed reference wall builds on it |
| 密封引用墙 | sealed reference wall | The cleanroom wall closed as a machine boundary at the person's advance (`src/wall.ts`, plans/0132; amended 0189, 0190): declared by a phase type's `Wall:` field, closed by one wall commit at the sealing threshold (the door removal, the self-stamped allows retired), its closed predicate re-derived from disk and git at every boundary — reference knowledge stays out of the deliverable |

## Recovery and handover

| 中文 | English | Code / notes |
|---|---|---|
| 中断 | interruption | |
| 恢复、续跑 | resume | The act. The mechanism is *recovery* |
| 中断恢复 | interruption recovery | `src/resume.ts`, `src/resume-gate.ts` |
| 恢复保真 | recovery fidelity | `OPENCODE_AUTO_STRICT_RESUME` |
| 进度记录 | progress record | `.auto/progress.json` |
| 测试交接 | test handover | Retired with plans/0327 B3 (the refused opt-ins, on plans/0320 (a)'s docket): `--handover-test` named a session's handover document (`testhandoff.md`) at a failed test under the context cap, a new session continuing from it — under the executor protocol no grant hands its tests to a driver and no test handover document is written; the close removes a push-era chain |
| 会话交接 | session handover | Context budget (every whole-task session, a stream of a split, a fix round — standing since 0130): usage notices, a session-decided handover document, the hard-wall hint as last resort (0056; 0130) |
| 墙 | wall | The context-budget wall: 2×cap, raised to a quarter of a large model window, capped at 80% of the window (`steerWall`, `plans/0059` D6) |
| 定版 | freeze | Frozen commit (#1), frozen point, frozen tree |
| 续跑会话 | continuation session | The session that continues after a handover |
| 在途 | in-flight | In-flight record `.auto/handover.json` (a retired channel's record — the close's cleanup its one reader since plans/0327 B3) |
| 断点 | breakpoint | Where recovery resumes |
| 认领 | claim | A session is claimed for reuse |
| 锚点 | anchor | The message a fork starts from |
| 归档 | archive | Retired with plans/0327 B3: `testhandoff-<n>.md`, the test handover document's archived copies (the close removes a chain a push-era project carries) |
| 采纳(外来提交) | adoption (foreign-commit adoption) | A resume that finds the person's commits in an interrupted unit's range adopts them — readable drift alone (plans/0145; 0183 D3's bound), the close-out re-anchoring at the current HEAD so the range still contains only driver commits; never a stop or a rollback (P4's derivation wording, 0225 D1) |

## Model routing and failures

| 中文 | English | Code / notes |
|---|---|---|
| 模型路由 | model routing | Phase → role → model: `OPENCODE_AUTO_MODEL`, or under a model registry tier → candidate list (`src/routing.ts`) |
| 模型注册表 | model registry | `src/models.ts` (0055): the operator's fleet — models, agent profiles, tiers, routes, key rings |
| 操作者层 | operator layer | `$OPENCODE_AUTO_MODELS`, else `$XDG_CONFIG_HOME/<configDir>/models.json` |
| 项目层(注册表) | project layer | `.opencode/auto/models.json`, local-only (the gitignore line the operator's own since plans/0296); a registry layer, not the config layer |
| 内部名 | internal name | A model entry's registry key, `^[a-z][a-z0-9.-]*$`; never reads as `provider/model` |
| 推理档 | (reasoning) tier | `deep` / `simple`; listing a model in a tier *is* its classification |
| 执行档 | execute tier | The phase type's reasoning tier for task sessions: the builtin table, or a custom type's `Reasoning:` field |
| 借用 | borrowing | A simple session continues down the deep list; a deep session never borrows simple (it waits) |
| 路由覆盖 | route override | The registry's `routes`: key → tier name or list (precedence role > type id > preset letter) |
| 窗口 | window | An entry's `avoid` / `only` list, `[days ]HH:MM-HH:MM` in the registry `tz`; gates dispatches, never running turns |
| 密钥环 | key ring | Per provider, references only; rotation = a managed server restart |
| 密钥保持 | key hold | The hold a key failure without a stated reset carries (plans/0163 D1): five minutes (`UNSTATED_KEY_HOLD_MS`, `src/keyring.ts`) — small against 30–90-minute sessions, so the new-session walk re-checks a recovered key at the first session after the hold; a stated reset holds to its instant |
| 新会话走查 | new-session walk | Every new session tries a ring's keys in declared order, restarting the managed server onto the earliest key whose mark has passed (`RingWalk`, `src/keyring.ts`, plans/0163 D2) — order-first like the rotation, but marking nothing (the from key did not fail); a ring with no recoverable earlier key stays on the current key |
| 降级标记 | down mark | In memory, per model and per provider key; cleared at the failback boundaries, `/failback`, or its `until` |
| 上下文步进 | context step | An entry's `wider` ids: one model under several windows that share a cache; one entry is one routing unit |
| 步进点 | step-up point | The context size that steps a session up: window − max(48k, window/5) |
| 失败信息分类器 | (failure-message) classifier | The registry's `classifier` list; advisory, sees redacted error text only, runs without tools |
| 配额 | quota | |
| 降级(配额) | failover | Switch to the next candidate model when quota runs out |
| 降级环 | failover ring | `src/session.ts` (the no-registry `_FALLBACK` path; under a registry the tier lists are the order) |
| 回试 | failback | Return to the preferred model; `/failback`, `OPENCODE_AUTO_MODEL_FAILBACK_SCOPE` |
| 回落 | fallback | General "use the next option" (capability fallback, ladder exhaustion) |
| 候选 | candidate | |
| 重试阶梯 | retry ladder | The driver's own retries of a failed session, `OPENCODE_AUTO_RETRY_WAITS`; skipped for a spent quota window with a stated reset (`plans/0057` §4.1) |
| 等待-探测环 | wait-and-probe loop | `awaitRecovery`; `OPENCODE_AUTO_RECOVERY_WAIT` is its interval when no reset is known |
| 错误归类 | error classification | overflow / quota / auth / rate / transient / unknown |
| 重试策略 | retry policy | `AgentRetryPolicy`: what the agent does by itself when a provider request fails — its attempt and backoff caps, whether it waits out a spent quota window, its silence budget. Declared per adapter (`retryPolicy`), overridden per registry entry (`retry`); `agentGaveUp` reads it (`plans/0057` §4) |
| 静默预算 | silence budget | `silenceBudgetMs`: how long the agent may say nothing while it backs off; a retry signal naming a longer wait is an announced silence, and the liveness probe holds off until it ends (`plans/0057` §4.2) |
| 配额窗口、用量窗口 | quota window | A provider's rolling limit on an account: five-hour, daily, weekly (`scope` `5h` / `day` / `7d`). *Spent* = it refuses requests until its reset. A per-minute cap (`request` / `token`) is not one (`plans/0057` §7) |
| 重置时刻 | reset | `resetAt`, epoch ms: when a spent limit lifts; never scheduled past the horizon `RESET_HORIZON_MS` (7 days) |
| 声明的重置 | stated reset | A reset the failure itself gives: response headers, claude's `rate_limit_event`, or a known provider wording (`statedInWording`); it ranks above the classifier's reading (`plans/0057` §5.3) |
| 窗口观测 | limit event | The `limit` `AgentEvent` (claude's `rate_limit_event`): the account's quota windows, on healthy turns too; logged and recorded, never used to refuse a dispatch (`plans/0057` §5.2, §11 item 10) |
| 计划等待 | scheduled wait | The wait-and-probe loop sleeping to a known instant — a candidate usable again (`recoveryAt`), a stated or learned reset — plus hibernate's jitter instead of the polled interval (`planSleep`, `plans/0057` §6); `/exit` is a boundary inside it |
| 学得窗口 | learned window | `.auto/windows.json` (`src/quota-windows.ts`): a spent quota window's reset kept across runs per account, read only to time the scheduled wait; never a down mark (`plans/0057` §8) |
| 账号 | account | What a learned window is kept under: the agent profile, the provider, the ring's key by name (`accountOf`) |

## Agent domain

| 中文 | English | Code / notes |
|---|---|---|
| 编码 agent | coding agent | opencode or claude, driven by the driver |
| 适配器 | adapter | `src/agent/opencode/`, `src/agent/claude/`; a shell adds more via `registerAgentAdapter` |
| agent 画像 | agent profile | The registry's `agents.<name>`: adapter, bin, env, server (0055 §4.2) |
| agent 池 | agent pool | `src/agent-pool.ts`: one lazily started host per agent profile |
| agent 过滤 | agent filter | Retired with plans/0328: the shell profile's agent or `OPENCODE_AUTO_AGENT`, once matched by adapter (0055 §6.2 rule 1) — the config's `agent` key and its switch are tombstones, and the agent domain is demolition-docketed with the adapters |
| 能力 | capability | `AgentCapabilities` |
| 能力降级 | capability degradation | `src/capability.ts`; under a registry, the intersection over the fleet |
| 用量来源 | usage source | `src/usage.ts` |
| 用量档 | usage tier | `events` / `reported` / `estimated` / `none` |
| 权限预设 | permission preset | `PermissionPreset` |

## Configuration, CLI and run-time controls

| 中文 | English | Code / notes |
|---|---|---|
| 宪法性属性 | constitutional option | Fixed by `init` into `.opencode/auto/config.json`; exit 1 at run time |
| 实验开关 | experiment switch | `OPENCODE_AUTO_*`, environment only (`src/switches.ts`) |
| 用法错误 | usage error | Exit 1 |
| 严格失败 | strict failure | Bad config fails loading, no guessing |
| 退出码 | exit code | 0 / 1 / 2 / 130; the ⏸ glyph marks a stop under either 1 (state/environment) or 2 (awaiting-human) — read it as "stopped early", not as a code |
| 人工介入 | human attention | |
| 预检 | preflight | `src/loop-preflight.ts` |
| 运行服务 | run services | `RunServices` (`src/services.ts`, 0061): the run's one service holder — the clock, the router, the control and the git service — built by preflight and installed by `runAll`; the ambient `services()` accessor's callers are held in `SERVICE_ENTRIES` (may only shrink) |
| 空跑 | dryrun | |
| 步进模式 | step mode | `OPENCODE_AUTO_STEP` |
| 安全边界、步进边界 | safe boundary | Phase / task / subtask boundary; for `/exit` also the wait-and-probe loop's sleep (`plans/0057` §6) |
| 优雅退出 | graceful exit | `/exit` |
| 休眠 | hibernate | `OPENCODE_AUTO_HIBERNATE` |
| 休眠窗口 | hibernate window | Daily UTC window |
| 提问策略 | question policy | `OPENCODE_AUTO_ASK` |
| 代答 | proxy answer | `AUTO-RESOLVE`; report section "Proxy-answered questions" |
| 工程裁量 | engineering decision | `AUTO-DECISION` |
| 自动编号 | auto numbering | Always on — the floor derivation over the surviving task artifacts (`src/numbering.ts`, plans/0150); the `--auto-number` flag and the `autoNumber` key retired with plans/0328 |
| 统计 | stats | `.auto/stats.json` |
| 驱动状态事件 | driver-status event | `RunStatusEvent`, `src/run-status-schema.ts`: the run's narrative vocabulary (run brackets, unit transitions, task/subtask brackets, question lifecycle, usage roll-ups, failures, exit requests), frozen additive-only; disjoint from `RunEvent`/`AgentEvent`, joined by run/session/unit ids — SSE payloads are these typed events only, never log prose |
| 驱动状态发射器 | driver-status emitter | `src/run-status.ts`: the seam that emits the driver-status events at the driver's narrative points — the `log.ts` setter-injection family (module-level sinks, never a services member), appending them to the run-status journal in the driver's state directory and feeding registered in-process subscribers |
| 运行状态日志 | run-status journal | The emitter's append-only typed-event journal (one JSON line per event, rotated per run start), which the daemon's SSE status tail reads back |
| 交互注入 | interactive injection (the io/Interactive seam) | `RunAllOpts.interactive` (`src/interactive.ts`): today's boolean keeps the terminal sideband; an injected `Interactive` (attach/question/close) or an io `{ input, output }` factory replaces it, and every human interaction the run owns (askHuman's wait, the between-tasks pause, the step pauses) reaches the injected implementation as typed calls — the headless transport bridges through it, never by scraping prompt prose |
| 只读保护 | read-only guard | `src/protect.ts` |
| 运行锁 | run lock | `.auto/run.lock` (`pid`, `host`, `command`, `started`), held by `run`, `plan`, `transfer` and `close` for the whole run (`runAll` re-enters the shell's lock) and by `land` around its branch moves; `init` / `amend` / `fix` / `sync` / `reset` refuse while it is live (`fix`/`sync` exempt under `--dryrun`), `status` shows it first; a same-host lock whose process is gone is stale (`src/lock.ts`, `plans/0053` D1–D3) |
| 生命周期命令 | lifecycle command | `transfer` (the advance command), `plan` (dispatch) and `close` (with `plan --append` / `--force-close`): the commands that move a round's lifecycle (`plans/0052`, `plans/0053`; re-keyed by 0101) |
| 配置层 | config layer | What `init` writes and `reset` removes |
| 全量覆盖 | full overwrite | `init` (its only semantics); the baseline read drops retired keys and names them (`loadOverwriteBaseline`, `plans/0052` D4) |
| 已退役键 | retired key | A config key that fails loading strictly: `commit: false`, `verify: true`, `source`, `destDir`, `subtask` at any value but the tool's own `off` / `ondemand` (which load and are ignored, plans/0325), `testByDriver` / `handoverTest` at any value but `false` and `acceptanceGate` at any value but `[]` (which load and are ignored, plans/0327 B3), and `contextLimit` / `idleTime` / `idleMax` / `autoNumber` / `wrapup` at any value but `64` / `10` / `0` / `true` / `true`, `lanes` at any value but `{}` and `agent` at any value but `"opencode"` (which load and are ignored, plans/0328) (`RETIRED_KEYS` in `src/config.ts`) |
| 墓碑键名 | tombstone key name | A retired key's name, reserved for good and never reused with a new meaning: `source`, `destDir` (`plans/0052` D3), `subtask` (`plans/0325`), `testByDriver`, `handoverTest`, `acceptanceGate` (`plans/0327` B3), `contextLimit`, `idleTime`, `idleMax`, `autoNumber`, `wrapup`, `lanes`, `agent` (`plans/0328`) |
| 先校验后写盘 | validate, then write | `init` finishes every check before its first write (`plans/0052` D7) |
| 增量修订 | amend | Change the named config keys, keep the rest: the `amend` command (`plans/0052` D25); `init --amend` and the `continue` command retired with P3c (`plans/0053`) |
| 配置修复 | config fix | The `fix` command: repair the config layer by rule, never resetting a key (`src/config-fix.ts`, `plans/0052` D10–D11) |
| 可修复 / 需人工 / 信息 | fixable / manual / info | The three classes of a config-fix finding: deterministic and meaning-preserving, applied by `fix` / reported only, left to a person / an expected posture with nothing to repair — a note, exit 0 (plans/0135; 0136's divergence-only trigger; P8's recorded-state class, 0225 D2) (`FixFinding.class`) |
| 强制关闭 | force-close | `plan --force-close <ref> --reason <text>`: close a unit inside `plan`, then continue planning in the same process (`plans/0053` D28) |
| 已关闭(单元) | closed (unit) | A `done.md` whose field block carries `Closed: <reason>`: done for scheduling, not delivered (`closeUnit`, `src/close.ts`, `plans/0053` D16); not the same as round close or close-out |
| 机械交接桩 | mechanical handover | The driver-written `handover.md` of a closed phase: the four sections, no session (`src/close.ts`, `plans/0053` D18) |
| 规划前置 | plan prelude | The routes `plan` settles without an agent before its loop: round establishment (m mode only since 0101 D4 — phased establishment and the round advance are `transfer`'s), the round-close gate, notices, input refusals; the `plan` command calls it under the run lock before `runAll` (`planPrelude`, `src/plan.ts`, `plans/0053` D4) |
| 停止条件 | stop condition | `RunAllOpts.stopBefore: "execute" \| "formulate"`: "execute" stops after a successful planning step or where an execute route would start (`plan`); "formulate" stops inside the planning step at the construction's review seam, never dispatching a task session (`transfer`) (`src/loop-phase.ts`, `plans/0053` D6; 0101 D2) |
| 规划输入 | planning input | A phase's `plan-input.md` (role `planningInput`): the latest input verbatim, committed on its own before the planning unit and rendered into the planning prompt; a changed text restarts an open planning step in a new session; `plan -p` / `--file` supply it (`src/plan-input.ts`, `plans/0053` D9–D11) |
| 追加规划 | append planning | Retired push session (`plan --append`, 0283 and 0310). Add individual tasks through task-add or update a phase through formulation inputs. |
| 澄清 | clarify | The person's release command (`src/clarify.ts`, plans/0116): writes the whole-line `Clarified: yes` into the one document a gate awaits and commits it — byte-identical to a correct hand edit plus its commit; two surfaces, each at its own moment (the unreleased project analysis only while no round is established; a held survey's release region — plans/0204 D1), the command printing what the mark accepts before it writes |
| 代理简报 | driver-helper | The person-proxy brief (`driver-helper [dir]`, `src/driver-helper.ts`, plans/0105): renders, read-only on stdout, the brief a coding-agent session holding the person's pen needs at a boundary the executor's grants cannot cross — beside the manual suite's grant holder (`prompts/executor.md`; the pull wording plans/0320); takes no run lock (a live lock reported, never refused on) |
| 并行编排 | parallel orchestration | Landed (`plans/0068`): lanes — one worker process + worktree per unit, landed by the parent; the declaration half is `plans/0046`, the superseded executional design `plans/0036` |
| 声明面 | declaration surface | `--parallel`, `--max-sessions` (`plans/0046`; live since `plans/0068`) |
| 调度器 | scheduler | `readyUnits` over declared facts (`src/lanes.ts`, 0068 D5) |
| 发号 | id allocation | Parent-exclusive under lanes (0068 D6) |
| 真并发 | true concurrency | `--max-sessions ≥ 2` under a `parallel` level (0068 D10) |
| 来源戳 | provenance (sidecar) | `.opencode/auto/provenance.json` (`plans/0100`): what init's bundle materialization wrote, three-state compared for `sync` |

## Design-document vocabulary

| 中文 | English | Code / notes |
|---|---|---|
| 设计件、设计文档 | design document | `plans/NNNN-<slug>.md` |
| 阶段辅助文档 | stage-assist document | Retired once stale, never updated |
| 历史件 | historical record | Kept in its original language |
| 立项 | open (a plan) | |
| 事实基线 | fact baseline | `F1…` |
| 决策 | decision | `D1…` |
| 裁决 | ruling | `U1…`, made by the user |
| 开放问题 | open question | `Q1…` |
| 已发现缺陷 | defect found | `DF1…` |
| 异议 | dissent | |
| 勾选表 | step checklist | |
| 里程碑 | milestone | `M1…` |
| 退役 | retire (adj. retired) | |
| 软退役 | soft retirement | The entry point refuses it; the code path stays |
| 不变量 | invariant | |
| 挂点 | hook point | |
| 接线 | wire (noun: wiring) | |
| 桩 | stub | |
| 冒烟测试 | smoke test | |
| 灰度 | canary | A default-off switch on field trial |
| 现场 | field | Field incident, field audit |
| 事故 | incident | `test/incident-regression.test.ts` |

Principles (the constitution, `plans/0110`):

| 中文 | English | Code / notes |
|---|---|---|
| 原则 | principle | The constitution `docs/principles.md` (`plans/0110`); the corpus manifest `plans/INDEX.md` maps every `plans/NNNN` ruling to its principles |
| 原则编号 | principle id | `P1`–`P21`, continuing the established P-series (a tombstoned id is never reused); distinct from the phase notation `P<nn>` |
| 原则层级 | principle tier | Tier I constitutional (six — removal breaks a positioning pillar, fence or contract) / Tier II operating (thirteen — standing trade-offs: choice, default, revisit trigger); like the usage and reasoning tiers, prose names the kind |
| 推导 / 修订 | `Derives:` / `Amends:` | The derivation discipline every future `plans/NNNN` decision block states — `Derives: P-NN` or `Amends: P-NN`, plus the tier it touches (`plans/0110` D5); an `Amends:` ruling names the release it amends (`docs/releases.md`, the version spine) |
| 类别范围 | Category scope | The section every requirement-bearing `plans/NNNN` carries — the requirement family named, its home-set enumerated at ruling time, each home changed/held/deferred with reason, written before the enactment (`plans/0123` D1; the How-to-rule section of `docs/principles.md`) |
| 墓碑编号 | tombstone id | A retired principle id, reserved for good: P9 (demoted to the counts-not-lists presentation convention), P11 (folded into P5); P16's secrets half demoted to the security requirement family — P13's own discipline, the same rule as the tombstone key name |

## Protocol literals

Write these verbatim, in backticks, and never translate or paraphrase them. Stored state and override templates must match them exactly.

- Handover status: `Status: continue` / `Status: done`
- Artifact declaration and subtask `todo.md` headings: `Artifacts:`, `## Scope`, `## Artifacts`
- Task report: `Result: PASS` / `Result: FAIL`
- Phase handover sections: `## Key decisions`, `## Constraints and pitfalls`, `## Required reading for the next phase`, `## Artifact index`
- Unit field block: `Phase: R-NN.P<nn>`, `Formulate:` (the formulation unit's marker, `plans/0095`), `Depends:`, `Touches:`, `Closed: <reason>` (written by `closeUnit` only), `Policy-Frame:` / `Policy-Intent:` / `Policy-Mode:` / `Policy-Phase:` / `Policy-Round:` (the formulation unit's per-layer identity stamps, written by the construction only — `plans/0351`); custom phase type `Gate: acceptance`, `Reasoning: deep` / `Reasoning: simple`
- Knowledge-doc terminator `DONE`
- Language-neutral: `<!-- auto: eof -->`, `- [ ]` / `- [x]`, `AUTO-RESOLVE:`, `AUTO-DECISION:`, `AUTO-FIXME:`, `[DRIVER]`, `Auto-Stage:` / `Auto-Nested:` / `Auto-Policy-<Layer>:` trailers
- Executor wire record: `policy` — `{ "layers": { "<layer>": "<sha256>" } }`, an own property of every grant kind and of the menu's `claimable` / `leases` rows, the key absent when no record rides (never a null); its layer keys `frame` / `intent` / `mode` / `phase` / `round` / `unit` — the block `docs/protocol.md` pins to `LAYER_ORDER` (`plans/0353`)
- File and directory names: `todo.md` / `done.md`, `tasks.md`, `phases.md`, `subtasks.md`, `context.md`, `report.md`, `round.md`, `handoff.md` / `testhandoff-<n>.md`, `.auto/*`, `docs/T-NNN/`, `docs/R-NN/`, `S<nn>`

## Confusable terms

| Pair | Rule |
|---|---|
| handover / handoff | Prose says **handover**. `handoff` survives only in file names and some identifiers (`handoff.md`, `testhandoff-<n>.md`, `handoff-steer.md`, `handoffStatus`). |
| 交接 | Say which one: **phase handover** (between phases), **session handover** (context budget); **test handover** is retired (plans/0327 B3) — say so when the push era is meant. |
| 回退 / 回滚 / 回落 | **revert to pending** (unit status) / **rollback** (git) / **fallback** (next option). |
| 降级 | **failover** for models under quota; **capability degradation** for missing agent capabilities. |
| failover / failback / fallback | Away from the preferred model / back to it / any generic next option. |
| retry ladder / retry policy | The driver retrying a failed session / what the agent does by itself before the failure reaches the driver. |
| window / quota window | The registry's **window** (`avoid` / `only`) is declared by the operator and repeats; a **quota window** is the provider's, and its reset is learned and one-off. |
| quota window / usage window | Prose says **quota window**. `usage window` survives in the log lines (the usage-window lines, the wait line's "the weekly usage window resets …") and in the agent interface's comments. |
| tier | Two kinds: the **usage tier** (`UsageTier`, 0038) and the **reasoning tier** (the registry's deep/simple, 0055; a phase type's is its **execute tier**). English prose names the kind. |
| wrap-up / close-out | AI session writing the report / driver checks and commit after it. |
| decomposition / split | **Decomposition** is the planned pipeline's upfront decompose session; a **split** is the adaptive mode's lead handing its remaining work to streams at execution time. "Adaptive decomposition" names the mode, not a session. |
| stream / subtask | A **stream** is a subtask of a taken split: the same layout and close-out, but forked from the lead and prompted with the fan-out delta; the planned pipeline's items stay **subtasks**. |
| 关闭 / 轮关闭 / 收口 | **close** a unit (a person's `close`: done without delivering, `Closed:`) / **round close** (the G8 gate before the next round) / **close-out** (the driver's checks and commit after every unit). |
| artifact / deliverable / process document | Anything a unit produces / what the project ships / driver-facing records the deliverable must not reference. |
| unit / task | "Unit" is the generic term; "task" means `T-NNN` only. |
| 阶段 | Always **phase**. "Stage" is not a term (it appears only in `Auto-Stage` and "stage-assist document"). |
| driver / agent / session | Our program / the coding agent it drives (opencode, claude) / one AI conversation with that agent. |
| acceptance / verify, review | **acceptance** is the live term. The completion-side `verify` / `review` / `final-review` are retired (`plans/0044`); do not reintroduce them. |
| 台账 | Live: the proxy-answer ledger and the obligation ledger (`plans/0097`); the phase ledger is retired. |
| formulation task / plan task | The same first task unit of a phase (`plans/0095`): **formulation task** in protocol and code identifiers, **plan task** in person-facing lines. |
| transfer / advance | **transfer** is the command; one invocation is an **advance** — one person-bracketed boundary per call (`plans/0101`). |
| 边界 | Say which one: the **phase boundary** (the person-bracketed point between phases; `transfer`'s advance crosses it) or run's **boundary stop** (`--boundary stop`, the default clean-phase-end stop). |

<!-- auto: eof -->
