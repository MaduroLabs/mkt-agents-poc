# R6 — Production Readiness, Security & Operational Reliability

## 1. Document Metadata & Research Status

| Field | Value |
|---|---|
| Document | `06_R6_PRODUCTION_READINESS.md` |
| Document Version | 1.0 |
| Project | MKT Agents |
| Research area | R6/6 — Production Readiness, Security & Operational Reliability |
| Consolidation date | 2026-11-27 |
| Project Knowledge | v1.1 (unchanged) |
| Product Baseline | PRD v0.2 + Approved R5/R6 Product Policies |
| Previous checkpoints | R1–R5 Approved |
| Scope Amendment | PSA-01 Approved |
| OpenClaw version/tag | `2026.11.10` / `v2026.11.10` |
| Immutable commit | `6ea542fd97e2876aa4c871ccc494ed5419a03c5c` |
| Lobster dependency | `@clawdbot/lobster@2026.10.1` |
| Lobster immutable commit | `85307ff538c0052f989f50c1c94f2ea7f199971a` |
| R6 Technical Research | PASS |
| RD-R6-01–05 | Approved |
| R6-01/02 Risk Additions | Accepted |
| Missed Schedule Default | Ask, only for explicitly configured scheduled operations |
| Review corrections | RV-R6-01–07 accepted |
| Research Status | Research Checkpoint Approved |
| Architecture Approval | Not granted (OpenClaw runtime decision inherited) |
| Technology Stack Selection | Pending |
| Hard Budget Validation Gate | OPEN |
| PoC Execution | Not started |
| Implementation | Not started |
| Capability & Gap Analysis | Not started |

**Authority:** research record, not ADR, Technical Design, implementation specification, or PoC Execution Plan. Owner approval of policies is not architecture approval, checkpoint closure, or runtime validation.

**Provenance:** consolidation of R6 Draft 0.1 in the conversation, six local Project Sources and Final Owner Approval / Coordinator corrections RV-R6-01–07. Coordinator reports independently re-fetching 10 implementation anchors and two license anchors; all 12 Git-reported blob SHAs match. No new source inspection, official-document retrieval, PoC or paid benchmark in this consolidation. Historical R6 official-document observations and limitations are retained as reported, not independently reverified. All six local source files were accessible; no changes to them. Older R2/R3/R5 metadata does not override confirmed checkpoint closure. Section references use canonical historical documents, not re-numbered IDs.

## 2. Executive Summary

- OpenClaw provides agent execution, Gateway auth and device pairing, tools/plugins, native approval, shutdown coordination, runtime persistence and observability primitives. These are not a complete business authorization or production platform.
- Direct HTTP `/tools/invoke` reaches the common before-tool hook and enforces a blocked result in the inspected branch; missing policy, default approval mode, nested effects and provider-level dispatch remain unverified (R6-F04).
- Gateway root admission, pending-owner continuations, rootless exceptions, shutdown settlement and physical provider attempts are distinct. Native shutdown cannot prove cessation of remote effects or zero charges (R6-F12/14).
- Hard Budget Enforcement remains the inherited mandatory Architecture Validation Gate, OPEN across EP-01–07. Neither rate limits nor post-dispatch usage establish pre-dispatch monetary control.
- Mandatory Account, operation-sensitive authenticated offline access, account-safe logout, Safe Stop, Ask for missed explicitly scheduled operations, and restricted cost visibility are approved product policies. Their implementation remains pending.
- Publication Package integrity, exact accepted versions, human versus authorized AI acceptance, original bytes, private/shared boundaries, and content quality remain application-level obligations.
- OpenClaw/Lobster pinned MIT license texts match Coordinator verification. Distribution of actual packages, native dependencies, models, fonts, third-party assets and provider OAuth routes is not cleared by those texts.
- No demonstrated need to fork Core. No production-ready FR/NFR or new E3/E4 evidence. Preserve 13 historical PoCs (12 Current, one Deferred); no execution or new IDs.

## 3. Research Baseline & Evidence Policy

| Project Source | Authority |
|---|---|
| `00_PROJECT_KNOWLEDGE.md` v1.1 | PRD v0.2, PSA-01, Final Approval Policy, FR/NFR |
| `01_R1_CORE_ARCHITECTURE.md` | Runtime/session/trust boundary, original evidence |
| `02_R2_EXTENSIBILITY.md` | Skills/tools/plugins/hooks, Trusted Tool Policy, approval, SDK |
| `03_R3_AI_MULTIMODAL.md` | EP-01–07, provider/quality/cost evidence, RD-R3-01–07 |
| `04_R4_WORKFLOW_DURABILITY.md` | RD-R4-01–03, PKG-01–10, RS-01–23, durable lifecycle |
| `05_R5_DESKTOP_INTEGRATION.md` | RD-R5-01–09, Gateway/desktop, §24.3 R6 obligations |
| R6 Owner Approval / Coordinator review | R6 policies and correction precedence |

Evidence levels: E0 hypothesis/proposal/gap; E1 official documentary evidence (including pinned license/docs, versioned standards and provider terms within scope); E2 version-pinned implementation source limited to inspected contract/branch/callers; E3 executed PoC; E4 integrated environment evidence. FACT is bounded by verified scope, HYPOTHESIS is inference/gap, PROPOSAL is a candidate, APPROVED DECISION is explicit owner authority. Approval/hash matching does not promote evidence. Source declaration, public contract, implementation coverage, published package, installation and actual production readiness are different claims.

Taxonomy N/C/S/T/P/I/D/L/Pending = Native/Configuration/Skill/Tool/Plugin/Integration/Custom Development/Limitation/insufficient verification. Scope Current/Deferred/Partially Deferred is independent. Readiness NC/IH/VP/MU/DEF is independent (see §19). Native primitives do not imply fulfillment of an entire requirement.

Scope overlay: static images; Facebook is target channel only. Direct/scheduled publishing, Graph API, Meta OAuth/Page Tokens/App Review, remote publication receipts/reconciliation/duplicate posting and automatic Facebook analytics are Deferred, not Resolved. User-provided feedback and optional research/planning/production automation remain Current. Legacy Task Flow/shared Tasks APIs excluded by RD-R4-01; no direct database access, legacy facade or fork. OpenClaw is approved runtime; no further technology selection.

## 4. Approved Product Policies

Inherited RD-R3-01–07, RD-R4-01–03, RD-R5-01–09 retain their stated bounds. Final human approval default; authorized Full-auto acceptance only if exact scope, current authority, budget and all applicable quality gates valid. Distinguish human-approved and AI-completed. Persistent Knowledge always requires explicit human confirmation. Mandatory Account (RD-R5-08) requires sign-in, no guest; does not imply centralized AI, shared keys, full cloud storage or online reauthentication for every local operation. Safe Stop (RD-R5-09) freezes new production on app close; preserves progress, approvals/provenance, execution references, counters, settled cost, reservations/unknown charges; reopens with reconciliation and revalidation; no default background production.


### RD-R6-01 — Product Threat Model Boundary

APPROVED.

Security guarantees áp dụng cho authorized operations trong application-managed environment.

MKT Agents phải bảo vệ trước:

- Unauthorized account access.
- Cross-account và cross-workspace data leakage.
- Untrusted research content, uploaded references và model outputs.
- Indirect prompt injection.
- Accidental hoặc unauthorized privilege escalation.
- Unauthorized tool/provider dispatch.
- Credential leakage.
- Mandatory policy bypass.
- Unintended spending.
- Artifact tampering và supply-chain compromise.

Không cam kết chống tuyệt đối một chủ máy hoặc OS administrator chủ động:

- Sửa application source hoặc binary.
- Can thiệp runtime/process memory.
- Thay đổi application-managed execution environment.
- Sử dụng BYOK credentials bên ngoài MKT Agents.

Giới hạn threat model không làm giảm nghĩa vụ bảo vệ trước untrusted renderer, third-party local processes, compromised dependencies hoặc unauthorized members.

Comprehensive Hard Budget Enforcement tiếp tục áp dụng đối với các hoạt động do MKT Agents kiểm soát.

### RD-R6-02 — Authenticated Offline Access

APPROVED.

Áp dụng operation-sensitive offline authorization làm approved policy direction.

Mandatory Account vẫn bắt buộc. Không cung cấp anonymous/guest mode.

Cho phép thiết kế authenticated local access sau khi người dùng đã đăng nhập hợp lệ, tùy theo operation và applicable authority.

Phân biệt:

- Private local draft access.
- Private local editing.
- Completed personal package retrieval/export.
- Local AI inference.
- Cached shared knowledge access.
- Offline shared deliverable revisions.
- Shared Persistent Knowledge updates.
- Final acceptance of shared deliverables.
- Shared synchronization.
- Workspace permission changes.

Các operation có quyền hợp lệ và không phụ thuộc current remote authority có thể là offline candidates.

Shared hoặc privileged operations phải bị hạn chế nếu không xác định được applicable authority.

Offline edits không mặc định được commit lên shared workspace.

Revalidate current permissions và version conflicts khi reconnect.

Persistent Knowledge writes vẫn yêu cầu explicit human confirmation.

Không cam kết immediate server-side revocation trên thiết bị hoàn toàn offline.

Chưa chốt:

- Offline authorization duration.
- Session/token expiry.
- Identity provider.
- Authentication protocol.
- Credential format.
- Authorization cache mechanism.
- Exact operation-specific offline permissions.

### RD-R6-03 — Logout & Local Data Ownership

APPROVED.

Logout phải ngăn account đã logout tiếp tục protected business execution.

Không tự động xóa:

- Private production history.
- Existing briefs.
- Completed artifacts.
- Publication Packages.
- Acceptance provenance.
- Outstanding reservations.
- Unknown cost liabilities.

Khi account khác đăng nhập trên cùng thiết bị:

- Không truy cập nhầm private data.
- Không sử dụng nhầm provider credentials.
- Không tiếp quản trái quyền existing agent sessions.
- Không tiếp tục pending approvals hoặc automation của account trước.
- Không nhận nhầm late background results.
- Không reset hoặc chuyển sai cost liabilities.

Phân biệt ngăn production dispatch mới với settlement/reconciliation của operation đã được dispatch.

Re-login có thể khôi phục dữ liệu và unresolved work theo applicable authority.

Không mặc định logout phải xóa dữ liệu hoặc hủy toàn bộ provider requests.

Retention, encryption, unlock mechanism, user-controlled deletion và exact re-login behavior vẫn Pending.

### RD-R6-04 — Missed Scheduled Execution Policy

APPROVED.

Default behavior: ASK.

Project Owner đã làm rõ rằng lịch sản xuất không phải workflow chính của MKT Agents.

Phân biệt:

1. Weekly Content Planning: lập kế hoạch và tạo danh sách content briefs.
2. Production Automation: AI tự thực hiện các công đoạn sau khi nhận authorized instruction.
3. Scheduled Execution: tự bắt đầu một operation tại thời điểm do người dùng cấu hình trước.

Weekly Content Planning không mặc định là scheduled execution.

Full-auto Mode không mặc định là scheduled execution.

Người dùng có thể chủ động bắt đầu workflow tại bất kỳ thời điểm nào phù hợp.

RD-R6-04 chỉ áp dụng nếu người dùng đã chủ động cấu hình một scheduled research, planning hoặc production operation.

Nếu scheduled operation bị bỏ lỡ do app close, machine off hoặc runtime unavailable:

- Không tự động catch up chỉ vì app vừa được mở lại.
- Hỏi người dùng có muốn thực hiện operation đã bỏ lỡ hay không.
- Kiểm tra lại time validity.
- Kiểm tra lại brief/product/channel scope.
- Kiểm tra duplicate operation state.
- Kiểm tra current authorization.
- Kiểm tra current budget.
- Chỉ dispatch nếu applicable requirements được đáp ứng.

Không được hiểu việc xác nhận chạy lại là quyền bỏ qua security, quality hoặc budget controls.

Không mặc định:

- Người dùng phải tạo lịch sản xuất.
- Mọi brief phải có schedule.
- Weekly brainstorm phải tự động bắt đầu.
- Full-auto phải chạy theo lịch.
- Cron là mandatory dependency.
- Scheduled execution phải được đưa vào milestone đầu tiên.
- Gateway phải tiếp tục chạy khi app đã đóng.
- Sync Server phải thực hiện AI production thay người dùng.

OpenClaw Automations/Cron tiếp tục là optional native candidate.

Exact scheduling UI, implementation priority và future configurable catch-up behavior chưa được quyết định.

Giữ requirement scheduling hiện có trong Project Knowledge như một khả năng tùy chọn. Không tự loại bỏ hoàn toàn khỏi product scope.

Direct Facebook publishing và scheduled publishing vẫn Deferred theo PSA-01.

### RD-R6-05 — Collaboration Privacy & Cost Visibility

APPROVED.

Cost history visibility là business permission riêng.

Mặc định người dùng chỉ được xem detailed AI spending và provider usage thuộc phạm vi được cấp quyền của mình.

