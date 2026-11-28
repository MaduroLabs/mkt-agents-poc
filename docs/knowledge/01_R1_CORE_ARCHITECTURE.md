# R1 — OpenClaw Core Architecture

## 1. Document Metadata & Research Status

| Field | Value |
|---|---|
| Document | `01_R1_CORE_ARCHITECTURE.md` |
| Document version | 1.0 |
| Project | MKT Agents |
| Research area | R1/6 — Core Architecture |
| Research date | 2026-11-26 |
| Checkpoint approval date | 2026-11-26 |
| Research baseline | OpenClaw `2026.11.10` (stable version reported by R1) |
| Product baseline | PRD v0.1 — approved |
| Project knowledge | `00_PROJECT_KNOWLEDGE.md` v1.0, 2026-11-26 |
| Status | Research Checkpoint — Approved |
| Architecture approval | Not granted |
| PoC / implementation | Not started |
| Next research area | R2 — Extensibility: Skills, Tools, Plugins |

**Purpose:** lưu kết quả R1 dưới dạng nguồn tham chiếu kỹ thuật có thể tái sử dụng cho AI, Capability Mapping, Gap Analysis, PoC planning và Architecture Proposal của MKT Agents.

**Authority:** tài liệu này ghi nhận kết quả nghiên cứu đã được chủ dự án phê duyệt ở mức Research Checkpoint. Không phải ADR, Technical Design, Implementation Specification hoặc Architecture Approval. Không thay đổi PRD v0.1.

**Provenance:** tổng hợp từ toàn bộ báo cáo R1 trong cuộc trao đổi ngày 2026-11-26 và Project Knowledge. Các nhận định kỹ thuật và URL được kế thừa từ R1; không thực hiện nghiên cứu web, kiểm thử hay xác minh source mới trong lần tổng hợp này. Những chi tiết chưa được kiểm tra tại release tag phải giữ nguyên trạng thái chưa xác minh. Evidence Level E1 phản ánh việc đối chiếu tài liệu chính thức được báo cáo trong R1, không phải một lần xác minh độc lập mới.

### 1.1. Statement classification

| Type | Meaning |
|---|---|
| FACT | Capability hoặc behavior được ghi nhận từ nguồn kỹ thuật; phải đọc cùng Evidence Level và giới hạn phiên bản. |
| HYPOTHESIS | Giả thuyết hoặc suy luận kỹ thuật áp dụng cho MKT Agents, cần kiểm chứng. |
| PROPOSAL | Định hướng nghiên cứu hoặc phương án tích hợp chưa được phê duyệt. |
| APPROVED DECISION | Quyết định đã được chủ dự án phê duyệt rõ ràng; chỉ áp dụng trong phạm vi được duyệt. |

### 1.2. Evidence Level

| Level | Definition |
|---|---|
| E0 | Technical hypothesis. Bao gồm suy luận, đánh giá khoảng trống hoặc đề xuất chưa được kiểm chứng trực tiếp cho MKT Agents. |
| E1 | Official documentation verified. Tài liệu chính thức/release notes được đối chiếu trong R1; không chứng minh behavior thực tế trên máy. |
| E2 | Version-pinned source code verified. Source được kiểm tra tại đúng release tag hoặc commit đã xác định tương ứng. |
| E3 | Proof of Concept verified. Có PoC thực thi và kết quả xác minh. |
| E4 | Integrated environment verified. Có kết quả xác minh trong môi trường tích hợp thực tế. |

Không nâng mức bằng chứng chỉ vì một proposal đã được duyệt để nghiên cứu. Source trên `main` chỉ là bằng chứng tham khảo, không đủ điều kiện E2. Registry tại mục 13 là nguồn chuẩn cho Evidence Level của từng Research Finding ID. R1 hiện không có finding E2, E3 hoặc E4.

## 2. Executive Summary

- OpenClaw là Gateway-centric Agent Runtime, không chỉ là thư viện gọi LLM. R1 ghi nhận native agent loop, tool execution, session management, streaming, persistence, concurrency và sub-agent delegation. [R1-F01–F07]
- Các capability này giảm nhu cầu tự phát triển runtime như định hướng Forma Core trước đây. Không có căn cứ hiện tại để viết lại agent loop hoặc fork OpenClaw. [R1-F04, R1-F14; PROPOSAL]
- Agent runtime state không tương đương content workflow state. Session/transcript không thay thế Content Brief, Creative Plan, approval, asset versioning hoặc publishing state. [R1-F08; HYPOTHESIS / design implication]
- Workspace/memory cung cấp context primitives, không mặc định đáp ứng knowledge hierarchy, phạm vi Product/Brand hoặc Knowledge Update Policy của MKT Agents. [R1-F09]
- Agent separation không tạo ra security isolation tuyệt đối. Gateway được thiết kế quanh một trust boundary, không phải hostile multi-tenant boundary. [R1-F10, R1-F11]
- Gateway Protocol và Plugin SDK là các integration surfaces cần ưu tiên khảo sát trước khi xem xét internal embedding/fork. [R1-F12; PROPOSAL]
- Kết quả R1 củng cố lựa chọn OpenClaw ở mức nghiên cứu tài liệu; chưa chứng minh production readiness, chất lượng đầu ra, khả năng recovery end-to-end hoặc khả năng thực thi trên Windows/macOS/Ubuntu.

## 3. Research Baseline & OpenClaw Version

### 3.1. Reported baseline

| Item | R1 result | Reference |
|---|---|---|
| Stable version tại ngày nghiên cứu | `2026.11.10`, theo đối chiếu npm registry, GitHub Releases và release notes được báo cáo trong R1 | S01, S02, S03, S22 |
| Research date | 2026-11-26 | R1 report |
| Runtime environment | Node.js | S01, S03, S22 |
| Node.js requirement được R1 ghi nhận | Node.js 24.16.0+ trong nhánh 24.x hoặc 26.1.0+ trong nhánh 26.x | S03, S22 |
| Core implementation | TypeScript | S01, S07 |
| Gateway protocol | WebSocket / JSON | S04, S16, S17 |
| Default Gateway address | `127.0.0.1:18789` | S04, S16 |
| Distribution | npm package | S22 |
| Default runtime storage | SQLite | S03, S21 |
| Alternative runtime storage | PostgreSQL cho shared state và agent stores; R1 ghi nhận hỗ trợ từ dòng 2026.11.5 | S02, S03, S20 |

