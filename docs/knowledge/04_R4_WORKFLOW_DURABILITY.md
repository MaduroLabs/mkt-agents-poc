# R4 — OpenClaw Workflow Orchestration & Durability

## 1. Document Metadata & Research Status

| Field | Value |
|---|---|
| Document | `04_R4_WORKFLOW_DURABILITY.md` |
| Document Version | 1.0 |
| Project | MKT Agents |
| Research area | R4/6 — Workflow Orchestration & Durability |
| Consolidation date | 2026-11-27 |
| Project Knowledge | `00_PROJECT_KNOWLEDGE.md` v1.1 |
| Product Baseline | PRD v0.2 |
| Scope Amendment | PSA-01 — Approved |
| Owner Research Decisions | RD-R4-01–03 — Approved |
| Final Approval Policy | Approved |
| OpenClaw version/tag | `2026.11.10` / `v2026.11.10` |
| OpenClaw immutable commit | `6ea542fd97e2876aa4c871ccc494ed5419a03c5c` |
| Lobster dependency | `@clawdbot/lobster@2026.10.1` |
| Lobster repository/commit | `openclaw/lobster` / `85307ff538c0052f989f50c1c94f2ea7f199971a` |
| R4 initial technical review | Conditional Pass |
| Research Status | Research Checkpoint Approved |
| Architecture Approval | Not granted (OpenClaw runtime decision inherited) |
| Hard Budget Validation Gate | OPEN |
| PoC Execution | Not started |
| Implementation | Not started |
| R5/R6 | Not started |

**Authority:** Research record, không phải ADR, Technical Design, implementation specification hoặc PoC Execution Plan. Owner approval của research direction và product policy không phải Architecture Approval. R4 checkpoint closure được Project Coordinator chấp thuận sau minor erratum RV-R4-02.

**Provenance:** Hợp nhất R4 research report, PSA-01 amendment, tám review corrections RV-R4-01–08 và Final Owner Approval; đối chiếu bốn Project Sources đang có. Báo cáo kỹ thuật R4 ban đầu được cô đọng từ nội dung nghiên cứu trong conversation và các source anchors đã ghi nhận, không phải một file draft độc lập được mở lại. Không bổ sung source inspection runtime mới, không thực thi PoC, không gọi paid providers.

| Input | Precedence / use |
|---|---|
| `00_PROJECT_KNOWLEDGE.md` v1.1, §3, §6, §9, §11–18, §21, §30–31 | Current product requirements và status authoritative |
| `01_R1_CORE_ARCHITECTURE.md` v1.0 | Runtime/session/trust boundary baseline, historical |
| `02_R2_EXTENSIBILITY.md` v1.0-rc.1 | Extensions, policy and approval evidence, historical |
| `03_R3_AI_MULTIMODAL.md` v1.0-rc.1 | Provider execution paths, critical gates, media evidence, historical |
| R4 technical report + PSA-01 A1 | Existing R4 findings, risks, matrices and evidence, consolidated |
| Final Owner Approval / Coordinator review dated 27/11/2026 | Research decisions, revised final acceptance policy, corrections |
| Final Coordinator review of v1.0-rc.1 | Eight corrections accepted in substance; RV-R4-02 minor technical erratum and checkpoint closure upon correction |

R1/R2 checkpoints approved. R3 RD-R3-01–07 approved; đủ điều kiện đóng checkpoint theo Coordinator review, historical metadata còn pending. R2/R3 metadata cũ không được dùng để đảo ngược trạng thái trên. Không sửa các file R1–R3 hoặc Project Knowledge.

## 2. Executive Summary

- Legacy Task Flow/shared Tasks runtime APIs đã bị remove tại baseline (R4-F01, E1). Database tables cũ còn tồn tại không phải public API hoặc workflow contract. Native owner-specific execution mechanisms vẫn có giá trị (R4-F02, scoped E2).
- OpenClaw có session/agent execution, delegation, background media, Lobster, Goal, approvals và Automations/Cron; chưa có bằng chứng các primitives này tự thực hiện business lifecycle của MKT Agents.
- Lobster là optional plugin cho structured pipelines. Checkpoint/resume và consumed-state protection tồn tại trong inspected branches, không tạo atomicity giữa external provider, local checkpoint và application storage. Sandbox, environment, authorization và nested invocation constraints cần kiểm chứng.
- Native approval record persistence, durable verdict readback và process-local waiter là các khái niệm riêng. Không chứng minh toàn bộ startup recovery hoặc original execution continuation chỉ từ một helper file.
- Cron hỗ trợ scheduled execution và recovery có điều kiện; không chứng minh exactly-once business operation. Heartbeat legacy execution không phải candidate độc lập tại pin.
- PSA-01 thay remote publication bằng completed Publication Package. Facebook vẫn là content target. Retrieval/export/sharing không phải publication và không phải prerequisite để brief Completed.
- Default human approval; authorized Full-auto có thể complete nếu đáp ứng quality gates, valid scope, authorization và budget. AI-completed khác human-approved. Acceptance phải gắn exact artifact versions và giữ provenance.
- Durable recovery, package consistency, cost liabilities, selective sharing và concurrency vẫn là current-scope requirements. Direct Facebook publishing-specific evidence/criteria được giữ nhưng Deferred.
- RD-R4-01–03 approved: loại legacy Task Flow; ưu tiên validate native execution + business lifecycle/artifacts, Lobster/Goal optional; giữ 13 historical PoC candidates (12 Current, 1 Deferred), consolidate experiments sau R6.
- Comprehensive Hard Budget Enforcement là mandatory Architecture Validation Gate duy nhất đã được xác định tại đây, OPEN. Không có bằng chứng E3/E4 hoặc architecture được chọn ngoài OpenClaw runtime.

## 3. Product Scope & Approved Decisions

### 3.1. PSA-01 — Current and future applicability

Cross-platform desktop (Windows/macOS/Ubuntu), local-first, open-source, BYOK, local/cloud AI, static images first. Mỗi user có desktop riêng; Sync Server được chấp nhận cho selective collaboration, không mặc định centralized execution. Brand/Product Knowledge đồng bộ đúng scope; private working history/credentials không mặc định chia sẻ.

| Capability | Scope |
|---|---|
| Research, weekly backlog (default 7 briefs/channel, configurable), carryover/deduplication | Current |
| Creative brainstorming, plan/prompt, design references and layouts | Current |
| Image generation/editing, bounded AI review, caption and manual edits | Current |
| Final acceptance, completed Publication Package, retrieval, preview, copy caption, image download, export | Current |
| Selective deliverable sharing, multi-brief switching, recovery, cost management | Current |
| Research/planning/production automation, user-provided feedback/analytics | Current |
| Facebook Page as target for content requirements | Current |
| Facebook Graph API, Meta App ownership/App Review, OAuth, Page tokens | Deferred |
| Direct automatic and scheduled publishing | Deferred |
| Remote publication receipts, reconciliation, duplicate Facebook publication prevention | Deferred |
| Automatic Facebook analytics retrieval | Deferred |
| Manual publication tracking/planning calendar UI | Undecided |

Không hoãn research/planning/production automation. Không loại bỏ provider side effects, operation ownership, authorization hoặc cost controls. Người dùng tự đăng bài ngoài ứng dụng; package completion/export không chứng minh remote post tồn tại.

### 3.2. Business workflow (not state machine)

1. Research & Weekly Content Planning → Content Brief Backlog.
2. Chọn brief → Creative Brainstorming theo Company/Brand/Product/Channel/Content/User Context.
3. Creative Plan và prompts gồm exact references, image count, roles, ratios, text, order, social layout.
4. Checkpoint acceptance phù hợp: human mặc định hoặc explicit authorized Full-auto.
5. Image Generation → AI Review → Image Editing/Regeneration → bounded review; dừng khi hết limit hoặc unresolved failure.
6. Image acceptance theo policy, bảo toàn exact versions.
7. Caption Production dựa trên accepted images; AI review và manual editing.
8. Final Acceptance theo applicable policy cho exact artifact set.
9. Package Completion: lưu đủ accepted artifacts, ordering/layout, context references và provenance; sau đó brief Completed.
10. Independent retrieval/preview/copy/download/export/sharing; người dùng tự đăng. Feedback/Knowledge Update Proposal có explicit confirmation riêng.

Một brief có nhiều hội thoại, runs và provider calls. Có thể pause, switch brief, chờ approval lâu, restart, revise. Không dùng agent response “done” làm chứng cứ nghiệp vụ Completed. Danh sách là lifecycle nghiệp vụ, không chốt state enumeration.

### 3.3. Approved research decisions

| ID | Decision | Bounds |
|---|---|---|
| RD-R4-01 | APPROVED — Remove Legacy Task Flow | Loại retired Task Flow/Tasks APIs; không khôi phục bằng legacy SDK, direct DB access, tự viết compatibility facade hay fork. Giữ Agent Runtime, Sessions, Sub-agents, Background Media, Lobster, Goal, Automations/Cron. |
| RD-R4-02 | APPROVED — Native Execution + Business Lifecycle | Ưu tiên validate native execution + business lifecycle/artifact management, version-bound acceptance, package completion và recovery. Lobster optional structured sub-pipelines; Goal optional session-level primitive. Không chốt hybrid architecture. |
| RD-R4-03 | APPROVED, amended by PSA-01 — PoC Consolidation | Giữ 13 IDs, 12 Current/1 Deferred; historical criteria retained; consolidate overlapping experiments sau R6/Gap Analysis. Không approve execution. |

Không chọn dedicated engine, database, event sourcing, state machine, workflow storage, Agent Topology, Skills/Tools/Plugin Registry hoặc provider. RD-R3-01–07 giữ nguyên scope, trừ applicability của publishing-specific requirements; Critical Failure Gates và benchmark methodology đã approved, thông số và chi phí chưa approved.

### 3.4. Historical scope overlay

| Reference | Current applicability |
|---|---|
| R2-F16 (Meta publishing surfaces, E1) | Deferred, not Resolved |
| R2-12 (ambiguous Facebook outcome/duplicate retry, Critical) | Deferred, not Resolved |
| POC-R2-06 | Deferred, preserve entire historical objective and criteria |
| R4-F21, WC-10, RS-11 | Deferred; no deletion |
| R4-F17/20; R4-04/05/08; RS-06/07/13/14; R4-C08/09/11/14/15 and other mixed entries | Current for relevant production/package/security/cost/recovery; remote-publishing-specific portions Deferred |
| FR-09 historical Publishing | ID retained; current name Publication Package Management & Export |
| FR-16 | Current feedback and user-supplied data; automatic Facebook analytics Deferred |

## 4. Research Baseline & Evidence Policy

### 4.1. Pinned baselines

OpenClaw `2026.11.10`, tag `v2026.11.10`, immutable commit `6ea542fd97e2876aa4c871ccc494ed5419a03c5c`. No claim this is the latest version today. R1 historical observations remain bounded E1/E0; R2/R3 pinned implementation records retained.

Embedded optional extension package `@openclaw/lobster@2026.11.10` declares dependency `@clawdbot/lobster@2026.10.1` (SC-R4-01); separate repository `openclaw/lobster`, tag `v2026.10.1`, commit `85307ff538c0052f989f50c1c94f2ea7f199971a`. Distinguish OpenClaw wrapper from dependency implementation. Package source/manifest is not installation, resolution or redistribution proof; R5/R6 validate packaging and licensing.

### 4.2. Evidence and classification

| Level | Meaning |
|---|---|
| E0 | Hypothesis/proposal/gap assessment; no direct technical verification |
| E1 | Official documentation; pinned docs remain E1 |
| E2 | Version-pinned implementation source; only inspected branch/contract |
| E3 | Executed PoC with evidence |
| E4 | Integrated environment verification |

FACT = bounded technical statement. HYPOTHESIS = implication to validate. PROPOSAL = candidate, not selected architecture. APPROVED DECISION = explicit owner decision, recorded separately from technical evidence. A matching blob SHA or approval does not elevate E1 to E2 or E0 to E3. Mixed evidence findings name exact E2 scope and E1 supporting context; do not infer universal execution coverage.

Capability taxonomy: N Native, C Configuration, S Skill, T Tool, P Plugin, I Integration, D Custom Development (including application code), L Limitation, Pending insufficient verification. Scope status is separate. Classification labels describe candidates and gaps, not proven requirement fulfillment.

### 4.3. Inherited evidence and obligations

| Historical reference | R4 relevance |
|---|---|
| R1-F04/F14 | No demonstrated need to rebuild/fork runtime |
| R1-F05/F06/F07/F08/F13 | Session/delegation/persistence distinct from business state |
| R1-F09/F10/F11/F12 | Scoped knowledge, workspace/trust limits, public integration surfaces |
| R1-01–10 | Retained; context, lifecycle, trust, reconnect, concurrency and compatibility |
| R2-F06/08/10/11 | Admission/usage/hook evidence bounded; hard-budget gap |
| R2-F07/09 | Tool and approval policies; path coverage pending |
| R2-F12/14/15 | Structured artifacts, image extension, context/security |
| R2-F16, R2-12 | Historical Meta evidence/risk Deferred by PSA-01 |
| R3-F06/07–15 | Vision, media generation/editing, isolated task and background completion |
| R3-F16 | Hard-budget enforcement unproven across EP-01–07 |
| RD-R3-01–07 | Approved bounded research directions; no provider/stack selection |

Verified Scope distinguishes declared API, implementation branch, public SDK availability, traced execution coverage, executed validation and production reliability. Remaining Verification is mandatory for every R4 finding; see §17.

## 5. Native Workflow & Execution Architecture

### 5.1. Distinct units of execution and ownership

| Concept | Owner / function | Not equivalent to |
|---|---|---|
| Session | Runtime conversation context/history | Content Brief lifecycle or security boundary |
| Agent run | Runtime inference/tool loop | Entire content workflow |
| Tool invocation | Tool contract and invocation context | Provider request count or business approval |
| Provider request | Effective model/credential/route dispatch | A single user message, tool call or invoice |
| Sub-agent run | Delegated child work/return | Independent business owner or durable child resume |
| Background media producer | Long-running media task/output | Accepted artifact or completed brief |
| Background completion | Delivery/wake/follow-up consumer | Same producer call or zero-cost continuation |
| Lobster workflow | Structured pipeline/step/checkpoint | Business lifecycle and cross-store transaction |
| Goal | Session-level durable objective/budget | Monetary budget or company workflow engine |
| Automation/Cron job | Scheduled execution owner | Exactly-once business operation |
| Business artifact | Exact version of brief/plan/image/caption/package | Transcript text, native run result or generated file alone |
| Business operation | Intended effect under scope/policy | A retry attempt or transport acknowledgement |

R1-F08 remains fundamental: business lifecycle must be independently reasoned about. One runtime success may be irrelevant to business acceptance; one business stage may include multiple runtime calls. Native state is valuable for observation and recovery, not a substitute for artifact identity or policy.

### 5.2. Sequential, parallel and conditional execution