Không mặc định chia sẻ giữa workspace members:

- Detailed personal AI costs.
- Private provider attempts.
- Private production history.
- Provider account metadata.
- Provider API keys.
- Provider OAuth credentials.

API keys không được chia sẻ hoặc đồng bộ giữa các thành viên.

Shared aggregate cost reporting có thể được xem xét sau nếu có authorized business requirement.

Không mặc định:

- Shared monetary budget.
- Centralized billing.
- Company-wide provider account.
- Centralized credential custody.


## 5. Production Threat Model

R6-F01 (E0, hypothesis; policy boundary approved separately in RD-R6-01). Protect account, device/bootstrap credentials, provider keys/OAuth, scoped product/brand knowledge, private history and assets, authorization grants, cost liabilities, accepted artifacts, package provenance and runtime supply chain. Host administrator tampering outside guarantee is not an excuse to trust all local processes or renderers.

| Authority | Controls | Does not imply |
|---|---|---|
| Gateway operator | Runtime RPC, tool/config operations | Company membership or business approval |
| Device identity | Gateway authentication/negotiated scopes | Business object access |
| MKT Agents account | Authenticated business identity | Universal workspace access |
| Workspace membership/business object authority | Scoped knowledge, brief, assets, deliverables | Provider credential ownership |
| Provider credential authority | Authorized provider access | Unlimited spend or accepted content |

Threat actors include authorized but limited members, untrusted model outputs, research websites and references, compromised renderer, third-party local processes, trusted plugin code and compromised dependencies, external provider, and host owner (bounded by RD-R6-01). Logical boundaries: untrusted content → presentation → privileged operations → Gateway → agent/tool/plugin → provider. Account/sync and local data/backup/export are separate. No selected process topology.

## 6. Runtime & Extension Security

### 6.1. Gateway and effective authority (R6-F02/F03)

FACT E1: documented trusted-operator model, not hostile multi-tenant security boundary. Workspace/session/agent separation and sessionKey routing do not establish authorization or filesystem sandbox (R1-F10/11, D-R6-01/03/04). Loopback reduces exposure but is not proof of local-process trust. Validate foreign runtime/port collision, local credential theft, browser origin, unauthorized pairing, stale tokens and scope changes.

FACT E2: SC-R6-03/04/05/07 inspect authentication state/rejection, selected paired-device scope upgrade recheck, request method/profile/startup admission, current HTTP authority. R5 describes v4 challenge-bound device authentication; operator scope declarations (`operator.read/write`, session scopes, approvals, pairing, cron, admin) not complete effective authority. Named role/profile and owner-specific checks remain path-dependent. No blanket revocation claim; exact signature, pairing exceptions, all method/transport paths pending. Custom Gateway RPC (R2-F13) needs business authorization, input validation and side-effect guards independently of registered scope.

### 6.2. Direct HTTP policy coverage (R6-F04; RV-R6-02)

FACT E2, SC-R6-01 51–155 and SC-R6-02 selected 317–551, 556–610. HTTP shared-secret bearer has full operator semantics (not narrower per-request scope; D-R6-02). Inspected chain: HTTP authentication → current-authority revalidation → `invokeGatewayTool` → session/tool authorization and resolution → `runBeforeToolCallHook` → blocked-result check → current invocation authority assertion → `createGatewayToolPolicyAssertion` → `runWithSessionMcpToolCallAuthority` → `tool.execute`. Blocked result prevents execution in inspected branch; MCP authority callback applies to relevant direct invocation branch.

HTTP caller does not explicitly pass `approvalMode` to `invokeGatewayTool`; shared invocation forwards `params.approvalMode` to the hook. Exact default approval behavior Pending, not assumed identical to other harnesses. Distinguish hook entry, required registration, actual evaluator execution, blocked-result enforcement, missing/disabled policy, approval mode, nested side effects, and physical provider dispatch. Common hook is not complete mandatory enforcement. POC-R1-06, POC-R2-02/03 extended.

### 6.3. Policy and extension coverage (R6-F05/F06)

R2 inherited E2: Trusted Tool Policy gated registration, ordered trusted policies before ordinary hooks, blocked exceptions in inspected branches; missing registry may allow execution and ordinary hooks may fail-open. Tool visibility/skill eligibility not authority. Hook contract existence does not prove path coverage or installed registry. Native plugins are host-trusted code, not agent-sandboxed. Mandatory policy absence, timeout/hung evaluator, unload/reload, stale context/authority and mutated approved args require negative tests. R6-F06 E0: mandatory operation must refuse if enforcement unavailable; no plugin architecture chosen.

| Surface | Native candidate / verified scope | Remaining verification |
|---|---|---|
| Main run | before_agent_run, E2 runner contract | Caller coverage, physical dispatch |
| Model | before_model_resolve, E2 override/merge | Effective route, internal fallback/retry |
| Context | before_prompt_build, E2 contract/merge | Resolver failure/timeout, harness, egress |
| Ordinary tool | Trusted Tool Policy/hooks E2 inspected chain | Registry, evaluator, failure/approval semantics |
| Direct HTTP | SC-R6-01/02 E2 caller | Default approval, missing policy, inner effects |
| Custom RPC | R2-F13/R6-F03 E2 registration/router | Business objects and direct side effects |
| Nested tools/Code Mode/MCP | Partial E2; direct MCP authority callback | Inner dispatch, transport and external effects |
| Sub-agents | R3-F05 E2 selection/spawn branches | Child context and cost, authority |
| Scheduled operations | R4-F16–18 E1/E2 | Optional explicit schedule, Ask, fresh authority |
| Resumed work | R4 recovery primitives E1/E2 | Consumed approval/current scope/duplicate risk |
| Background completion | R3-F15/R4-F12 E2 selected | Producer/consumer, new inference admission |
| Plugin-direct provider / host command | SDK and sandbox/exec candidates E1/E2 partial | Independent side effects, subprocess/egress |

| Policy failure | Evidence | Required outcome (validation pending) |
|---|---|---|
| Trusted evaluator exception | R2 E2 blocked branches | Deny dependent operation |
| Ordinary hook exception | R2 E2 fail-open defaults in inspected runner | Mandatory guard cannot be weakened |
| Missing/disabled/unloaded policy | R2 E2 registration/missing-registry branches | Detect and refuse mandatory operations |
| Hung evaluator | Universal timeout not established | Bounded failure, no unauthorized dispatch |
| Stale resolver output | E0 threat | No product-dependent dispatch with invalid context |
| Rewritten args/mutable referenced asset | R2 E2 comparison/approval branches | Revalidate exact authorized operation/version |
| Late continuation/revocation | Partial E2 | No unauthorized new inference |

### 6.4. Sandbox, indirect injection and supply chain (R6-F07)

Tool sandbox, allowlists, elevated and host execution are distinct (D-R6-03/04); Gateway/plugin host not sandboxed by tool boundary. Lobster embedded runner uses process.env, optional and disabled in sandboxed tool context (R4 §7); nested openclaw.invoke, subprocesses, resume token ownership and secrets require verification. Do not disable required sandbox or expand environment permissions to accommodate Lobster.

Treat research/reference/model outputs as data, not authority; never expand filesystem access, knowledge writes, prompt scope, budget or cloud egress based on untrusted instructions. Local-only means actual route and no unauthorized egress, not endpoint label. Test shell/browser/alternate plugin paths. Source lockfile is not exact installed distribution; dependency provenance, plugin manifest, actual resolved dependencies/native binaries, installer/update authenticity and patch compatibility are obligations (D-R6-09 E1, R6-01). No exploitation performed.

## 7. Credential & Secret Management

R6-F08 FACT E2: SC-R6-08 selected secret runtime preparation, admitted auth stores, assignment resolution, snapshots, activation/current-revision branches. D-R6-05–07 documentary support: auth profiles, SecretRef surfaces and refresh semantics; SecretRef is not universal plaintext removal, vault or plugin isolation. Last-known-good/degraded credential behavior requires exact baseline verification. R6-F09 E0: OS stores and native references may complement each other; no selected custody design.

| Credential | Owner / boundary |
|---|---|
| Business session/token, device binding | Account/device authority; mechanism Pending |
| Gateway bootstrap and paired-device key/token | Local runtime/client; no default renderer access |
| Provider API key/OAuth | Individual provider account; never share/sync among members |
| Temporary artifact download grant | Runtime scope/expiry; not durable asset identity |
| Lobster resume token | Sensitive capability; not business authorization |

Rotation of user configuration, activation of runtime snapshot and provider revocation are different events. Validate rotation while main/background calls run, fallback selecting old profile, failed reload, OAuth refresh/entitlement/account change, logout/relogin, late provider charge. Preserve reservations until evidence supports settlement. No credential change implies cancellation or zero charge.

| Candidate | Advantage | Unresolved |
|---|---|---|
| Native auth store | Provider integration | Exact storage protection, scope, backup |
| Windows Credential Manager/DPAPI | OS mechanisms | Same-user access; Credential Locker roaming differs (D-R6-18/19) |
| macOS Keychain | OS-managed secrets | Lock/access/account mapping (D-R6-20) |
| Linux Secret Service | Desktop secret interface | Availability/locked collections/distro (D-R6-21) |
| Application encrypted store | Cross-platform control candidate | Key custody/unlock/restore complexity |
| SecretRef bridge | Supported runtime lookup candidate | Exact field support, materialized exposure |

Validate no raw secrets in prompts, renderer, diagnostic exports, logs, unintended plugin/subprocess environment, shared payloads, package export and backup. Runtime backup may contain sensitive state; separate business backup and verify exclusions. No vault/encryption/adapter selected.

## 8. Mandatory Account & Offline Authorization

R6-F10 E0 authentication candidates: managed IdP (less infrastructure, external dependency), self-hosted IdP (control, maintenance), custom account service (flexibility, security/recovery burden), enterprise federation (fit for some organizations, integration complexity). RFC 8252 (D-R6-17) is E1 native OAuth guidance (external browser/PKCE), not selected protocol. Mandatory Account is independent of provider authentication and Gateway pairing. First launch without prior valid authentication cannot enter guest production; failed auth, unavailable sync server and runtime-not-ready are separate states. Order of onboarding/provisioning not selected.

R6-F11 E0 limitation: fully disconnected device cannot observe immediate server-side revocation. RD-R6-02 approved operation-sensitive approach, not exact permissions. Strict online checks reduce offline availability; cached grants improve usability with stale risk; operation-sensitive classification balances those trade-offs.

| Operation | Candidate authority treatment (exact policy Pending) |
|---|---|
| First-ever login | Online valid authentication; no guest |
| Own private draft read/edit, personal package retrieval/export | Authenticated local access candidate if authority valid |
| Local inference | Valid operation scope/budget and actual local-only route |
| Cloud inference | Authorized provider and connectivity; not assumed available offline |
| Cached shared knowledge | Scope/freshness restrictions pending |
| Offline shared revision | Candidate draft; no automatic shared commit |
| Persistent shared knowledge write | Explicit human confirmation + applicable current authority |
| Shared final acceptance | Restrict if current applicable authority unavailable |
| Shared sync | Revalidate permission/version/conflicts on reconnect |
| Workspace permission changes | Server-authoritative candidate, not unrestricted offline |

RD-R6-03: logout stops protected production; settlement/reconciliation separately authorized. Preserve private data, provenance and cost liabilities; no forced deletion or blanket provider cancellation. Account B cannot inherit A's sessions, credentials, pending approval, automation, late result or liabilities. Re-login can reconcile authorized work. Offline duration, token/session expiration, device auth, identity provider, cache, retention, encryption, deletion/unlock and exact permissions Pending.

## 9. Comprehensive Hard Budget Enforcement

Inherited mandatory Architecture Validation Gate — OPEN (RD-R3-06; R2-F11/R3-F16/R4-F22/R5-F23). Applies to operations MKT Agents controls, including all seven EP paths and nested/retry/fallback/completion dispatch. No E3/E4. Cost tracking is not admission.

Estimated = predicted; reported = runtime/provider observation; settled = confirmed by applicable accounting semantics; reserved = conservative maximum authorized outstanding exposure; unknown = outcome or charge unresolved; available = safely spendable remainder. Missing usage is not zero.

Admission invariant (conceptual, not schema):

`Settled cost + outstanding reservations + unreserved unknown liabilities + conservative upper bound of new operation <= authorized budget`

Do not double-count unknown liabilities already reserved. Preserve liabilities through cancellation, logout, close, crash, recovery; release only with adequate evidence. Example: budget $1, settled $0.60, outstanding reservation $0.25, new $0.25 => potential $1.10; reject new admission. Concurrent admission must be safe for applicable budget scope. Unknown pricing/charges, taxes or provider-specific overage semantics must not be silently treated as zero. Conservative upper bound must be proved for the whole admitted operation or for each physical attempt before dispatch. No shared monetary budget by default.

### 9.1. Budget Enforcement Coverage Matrix

Inherited R3 §5, R4/R5; all rows partial E2 native branch evidence only, zero fully covered. PoC references are full IDs in §22.