Các thông số trên là baseline lịch sử của R1, không phải yêu cầu technology stack của MKT Agents hoặc tuyên bố rằng phiên bản này tiếp tục là latest ở các giai đoạn sau. R1 cũng ghi nhận các cải tiến gần đây liên quan đến background task recovery khi Gateway restart; chưa xác minh semantics hay phạm vi bảo đảm phục hồi.

### 3.2. Source inspection scope

R1 báo cáo đã khảo sát tài liệu chính thức, repository, release notes và các phần source truy cập được trên `main`. Một số endpoint GitHub trả snapshot cũ; một số file không tải được tại `v2026.11.10`. Chưa có commit SHA hoặc source snapshot được pin và kiểm tra đầy đủ.

Source paths được R1 ghi nhận (inventory tham khảo; không phải danh sách file đã xác minh đầy đủ tại release tag):

| Path / interface | Responsibility |
|---|---|
| `src/gateway/` | Gateway server, RPC dispatch |
| `src/gateway/server-methods/` | RPC handlers |
| `packages/gateway-protocol/` | Protocol schema |
| `src/agents/embedded-agent-runner/` | Embedded agent execution |
| `packages/agent-core/` | Agent core và runtime contracts |
| `src/agents/sessions/` | Session management và persistence |
| `src/agents/harness/` | Harness registry/lifecycle |
| `src/agents/agent-tools*.ts` | Tool definitions và execution policy |
| `src/llm/` | Model/provider runtime |
| `openclaw/plugin-sdk/*` | Extension contracts (module/interface notation, không khẳng định đây là source directory) |

Các source anchors được nêu trong R1: S07 và SC01–SC03. Mọi chi tiết phụ thuộc internal implementation phải được kiểm tra lại trên release pin trước khi dùng để triển khai.

## 4. Core Architecture Findings

### 4.1. Runtime responsibility

FACT (E1; R1-F01–F03, R1-F05–F07): Gateway là tiến trình trung tâm hoạt động lâu dài, cung cấp runtime services và điều phối request từ Control UI, CLI/TUI hoặc external client. Agent runtime thực thi agent loop, kết hợp context, gọi model, thực thi tool và phát sự kiện. Runtime quản lý session, transcript và concurrency. [S04–S10, S14–S17]

Logical execution view (mô tả khái quát, không phải call graph tại release pin):

```text
Client (Control UI / CLI / External App)
  -> Gateway (RPC, authentication, event dispatch)
  -> Agent/session resolution and execution queue
  -> Embedded agent loop
       -> Context / workspace / skills / hooks
       -> Model providers
       -> Tools / tool execution
  -> Runtime events and persistence
```

### 4.2. Runtime versus application responsibility

| OpenClaw primitives | MKT Agents business responsibilities |
|---|---|
| Agent execution, inference, tool calls | Content Brief và Creative Plan |
| Session, conversation history | Content lifecycle, approval, versioning |
| Workspace, memory, context | Company/Brand/Product/Channel/User/Content knowledge scoping |
| Runtime events, queue, concurrency | Kanban, Creative Workspace, progress và cost policy |
| Runtime state, auth profiles | Selective sync, business permissions, publishing state |

HYPOTHESIS (E0; R1-F08, R1-F09): OpenClaw cung cấp execution primitives; MKT Agents cần bổ sung nghiệp vụ mà các primitive này không trực tiếp biểu diễn. Không suy diễn rằng toàn bộ phần bổ sung phải là infrastructure mới hoặc database riêng đã được chọn.

PROPOSAL (E0; R1-F04, R1-F14): tận dụng runtime hiện có, chỉ xem xét thay đổi core khi public interfaces không đáp ứng và blocker đã được chứng minh.

## 5. Gateway & Integration Interfaces

FACT (E1; R1-F01, R1-F02): Gateway expose WebSocket/JSON protocol có schema cho request, response và event. External client có thể gửi yêu cầu và nhận runtime events. Địa chỉ mặc định được ghi nhận tại mục 3. [S04, S16, S17]

| Surface | Responsibility | R1 position |
|---|---|---|
| Gateway Protocol | External client communication | Ưu tiên khảo sát RPC, authentication, streaming và subscriptions |
| Plugin SDK | Runtime extension contracts | Ưu tiên nghiên cứu tại R2 |
| Internal packages, ví dụ `@openclaw/agent-core` | Internal runtime implementation | Chưa chứng minh public embedding contract ổn định; không mặc định import trực tiếp |

PROPOSAL (E0; R1-F12): ưu tiên public integration surfaces trước internal source. MKT Agents có thể gửi yêu cầu creative brainstorming kèm context hiện tại qua Gateway, nhận stream và tool events, sau đó quản lý Creative Plan dưới dạng deliverable nghiệp vụ. Khả năng chuyển kết quả sang dữ liệu có cấu trúc, phạm vi RPC, authentication, reconnect và lifecycle management cần được kiểm chứng.

Source observations được báo cáo tại R1 (chỉ `main`, không phải E2): Gateway agent RPC handlers/turn service (SC01); runtime architecture và harness/provider/extension contracts (S07); Gateway chat event conversion/subscriptions (SC03).

Xem POC-R1-01, POC-R1-05, R1-07, R1-08, R1-10.

## 6. Agent Lifecycle & Session Management

### 6.1. Agent execution lifecycle

FACT (E1; R1-F03, R1-F05; S05, S06):

1. Receive request, resolve agent và session, admission vào queue.
2. Assemble context từ instructions, workspace, skills và session history.
3. Invoke model; thực thi tool nếu cần; trả tool result và lặp inference.
4. Stream events/responses, persist runtime data trong quá trình thực thi.
5. Finalize response/run status hoặc kết thúc do lỗi, timeout, cancellation.

| Capability | R1 classification |
|---|---|
| Agent loop, model invocation, context assembly | Native |
| Tool execution, streaming, lifecycle events | Native |
| Run timeout | Native / Configuration |
| Run cancellation | Native; exact scope cần kiểm chứng |
| Content lifecycle transition | Custom Development |
| Creative concept approval | Integration / Custom business logic; R4 pending |