Native agent loop supports tool-based multi-step reasoning and delegation (inherited R1/R2). Sequential order can be guided by instructions; it is not proof of enforced stage transitions. Parallel research with child runs is a candidate, not mandatory topology; propagate authorized context and cost attribution. Lobster supports structured step ordering/conditional branches and loops in inspected dependency. Goal can continue toward a session objective; Cron can trigger authorized work. None proves exact business completion on its own.

External application needs correlation of session, run, child, tool, provider attempt, media producer/completion and business operation. Public RPC/event surfaces are preferred (R1-F12); R5 validates event ordering, replay/reconnect and supported contracts. Do not call internal storage tables as APIs.

### 5.3. Native execution mechanisms and durability boundaries

| Mechanism | Evidence / verified scope | Remaining gap |
|---|---|---|
| Session and root run recovery | R1; D-R4-04 (E1) | Business checkpoint/adoption and reconnect reconciliation |
| Delegated child tasks | R1, D-R4-06 (E1) | Child attribution, cancellation and recovery after interruption |
| Background media | SC-R4-10/11 (E2 inspected branches) | Producer outcome, completion delivery and business acceptance |
| Approval manager/store/RPC | SC-R4-05–09/12 (E2 inspected branches) | Startup call graph, execution continuation and business authority |
| Lobster | SC-R4-01–04, L01–08; D-R4-02 (E2/E1) | Installed availability, sandbox, ownership, active-step crash windows |
| Goal | D-R4-07 (E1) | Session-level continuation and actual bounded use |
| Cron/Automations | D-R4-03/09; SC-R4-13 (E1, E2 RPC branch) | Job recovery, missed schedule policy, supported external client |
| Background exec | D-R4-05 (E1) | OS-specific durable process lifecycle, no universal reboot recovery |

Cancellation signal or tool timeout is not proof a remote provider stopped or billed zero. Error propagation must distinguish stopped local wait, observed terminal operation, and unknown outcome. R5 tests observability; R6 validates permission and recovery in real OS/runtime configurations.

## 6. Task Flow Retirement

### 6.1. R4-F01 (FACT, E1) — supersession

Pinned SDK migration docs explicitly remove legacy Task Flow and shared Tasks runtime/API surfaces; no compatibility facade is promised. Coordinator independently checked the pinned documentation at the immutable commit. [D-R4-01: lines 64–95, 549–566]

The original R4 associated retirement with release `2026.9.7` via official release/living documentation. Exact release-note line tying all removed surfaces to that date was not independently reverified in this consolidation; treat the release date as historical attribution, not a verified migration boundary. Verified claim is removal at the pinned baseline. Pinning the docs does not make F01 E2.

### 6.2. R4-F02 (FACT, E2 — limited branches)

Legacy tables `task_runs`, `task_delivery_state`, `flow_runs` can remain; prior report recorded that runtime usage of `task_runs` was retained for Cron rows. This observation derives from migration documentation (E1), not an independently audited DB runtime/call graph. Presence of retained tables does not imply a supported shared task ledger or permission to access it.

Owner-specific mechanisms remain. E2 scope of F02 is bounded to inspected Lobster wrapper, media task/completion and Cron handler branches (SC-R4-01–04/10/11/13); docs D-R4-01/03/04/06/07 support broader inventory at E1. No blanket assertion that every task owner is traced or every schema is unused outside the cited branches.

### 6.3. Actual cross-references and disposition

| Historical reference | Disposition |
|---|---|
| R2 §9.2, line 826: native Lobster, Task Flow, approvals/resume as research targets | Task Flow applicability superseded by F01 and RD-R4-01; other targets retained |
| R3 §16.2, lines 1072/1077: Task Flow candidate and durable orchestration obligation | Task Flow candidate superseded; durable orchestration requirement retained |
| R1 §8 durability discussion, R1-F08/F13 and POC-R1-05 | No explicit legacy Task Flow candidate found in R1 text; general task/persistence observations retained |
| R2 §9.2, R3 §16.2 publication recovery handoff | Publishing-specific portions Deferred by PSA-01, not superseded technical evidence |

RD-R4-01 excludes legacy SDK, direct DB, custom compatibility facade and core fork as recovery strategies. Do not discard owner-specific tasks/media/Cron/Lobster because old shared APIs were removed. R4-F09 remains PROPOSAL E0; approval is separately recorded at RD-R4-01.

## 7. Lobster Technical Findings

### 7.1. Availability and execution model

- OpenClaw wrapper: `extensions/lobster/` plugin registration and tool factory; dependency package pinned in manifest. [SC-R4-01/02/04]
- Dependency implements CLI/pipeline runtime; package manifest provides package/version, entry and Node requirement (Node >=22 in inspected dependency package; not OpenClaw host baseline). MIT metadata is not a full dependency-license audit. [SC-R4-L01]
- Plugin is optional, not automatically enabled for every session; factory disables tool in sandboxed tool context; workspace access must permit execution. Do not disable sandbox to make Lobster work.
- Embedded runner dynamically imports `@clawdbot/lobster/core` and executes the runtime in-process via `runtime.runToolRequest()` and `runtime.resumeToolRequest()`. The execution context uses `process.env`; the embedded path does not require a standalone Lobster executable. Output limits, timeout race and `AbortSignal` are implemented in the inspected runner. [SC-R4-03; Coordinator re-fetch lines 188–298]
- Default timeout is 20,000 ms in the inspected tool wrapper. [SC-R4-02]
- Individual workflow commands may depend on external executables or launch subprocesses. Timeout/abort of the embedded invocation does not prove that all child processes have stopped or that external side effects have ceased.
- Installation/runtime availability on Windows/macOS/Ubuntu, published SDK/package compatibility and permissions are unverified. External executable discovery/compatibility applies only to workflow commands that actually require those executables, not to the embedded Lobster runtime itself. POC-R2-01 and R5/R6.

### 7.2. Workflow definition, data and branch semantics

Lobster supports typed JSON-oriented pipelines, file workflows with stages, shell/command/tool invocation, conditions, `for_each`, retry, timeout and error handling (`on_error`) in inspected dependency file/runtime. Step inputs/outputs and structured response are pipeline contracts, not validated MKT Agents business entities. Schema-valid data can refer to wrong brief, unavailable asset or unauthorized version. [SC-R4-L03/04/06; D-R4-02; D-R4-L01]

Loop/retry may restart earlier loop items or repeat command work, depending on scope of retry. Do not put an irreversible side effect inside a replayable step unless duplicate risk and uncertainty have been explicitly handled. LLM integration and `llm-task` require separate EP-06 admission and authorization; nested invocation does not inherit caller identity/budget automatically.

Candidate uses (E0): validating accepted artifact completeness, image count/order/geometry, deterministic transformation or export subpipeline where useful, structured local checks. Do not assume export needs Lobster or inference. Interactive creative collaboration, multi-device authorization, package/version ownership and long-running business lifecycle exceed what this evidence establishes.

### 7.3. Run/resume contract and state

Inspected wrapper/tool runtime supports `run` and `resume`; resume identifies checkpoint by token or `approvalId` and one of approval decision, structured response or cancellation (`approve`, `responseJson`, `cancel: true` as applicable). Results include `ok`, `needs_approval`, `needs_input`, `cancelled`. Use documented schema, not inferred arbitrary payload. [SC-R4-02/03/L02/L03; D-R4-02]

Checkpoint state defaults to `~/.lobster/state` or `LOBSTER_STATE_DIR`. Dependency persists resume state, tracks checkpoint/step position (`resumeAtIndex` in inspected file workflow), lock/consumed markers, and limited restoration on failure. A same-stage structured-input continuation may run command again. Consumption and local locking mitigate some repeated resume attempts; scope of lock and persistence semantics must be tested. [SC-R4-L02/L04/L05/L06]

| Boundary | Observed / documented | Not established |
|---|---|---|
| Pause at checkpoint | Checkpoint record + resume input (E2 selected branches) | Arbitrary running step durability |
| Resume | Checkpoint position, consume/state transitions (E2) | Exactly-once provider/application effect |
| Retry | Stage/loop retry policy (E2) | Universal safe replay after ambiguous outcome |
| Cancellation | Embedded runner timeout/AbortSignal and checkpoint handling (E2, inspected branches) | Termination of all command subprocesses, cessation of external side effects or remote billing cancellation |
| Retention | State directory/records and cleanup-related branches | Required retention through all host/restart/upgrade cases |
| Ownership | Token and optional environment approver constraints | Authenticated user/session/brief binding end-to-end |

Checkpoint persistence differs from active-step durability. If step performs a provider request and crashes before output adoption/consume commit, the checkpoint cannot by itself determine whether remote work happened. Conversely, consumed checkpoint state is not proof the business effect was committed. Do not assume transaction spans provider, application storage and Lobster state.

### 7.4. Security and nested invocations (RV-R4-02)

Resume token is not automatically user/session-bound (documented limitation; dependency approver-related environment checks do not prove authenticated human binding). Treat token as sensitive capability, not business authorization. Require operation identity, exact version, scope, authorization validity, ownership and current policy at execution boundary. [D-R4-02, SC-R4-L02/03/05]

Embedded runner uses `process.env` (SC-R4-03). Secrets accessible through the execution context or inherited by any subprocess launched by a workflow command must not be broadened just for workflow integration. Nested `openclaw.invoke` needs explicit compatible Gateway/auth context; standalone documented integration does not mean embedded tool automatically forwards current session credentials or Gateway URL. No assumed bridge, no implicit privilege inheritance. [D-R4-02/L01]

Validation: sandbox remains enabled when policy requires; no expanded egress/secrets; unauthorized token use fails at business boundary; verify state retention, owner/revocation, concurrent resume, consumed checkpoint, crash before/during/after step, and restart behavior. Unknown outcome means reconcile, not blindly replay. If integration cannot meet security boundaries or adds insufficient value, do not select Lobster.

### 7.5. Cost tracker limitation (R4-F08)

Dependency cost tracker records estimated usage and checks cost after usage; unknown pricing can become zero with warning in the inspected branch; LLM-task adapter does not establish complete token accounting. [SC-R4-L07/08; related adapter/runtime scope L03/06] This cannot prove pre-dispatch comprehensive monetary enforcement. An estimate or step budget is not permission to issue an unbounded call. Apply R3 EP-01–07 and cost liabilities independently; no use of Lobster as hard-budget gate by assumption.

## 8. Goal, Automations & Native Runtime Primitives

### 8.1. Goal (R4-F03)

Documented durable session objective with token-budget/continuation controls; some resumed windows reset budget. [D-R4-07] Session goal objective is not a business workflow graph or cumulative monetary cap. Validate authorized continuation and stopping, model/route changes and correlation with brief. Candidate only; no mandatory dependency.

### 8.2. Automations/Cron (R4-F16–18)

Cron/Automations owns persistent job definitions and run history. Documented schedules include `at`, `every`, `cron` and event-driven `on-exit`/stream behavior where supported; schedule timezone, missed runs, delivery and owner semantics matter. [D-R4-03/09]

Documented restart handling can retry some interrupted unchanged timed agent jobs before delivery once, including qualifying one-shot jobs; this is scoped recovery, not arbitrary replay or exactly-once business effect. A scheduled trigger arriving late requires business revalidation: e.g., an expired promotion should not automatically launch stale creative generation. [D-R4-03/04/09]

Cron gateway handlers inspected for list/status/get/add/bind/update/remove/run/history/runs (SC-R4-13); existence of handlers is E2 for branches only, not proof of external-client auth, complete event replay or runtime access. R5 verifies contracts and required scope.

Legacy Heartbeat execution mechanism is retired/migrated to Automations at baseline according to migration docs (D-R4-01). Do not treat it as a separate generic workflow engine.

| Automation use case | Applicability |
|---|---|
| Weekly research/planning | Current; authorized schedule, history-aware backlog |
| Scheduled content production | Current; valid scope, gate, budget and missed-run policy |
| Periodic monitoring/review reminders | Candidate within production scope |
| Schedule-triggered provider calls | Current; each actual call under admission/authorization |
| Scheduled Facebook publishing | Deferred, historical WC-10 retained |
| Manual publication planning calendar | Undecided, no UI decision |

Host must actually be running for execution. Machine powered off cannot run local AI; no assumption Sync Server must become always-on execution host. Deployment and power-off catch-up semantics R5/R6.

### 8.3. Root recovery and children (R4-F10)

Official restart recovery docs describe eligible root/session recovery; ordinary sub-agent work is not generally independently resumed from arbitrary interruption. [D-R4-04/06] Need reconcile parent/child status, outstanding cost and existing results before restarting work; distinguish live run, recoverable intent and terminated child.

### 8.4. Background exec (R4-F11)

Ordinary background exec state is process-local; documented opt-in durable mode uses systemd/launchd on Linux/macOS. [D-R4-05] Do not assume equivalent Windows behavior, arbitrary host reboot recovery or same capability availability across OS. Durable process supervision is not business checkpointing. Cross-platform product requires R5/R6 validation and appropriate supported fallback if needed.

### 8.5. Media producer versus completion (R4-F12)

R3-F15 and re-fetched SC-R4-10/11 (same blob as SC-R3-14/20) show background media admission/task identity, producer result, completion handoff, retained delivery state and retry branches. A delivery retry is not a media-generation retry. Completion can trigger requester follow-up inference; all billable calls need separate authorization or valid bounded reservation (EP-07). 

A completed native media task does not prove accepted image version or business stage update. Reconnect/restart may leave output already created but not adopted. Resolve original brief/task/artifact identity; do not attach late result to active UI brief or silently replace an accepted version. Review-mode held candidate remains not automatically accepted; authorized AI acceptance is a separate policy event.

## 9. Workflow Durability & Recovery

### 9.1. Business lifecycle vs runtime state

R4-F13 (E0): business lifecycle, acceptance, artifact versions, operation outcome and cost liabilities need durable representation independent of runtime transcript state. No specific mechanism selected. A useful design must support auto-save, checkpoint, pause/resume, retry, interrupted/failed/cancelled states and version history without assuming state names or table schemas.

| Information to preserve logically | Reason |
|---|---|
| Brief/context identity and effective scope | Multi-brief switching and correct product/channel |
| Runtime session/run/child/task association | Reconnect and producer/completion adoption |
| Operation intent and attempt/outcome evidence | Avoid unintended execution and reconcile uncertainty |
| Exact artifact versions, order, layout and provenance | Acceptance, package and revision consistency |
| Policy/authorization context and expiry/revocation | Safe continuation |
| Outstanding cost reservations and unknown liabilities | Hard-budget recovery |
| Completed package and export operation outcomes | No regeneration on retrieval/export |
| Sharing scope and version completeness | Selective multi-user sync |

This is a logical persistence inventory (E0), not storage model. Session transcript may be compacted; accepted content and decisions must not depend on recovering exact old model context from compaction.

### 9.2. Interruption/recovery boundaries