| EP / execution path | Dispatch boundary | Native admission candidate | Effective route | Cost visibility | Retry/fallback | Concurrency | Safe Stop/recovery | Coverage limitation / remaining validation | Evidence | Related PoC |
|---|---|---|---|---|---|---|---|---|---|---|
| EP-01 Main Agent LLM | Each inference iteration/attempt | Run/model hooks, operator policy | Harness/resolved provider/profile/fallback | Token usage/diagnostic estimates | Iterations, internal retries, fallback | Concurrent sessions | Interruption/unknown liability | All physical attempts or whole-operation bound | Inherited E2 partial | POC-R2-03, POC-R1-05 |
| EP-02 Sub-agent LLM | Each child inference | Spawn policy/child restrictions | Child/inherited model/profile | Child usage attribution | Child fallback/nesting | Parallel children | Parent/child separate outcome | Atomic reservations, delegation and nested calls | Inherited E2 partial | POC-R2-03, POC-R1-04 |
| EP-03 Vision Model | Main later inference or delegated provider | Image tool/model policy | Main route vs separate image model fallback | Image input and delegated usage | Delegated fallback plus later inference | Parallel reviews | Preserve image/output and charges | Both branches, actual image billing | Inherited E2 partial | POC-R2-03/05 |
| EP-04 Image Generation | Each provider attempt/output | image_generate policy/candidate selection | API key/OAuth/local adapter | Provider metadata | Outer fallback, internal retries/count | Multiple generations | Detached producer, late result | Actual billed attempts, price bound, route | Inherited E2 partial | POC-R2-03/05 |
| EP-05 Image Editing | Each edit/regeneration attempt | Image policy/capability checks | Reference/edit route | Provider-specific usage | Internal retry/fallback/regeneration | Multiple revisions | Exact source, late asset/unknown charge | All attempts and edit semantics | Inherited E2 partial | POC-R2-03/05 |
| EP-06 Isolated LLM Task | Completion owner dispatch | Plugin model/profile/tool checks | Isolated provider/profile | Diagnostic usage, optional cost | Owner retries, invalid schema after charge | Isolated completions | Preserve charge despite parse failure | Advisory caps and actual owner attempts | Inherited E2 partial | POC-R2-03/04 |
| EP-07 Background Completion | New consumer inference/review/regeneration | Completion source and run admission | Requester/continuation LLM/media/vision | Separate producer/consumer usage | Delivery retry not necessarily inference retry | Late/multiple completions | Freeze new work; reconcile existing | Independently admit any follow-up inference | Inherited E2 partial | POC-R2-03, POC-R1-05 |

Native vision may attach image blocks for later main inference or separately call delegated vision. Image outer explicit model override does not guarantee no provider-internal retries (Codex Responses model retry/count branches). llm-task schema validation is after inference and advisory maxTokens not proven hard bound. Completion may cause further inference. Scheduled execution, only if configured, must revalidate on actual dispatch; approval is not reservation. Effective credential/account route, permitted cloud egress, rate/quota/monetary semantics and actual usage reconciliation are separate.

### 9.2. Native admission versus monetary admission (R6-F12; RV-R6-03)

SC-R6-06 E2: root work admission, nested/admitted work, pending-owner continuation, rootless request exceptions, shutdown-related rejection and control-plane write rate limit. Rate limit constrains request frequency, not financial exposure. Root admission freeze does not prove all new inference/provider attempts stop: admitted work and allowed continuations/exception paths may remain. Distinguish settlement from new billable work, and test all physical paths. No inference admission inferred solely from Gateway admission.

### 9.3. Candidate mechanisms (R6-F13, E0)

| Candidate | Advantage | Limitation |
|---|---|---|
| Run admission | Simple outer entry | Requires proven bound for all inner work |
| Trusted Tool Policy | Pre-tool guard | Not all model/provider attempts |
| Model/provider restrictions | Narrow routes | No monetary cap by itself |
| Provider SDK/adapter integration | Potential physical attempt control | Hidden retries/contract compatibility |
| Bounded compound operation | Reserve worst-case exposure | Need provable ceilings |
| Provider proxy | Central admission candidate | OAuth/local/custom routes, infrastructure |
| Provider-native quotas | Additional guard | Not necessarily brief-level monetary cap |
| Restricted supported-route set | Exclude uncontrolled paths | Cannot silently drop mandatory capabilities |

No proxy, ledger, billing service, centralized budget, database or fork selected. Subscription entitlement/credits/quota/overage differ from API billing and local compute. Route-specific terms, effective account and price ceiling required. Outside-app BYOK spend not controlled. Gate closure requires E3/E4 suitable validation of all required routes, admission or conservative bound, concurrent reservations, fallback/retries, unknown liabilities, Safe Stop/recovery and usage reconciliation. If required route cannot be bounded, retain blocker; never downgrade to soft alert.

## 10. Safe Stop, Recovery & Optional Scheduling

R6-F14 FACT E2 SC-R6-09/10: capture owned active session work, attempt restart-marker persistence, begin sub-agent retirement, signal cancellation, collect settlement, dispose services/HTTP/artifact download state. Failure/timeout branches exist; no remote cancellation, billing or business preservation guarantee. R6-F15 E0 business invariants: stop admission of new production; preserve artifacts, checkpoint, approval and execution IDs, review/retry counters and liabilities; request supported shutdown; record confirmed and unknown outcomes; on reopen authenticate/reconcile and revalidate current authority/budget. No fixed timeout, supervisor or auto-resume strategy. Original run resume not guaranteed.

Distinguish admission freeze, cancellation request, confirmed termination, remote outcome, business checkpoint and authorized continuation. Settlement/reconciliation (receiving already-produced output, recording usage/approval or persisting results) differs from fresh inference (review, regeneration, retry, caption, new sub-agent). Pending-work continuation is not blanket authorization for inference; rootless/nested exceptions must be tested. Normal close, force kill, OS shutdown, sleep, network loss, restart and logout differ; force kill may skip handlers. Machine off cannot execute local AI.

RD-R6-04: weekly planning creates brief backlog, production automation follows authorized instruction, scheduled execution is optional time-triggered operation. Neither weekly planning nor Full-auto implies schedule. Default Ask only if explicit schedule missed: ask user, revalidate time/scope/duplicate state/current authority/current budget before dispatch. No automatic catch-up, no default background production after close. Cron optional; no first-milestone scheduling requirement. Facebook scheduled publishing Deferred. Exact UI, priority and configurable catch-up Pending.

## 11. Data Integrity, Backup & Portability

R6-F16 FACT E1 D-R6-10–12: documented runtime backup/verification/restore and migration guidance, not verified baseline inventory. Runtime backup, MKT business backup, selective sync and Publication Package export are independent operations. Archive integrity does not establish trusted provenance; do not assume runtime backup contains accepted packages, business cost liabilities, external assets or suitable credential exclusions.

R6-F17 FACT E1 D-R6-08 documented secure-file primitives; application-wide file enforcement E0. Temporary URLs expire; preview rendition differs from original bytes; exact accepted version and package reference are business identities. Native artifact retrieval R5-F07 does not prove long-term bytes availability. Candidate checks: content hash, size/actual type, scoped identity, atomic writes and restore validation (not storage design). Failure tests: disk full, partial writes, corruption/missing original, interrupted export/import, permissions/path traversal, symlink/hardlink/reparse point, concurrent replacement, backup unauthorized access. Never substitute preview for missing original; incomplete output not success; no mutation of accepted artifacts or regenerate for export.

### 11.1. PKG-01–10 retained invariants


| ID | Inherited invariant (R4 §11.2) | R6 validation addition |
|---|---|---|
| PKG-01 | Contains exact accepted artifact set under applicable policy; preserve human vs authorized AI acceptance and prevent completion on failed critical gates | Exact acceptance, critical gates |
| PKG-02 | Caption/images/context association belongs to correct brief/product/channel and valid scope | Reject cross-account/brief/product/channel |
| PKG-03 | Preserve accepted image order; changes follow revision/acceptance policy | Ordering across restore/export |
| PKG-04 | Preserve accepted social layout; changes revalidate affected checkpoints | Layout across restore/export |
| PKG-05 | Valid completed package and acceptance provenance remain retrievable after restart/recovery | Verify original bytes/provenance after restart |
| PKG-06 | Export does not mutate source package/artifacts; retrieval/export do not trigger unintended inference | No mutation/unintended inference |
| PKG-07 | Interrupted/incomplete output not falsely successful; safe recovery/retry without loss of completed package | Disk-full/partial output retry |
| PKG-08 | Share only authorized deliverable content and necessary provenance; private chat/prompts/feedback/credentials not shared by default | Inspect shared/export payloads |
| PKG-09 | Revision preserves historical completed version, revalidates affected acceptance; stale or revoked grant not reused; later human approval binds exact version | Preserve historical accepted version; revalidate |
| PKG-10 | Package completion/export/sharing does not establish Facebook publication | No remote publication inference |


Verify backup restore in clean environment, compatible data versions, exact assets/provenance, ownership, unknown liabilities, missing/corrupt backups and consistency between runtime/business data. No selected storage engine/database/format/retention.

## 12. Collaboration Security & Consistency

R6-F18 E0: selective synchronization needs business version/authorization semantics. Shared Brand/Product Knowledge and authorized deliverables plus necessary provenance; private chat, prompts, feedback, private references/assets, local model config and provider credentials excluded by default. RD-R6-05 detailed cost/provider usage only within authorized scope; aggregate reporting future candidate, no centralized billing/shared budget/key custody. Verify export/sync/cloud egress separately; membership does not authorize sending all shared data to arbitrary cloud routes. Local endpoints may relay cloud inference.

Partial synchronization: metadata may arrive before image bytes; cannot claim locally retrievable complete package if mandatory assets absent. Concurrent revisions from same accepted package preserve original, detect conflict, revalidate affected acceptance and current permissions. No automatic last-writer-wins, merge acceptance, cross-account credential reuse. Local process, same-host and cross-device coordination are different; native session queues and Lobster locks do not establish distributed coordination. Offline revisions not automatically committed; reconnect revalidates. No CRDT, distributed lock, sync protocol or centralized workflow engine chosen.

## 13. Desktop Security & Cross-platform Reliability

R6-F19 FACT E1 D-R6-15/16 framework mechanisms; comparison E0. Electron: renderer sandbox/context isolation, privileged main/preload/IPC. Tauri: host commands/capabilities/scopes over OS WebView. Both require input/sender/authority validation, constrained IPC, external navigation handling, safe rendering and secrets held away from untrusted renderer. Neither framework selected. XSS/Markdown/HTML, SVG active content, media parser bugs, malformed/large attachment, filesystem escape, arbitrary shell, admin RPC and budget/acceptance mutation require negative tests. Validate native byte handling, temporary URL expiry, source/preview distinction and authorized file access.

| Area | Windows | macOS | Ubuntu |
|---|---|---|---|
| Native Gateway and managed Node | Native-first candidate | Candidate | Candidate |
| Clean-machine setup | First validation priority | Required | Required |
| Process ownership | Windows process/service semantics | Process/launchd semantics | Process/systemd semantics |
| Native dependency/OS credential/preview/IPC | Pending | Pending | Pending |
| Safe Stop, crash/reopen, signed installer/update | Pending | Pending | Pending |

Preserve R5 compatibility distinction: Gateway Node >=24.16.0 <25 or >=26.1.0; Gateway SDK >=22.19.0; desktop host runtime separate. Actual installed native dependencies unverified. No WSL by default, fallback only on demonstrated gap. No terminal setup, foreign runtime mutation or manual Node install for marketers. Test standard-user clean install, interrupted/corrupt download, native dependency failure, port collision, partial install, update/repair/diagnostics. OS/CPU minimums, installer/provisioning/supervisor/framework not selected.

## 14. Licensing & Distribution

R6-F20 E1 documentary (pinned texts not implementation evidence): OpenClaw and Lobster MIT at baseline, retain notices on applicable copies/substantial portions; SDK source manifests MIT declaration. Coordinator matched both license blob SHAs. Not published tarball or transitive redistribution clearance. R6-F21 E1 provider terms and inherited R3-F11/12 E2 transport branches; consumer services vs API/business terms distinct. Exact route entitlement, quota/credits/overage, supported integration and distribution permission Pending; no blanket authorization from OAuth source. No account sharing or circumvention. General terms do not establish every Codex route's eligibility. D-R6-22/23 prior report retrieved effective 2026-01-01; not independently refreshed here.