R1-F08 (HYPOTHESIS / design implication, E0): một agent run có thể thành công nhưng content brief vẫn đang `Awaiting Concept Approval`. Một content workflow gồm nhiều công đoạn, mỗi công đoạn có thể sử dụng một hoặc nhiều run. Không dùng run status trực tiếp thay cho business status.

### 6.2. Agent, session và sub-agent

FACT (E1; R1-F06, R1-F07; S08–S10, S14):

- Agent: execution persona/configuration với workspace, instructions, model policy, auth profiles và session store phù hợp.
- Session: conversation/execution context do runtime quản lý; một agent có thể phục vụ nhiều session.
- Sub-agent: child execution có session riêng, dùng cho delegation hoặc parallel work; R1 ghi nhận các công cụ `sessions_spawn`, `sessions_send` và cơ chế nhận kết quả từ child session.

PROPOSAL: weekly planning có thể tách trend research, competitor research và content history review thành các tác vụ song song, sau đó tổng hợp 7 brief. Chỉ dùng multi-agent nếu có lợi ích đo được; không mặc định caption đơn giản cần nhiều agent hoặc mỗi vai trò Marketing phải là một agent riêng.

| Candidate topology | Advantage | Limitation |
|---|---|---|
| Single agent / multiple sessions | Ít cấu hình, đơn giản | Phải quản lý context theo brief |
| Multiple specialist agents | Instructions/policy riêng | Handoff và coordination phức tạp hơn |
| Main agent + dynamic sub-agents | Delegation linh hoạt, chạy song song | Cost, latency, recovery cần kiểm soát |
| Agent per brief | Phân tách workspace mạnh hơn về mặt tổ chức | Tăng agent state; không tự tạo security isolation |

Không có agent topology hoặc số lượng agent được chốt. Không chuyển nguyên mô hình 13 agents của Forma Core sang MKT Agents. [POC-R1-04]

### 6.3. Session interface inventory

Các RPC được R1 ghi nhận từ tài liệu Gateway/session (S16, S17); exact schemas, availability và behavior theo phiên bản cần kiểm tra tại release pin:

| RPC | Purpose |
|---|---|
| `sessions.create` | Tạo session |
| `sessions.list` | Liệt kê session |
| `sessions.patch` | Cập nhật metadata/configuration |
| `sessions.subscribe` | Đăng ký session events |
| `chat.send` | Gửi message |
| `chat.history` | Truy xuất chat history |
| `chat.abort` | Hủy chat run |
| `sessions.abort` | Dừng công việc đang thực thi trong session |

R1 ghi nhận daily/idle reset là opt-in trong tài liệu hiện hành và có archive/maintenance policies. Chưa kiểm chứng các mặc định này trên installation cụ thể. Source session manager trên `main` được báo cáo có session tree, branching và persistence logic (SC02); không đạt E2.

### 6.4. Brief-to-session mapping

HYPOTHESIS (E0): mỗi brief có thể liên kết với một session chính để người dùng chuyển đổi giữa nhiều brief và tiếp tục hội thoại. Không chốt cardinality, mapping schema hoặc topology.

Cần kiểm tra session key/ID stability qua restart/reset/archive, context injection cập nhật theo run, model switching trong session, lifecycle khi brief bị xóa/archive, retention và compaction. [POC-R1-02, POC-R1-05]

Session history không nên là nguồn duy nhất cho Kanban state, approved Creative Plan, selected image version, manual caption, publishing configuration và brief access permissions. [R1-F08; PROPOSAL]

## 7. Workspace, Memory & Context Management

### 7.1. Workspace and memory primitives

FACT (E1; S08, S11–S13): OpenClaw cung cấp agent workspace và bootstrap/instruction files. Các ví dụ R1 ghi nhận:

| File | Typical purpose |
|---|---|
| `AGENTS.md` | Operational instructions |
| `SOUL.md` | Persona / behavior |
| `USER.md` | User information / preferences |
| `MEMORY.md` | Long-term memory |
| `memory/` | Memory notes/files |
| `skills/` | Workspace-specific skills |

Workspace instructions có thể được đưa vào context. Memory retrieval/flush trước compaction và memory consolidation phụ thuộc cơ chế, configuration/plugin tương ứng. Không mặc định mọi capability memory đều tự động bật.

### 7.2. Knowledge scope mapping

| PRD scope | Potential runtime primitives | Gap / concern |
|---|---|---|
| Company | Instructions, context injection | Business scope và rules |
| Brand | Memory, reference files, injection | Brand identity/rules chính thức, shared knowledge |
| Product | Product-specific context injection | Phân tách dữ liệu giữa sản phẩm |
| Channel | Page-specific context injection | Channel rules, content history, publishing config |
| User | Instructions, memory, model settings | Private preference/feedback |
| Content | Session + business data | Brief, deliverable versions, approvals, state |

HYPOTHESIS (E0; R1-F09): R1 chưa tìm thấy native domain model đáp ứng đầy đủ Company → Brand → Product → Channel → Brief. Đây là nhận định về gap theo phạm vi khảo sát, không phải chứng minh tuyệt đối rằng không tồn tại extension phù hợp.

| Knowledge requirement | R1 classification |
|---|---|
| Persistent runtime memory | Native |
| Memory search | Native / Configuration |
| Temporary context | Native / Integration |
| Brand/Product scope classification | Integration / Custom Development |
| Propose rules from feedback | Skill / Integration |
| Require confirmation for business knowledge writes | Integration / Custom Development |
| Sync Brand/Product Knowledge among members | Integration / Custom Development |

APPROVED DECISION (PRD): Persistent Knowledge chỉ cập nhật sau xác nhận người dùng và xác định scope; One-time Context chỉ áp dụng trong lần làm việc tương ứng.

PROPOSAL: phân biệt runtime memory với business knowledge chính thức. Không để agent tự do ghi Brand Knowledge/Product Knowledge qua `MEMORY.md` hoặc công cụ filesystem nếu có thể vượt qua approval policy. Không dựa duy nhất vào prompt để cưỡng chế approval hoặc permission. [R1-02, R1-03; POC-R1-03, POC-R1-07]