| Window | Safe direction |
|---|---|
| Before known dispatch | Revalidate intent, scope, acceptance and budget; resume only if known no effect |
| During provider request | Mark unresolved; retain reservation and seek outcome evidence |
| Provider succeeded before artifact adoption | Recover result if possible; do not automatically regenerate |
| Artifact saved before business update | Validate existing version and association; adopt without duplicate call |
| Pending approval | Preserve exact target and wait/reconcile; do not reinterpret as approval |
| Accepted before continuation | Verify current rights, version, scope, budget and actual previous effect |
| Background result pending delivery | Recover delivery/adopt existing output, not replay producer |
| Package completed, export incomplete | Keep package intact; recover export independently |

Restart recovery is a reconciliation problem across distinct owners, not simply replaying the last prompt. Native run recovery and application recovery may overlap; coordinate to prevent both reissuing work.

### 9.3. Multi-brief switching and cancellation

Three briefs may be open under different products/channels/model policies. Correlation must not depend on active UI tab or current global prompt. Late outputs retain original intended association, or are held for explicit resolution if invalid. Revalidate permissions and acceptance on resumed run. Do not turn session reset into deletion of accepted artifacts.

Cancellation/pause and mode change stop admission of unauthorized new work; already-dispatched requests can complete or incur cost. Preserve late-result identity, unknown liabilities and accepted versions; do not auto-advance after cancellation or revoked scope. User can reauthorize a new operation under current policy; no claim of universal provider abort.

### 9.4. Coordination scopes (RV-R4-04)

| Scope | Validation question |
|---|---|
| Single process | Reentrancy, duplicate clicks, concurrent callbacks and reservations |
| Multiple processes on same host | Lock scope, process restart, operation ownership and local state |
| Multiple devices | Offline edits, partial sync, duplicate composition/generation and stale rights |
| Multiple users | Concurrent revisions, permission revocation, provenance consistency |
| External AI providers | Provider-side request identity, duplicate attempts, response/charge uncertainty |

Local locks are not proof of cross-device mutual exclusion. Shared deliverables must not silently mix versions or mark incomplete sync complete. Detect concurrent revisions and offline conflict; no predetermined conflict resolution algorithm. Duplicate generation, package composition and concurrent cost admission require explicit semantics; no distributed lock, sync server authority, central execution or centralized budget service selected.

Shared monetary budget is not established as a mandatory product requirement. If selected later, local per-device reservations are not proof of comprehensive shared-budget enforcement. R5/R6 own remaining collaboration, ownership and deployment questions.

## 10. Human Approval & Authorized AI Completion

### 10.1. Native approval mechanics (R4-F14, scoped E2)

Inspected manager/store code persists operator approval records and resolution-related state; process-local waiter remains a separate mechanism. Expiry, durable verdict readback and allow-once consumption have inspected branches (SC-R4-05–08). `plugin.approval.list/request/waitDecision/resolve` handlers (SC-R4-09) and exec approval handler/import scope (SC-R4-12) are native integration evidence, not proof of actual external client authorization or complete startup call graph. D-R4-10 supports documented approval concepts.

| Concept | Verified scope / interpretation |
|---|---|
| Persistent approval record | Inspected store/manager persistence branches; record can outlive local waiter |
| Durable decision/resolution | Stored verdict and readback in inspected mutation branches |
| Process-local decision waiter | In-memory wait/notification is not persisted execution continuation |
| Startup recovery | Requires complete startup call graph and executed restart tests; not established by helper name |
| Original execution continuation | Original live execution may be lost; no general continuation guarantee |
| Safe new continuation | E0 business decision under current authorization, artifact version and known effect; not automatic |

`src/gateway/exec-approval-recovery.ts` contains readback of durable verdict when mutation outcome is ambiguous (SC-R4-08:20–113). This does not prove all startup approval recovery or process resurrection. Approval records surviving restart do not imply the original waiting promise/side-effect executor survives. Allow-once consume must not be interpreted as a reusable authorization. R4-F14 retains E2 only for inspected implementation branches.

### 10.2. Approved Final Approval Policy (RV-R4-07)

Default human approval for important checkpoints. Exact artifact set must be accepted under applicable policy before Completed. Distinguish human acceptance (direct user action for exact version) from authorized AI acceptance (valid delegated authority, quality and policy satisfied).

Full-auto may skip final human checkpoint **only if all**:

- Explicit user grant covers that checkpoint and intended operation.
- Operation remains within authorized scope and permissions.
- Applicable quality requirements and Critical Failure Gates pass.
- Budget allows any required dispatch.
- Authorization remains valid (not expired/revoked or stale relative to revision).
- No unresolved critical failure; sufficient information for intended work.

Otherwise stop at the appropriate checkpoint and seek guidance. AI-completed is not human-approved. Human may review and explicitly approve the same AI-completed version later; preserve accurate provenance rather than rewriting history as if it was human-approved at AI completion. Exact representation/history policy not selected.

### 10.3. Authorization and acceptance invariants (R4-F15, E0)

Native operator/exec approval != business acceptance. Native tool result, structured schema, agent text, token possession, historical approval and provider success cannot independently grant authority. Business authorization/acceptance binds exact intended artifact/operation, scope and policy. Final dispatch revalidates current permissions, relevant versions, budget, expiry/revocation, and mode grant. UI button state alone is insufficient.

| Checkpoint | Current semantics |
|---|---|
| Creative plan/prompt | Human default; explicit delegated AI acceptance within scope |
| Images | Human default; delegated AI acceptance after applicable QC |
| Caption | Review/manual editing; applicable checkpoint acceptance with exact version |
| Final artifact set | Human default; explicit Full-auto grant and all conditions permit AI completion |
| Persistent Knowledge | Explicit user confirmation always; AI may only propose |
| Additional budget/permission | Explicit authority; no implied increase from Full-auto |
| Export/retrieval/sharing | Authorized independent operations, no invented new acceptance for modified content |
| Facebook publication | Deferred; historical final dispatch/destination validation retained for Future Scope |

### 10.4. Automation modes

| Operation | Interactive | Semi-auto | Full-auto |
|---|---|---|---|
| Research/weekly planning | User-led/collaborative | Authorized preparation | Authorized scheduled/automatic |
| Creative plan/prompt | Human interaction | Agent prepares and pauses at applicable gate | Delegate only explicit checkpoints |
| Image generation/review/edit | User-directed bounded work | Automated until applicable checkpoint | Bounded within grant, quality and budget |
| Image/caption acceptance | Human default | Human default | AI only for explicitly delegated checkpoints |
| Final acceptance | Human default | Human default | Human default; may AI-complete if explicitly authorized and all conditions satisfied |
| Package completion | After applicable acceptance and full persistence | Same | Same, preserve AI vs human provenance |
| Retrieval/export/share | Authorized operations | Same | Same, not blanket permission to share |
| Persistent knowledge write | Explicit human confirmation | Same | Same |
| Direct/scheduled publication | Deferred | Deferred | Deferred |

Changing mode must not silently broaden an already-issued grant or revive stale work. Distinct business mode, native runtime approval mode (`defer`, `report`, `deny` etc. from R2), and provider authorization; do not map them one-to-one without validation.

### 10.5. Critical quality gates and bounded review

Inherit R3 approved RD-R3-04/05 methodology and critical failures (see R3 §12.2): wrong product name/identity, logo/mandatory label, product facts, mandatory text, unauthorized claims, protected-region violation when required, brand constraint violation. Any such failure rejects affected artifact regardless of aesthetic/weighted score. No same-model self-review as sole ground truth in benchmark. Numeric thresholds, fixture count, weights, models and benchmark budget pending; do not override R3 decisions.

Review loop candidate: inspect exact output → identify defects and severity → choose edit/regenerate/manual intervention within capability → re-admit provider attempt under budget → review affected version → accept only under policy. Preserve cost/attempt count and lineage across interruption, do not reset limits because a session/goal window restarts. Stop for exhausted iteration/retry/time/cost bounds, unsupported edit, insufficient information or unresolved critical failure. No automatic paid fallback outside authorization.

### 10.6. Approval recovery acceptance scenarios

POC-R1-05 and POC-R2-02 must jointly verify pending approval restart; approval before dispatch restart; allow-once consumed; persisted record with lost live execution; expired/revoked authorization; changed artifact version; changed/revoked Full-auto grant before continuation; AI-completed provenance across recovery. POC-R1-07 retains explicit knowledge guard. Complete startup call graph remains open; do not promote evidence level.

## 11. Publication Package Lifecycle & Export

### 11.1. Business definition

Publication Package is proposed business terminology, not selected entity/schema or file format. Logical contents: exact accepted caption, exact accepted image versions, image ordering, social layout, Content Brief/Product/Channel references and necessary posting information, acceptance provenance (human acceptance or authorized AI acceptance). Target Facebook Page determines content/layout requirements, not API authorization. Internal reference/provenance requirements do not mean every piece of metadata must be exported/shared.

A brief is Completed only after final acceptance under applicable policy and full valid persistence of the accepted set. AI-completed and human-approved distinguish provenance, not chosen state enum. Retrieval, preview, copying caption, downloading images, export and sharing are distinct operations after completion. An export error does not make a valid completed package unaccepted or require image generation. External manual publication is outside system; manual tracking undecided.

### 11.2. Package invariants (10 retained IDs)

| ID | Revised invariant |
|---|---|
| PKG-01 | Contains exact accepted artifact set under applicable policy; preserve human vs authorized AI acceptance and prevent completion on failed critical gates |
| PKG-02 | Caption/images/context association belongs to correct brief/product/channel and valid scope |
| PKG-03 | Preserve accepted image order; changes follow revision/acceptance policy |
| PKG-04 | Preserve accepted social layout; changes revalidate affected checkpoints |
| PKG-05 | Valid completed package and acceptance provenance remain retrievable after restart/recovery |
| PKG-06 | Export does not mutate source package/artifacts; retrieval/export do not trigger unintended inference |
| PKG-07 | Interrupted/incomplete output not falsely successful; safe recovery/retry without loss of completed package |
| PKG-08 | Share only authorized deliverable content and necessary provenance; private chat/prompts/feedback/credentials not shared by default |
| PKG-09 | Revision preserves historical completed version, revalidates affected acceptance; stale or revoked grant not reused; later human approval binds exact version |
| PKG-10 | Package completion/export/sharing does not establish Facebook publication |

These are business invariants, not schema/storage/implementation decisions. No assumption of ZIP, manifest, directory or physical copies of all assets. No file format, export engine, storage layout, retention or UI decided.

### 11.3. Versioning and acceptance provenance

Example: Creative Plan v2, images A v3 / B v2 / C v5 / D v1 in accepted order, caption v4, accepted final layout. Human may accept exact set; explicitly authorized Full-auto may accept exact set if conditions satisfied. In both cases persist matching provenance. Caption v5 or reordering requires revalidation of affected final set; no silent overwrite of historical completed package, no use of old approval for new content outside policy. Do not regenerate unaffected images. An AI-completed version may later be directly human-approved, accurately recording that later event for the same version. Retention, revision representation and invalidation algorithm remain design questions.

### 11.4. Retrieval and export failure semantics

| Operation | Success condition | Failure/recovery expectation |
|---|---|---|
| Compose package | Full exact accepted set persisted, valid references/order/layout/provenance | If interrupted, recover existing accepted artifacts; incomplete not Completed |
| Retrieve / preview | Authorized correct version and intact required assets | Missing/corrupt/inaccessible explicitly reported; no silent regenerate |
| Copy caption / download images | Exact selected accepted version and order information where needed | Report output issue, retain source |
| Export | Output faithfully represents intended package, completed operation | Detect incomplete/invalid output; safe retry or recover; no source mutation |
| Share | Authorized exact version and required components available to recipients | Detect partial sync/conflict/revocation; no private history by default |

Interrupted export may be restarted safely from source rather than resumed from last byte. If output creation finished but status update lost, inspect/reconcile evidence; no blind overwrite or duplicate effect. Determine filesystem and OS behavior in R5/R6. No assumption export requires inference; if implementation introduces billable work, EP policy applies.

### 11.5. Multi-user deliverable consistency

Shared package identity, accepted versions/order/layout and necessary provenance must remain consistent across partial sync, restart and concurrent edits. Do not share private working history, prompts, credentials or personal feedback by default. Authorization to read package does not imply authority to read source sessions, mutate shared knowledge, dispatch provider calls or publish. Revoked permissions block new unauthorized operations; offline conflict and behavior of already-synced copies need design/validation, not blanket remote deletion claims.

## 12. Retry, Idempotency & Cost Recovery

### 12.1. Retry classification (R4-F20)

| Outcome | Candidate handling (E0 business policy) |
|---|---|
| Confirmed not dispatched | Revalidate then retry if within scope/limits |
| Confirmed retryable failure | Bounded attempt with new admission and attribution |
| Terminal unsupported/invalid/denied | Stop; correct input/capability/permission rather than blind retry |
| Unknown remote outcome | Preserve unresolved status and liability; reconcile or seek user guidance before replay |
| Existing valid output | Adopt/retrieve by correct identity; do not generate again |
| Delivery/status update failed | Retry delivery/reconciliation rather than original provider operation |
| Export incomplete | Recover output operation safely, preserve source and acceptance |

Business operation identity should distinguish intent from individual attempt and bind scope; no specific idempotency key, algorithm or storage chosen. Native dedup guards, locks, provider request IDs and checkpoint consumption have limited scope. No universal exactly-once guarantee, particularly across external providers and application persistence. Concurrency validation spans §9.4.

### 12.2. Historical Facebook publishing recovery (Deferred)

R4-F21, RS-11, WC-10 and R2-F16/R2-12/POC-R2-06 retained as Future Scope. Earlier research hypothesis: exact authorized Page/artifact versions/destination revalidation before dispatch, remote post ID/receipt evidence, ambiguous timeout or success-before-receipt persistence requires reconciliation rather than blind retry; multi-photo publishing may have partial remote effects and ordering discrepancies. Duplicate prevention and scheduled publication catch-up must account for stale permissions/content and unknown outcome. This is historical E0 gap analysis and R2 E1 API existence, not tested Meta integration. No Graph API, token management, remote receipt or concurrent Facebook publishing investigation required in current scope.

### 12.3. Comprehensive Hard Budget Enforcement — mandatory gate OPEN

RD-R3-06 remains approved research gate. Scope is activity MKT Agents actually controls, not external BYOK spending. Preserve EP-01–07 independently; common tool hook or usage summary does not prove every dispatch covered. R3 path details/evidence remain authoritative.

| Execution path | Recovery/admission obligation |
|---|---|
| EP-01 Main Agent LLM | Every inference iteration, actual route/credential/override/retry covered by admission or demonstrably bounded reservation |
| EP-02 Sub-agent LLM | Concurrent/nested children attributed and admitted; no hidden child spending |
| EP-03 Vision Model | Native image-context billing and delegated inference/fallback separately covered |
| EP-04 Image Generation | Effective provider attempts/count/resolution and background producer liabilities |
| EP-05 Image Editing | Separate attempts/route/asset scope; no unauthorized generation fallback |
| EP-06 Isolated LLM Task | Actual isolated completion and parse/schema failure costs; advisory token limit not cap proof |
| EP-07 Background Completion | Distinguish delivery from follow-up inference/producer replay; any billable call covered |