| Component/candidate | License/terms and evidence | Distribution mode | Verified obligation | Unknown / required validation | Relevance |
|---|---|---|---|---|---|
| OpenClaw 2026.11.10 | MIT pinned LIC-R6-01 | Managed runtime | Preserve applicable notices | Actual package/dependency/native notices | Current |
| Gateway Client/Protocol | MIT pinned manifest SC-R5-01/02 | Dependency | Declared license; inspect notices | Published tarballs and exports | Candidate |
| Lobster 2026.10.1 | MIT pinned LIC-R6-02 | Optional dependency | Preserve notices | Dependency tree/commands | Optional |
| Node.js | Upstream permissive core + third-party notices D-R6-24 | Runtime binary | Component-specific terms | Actual version/platform binary | Candidate |
| Bun | Upstream MIT core/additional notices D-R6-25 | Runtime binary | Component-specific terms | Actual version/platform binary | Candidate |
| Electron | Upstream MIT declaration; extraction incomplete D-R6-26 | Desktop bundle | Verify selected package notices | Full text, Chromium/Node/binary obligations | Candidate |
| Tauri | Upstream MIT/Apache-2.0 where applicable D-R6-27 | Desktop binary | Applicable component notices | Selected crates/WebView | Candidate |
| Required runtime dependencies | Per-package Pending | Bundle/download | Per-package terms | Exact resolved graph | Current |
| Native binaries | Component-specific Pending | Bundle/download | Exact license | Platform payload | Current |
| Ollama/llama.cpp | Separate runtime licenses, exact selected version Pending | External/install | Per-runtime terms | Weight vs runtime rights | Candidate |
| AI models/weights | Model-specific Pending | Download/bundle | Applicable weight restrictions | Commercial use, redistribution, derivation/AUP | Current |
| ComfyUI | Upstream GPL-3.0 D-R6-28 | External API or bundle | Applicable copyleft on distribution | Actual combination/modification/distribution | Optional |
| Comfy workflows/custom nodes | Individual terms Pending | Templates/nodes | Attribution/rights where applicable | Dependencies, external APIs, workflow assets | Optional |
| Provider API/OAuth | Service/entitlement terms D-R6-22/23, R3 | User-authorized route | Applicable usage/account terms | Exact distribution, region, billing and route permission | Current |
| Fonts | Font-specific, OFL example D-R6-29 | Bundle/use | License-specific notices/modification | Actual font file/license | Current |
| Third-party assets | Asset-specific Pending | Bundle/export/use | Permission/attribution | Commercial and redistribution rights | Current |
| Reused native UI/client | Source/file-specific; R5-F16 | Adaptation | Applicable notices | Assets/provenance and maintenance | Candidate |

GPL does not prohibit commercial use; external integration vs bundling/modification requires actual legal assessment, no blanket claim MKT Agents must use GPL. Weight licenses distinct from runtime; verify exact artifact, quantization/provenance, commercial use, redistribution, derivatives and usage restrictions. No known source-license blocker for OpenClaw/Lobster; uncleared OAuth route is conditional blocker, as are unsupported redistributed weights/dependencies. No project license selected or exhaustive SBOM audit.

## 15. Upgrade, Migration & Maintenance

R6-F22 E0: coordinate desktop/client/protocol/Gateway/runtime/plugins/provider adapters/Lobster/business data. Task Flow retirement is concrete historical API removal (R4-F01), not excuse to use legacy APIs/direct DB. Candidate lifecycle: verify compatibility/authenticity → preserve state/backup and outstanding liabilities → activate compatible versions → check migration/readiness → recover or rollback. Old binary may not read migrated state; verified compatible restore is separate (D-R6-12). Test interrupted download/migration, SDK mismatch, invalid native dependencies, unavailable credentials, pending approvals, unresolved cost, runtime repair and foreign profile protection. Patch/security/license/price and quality regression maintenance obligations; no cadence/CI/topology selection.

## 16. Observability & Diagnostics

R6-F23 FACT E1 D-R6-13/14 and inherited E2 R5 event/approval/artifact contracts, R3 usage. Native logs/health/events/session history/approval state/usage, diagnostic export and documented metrics candidates do not establish full traceability or redaction. No global durable event replay inferred. Correlate account, workspace, brief, session, run, sub-agent, tool invocation, physical provider attempt, background task/producer/consumer, approval, artifact version, package, export operation, reservation and cost outcome. IDs here are logical roles, not schema.

Differentiate auth failure, authorization denied, runtime unavailable, provider rejected, budget denied, unknown outcome, quality failure, corruption, conflict, partial export, migration failure. User-visible recovery must expose uncertainty and correct next action; timeout not safe retry by itself. R6-F24 E0: diagnostics should include necessary metadata only, no default raw credentials/prompts/history/assets or cloud telemetry. Validate redaction across custom logs, crash report and diagnostic export. Retention/upload/stack Pending.

## 17. Content Quality & Production Acceptance

R6-F25 E0: deterministic validation plus semantic/human review, not same-model self-review as sole ground truth. RD-R3-04 retained. Deterministic candidates: artifact associations, exact text/Unicode/OCR (not guarantee typography), exact required logo/label assets where applicable, color/layout/order/ratio constraints, protected region pixel comparison under defined transformation, approved claim rules, integrity. Semantic/human: packaging fidelity, Vietnamese diacritics/readability/hierarchy, product facts/claims, visual quality, reference cue interpretation, multi-image consistency, caption brand voice/CTA/fit, AI slop. Measure reviewer defect recall and critical false acceptance using human-labeled defects and clean examples.


### 17.1. Approved benchmark methodology (R3 §12.2)


Stage 1: small screening of candidates for mandatory capability, critical failure gates, permitted route and basic resource viability. Stage 2: expand promising candidates against controlled fixtures. No paid benchmark without approved budget.

| Evaluation dimension | Measurement / evidence |
|---|---|
| Product packaging fidelity | Compare identity, label, shape, logo with approved asset |
| Brand consistency | Compare approved colors, design rules and restrictions |
| Vietnamese typography | Exact mandatory text after Unicode normalization, font/spacing/hierarchy |
| Creative quality | Independent human assessment against brief, avoid AI slop |
| Instruction adherence | Required elements and explicit exclusions |
| Reference interpretation | Correctly extract selected design cues, avoid indiscriminate copying |
| Edit preservation | Requested region changed; protected region retained per requirement |
| Multi-image consistency | Consistent visual direction and product identity |
| Vietnamese caption quality | Natural language, brand voice, CTA and channel fit |
| Product knowledge grounding | Correct facts, no unsupported claims |
| AI reviewer accuracy | Human-labeled defects and clean examples |
| Structured business artifact validity | Schema + facts/IDs/versions/authorization |
| Cost per accepted deliverable | All attempts, rework, latency and human effort recorded |

Approved critical failure gates: wrong product name/identity, logo/mandatory label, product facts, mandatory text, unauthorized claims, required protected-region violation or brand constraint violation. Any such failure rejects the affected artifact regardless of aesthetic/weighted score. No same-model self-review as sole ground truth.

Compare full AI generation, reference-based generation, prompt/mask/localized editing, deterministic editing, hybrid composition, deterministic typography and manual correction. Keep same authorized fixtures and comparable constraints; record actual prompt/model/route/config, versions, asset hashes, seed if applicable, outputs, cost, latency and human review. Numerical pass thresholds pending.


### 17.2. Acceptance and manual changes

Default human approval binds exact version, scope and authenticated authority. AI-completed only under explicit Full-auto grant covering applicable checkpoints, current authority/budget/quality/retry limits and exact set. Never conflate provenance, never auto-write Persistent Knowledge. Manual caption edit revalidates claims/facts/image consistency; crop/resize revalidates protected region, geometry and readability; replacement/reorder revalidates identity/ordering/layout; external replacement verifies source/authority. Preserve previously accepted version, only revalidate affected checkpoints. No dataset size, repeats, weights, thresholds, shortlist, hardware or paid benchmark budget approved; no benchmark executed.

## 18. Consolidated Research Matrices

Budget matrix §9.1; distribution matrix §14. Risk IDs below refer to §21 canonical registry, PoC IDs to §22; shorthand `POC-R2-03/05` means POC-R2-03 and POC-R2-05. Evidence denotes native verified scope, not product enforcement.

### 18.1. Production Security Matrix

| Boundary | Protected asset | Threat/failure | Native mechanism | Verified Scope / Evidence | Remaining gap | Related risk | Related PoC |
|---|---|---|---|---|---|---|---|
| Gateway ingress | Control | Unauthorized connection | Auth | Selected E2 SC03/05 | Config/origin/actual auth | R1-04 | POC-R1-01/06 |
| Pairing | Device identity | Stale scope | Pairing checks | SC04 E2 | Full revocation/upgrade | R1-04 | POC-R1-01/06 |
| HTTP | Tools | Broad bearer | Auth + revalidation | SC01/02/07 E2 | Business authority/approval mode | R2-04 | POC-R1-06, POC-R2-02/03 |
| RPC | Business objects | Missing object guard | Router/SDK | SC05 E2, R2-F13 | Custom side effects | R2-10 | POC-R1-01/06 |
| Session | Private history | Cross-session access | Session policy | Inherited E2 partial | Account/brief separation | R1-02/04 | POC-R1-02/03/06 |
| Workspace | Knowledge/assets | Filesystem escape | Sandbox/tool policy | E1 | Actual allowed paths | R1-02/04 | POC-R1-06 |
| Plugin host | Secrets | Excess authority | Registration/trust | R2 E2 partial | Host access/egress | R2-03 | POC-R1-06, POC-R2-01 |
| Tool call | Side effect | Policy bypass/hang | Trusted policy/hooks | R2 E2, SC02 | Registry/evaluation/coverage | R2-04/05 | POC-R2-02/03 |
| Context | Product facts | Indirect injection | Context hooks | R2 E2 partial | Scope, egress, unauthorized writes | R1-02/03 | POC-R1-03/07 |
| Host exec | Files/secrets | Excess subprocess access | Exec/sandbox | E1 | Command/environment | R4-03 | POC-R1-06 |
| Lobster | Resume | Wrong owner | Checkpoint/lock | R4 E2 partial | Owner/revoke/nested auth | R4-02 | POC-R1-06, POC-R2-02 |
| Provider | Spend | Retry/fallback | Model policy | R3 E2 partial | Physical monetary admission | R2-07 | POC-R2-03 |
| Secret resolution | Credentials | Stale/wrong effective route | Snapshots | SC08 E2 | Rotation/revocation | R6-02 | POC-R1-06, POC-R2-03 |
| Account | Private data | Logout/stale cached authority | Business integration Pending | E0 | Auth, offline policy | R1-04/R4-14 | POC-R1-06 |
| Renderer | Host keys | XSS/IPC escalation | Framework isolation | E1 | Sender/inputs/privilege | R5-06 | POC-R1-06 |
| Approval | Exact accepted version | Stale approval | Native stores/hooks | R2/R4 E2 partial | Version/provenance | R2-06 | POC-R2-02/04 |
| Artifacts | Original bytes | Wrong/expired retrieval | Native retrieval | R5 E2 partial | Consumption authority, durability | R5-10 | POC-R2-04/05 |
| Package/export | Accepted set/private data | Corruption/mutation/leak | File primitives | E1/E0 | PKG-01–10 | R4-09/10/11/13 | POC-R2-04 |
| Sync | Shared data | Conflict/revocation | Integration Pending | E0 | Partial sync, revalidation | R4-13/14 | POC-R1-06, POC-R2-04 |
| Supply chain | Host | Tampered payload | Locking guidance | E1 | Actual shipped graph | R6-01 | POC-R2-01, POC-R1-06 |
| Diagnostics | Secrets/history | Leakage | Redaction | E1 | All logs/payloads | R2-03/R4-13 | POC-R1-06 |

### 18.2. Production Failure & Recovery Matrix

R4 §14.1 canonical scenarios/expected behavior, primitives, preserve/retry semantics retained below with R6 extensions. 22 Current incl. mixed portions; RS-11 Deferred; remote-publishing portions of RS-06/07/13/14 remain Deferred. Criteria are not executed test results.