### 7.3. Compaction

FACT (E1; S13): compaction rút gọn context dài bằng summary và giữ lại các phần hội thoại thích hợp; không đồng nghĩa với việc toàn bộ transcript đã bị xóa.

HYPOTHESIS (E0): summary có thể làm mất chi tiết quan trọng của creative requirements. Các yêu cầu đã duyệt (ví dụ font, màu nền, hình dạng bao bì, thứ tự ảnh) cần có khả năng được giữ dưới dạng deliverable/business data chính thức, không phụ thuộc hoàn toàn vào summary. [R1-05]

## 8. Persistence & Concurrency

### 8.1. Runtime storage

FACT (E1; R1-F05, R1-F13; S03, S20, S21): R1 ghi nhận SQLite là default runtime storage và PostgreSQL được hỗ trợ cho shared state/agent stores. Runtime quản lý session/transcript; chi tiết layout, migration và schema cần đối chiếu release pin.

Cấu trúc disk giản lược được R1 ghi nhận (không phải storage contract đã pin hoặc inventory đã kiểm thử):

```text
~/.openclaw/
  openclaw.json
  state/
    openclaw.sqlite
  workspace/
    AGENTS.md
    SOUL.md
    USER.md
    memory/
  agents/
    main/
      agent/
        openclaw-agent.sqlite
      sessions/          # legacy, archive và session artifacts
```

Các đường dẫn/setting được R1 nêu: `OPENCLAW_STATE_DIR`, `OPENCLAW_CONFIG_PATH`, `OPENCLAW_WORKSPACE_DIR`, `agents.entries.*.workspace`, `agents.entries.*.agentDir`. Exact semantics, defaults và availability chưa được xác minh trên release pin.

PROPOSAL: xem xét runtime state directory riêng cho MKT Agents để tránh dùng chung installation state cá nhân đã tồn tại; truy xuất session/history qua supported APIs, không trực tiếp ghi database nội bộ. Chỉ bổ sung metadata/search/export integration khi cần, tránh sao chép toàn bộ transcript nếu runtime đã đáp ứng.

Runtime storage không đồng nghĩa với Sync Server. Việc có PostgreSQL không chứng minh selective sync, collaboration permissions hoặc private history separation đã được giải quyết. Không chọn SQLite/PostgreSQL làm application database trong R1.

### 8.2. Queue and concurrency

FACT (E1; R1-F07; S06, S14, S15): R1 ghi nhận session lanes/queue giúp tuần tự hóa các run cùng session; các session khác nhau có thể thực thi đồng thời trong giới hạn cấu hình/tài nguyên. Sub-agent có các giới hạn cấu hình cho child runs, nesting, số child sessions và timeout. Child runs vẫn chia sẻ Gateway resources; giới hạn per-session không phải toàn bộ resource budget.

| Requirement | R1 classification |
|---|---|
| Serialize same-session runs | Native |
| Concurrent runs across sessions | Native |
| Limit child runs | Configuration |
| Limit concurrent image requests | Unverified; phụ thuộc tool/provider |
| GPU/VRAM scheduling across local models | Integration / Custom nếu thực sự cần |
| Enforce brief-level budget | Business policy; chưa xác minh native hard limit |
| Business priority scheduling | Custom nếu có nhu cầu |

PROPOSAL: benchmark native concurrency và local inference provider trước khi cân nhắc hardware-aware scheduling. Không triển khai scheduler riêng chỉ vì có nhiều agent/model. [R1-06, POC-R1-04]

### 8.3. Persistence is not business durability

HYPOTHESIS (E0): session persistence, transcript recovery và background task improvements không tự chứng minh checkpoint, resume, retry, artifact recovery, no-duplicate publishing hoặc business state recovery. Client reconnect cũng cần kiểm tra reconciliation giữa run state và brief state. R4 sẽ nghiên cứu chi tiết. [R1-08, R1-09; POC-R1-05]

## 9. Security & Trust Boundaries

FACT (E1; R1-F10, R1-F11; S08, S11, S18, S19):

- Workspace không mặc định là filesystem sandbox.
- Agent có workspace/session store/auth profile riêng không đồng nghĩa security isolation tuyệt đối; quyền thực tế phụ thuộc tool policy, sandbox và authorization.
- Gateway trust model hướng tới một operator hoặc nhóm tin cậy lẫn nhau; không phải hostile multi-tenant security boundary.
- R1 ghi nhận tool allowlist/denylist, sandboxing, authorization, multi-user/session-sharing capabilities; không suy diễn các capability đó đáp ứng selective sync của PRD.

APPROVED DECISION (PRD): mỗi người có desktop riêng và API key riêng; private chat, prompt, feedback, assets, local AI configuration và credentials không đồng bộ mặc định. Brand Knowledge, Product Knowledge, shared deliverables và dữ liệu cộng tác được phép mới đồng bộ theo quyền.

PROPOSAL (E0): khảo sát runtime riêng theo người dùng/máy kết hợp selective sync của dữ liệu nghiệp vụ. Đây chỉ là candidate trust boundary, không phải deployment architecture đã duyệt.

```text
User A desktop + private runtime state  <->  Authorized business sync
User B desktop + private runtime state  <->  Authorized business sync

Sync scope: shared deliverables, Brand/Product Knowledge,
            permissions and required collaboration/account data.
Excluded by default: API keys, private chats/prompts/feedback/assets.
```

Cần đánh giá least privilege cho shell, filesystem, cross-session/cross-agent access, credentials, runtime configuration, external data transmission và publishing tool. Approval publishing phải được kiểm tra ở execution boundary, không chỉ bằng instructions. Chi tiết sandbox cross-platform, plugin trust và credential security chuyển sang R6. [R1-04, POC-R1-06]

## 10. Integration Options & Trade-offs

Tất cả các phương án dưới đây là PROPOSAL (E0), chưa được phê duyệt kiến trúc, chưa có benchmark/PoC.