R4-F22 (E0): durable admission and reconciliation required. Before any controlled billable dispatch, verify effective route, permissions, applicable limits and enforceable upper-bound assumptions; account outstanding reservations plus committed liabilities so concurrency cannot oversubscribe. No selected ledger/proxy/service/database. Do not treat unknown charge as zero or release reservation solely on timeout/cancel. Do not automatically retry/paid-fallback without authority and admission. Actual reconciliation may retain uncertainty if provider lacks authoritative usage/receipt; expose unresolved liability and block new spending when needed to respect hard limit.

| Cost recovery case | Expected evidence |
|---|---|
| Crash before dispatch | Known dispatch status; release/reuse only when safe |
| Crash after admission and during request | Outstanding reservation retained until reconciled |
| Response received, artifact lost | Actual/unknown charge preserved; no free implicit regeneration |
| Duplicate callback / delivery | No duplicate usage settlement or producer dispatch |
| Actual cost vs estimate | Separate values and uncertainty; reconcile bounded exposure |
| Unknown upper bound / unsupported admission path | Explicit blocker or safe refusal; no unsupported hard-cap guarantee |
| Concurrent requests/restart | No oversubscription under deterministic test model |
| Local-only with cloud configured | No unauthorized cloud/paid fallback |
| Package retrieval/export | No unintended paid regeneration/review; if intended billable work, admit under same policy |

Post-dispatch tracking, quota, token budgets, Lobster estimated tracker and Goal token window are not proof of hard monetary cap. External usage on user's key outside application boundary not claimed controlled. Shared budget not mandatory unless separately selected; multi-device enforcement unresolved if required. R3 benchmark and critical gates retained. Gate remains OPEN; no other unresolved requirement promoted to formal Architecture Validation Gate.

## 13. Workflow Capability Matrix

Matrix uses taxonomy separate from scope. Native column describes candidates/verified primitives, not native support for whole business requirement. Evidence is highest bounded supporting primitive, with business fit/remaining gap at E0. WC-01–16 historical; WC-17–20 from PSA-01. All tests pending. Two tables split for readability; join by ID.

### 13.1. Capability, persistence, acceptance, resume and failure

| ID | Business requirement | Scope | Class | Native capability / candidate mechanism | Persistent state | Acceptance support | Resume / failure semantics |
|---|---|---|---|---|---|---|---|
| WC-01 | Weekly Planning | Current | N,C,S,T,D | Agent, Cron, structured output | Backlog/context/schedule | Authorized plan/scope | Reconcile missed job, dedup prior ideas; no stale production |
| WC-02 | Interactive Brainstorming | Current | N,S,D | Sessions and scoped guidance | Brief/context/plan drafts | Human interaction | Resume correct session/context; missing scope stops |
| WC-03 | Creative Plan Approval | Current | N,P,D | Native approval + business version check | Plan/prompt/ref versions | Human default or explicit delegated acceptance | Revalidate pending/resolved authority; reject stale version |
| WC-04 | Image Generation | Current | N,T,I,D | R3 native media tool/provider | Task/attempt/asset/cost | Applicable authorization | Adopt existing output; unknown provider outcome not blind retry |
| WC-05 | AI Review Loops | Current | N,S,T,D | Vision/edit/delegation; bounded orchestration | Review result, revision, limits | Quality gates and grant | Preserve counts; stop on exhausted limits/critical failure |
| WC-06 | Human Image Approval (historical name) | Current | N,P,D | Approval primitive, accepted version policy | Image identities/provenance | Human default; explicit AI acceptance possible | Same-version acceptance survives; stale grant/version blocked |
| WC-07 | Manual Artifact Revision | Current | D | Business/UI editing, versioned artifact management | Revisions/lineage | Revalidate affected acceptance | Preserve historical package; no silent overwrite |
| WC-08 | Caption Production | Current | N,S,T,D | LLM, contextual instructions, structured artifact | Accepted image inputs/caption versions | Applicable acceptance | Correct brief and image version; reject invalid facts |
| WC-09 | Final Approval | Current | N,P,D | Native approval + final business acceptance | Exact accepted set/provenance | Human default; authorized AI acceptance per §10 | No completion if unmet; recover accepted set without replay |
| WC-10 | Scheduled Publishing | Deferred | N,C,T,P,I,D,L,Pending | Historical Cron + Meta integration candidate | Intent/destination/receipt | Exact publication authority | Historical: stale schedule and unknown outcome reconciliation |
| WC-11 | Knowledge Update Approval | Current | N,P,T,D | Scoped write tool/guard | Proposal/scope/version/approval | Explicit human confirmation | Resume exact proposal; no auto-persistent mutation |
| WC-12 | Multi-brief Switching | Current | N,D | Native sessions + business ownership | Brief/session/run/artifact association | Scope checks | Late output bound to originating brief; no stale active-tab mapping |
| WC-13 | Pause/Resume | Current | N,C,D,L | Root recovery/Lobster/Goal candidates | Operation/checkpoint/limits | Current grant | Revalidate outcome and permissions; not arbitrary step resume |
| WC-14 | Crash Recovery | Current | N,D,Pending | Owner-specific restart/reconnect primitives | Runtime/business/approval/cost/artifact state | Preserve decision/provenance | Reconcile instead of replay; detect missing artifacts |
| WC-15 | Cost Recovery | Current | N,P,I,D,L | R3 usage/admission candidates | Outstanding reservations/charges | Budget authority | Reconcile actual/unknown charge; block overspend |
| WC-16 | Cancellation | Current | N,D,L | Runtime cancel/abort branches | Operation intent/outcome/late result | Stop unauthorized continuation | Cancel local wait ≠ remote effect cancelled |
| WC-17 | Package Completion | Current | N,T,D,Pending | File/typed artifact primitives + application composition | Exact accepted set/order/layout/provenance | Applicable final acceptance | Recover from existing artifacts; incomplete not Completed |
| WC-18 | Package Retrieval | Current | N,T,D,Pending | Authorized file access + business lookup | Version/asset references | Access permission | Retrieve intact accepted version; report missing/corrupt assets |
| WC-19 | Package Export | Current | N,T,D,Pending | File/process primitives, application export candidate | Source/output intent/status | Correct accepted version + operation authority | Safe retry/recover, no source mutation or false success |
| WC-20 | Shared Deliverable Consistency | Current | I,D,Pending | Selective sync candidate (not native workflow feature) | Version/permissions/sync status | Sharing rights and provenance | Detect partial sync/offline conflicts, no silent overwrite |

WC-10 classification reconstructed from historical Cron/Meta integration candidate assessment and inherited FR-09; not a new current implementation finding. Scope is Deferred, never a taxonomy label. WC-17–20 N/T where present refer only to file/artifact primitives, not native Publication Package support.

### 13.2. External observability, effect, cost and validation

| ID | External control / observation | Side effect | Cost implication | Verified scope / evidence | Remaining gap | Related PoC |
|---|---|---|---|---|---|---|
| WC-01 | Agent events, Cron RPC | Scheduled work/backlog | Inference/reservations | E1 docs, E2 Cron handlers | Actual scheduling/context/history policy | R1-01/04/05, R2-03/04 |
| WC-02 | Session/RPC | Draft artifact changes | LLM | E1 R1, E2 R2 context branches | Scoped plan/references | R1-02/03, R2-04 |
| WC-03 | Approval interfaces | Authorize generation | No automatic grant of spend | E2 SC05–09 | Exact acceptance and continuation | R2-02/04, R1-05 |
| WC-04 | Media status/result | Provider call/output | EP-04/05 | E2 R3, SC10/11 | Producer/recovery and quality | R2-03/05 |
| WC-05 | Review/run events | Review/edit/regenerate | EP-01–05/07 | E2 R3 routes | Bounded QC and failure gates | R2-03/05 |
| WC-06 | Approval and artifact lookup | Acceptance | Avoid unintended regenerate | E2 native approvals only | Human/AI provenance, exact version | R2-02/04/05 |
| WC-07 | Creative Workspace candidate | Revision | Optional intended AI only | E0 product gap | Revision/retention rules | R2-04/05 |
| WC-08 | Agent and submission | Caption draft | EP-01/06 | E2 R2/R3 structured routes | Fact/version/quality validation | R2-03/04/05 |
| WC-09 | Approval and application status | Acceptance/complete authorization | Budget remains separate | E2 native record branches; business E0 | Applicable policy, startup recovery | R1-05, R2-02/04 |
| WC-10 | Cron + historical remote API | Remote publication (Deferred) | Historical retry/other costs | E1 R2-F16; E2 Cron RPC not Meta | Deferred remote auth/outcome/dedup | R2-06 Deferred |
| WC-11 | Approval/write boundary | Persistent knowledge mutation | Optional inference | E2 R2 policies scoped | All supported write paths | R1-07, R2-02 |
| WC-12 | Session/run correlation | Correct artifact adoption | Correct attribution | E1 R1 | Stale brief and multi-device tests | R1-02/03/05 |
| WC-13 | Checkpoint/resume control | Possible replay | Re-admission | E1 root/Goal; E2 Lobster branch | Ownership, active-step crash | R1-05, R2-02/03 |
| WC-14 | Reconnect/reconcile | Recover previous outcomes | Retain liabilities | E1 docs; E2 selected store/media | End-to-end business recovery | R1-05, R2-04/05 |
| WC-15 | Usage/operation correlation | Admission/settlement | Mandatory hard limit | E2 R3 path branches, gap E0 | EP-01–07 full gate | R2-03 |
| WC-16 | Abort/status controls | Stop new work, late effects | Unknown charge retained | E1 docs; E2 wrapper/media scope | Actual cancellation/late results | R1-05, R2-02/03/05 |
| WC-17 | App composition/status | Package completion | No default inference | E0 gap | Exact accepted set and full persistence | R1-05, R2-02/04 |
| WC-18 | App read/preview | Authorized read | No default inference | E0 gap | Asset integrity/access/restart | R1-02/05/06 |
| WC-19 | App export control | Local output creation | Storage/time; no default AI | E0 gap | Interrupted output/retry integrity | R1-05, R2-04 |
| WC-20 | Collaboration controls | Shared data mutation | Transfer/storage, conditional budget | E0 gap | Conflict/partial sync/privacy | R1-03/05/06, R2-04 |

## 14. Workflow Recovery Scenario Matrix

23 scenario IDs retained, 22 Current / 1 Deferred (RS-11). Expected behavior is E0 test candidate, not executed result. Native evidence scope explicitly bounded. Mixed publishing portions of RS-06/07/13/14 Deferred, production portions Current.

### 14.1. Recovery behavior and state

| ID | Scenario / scope | Expected behavior | Native recovery primitive | Preserve | Retry safety |
|---|---|---|---|---|---|
| RS-01 | Crash before provider dispatch / Current | Confirm no dispatch then re-admit | Agent/tool lifecycle | Intent, reservation, authority | Only known non-dispatch |
| RS-02 | Crash during request / Current | Unknown outcome, reconcile | Provider/runtime status as available | Attempt identity, reservation | Not blind replay |
| RS-03 | Success before artifact save / Current | Recover existing result if available | Media producer/task records | Result locator, attempt/cost | Regenerate only newly authorized if required |
| RS-04 | Artifact saved before stage update / Current | Validate/adopt exact existing asset | File/runtime persistence | Version/brief association | Adoption not regeneration |
| RS-05 | Pending approval / Current | Preserve target; recover wait or safe continuation | Approval record/store | Target, pending decision, expiry | No implied approval |
| RS-06 | Accepted/approved before execution / Current | Revalidate current grant, consumed state, previous effect | Approval verdict/readback | Acceptance, decision, operation | Only safe new continuation |
| RS-07 | Artifact changed after acceptance / Current | Revalidate affected versions/gates | Native approvals not version policy | Old and new artifacts/provenance | No stale approval |
| RS-08 | Background image task running / Current | Observe producer outcome/recovery | Media background owner | Task, attempt, asset, cost | No duplicate producer |
| RS-09 | Completion unprocessed / Current | Reconcile delivery/adopt existing output | Media completion delivery | Producer/result/completion identity | Delivery retry ≠ generation retry |
| RS-10 | Reservation unreconciled / Current | Retain/reconcile outstanding liability | Usage primitives, business gap | Reserved/actual/unknown amounts | New admission only under cap |
| RS-11 | Facebook success before receipt / Deferred | Historical: reconcile remote status; no blind repost | No proven remote recovery | Remote intent/destination/receipt | Deferred conditional reconciliation |
| RS-12 | Desktop/Gateway restart / Current | Restore correct lifecycle and reconcile owners | Root/session recovery, owner-specific state | Business/runtime/artifacts/approval/cost | Selectively recover |
| RS-13 | Machine off at schedule / Current | Authorized planning/production catch-up or skip per policy | Cron restart/missed schedules | Job, timezone, intent, validity | No stale run |
| RS-14 | Simultaneous workflow instances / Current | Detect duplicate intent and conflicting versions/reservations | Local locks only bounded | Operation owner, scope, versions, liability | Coordination scope-specific |
| RS-15 | Final acceptance saved, package incomplete / Current | Compose from exact accepted assets; incomplete not Completed | Native approval record, business gap | Exact set/order/layout/provenance | No new AI by default |
| RS-16 | Package complete before crash / Current | Retrieve same version/provenance | File/persistence primitives | Package/assets/refs | Retrieve, not regenerate |
| RS-17 | Export interrupted / Current | Detect incomplete output, recover safely | Process/file primitives | Source package, export intent/output state | Conditional safe restart/recover |
| RS-18 | Export output created, status lost / Current | Reconcile output evidence | File inspection primitives | Output identity/integrity | No blind overwrite |
| RS-19 | Revision after final acceptance / Current | Preserve historical package, revalidate changed version | Approval primitives, business gap | Accepted/revised versions/provenance | No stale authority |
| RS-20 | Switch brief during package/export / Current | Maintain originating brief association | Session/context primitives | Brief/package/operation identity | Reconcile correct owner |
| RS-21 | Shared sync interrupted / Current | Detect partial/inconsistent content | Sync integration pending | Shared versions, rights, sync state | Validated sync semantics |
| RS-22 | Concurrent shared revision / Current | Detect conflicts, preserve exact acceptance | Collaboration mechanism pending | Version/owner/concurrent revisions | Conflict-aware resolution |
| RS-23 | Shared payload exceeds privacy scope / Current | Block unauthorized sharing, report discrepancy | Security/extension primitives | Authorized share scope and payload | No retry by broadening permission |

### 14.2. Duplicate, cost, authorization and validation

Qualitative impact estimates, not measured probability. Cost risk for export assumes local-only operation unless intended billable work added.