| ID | Canonical scenario/scope | Expected behavior | Native primitive | Preserve | Retry safety | R6 extension | PoC |
|---|---|---|---|---|---|---|---|
| RS-01 | Crash before provider dispatch / Current | Confirm no dispatch then re-admit | Agent/tool lifecycle | Intent, reservation, authority | Only known non-dispatch | Force kill during admission; prove no dispatch before retry | POC-R1-05, POC-R2-03 |
| RS-02 | Crash during request / Current | Unknown outcome, reconcile | Provider/runtime status as available | Attempt identity, reservation | Not blind replay | Timeout/network/credential rotation; unknown liability | POC-R2-03/05 |
| RS-03 | Success before artifact save / Current | Recover existing result if available | Media producer/task records | Result locator, attempt/cost | Regenerate only newly authorized if required | Close/interrupted retrieval; recover existing result | POC-R1-05, POC-R2-05 |
| RS-04 | Artifact saved before stage update / Current | Validate/adopt exact existing asset | File/runtime persistence | Version/brief association | Adoption not regeneration | Partial business write; adopt existing exact asset | POC-R1-05, POC-R2-04 |
| RS-05 | Pending approval / Current | Preserve target; recover wait or safe continuation | Approval record/store | Target, pending decision, expiry | No implied approval | Expiry/logout while waiting; no implied acceptance | POC-R1-05, POC-R2-02 |
| RS-06 | Accepted/approved before execution / Current | Revalidate current grant, consumed state, previous effect | Approval verdict/readback | Acceptance, decision, operation | Only safe new continuation | Revocation/mode switch; revalidate grant and consumption | POC-R2-02/03 |
| RS-07 | Artifact changed after acceptance / Current | Revalidate affected versions/gates | Native approvals not version policy | Old and new artifacts/provenance | No stale approval | Manual edit/replacement; affected checkpoint revalidation | POC-R2-02/04 |
| RS-08 | Background image task running / Current | Observe producer outcome/recovery | Media background owner | Task, attempt, asset, cost | No duplicate producer | Safe Stop; unknown provider/child outcome | POC-R1-05, POC-R2-03/05 |
| RS-09 | Completion unprocessed / Current | Reconcile delivery/adopt existing output | Media completion delivery | Producer/result/completion identity | Delivery retry ≠ generation retry | Late result; distinguish delivery/adoption/new inference | POC-R1-05, POC-R2-03/05 |
| RS-10 | Reservation unreconciled / Current | Retain/reconcile outstanding liability | Usage primitives, business gap | Reserved/actual/unknown amounts | New admission only under cap | Crash/cancel/account switch; retain liabilities | POC-R2-03 |
| RS-11 | Facebook success before receipt / Deferred | Historical: reconcile remote status; no blind repost | No proven remote recovery | Remote intent/destination/receipt | Deferred conditional reconciliation | Deferred; no execution | POC-R2-06 |
| RS-12 | Desktop/Gateway restart / Current | Restore correct lifecycle and reconcile owners | Root/session recovery, owner-specific state | Business/runtime/artifacts/approval/cost | Selectively recover | Provision/repair/failed upgrade/OS shutdown; reconcile ownership | POC-R1-01/05, POC-R2-01 |
| RS-13 | Machine off at schedule / Current | Authorized planning/production catch-up or skip per policy | Cron restart/missed schedules | Job, timezone, intent, validity | No stale run | Explicit schedule only; Ask and revalidate time/scope/duplicate/authority/budget | POC-R1-05, POC-R2-02/03 |
| RS-14 | Simultaneous workflow instances / Current | Detect duplicate intent and conflicting versions/reservations | Local locks only bounded | Operation owner, scope, versions, liability | Coordination scope-specific | Concurrent process/device; no unsafe reservation/duplicate | POC-R1-05/06, POC-R2-03 |
| RS-15 | Final acceptance saved, package incomplete / Current | Compose from exact accepted assets; incomplete not Completed | Native approval record, business gap | Exact set/order/layout/provenance | No new AI by default | Disk full/missing asset; no false Completed | POC-R1-05, POC-R2-04 |
| RS-16 | Package complete before crash / Current | Retrieve same version/provenance | File/persistence primitives | Package/assets/refs | Retrieve, not regenerate | Corrupt/missing asset/backup restore; exact original version | POC-R1-05, POC-R2-04 |
| RS-17 | Export interrupted / Current | Detect incomplete output, recover safely | Process/file primitives | Source package, export intent/output state | Conditional safe restart/recover | Disk full/permission; no source mutation | POC-R2-04 |
| RS-18 | Export output created, status lost / Current | Reconcile output evidence | File inspection primitives | Output identity/integrity | No blind overwrite | Lost acknowledgement; verify output | POC-R2-04 |
| RS-19 | Revision after final acceptance / Current | Preserve historical package, revalidate changed version | Approval primitives, business gap | Accepted/revised versions/provenance | No stale authority | Shared/manual revision; preserve prior version | POC-R2-02/04 |
| RS-20 | Switch brief during package/export / Current | Maintain originating brief association | Session/context primitives | Brief/package/operation identity | Reconcile correct owner | Account switch/late result; original owner retained | POC-R1-02/03/06 |
| RS-21 | Shared sync interrupted / Current | Detect partial/inconsistent content | Sync integration pending | Shared versions, rights, sync state | Validated sync semantics | Server unavailable/offline draft; partial sync and revalidation | POC-R1-05/06, POC-R2-04 |
| RS-22 | Concurrent shared revision / Current | Detect conflicts, preserve exact acceptance | Collaboration mechanism pending | Version/owner/concurrent revisions | Conflict-aware resolution | Revoked permission while offline; detect conflict | POC-R1-06, POC-R2-02/04 |
| RS-23 | Shared payload exceeds privacy scope / Current | Block unauthorized sharing, report discrepancy | Security/extension primitives | Authorized share scope and payload | No retry by broadening permission | Sync/export/diagnostic credential leakage; deny | POC-R1-03/06 |


## 19. FR/NFR Capability Mapping

Production Readiness Matrix only. Taxonomy FR rows restored verbatim to R5 §17; no taxonomy delta (RV-R6-04). Scope is independent; NC native primitive exists, IH integration feasible hypothesis, VP validation pending, MU mandatory unresolved, DEF deferred portion. No production-ready label. NFRs in R5 have no taxonomy column; this consolidation retains the R6 Draft 0.1 candidate taxonomy as a noncanonical descriptive aid, not an inherited or approved classification. All NFRs Current. No change in evidence or validation status is inferred.

### 19.1. FR-01–16


| ID | Current name | Scope (R5) | R3 historical taxonomy | R4/R5/R6 taxonomy | R4 obligation | R5 delta | Readiness | R6 remaining verification | PoC |
|---|---|---|---|---|---|---|---|---|---|
| FR-01 | Workspace Management | Current | N,C,D | N,C,D | Native workspace vs marketing workspace; R5 | Mandatory Account, authenticated workspace/setup | NC, IH, VP, MU | Mandatory Account, scoped membership/offline | POC-R1-03/06 |
| FR-02 | Knowledge Management | Current | N,S,T,P,D,Pending | N,S,T,P,D,Pending | Scoped retrieval, write approval, persistent knowledge separate | Shared authorized knowledge and write confirmation | NC, IH, VP | Explicit confirmation, scope, selective sync/egress | POC-R1-03/07 |
| FR-03 | Research & Weekly Planning | Current | N,S,T,D | N,C,S,T,D | Add C for documented Cron config; history, schedule recovery | Cron scheduling under Safe Stop, missed runs | NC, IH, VP | Injection, dedup, quality/cost; schedules optional Ask | POC-R1-03/04, POC-R2-03/04 |
| FR-04 | Content Brief Management | Current | N,D | N,D | Durable lifecycle through completed package, brief/session mapping | Session create/patch, reconnect and multi-brief lifecycle | NC, IH, VP | Durable lifecycle, brief/account identity | POC-R1-02/05, POC-R2-04 |
| FR-05 | Creative Brainstorming | Current | N,S,T,P,D | N,S,T,P,D | Plan/prompt refs and acceptance | Chat/attachments, structured plan version | NC, IH, VP | Reference fidelity, typed plan and authorization | POC-R1-02/03, POC-R2-04 |
| FR-06 | Image Production | Current | N,C,T,P,I,D,L,Pending | N,C,T,P,I,D,L,Pending | Producer/completion, revision and cost recovery | Artifact download, producer/held candidate pending | NC, IH, VP | Provider/route/edit quality, budget, recovery | POC-R2-03/05 |
| FR-07 | Quality Control | Current | N,S,T,D,Pending | N,S,T,D,Pending | Bounded loop and critical gates | Critical gates, bounded review after reopen | NC, IH, VP | Critical gates, reviewer defect recall | POC-R2-05 |
| FR-08 | Caption Production | Current | N,S,P,T,D | N,S,P,T,D | Exact accepted image inputs, revision | Accepted images, exact edited caption | NC, IH, VP | Vietnamese quality, accepted image and facts | POC-R1-03, POC-R2-04/05 |
| FR-09 | Publication Package Management & Export | Partially Deferred (package Current; direct Publishing Deferred) | T,P,I,D,Pending | N,T,P,I,D,Pending | N is file/approval/runtime primitive only; P/I retained as candidates not native package; new scope E0 | Native retrieval input; PKG-01–10 and export | NC, IH, VP; DEF historical | PKG-01–10, exact acceptance/export; no publication | POC-R1-05, POC-R2-02/04 |
| FR-10 | Asset Management | Current | N,T,D | N,T,D | Accepted artifact sets, retrieval and version ownership | Original vs preview, version durability | NC, IH, VP | Original-byte integrity, ownership, retrieval | POC-R1-06, POC-R2-04/05 |
| FR-11 | Model Management | Current | N,C,P,I,D,Pending | N,C,P,I,D,Pending | Effective routes and authorized fallback R3 | Effective provider routes beyond session model | NC, IH, VP | Effective route/credential, entitlement, fallback | POC-R2-01/03/05 |
| FR-12 | Cost Management | Current | N,C,P,I,D,L,Pending | N,C,P,I,D,L,Pending | Mandatory gate OPEN, durable reservations; C retained | Safe Stop liabilities, no reset, all EP paths | NC, VP, MU | Hard Budget Gate OPEN, all EP | POC-R2-03 |
| FR-13 | Automation & Recovery | Partially Deferred (production Current; scheduled publishing Deferred) | N,C,P,D,Pending | N,C,P,D,L,Pending | Add L: R4 recovery boundaries (E1/E2 scoped); package/export | Reconnect/supervision, Safe Stop and Cron authorization | NC, IH, VP, MU; DEF historical | Safe Stop, recovery, optional schedule Ask | POC-R1-05, POC-R2-02/03 |
| FR-14 | Collaboration | Current | N,D,I,L,Pending | N,D,I,L,Pending | Selective sync, cross-device operation ownership | Mandatory Account, selective sync, no key sync | NC, IH, VP, MU | Selective sync, offline conflicts and cost privacy | POC-R1-06, POC-R2-04 |
| FR-15 | Manual Editing | Current | D,I | D,I | I retained; revisions/reacceptance, editing integration candidates | Manual crop/resize/replacement revalidation | IH, VP | Manual edits/affected acceptance | POC-R2-04/05 |
| FR-16 | Analytics & Feedback | Partially Deferred | T,P,I,D,Pending | T,P,I,D,Pending | User-provided metrics/feedback current; automatic Facebook analytics Deferred | User-supplied feedback; automatic analytics Deferred | IH, VP; DEF historical | Authorized user-provided feedback, no auto Facebook analytics | POC-R1-03/07 |


### 19.2. NFR-01–12


| ID | Requirement | Inherited R4 implications | R5 delta | R6 draft candidate taxonomy | Readiness | R6 verification | PoC |
|---|---|---|---|---|---|---|---|
| NFR-01 | Cross-platform Compatibility | Windows/macOS/Ubuntu runtime, approval, file/export/restart; durable exec OS limits | Clean-machine runtime and OS/CPU targets | N/I/D/L | NC, IH, VP | Clean-machine Windows/macOS/Ubuntu; actual target matrix | POC-R2-01 |
| NFR-02 | Reliability | Correct recovery, no false completion, duplicate prevention and intact packages | Safe Stop, reconnect, interrupted sync/export | N/D/P | NC, IH, VP, MU | Safe Stop, fault injection, restore | POC-R1-05, POC-R2-04 |
| NFR-03 | Privacy | Selective sharing; private context, prompts, credentials and egress boundaries | Mandatory account privacy; key non-sync | C/P/D/I | IH, VP, MU | Private data, keys, sync/egress | POC-R1-03/06 |
| NFR-04 | Security | Tool/secret authority, token ownership, exact authorization, revocation | Device/IPC/account isolation, logout/revocation | N/C/P/D | NC, IH, VP, MU | Auth/policy/renderer/supply-chain/rotation | POC-R1-06, POC-R2-02 |
| NFR-05 | Cost Efficiency | Pre-dispatch hard-budget gate, no unnecessary regenerate, bounded loops | No new dispatch on close; liabilities preserved | N/C/I/D/L | NC, VP, MU | Hard cap and cost per accepted package | POC-R2-03/05 |
| NFR-06 | Extensibility | Public SDK compatibility, optional Lobster/Goal, future publishing extension | Public client/extension package compatibility | N/P/T/S | NC, VP | Published SDK/registration lifecycle | POC-R2-01 |
| NFR-07 | Maintainability | Avoid fork/legacy API dependencies, simple owner-specific integration | Coordinated update and no Core fork | N/C/D | IH, VP | Migration/rollback, supported interfaces | POC-R2-01, POC-R1-05 |
| NFR-08 | Data Portability | Retrieval/export/backup/import, package integrity and provenance | Original bytes, backup/import/version recovery | N/D/I | NC, IH, VP | Restore exact assets/provenance; no leaked credentials | POC-R1-05, POC-R2-04 |
| NFR-09 | Observability | Distinguish run/task/operation/acceptance/package/export/cost outcome | Connection/run/task/operation/approval/cost identity | N/P/D | NC, IH, VP | Correlation and redaction, unknown outcomes | POC-R1-01/05/06 |
| NFR-10 | Usability | Clear checkpoints, uncertainty, preview/retrieval and safe retry; UI not selected | Zero-terminal setup and sign-in/recovery | D/I | IH, VP | Zero-terminal sign-in/recovery | POC-R2-01, POC-R1-01 |
| NFR-11 | Content Quality | R3 quality gates, exact accepted content/version/layout preserved | Original asset fidelity, accepted versions | N/S/T/I/D | NC, IH, VP, MU | Critical gates and benchmark quality | POC-R2-05 |
| NFR-12 | Offline Capability | Local retrieval/export feasibility, local model capability, offline sync conflict; not all AI offline | Authenticated offline access and server unavailable | N/I/D/L | NC, IH, VP, MU | Operation-sensitive auth, no unauthorized fallback | POC-R1-06, POC-R2-03 |