| Option | Integration model | Advantage | Limitation |
|---|---|---|---|
| A — Gateway Client | External desktop client giao tiếp Gateway qua WebSocket/RPC | Đơn giản hơn; tách UI/runtime; ít phụ thuộc internal source | Phụ thuộc độ đầy đủ của RPC, events, authentication, lifecycle management |
| B — Gateway Client + Custom Plugins | A kết hợp plugin/custom tool/hooks | Bổ sung business capabilities mà không sửa core; tiềm năng tích hợp knowledge, review, approval, cost policy | Chi phí duy trì extensions; cần xác minh SDK contracts và compatibility |
| C — Direct Embedding / Fork | Import runtime internal packages hoặc duy trì fork | Tiềm năng kiểm soát sâu hơn | Coupling cao; maintenance/update risk; chưa chứng minh stable public embedding contract |

| Criterion | A | B | C |
|---|---|---|---|
| Initial simplicity | High | Medium | Low |
| Business extensibility | API-dependent | Potentially high | Potentially high |
| Coupling with internals | Low | Low–medium | High |
| Expected maintenance cost | Low | Medium | High |
| Research priority | High | High | Low |

PROPOSAL (R1-F12, R1-F14): khảo sát A trước, đánh giá B để lấp gap cụ thể, chỉ xem xét C nếu có blocker thực tế mà A/B không xử lý được. A và B có thể bổ sung cho nhau, không hàm ý phải chọn một phương án loại trừ phương án còn lại. Chưa chốt process topology, deployment, packaging hoặc desktop framework.

## 11. Implications for MKT Agents

### 11.1. Approved decisions inherited from PRD v0.1

- OpenClaw là Agent Runtime; Forma Core tạm dừng và giữ nguyên repository. Không xây dựng lại capability đã có giải pháp phù hợp.
- Open-source, local-first, desktop Windows/macOS/Ubuntu; mỗi người cài ứng dụng riêng; Local AI + Cloud AI; BYOK.
- Content & Media Production, static images first, Facebook Page first. Video và các social platform khác ngoài scope hiện tại.
- Chat + Kanban + Creative Workspace; nhiều brief; manual editing; human approval; interactive/semi-auto/full-auto modes theo quyền được cấp.
- Persistent/One-time Knowledge, scoped Company/Brand/Product/Channel/User/Content Context, user confirmation trước khi cập nhật Persistent Knowledge.
- Cost control và durable workflow là core requirements: usage tracking, soft/hard limits, bounded review/retry loops, pause/resume, recovery, tránh publishing trùng lặp.
- Single-user và multi-user; selective collaboration qua Sync Server; chia sẻ thành phẩm theo mặc định, Brand/Product Knowledge được đồng bộ; credentials và private working history không đồng bộ mặc định.
- Research Checkpoint R1 được phê duyệt ngày 2026-11-26, không phải Architecture Approval.

### 11.2. Research implications (not approved architecture)

| Area | Implication | Related IDs |
|---|---|---|
| Runtime reuse | Tận dụng native agent loop, session, queue, delegation, events trước khi bổ sung infrastructure | R1-F01–F07, R1-F14 |
| External application | Gateway API có triển vọng làm interface cho Chat/Creative Workspace; cần PoC và R5 | R1-F02, R1-F12; POC-R1-01 |
| Brief management | Tách runtime state khỏi business lifecycle; brief-to-session mapping là hypothesis | R1-F08; POC-R1-02, POC-R1-05 |
| Knowledge | Kiểm soát scope, version/approval của business knowledge; không dùng memory không giới hạn làm source of truth | R1-F09; POC-R1-03, POC-R1-07 |
| Cost | Usage metadata và native concurrency là primitives; chưa chứng minh brief-level hard budget hoặc local hardware scheduling | R1-06; POC-R1-04 |
| Privacy | Agent separation không đủ làm security boundary; runtime riêng theo user là candidate phù hợp selective sync | R1-F10, R1-F11; POC-R1-06 |
| Durability | Session persistence không chứng minh business recovery; cần R4 | R1-F05, R1-F08, R1-F13; POC-R1-05 |
| Maintainability | Ưu tiên public contracts, tránh direct database mutation/import internal source khi chưa cần | R1-F12, R1-F14; R1-07, R1-10 |

### 11.3. Decisions still pending

OpenClaw integration architecture, agent topology, Skills Registry, model/provider choices (bao gồm image provider), runtime packaging/deployment, desktop framework, frontend/backend stack, application database, sync architecture, authentication, collaboration protocol/permissions/conflict handling, open-source license, repository/Git/CI strategy và final technical roadmap vẫn chưa được chốt.

## 12. Functional Requirement Capability Mapping

R1 preliminary mapping, không phải final coverage assessment. Giữ nguyên phân loại nhóm FR của R1; một nhãn Native chỉ thể hiện capability thành phần, không có nghĩa toàn bộ FR được đáp ứng. Pending không đồng nghĩa unsupported.

Legend: N = Native; C = Configuration; S = Skill; I = Integration; D = Custom Development; L = Limitation; Pending = chưa đủ bằng chứng trong R1. Các nhận định về gap/integration là E0 cho đến khi được kiểm chứng; xem mục 13 về evidence cho runtime findings.

| FR ID | Requirement | R1 classification | Assessment / next research |
|---|---|---|---|
| FR-01 | Workspace Management | N, C, D | Có agent workspace/configuration; thiếu Marketing workspace domain. |
| FR-02 | Knowledge Management | N, I, D | Memory/context primitives; cần knowledge hierarchy, scope và approval policy. R2/R4. |
| FR-03 | Research & Weekly Planning | N, S, D | Agent execution/delegation; cần quy trình weekly planning và brief backlog. R2/R4. |
| FR-04 | Content Brief Management | N, D | Session hỗ trợ hội thoại; không thay thế brief lifecycle/management. R4. |
| FR-05 | Creative Brainstorming | N, S, I | Agent loop/session; cần Creative Plan integration. R2/R3. |
| FR-06 | Image Production | Pending | Chờ R3 xác minh image provider/capability. |
| FR-07 | Quality Control | Pending | Chờ R2/R3/R4: tools, vision và review loop. |
| FR-08 | Caption Production | N, S, I | Text generation; cần brand rules, approved image context và caption lifecycle. R2/R3/R4. |
| FR-09 | Publishing | Pending | R4/R5; chưa xác minh Facebook Page API, scheduling và no-duplicate publishing. |
| FR-10 | Asset Management | N, D | Workspace/file access; không thay thế Asset Library nghiệp vụ. R5. |
| FR-11 | Model Management | N, C, I | Model runtime/auth; provider capability và selection chi tiết tại R3. |
| FR-12 | Cost Management | N, I, D | Usage metadata được ghi nhận; chưa xác minh hard budget enforcement, provider cost và per-brief tracking. R3/R4/R6. |
| FR-13 | Automation & Recovery | N, C, I | Runtime persistence/lifecycle; business workflow durability chờ R4. Không loại trừ custom development sau gap analysis. |
| FR-14 | Collaboration | N, D, L | Multi-user/session sharing có trust boundary limits; chưa đáp ứng selective sync. R5/R6. |
| FR-15 | Manual Editing | D | Cần UI và thao tác chỉnh sửa thành phẩm. |
| FR-16 | Analytics & Feedback | Pending | Chưa đủ bằng chứng trong R1. |