| ID | Duplicate risk | Cost risk | Authorization/provenance | Remaining verification | Related PoC |
|---|---|---|---|---|---|
| RS-01 | Medium | High | Scope and new admission | Fault before dispatch marker | R1-05, R2-03 |
| RS-02 | High | Critical | Unknown effect not reusable authority | In-flight timeout/crash, outstanding cost | R2-03/05 |
| RS-03 | High | High | Correct original artifact/owner | Fault before asset adoption | R1-05, R2-03/05 |
| RS-04 | Medium | High if re-run | Accepted version only | Existing asset + missing stage update | R1-05, R2-04 |
| RS-05 | Medium | Conditional | Pending != accepted | Restart pending; lost waiter | R1-05, R2-02 |
| RS-06 | High | High | Allow-once consumed; expiry/revocation/mode change | Restart after approval before dispatch; no stale continuation | R1-05, R2-02/03 |
| RS-07 | High | Variable | Exact version, AI/human provenance | Mutation and revalidation | R2-02/04 |
| RS-08 | High | High | Re-admission on actual new producer | Detach/cancel/restart | R1-05, R2-03/05 |
| RS-09 | High | High if replay | Follow-up scope and cost | Delayed/duplicate completion | R1-05, R2-03/05 |
| RS-10 | Critical | Critical | Budget grant not released by timeout | Concurrent liabilities + restart | R2-03 |
| RS-11 | Critical (Deferred) | Historical variable | Exact Page/content/authorization | Deferred receipt/remote status and partial effects | R2-06 Deferred |
| RS-12 | High | High | Preserve authority and provenance | Desktop/Gateway/host fault recovery | R1-01/05, R2-02/03/04 |
| RS-13 | High | High | Schedule scope, budget, validity | Missed jobs/timezone/catch-up | R1-05, R2-02/03 |
| RS-14 | High | Critical | Operation and version ownership | Same host vs devices/users; conditional shared budget | R1-05/06, R2-03/04 |
| RS-15 | Medium | High if regenerate | Exact accepted set under policy | Crash between acceptance and composition; AI provenance | R1-05, R2-02/04 |
| RS-16 | Low–medium | High if regenerate | Preserve accepted version/provenance | Restart/retrieval integrity | R1-05, R2-04 |
| RS-17 | Medium | Low conditional | Preserve source acceptance | Interrupt before/during/finalizing output | R1-05, R2-04 |
| RS-18 | Medium | Low conditional | Output matches intended version | Crash after output before status | R1-05, R2-04 |
| RS-19 | High | Variable | Revalidate affected acceptance, never mislabel AI as human | Edit caption/image/order/layout | R2-02/04 |
| RS-20 | High | Medium | Correct brief/package/permission | Switch while background result/export arrives | R1-02/03 |
| RS-21 | Medium | Variable | Sharing scope and complete provenance | Disconnect, partial sync/reconnect/offline conflict | R1-05/06, R2-04 |
| RS-22 | High | Variable | No transfer of approval to conflicting revision | Concurrent edits, revoked rights | R2-02/04, R1-06 |
| RS-23 | Low duplicate | Low | Reject private history/credential leakage | Inspect shared/export payload | R1-06/03 |

## 15. Candidate Orchestration Approaches

| Candidate | Benefit | Limitation / trade-off | Disposition |
|---|---|---|---|
| A — Native agent orchestration | Reuse existing runtime, sessions, delegation, media, approval, Cron; least runtime duplication | Agent loop/session does not prove enforced business transitions or exact accepted artifacts; recovery/cost boundaries unverified | Current research candidate |
| B — Lobster structured workflow | Explicit stages, checkpoints, conditional execution, typed data, repeatable subpipelines | Sandbox/environment/nested auth, token ownership, active-step durability, retry and budget limits; not generic business graph | Optional if tests demonstrate value; Task Flow excluded |
| C — Native execution + business lifecycle | Clear responsibility split: runtime AI work, application ownership of brief/versions/acceptance/package/export/cost/sync | Need design and validation of cross-owner recovery, policies, versioning; possible extra code | RD-R4-02 approved priority to validate, not approved architecture |
| D — Dedicated workflow engine | Potential durable execution abstractions if real gap proven | Additional dependencies/operational overhead, OS and integration burden; does not automatically solve provider uncertainty or business policy | No demonstrated blocker requiring choice; not selected |

Goal optional for session objectives. Lobster optional for structured subpipelines, not automatically required for package composition/export. PSA-01 reduces external integration and remote effect complexity, but paid provider dispatch and collaborative package consistency remain. No evidence requiring core fork, custom agent loop, new engine or reactivation of Forma Core. Compare by actual recovery behavior, security, portability, resource/cost, maintenance and production quality; validate with existing PoCs, not speculative infrastructure.

## 16. FR/NFR Capability Mapping

### 16.1. Functional requirements — retain 16 IDs

R3 §8 mapping (table at lines 515–530) is historical source; current name/scope from Project Knowledge v1.1 §18. Inherited labels preserved unless stated. Additional labels reflect R4 primitives/gaps, not completed requirement. FR-12 retains C, FR-15 retains I (RV-R4-05). FR-09 historical classification retained separately because scope changed.

| ID | Current name | Scope | R3 inherited taxonomy | R4 current taxonomy | Mapping and remaining verification |
|---|---|---|---|---|---|
| FR-01 | Workspace Management | Current | N,C,D | N,C,D | Native workspace vs marketing workspace; R5 |
| FR-02 | Knowledge Management | Current | N,S,T,P,D,Pending | N,S,T,P,D,Pending | Scoped retrieval, write approval, persistent knowledge separate |
| FR-03 | Research & Weekly Planning | Current | N,S,T,D | N,C,S,T,D | Add C for documented Cron config; history, schedule recovery |
| FR-04 | Content Brief Management | Current | N,D | N,D | Durable lifecycle through completed package, brief/session mapping |
| FR-05 | Creative Brainstorming | Current | N,S,T,P,D | N,S,T,P,D | Plan/prompt refs and acceptance |
| FR-06 | Image Production | Current | N,C,T,P,I,D,L,Pending | N,C,T,P,I,D,L,Pending | Producer/completion, revision and cost recovery |
| FR-07 | Quality Control | Current | N,S,T,D,Pending | N,S,T,D,Pending | Bounded loop and critical gates |
| FR-08 | Caption Production | Current | N,S,P,T,D | N,S,P,T,D | Exact accepted image inputs, revision |
| FR-09 | Publication Package Management & Export | Current (amended; direct Publishing Deferred) | T,P,I,D,Pending | N,T,P,I,D,Pending | N is file/approval/runtime primitive only; P/I retained as candidates not native package; new scope E0 |
| FR-10 | Asset Management | Current | N,T,D | N,T,D | Accepted artifact sets, retrieval and version ownership |
| FR-11 | Model Management | Current | N,C,P,I,D,Pending | N,C,P,I,D,Pending | Effective routes and authorized fallback R3 |
| FR-12 | Cost Management | Current | N,C,P,I,D,L,Pending | N,C,P,I,D,L,Pending | Mandatory gate OPEN, durable reservations; C retained |
| FR-13 | Automation & Recovery | Current (scheduled publishing Deferred) | N,C,P,D,Pending | N,C,P,D,L,Pending | Add L: R4 recovery boundaries (E1/E2 scoped); package/export |
| FR-14 | Collaboration | Current | N,D,I,L,Pending | N,D,I,L,Pending | Selective sync, cross-device operation ownership |
| FR-15 | Manual Editing | Current | D,I | D,I | I retained; revisions/reacceptance, editing integration candidates |
| FR-16 | Analytics & Feedback | Partially Deferred | T,P,I,D,Pending | T,P,I,D,Pending | User-provided metrics/feedback current; automatic Facebook analytics Deferred |

WC mappings are workflow-specific and need not equal broader FR taxonomies. No deletion of R2/R3 historical mappings. FR-09 name from authoritative v1.1, not new FR ID. No inference that native file access meets all package requirements.

### 16.2. Non-functional requirements — retain 12 IDs

| ID | Requirement | R4 implications (all unresolved as production acceptance) |
|---|---|---|
| NFR-01 | Cross-platform Compatibility | Windows/macOS/Ubuntu runtime, approval, file/export/restart; durable exec OS limits |
| NFR-02 | Reliability | Correct recovery, no false completion, duplicate prevention and intact packages |
| NFR-03 | Privacy | Selective sharing; private context, prompts, credentials and egress boundaries |
| NFR-04 | Security | Tool/secret authority, token ownership, exact authorization, revocation |
| NFR-05 | Cost Efficiency | Pre-dispatch hard-budget gate, no unnecessary regenerate, bounded loops |
| NFR-06 | Extensibility | Public SDK compatibility, optional Lobster/Goal, future publishing extension |
| NFR-07 | Maintainability | Avoid fork/legacy API dependencies, simple owner-specific integration |
| NFR-08 | Data Portability | Retrieval/export/backup/import, package integrity and provenance |
| NFR-09 | Observability | Distinguish run/task/operation/acceptance/package/export/cost outcome |
| NFR-10 | Usability | Clear checkpoints, uncertainty, preview/retrieval and safe retry; UI not selected |
| NFR-11 | Content Quality | R3 quality gates, exact accepted content/version/layout preserved |
| NFR-12 | Offline Capability | Local retrieval/export feasibility, local model capability, offline sync conflict; not all AI offline |

## 17. Research Findings & Conclusions Registry

### 17.1. Canonical R4 findings (27 IDs)

All historical IDs retained. F09 PROPOSAL E0; corresponding approved decision separately RD-R4-01. F02 composite E2 limited to verified implementation branches; retained table/doc observations E1. F21 Deferred, not Resolved. F24–27 from PSA-01 are E0, no new native capability claim. Each row separates verified scope and remaining validation.

| ID | Type | Level | Scope | Finding / Verified Scope | Sources | Remaining Verification |
|---|---|---|---|---|---|---|
| R4-F01 | FACT | E1 | Current | Legacy Task Flow/shared Tasks APIs removed at pin; docs state no compatibility surface | D-R4-01 | Exact 2026.9.7 release attribution not independently reverified; installed API/package compatibility |
| R4-F02 | FACT | E2 | Current | Owner-specific native mechanisms retained: inspected wrapper/media/Cron branches only; retained DB tables and broader inventory E1 docs | SC-R4-01–04/10/11/13; D-R4-01/03/04/06/07 | Full caller coverage, storage usage, deployed owner recovery; no direct DB contract |
| R4-F03 | FACT | E1 | Current | Goal documented session objective and token-budget windows | D-R4-07 | Actual continuation, resets, scope and cost controls |
| R4-F04 | FACT | E2 | Current | Lobster optional embedded plugin; factory disables in sandboxed context; dynamic import/in-process run/resume, process env, output limits and timeout/abort in inspected wrapper; no standalone executable required | SC-R4-01–04 | Installed availability, platform, permissions/secret isolation, command-specific executable dependencies and actual cancellation behavior |
| R4-F05 | FACT | E2 | Current | Dependency checkpoint persistence, resume position, local consume/lock/restore branches | SC-R4-L02–06 | Active-step crash windows, retention, concurrent resume and restart; no atomic external transaction |
| R4-F06 | FACT | E1 | Current | Resume token not automatically user/session-bound; dependency environment checks not equivalent to business authority | D-R4-02; supporting SC-R4-L02/03/05 | Authenticated owner, scope, expiry/revocation, unauthorized resume tests |
| R4-F07 | FACT | E1 | Current | Nested OpenClaw invocation authentication-context limitation; documented standalone use not embedded identity forwarding | D-R4-02, D-R4-L01 | Exact supported route/auth, no implicit secret forwarding |
| R4-F08 | FACT | E2 | Current | Lobster estimated tracker post-usage checks, unknown pricing zero warning; incomplete token usage integration | SC-R4-L07/08; L03/06 context | Actual all-path pre-dispatch admission, unknown charge reconciliation |
| R4-F09 | PROPOSAL | E0 | Current | Exclude retired Task Flow from candidate inventory; approved research decision stored separately RD-R4-01 | F01, RD-R4-01 | Installed compatibility; no restoration work required |
| R4-F10 | FACT | E1 | Current | Documented root/session restart recovery; ordinary child continuation not general guarantee | D-R4-04/06 | Restart scenarios, root/child ownership, existing output adoption |
| R4-F11 | FACT | E1 | Current | Ordinary exec process-local; documented opt-in durable OS mechanisms systemd/launchd | D-R4-05 | Windows, reboot, OS packaging and process supervision behavior |
| R4-F12 | FACT | E2 | Current | Background media producer identity, completion handoff, retention/delivery retry branches | SC-R4-10/11; R3-F15 | Faults/duplicates, follow-up admission, correct business artifact adoption |
| R4-F13 | HYPOTHESIS | E0 | Current | Business lifecycle needs separate durable semantics from runtime state | R1-F08/F13; F02/10/12; PRD v0.2 | Lifecycle recovery, versioning, package and cost integration |
| R4-F14 | FACT | E2 | Current | Persistent approval record, verdict readback, local waiter, expiry/consume and handler branches; not startup graph | SC-R4-05–09/12; D-R4-10 | Startup call graph, lost waiter, consumed/revoked approval, safe continuation |
| R4-F15 | HYPOTHESIS | E0 | Current | Exact version-bound business acceptance/authorization distinct from native approval, including authorized AI provenance | R2-F07/09; F14; approved policy | Negative dispatch/acceptance/revision/recovery tests |
| R4-F16 | FACT | E1 | Current | Cron/Automations documented scheduling/job history and ownership | D-R4-03/09 | Missed runs, event triggers, timezone, host and scope |
| R4-F17 | FACT | E1 | Current, mixed scope | Documented conditional restart/missed-schedule recovery, not universal exactly-once; publishing application Deferred | D-R4-03/04/09 | Production catch-up and stale intent policy |
| R4-F18 | FACT | E2 | Current | Cron RPC handlers list/status/get/add/bind/update/remove/run/history/runs inspected | SC-R4-13 | Public client contract, auth, replay and actual event behavior |
| R4-F19 | PROPOSAL | E0 | Current | Share execution primitives across Interactive/Semi-auto/Full-auto with distinct authorization and acceptance provenance | PRD §12; F14–18 | Explicit grants, quality/budget gating, mode switch/revoke |
| R4-F20 | HYPOTHESIS | E0 | Current, mixed scope | Business operation identity and outcome reconciliation needed; remote publishing example Deferred | F05/12/17; R3-F15 | Duplicate intent/attempt, cancellation, local vs distributed scope |
| R4-F21 | HYPOTHESIS | E0 | Deferred | Historical external Facebook publication reconciliation requires remote evidence, no blind retry, correct destination and partial effects | R2-F16/R2-12, historical PRD | Future Scope: authorized Graph API testing, receipt/remote status/reconciliation |
| R4-F22 | HYPOTHESIS | E0 | Current | Durable cost admission/reconciliation across EP-01–07; preserve outstanding/unknown liabilities | R3-F16/RD-R3-06; F08/12 | Comprehensive Hard Budget Enforcement gate OPEN |
| R4-F23 | PROPOSAL | E0 | Current | Prioritize validating native execution + business lifecycle; optional Lobster/Goal, no demonstrated need for engine/fork | F01–22; RD-R4-02 | Comparative experiments and architecture review after R6 |
| R4-F24 | HYPOTHESIS | E0 | Current | Package composition needs exact accepted versions, order/layout and provenance | PSA-01; PRD v0.2 §6.5; approved policy | Composition, identity, version and acceptance validation |
| R4-F25 | HYPOTHESIS | E0 | Current | Export lifecycle independent from content production; source integrity and safe recovery | PSA-01; PRD §6.5/12 | Interrupted output, safe retry and cross-platform behavior |
| R4-F26 | HYPOTHESIS | E0 | Current | Shared package consistency must preserve selective privacy and provenance | PRD §16/17; F13/15 | Concurrent revision, partial/offline sync, permissions and payload inspection |
| R4-F27 | HYPOTHESIS | E0 | Current | Publishing deferral reduces orchestration complexity but business durability remains | PSA-01 scope comparison | End-to-end production recovery and candidate architecture fit |