## 20. R6 Research Findings Registry

25 retained R6 IDs. Evidence unchanged; R6-F05 inherited E2, five other E2 findings bounded by R6 implementation anchors. All gaps/proposals E0 even when motivated by E1/E2. Documentation IDs D-R6 and implementation IDs SC-R6 resolve in §23.


| ID | Type | Evidence | Finding / Verified Scope | References | Remaining Verification |
|---|---|---|---|---|---|
| R6-F01 | HYPOTHESIS | E0 | Local host tampering limit | RD-R6-01; R1-F11/R5-F20 | Threat scope approved; actual local-process defenses |
| R6-F02 | FACT | E1 | Gateway trusted-operator model | D-R6-01/03/04; R1-F10/11 | Deployed isolation |
| R6-F03 | FACT | E2 | Authentication/pairing/RPC/current-authority branches | SC-R6-03–07; R5-F01/03 | Complete effective authority, device signature/revocation |
| R6-F04 | FACT | E2 | Direct HTTP common hook and blocked execution | SC-R6-01/02/07; D-R6-02 | Registration/evaluation, default approval, nested dispatch |
| R6-F05 | FACT | E2 | Inherited extension policy contracts/branches | R2-F03/05/06/07/09; R2 §3.9, §8 | All-path enforcement, missing/hung policy |
| R6-F06 | HYPOTHESIS | E0 | Required policy availability | R2-F07/09; F04/05 | Missing/disabled/hung policy negative tests |
| R6-F07 | FACT | E1 | Dependency locking/distribution guidance | D-R6-09 | Actual installed/distributed graph |
| R6-F08 | FACT | E2 | Secret preparation/resolve/activation branches | SC-R6-08; D-R6-05–07 E1 | Secret coverage, rotation/revocation/account route |
| R6-F09 | HYPOTHESIS | E0 | Credential custody integration gap | F08; D-R6-18–21 | OS/runtime store compatibility |
| R6-F10 | PROPOSAL | E0 | Authentication candidates | RD-R6-02/03; D-R6-17 E1 | Exact mechanism/offline policy |
| R6-F11 | HYPOTHESIS | E0 | Offline vs immediate revocation | RD-R6-02; R4-F26 | Exact offline permissions/duration and reconnect |
| R6-F12 | FACT | E2 | Gateway root admission, continuation/rootless and rate limit | SC-R6-06 | Physical provider admission not proven |
| R6-F13 | PROPOSAL | E0 | Alternative monetary enforcement mechanisms | R3-F16, RD-R3-06; F12 | POC-R2-03 complete coverage or bound |
| R6-F14 | FACT | E2 | Gateway shutdown/settlement branches | SC-R6-09/10 | Actual shutdown, restart, remote outcome |
| R6-F15 | HYPOTHESIS | E0 | Business Safe Stop invariants | RD-R5-09/RD-R6-04; F14 | Crash/restart/concurrency, optional missed schedule Ask |
| R6-F16 | FACT | E1 | Documented runtime backup/recovery | D-R6-10–12 | Actual archive inventory/restore |
| R6-F17 | FACT | E1 | Documented secure-file primitives | D-R6-08 | Application-wide filesystem controls |
| R6-F18 | HYPOTHESIS | E0 | Selective collaboration consistency | RD-R5-06/RD-R6-02/03/05; R4-F26 | Offline conflicts/auth/partial sync |
| R6-F19 | FACT | E1 | Desktop framework security primitives | D-R6-15/16 | Actual selected framework/IPC/platform tests |
| R6-F20 | FACT | E1 | Pinned MIT license texts and SDK declarations | LIC-R6-01/02; SC-R5-01/02; D-R6-24–29 | Actual packages/binary/dependency/asset obligations |
| R6-F21 | FACT | E1 | Provider service/consumer terms distinction | D-R6-22/23; R3-F11/12 | Exact route entitlement/distribution permission |
| R6-F22 | PROPOSAL | E0 | Managed upgrade/recovery | R4-F01/R5-F22; D-R6-12 | Migration and compatible restore |
| R6-F23 | FACT | E1 | Native diagnostic/logging primitives | D-R6-13/14; R5-F05/06/R3-F14 supporting | Actual correlation/redaction/diagnostics |
| R6-F24 | PROPOSAL | E0 | Privacy-preserving diagnostics | F23; RD-R6-05 | Payload/retention/permission |
| R6-F25 | PROPOSAL | E0 | Deterministic and semantic quality checks | RD-R3-04; R3-F18 | Benchmarks/thresholds/critical gates |


| Registry | E0 | E1 | E2 | E3 | E4 | Total |
|---|---|---|---|---|---|---|
| R1 | 5 | 9 | 0 | 0 | 0 | 14 |
| R2 | 3 | 5 | 9 | 0 | 0 | 17 |
| R3 | 2 | 3 | 13 | 0 | 0 | 18 |
| R4 | 12 | 8 | 7 | 0 | 0 | 27 |
| R5 | 6 | 5 | 13 | 0 | 0 | 24 |
| R6 | 11 | 8 | 6 | 0 | 0 | 25 |
| Cumulative | 39 | 38 | 48 | 0 | 0 | 125 |


## 21. Technical Risk Registry

Historical 57 risks retain canonical IDs, severity, meaning and status; no closure. R2-12 Deferred; mixed R4 remote-publishing portions Deferred. R6-01/02 accepted by Coordinator, Critical, OPEN, Current. Total 59. Below historical registry is copied from canonical risk tables with R6 supplements; not new risk classification. PoC shorthand in original directions denotes POC IDs, not risk IDs.


| ID | Canonical risk | Severity | Status/scope | Historical direction | R6 supplement |
|---|---|---|---|---|---|
| R1-01 | Nhầm agent session với content workflow | High | OPEN; Current | Tách run/session state và brief lifecycle; R4; R1-F08. | Business lifecycle independent of runtime; accepted versions |
| R1-02 | Rò rỉ context giữa sản phẩm hoặc brief | High | OPEN; Current | Context scoping; POC-R1-03; R1-F09. | Account/brief context isolation, indirect injection and cloud egress |
| R1-03 | Agent tự cập nhật knowledge chưa được duyệt | High | OPEN; Current | Approval guard tại write boundary; POC-R1-07. | Explicit human confirmation at knowledge-write boundary |
| R1-04 | Shared Gateway không đáp ứng privacy boundary | High | OPEN; Current | Đánh giá trust boundary, access control, runtime separation candidate; POC-R1-06; R6. | Distinct Gateway/device/account/workspace/provider authority; offline/logout isolation |
| R1-05 | Mất chi tiết nghiệp vụ do compaction | Medium | OPEN; Current | Giữ approved requirements/deliverables tách khỏi summary; POC-R1-02, POC-R1-03. | Preserve exact approved context/artifacts beyond compaction |
| R1-06 | Concurrency gây quá tải máy local | Medium | OPEN; Current | Benchmark native concurrency và model provider; POC-R1-04; R3/R6. | Concurrent host/model/media resource contention |
| R1-07 | Phụ thuộc implementation nội bộ | High | OPEN; Current | Ưu tiên public API/SDK, xác minh release pin; POC-R1-01; R2/R5. | Use supported APIs; installed SDK verification |
| R1-08 | Mất đồng bộ trạng thái khi client reconnect | Medium | OPEN; Current | Kiểm tra run/session reconciliation và reconnect; POC-R1-05. | Reconnect/reconcile lost events, Safe Stop |
| R1-09 | Runtime persistence không đủ để recovery nghiệp vụ | High | OPEN; Current | Kiểm chứng durable content lifecycle, recovery và tránh thực thi lại; POC-R1-05; R4. | Durable business checkpoint and unknown outcome recovery |
| R1-10 | Runtime update thay đổi schema, behavior hoặc API | High | OPEN; Current | Đánh giá compatibility, pin/migration và supported interfaces; R2/R5/R6. | Upgrade/migration/compatibility tests |
| R2-01 | Skill discovery collision / stale snapshot | Medium | OPEN; Current | POC-R2-01 precedence and refresh | Skill precedence/snapshot and managed extension loading |
| R2-02 | Skill visibility mistaken for execution authorization | High | OPEN; Current | POC-R1-06 independent policy | Do not treat tool/skill visibility as authorization |
| R2-03 | Plugin host/conversation access exceeds need | High | OPEN; Current | POC-R1-06, R6; explicit trust/secret isolation | Host trust, secret exposure, diagnostic leakage |
| R2-04 | Hook coverage differs by invocation path | Critical | OPEN; Current | POC-R2-02/03; R3/R4/R6 matrix | Direct HTTP/default approval, RPC/nested/MCP/background coverage |
| R2-05 | Hook failure/timeout causes unintended fail-open | Critical | OPEN; Current | POC-R2-02; missing registration/hung evaluator | Missing/disabled/hung policy, fail-open tests |
| R2-06 | Approval no longer matches artifact/params | Critical | OPEN; Current | POC-R2-02, POC-R2-06, R4 | Exact version and current authority after mutation/revoke |
| R2-07 | Overspend via fallback/retry/isolated/concurrent call | Critical | OPEN; Current | POC-R2-03, architecture gate | All EP monetary admission, unknown charges, concurrent reservations |
| R2-08 | Valid JSON with invalid business artifact | High | OPEN; Current | POC-R2-04 business validation | Schema validity vs business acceptance and package identity |
| R2-09 | Background image delivery bypasses review | High | OPEN; Current | POC-R2-05; R4 | Completion cannot bypass review or trigger unauthorized new work |
| R2-10 | Custom RPC lacks business object authorization | High | OPEN; Current | POC-R1-01 | Custom RPC object-level authorization |
| R2-11 | Generate/edit provider capabilities differ | Medium | OPEN; Current | POC-R2-05; R3 | Generation/edit adapter capabilities and protected regions |
| R2-12 | Ambiguous Facebook outcome / duplicate retry | Critical | Deferred, not Resolved | POC-R2-06; R4 | Retain Deferred historical scope |
| R3-01 | Catalog capability differs from actual behavior | Medium | OPEN; Current | Capability probes | Effective catalog/physical-route capability |
| R3-02 | Product packaging identity corrupted | High | OPEN; Current | Fidelity benchmark | Packaging identity critical gate |
| R3-03 | Vietnamese typography incorrect/inconsistent | High | OPEN; Current | Exact text and typography validation | Vietnamese typography and exact text |
| R3-04 | Editing changes protected region | High | OPEN; Current | Localized/mask/deterministic benchmark | Protected-region preservation |
| R3-05 | Vision reviewer misses critical defects | High | OPEN; Current | Human-labeled defect set | Reviewer critical false acceptance |
| R3-06 | OAuth entitlement unsuitable | High | OPEN; Current | Account/route validation | Exact OAuth account entitlement |
| R3-07 | OAuth distribution/automation terms incompatible | High | OPEN; Current | R6 eligibility review | Exact OAuth route distribution/automation terms |
| R3-08 | Provider capability not exposed by native adapter | Medium | OPEN; Current | Capability tests | Adapter exposure and actual provider capability |
| R3-09 | Model/weight/workflow license restricts distribution | High | OPEN; Current | R6 license review | Actual model/weight/workflow license inventory |
| R3-10 | Local output structurally valid but low quality | High | OPEN; Current | End-to-end content evaluation | Local output quality benchmark |
| R3-11 | Silent output normalization/ignored requirements | Medium | OPEN; Current | Verify actual metadata/output | Detect ignored options/normalization |
| R4-01 | Dependence on removed Task Flow/shared Tasks API | High | OPEN; Current production scope | RD-R4-01 exclude; validate supported extension/SDK compatibility (R2-01) | No legacy Task Flow facade or direct DB |
| R4-02 | Unauthorized Lobster token resume or wrong owner | Critical | OPEN; Current production scope | Token not authority; scope/expiry/revocation/ownership, negative tests (R1-06,R2-02) | Resume token owner/current authority |
| R4-03 | Sandbox/nested invocation incompatibility or excessive secret exposure | High | OPEN; Current production scope | Never disable required sandbox; validate env and supported auth, optional omission (R1-06,R2-01) | Sandbox/nested auth/process.env; no broadened secrets |
| R4-04 | Consumed checkpoint/active-step crash causes ambiguous effect or duplicate | Critical | OPEN; remote publishing example Deferred; Current production scope | Reconcile operation before replay, cost retained; restart tests (R1-05,R2-02/03) | Crash between external effect and adoption; reconcile before replay |
| R4-05 | Missed schedule catch-up executes stale work | High | OPEN; publishing-specific catch-up Deferred; Current production scope | Revalidate production intent/timezone/scope/budget (R1-05,R2-02/03) | Explicit schedules only; Ask then revalidate |
| R4-06 | Assumed durable execution across Windows/macOS/Ubuntu | High | OPEN; Current production scope | Platform-specific process/restart tests, R5/R6 (R1-05/06) | OS lifecycle/force kill and platform-specific durability |
| R4-07 | Existing artifact lost or not adopted after successful producer | High | OPEN; Current production scope | Task/asset/brief identity, detect saved artifact, no unnecessary regeneration (R1-05,R2-04/05) | Original-byte adoption of existing result after crash |
| R4-08 | Late continuation after mode change/pause/cancel/revocation | High | OPEN; publication portion Deferred; Current production scope | Revalidate grant and accepted version; hold late result, account charge (R2-02/03/05) | Late continuation after close/revoke/account switch |
| R4-09 | Package contains wrong accepted version/order/layout or false provenance | Critical | OPEN; Current production scope | Exact accepted set incl. AI vs human; critical gates (R2-02/04) | Exact accepted package set and provenance |
| R4-10 | Completed artifact loss or source mutation during export/recovery | Critical | OPEN; Current production scope | Restart retrieval, immutable-by-policy source integrity (R1-05,R2-04) | Corruption/restore/export source integrity |
| R4-11 | Interrupted export falsely reports success/incomplete output | High | OPEN; Current production scope | Failure injection before/during/after output (R1-05,R2-04) | Disk-full/partial export no false success |
| R4-12 | Package uses another brief's artifacts | High | OPEN; Current production scope | Multi-brief/context isolation and late-result tests (R1-02/03) | Cross-brief/account asset association |
| R4-13 | Shared/exported deliverable leaks private chat/prompt/feedback/credentials | Critical | OPEN; Current production scope | Payload/scope/egress inspection; least privilege (R1-03/06) | Private sync/export/diagnostic payload leakage |
| R4-14 | Concurrent revisions or partial sync cause acceptance/version inconsistency | High | OPEN; Current production scope | Multi-device/user/offline conflicts, provenance and revoked rights (R1-05/06,R2-02/04) | Offline concurrent revision/partial sync, revoked membership |
| R5-01 | Published SDK/package differs from pinned source contract | High | OPEN; Current | R1-01/R2-01 install/import/negotiation | Published package vs pinned contract |
| R5-02 | Clean-machine runtime provisioning fails | High | OPEN; Current | R2-01 zero-terminal, diagnostics/recovery | Clean-machine provisioning failure/recovery |
| R5-03 | Native dependencies incompatible with target platform/architecture | High | OPEN; Current | R2-01 actual support matrix | Actual platform native dependencies |
| R5-04 | Duplicate/orphan Gateway or lost process ownership | High | OPEN; Current | R1-05/06 Safe Stop, crash/reopen, verified ownership | Owned process shutdown, orphan/duplicate detection |
| R5-05 | Profile/port/state collision with other OpenClaw install | High | OPEN; Current | R1-05/06 isolation and foreign owner protection | Foreign runtime/profile/port/state collision |
| R5-06 | Privileged IPC/bootstrap credential exposed to renderer | Critical | OPEN; Current | R1-06 auth/account isolation, negative tests | Renderer/IPC/bootstrap credential isolation |
| R5-07 | Version drift/failed migration | High | OPEN; Current | R2-01/R1-05 update integrity, backup/recovery | Version drift/migration/restore compatibility |
| R5-08 | WebView/desktop differences break preview/edit/export | High | OPEN; Current | R2-04/05 actual platform behavior | Actual cross-platform preview/edit/export |
| R5-09 | Windows requires unsuitable WSL/system permissions | High | OPEN; Current | R2-01 native first, clean-machine setup | Native Windows first; WSL only demonstrated need |
| R5-10 | Temporary URL/preview mistaken for durable original asset | High | OPEN; Current | R2-04/05, R1-05 original integrity/retrieval | Original bytes vs preview/temporary URLs |
| R6-01 | Compromised dependency/plugin/installer/update payload obtains trusted execution | Critical | OPEN; Current | Accepted by Coordinator; POC-R2-01, POC-R1-06 | Provenance/integrity of actual distributed executable payload; distinct from version compatibility |
| R6-02 | Credential rotation/revocation leaves stale or incorrectly bound effective provider authority | Critical | OPEN; Current | Accepted by Coordinator; POC-R1-06, POC-R2-03 | Verify effective route and stale snapshot/account after rotation/revoke; distinct from credential disclosure |