NFR implications sơ bộ: extensibility/maintainability phụ thuộc public contracts (R2/R5/R6); privacy/security phụ thuộc trust boundary (R6); reliability, observability, cost efficiency và offline capability chưa được xác minh end-to-end (R3/R4/R5/R6); cross-platform compatibility, data portability, usability và content quality chưa được đánh giá thực tế. Không coi R1 là nghiệm thu NFR.

## 13. Research Findings Registry

Preserve IDs for cross-reference. Evidence assignment applies to the claim as phrased below, không nâng E1 thành E2 dựa trên source `main`. Các finding mang tính inference/proposal được giữ E0 dù có documentation làm cơ sở suy luận. E1 là mức tài liệu chính thức đã được báo cáo đối chiếu trong R1 (xem provenance mục 1).

| Finding ID | Type | Evidence Level | Finding | Reference / verification gap |
|---|---|---|---|---|
| R1-F01 | FACT | E1 | OpenClaw có Gateway-centric architecture. | S04; runtime topology cần kiểm tra ở deployment thực tế. |
| R1-F02 | FACT | E1 | Gateway cung cấp interface cho external client. | S04, S16, S17; POC-R1-01. |
| R1-F03 | FACT | E1 | OpenClaw có embedded agent runtime riêng. | S03, S05–S07; source `main` không đạt E2. |
| R1-F04 | PROPOSAL | E0 | Không cần xây dựng lại agent loop ở thời điểm hiện tại. | S05, S06; suy luận fit cho MKT Agents; cần PoC, không phải bảo đảm mọi requirement. |
| R1-F05 | FACT | E1 | Có native session management và persistence. | S09, S17, S21; SC02 tham khảo; POC-R1-02, POC-R1-05. |
| R1-F06 | FACT | E1 | Một agent có thể phục vụ nhiều session. | S08, S09; POC-R1-02. |
| R1-F07 | FACT | E1 | Có native sub-agent delegation và concurrency. | S06, S10, S14, S15; POC-R1-04. |
| R1-F08 | HYPOTHESIS | E0 | Agent session không tương đương content workflow. | S06, S09 + PRD lifecycle; design implication, cần R4. |
| R1-F09 | HYPOTHESIS | E0 | Memory không thay thế business knowledge hierarchy. | S11–S13 + PRD knowledge scopes; gap assessment, POC-R1-03, POC-R1-07. |
| R1-F10 | FACT | E1 | Workspace không mặc định là security sandbox. | S11, S18; POC-R1-06. |
| R1-F11 | FACT | E1 | Gateway không phải hostile multi-tenant security boundary. | S18, S19; POC-R1-06. |
| R1-F12 | PROPOSAL | E0 | Gateway API và Plugin SDK là integration surfaces cần ưu tiên nghiên cứu. | S01, S07, S16, S17; R2, R5, POC-R1-01. |
| R1-F13 | FACT | E1 | SQLite là runtime storage mặc định; có hỗ trợ PostgreSQL theo baseline R1. | S03, S20, S21; exact release schema/layout chưa xác minh. |
| R1-F14 | PROPOSAL | E0 | Chưa có căn cứ để fork hoặc thay đổi OpenClaw Core. | Đánh giá theo R1 và Project Knowledge; chỉ xem xét khi blocker được chứng minh. |

Evidence distribution: E0 = 5; E1 = 9; E2 = 0; E3 = 0; E4 = 0.

## 14. Technical Risk Registry

Risk severity giữ nguyên đánh giá R1 về tác động, không phải xác suất đã đo lường. Tất cả risk chưa được đóng; mitigation/validation dưới đây là định hướng nghiên cứu, không phải implementation đã duyệt.

| Risk ID | Risk | Severity | Validation / mitigation direction |
|---|---|---|---|
| R1-01 | Nhầm agent session với content workflow | High | Tách run/session state và brief lifecycle; R4; R1-F08. |
| R1-02 | Rò rỉ context giữa sản phẩm hoặc brief | High | Context scoping; POC-R1-03; R1-F09. |
| R1-03 | Agent tự cập nhật knowledge chưa được duyệt | High | Approval guard tại write boundary; POC-R1-07. |
| R1-04 | Shared Gateway không đáp ứng privacy boundary | High | Đánh giá trust boundary, access control, runtime separation candidate; POC-R1-06; R6. |
| R1-05 | Mất chi tiết nghiệp vụ do compaction | Medium | Giữ approved requirements/deliverables tách khỏi summary; POC-R1-02, POC-R1-03. |
| R1-06 | Concurrency gây quá tải máy local | Medium | Benchmark native concurrency và model provider; POC-R1-04; R3/R6. |
| R1-07 | Phụ thuộc implementation nội bộ | High | Ưu tiên public API/SDK, xác minh release pin; POC-R1-01; R2/R5. |
| R1-08 | Mất đồng bộ trạng thái khi client reconnect | Medium | Kiểm tra run/session reconciliation và reconnect; POC-R1-05. |
| R1-09 | Runtime persistence không đủ để recovery nghiệp vụ | High | Kiểm chứng durable content lifecycle, recovery và tránh thực thi lại; POC-R1-05; R4. |
| R1-10 | Runtime update thay đổi schema, behavior hoặc API | High | Đánh giá compatibility, pin/migration và supported interfaces; R2/R5/R6. |