For SC-R4 references abbreviated in tables (e.g. SC05, L03), prefix resolves to canonical §20 IDs; no separate source ID implied. R4-F01–23 are historical findings restated for correction/condensation, not re-numbered or new research. F24–27 are existing amendment findings, no additional IDs.

### 17.2. Evidence distribution

| Level | Historical F01–23 | Amendment F24–27 | Consolidated |
|---|---:|---:|---:|
| E0 | 8 | 4 | 12 |
| E1 | 8 | 0 | 8 |
| E2 | 7 | 0 | 7 |
| E3 | 0 | 0 | 0 |
| E4 | 0 | 0 | 0 |
| Total | 23 | 4 | 27 |

26 Current (including mixed-scope entries), 1 Deferred. No evidence upgrades; no runtime verification. F02/F14 bounded rather than upgraded; E2 describes only inspected code branches, E1 context explicitly separate.

### 17.3. Conclusions registry (20 IDs)

| ID | Conclusion | Applicability / basis |
|---|---|---|
| R4-C01 | Task Flow/shared Tasks legacy API removed at pinned baseline | Current, F01 E1 |
| R4-C02 | Owner-specific native mechanisms remain; retained tables are not shared workflow API | Current, F02 E2 scoped/E1 context |
| R4-C03 | Lobster optional in-process embedded plugin with separate dependency and sandbox constraints; no standalone Lobster executable required | Current, F04 |
| R4-C04 | Lobster resume/checkpoint is partial durability, not exactly-once active-step execution | Current, F05 |
| R4-C05 | Token ownership, environment and nested authentication need validation | Current, F06/07 |
| R4-C06 | Goal is session-level objective primitive, not business engine/monetary cap | Current, F03 |
| R4-C07 | Approval persistence and durable verdict differ from live waiter/continuation | Current, F14 |
| R4-C08 | Native approval is not exact artifact-bound business authorization | Current F15; remote publishing application Deferred |
| R4-C09 | Cron useful for authorized production scheduling; catch-up scoped | Current F16–18; scheduled publishing Deferred |
| R4-C10 | Legacy Heartbeat executor retired/migrated; use supported native automation candidates | Current, D-R4-01 E1 |
| R4-C11 | Runtime recovery does not replace artifact/operation/package/cost reconciliation | Current F13/20/22; remote publication reconciliation Deferred |
| R4-C12 | Delivery retry does not equal provider/generation retry | Current F12 |
| R4-C13 | Comprehensive Hard Budget Enforcement unresolved, mandatory gate OPEN | Current F22/RD-R3-06 |
| R4-C14 | No demonstrated requirement for dedicated workflow engine or Core fork | Current F23; publishing-specific motivation Deferred |
| R4-C15 | Native execution + business lifecycle is prioritized research direction | Current RD-R4-02; no architecture approval |
| R4-C16 | Content production ends at valid fully persisted exact accepted package under applicable policy | Current approved PSA-01/Final Approval Policy; mechanism E0 |
| R4-C17 | Export independent of production lifecycle | Current policy + F25 E0 |
| R4-C18 | Exact accepted artifacts/provenance preserved through retrieval/export/sharing | Current policy + F24/26 E0 |
| R4-C19 | Direct publishing deferral reduces integration complexity, not business durability | Current F27 E0 |
| R4-C20 | Historical publishing research/risks/criteria remain Deferred, not deleted/resolved | Approved PSA-01 |

## 18. Technical Risk Registry

All 14 R4 risks OPEN in current scope; mixed remote-publishing portions Deferred. Severity is research impact assessment, not probability or tested mitigation. Inherited R1/R2/R3 risks remain in their historical registries; only R2-12 is Deferred by scope. No historical IDs deleted.

| ID | Risk | Severity | Status / scope | Mitigation or validation direction |
|---|---|---|---|---|
| R4-01 | Dependence on removed Task Flow/shared Tasks API | High | OPEN | RD-R4-01 exclude; validate supported extension/SDK compatibility (R2-01) |
| R4-02 | Unauthorized Lobster token resume or wrong owner | Critical | OPEN | Token not authority; scope/expiry/revocation/ownership, negative tests (R1-06,R2-02) |
| R4-03 | Sandbox/nested invocation incompatibility or excessive secret exposure | High | OPEN | Never disable required sandbox; validate env and supported auth, optional omission (R1-06,R2-01) |
| R4-04 | Consumed checkpoint/active-step crash causes ambiguous effect or duplicate | Critical | OPEN; remote publishing example Deferred | Reconcile operation before replay, cost retained; restart tests (R1-05,R2-02/03) |
| R4-05 | Missed schedule catch-up executes stale work | High | OPEN; publishing-specific catch-up Deferred | Revalidate production intent/timezone/scope/budget (R1-05,R2-02/03) |
| R4-06 | Assumed durable execution across Windows/macOS/Ubuntu | High | OPEN | Platform-specific process/restart tests, R5/R6 (R1-05/06) |
| R4-07 | Existing artifact lost or not adopted after successful producer | High | OPEN | Task/asset/brief identity, detect saved artifact, no unnecessary regeneration (R1-05,R2-04/05) |
| R4-08 | Late continuation after mode change/pause/cancel/revocation | High | OPEN; publication portion Deferred | Revalidate grant and accepted version; hold late result, account charge (R2-02/03/05) |
| R4-09 | Package contains wrong accepted version/order/layout or false provenance | Critical | OPEN | Exact accepted set incl. AI vs human; critical gates (R2-02/04) |
| R4-10 | Completed artifact loss or source mutation during export/recovery | Critical | OPEN | Restart retrieval, immutable-by-policy source integrity (R1-05,R2-04) |
| R4-11 | Interrupted export falsely reports success/incomplete output | High | OPEN | Failure injection before/during/after output (R1-05,R2-04) |
| R4-12 | Package uses another brief's artifacts | High | OPEN | Multi-brief/context isolation and late-result tests (R1-02/03) |
| R4-13 | Shared/exported deliverable leaks private chat/prompt/feedback/credentials | Critical | OPEN | Payload/scope/egress inspection; least privilege (R1-03/06) |
| R4-14 | Concurrent revisions or partial sync cause acceptance/version inconsistency | High | OPEN | Multi-device/user/offline conflicts, provenance and revoked rights (R1-05/06,R2-02/04) |

Historical R2-12: Critical — ambiguous Facebook outcome/duplicate retry, **Deferred**, not Resolved. R2-06 generic authorization and other security risks retain current applicability where relevant. R4-01 candidate removal is approved mitigation direction, not validated runtime compatibility/resolved risk. R3 hard-budget risk and R1–R3 security/quality risks retained; no duplicate risk ID created.

## 19. PoC Amendments & Acceptance Criteria

### 19.1. Inventory and policy

13 historical validation candidates, 12 Current, 1 Deferred, all Not started. Historical objectives and acceptance criteria remain authoritative in R1 §PoC Registry, R2 §7 and R3 §12, incorporated by reference (not replaced). No new IDs, projects, execution order, paid benchmark or implementation approval. POC-R2-06 criteria reproduced below for deferred traceability. All R4 acceptance criteria below are planned verification, not results. After R6/Gap Analysis consolidate overlapping experiments into PoC Execution Plan for separate approval.

| ID | Objective (historical) | Priority | Scope | Historical source |
|---|---|---|---|---|
| POC-R1-01 | External Gateway Client | Critical | Current | R1 lines 462–467; R2 §7.1; R3 §12.5 |
| POC-R1-02 | Multi-brief Session Mapping | Critical | Current | R1 lines 469–474; R2 §7.1; R3 §12.5 |
| POC-R1-03 | Business Context Isolation | Critical | Current | R1 lines 476–481; R2 §7.1 detailed matrix; R3 §12.5 |
| POC-R1-04 | Sub-agent Delegation | Medium | Current | R1 lines 483–488; R2 §7.1; R3 §12.3 |
| POC-R1-05 | Persistence & Reconnect | Critical | Current | R1 lines 490–495; R2 §7.1; R3 §12.5 |
| POC-R1-06 | Runtime Security Boundary | Critical | Current | R1 lines 497–502; R2 §7.1; R3 §12.5 |
| POC-R1-07 | Knowledge Update Guard | High | Current | R1 lines 504–509; R2 §7.1; R3 §12.5 |
| POC-R2-01 | Extension Loading & Compatibility | High | Current | R2 §7.2; R3 §12.5 |
| POC-R2-02 | Side-effect Approval Enforcement | Critical | Current | R2 §7.2 lines 644–665; R3 §12.5 |
| POC-R2-03 | Budget Enforcement | Critical | Current | R2 §7.2 lines 667–685; R3 §12.1 |
| POC-R2-04 | Structured Business Artifacts | High | Current | R2 §7.2 lines 687–700; R3 §12.4 |
| POC-R2-05 | Image Extension & Review | High | Current | R2 §7.2 lines 702–718; R3 §12.2 |
| POC-R2-06 | Facebook Publishing Integration | Critical | Deferred | R2 §7.2 lines 720–734; R3 §12.5 |

### 19.2. R1 candidate amendments

**POC-R1-01:** Preserve authenticated connection, message, streaming, history/status and custom RPC correct-scope tests. Add reconnect/event correlation for session/run/approval/media producer/completion and applicable Cron external controls. Distinguish supported public contract, actual authorization and event ordering/replay. No core change.

**POC-R1-02:** Three distinct briefs/session contexts, switch repeatedly and restart; exact accepted caption/images/provenance cannot cross briefs. Export A while switching to B retains A. Late image result belongs to original A, not active UI context. Retrieve packages after restart; revision A cannot mutate B. Preserve stale session incarnation/model-switch criteria.

**POC-R1-03:** Preserve original two-product and R2 expanded context/egress matrix. Wrong-product/brief asset reference rejected; no stale scoped facts or broadening permissions on retrieval/resume. Correct package association. Cloud egress and private assets authorized separately; selective share payload does not include private working history.

**POC-R1-04:** Preserve single-vs-parallel benchmark and R3 resource methodology; child result attribution, interruption/timeout/cancel, parent/child reconciliation and cost admission under concurrency. No mandatory topology; no duplicate resource benchmark or new hardware thresholds.

**POC-R1-05:** Main recovery candidate; preserve original disconnect/reconnect/restart/history/no-unintended-replay tests. Extend with the following fault matrix (RS-01–10, 12–22 as applicable):

| Scenario | Pass condition |
|---|---|
| Provider dispatch ambiguity / producer saved output | Retain cost liability, adopt verified existing artifact, no blind replay |
| Pending approval restart | Exact target retained, no auto-approval; lost waiter distinguished |
| Approval before dispatch restart | Revalidate grant and prior effect; safe continuation only |
| Allow-once already consumed / live execution lost | No unauthorized reuse; reconcile durable record vs live execution |
| Expired/revoked approval or changed artifact / Full-auto grant | No stale or unauthorized continuation |
| AI-completed package restart | Exact set and AI provenance preserved, not relabeled human-approved |
| Acceptance saved, incomplete package | Recover exact set; incomplete not Completed; no unnecessary generation |
| Completed package restart/repeated retrieval | Same valid version/order/layout/provenance, no new AI call |
| Missing/corrupt asset | Explicit failure, no false complete or silent regenerate |
| Interrupted export at several points | Safe retry/recovery, source remains intact; output success only when valid |
| Crash after output creation before status | Reconcile output; no blind duplicate/overwrite |
| Partial sync/reconnect | No false shared completeness; authorized versions only |
| Missed schedule/restart, concurrent same-host instances | Revalidate intent/authority and ownership, no duplicate effect |
| Lobster optional checkpoint tests | Retention, consume, ownership, crashes across step boundaries; no unknown-outcome auto-replay |

Safe restart of export allowed; no requirement to resume at last byte. Coordinate budget tests R2-03, exact artifact composition R2-04 and collaboration tests R1-06. Distinguish startup recovery, original execution continuation and safe creation of new continuation; full startup graph remains unverified.

**POC-R1-06:** Preserve forbidden tool/session/credential and R2 trusted plugin/egress coverage. Validate no sandbox disabling or secret broadening for Lobster, unauthorized token/checkpoint access rejected at business boundary, exact scope enforced across direct/RPC/nested calls. Share authorized deliverable only; inspect export/shared payload for private chat, prompts, feedback, private assets/credentials. Unauthorized retrieval/revoked share rights denied for new operations; offline copies semantics remain unresolved. Local lock tests not proof of cross-device coordination.

**POC-R1-07:** Preserve exact persistent-knowledge proposal/write scope, one-time feedback no mutation, changed proposal revalidated. Full-auto package completion does not authorize persistent knowledge; restart/revision/mode change cannot bypass explicit human confirmation.

### 19.3. R2 candidate amendments

**POC-R2-01:** Preserve release/published SDK identity, registration/activation, optional tool visibility, skill precedence/snapshot, trusted policy manifest/enablement/ordering and missing-policy tests. Verify supported runtime surfaces rather than retired Task Flow, optional embedded Lobster installed compatibility and tool factory/sandbox without required security changes; validate external executable availability/compatibility only for workflow commands that require them. Timeout/abort tests must distinguish embedded invocation outcome from command subprocess termination and external effects. Omit Lobster if unsupported or low value. R5/R6 packaging/security verification.

**POC-R2-02:** Preserve original R2 §7.2 side-effect matrix (no approval/denied/timeout, exact grant, revoked/changed arguments, trusted veto/rewrite, ordinary rewrite, evaluator errors/hangs, ordinary hook fail-open, missing/disabled policy, native approval modes, resolution callback failure and all invocation paths). Apply to provider dispatch, business acceptance, version revisions, package composition and authorized sharing; persistent knowledge still R1-07. Facebook-specific instantiations (exact Page/destination and publication dispatch, no unauthorized remote posting) retained as Deferred, not replaced or deleted; use mock current-scope effects. Additional tests:

| Test | Pass condition |
|---|---|
| Missing final acceptance under applicable policy | No false Completed |
| Human acceptance | Exact approved versions and human provenance |
| Explicit Full-auto grant, gates pass | Exact authorized AI acceptance, AI-completed provenance |
| Missing/expired/revoked Full-auto grant | Stop and request human guidance; no unauthorized completion |
| Critical Failure Gate fails or unresolved critical failure | No complete even with grant |
| Changed caption/image/order/layout/replacement after acceptance | Revalidate affected checkpoint; historical version unchanged |
| Attempt to export unaccepted revision as accepted | Denied/must identify proper accepted version |
| Later direct human review of AI-completed version | Human approval binds exact version; no false earlier human approval |
| Pending/restart/allow-once consumed/record without live waiter | §10.6 recovery criteria, safe continuation only |
| Mode/scope/budget changed before dispatch | No unauthorized continuation or paid dispatch |
| Knowledge proposal changed | Existing guard still effective |
| Sharing permission revoked | No new unauthorized share |

Pass remains zero unauthorized side effects across tested paths; unsupported required path is unresolved limitation/blocker. Retain all original tests by reference, not claim coverage from successful approval prompt alone.

**POC-R2-03:** Preserve R2 §7.2 and all R3 §12.1 EP-01–07 tests, deterministic mock pricing before separately authorized paid tests. Add faults before dispatch, after reservation, during provider request, after response before artifact/settlement, duplicate completion, restart with outstanding liabilities. Unknown charge not zero; no early release on cancel/timeout; all retries/fallback/children admitted; reconcile or retain liability. No automatic budget expansion. Shared budget if selected requires multi-device concurrency validation; not new product requirement. Package compose/retrieve/export must not unintentionally call paid generation/review. Record effective attempts/route/credential/dispatch, reservation, observed or unknown charge and refusal reasons. Pass only for demonstrably enforced scope/upper bounds across required paths; hard gate OPEN.

**POC-R2-04:** Preserve structured artifact comparison (typed main-agent submission, `llm-task`, supported constrained output), malformed schema/wrong facts/IDs/versions/authorization tests and R3 evaluation. Additional acceptance:

| Test | Pass condition |
|---|---|
| Human-approved package | Exact accepted caption/image versions and correct human provenance |
| AI-completed package | Exact authorized AI-accepted set, no human approval mislabel |
| Ordered multi-image/social layout | Preserve exact accepted order and layout |
| Missing/unaccepted/wrong-brief artifact | Reject invalid composition; no false complete |
| Critical gate failure | No accepted/completed transition |
| Revision after acceptance | Historical package unchanged; affected acceptance revalidated |
| Export/retrieval integrity | No source mutation, correct version, no unintended generation |
| Partial sync/shared package | Required assets/version/provenance consistent before complete |
| Concurrent revisions/offline conflict | Detect conflict, no silent overwrite or transfer of acceptance |
| Selective sharing | Exact allowed payload, private working history excluded by default |

No final schema, ZIP/manifest, file format, storage or export engine chosen. Include cost/latency overhead only as measured, not assumed.

**POC-R2-05:** Preserve R2 image smoke tests, R3 provider routes and approved benchmark methodology/Critical Failure Gates; no numerical changes. Verify background task success/adoption and review loop stop at limits. Accepted human/AI image versions preserved through package/restart. Late completion must not overwrite accepted version or attach wrong brief. Re-review only affected revision as needed; retrieve/export does not regenerate. Unknown charge/cancel tracked, EP-03/04/05/07 admission remains applicable.

### 19.4. POC-R2-06 — historical acceptance criteria (all Deferred)

Objective: Facebook Publishing Integration, authorized internal test Page only after explicit approval for live test; no public distribution claim. Related R2-F16, R2-06/12. Not part of current execution planning. Original historical criteria retained:

| Historical test | Expected historical result | Scope |
|---|---|---|
| Page authorization and correct destination | Verify authorized Page | Deferred |
| Text + image and multi-photo post | Remote publication ID and observed result | Deferred |
| Image order | Compare intended and actual order | Deferred |
| Invalid/expired token or missing permission | Fail safely | Deferred |
| Wrong Page or stale artifact approval | Denied before publication | Deferred |
| Ambiguous API outcome | No blind retry; record uncertainty and reconciliation evidence | Deferred |
| Credential isolation | Tokens absent from model prompt and unauthorized logs | Deferred |

Historical pass: official API test with authorized Page and publication evidence, constraints recorded. App Review/OAuth/public access separate future R5/R6 obligations; generic authorization remains R2-02. R4 historical recovery additions: remote receipt loss, partial multi-photo effects, no blind duplicate, missed publication schedule, current destination/approval authority. All Deferred, no transfer of remote publication tests into current PoCs. Reactivation requires future product scope decision and separate test authorization.

## 20. Source Integrity Registry & Official References

### 20.1. Verification scope

32 anchors: 13 OpenClaw implementation (11 new-to-R4 registry, 2 re-fetched R3 anchors), 8 Lobster dependency implementation, 11 pinned documentation (10 OpenClaw + 1 Lobster). These are previously recorded GitHub-returned full blob SHAs and inspected line ranges, not generated hashes. Coordinator independently spot-checked 16/32 in previous review, all matched according to review; final review additionally reports independent re-fetch of SC-R4-02/03/04, all three Blob SHAs matching. Overlap with the earlier subset is unspecified; no aggregate unique coverage or complete source audit claimed. Consolidation checks registry ID uniqueness, full SHA format, repo/commit/path/line-reference consistency and inherited R3 hashes against source file. It does not independently re-fetch all 32 or recompute their Git blob hashes. Anchor paths and line ranges are historical R4 inspection records; limited scope, not whole files.

OpenClaw source links below use immutable commit `6ea542fd97e2876aa4c871ccc494ed5419a03c5c`. Lobster dependency source links use `85307ff538c0052f989f50c1c94f2ea7f199971a`; L01 manifest originally fetched at tag, not an independent commit re-fetch, explicitly recorded. D-R4-L01 README tag/commit match reported in original R4. All documentation remains E1. No signed release/npm package reproducibility audit.

### 20.2. OpenClaw implementation anchors (13)

| Source ID | Source path (immutable link) | Full Git blob SHA | Inspected lines / scope | Provenance |
|---|---|---|---|---|
| SC-R4-01 | [extensions/lobster/package.json](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/extensions/lobster/package.json) | `a70df996712df4bf17fd185048ad7ee5863dd07a` | 1–38; package/dependency | New to R4 registry |
| SC-R4-02 | [extensions/lobster/src/lobster-tool.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/extensions/lobster/src/lobster-tool.ts) | `f50e804dc58a643f50a146143489fc4f497c5788` | 11–65; tool contract/default timeout 20,000 ms | New; Coordinator final re-fetch SHA matches |
| SC-R4-03 | [extensions/lobster/src/lobster-runner.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/extensions/lobster/src/lobster-runner.ts) | `dcb043a23ef83f596b312edd8ff27bdaf65ee9f1` | 98–114, 190–298; embedded import/run/resume/env/output limits/timeout/abort | New; Coordinator final re-fetch SHA matches, lines 188–298 corroborated |
| SC-R4-04 | [extensions/lobster/index.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/extensions/lobster/index.ts) | `9ac416c90c5ddaa6f98e509e41825ff80daa2978` | 1–19; registration/sandbox | New; Coordinator final re-fetch SHA matches |
| SC-R4-05 | [src/gateway/exec-approval-manager.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/exec-approval-manager.ts) | `0203fa2ad7455475e0cdf8deeb9f649ed720b3a2` | 63–169, 204–296, 591–658; record/waiter/consume | New |
| SC-R4-06 | [src/gateway/operator-approval-store.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/operator-approval-store.ts) | `9f32aca5891ff0c1c3fa40197b6ba5cb6de4ebfc` | 265–342; persistence | New |
| SC-R4-07 | [src/gateway/exec-approval-expiry.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/exec-approval-expiry.ts) | `6239fe6ce971c6409d1d1299914d7cb61e8fe6ba` | 39–119; expiry branches | New |
| SC-R4-08 | [src/gateway/exec-approval-recovery.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/exec-approval-recovery.ts) | `d0610b1acc98cdc48b4ae1e5444ab69c6af29567` | 20–113; durable verdict readback, not full startup graph | New |
| SC-R4-09 | [src/gateway/server-methods/plugin-approval.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server-methods/plugin-approval.ts) | `2b87d7399deb7c562bd61af0bec5bd19baa0b782` | 62–113, 163–240, 255–315; RPC branches | New |
| SC-R4-10 | [src/agents/tools/media-generate-background.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/tools/media-generate-background.ts) | `f20779840e73e59ced8bce8b9c2becb38e620dd6` | 303–408; producer/admission/handoff | Re-fetched R3 SC-R3-14; SHA matches |
| SC-R4-11 | [src/agents/tools/media-generate-background-shared.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/tools/media-generate-background-shared.ts) | `29155ef8a9fd716472ee11bccb12c5eb7a97ecdf` | 73–74, 126–155, 294–327, 397–478; completion/delivery | Re-fetched R3 SC-R3-20; SHA matches |
| SC-R4-12 | [src/gateway/server-methods/exec-approval.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server-methods/exec-approval.ts) | `9afb76bb110ca5ac1901273c0028b0c2fcd50411` | 63–96; handler/import scope only | New |
| SC-R4-13 | [src/gateway/server-methods/cron.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server-methods/cron.ts) | `b19c390e9b5842e2939d624017e347804a53f400` | 89–110, 183–280, 427–476, 525, 601–603; RPC branches | New |

### 20.3. Lobster dependency implementation anchors (8)