Traceability correction RV-R6-06: R2-02 means skill visibility vs authorization, not plugin secret exposure (R2-03); R5-06 means renderer/IPC/bootstrap exposure, not pairing itself (R1-04); R4-07 means artifact loss/adoption, R4-08 late continuation, R4-12 cross-brief artifact, R4-13 disclosure, R4-14 shared conflicts. R1-05 compaction distinct from R1-09 durable recovery. Security matrix and supplements use these canonical meanings. No added risk for offline revocation; use R1-04/R4-14. UB IDs are handoff references only.

## 22. Existing PoC Amendments

13 historical candidates, 12 Current, 1 Deferred, 0 new, 0 executed. Preserve objectives, priorities and all acceptance criteria by reference to R1 §15, R2 §7, R3 §12, R4 §19, R5 §20. Below R5 canonical inventory + R6 additional criteria, not replacement or execution approval. Shared fixtures permitted; Coordinator consolidates actual experiments after Capability & Gap Analysis.


| ID | Objective | Priority | Scope | Historical source | R6 additional criteria |
|---|---|---|---|---|---|
| POC-R1-01 | External Gateway Client | Critical | Current | R1 lines 462–467; R2 §7.1; R3 §12.5 | Official SDK install/import, auth/pairing/effective scopes and revoked identity reconnect; custom RPC and authenticated readiness |
| POC-R1-02 | Multi-brief Session Mapping | Critical | Current | R1 lines 469–474; R2 §7.1; R3 §12.5 | Cross-account/brief switching, late result identity, reset without accepted artifact loss |
| POC-R1-03 | Business Context Isolation | Critical | Current | R1 lines 476–481; R2 §7.1 detailed matrix; R3 §12.5 | Untrusted reference/research injection, revoked context, actual cloud egress and private/shared scope |
| POC-R1-04 | Sub-agent Delegation | Medium | Current | R1 lines 483–488; R2 §7.1; R3 §12.3 | Child/nested attempts, parallel reservation, resource contention, cancellation/recovery |
| POC-R1-05 | Persistence & Reconnect | Critical | Current | R1 lines 490–495; R2 §7.1; R3 §12.5 | Safe Stop, forced kill, restart markers, unknown outcomes, duplicate avoidance, backup/restore, optional explicit missed schedules Ask |
| POC-R1-06 | Runtime Security Boundary | Critical | Current | R1 lines 497–502; R2 §7.1; R3 §12.5 | Direct HTTP/common hook registration/evaluation/default approval, IPC/renderer, account/logout/offline, rotation/revoke, secret/diagnostic/supply chain negative tests |
| POC-R1-07 | Knowledge Update Guard | High | Current | R1 lines 504–509; R2 §7.1; R3 §12.5 | Explicit confirmation and exact knowledge scope on every path, revoked permissions |
| POC-R2-01 | Extension Loading & Compatibility | High | Current | R2 §7.2; R3 §12.5 | Actual package provenance/integrity, installed exports, policy registration, clean-machine native Windows first then macOS/Ubuntu, provisioning/upgrade/repair, selected license inventory |
| POC-R2-02 | Side-effect Approval Enforcement | Critical | Current | R2 §7.2 lines 644–665; R3 §12.5 | Direct HTTP default approval behavior, registered/evaluated policy vs hook entry, missing/hung policy, RPC/nested/resumed/background, exact version/current grant, explicit schedules Ask |
| POC-R2-03 | Budget Enforcement | Critical | Current | R2 §7.2 lines 667–685; R3 §12.1 | EP-01–07 physical admission or conservative bound, direct HTTP and nested side effects, credential route/rotation, retries/fallback/concurrency, Safe Stop settlement vs new inference, outstanding/unknown recovery, optional schedule re-admission |
| POC-R2-04 | Structured Business Artifacts | High | Current | R2 §7.2 lines 687–700; R3 §12.4 | PKG-01–10, exact original-byte integrity, manual versions, restore, disk full/partial writes, selective sharing/offline conflicts and export recovery |
| POC-R2-05 | Image Extension & Review | High | Current | R2 §7.2 lines 702–718; R3 §12.2 | Native media/review, critical gates, Vietnamese typography, protected regions, producer late adoption, provider entitlement and all-attempt cost (with R2-03) |
| POC-R2-06 | Facebook Publishing Integration | Critical | Deferred | R2 §7.2 lines 720–734; R3 §12.5 | Deferred; preserve historical objective/priority/criteria, no execution |


## 23. Source Integrity Registry

Coordinator reported independently re-fetching SC-R6-01–10 (10/10) and LIC-R6-01–02 (2/2), no mismatch. Git-reported SHA matching is not independent hash recomputation, signed-release verification, exhaustive source audit or runtime validation. Selected ranges denote relevant excerpts, not full-file control-flow audit. Every implementation row uses repository `openclaw/openclaw` and immutable commit `6ea542fd97e2876aa4c871ccc494ed5419a03c5c` (shared fields apply individually). URL pattern `https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/<path>`. No new source fetch in consolidation.

### 23.1. Ten new implementation anchors (E2 bounded)


| Source ID | Source path | Full Git Blob SHA | Inspected lines | Verified Scope | R6 findings | Remaining Verification |
|---|---|---|---|---|---|---|
| SC-R6-01 | src/gateway/tools-invoke-http.ts | 0eb4ecfd9e04a32712cfa7f22a628bc07af91b21 | 51–155 | HTTP auth/revalidation/direct invocation; no explicit approvalMode | F04 | Caller variants, installed policy, default approval, nested provider dispatch |
| SC-R6-02 | src/gateway/tools-invoke-shared.ts | 787a7c4eac7525f8892bcda6e668ab5c0ccb4de2 | Selected 317–413, 415–477, 492–551; 556–610 | Session/tool authorization, common hook, blocked result, current assertion, MCP authority and execute; forwards params.approvalMode | F04 | All callers/inner effects, registry, approval semantics |
| SC-R6-03 | src/gateway/server/ws-connection/connect-auth.ts | 3865b8917c40ed627c0f5bda07a588ce059a1ead | Selected 71–155, 167–237, 240–299 | Auth state and rejection branches | F03 | Full signature/auth call graph, exceptions |
| SC-R6-04 | src/gateway/server/ws-connection/connect-device-pairing.ts | 30b801724561206581eedcd0c39912efc733ac37 | Selected 69–77, 132–148, 188–240 | Paired device authority and scope-upgrade recheck | F03 | Pairing exceptions/effective revocation |
| SC-R6-05 | src/gateway/server-methods/request-authorization.ts | 147edc6d30606f1c37938a23cdb41c97448b7c39 | Selected 202–240, 242–321, 338–371 | Method/profile/startup admission | F03 | All method classes, effective business authority |
| SC-R6-06 | src/gateway/server-methods.ts | 1d1a0039838b85408d701bb83b986d04fd2a8ea5 | 134–211; selected 390–430 | Root admission, pending-owner continuation/rootless exceptions, rate limit, authorization dispatch | F03/F12 | Nested/exception paths, physical attempt/closure reachability |
| SC-R6-07 | src/gateway/http-request-authority.ts | 6870315c2b9cb9d1ec6b5859f301bbfb92292aae | Selected 43–114, 156–204 | Request lifetime/current authority assertion | F03/F04 | All transport and external side-effect authority propagation |
| SC-R6-08 | src/secrets/runtime.ts | 0a576465cf7fc57506b0768c291a8ffc0fe2c16f | Selected 118–270, 275–374, 416–450 | Secret assignment/snapshot prepare/activation | F08 | Supported surfaces, degraded owners, refresh/revoke/effective route |
| SC-R6-09 | src/gateway/server-run-shutdown.ts | c60a799a1c7d43becc3568302d1ccb96bd4d0dc0 | 28–138 | Restart-marker persistence, cancellation, resource settlement | F14 | Shutdown call graph, actual exit/restart, remote producer outcome |
| SC-R6-10 | src/gateway/server-close.ts | 9b36d2bb01f37e89fe35b16a7a69de7f51483edf | Selected 103–143, 230–429 | HTTP close/hooks/resource cleanup/timeout branches | F14 | Actual settlement, process ownership and business persistence |


### 23.2. Pinned licenses and inherited references (not extra implementation anchors)