R1 nhấn mạnh knowledge isolation và workflow state: nội dung nhầm sản phẩm hoặc publishing chưa được duyệt là lỗi nghiệp vụ dù agent run thành công về kỹ thuật.

## 15. Proof of Concept Registry & Acceptance Criteria

All PoCs: Planned / Not started. Priority và acceptance criteria kế thừa R1. Chưa chốt scope thực thi, toolchain, môi trường, số lượng PoC projects hoặc milestone. Sau R6 có thể gộp các PoC liên quan thành một thử nghiệm nhỏ.

### POC-R1-01 — External Gateway Client

- Priority: Critical.
- Objective: xác minh external application sử dụng Gateway mà không sửa OpenClaw source.
- Acceptance criteria: kết nối có xác thực; gửi message; nhận streaming; truy xuất history và run status.
- Related: R1-F01, R1-F02, R1-F12; R1-07, R1-08.

### POC-R1-02 — Multi-brief Session Mapping

- Priority: Critical.
- Objective: xác minh khả năng duy trì nhiều content brief độc lập.
- Acceptance criteria: tạo ba session; chuyển đổi qua lại; tiếp tục sau restart; không lẫn lịch sử hội thoại.
- Related: R1-F05, R1-F06, R1-F08; R1-01, R1-02, R1-05.

### POC-R1-03 — Business Context Isolation

- Priority: Critical.
- Objective: kiểm tra phân tách Company, Brand, Product và Content Context.
- Acceptance criteria: hai sản phẩm có thông tin và quy tắc khác nhau; không sử dụng nhầm dữ liệu dù chạy cùng agent.
- Related: R1-F09; R1-02, R1-05.

### POC-R1-04 — Sub-agent Delegation

- Priority: Medium.
- Objective: đánh giá lợi ích thực tế của parallel research tasks.
- Acceptance criteria: nhận kết quả từ các child run; theo dõi timeout, lỗi, latency và token usage; so sánh với single agent.
- Related: R1-F07; R1-06.

### POC-R1-05 — Persistence & Reconnect

- Priority: Critical.
- Objective: kiểm chứng trạng thái hội thoại và agent run khi application mất kết nối.
- Acceptance criteria: ngắt client, kết nối lại, restart Gateway; xác minh history và trạng thái đúng; không chạy lại request ngoài ý muốn.
- Related: R1-F05, R1-F08, R1-F13; R1-08, R1-09.

### POC-R1-06 — Runtime Security Boundary

- Priority: Critical.
- Objective: xác minh giới hạn quyền truy cập tool, session, workspace và credentials.
- Acceptance criteria: tool bị cấm không thực thi được; session không truy cập trái phép dữ liệu riêng; credential configuration không bị chia sẻ ngoài phạm vi.
- Related: R1-F10, R1-F11; R1-04.

### POC-R1-07 — Knowledge Update Guard

- Priority: High.
- Objective: kiểm chứng cập nhật business knowledge bị ngăn cho đến khi người dùng xác nhận.
- Acceptance criteria: one-time feedback không thay đổi knowledge chính thức; chỉ ghi sau approval hợp lệ.
- Related: R1-F09; R1-03.

PoC acceptance criteria mới là điều kiện cần xác minh, không phải test results. Performance thresholds, test fixtures, exact failure scenarios và integrated environment verification chưa được xác định.

## 16. Research Limitations & Unresolved Questions

### 16.1. Evidence limitations

- Chưa chạy OpenClaw thực tế; chưa benchmark, chưa thực hiện PoC hoặc tích hợp môi trường MKT Agents.
- Chưa kiểm tra đầy đủ source tại `v2026.11.10`; một số endpoint GitHub trả snapshot cũ hoặc không tải được file tại tag. Không có E2/E3/E4 findings.
- Các source paths, RPC names, disk layout, config/environment names và Node.js requirements được giữ theo R1, chưa xác minh release-pinned contract. Không xem chúng là implementation spec.
- Tài liệu online và source `main` có thể thay đổi. Các đường dẫn tham chiếu là URL được R1 ghi nhận; lần tổng hợp này không tái kiểm tra link availability hoặc claims tại nguồn gốc. Khi cần evidence mới, quay lại official source và lưu version/commit pin.
- Capability mapping chỉ giới hạn trong Core Architecture. Chưa kết luận đầy đủ về Skills/Tools/Plugins, multimodal, durability, desktop integration hoặc production readiness.

### 16.2. Open questions and handoff targets

| Area | Unresolved question | Follow-up |
|---|---|---|
| Public contract | RPC/event/authentication/subscription completeness, reconnect behavior, supported API stability? | R5; POC-R1-01, POC-R1-05 |
| Extension contract | Skill vs tool vs plugin; context injection, write guards, tool interception và custom RPC có được hỗ trợ? | R2 |
| Session lifecycle | Key/ID stability qua restart/reset/archive; retention, compaction, brief archive/delete mapping? | R4/R5; POC-R1-02 |
| Model selection | Có thể đổi model theo brief/stage/session; capability và cost metadata theo provider? | R3 |
| Knowledge isolation | Cách inject context chính xác; enforce scoped access và approval trước write? | R2/R4/R6; POC-R1-03, POC-R1-07 |
| Workflow durability | Checkpoint/resume/retry, interrupted runs, scheduled tasks, approval state, no-duplicate publishing? | R4; POC-R1-05 |
| Local resources | Concurrency limits, provider contention, GPU/VRAM, latency, cost? | R3/R6; POC-R1-04 |
| Security | Cross-session/agent access, sandbox cross-platform, plugin trust, credentials, least privilege? | R6; POC-R1-06 |
| Storage | Exact schema/layout/config, migration/backup/export compatibility của release pin? | R5/R6 |
| Collaboration | Runtime boundary và selective sync; shared deliverable versioning, permissions, authentication/conflict resolution? | R5/R6; architecture proposal pending |
| Deployment | Process supervision, packaging Windows/macOS/Ubuntu, offline behavior, always-on host khi cần? | R5/R6 |
| Maintainability | Public SDK/API compatibility, upgrade process, licensing? | R2/R5/R6 |