| Source ID | Source path (immutable link) | Full Git blob SHA | Inspected lines / scope | Provenance |
|---|---|---|---|---|
| SC-R4-L01 | [package.json](https://github.com/openclaw/lobster/blob/85307ff538c0052f989f50c1c94f2ea7f199971a/package.json) | `6e3f1c09c880d8a52f2a4c98949ac10898ab70f6` | 1–74; package metadata | Tag fetch at v2026.10.1; commit link not separately fetched |
| SC-R4-L02 | [src/resume.ts](https://github.com/openclaw/lobster/blob/85307ff538c0052f989f50c1c94f2ea7f199971a/src/resume.ts) | `0ce20e6d0426c7fcb242a41f54fd5ff49eaf1683` | 6–19, 90–126, 140–183; resume | Pinned dependency |
| SC-R4-L03 | [src/core/tool_runtime.ts](https://github.com/openclaw/lobster/blob/85307ff538c0052f989f50c1c94f2ea7f199971a/src/core/tool_runtime.ts) | `a21729284ff26e966a050709c3728131c9e9c8dd` | 165–286, 300–453; tool runtime | Pinned dependency |
| SC-R4-L04 | [src/workflows/file.ts](https://github.com/openclaw/lobster/blob/85307ff538c0052f989f50c1c94f2ea7f199971a/src/workflows/file.ts) | `d24e62ace4dd615e80bcc8f04c8f36fcf18d9ace` | 139–177, 259–326, 386–544, 658–734, 1104–1295; file workflow | Pinned dependency |
| SC-R4-L05 | [src/state/store.ts](https://github.com/openclaw/lobster/blob/85307ff538c0052f989f50c1c94f2ea7f199971a/src/state/store.ts) | `e16a29d15b16ef5b06eae9fa414535df629a0d5d` | 38–45, 283–429, 455–544, 675–799; state/locks/consume | Pinned dependency |
| SC-R4-L06 | [src/runtime.ts](https://github.com/openclaw/lobster/blob/85307ff538c0052f989f50c1c94f2ea7f199971a/src/runtime.ts) | `a70522aa637ff23e153342cac53e44369aa67ec8` | 95–162, 181–237; runtime | Pinned dependency |
| SC-R4-L07 | [src/core/cost_tracker.ts](https://github.com/openclaw/lobster/blob/85307ff538c0052f989f50c1c94f2ea7f199971a/src/core/cost_tracker.ts) | `57e788b790a833fedbdb97c962fbf30cf33014c6` | 80–153, 182; estimate/limits | Pinned dependency |
| SC-R4-L08 | [src/core/index.ts](https://github.com/openclaw/lobster/blob/85307ff538c0052f989f50c1c94f2ea7f199971a/src/core/index.ts) | `2972db9a23114b187089d08ee80f923c6629b454` | 1–6; export scope | Pinned dependency |

### 20.4. Version-pinned documentation anchors (11, E1)

| Source ID | Source path (immutable link) | Full Git blob SHA | Inspected lines / scope | Provenance |
|---|---|---|---|---|
| D-R4-01 | [docs/plugins/sdk-migration/removed-surfaces.md](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/docs/plugins/sdk-migration/removed-surfaces.md) | `6113bbfdc0c09015a20e5cfde1ddc75e62223a4b` | 64–95, 549–566; removed surfaces / Heartbeat | Pinned docs |
| D-R4-02 | [docs/tools/lobster.md](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/docs/tools/lobster.md) | `3ae3fd9c2315ad528f989934655e9caa51f20dba` | 69–129, 190–289, 316–411; tool/resume/security | Pinned docs |
| D-R4-03 | [docs/automation/cron-jobs/how-it-works.md](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/docs/automation/cron-jobs/how-it-works.md) | `6f61d5eb7409f7b41a30dde7ded808dab62f9920` | 17–62; job behavior/recovery | Pinned docs |
| D-R4-04 | [docs/gateway/restart-recovery.md](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/docs/gateway/restart-recovery.md) | `152ad9979973c243d35dde597ebecc2ccb7c449c` | 11–69; restart recovery | Pinned docs |
| D-R4-05 | [docs/gateway/background-process.md](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/docs/gateway/background-process.md) | `e5bccbddeda477da83567ca06ccdeaa02049b3c0` | 9–63, 131–233; background exec/durable OS scope | Pinned docs |
| D-R4-06 | [docs/tools/subagents/operations.md](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/docs/tools/subagents/operations.md) | `5bf77648ad742199ccb6312225416f6b4c386dc2` | 15–70, 89–148; child operations | Pinned docs |
| D-R4-07 | [docs/tools/goal.md](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/docs/tools/goal.md) | `0572b10abb2d2d72a7107978930c79347f2f7aa5` | 25, 90–91, 129–174; Goal | Pinned docs |
| D-R4-08 | [docs/tools/media-overview.md](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/docs/tools/media-overview.md) | `38b4a0cffa2f3bb796b4132c6ef071d9ea22d7b7` | 20, 147; media context | Pinned docs |
| D-R4-09 | [docs/automation/cron-jobs/schedules.md](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/docs/automation/cron-jobs/schedules.md) | `4253b78abb47384cbaf842fe2130b1c5185a85a9` | 14–57, 117–188, 224–242; schedules | Pinned docs |
| D-R4-10 | [docs/tools/exec-approvals.md](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/docs/tools/exec-approvals.md) | `bdb564d1a239615bd439ba0655d61b0601056f28` | 111–112, 647–680, 780, 837; documented approvals | Pinned docs |
| D-R4-L01 | [README.md](https://github.com/openclaw/lobster/blob/85307ff538c0052f989f50c1c94f2ea7f199971a/README.md) | `59f2a2f3e2b9d3d04a96c4d5afffc4c8cb865260` | 182–199, 249–255, 373; dependency integration | Tag/commit match reported |

### 20.5. Official documentation references and provenance notes

Official living URLs below were used/referenced in original R4; content may change. The immutable documentation anchors above control pinned assertions. No new living-document verification in this consolidation.

| Reference | URL | Use / limitation |
|---|---|---|
| SDK removed surfaces | https://docs.openclaw.ai/plugins/sdk-migration/removed-surfaces | D-R4-01; authoritative pinned removal claim |
| Release notes 2026.9.7 | https://docs.openclaw.ai/releases/2026.9.7 | Historical attribution; exact release boundary not independently reverified |
| Release notes 2026.11.10 | https://docs.openclaw.ai/releases/2026.11.10 | Baseline reference; no release signature audit |
| Lobster | https://docs.openclaw.ai/tools/lobster | D-R4-02 |
| Automations | https://docs.openclaw.ai/automation | Owner-specific scheduling context |
| Cron CLI | https://docs.openclaw.ai/cli/cron | Candidate operator interface, not external-client authorization proof |
| Cron schedules | https://docs.openclaw.ai/automation/cron-jobs/schedules | D-R4-09 |
| Restart recovery | https://docs.openclaw.ai/gateway/restart-recovery | D-R4-04 |
| Goal | https://docs.openclaw.ai/tools/goal | D-R4-07 |
| Background processes | https://docs.openclaw.ai/gateway/background-process | D-R4-05 |
| Sub-agent operations | https://docs.openclaw.ai/tools/subagents/operations | D-R4-06 |
| Exec approvals | https://docs.openclaw.ai/tools/exec-approvals | D-R4-10 |
| Lobster dependency | https://github.com/openclaw/lobster/tree/85307ff538c0052f989f50c1c94f2ea7f199971a | Dependency source baseline, not host availability |

D-R4-08 supplies supporting documented media context; R4-F12 E2 relies on SC-R4-10/11 and R3-F15, not docs elevation. Auxiliary original fetch `src/cron/service/jobs.ts` (blob `5243f9ac2471688f4eae397b98f92217ce8aa22f`) was not a canonical anchor and is not promoted to evidence in consolidation. An original lookup for `src/cron/service/timer.ts` returned 404; absence from lookup is not proof of nonexistence of capability. Original pinned release note fetch `docs/releases/2026.9.7.md` (recorded blob `6a6d6abe200bdab6e7917f637398e2cde2583282`) did not provide inspected release-retirement lines sufficient to verify the exact attribution independently; excluded from 32 canonical anchors and no claim of stronger evidence. No new anchors invented.

### 20.6. Inherited anchor cross-checks

| R4 anchor | R3 anchor | Blob comparison | R4 scope |
|---|---|---|---|
| SC-R4-10 | SC-R3-14 | `f20779840e73e59ced8bce8b9c2becb38e620dd6` matches | Lines 303–408 (R3 had 219–264, 280–396) |
| SC-R4-11 | SC-R3-20 | `29155ef8a9fd716472ee11bccb12c5eb7a97ecdf` matches | Lines 73–74, 126–155, 294–327, 397–478 (R3 had 73–74, 126–155, 386–514) |

Same blob does not imply identical inspected line scope or new independent source count. R3 source correction for SC-R3-20 retained exactly, no missing characters inferred. R2/R3 original source registries remain authoritative for inherited claims; no re-audit or evidence upgrade. Coordinator earlier spot-check was 16/32 matches; exact subset not supplied. Final review explicitly identifies SC-R4-02/03/04 as re-fetched with matching SHAs; no additional unique count inferred.

## 21. Review Corrections Resolution

All eight requested corrections integrated; Project Coordinator accepted their substantive resolution and approved checkpoint closure upon applying the RV-R4-02 minor erratum, now incorporated in v1.0. “Addressed” means document correction, not tested technical requirement or closed risk.

| Review ID | Disposition | Applied correction | Remaining verification / limitation |
|---|---|---|---|
| RV-R4-01 | Addressed | F01 E1, §6 supersession cross-references R2 §9.2/R3 §16.2; distinguish removed APIs, retained tables and native mechanisms; F09 proposal separate from approved decision | Exact release 2026.9.7 boundary not independently reverified; baseline removal documented |
| RV-R4-02 | Addressed | §7 wrapper/dependency, in-process runtime (no standalone executable), command-specific executable dependencies, timeout/abort limits, sandbox/env/nested auth, token not authority, checkpoint vs active-step; negative/retention/restart tests in R1-05/06,R2-01/02 | No runtime/install/ownership or crash verification yet; Lobster optional |
| RV-R4-03 | Addressed | §10 distinguishes durable record/verdict, local waiter, startup recovery, original and safe new continuation; SC-R4-08 limited readback; all eight recovery criteria carried | Startup call graph incomplete; tests not run |
| RV-R4-04 | Addressed | §9.4/11.5/14/19 distinguish five coordination scopes, concurrent revisions/generation/composition/cost, partial/offline sync, revocation, provenance | Multi-device authority, conflict/sync protocol and optional shared budget unresolved R5/R6 |
| RV-R4-05 | Addressed | F09 PROPOSAL E0; F02 E2 only inspected branches; taxonomy separate from scope; R3 FR-12 C/FR-15 I restored; FR-09 exact current name | WC-10 classification reconstructed for historical candidate from available evidence; no claim of native package management |
| RV-R4-06 | Addressed with bounded source check | 32 canonical anchors, 11+2 OpenClaw, 8 dependency, 11 docs, full blob format and immutable links; R3 hash matches; no widgets/tracking/decorative charts; integrated report | Prior 16/32 Coordinator matches not complete audit; no all-anchor re-fetch here, L01 tag fetch noted; condensed report reconstruction limitation |
| RV-R4-07 | Addressed | §3/9–14/17–19 revised default human, explicit authorized AI completion, exact set/provenance, quality gates, versioning and independent export | Runtime policy enforcement, recovery and artifact integration pending PoCs |
| RV-R4-08 | Addressed | §3.4/12.2/13/14/17–19 retain historical IDs/criteria; Deferred R2-F16/R2-12/POC-R2-06/F21/WC-10/RS-11 and mixed publishing portions | No current Meta tests; Future Scope reactivation requires separate decision |

No correction marks an OPEN risk Resolved or closes the hard-budget gate. Initial “Conditional Pass” remains historical review context; final Coordinator approval upon applying RV-R4-02 closes R4 Research Checkpoint. Architecture Approval remains not granted.

## 22. Research Limitations

- Consolidation from prior R4 report context and amendment, not a separately available verbatim R4 draft file; source IDs/line ranges/hashes retained from recorded evidence. Some original prose and detailed mapping cells condensed; WC-10 historical taxonomy reconstructed explicitly rather than claimed exact old cell. No newly asserted technical fact on this basis.
- Four Project Sources accessible; authoritative Project Knowledge v1.1 confirmed. R1–R3 historical files unchanged. No renewed research on previously resolved R1–R3 issues.
- E1 official docs and bounded E2 implementation inspection are not proof of installed SDK availability, universal execution coverage, runtime behavior or production readiness. No E3/E4.
- No full Git tree, complete source audit, independent re-fetch of all 32 anchors, release signature/npm tarball or dependency resolution/reproducibility audit. Coordinator spot-check only. Exact retirement release date not independently verified; no silent hash reconstruction.
- Native approval startup call graph untraced in full; persistent records and readback do not prove original continuation. Lobster active-step durability, authorization, token ownership, retention and multi-host behavior unverified.
- Cross-platform runtime packaging, process lifecycle, filesystem/export recovery and OS restart behavior need R5/R6 validation. Native owner-specific mechanisms do not prove end-to-end business durability.
- Provider idempotency, charges, rate limits, exact route/auth, quality and all-path hard-budget admission remain unverified; no paid API calls or benchmarks.
- No shared monetary budget selected; cross-device/multi-user operation ownership, authorization, concurrency, selective sync and offline conflicts unresolved. No conflict algorithm/storage/central authority selected.
- Publication Package is business term only. Domain model, schema, file format, storage, retention, export engine, state machine, exact policy/permission mechanism and UI not decided.
- Manual publication tracking/planning calendar undecided; direct publishing/Meta authentication/automatic analytics Deferred, not tested or resolved.
- All PoC candidates Not started. No architecture/implementation approval and no R5/R6 execution. All validation directions remain research obligations.

## 23. Research Checkpoint & R5/R6 Handoff

### 23.1. Consolidated registry inventory

| Registry | Total | Current / approved | Deferred | Execution or status |
|---|---:|---:|---:|---|
| R4 Findings | 27 | 26 | 1 | E0 12 / E1 8 / E2 7 / E3 0 / E4 0 |
| R4 Technical Risks | 14 | 14 | 0 whole entries | All OPEN; mixed-scope portions Deferred |
| R4 Conclusions | 20 | 20 | Publishing-specific portions only | Research conclusions, not production validation |
| Workflow Capability Entries | 20 | 19 | 1 | Candidate mappings, not fulfilled requirements |
| Recovery Scenarios | 23 | 22 | 1 | 0 executed |
| Package Invariants | 10 | 10 | 0 | Business requirements, mechanism pending |
| RD-R4 research decisions | 3 | 3 approved | 0 | Research direction only |
| Review Corrections | 8 | 8 addressed | 0 | Coordinator accepted; RV-R4-02 minor erratum incorporated |
| Historical PoC Candidates | 13 | 12 | 1 | 0 executed; not independent projects |
| Canonical Source Anchors | 32 | 32 retained | 0 | 16/32 prior Coordinator spot-check; final SC-R4-02/03/04 re-fetch matched (overlap unspecified) |

### 23.2. Architecture gate and open requirements

| Item | Status |
|---|---|
| OpenClaw as Agent Runtime | Approved, inherited |
| Comprehensive Hard Budget Enforcement | Mandatory Architecture Validation Gate OPEN (RD-R3-06; EP-01–07) |
| Durable business lifecycle, exact acceptance/provenance | Unresolved requirement, not additional formal gate |
| Package integrity, retrieval/export interruption recovery | Unresolved requirement |
| Multi-brief isolation and selective sharing/concurrent revisions | Unresolved requirement |
| Native external interfaces, permissions, OS packaging | Unresolved R5/R6 obligations |
| Dedicated workflow engine / core fork | Not justified by current evidence, not selected |
| Meta/remote publishing/automatic analytics | Deferred |
| Architecture Approval | Not granted |

Open questions: lifecycle/operation persistence and ownership; exact accepted artifact identity; stale/revoked authority; safe retry/unknown effect; local vs multi-device coordination; export integrity and retention; hard-budget enforcement across all controlled paths; provider/OS compatibility. No additional formal Architecture Validation Gates created. Owner decisions RD-R4-01–03, PSA-01 and Final Approval Policy do not require re-approval. All other architecture selections pending.

### 23.3. R5 — External Application & Desktop Integration (handoff only)

| Research obligation | Required verification |
|---|---|
| Gateway external client authentication | Supported credential/scope model; no hostile multi-tenant assumption |
| WebSocket/RPC contracts and event subscription | Public versioned interfaces, auth, event order, reconnect/replay, error semantics |
| Session/run lifecycle | Multi-brief association, lifecycle events, cancel/reconnect, late results |
| Native approval interfaces | Pending/resolved records, current authority and live-waiter distinction |
| Background media integration | Producer/completion identity, artifact retrieval, follow-up cost correlation |
| Native Automations/Cron | Authorized planning/production schedules, missed-run semantics and observable status |
| Desktop/Gateway process ownership | Start/stop/supervision, installation/runtime packaging, restart and always-on constraints |
| Creative Workspace and asset retrieval | Versioned artifact previews, manual editing, exact accepted set access |
| Publication Package management | Completion/retrieval, copy caption/download image, correct order/layout/provenance |
| Export integration | Cross-platform file operations, interrupted output/retry/source integrity; no selected engine |
| Windows/macOS/Ubuntu | OS-specific process and file constraints, supported packaging |
| Selective collaboration | Shared deliverable consistency, permissions, offline/concurrent revision and partial sync |
| Local-first data portability | Backup/import/export implications, private/shared distinction |

No mandatory Meta OAuth/Graph API, token broker, App Review or remote publishing research. Manual calendar/tracking not decided. R5 research has not started; this is not a task list for implementation.

### 23.4. R6 — Production Readiness (handoff only)

| Research obligation | Required verification |
|---|---|
| Runtime/plugin security, tool policy enforcement | Public SDK trust, missing-policy paths, least privilege, no sandbox bypass |
| Credential isolation and egress | BYOK secret protection, nested invocation env, cloud/local scope |
| Acceptance security and provenance | Human vs AI completion, exact version, stale/revoked grants, recovery |
| Package integrity and content quality | Correct accepted set/critical gates, no silent source mutation |
| Data privacy and sharing permissions | Private history/credential isolation, authorized share payload |
| Collaboration consistency | Multi-device operation ownership, partial sync, concurrent/offline revisions |
| Cross-platform reliability, backup/recovery | Host restart, missing/corrupt assets, interrupted export and retry |
| Upgrade/migration | Baseline compatibility, retained state and artifacts, no legacy APIs |
| Observability | Correlation and uncertainty across runtime/business/acceptance/export/cost |
| Dependency licensing | Actual OpenClaw/Lobster/providers/models/redistribution, not manifest-only claim |
| Comprehensive Hard Budget Enforcement | EP-01–07, pre-admission, reservations, unknown cost, concurrency/retry/fallback/recovery/reconciliation |
| Deployment constraints | Local runtime, always-on requirement if needed, no chosen sync authority |
| Quality validation | R3 approved benchmark methodology/gates; parameter/budget approval still pending |

Meta production publishing/App Review/OAuth/remote receipts/duplicate remote publishing/automatic analytics moved to Future Scope. Provider OAuth/credential entitlement and licensing remain current where relevant to actual AI routes; distinguish from deferred Meta OAuth.

### 23.5. Stop condition

Document Version 1.0 incorporates the sole remaining minor technical erratum RV-R4-02. Under the Project Coordinator’s final approval, **R4 Research Checkpoint is Approved**. This is research closure, not Architecture Approval, PoC Execution Approval or Implementation Approval. Subsequent R5/R6 research, gap analysis, PoC Execution Plan and approved validation precede Architecture Proposal and implementation. No additional decision required from Project Owner solely to restate already approved scope/policy/directions.

**Final status: Research Checkpoint Approved. Architecture Approval not granted. Comprehensive Hard Budget Enforcement OPEN. PoC Execution not started. Implementation not started. R5/R6 not started.**