| ID | Repository | Immutable commit | Source path | Full Git Blob SHA | Inspected lines | Verified scope / finding | Remaining verification |
|---|---|---|---|---|---|---|---|
| LIC-R6-01 | openclaw/openclaw | 6ea542fd97e2876aa4c871ccc494ed5419a03c5c | LICENSE | ed064819ab537575d0cad902f7e5af4a3488b1d0 | Full license text | MIT documentary, F20 | Actual package and transitive distribution |
| LIC-R6-02 | openclaw/lobster | 85307ff538c0052f989f50c1c94f2ea7f199971a | LICENSE | 1543cae6ce47f9cc0f99bac40c186702cc8374a6 | Full license text | MIT documentary, F20 | Actual dependency/package distribution |
| SC-R5-01 inherited | openclaw/openclaw | 6ea542fd97e2876aa4c871ccc494ed5419a03c5c | packages/gateway-protocol/package.json | aafa02cc70b68aaed8098d2248a505791b2f066d | R6 re-fetch 1–30 | MIT declaration matches R5, F20 | Published tarball/license files |
| SC-R5-02 inherited | openclaw/openclaw | 6ea542fd97e2876aa4c871ccc494ed5419a03c5c | packages/gateway-client/package.json | 58cfe99d1f643718354fb29ec0c41b44133a4d2f | R6 re-fetch 1–30 | MIT declaration matches R5, F20 | Published tarball/license files |

Historical source registries: R1 §17 (official/source references), R2 §8 (including trusted policies and hooks), R3 §13 (EP/route evidence), R4 §20 (Lobster, approval, Cron and recovery), R5 §21 (client/protocol, scopes/artifacts). Canonical anchors remain unchanged; no new independent re-fetch asserted except recorded R6 retrieval/review.

### 23.3. Official documentation references (29 retained)

All reference URLs and documentary observations inherited from R6 Draft 0.1, originally reported retrieved 2026-11-27; living snapshots may predate that date and do not prove immutable release behavior. No new web retrieval in consolidation. Search excerpts, versioned standards, provider terms, unpinned upstream licensing and pinned implementation are separate categories. RFC 9700 retrieval previously failed, not a verified source. Electron full text extraction incomplete. D-R6-14 is capability reference, not redaction audit.


| ID | Official reference | Evidence category/version/date | Scope | Finding mapping |
|---|---|---|---|---|
| D-R6-01 | [OpenClaw Security](https://docs.openclaw.ai/gateway/security) | Living official docs | Gateway trust model | R6-F02 |
| D-R6-02 | [Tools Invoke HTTP API](https://docs.openclaw.ai/gateway/tools-invoke-http-api) | Living official docs | Shared-secret operator semantics | R6-F04 |
| D-R6-03 | [Sandboxing](https://docs.openclaw.ai/gateway/sandboxing) | Living official docs | Tool sandbox | R6-F02/F05 |
| D-R6-04 | [Sandbox vs Tool Policy vs Elevated](https://docs.openclaw.ai/gateway/sandbox-vs-tool-policy-vs-elevated) | Living official docs | Distinct restrictions | R6-F02/F05 |
| D-R6-05 | [Secrets Management](https://docs.openclaw.ai/gateway/secrets) | Living official docs | SecretRef and snapshots | R6-F08 |
| D-R6-06 | [Auth Credential Semantics](https://docs.openclaw.ai/auth-credential-semantics) | Official search excerpt | Credential ownership | R6-F08 |
| D-R6-07 | [SecretRef Credential Surface](https://docs.openclaw.ai/reference/secretref-credential-surface) | Official search excerpt | Supported fields/constraints | R6-F08 |
| D-R6-08 | [Secure File Operations](https://docs.openclaw.ai/gateway/security/secure-file-operations) | Living official docs | File-boundary primitives | R6-F17 |
| D-R6-09 | [Dependency Locking](https://docs.openclaw.ai/gateway/security/dependency-locking) | Living official docs | Source/package distinction | R6-F07 |
| D-R6-10 | [Backups](https://docs.openclaw.ai/install/backups) | Living official docs | Backup/restore | R6-F16 |
| D-R6-11 | [Backup CLI](https://docs.openclaw.ai/cli/backup) | Living official docs | Operation contracts | R6-F16 |
| D-R6-12 | [Rollback and Recovery](https://docs.openclaw.ai/install/updating/rollback-and-recovery) | Living official docs | Compatible recovery guidance | R6-F16/F22 |
| D-R6-13 | [Logging](https://docs.openclaw.ai/logging) | Living official docs | Logging/redaction | R6-F23 |
| D-R6-14 | [Diagnostics Export](https://docs.openclaw.ai/gateway/diagnostics) | Capability reference | Diagnostics; payload unverified | R6-F23/F24 |
| D-R6-15 | [Electron Security](https://www.electronjs.org/docs/latest/tutorial/security) | Living official docs | Renderer/IPC | R6-F19 |
| D-R6-16 | [Tauri v2 Security](https://v2.tauri.app/security/) | Living official docs v2 | Permissions/capabilities | R6-F19 |
| D-R6-17 | [RFC 8252](https://www.rfc-editor.org/rfc/rfc8252) | Versioned standard October 2017 | Native OAuth external browser/PKCE | R6-F10 supporting |
| D-R6-18 | [Windows Credential Handling](https://learn.microsoft.com/en-us/windows/win32/SecBP/handling-passwords) | Living official docs | Credential Manager/DPAPI candidates | R6-F09 supporting |
| D-R6-19 | [Windows Credential Locker](https://learn.microsoft.com/en-us/windows/apps/develop/security/credential-locker) | Living official docs | Storage/roaming | R6-F09 supporting |
| D-R6-20 | [Apple Keychain Services](https://developer.apple.com/documentation/Security/keychain-services) | Living official docs | OS credential storage | R6-F09 supporting |
| D-R6-21 | [Secret Service API](https://specifications.freedesktop.org/secret-service/) | Official specification; exact version not recorded | Linux secret service | R6-F09 supporting |
| D-R6-22 | [OpenAI Terms of Use](https://openai.com/policies/terms-of-use/) | Provider terms; reported effective 2026-01-01 | Consumer terms | R6-F21 |
| D-R6-23 | [OpenAI Services Agreement](https://openai.com/policies/services-agreement/) | Provider terms; reported effective 2026-01-01 | API/business terms | R6-F21 |
| D-R6-24 | [Node.js License](https://github.com/nodejs/node/blob/main/LICENSE) | Upstream unpinned | Core and third-party obligations | R6-F20 supporting |
| D-R6-25 | [Bun License](https://github.com/oven-sh/bun/blob/main/LICENSE.md) | Upstream unpinned | Core/additional license | R6-F20 supporting |
| D-R6-26 | [Electron License](https://github.com/electron/electron/blob/main/LICENSE) | Upstream unpinned; full text incomplete | Actual license verification Pending | R6-F20 supporting |
| D-R6-27 | [Tauri Repository Licenses](https://github.com/tauri-apps/tauri) | Upstream unpinned | MIT/Apache candidates | R6-F20 supporting |
| D-R6-28 | [ComfyUI Repository](https://github.com/Comfy-Org/ComfyUI) | Upstream unpinned | GPL-3.0 declaration | R6-F20 supporting |
| D-R6-29 | [SIL Open Font License FAQ](https://openfontlicense.org/ofl-faq/) | OFL 1.1 FAQ update 7 November 2023 (reported) | Font redistribution/modification | R6-F20 supporting |


## 24. Unresolved Requirements & Conditional Blockers

Comprehensive Hard Budget Enforcement remains sole inherited formal mandatory Architecture Validation Gate OPEN. Complete admission/upper bounds, retries/fallback, concurrent reservations and unknown charges unproven. No new formal gate created.

| UB ID | Unresolved mandatory requirement | Remaining verification |
|---|---|---|
| UB-01 | Business authorization | Gateway authority not account/object authority; all-path enforcement |
| UB-02 | Mandatory Account & authenticated offline access | RD-R6-02/03 policy directions approved; exact offline permissions, duration, session/token/IdP, logout/unlock and runtime validation unresolved |
| UB-03 | Safe Stop & Resume | Native shutdown partial; end-to-end preservation, settlement/recovery not demonstrated |
| UB-04 | Private data and credential isolation | Host/plugin/renderer/account/egress, rotation/revocation |
| UB-05 | Publication Package integrity | Exact accepted bytes/version/provenance, restore/export validation |
| UB-06 | Cross-platform zero-terminal installation | Actual platform packages/native compatibility and clean-machine tests |
| UB-07 | Production content quality | Critical Failure Gates and approved benchmark not executed |
| UB-08 | Selective collaboration | Permission/conflict/partial sync, private cost visibility implementation |

UB IDs are not formal gates/risks. Conditional blockers: uncleared provider OAuth entitlement/terms (route not qualified); Lobster cannot meet sandbox/secret/ownership (optional omission candidate); native image edits fail protected regions (evaluate editing/composition alternatives); SDK published package incompatible (evaluate supported public interfaces); local hardware/quality insufficient (review candidates); weight redistribution restricted (do not bundle uncleared artifact). None demonstrates need for Core fork. Do not silently drop mandatory capability to solve a gap.

## 25. Review Corrections Resolution

| Correction | Consolidation disposition | Remaining validation/acceptance |
|---|---|---|
| RV-R6-01 | §23 registry standardized, 10 new implementation and 2 license anchors, 12/12 Coordinator-reported matches; inherited SDK re-fetch separate | No recomputation, exhaustive audit, or runtime claim |
| RV-R6-02 | §6.2 direct HTTP chain, missing explicit approvalMode and forwarding documented; F04 E2 bounded; §22 PoC criteria | Actual registry/evaluation/default approval/inner provider paths |
| RV-R6-03 | §9.2/10 root/nested/pending/rootless/settlement vs new inference; F12/F14 E2 bounded; optional schedules Ask | All dispatch paths and shutdown/remote settlement tests |
| RV-R6-04 | §19 restored all R5 FR taxonomy and scope, retained NFR implications and explicitly noncanonical R6 draft candidate taxonomy; readiness separate | No taxonomy additions/removals; all requirements pending validation |
| RV-R6-05 | §14/23 preserved 29 docs and finding mappings, source/license/terms distinctions; Electron limitation, RFC 9700 excluded | Actual selected artifacts and provider terms clearance |
| RV-R6-06 | §21 canonical historical risks and accepted two new Critical risks; §24 UB-01–08 preserved | 59 risk inventory; no risk closure or new gates |
| RV-R6-07 | Plain Markdown, consolidated policy/evidence/matrices/handoff; no decorative UI or duplicated registry IDs | Accepted at document review |

All seven corrections accepted by Project Coordinator at final document review on 2026-11-28. Acceptance is documentary, not runtime validation.

## 26. Research Limitations & Capability & Gap Analysis Handoff

- R6 Draft 0.1 is conversational source; consolidation does not independently reperform R1–R6 research. Source snippets and previously reported official references are retained with limitations, not re-fetched. Coordinator matching Git blob SHAs is reported review evidence, no cryptographic recomputation or full call graph audit.
- Published SDK/package/installer, complete dependency graph, exact license inventory, provider entitlement and price ceilings, OS behavior, all-path policy/monetary admission and remote recovery unverified. No E3/E4, benchmark or execution. Current product policies do not imply implementation selected.
- R5 §24.3 dispositions: security §5–6/18; account/credentials §7–8/12; acceptance/quality §11/17; budget §9; Safe Stop/RS §10/18; privacy/offline/sync §8/12; platform §13; licensing §14/23; upgrade §15; observability §16. Deployment stays local orchestration plus selective sync/account; no selected topology.

Handoff questions (not answered as official gap analysis): which native capabilities can be reused directly, configured or extended via skills/tools/plugins; which need external integration versus application-owned business rules; which gaps need existing PoC; which mandatory unresolved requirements affect viability; optional Lobster/Goal/Cron/provider routes that may be omitted if insufficient value; constraints on architecture selection (budget coverage, security, offline, durability, quality, distribution, platform). Preserve all historical registries and scope overlays, especially EP-01–07, PKG-01–10, RS-01–23 and 13 PoCs. No new R7.

**Checkpoint closure:** R6 Technical Research PASS; RD-R6-01–05 Approved; R6-01/02 accepted; RV-R6-01–07 accepted. Document v1.0 — Research Checkpoint Approved by Project Coordinator on 2026-11-28. Coordinator verified submitted file hash, registry IDs/counts, R5 FR mapping, historical risk names/severities, source SHA continuity against the draft and approved policy/correction content. No new independent source retrieval or runtime testing at closure. R1–R6 research complete. Hard Budget Gate OPEN; UB-01–08 unresolved. Architecture Approval not granted; Technology Stack Selection Pending; Capability & Gap Analysis, PoC Execution Plan/execution, Technical Roadmap and implementation Not started. Project Knowledge consolidation is a separate Coordinator action after checkpoint closure.