## 17. Official References

Các IDs S01–S22 giữ nguyên từ R1. SC01–SC03 là source anchors đã xuất hiện trong phần Source Code Architecture của R1, được đặt mã để tham chiếu thuận tiện; không phải nghiên cứu hoặc finding mới. Link `main` không phải version-pinned evidence. Không dùng các URL sau làm bằng chứng E2 nếu chưa xác minh đúng tag/commit.

| ID | Reference | URL |
|---|---|---|
| S01 | OpenClaw GitHub Repository | https://github.com/openclaw/openclaw |
| S02 | GitHub Releases | https://github.com/openclaw/openclaw/releases |
| S03 | Release 2026.11.10 | https://docs.openclaw.ai/releases/2026.11.10 |
| S04 | Gateway Architecture | https://docs.openclaw.ai/concepts/architecture |
| S05 | Agent Runtime | https://docs.openclaw.ai/concepts/agent |
| S06 | Agent Loop | https://docs.openclaw.ai/concepts/agent-loop |
| S07 | Runtime Source Architecture (`main`) | https://github.com/openclaw/openclaw/blob/main/docs/agent-runtime-architecture.md |
| S08 | Multi-agent Routing | https://docs.openclaw.ai/concepts/multi-agent |
| S09 | Session Management | https://docs.openclaw.ai/concepts/session |
| S10 | Session Tools | https://docs.openclaw.ai/concepts/session-tool |
| S11 | Agent Workspace | https://docs.openclaw.ai/concepts/agent-workspace |
| S12 | Memory Architecture | https://docs.openclaw.ai/concepts/memory-architecture |
| S13 | Compaction | https://docs.openclaw.ai/concepts/compaction |
| S14 | Sub-agents | https://docs.openclaw.ai/subagents |
| S15 | Command Queue | https://docs.openclaw.ai/queue |
| S16 | Building a Gateway Client | https://docs.openclaw.ai/gateway/clients |
| S17 | Gateway Session Control | https://docs.openclaw.ai/gateway/protocol/rpc-session-control |
| S18 | Security Trust Model | https://docs.openclaw.ai/gateway/security/trust-model |
| S19 | Multi-user Mode | https://docs.openclaw.ai/concepts/multi-user |
| S20 | PostgreSQL Operator Guide | https://docs.openclaw.ai/gateway/postgresql |
| S21 | Runtime Storage | https://docs.openclaw.ai/help/faq/where-things-live-on-disk |
| S22 | npm Distribution | https://www.npmjs.com/package/openclaw |
| SC01 | Gateway agent RPC handler (`main`) | https://github.com/openclaw/openclaw/blob/main/src/gateway/server-methods/agent.ts |
| SC02 | Session Manager (`main`) | https://github.com/openclaw/openclaw/blob/main/src/agents/sessions/session-manager.ts |
| SC03 | Gateway Chat Events (`main`) | https://github.com/openclaw/openclaw/blob/main/src/gateway/server-chat.ts |

Project references: `00_PROJECT_KNOWLEDGE.md` v1.0, sections 2–3, 6–17, 18–21, 24–25, 30–31; approved PRD v0.1; R1 research conversation and Research Checkpoint approval on 2026-11-26.

## 18. Research Checkpoint & R2 Handoff

### 18.1. Checkpoint status

APPROVED DECISION: chủ dự án đã phê duyệt R1 ở mức Research Checkpoint, không phải Architecture Approval. Research Checkpoint không chứng nhận tất cả capability đã được thử nghiệm hoặc mọi proposal được chấp thuận.

| Area | R1 assessment |
|---|---|
| Agent execution | Phù hợp cao về capability được mô tả |
| Session management | Phù hợp cao về capability được mô tả |
| Multi-agent primitives | Phù hợp cao về capability được mô tả |
| External client integration | Có triển vọng; PoC pending |
| Business knowledge management | Cần bổ sung/kiểm chứng |
| Content workflow state | R4 pending |
| Collaboration & privacy | Cần bổ sung/kiểm chứng |
| Production reliability | Chưa đánh giá |

| Research area | Status |
|---|---|
| R1 — Core Architecture | Research Checkpoint approved |
| R2 — Extensibility | Not started |
| R3 — AI & Multimodal Capabilities | Pending |
| R4 — Workflow Orchestration & Durability | Pending |
| R5 — External Application & Desktop Integration | Pending |
| R6 — Production Readiness | Pending |
| Architecture Proposal / Human Approval | Not started / Not granted |
| PoC / Implementation | Not started |
| Final `01_OPENCLAW_RESEARCH.md` | Pending completion of R1–R6 |

### 18.2. R2 research questions (handoff only)

R2 cần đối chiếu official documentation, source và release baseline để giải quyết các câu hỏi đã xác định trong R1:

1. Skill thực chất là gì, execution semantics và giới hạn ra sao?
2. Custom Tool khác Skill như thế nào?
3. Plugin có thể can thiệp vào những phần nào của agent lifecycle?
4. Có thể inject Brand Knowledge/Product Knowledge trước mỗi run không?
5. Có thể chặn tool execution khi chưa được approval hoặc vượt ngân sách không?
6. Có thể đăng ký image generation, image editing và Facebook publishing tools không?
7. Có thể mở rộng Gateway API mà không sửa source core không?
8. Nghiệp vụ nào nên dùng Skill, Tool, Plugin hoặc application code?

Preserve cross-references: R1-F04, R1-F08–F12, R1-F14; R1-02, R1-03, R1-07, R1-10; POC-R1-01, POC-R1-03, POC-R1-07. Nếu có bằng chứng mới, ghi rõ release, evidence level và tác động đến finding hiện tại; không âm thầm nâng mức evidence hoặc thay đổi approved decisions.

### 18.3. Stop condition

Tài liệu hoàn tất việc tổng hợp R1. Không bắt đầu R2, PoC, Architecture Proposal hoặc implementation trong lần xuất tài liệu này. Các đề xuất của R1 vẫn là proposal/hypothesis cho đến khi có evidence và human approval phù hợp.
