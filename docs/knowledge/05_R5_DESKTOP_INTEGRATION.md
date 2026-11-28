# R5 — OpenClaw External Application & Desktop Integration

## 1. Document Metadata & Research Status

| Field | Value |
|---|---|
| Document | `05_R5_DESKTOP_INTEGRATION.md` |
| Document Version | 1.0-rc.1 |
| Project | MKT Agents |
| Research area | R5/6 — External Application & Desktop Integration |
| Consolidation date | 2026-11-27 |
| Project Knowledge | `00_PROJECT_KNOWLEDGE.md` v1.1 |
| Product Baseline | PRD v0.2 + Approved R5 Product Policies |
| Scope Amendment | PSA-01 — Approved |
| Final Approval Policy | Approved |
| RD-R5-01–09 | Approved |
| OpenClaw version/tag | `2026.11.10` / `v2026.11.10` |
| Immutable commit | `6ea542fd97e2876aa4c871ccc494ed5419a03c5c` |
| R5 Technical Research review | Conditional Pass |
| Research Status | Pending Final Coordinator Review |
| Architecture Approval | Not granted |
| Technology Stack Selection | Pending |
| Hard Budget Validation Gate | OPEN |
| PoC Execution | Not started |
| Implementation | Not started |
| R6 | Not started |

Authority: research record, not ADR, architecture proposal, implementation specification or PoC execution plan. Owner approval of research directions and product policies is not Architecture Approval.

Provenance: consolidate prior R5 research report in conversation, Final Owner Approval and Coordinator corrections RV-R5-01–08, with R1–R4 and Project Knowledge. Coordinator independently verified 20/20 implementation blob SHAs and supplied D-R5-18 SHA. No new execution or source inspection in this consolidation; verified scope is limited to prior inspected contracts/branches. R4 v1.0 checkpoint closure supersedes stale metadata. Earlier documents remain unchanged.

## 2. Executive Summary

- Gateway protocol v4, public-oriented Gateway Client/Protocol source packages, chat/session/approval/Cron contracts and artifact download branches provide a credible external integration path. Source declarations are not proof of published or installed packages.
- Official embedding guidance describes host-supervised installed OpenClaw with real Node runtime, not flattening `dist/` or relying on internal state files. Runtime distribution must be managed by MKT Agents; no terminal setup for marketers.
- Native Windows is a documented candidate, not WSL-only. Native Windows first validation is approved; macOS/Ubuntu remain required. Electron/Tauri remain candidates; total app footprint and platform reliability require validation.
- Reconnect is reconciliation across connection/run/transcript/business projections, not a universal durable event replay or exactly-once guarantee. Native approval and artifact retrieval do not replace business acceptance or durable versioned assets.
- Mandatory Account and Safe Stop & Resume are approved product policies. Account login does not centralize execution or data; closing the application stops new continuation, preserving artifacts, approvals, cost liabilities and recovery references. No default hidden production after close.
- Native execution plus business lifecycle/artifact management remains approved research direction, not selected architecture. No demonstrated requirement to fork Core. Hard Budget Enforcement remains mandatory OPEN across EP-01–07.
- 24 findings (E0 6/E1 5/E2 13 including one inherited), 10 new risks OPEN, 20 implementation anchors, 18 documentation anchors; 12 Current and one Deferred PoC candidates, no execution or new IDs.

## 3. Research Baseline & Evidence Policy

| Source | Authority |
|---|---|
| `00_PROJECT_KNOWLEDGE.md` v1.1 | PRD v0.2 and operating policy; R5 approved policies overlay, not file mutation |
| `01_R1_CORE_ARCHITECTURE.md` v1.0 | Runtime/session/trust baseline, R1 findings/risks/PoCs |
| `02_R2_EXTENSIBILITY.md` v1.0-rc.1 | Skills/tools/plugins/hooks/policy/custom RPC |
| `03_R3_AI_MULTIMODAL.md` v1.0-rc.1 | EP-01–07, RD-R3-01–07, quality and cost |
| `04_R4_WORKFLOW_DURABILITY.md` v1.0 | Approved checkpoint, RD-R4-01–03, Final Approval Policy, PKG-01–10, RS-01–23 and handoffs §23.3–23.4 |
| R5 report + Final Owner Approval / Coordinator corrections | New evidence and approved RD-R5-01–09; correction precedence |

Baseline `2026.11.10`, tag `v2026.11.10`, immutable commit `6ea542fd97e2876aa4c871ccc494ed5419a03c5c`. Lobster dependency `@clawdbot/lobster@2026.10.1`, separate repo pin per R4 §4.1. No upgrade or new baseline.

| Level | Meaning |
|---|---|
| E0 | Hypothesis/proposal/gap assessment |
| E1 | Official documentation, including pinned docs |
| E2 | Version-pinned implementation source, scoped to inspected contract/branch |
| E3 | Executed PoC evidence |
| E4 | Integrated environment verification |

FACT is bounded; HYPOTHESIS and PROPOSAL are not findings of implementation coverage. APPROVED DECISION is recorded separately. API existence, public contract, implementation coverage, npm publication, installation, runtime verification and production qualification are distinct. Taxonomy N Native, C Configuration, S Skill, T Tool, P Plugin, I Integration, D Custom Development, L Limitation, Pending insufficient evidence. Scope status separate: Current, Deferred, Partially Deferred.

PSA-01: static images; Facebook content target only. Lifecycle ends at completed Publication Package. Direct/ scheduled publication, Graph API, Meta OAuth/App Review/Page tokens, remote receipts/reconciliation/duplicate remote posting and automatic Facebook analytics Deferred; manual planning calendar undecided. User-provided feedback/analytics and planning/production automation remain Current. R2-F16, R2-12, POC-R2-06, R4-F21, WC-10, RS-11 Deferred, not Resolved; mixed historical references retain current applicable portions. Legacy Task Flow/shared Tasks APIs excluded (RD-R4-01); no legacy facade or direct database access.

## 4. Approved Research Decisions & Product Policies

| ID | Approved direction / bound |
|---|---|
| RD-R5-01 | Prioritize public Gateway Client/Protocol, RPC and native authentication/reconnect/projection; not mandatory SDK adoption if validation fails. |
| RD-R5-02 | Managed runtime distribution and zero-terminal user experience; provisioning/config/readiness/supervision/diagnostics/recovery/updates are app responsibility. No installer, bundle/download mechanism or supervisor selected. |
| RD-R5-03 | Validate native Windows first; WSL/platform fallback only for demonstrated gap. All three OS remain in scope, release order/CPU/minimum hardware pending. |
| RD-R5-04 | Retain Electron/Tauri; defer selection until validation and Architecture Proposal review; evaluate total app footprint, UI, runtime, security and maintenance. No frontend/host/IPC choice. |
| RD-R5-05 | Prefer native artifact retrieval; application owns business identity, accepted versions/order/caption/provenance, package/retrieval/export/sharing. No storage/schema/format choice. |
| RD-R5-06 | Desktop-local orchestration; Sync Server for accounts/auth/membership/shared knowledge and authorized deliverables. API keys must not be shared or synchronized between members. No centralized execution/shared runtime/budget/full replication by default. |
| RD-R5-07 | Preserve 13 historical PoCs (12 Current, 1 Deferred); append criteria, consolidate experiments after R6; no execution approval. |
| RD-R5-08 | Mandatory Account: sign-in required, no guest/anonymous mode. Personal/shared work according to access; offline-after-authentication semantics pending. See §14. |
| RD-R5-09 | Safe Stop & Resume: application close stops new continuation safely; restore/reconcile on reopen, no default background production after close. See §15. |

All nine APPROVED by owner; no new architecture decision. RD-R3-01–07 and RD-R4-01–03, Final Approval Policy and Critical Failure Gates retained. New product policies recorded here for R6 and later Coordinator update of Project Knowledge, not edited here.

## 5. Gateway Protocol & External Client Integration

### 5.1. Public packages and wire protocol (R5-F01/02)

`@openclaw/gateway-protocol` and `@openclaw/gateway-client` manifests declare `2026.11.10`. Protocol package declares typed schemas, validators, exported entries and `protocol.schema.json` artifact (file, not assumed import subpath); client has Node/browser/readiness entries and auth/session projection/subscription/reconnect helpers. Actual npm tarballs and install/import compatibility unverified. Pinned clients docs use example `2026.8.1`; not a baseline override. SC-R5-01–06; D-R5-01/02.

Wire version = 4, minimum general client = 4; node/probe minimum = 3 (SC-R5-03). General operator clients do not inherit node/probe backward compatibility. Request/response/event frames, request IDs, optional outer sequence/stateVersion and connect/hello schemas inspected. Handshake: open socket → `connect.challenge` (nonce, timestamp) → `connect` with version range, client identity, role/scopes/caps, bootstrap authentication and challenge-bound device signature → `hello-ok` negotiated protocol/auth/methods/events/policy. Challenge is listener reachability, not authenticated readiness; `UNAVAILABLE` startup-sidecars may require bounded retry. SC-R5-04, D-R5-01/02/03.

### 5.2. RPC capability matrix (R5-F03/04/07–11)

E2 below means descriptor/schema or specified handler evidence, not every method's full implementation or effective authorization. Dynamic and owner checks remain pending. N denotes native primitive, not full business feature. SC-R5-09–15/20; inherited R2-F13, R4-F14/18.

| Capability | RPC | Static scope / classification | Remaining verification |
|---|---|---|---|
| Health | `health` | read; N | Readiness vs liveness |
| Config | `config.get`, `config.patch` | read/admin; N,C | Redaction, mutation and update |
| Agent inventory | `agents.list` | read; N | Visibility |
| Sessions | `sessions.create`, `sessions.patch`, `sessions.delete` | dynamic; N,C | Identity, effective scope, retention |
| Session roster | `sessions.list`, `sessions.subscribe` | read; N | Snapshot/event race |
| Messages | `sessions.messages.subscribe`, `.unsubscribe` | read; N | Session/agent visibility |
| Chat | `chat.send`, `chat.history`, `chat.abort` | write/read/write; N | Streaming, abort, idempotency |
| Run | `agent`, `agent.wait`, `sessions.abort` | dynamic/write/write; N | Accepted vs terminal; cancellation |
| Models | `models.list`, `models.authStatus` | N,C | Catalog, scope and route compatibility |
| Usage | `usage.cost`, `sessions.usage` | read; N | latter UNADVERTISED in descriptors; completeness |
| Artifacts | `artifacts.list/get/download` | read; N | Scope, original bytes, retention |
| Exec approvals | `exec.approval.list/get/request/waitDecision/resolve` | approvals; N | Backfill, expiry, waiter and authority |
| Plugin approvals | `plugin.approval.list/request/waitDecision/resolve` | approvals; N,P | Effective scope and capability |
| Device pairing | `device.pair.list/approve/reject/remove/rename` | pairing; N,C | Bootstrap, upgrade, revocation |
| Cron read | `cron.list/get/status/runs/history` | read; N,C | Owner-scoped effective paths |
| Cron mutate | `cron.add/update/remove/run/bind` | admin; N,C | See §6.3 |
| Custom methods | `registerGatewayMethod` | P,D; inherited E2 R2-F13 | Installed extension, namespace, business authorization |
| Business package/sync | application-specific | D,I,Pending; E0 | Not established native business service |

Scope shorthand `read` = `operator.read`, etc. Method existence is not universal advertisement; `hello-ok` and tested contracts determine client capability. `sessions.create` optional idempotency key/model/attachments; `sessions.patch` model/runtime choice; `chat.send` required idempotency key, optional routing/permission/leaf fences, attachments; `chat.abort` optional run ID and session-incarnation fence. None proves exactly-once provider dispatch across restart or brief creation. Session model override does not control all EP-01–07 routes. SC-R5-11–13/20.

### 5.3. Alternate APIs and custom integration

| Surface | Evidence / boundary |
|---|---|
| Gateway WebSocket | E2 contract; primary candidate |
| `/v1/chat/completions`, `/v1/responses` | E1; separately enabled, disabled by default; streaming inference compatibility, not full workspace protocol |
| `/tools/invoke` | E1; direct tool exposure with policy; shared bearer full operator semantics, no extra per-call exec approval prompt |
| Custom Gateway RPC | inherited E2 R2-F13; possible business-specific queries/submission/status where native gaps proven |
| Internal runtime imports/state files | No stable embedding contract established; avoid |

Shared-secret HTTP auth can restore broad operator privileges despite narrower requested scopes; not multi-tenant business authorization. D-R5-05–07. Custom RPC requires schema, namespace, installed compatibility, role/scope/business-object policy, cancellation and budget validation. Local crop/export/package reads need not route through agent tools. No preselected plugin/RPC registry.

## 6. Authentication & Authorization

Separate Gateway bootstrap secret, device signing identity/token, provider BYOK/OAuth credentials, and authenticated MKT Agents business account/membership. Device pairing authenticates client and negotiated role/scopes; it is not company identity. No renderer access to raw bootstrap/admin/provider secrets by default. No disable-auth shortcut to simplify onboarding. Host-owned secure bootstrap/pairing candidate; no mechanism selected. Pinned docs: challenge timestamp signedAt, structured pairing-required response, exact request approval, persist negotiated device token/role/scopes, scope upgrade may require new pairing; invalid/expired/revoked credentials handled explicitly (D-R5-01/02/04, SC-R5-08/09).

| Scope | Boundary |
|---|---|
| `operator.read`, `operator.write` | Ordinary read/write RPC, subject to effective checks |
| `operator.sessions.read/write` | Session-scoped access; not general administration |
| `operator.approvals` | Exec/plugin approvals; not business acceptance |
| `operator.pairing` | Device pairing management |
| `operator.cron` | Owner-scoped automation/agent-turn path documented; not blanket admin RPC authority |
| `operator.admin` | Privileged configuration/global operations; not renderer default |

### 6.3. Cron authorization (RV-R5-03)

Static descriptors for add/update/remove/run/bind require admin. D-R5-04 describes owner-scoped automation management and authenticated agent-turn creation under `operator.cron`. Distinguish global Cron administration, owner-scoped management, authenticated agent-turn creation, scheduled execution authority and business authorization. Exact effective authorization path including profile/ownership overrides Pending. R4-F18 handler evidence does not establish external access. Do not give renderer admin just for Automation Management. Scheduled dispatch revalidates owner, scope, time validity, quality, grant and budget; Safe Stop applies. Native cron inventory/history/status and notifications are observation primitives, not proof of exactly-once work or always-on execution.

## 7. Event Streaming, Reconnect & Recovery

| Event / observation | Use | Remaining verification |
|---|---|---|
| challenge/hello | Authentication/readiness | Negotiated capability, sidecar startup |
| `agent` | Run/tool progress | Stream coverage, child correlation |
| `chat` delta/final/error/aborted | Assistant projection, terminal result | Append/replace, missing terminal, cancel vs provider settlement |
| `sessions.changed`, `session.message` | Session roster/transcript updates | Visibility, snapshot/delta merging |
| `exec.approval.requested/resolved`, plugin approval events | Observe native approval | Capabilities, backfill and race, expiry |
| `cron` | Automation inventory/run invalidation | Owner, job/run and missed events |
| Background media | Producer/result/consumer observation | Full detached producer API Pending |
| `shutdown` | Restart/terminal shutdown | Actual child exit |
| Usage observations | Accounting display | Not complete admission/settlement evidence |

Outer `seq` is per connection; agent/chat payload sequence per run; transcript record seq separate. SC-R5-16 shows slow-client drop consuming sequence; SC-R5-07 resets sequence on new generation, detects forward gap, may deliver terminal chat snapshot before reconnect, then closes socket as needed. No global durable event log, universal replay or exactly-once guarantee. D-R5-01/17 describes subscriptions and authoritative rehydration.

Candidate recovery: preserve operation identity/accepted versions/liabilities → reconnect and authenticate → subscribe to roster and selected session → rehydrate history and exact active-run projection → reconcile approvals/artifacts/business state → observe or authorized continuation. Install listeners before snapshots; do not overwrite fresher events with stale snapshot. `hasActiveRun` aggregate is not exact identity. `activeRunIds` array replaces (empty = idle in applicable authoritative snapshot); omitted in snapshot = unavailable, omitted in delta = unchanged, null in applicable delta clears. Adopt `inFlightRun` even with empty text; correlate only known run/session incarnation. History record siblings may share seq; don't discard legitimate sibling projections. Never retry `chat.send` simply because socket disconnected.

RV-R5-05 validation: duplicates, out-of-order, forward gaps, generation changes, reconnect while snapshot in flight, missing terminal, snapshot/event merge, duplicate artifact adoption, lost response after accepted request, Safe Stop reconnect. Native idempotency not universal exactly-once. Reconcile before retry; preserve unknown cost.

### 7.1. Approval and media lifecycle

Exec approval list/get/resolve and plugin equivalents are native candidates; subscribe then backfill, reconcile by approval identity (D-R5-01). R4-F14: durable record/verdict/readback separate from live process-local waiter; startup call graph and original continuation not proved. Business acceptance binds exact versions/current policy; native allow-always is not Full-auto grant.

R3-F15/R4-F12 distinguish media producer, result, completion delivery and requester follow-up inference (EP-07). R5-F07 verifies native transcript-backed artifact retrieval contracts/branches, not all producer status/held review candidate retrieval/cancellation or delivery coverage. Result may exist before adoption; absence from transcript not proof of no provider effect. Preserve original task/run/brief/attempt and late-result identity; adopt existing authorized result without blind generation. No legacy shared Tasks API. Remaining producer observability, held media, restart, cancellation and completion cost covered by R1-01/05 and R2-03/05.

## 8. Runtime Packaging & Process Management

### 8.1. Three compatibility boundaries (RV-R5-02)

| Boundary | Source-verified or pending |
|---|---|
| OpenClaw Gateway runtime engine | `>=24.16.0 <25 \|\| >=26.1.0` (SC-R5-17) |
| Gateway Client/Protocol SDK engine | `>=22.19.0` (manifest/Coordinator correction) |
| Desktop framework host runtime | Framework/version-dependent; Pending |

Root manifest `openclaw` v2026.11.10, CLI `openclaw.mjs`, MIT metadata; not complete license/dependency audit. Supported Node version must also satisfy actual SQLite/native dependencies/OS. Do not assume SDK, Gateway and framework use same Node version. Source build tooling pnpm; user must not manually install Node/OpenClaw, run terminal, configure Gateway or manage dependencies (RD-R5-02).

D-R5-03: use installed package + complete dependency tree, real compatible Node executable, host-supervised child, RPC control plane. Do not flatten `dist`, vendor selected extension files or access internal SQLite/transcripts/caches. Electron `process.execPath` not automatically Node; shell snapshot can mislaunch Electron. Candidate host flags: `OPENCLAW_DISABLE_BONJOUR=1` (host discovery), `OPENCLAW_NO_RESPAWN=1` (app-owned child in documented paths), `OPENCLAW_EXEC_SHELL_SNAPSHOT=0`, `OPENCLAW_SKIP_CHANNELS=1` (only if required session/media paths unaffected). None a selected configuration. `--allow-unconfigured` bypasses local-mode startup guard only; no config creation/repair.

### 8.2. Distribution and execution profiles

| Candidate | Value | Gap |
|---|---|---|
| Prebundled Node + installed OpenClaw | Pin and offline installation potential | Larger package, platform-native dependencies |
| Managed first-launch download | Smaller initial installer | Network/integrity/provisioning failures |
| Standalone OpenClaw | Executable plus companion runtime directory | Build/platform/plugin compatibility |
| Existing Gateway attach | Advanced-user option | Not sufficient for zero-terminal default |
| WSL-managed Windows | Linux compatibility | OS provisioning/permissions/reboot/path complexity |

Standalone docs D-R5-13/14: Node/Bun and JIT/bytecode standalone = dynamic-execution; experimental AOT = embedded-aot. SC-R5-18 selector uses compiler bootstrap facts; profiles are compatibility contracts, not sandbox/authority. Standalone builder documented macOS/Linux, Windows standalone unsupported; separate from native Windows Node/private Bun installation. Full artifact + runtime resources required, disk-loaded code/worker/child/native compatibility pending.

Embedded Lobster is separate: R4 §7/RV-R4-02 verifies embedded `@clawdbot/lobster/core` path; no standalone Lobster executable required. External executable compatibility only for actual workflow commands; optional plugin, dependency resolution, sandbox and nested auth/env constraints remain. No disabling sandbox or mandating WSL for optional Lobster.

### 8.3. Initialization, process ownership and ports

First launch candidate: install app → authenticate mandatory account (sequence relative to runtime provisioning not selected) → provision verified runtime/dependencies and app-owned profile/state/config → supported bootstrap/pairing → readiness → configure permitted local/cloud AI access → authorized workspace. Cloud users need not install local model weights. First-launch offline/failed sign-in behavior Pending. No exact onboarding implementation selected.

Process started ≠ socket reachable ≠ challenge ≠ authenticated hello ≠ required capability ready ≠ authorized business admission. D-R5-03: invalid config exit 78, documented bounded doctor repair and retry; no indefinite repair, no silent modification of foreign profile. Startup `UNAVAILABLE` with retry information; background recovery may constrain writes after hello. Shutdown event `restartExpectedMs` versus terminal shutdown; close code 1012 alone insufficient. Observe actual owned child exit before replacement, no duplicate/orphan Gateway. Clean close follows §15; minimize distinct; crash/reboot requires reconciliation.

D-R5-11/12: default loopback 127.0.0.1:18789; independent config/state/workspace/profile and base/derived ports for multiple instances. Docs describe base+110 range for browser/CDP and separation at least 120 where relevant. Named service identity not isolated merely by state dir. `OPENCLAW_ALLOW_MULTI_GATEWAY=1` does not authorize shared mutable state. Never kill foreign process/delete locks blindly; verify process identity and state ownership. App-owned local profile candidate, no exact port/path selected. Loopback not sufficient security by itself.

### 8.4. Updates, recovery and licensing

D-R5-15 documents app-owned package marker (macOS example) and standalone whole-artifact replacement; generic third-party update ownership not proven. Coordinate desktop/client/protocol/Gateway/runtime/extension versions, integrity, native dependencies, verified backups, migration preflight, activation and rollback/recovery. Older binary may not read migrated state. Actual package and dependency redistribution/licenses, signing/notarization and installed compatibility Pending. No self-update architecture, runtime version beyond baseline, or installer selected.

## 9. Cross-platform Compatibility

| Capability | Windows | macOS | Ubuntu |
|---|---|---|---|
| Native Node Gateway | Documented | Documented | Linux support documented |
| Native companion precedent | WinUI Hub (app-owned WSL), Tauri private Bun | Menu bar companion | Tauri local/remote setup, private Bun |
| Standalone builder | Not documented supported | Documented | Linux path documented |
| OS supervision | Scheduled Task/startup | launchd | systemd user service |
| Durable background exec (R4-F11) | Equivalent unproven | Documented opt-in | Documented opt-in |
| Managed Node packaging | Candidate | Candidate | Candidate |
| Required extensions/Lobster | Pending | Pending | Pending |
| Clean-machine MKT Agents | Pending | Pending | Pending |

D-R5-08–10/13/18 E1. Native Windows first: no WSL default; WSL fallback only on demonstrated gap. Native Windows avoids host/guest path translation but Windows subprocess, task permissions and native module behavior require tests. WSL may need enablement/reboot/admin, provider/GPU connectivity and filesystem translation. Native macOS companion requires macOS 26.2 per pin; documented Node 24/26 macOS binaries require 13.5+, distinct from MKT Agents target minimum. Ubuntu exact release, glibc/WebView/permissions/user-service and inference dependencies Pending. CPU targets x64/ARM64, Apple Silicon/Intel are candidates, not all mandatory first release. No release order/min hardware. Machine off cannot execute locally; sleep/logout/close differ. Safe Stop precludes default always-on production even if service technology supports it.

## 10. Desktop Framework Candidates

| Criterion | Electron | Tauri |
|---|---|---|
| Host / frontend | Node/JS host + web UI | Rust host + web UI |
| Rendering | Bundled Chromium, relatively consistent | System WebView2 / WebKit; OS differences |
| OpenClaw execution | Real Node child candidate | Node/OpenClaw sidecar candidate |
| SDK reuse | Node/browser exports | Browser client or host-mediated |
| Security | Main/preload/renderer sandbox/context isolation candidates | Restricted commands/capabilities/IPC candidates |
| Footprint | Larger base expected | Smaller base expected |
| Total app size/memory | Unmeasured | Unmeasured |
| Maintenance | JS ecosystem + Chromium/runtime updates | Rust+JS, system WebView/platform updates |
| Precedent | D-R5-03 embedding cautions | D-R5-08/10 companion docs |

Framework docs are living E1, comparison E0 (R5-F17). Total footprint includes desktop shell, Gateway, native dependencies, extensions, local inference/model weights and preview workload. Compare actual startup/steady state, clean machine, permission, installer, supervision, Safe Stop, recovery, signing/licensing and image/IPC behavior. Flutter desktop secondary E0 (Dart integration/native handling), multi-native codebases lower priority, browser/PWA alone not sufficient installer/process owner; no new independent PoC. Do not select framework/host language/IPC before validation and Architecture Proposal review.

SC-R5-19: Control UI private package, SolidJS 2.0.0-rc.18 and workspace Gateway Protocol dependency. D-R5-16 Vite+Solid direct WS. Reuse public client/protocol helpers first; native UI/companion flows are reference precedent, not verified reusable component package nor proof of installation. Direct Solid component reuse in React not established; source adaptation requires license/provenance and maintenance assessment. Native companion source not fully audited.

Trust-boundary candidates: untrusted renderer/content → restricted validated IPC/API → privileged app/runtime control/files/credentials/business policy → Gateway and local data. Do not allow arbitrary shell/files/admin RPC, plaintext secrets, budget changes or acceptance mutations from renderer. R6 validate XSS/markdown/media, navigation, IPC sender/input authorization, path traversal and secret leakage. No process topology selected.

## 11. Creative Workspace & Artifact Integration

| Feature | Native primitive | Business responsibility |
|---|---|---|
| Chat | send/history/stream/subscriptions | Brief context, correct session/run projection |
| Content Kanban | session/runtime state | Backlog, brief lifecycle, multi-brief switching |
| Creative Plan / structured output | agent/tool/llm-task/provider candidates | Schema + factual/ID/version/authority validation |
| Reference upload | attachment schema/policy | Authorized asset library and reference selection |
| Image generation/review | R3 EP-03–05/07 | Bounded review, critical gates, exact version adoption |
| Preview | native artifact download | Gallery/original vs rendition, accepted versions |
| Manual edit | local transform candidates | Crop/resize/replace/reorder/caption edit, revalidation |
| Package | file/approval primitives | Exact accepted composition, completion, retrieval/export |

Session/brief cardinality pending. Switching active tab does not reassign late output. Reset/delete/compaction of runtime history must not silently delete business artifacts. Context resolution across company/brand/product/channel/user/brief and revision-specific scope retained. Structured schema validity not business acceptance. Native attachment limits from `hello-ok.policy.attachments`, serialized `maxPayload` includes base64 expansion; MIME/model handling and actual vision consumption Pending. Do not infer all images consumed on successful upload; authorized cloud egress required.

### 11.1. Native artifact retrieval (RV-R5-04)

SC-R5-14/15 E2: `artifacts.list`, `artifacts.get`, `artifacts.download`; explicit session/run/agent/artifact filters and optional assistant-role filter, metadata, cursor; inspected image list limit 1–4 (not package count limit). Download schema permits base64 bytes, URL or unsupported result, optional `transport: "http"`, `previewWidth`, expiry. Handler selected branches validate params, resolve scope/current session, find artifact, select transport, create managed grant, recheck current identity and handle expired/unsupported/oversized output. Exact issuance AND consumption auth, retention and revocation call graphs not fully traced. D-R5-01 documents short-lived URL, origin-bound fetch, bounded image preview, fresh download on expiry, HTTP/HEAD/single range where supported. Do not persist temporary URLs as durable business identity.

Distinguish original bytes, preview rendition, temporary URL and business-managed accepted artifact. Candidate adoption: native metadata → authorized download → validate original identity/content → correct brief/task/version association → preserve business asset availability → applicable review/acceptance. Preview success does not prove original persisted. Validate base64/HTTP transfer, frame limits, pagination, original-byte integrity, dimensions, expiry/reuse/revocation, stale session/artifact identity, interrupted download, retention, large images, held candidates and detached producer lifecycle. Pending held review candidates/full external media observation. No internal media path scraping or regeneration as fallback for missing exact accepted file.

### 11.2. Manual editing and lineage

Crop/resize, replacement/upload external edit, reorder and caption editing are deterministic/local candidates; no need for inference by default. Browser Canvas/native libraries possible, no engine chosen. Manual transformations can violate mandatory labels/protected regions/brand constraints; new revision revalidates affected checkpoints, preserve historical accepted version. No Photoshop/Canva full scope. Asset Library includes product images/logos/fonts/references/backgrounds/KOL/generated/reusable assets, authorized sharing and retrieval; actual storage layout/retention pending. R5-F18 E0.

## 12. Publication Package Management & Export

Lifecycle: weekly planning → creative plan/prompt → image production/review/acceptance → caption/review → final acceptance → complete package persistence → brief Completed. Retrieval/preview/copy/download/export/sharing independent, not prerequisite for Completed or proof of remote publication. Logical contents: exact accepted caption/images, order/layout, brief/product/channel references, posting information and acceptance provenance. No schema, ZIP/manifest/storage/engine chosen; not necessarily physical duplicate assets.

Final Approval Policy (R4 §10): default human; explicit authorized Full-auto may AI-complete only if valid grant/scope/current permission, quality and critical gates, budget for required dispatch, no unresolved critical failure and sufficient info. Human approval of same AI-completed version later preserves history. Persistent knowledge writes require explicit human confirmation always; export/share not blanket grant. Native approvals and agent final text not business acceptance. Critical Failure Gates (R3 §12.2/R4 §10.5): wrong product name/identity, wrong logo/mandatory label, product facts, mandatory text, unauthorized claims, protected-region violation when required, brand constraint violation reject affected artifact regardless aesthetic score. Same-model self-review not sole benchmark ground truth; benchmark parameters/budget pending.

### 12.1. PKG-01–10 (retained from R4 §11.2)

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

### 12.2. Export, integrity and interruption (R5-F19 E0)

| Operation / failure | Required behavior |
|---|---|
| Copy caption/download one or ordered set | Exact accepted version, order/layout metadata retained |
| Preview | Appropriate representation, not guaranteed pixel-identical Facebook layout |
| Export historical package | Correct existing version; no unintended inference/source mutation |
| Missing/corrupt source | Explicit failure, recover original if available; no fabricated replacement |
| Invalid/Unicode/long paths, file lock, permission, disk full | Validate safely; no false success |
| Existing destination, symlink/path traversal | Explicit safe conflict behavior; no access outside authorized boundary |
| Interrupted file copy/external disk removed | Detect partial output, preserve source, retry safely |
| Output written before status commit | Reconcile existing output identity/integrity before retry |
| Desktop/Gateway restart | Retrieve exact completed package and provenance; export recovered separately |

Cross-platform atomic rename/locking/durability semantics not assumed. Safe retry may restart export, not necessarily resume byte offset. Integrity mechanism and destination collision policy pending. Completed origin package separate from local availability on receiving device.

## 13. Local-first Collaboration

RD-R5-06/08: mandatory accounts but desktop-local OpenClaw execution; Sync Server accounts/auth/authorization/workspace membership/shared knowledge/authorized deliverables/selective sync. Equal initial roles do not imply access to all private briefs. Scope company, membership, brand/product, brief, deliverable version, operation and current grant. No centralized runtime/orchestration, shared provider credentials/budget or replication by default.

| Data | Scope |
|---|---|
| Account/membership/access metadata | Authorized collaboration |
| Brand/Product Knowledge and scoped shared reference assets | Company authorized scope |
| Shared deliverable versions, accepted images/caption/order/layout/necessary provenance | Explicitly authorized |
| Chat, prompts, feedback, private references/assets, local AI configuration | Private local by default |
| AI provider API keys | Must not be shared or synchronized between members |
| Complete OpenClaw state | Not synchronized by default |
| Detailed cost history visibility | Pending; conservative private candidate not approved new policy |

Data egress to Cloud AI distinct from sync. Shared package can be edited without exposing private production history; exact revision/edit ownership pending. Partial metadata/media transfer must not imply locally available complete package; detect missing/corrupt/mixed versions and revoked access. Offline concurrent revisions preserve historical versions, detect conflict, no silent overwrite or automatic acceptance transfer. Candidates: optimistic version checks, append-only revision exchange, CRDT text editing, server-authoritative mutation; none selected. Local locks do not establish cross-device mutual exclusion; shared budget/distributed locks not mandatory.

Revocation stops unauthorized new access at applicable boundaries; cannot promise instant removal of previously downloaded offline copy. Pending cached authorization/offline duration/ownership semantics; no remote wipe decision. Distinguish package export, business backup/import and supported OpenClaw runtime backup; neither alone necessarily covers all data. Secure credential exclusion/handling, integrity, compatibility and restore conflict required.

## 14. Mandatory Account Policy (RD-R5-08)

Mandatory sign-in; no anonymous/guest usage in current product. Authenticated personal workspace allowed without joining shared workspace; local execution and privacy unchanged. No compulsory online reauthentication for every local operation inferred. Candidate account mechanisms password/OIDC/invite-based onboarding; no auth provider, protocol, token format or vault chosen. Local-only anonymous profile removed as candidate product mode; authenticated personal mode retained. Provider OAuth distinct from collaboration login and deferred Meta OAuth.

R6 and existing PoCs must validate first-launch authentication, authentication/session lifecycle and expiry, secure token storage, device authentication, offline access after authentication, authorization cache, logout, revocation, server unavailability, account switching, local data access after logout and same-device account isolation. Mandatory login does not mandate full cloud storage or central credential custody. Exact offline duration, behavior before/after expiry and logout access pending. Fail safely for new operations without applicable authority; no UI-only trust.

## 15. Safe Stop & Resume Policy (RD-R5-09)

Application close initiates safe cessation of continuation; minimize does not mean close. No default production automation or image generation in background after close. Distinguish close, minimize, crash, Gateway shutdown, OS shutdown, dispatched provider request, producer completion and business continuation. Graceful shutdown and recovery requirement, not selected supervisor/engine.

| Boundary | Required behavior |
|---|---|
| Safe Stop starts | Prevent new dispatch; preserve operation/brief identity |
| Pending/in-flight work | Preserve lifecycle, execution references, review/retry counters, acceptance provenance, completed artifacts, settled costs/reservations/unknown charges |
| Already dispatched provider request | May complete or incur charges; cancellation acknowledgement not proof of remote stop or zero cost |
| Background producer completion | Preserve/reconcile original outcome; no implicit new follow-up inference or adoption into wrong brief |
| Gateway shutdown | Graceful settlement as supported; do not assume immediate kill is safe |
| Reopen | Restore correct brief and versions, reconcile outstanding operations, revalidate current authority and budget before continuation |
| Crash/reboot | Same preservation/reconciliation obligations to extent durable evidence; unknown outcome not blind replay |
| Missed schedule | Applicable business policy on reopen, no stale production; exact catch-up/skip behavior Pending |

No assumption original agent run resumable, every request cancellable or replay whole stage. Shutdown timeout, cancellation strategy, automatic vs explicitly authorized continuation mechanics, service architecture pending. Native Cron remains candidate for applicable operating environment; no always-on Gateway requirement or Sync Server AI execution. R4 RS-01–23 retained; Safe Stop adds scenarios to existing candidates, no new RS IDs.

## 16. Candidate Integration Architecture Comparison

| Candidate | Evidence / trade-off |
|---|---|
| A Managed Gateway + public client | Strong contract alignment; business policy/packaging pending |
| B Managed Gateway + targeted extensions | Additional context/structured tools/RPC candidates; trust/coverage/install gaps; compatible with A |
| C Managed standalone runtime | Conditional packaging benefit; Windows build and plugin gaps |
| D Existing Gateway attach | Advanced usage; not zero-terminal default |
| E Separate local business service | Possible separation; added process/lifecycle overhead |
| F Direct in-process runtime imports | No stable supported embedding contract established |
| G Core fork | High coupling/maintenance, no demonstrated need |

A/B prioritized for validation (RD-R5-01/02/05, RD-R4-02), not chosen topology. Packaging mechanism orthogonal to UI framework and sync strategy. No candidate solves hard budget by itself. No dedicated workflow engine, database, sync protocol, agent topology or repository layout selected.

## 17. FR/NFR Capability Mapping

Preserve R3 historical and R4 current taxonomy; R5 adds obligations without label promotion. R4 mapping incorporated below; status normalized to Partially Deferred for mixed FR-09/13/16 while their current renamed package/production requirements remain Current. Historical mappings retained by reference. All acceptance unresolved. No FR/NFR IDs added.

| ID | Current name | Scope | R3 historical taxonomy | R4/R5 taxonomy | R4 obligation | R5 delta |
|---|---|---|---|---|---|---|
| FR-01 | Workspace Management | Current | N,C,D | N,C,D | Native workspace vs marketing workspace; R5 | Mandatory Account, authenticated workspace/setup |
| FR-02 | Knowledge Management | Current | N,S,T,P,D,Pending | N,S,T,P,D,Pending | Scoped retrieval, write approval, persistent knowledge separate | Shared authorized knowledge and write confirmation |
| FR-03 | Research & Weekly Planning | Current | N,S,T,D | N,C,S,T,D | Add C for documented Cron config; history, schedule recovery | Cron scheduling under Safe Stop, missed runs |
| FR-04 | Content Brief Management | Current | N,D | N,D | Durable lifecycle through completed package, brief/session mapping | Session create/patch, reconnect and multi-brief lifecycle |
| FR-05 | Creative Brainstorming | Current | N,S,T,P,D | N,S,T,P,D | Plan/prompt refs and acceptance | Chat/attachments, structured plan version |
| FR-06 | Image Production | Current | N,C,T,P,I,D,L,Pending | N,C,T,P,I,D,L,Pending | Producer/completion, revision and cost recovery | Artifact download, producer/held candidate pending |
| FR-07 | Quality Control | Current | N,S,T,D,Pending | N,S,T,D,Pending | Bounded loop and critical gates | Critical gates, bounded review after reopen |
| FR-08 | Caption Production | Current | N,S,P,T,D | N,S,P,T,D | Exact accepted image inputs, revision | Accepted images, exact edited caption |
| FR-09 | Publication Package Management & Export | Partially Deferred (package Current; direct Publishing Deferred) | T,P,I,D,Pending | N,T,P,I,D,Pending | N is file/approval/runtime primitive only; P/I retained as candidates not native package; new scope E0 | Native retrieval input; PKG-01–10 and export |
| FR-10 | Asset Management | Current | N,T,D | N,T,D | Accepted artifact sets, retrieval and version ownership | Original vs preview, version durability |
| FR-11 | Model Management | Current | N,C,P,I,D,Pending | N,C,P,I,D,Pending | Effective routes and authorized fallback R3 | Effective provider routes beyond session model |
| FR-12 | Cost Management | Current | N,C,P,I,D,L,Pending | N,C,P,I,D,L,Pending | Mandatory gate OPEN, durable reservations; C retained | Safe Stop liabilities, no reset, all EP paths |
| FR-13 | Automation & Recovery | Partially Deferred (production Current; scheduled publishing Deferred) | N,C,P,D,Pending | N,C,P,D,L,Pending | Add L: R4 recovery boundaries (E1/E2 scoped); package/export | Reconnect/supervision, Safe Stop and Cron authorization |
| FR-14 | Collaboration | Current | N,D,I,L,Pending | N,D,I,L,Pending | Selective sync, cross-device operation ownership | Mandatory Account, selective sync, no key sync |
| FR-15 | Manual Editing | Current | D,I | D,I | I retained; revisions/reacceptance, editing integration candidates | Manual crop/resize/replacement revalidation |
| FR-16 | Analytics & Feedback | Partially Deferred | T,P,I,D,Pending | T,P,I,D,Pending | User-provided metrics/feedback current; automatic Facebook analytics Deferred | User-supplied feedback; automatic analytics Deferred |

| ID | Requirement | Inherited R4 implications | R5 delta |
|---|---|---|---|
| NFR-01 | Cross-platform Compatibility | Windows/macOS/Ubuntu runtime, approval, file/export/restart; durable exec OS limits | Clean-machine runtime and OS/CPU targets |
| NFR-02 | Reliability | Correct recovery, no false completion, duplicate prevention and intact packages | Safe Stop, reconnect, interrupted sync/export |
| NFR-03 | Privacy | Selective sharing; private context, prompts, credentials and egress boundaries | Mandatory account privacy; key non-sync |
| NFR-04 | Security | Tool/secret authority, token ownership, exact authorization, revocation | Device/IPC/account isolation, logout/revocation |
| NFR-05 | Cost Efficiency | Pre-dispatch hard-budget gate, no unnecessary regenerate, bounded loops | No new dispatch on close; liabilities preserved |
| NFR-06 | Extensibility | Public SDK compatibility, optional Lobster/Goal, future publishing extension | Public client/extension package compatibility |
| NFR-07 | Maintainability | Avoid fork/legacy API dependencies, simple owner-specific integration | Coordinated update and no Core fork |
| NFR-08 | Data Portability | Retrieval/export/backup/import, package integrity and provenance | Original bytes, backup/import/version recovery |
| NFR-09 | Observability | Distinguish run/task/operation/acceptance/package/export/cost outcome | Connection/run/task/operation/approval/cost identity |
| NFR-10 | Usability | Clear checkpoints, uncertainty, preview/retrieval and safe retry; UI not selected | Zero-terminal setup and sign-in/recovery |
| NFR-11 | Content Quality | R3 quality gates, exact accepted content/version/layout preserved | Original asset fidelity, accepted versions |
| NFR-12 | Offline Capability | Local retrieval/export feasibility, local model capability, offline sync conflict; not all AI offline | Authenticated offline access and server unavailable |

## 18. Research Findings & Conclusions Registry

All findings Current; E0/E1/E2 scope only, none production-ready. References SC/D abbreviate SC-R5/D-R5. R5-F11 inherited E2, not new implementation coverage.

| ID | Type / level | Finding / Verified Scope | Remaining Verification |
|---|---|---|---|
| R5-F01 | FACT E2 | Wire protocol v4; handshake and frame schemas (SC01/03/04) | Installed negotiation/authentication |
| R5-F02 | FACT E2 | Client/Protocol manifests and Node/browser exports/helpers (SC01/02/05/06) | Published npm identity, install/import compatibility |
| R5-F03 | FACT E2 | Operator scopes and static RPC descriptors (SC09/10) | Effective dynamic/owner authorization |
| R5-F04 | FACT E2 | Chat/session create/patch/cancel schemas, model/attachment/idempotency fields (SC11–13/20) | Runtime behavior, persistence, dedup, cancellation |
| R5-F05 | FACT E2 | Outer/run sequence contracts and selected slow-client drop branch (SC04/11/16) | Ordering/delivery coverage, gaps and duplicates |
| R5-F06 | FACT E2 | Reference client gap/reconnect branches (SC07/08); projection docs D01 E1 | Snapshot races, missing terminal, recovery/Safe Stop |
| R5-F07 | FACT E2 | Artifact schemas and selected lookup/download branches (SC14/15) | Original/preview, issuance/consumption auth, retention, held results, restart |
| R5-F08 | FACT E2 | Native approval descriptors (SC10) and inherited R4-F14 record/verdict/waiter branches | Backfill, lost waiter, current authority |
| R5-F09 | FACT E2 | Cron descriptor scopes (SC09/10) and inherited R4-F18 handler branches | Owner vs admin effective paths, missed runs/Safe Stop |
| R5-F10 | FACT E1 | HTTP inference/tool documented enablement/auth boundaries (D05–07) | Installed routes, bypass/security tests |
| R5-F11 | FACT E2 inherited | R2-F13 custom Gateway registration contract | Installed extension, input/scope/object authorization, lifecycle |
| R5-F12 | FACT E1 | Official supervised installed process embedding (D03) | Actual packaged host/readiness/ownership |
| R5-F13 | FACT E2 | Root manifest version/CLI/Node engine (SC17) | npm tarball, transitive/native compatibility, distribution |
| R5-F14 | FACT E1 | Documented Windows/macOS/Linux runtime and companion routes (D08–10) | Target OS/CPU and required capability tests |
| R5-F15 | FACT E2 | Profile selector branch (SC18); standalone details E1 D13/14 | Actual artifact builds/plugins/workers/signing |
| R5-F16 | FACT E2 | Private Solid UI manifest and protocol dependency (SC19); UI behavior E1 D16 | Reuse inventory, license/coupling |
| R5-F17 | PROPOSAL E0 | Electron/Tauri framework candidates, comparative judgment | Comparable total footprint, integration and security validation |
| R5-F18 | HYPOTHESIS E0 | Native chat/asset/runtime primitives can support distinct Creative Workspace | Multi-brief, typed artifacts, manual versions and acceptance |
| R5-F19 | HYPOTHESIS E0 | Business package/export composition and recovery separate from runtime | PKG-01–10 and cross-platform fault tests |
| R5-F20 | HYPOTHESIS E0 | Desktop-local execution + selective collaboration candidate | Auth/account isolation, partial sync, conflicts/offline/revocation |
| R5-F21 | FACT E1 | Embedding, lock/profiles and OS supervision documentation (D03/08–12/18) | Actual process/port/state ownership, close/restart |
| R5-F22 | FACT E1 | Documented app-owned update and standalone replacement (D15) | Third-party update contract, migration/rollback |
| R5-F23 | HYPOTHESIS E0 | Desktop integration alone does not prove hard budget | All EP-01–07 pre-dispatch admission, liabilities, recovery |
| R5-F24 | PROPOSAL E0 | Prioritize public interfaces and targeted extension; no demonstrated fork need | Gap analysis and approved validation |

Evidence count: E0 6; E1 5; E2 13 (1 inherited); E3 0; E4 0. Total 24; product decisions do not create or elevate findings.

### 18.1. Conclusions (18 retained IDs)

| ID | Conclusion |
|---|---|
| R5-C01 | Public-oriented SDK and pinned protocol contracts exist |
| R5-C02 | Avoid rebuilding client if official packages satisfy tests |
| R5-C03 | Desktop-owned Gateway is documented embedding direction |
| R5-C04 | Root package is not single-file vendoring target |
| R5-C05 | Electron runtime not automatically real Node substitute |
| R5-C06 | Native Windows first validation before mandatory WSL |
| R5-C07 | Native companions are deployment precedents |
| R5-C08 | Electron and Tauri remain credible, unselected |
| R5-C09 | Control UI source reuse differs from SDK reuse |
| R5-C10 | Reconnect requires reconciliation, not full durable replay |
| R5-C11 | Native approvals do not substitute for business acceptance |
| R5-C12 | Native artifact retrieval reduces internal storage coupling |
| R5-C13 | Held media/full producer observation remain gaps |
| R5-C14 | Package/export independent business responsibilities |
| R5-C15 | Selective sync and mandatory accounts do not require centralized execution |
| R5-C16 | No demonstrated need for Core fork |
| R5-C17 | Comprehensive Hard Budget Enforcement remains mandatory OPEN |
| R5-C18 | Existing PoC IDs cover current planning requirements; no new IDs |

## 19. Technical Risk Registry

All 10 R5 risks OPEN, Current. Severity is potential impact, not probability. IDs/meanings retained; validation expanded for approved policies.

| ID | Risk | Severity | Validation direction |
|---|---|---|---|
| R5-01 | Published SDK/package differs from pinned source contract | High | R1-01/R2-01 install/import/negotiation |
| R5-02 | Clean-machine runtime provisioning fails | High | R2-01 zero-terminal, diagnostics/recovery |
| R5-03 | Native dependencies incompatible with target platform/architecture | High | R2-01 actual support matrix |
| R5-04 | Duplicate/orphan Gateway or lost process ownership | High | R1-05/06 Safe Stop, crash/reopen, verified ownership |
| R5-05 | Profile/port/state collision with other OpenClaw install | High | R1-05/06 isolation and foreign owner protection |
| R5-06 | Privileged IPC/bootstrap credential exposed to renderer | Critical | R1-06 auth/account isolation, negative tests |
| R5-07 | Version drift/failed migration | High | R2-01/R1-05 update integrity, backup/recovery |
| R5-08 | WebView/desktop differences break preview/edit/export | High | R2-04/05 actual platform behavior |
| R5-09 | Windows requires unsuitable WSL/system permissions | High | R2-01 native first, clean-machine setup |
| R5-10 | Temporary URL/preview mistaken for durable original asset | High | R2-04/05, R1-05 original integrity/retrieval |

### 19.1. Inherited registry supplementation

Historical R1 §14 (10 risks), R2 §6 (12), R3 §11 (11), R4 §18 (14) are retained by reference; no closure or severity change. R2-12 Deferred, mixed R4 publishing portions Deferred. Specific R5 supplements (correct historical meanings):

| Existing IDs | R5 addition |
|---|---|
| R1-01/02/03/05 | Separate lifecycle from session; account/brief context isolation; knowledge confirmation; preserve facts/artifacts beyond compaction |
| R1-04 | Gateway/device vs business account, local/shared isolation |
| R1-06 | Total host/runtime/model/media resource contention |
| R1-07/10 | Public exports, installed compatibility and coordinated upgrades |
| R1-08/09 | Sequence/reconnect/Safe Stop, exact artifact and cost recovery |
| R2-01/02/03 | Packaged skill/plugin load, permission not visibility, host secret trust |
| R2-04/05/07 | IPC/HTTP/SDK/plugin/background bypass, fail-closed policy and budget, retry/fallback |
| R2-06/08/09/10/11 | Exact version approval, business validation, held results, custom RPC auth, edit capability |
| R3-01–05/08/10/11 | Installed capabilities and fidelity, reviewer defects, original bytes and normalization |
| R3-06/07/09 | OAuth entitlement/terms, actual model/workflow redistribution |
| R4-01–03 | No legacy API; embedded Lobster sandbox/env/owner |
| R4-04/05/06 | Safe Stop, unknown effect, missed schedules, platform ownership |
| R4-07/08 | Late result/adoption, revoke/close/mode change, liabilities |
| R4-09–12 | Exact package/version/order/layout, no source mutation, interrupted export, brief isolation |
| R4-13/14 | Authorized payload, mandatory account, partial sync/conflicts/offline revocation |

### 19.2. Mandatory Architecture Validation Gate — Comprehensive Hard Budget Enforcement (OPEN)

RD-R3-06 and R4 §12.3 authoritative. Scope is activity MKT Agents actually controls, not external BYOK spend. No shared monetary budget assumed. Desktop SDK/usage reporting, token limits, Goal or Lobster estimates do not prove hard monetary enforcement. Preserve pre-dispatch admission, conservative bound, effective route/credential, current authority, settled cost + outstanding reservations (including unresolved liabilities) + new upper bound <= authorized budget. No ledger/proxy/service/database selected. Unknown cost is not zero. Cancellation, close, restart, lost response, retry/fallback or completion cannot release/reset liabilities without evidence.

| Path | R5/Safe Stop validation |
|---|---|
| EP-01 Main Agent LLM | Every iteration/route/credential/override/retry; duplicate sends/reconnect |
| EP-02 Sub-agent LLM | Nested/concurrent child reservations and attribution |
| EP-03 Vision Model | Native image input and delegated inference/fallback, authorized references |
| EP-04 Image Generation | Actual attempt count/resolution, producer outstanding after close |
| EP-05 Image Editing | Exact source/route, fallback and new attempt admission |
| EP-06 Isolated LLM Task | Separate completion and schema/parse failure cost |
| EP-07 Background Completion | Delivery distinct from follow-up inference/producer replay; no new dispatch on Safe Stop |

If bound or admission coverage unproven, report blocker or safe refusal; no downgrade to soft tracking without owner decision. Concurrency single/multi-process and applicable device scopes validated separately. No new formal gate.

## 20. PoC Amendments & Acceptance Criteria

All historical objectives, priorities and acceptance criteria in R1 §15, R2 §7, R3 §12, R4 §19 retained by reference (not replaced). R4 RS-01–23 (22 Current + RS-11 Deferred) and WC-01–20 retained. 13 IDs, 12 Current/1 Deferred, all Not started, zero new. Not 13 independent experiments. Below are additional planned validation criteria, not results; Coordinator consolidates plan after R6. No installation tests or paid execution approved here.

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

### 20.1. R1 amendments

| Candidate | Additional scenario / pass condition |
|---|---|
| POC-R1-01 | Exact official SDK install/import; v4 negotiation; bootstrap/device pairing/revocation; effective scopes including dynamic session/Cron/custom RPC; invalid input denied; streaming/subscriptions and history snapshots; duplicates/out-of-order/gaps/generation/reconnect during snapshot/missing terminal; approval backfill, artifact retrieval and lost response reconcile; no Core modifications. |
| POC-R1-02 | Three brief/session isolation; streaming and late media during switching; correct model/context, run/incarnation and artifact ownership; restore correct brief after Safe Stop/restart; export originating brief despite switch; runtime reset cannot delete accepted package. |
| POC-R1-03 | Account switching, workspace isolation, private/shared separation; authorized shared knowledge version and context re-resolution; wrong-product refs denied; revoked/stale offline access handled; no unauthorized data egress to provider or private history import. |
| POC-R1-04 | Retain delegation/resource benchmark; measure total desktop host/renderer + Gateway + local inference CPU/memory, startup/steady-state, concurrent production and image preview; child attribution; no chosen hardware/threshold/budget. |
| POC-R1-05 | Clean close before dispatch, in-flight request, renderer/host/Gateway crash, lost socket/response; reconnect event races and duplicate adoption; pending approvals/lost waiter; restore exact artifacts/versions, counters, refs and liabilities; correct reopen/authorized continuation without unnecessary regeneration; port/process conflict; partial sync/concurrent revisions/export interruption/upgrade failure; missed schedule handling. |
| POC-R1-06 | Least privilege renderer/IPC, no arbitrary shell/files/admin calls; token/device/scope checks; account isolation/switch/logout, current rights, foreign process/profile protection; original artifact issuance+consumption access/expiry/revocation; path traversal, unauthorized payload, no API key sync; HTTP/RPC bypass; embedded Lobster no sandbox disable or secret broadening. |
| POC-R1-07 | Explicit human confirmation for shared knowledge persistence even Full-auto; concurrent revisions, offline write revalidation, revoked rights; no silent overwrite. |

### 20.2. R2 amendments

| Candidate | Additional scenario / pass condition |
|---|---|
| POC-R2-01 | Clean machine without terminal/manual Node/OpenClaw; runtime provisioning/first-launch configuration/pairing, actual installed package identity and dependencies; native Windows first, supported macOS/Ubuntu/CPU matrix; plugin load and version/update compatibility; bounded failure recovery; no foreign install mutation; optional embedded Lobster dependency and only actual external commands; framework comparison if approved, standalone if retained. |
| POC-R2-02 | Exact version-bound human/AI acceptance and provenance; native approval != business acceptance; backfill/reopen/current grant, expiry/revocation, changed artifact or mode, owner-scoped operations, no new unauthorized dispatch after Safe Stop; knowledge guard; authorized export/sharing; Cron current scope/budget; zero unauthorized side effects in tested paths. |
| POC-R2-03 | Preserve all EP paths; duplicate click/send, close before/during/after dispatch, lost response, unknown charges/reservations, concurrent windows/processes, retry/fallback re-admission, completion wake, Cron, route change, recovery no reset; no renderer/SDK/plugin/background bypass; retrieval/export no unintended inference; shared budget only if separately selected. |
| POC-R2-04 | Exact accepted caption/image versions/order/layout/provenance/brief; original not thumbnail; manual replacement revision, missing/corrupt reject, no false complete; retrieval/export source unchanged; interrupted output safe retry; partial sync/concurrent revisions no silent overwrite or approval transfer; backup/import version/association/integrity. PKG-01–10 retained. |
| POC-R2-05 | Native media result correlation, held candidates, original image download vs preview, size/frame/pagination/HTTP/base64/expiry/revocation/interruption; Safe Stop during production, late result and no duplicate adoption; manual crop/resize/replacement protected-region revalidation; exact accepted image version/order/layout/export/restart fidelity; reuse completed image rather than regenerate. Keep R3 approved benchmark methodology and gates; no new metrics/weights/provider selection or paid benchmark. |

### 20.3. Deferred historical candidate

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

## 21. Source Integrity Registry

All rows use immutable commit `6ea542fd97e2876aa4c871ccc494ed5419a03c5c` in official `openclaw/openclaw` repository. This common commit applies to each row (not a mutable ref). Source URL = `https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/<path>` plus optional `#L` range. Coordinator verified 20/20 implementation Blob SHAs and supplied D-R5-18 matching D-R4-05. Full SHA values retained verbatim from prior report/review; no recomputation or new retrieval asserted here. Selected lines/branches are not exhaustive audit. E2 implementation vs E1 documentation kept separate.

### 21.1. Implementation anchors (20, E2 bounded)

| ID | Source path | Full Git Blob SHA | Inspected lines | Verified Scope | Findings |
|---|---|---|---|---|---|
| SC-R5-01 | `packages/gateway-protocol/package.json` | `aafa02cc70b68aaed8098d2248a505791b2f066d` | 2–48, 97–107 | Manifest, declared schema and exports | F01/02 |
| SC-R5-02 | `packages/gateway-client/package.json` | `58cfe99d1f643718354fb29ec0c41b44133a4d2f` | 1–46, 69–77 | Client entries and engine | F02 |
| SC-R5-03 | `packages/gateway-protocol/src/version.ts` | `ce4b146c50b11aea62917e936c659efd8406d0cf` | 1–8 | Wire and minimum versions | F01 |
| SC-R5-04 | `packages/gateway-protocol/src/schema/frames.ts` | `b42c95b0e1822533c399da674639b7281e4b1002` | 33–49, 61–112, 130–158, 185–215 | Handshake and frame contracts | F01/05 |
| SC-R5-05 | `packages/gateway-client/src/index.ts` | `c6f0c5e1680caa56467073989d4765848f1195f0` | 1–16 | Node exports | F02 |
| SC-R5-06 | `packages/gateway-client/src/browser.ts` | `84b4b7aec3b108e94e7495705e44caf4fd5ecc1d` | 3–26 | Browser exports | F02 |
| SC-R5-07 | `packages/gateway-client/src/protocol-client.ts` | `a36cf831f57429e5a2c78bf8dff518b2a9efe620` | 60, 209, 416–443, 525–562 | Generation/gap/terminal branch | F06 |
| SC-R5-08 | `packages/gateway-client/src/reconnect-policy.ts` | `02964eadc8006cb7f435ef845ac41693bb1a10e6` | 8–40 | Auth-related pause/reconnect branch | F06 |
| SC-R5-09 | `src/gateway/operator-scopes.ts` | `50ccdaaf56689e4e242c20eb8fbaea727e18909f` | 3–50 | Operator scope definitions | F03/09 |
| SC-R5-10 | `src/gateway/methods/core-descriptors.ts` | `d8c91c776218f77a07fa010a3215084c804626e8` | selected 21–71, 110–125, 189–191, 232–260, 275–326, 346–371, 655, 737 | Static descriptors, not effective checks | F03/08/09 |
| SC-R5-11 | `packages/gateway-protocol/src/schema/logs-chat.ts` | `058bc936b39f12ca2379d868406f0da9ac39aa27` | 39–44, 404–465, 476–490, 532–555, 615–630 | Chat/history/abort/event schemas | F04/05 |
| SC-R5-12 | `packages/gateway-protocol/src/schema/sessions-create.ts` | `e42d5ca9b57de38aaef2560fcf93355db3665ff6` | selected 22–92 | Creation/model/attachment fields | F04 |
| SC-R5-13 | `packages/gateway-protocol/src/schema/sessions-patch.ts` | `5d0f11015f211ef5d05f185d1bfea3dc9be95c2c` | 92–128 | Model/runtime patch contract | F04 |
| SC-R5-14 | `packages/gateway-protocol/src/schema/artifacts.ts` | `35b81e976b6797c17b28497c75c3a3fa44e7077b` | 13–84 | Query/metadata/pagination/download schemas | F07 |
| SC-R5-15 | `src/gateway/server-methods/artifacts.ts` | `e20873153681a27e5744d78847cf967daf6a4703` | selected 139–185, 422–564, 570–678 | Lookup, issuance, current scope and download branches | F07 |
| SC-R5-16 | `src/gateway/server-broadcast.ts` | `2382dfdaf5b5c3fe3ea8168a820df313ca7a9850` | 144–154, 429–443, 540–542, 639–662 | Sequence and slow-client drop | F05 |
| SC-R5-17 | `package.json` | `b43b9ecf3a9f87fe162dbce25527d18f39ad2d12` | 1–37, 75–76, 2581–2582 | Version/license/entry/Node engine | F13 |
| SC-R5-18 | `standalone-runtime-profile.mjs` | `c380a1803d40ec168caa88478c47f239aff59afa` | 1–14 | Runtime profile selector | F15 |
| SC-R5-19 | `ui/package.json` | `1a4f48cfb3d832a3367f43dd555a0d84ba9996ee` | 3, 26, 37–38, 55–61 | Private package/Solid/protocol dependency | F16 |
| SC-R5-20 | `packages/gateway-protocol/src/schema/sessions.ts` | `4745b3013fd09c090d313bcc7ddf05267c16332b` | 13–31, 53–62, 357–359 | Schema exports and abort | F04 |

### 21.2. Pinned documentation anchors (18, E1)

| ID | Source path | Full Git Blob SHA | Inspected lines (selected) | Verified Scope | Findings |
|---|---|---|---|---|---|
| D-R5-01 | `docs/gateway/clients.md` | `8f8660658d01b4a1b07e97911ed102b8d696256d` | 19–153, 155–270, 272–306, 332–353 | Client contracts, reconnect, artifact and approval guidance | F01/02/06/07/08 |
| D-R5-02 | `docs/gateway/protocol/handshake.md` | `b10cfbf9cbfcaee82d69d65fc5db878239b88ca0` | 16–73 | Handshake and proof | F01/03 |
| D-R5-03 | `docs/gateway/embedding.md` | `0b5e71b0ac394a08073393fa09f32be544e30c45` | 10–162 | Host supervision/config/readiness/packaging | F12/13/21 |
| D-R5-04 | `docs/gateway/operator-scopes.md` | `9e4be360adc2f21c96e6b19c6cea8c7e51b659b5` | 10–80 | Scope semantics incl. owner automation | F03/09 |
| D-R5-05 | `docs/gateway/openai-http-api.md` | `91243cbc92bfc75c30e038e63812d79e5005f2cf` | 8–114 | Enablement/auth/routing | F10 |
| D-R5-06 | `docs/gateway/openresponses-http-api.md` | `dc322c8d72d18214f49d88d7fed0489249b6ced4` | 9–45, 249–283 | Responses auth/streaming | F10 |
| D-R5-07 | `docs/gateway/tools-invoke-http-api.md` | `6ecb1850558125a8e3644eaf2d378aa4fc0fc337` | 9–42, 85–95, 133 | Direct tool auth/policy | F10 |
| D-R5-08 | `docs/platforms/windows.md` | `fcf4b19c6f2b3af43bab33033112e8eb9ea9e7b4` | 14–73, 142–231, 250–341, 384–440 | Native/WSL/companion/supervision | F14/21 |
| D-R5-09 | `docs/platforms/macos.md` | `d39eba5c88c0dc2fe9b2891748a7b54bb547cff9` | 10–43 | App vs Node Gateway | F14/21 |
| D-R5-10 | `docs/platforms/linux.md` | `57f9ffc742763adc368bf54aa92f50ab4e3600d8` | 11–40 | Linux support and Tauri setup | F14/21 |
| D-R5-11 | `docs/gateway/multiple-gateways.md` | `658598993536afe2e8a3be0814e466abe25fb49c` | 10–20, 39–107 | Profile/port isolation | F21 |
| D-R5-12 | `docs/gateway/gateway-lock.md` | `48d74cd9af288a00faf3ebb13610fc9a13b02ec5` | 9–75, 77–117 | Documented state/process ownership | F21 |
| D-R5-13 | `docs/install/standalone.md` | `842f2414e3956c0394f00b0f027b276cd6d17546` | 11–45, 61–113, 128–146, 164–193 | Build/companion resources/profile constraints | F15 |
| D-R5-14 | `docs/concepts/runtime-profiles.md` | `cd168e4fe0d7f55e674d293aa5f4030e147e11a6` | 10–94 | Dynamic/AOT compatibility | F15 |
| D-R5-15 | `docs/install/updating.md` | `21edb20d9949d6f1e2bb9308367a981ee52805d7` | 11–52 | Update ownership, backup/replacement | F22 |
| D-R5-16 | `docs/web/control-ui.md` | `6313976c5d0f154d2f29a0ac99971d9788373040` | 11–28, 65–159, 430–518, 654–672 | Vite/Solid, WS, UI behavior | F16 |
| D-R5-17 | `docs/gateway/protocol/rpc-bootstrap-and-events.md` | `6e5521475c740b9851493c7983b59b3f36e1a57b` | 14–36, 163–288 | Subscriptions/events | F05/06 |
| D-R5-18 | `docs/gateway/background-process.md` | `e5bccbddeda477da83567ca06ccdeaa02049b3c0` | 17–65 | Background/durable exec documented; Coordinator re-fetch matched D-R4-05 | F21 |

Finding references Fxx mean R5-Fxx. R5-F11 inherited source anchors in R2 §3.12/§8.1; R5-F08/09 and background media inherit R4 §20/R3 §13 respectively, no duplicate anchor count. Remaining verification per §18, not implied by matching blob.

### 21.3. Framework official living references (not pinned; outside 18 documentation anchors)

- [Electron Process Model](https://www.electronjs.org/docs/latest/tutorial/process-model) — main/renderer architecture.
- [Tauri External Binaries](https://v2.tauri.app/develop/sidecar/) — sidecar candidate.
- [Tauri WebView Versions](https://v2.tauri.app/reference/webview-versions/) — platform engines.

E1 framework factual context, E0 comparative assessment. No framework release selected or independently qualified.

## 22. Review Corrections Resolution

All eight corrections incorporated into this RC; final acceptance still requires Coordinator. No correction elevates evidence or closes checkpoint.

| Review ID | Resolution in RC | Remaining verification |
|---|---|---|
| RV-R5-01 | Complete D-R5-18 SHA from Coordinator, 20/20 implementation SHA verification attributed; common immutable commit + paths/lines/full SHA/scope/finding links §21 | Not full tree or runtime audit |
| RV-R5-02 | Separate Gateway/SDK/host engine bounds; no flattening/Electron substitution; clean-machine criteria §8/20 | Package publication/installation/dependency/host compatibility |
| RV-R5-03 | Separate static admin descriptors, owner-scoped/agent-turn/scheduled/business authorization; no admin renderer; Safe Stop scheduler §6/15 | Effective Cron path tracing/testing |
| RV-R5-04 | Original/preview/URL/business identity; both issuance and consumption; transport/frame/expiry/retention/revocation §11/20 | Full access call graph, held media, exact bytes/retention |
| RV-R5-05 | Generation/run/transcript ordering, gaps/slow drop and terminal branch; snapshot races/lost response/duplicate adoption/Safe Stop §7/20 | Runtime fault tests |
| RV-R5-06 | Retain Electron/Tauri; living E1 vs E0 assessment, precedent only; total app/OS/installer/licensing tests §9/10/20 | Platform matrix, measured footprint and compatibility |
| RV-R5-07 | API keys must not share/sync; mandatory sign-in/no guest; privacy/account/offline/ownership §4/8/13/14/20/24 | Auth mechanism, offline duration, logout/revocation semantics |
| RV-R5-08 | Plain Markdown, no widgets/logos/tracking, deduped; registries retained and scope/evidence distinctions §17–24 | Final Coordinator document review |

Additional consolidation clarifications: draft R5 historical risk cross-references corrected to match actual R1/R3/R4 registry meanings (notably R1-05 compaction, R1-06 resource contention, R3-06 entitlement/R3-07 terms). FR-09/13 scope status normalized as Partially Deferred while current package/production functions remain Current; FR-16 remains Partially Deferred. No taxonomy or severity changed. Original R5 proposal of optional local-only unauthenticated profile and uncertain close behavior superseded by RD-R5-08/09. Registry evidence counts verified arithmetically unchanged. These are editorial/traceability corrections, not new decisions.

## 23. Research Limitations

- Prior R5 source retrieval was scoped; several assumed legacy paths returned 404, not evidence of capability absence. Coordinator verified blob identity, not full call graph or installed runtime. No new source-tree audit during consolidation.
- Published npm package/tarball and import compatibility, actual dependency graph, effective dynamic authorization, complete event delivery and producer/held media coverage unverified.
- Native desktop companions documented precedents; full implementations/reuse/license audit not performed. Living framework references not pinned; no measured bundle size, RAM, startup, GPU, preview or hardware targets.
- No clean-machine installer, runtime/extension install, actual Windows/macOS/Ubuntu test, fault injection, PoC, paid benchmark or integrated validation. E3/E4 zero.
- Account authentication protocol, offline access duration, logout data access, same-device account isolation, Sync Server availability/revocation/conflict/ownership behavior remain unresolved. Safe Stop timeout, OS supervision, cancellation and missed schedule semantics pending.
- Business artifact persistence/version/acceptance, download consumption scope/retention, export integrity, selective sync and comprehensive cost coverage need validation; native API existence not production readiness.
- Consolidation uses project sources and prior report plus supplied Coordinator/Owner review; not an independent line-by-line technical re-audit of R1–R4. No changes to earlier Project Sources or Project Knowledge.

## 24. Research Checkpoint & R6 Handoff

### 24.1. Registry inventory

| Registry | Total / status |
|---|---|
| R5 findings | 24; E0 6 / E1 5 / E2 13 (1 inherited) / E3 0 / E4 0 |
| R5 conclusions | 18 retained |
| R5 risks | 10 Current OPEN (9 High, 1 Critical) |
| Implementation anchors | 20/20 Coordinator SHA verified |
| Documentation anchors | 18/18 full SHA recorded; D-R5-18 Coordinator independently re-fetched |
| RD-R5 decisions | 9 Approved (7 research directions + 2 product policies) |
| RV-R5 corrections | 8 incorporated; final review pending |
| FR/NFR | 16 / 12 retained |
| PKG / R4 recovery | 10 / 23 retained (RS-11 Deferred) |
| Historical PoCs | 13 (12 Current, 1 Deferred), 0 executed, 0 new |
| Hard Budget gate | OPEN |

### 24.2. R4 §23.3 R5 obligations disposition

| Inherited obligation | R5 result / remaining |
|---|---|
| Gateway auth | Contracts inspected/documented; actual pairing/effective authorization pending |
| WS/RPC/events | Public-oriented packages/schema/descriptors and gap handling; install/replay/ordering tests pending |
| Session/run lifecycle | Schemas/subscriptions; multi-brief/cancel/recovery tests pending |
| Approvals | Native RPC/backfill; lost waiter/current authority/version tests pending |
| Media | Artifact retrieval branches; held/detached producer and completion cost pending |
| Cron | Static scopes/owner docs; effective authority, missed schedules/Safe Stop pending |
| Desktop ownership | Official embedding and provisioning candidates; clean install/process lifecycle pending |
| Creative Workspace | Responsibility mapping, versioned preview/manual edit; validation pending |
| Package | PKG-01–10 exact accepted set/provenance; persistence pending |
| Export | Failure/retry/integrity matrix; filesystem tests pending |
| OS support | Native Windows/macOS/Linux documented; target combinations pending |
| Collaboration | Mandatory account and selective scope; auth/sync/conflict/revocation pending |
| Portability | Separate package/business/runtime backup; integrity and import validation pending |

### 24.3. R6 obligations (R4 §23.4 + approved R5 additions)

| Area | Unresolved validation/research |
|---|---|
| Runtime/plugin/tool security | Public SDK trust; policy missing/fail-open, nested/direct calls, least privilege, no sandbox bypass; embedded Lobster env/command dependencies |
| Gateway/device/IPC | Bootstrap, signing/pairing, effective scopes/owner, HTTP bearer/direct/custom RPC bypass, renderer untrusted media/markdown/XSS, OS/file access |
| Account/credential/egress | Mandatory sign-in and first launch, session expiry/token storage/device auth, account switch/logout/local data access/account isolation, provider BYOK/OAuth terms, key non-sync, cloud egress and revocation |
| Acceptance | Human vs authorized AI provenance, exact version/current scope, native approvals/lost waiter, explicit knowledge confirmation |
| Reliability | Safe Stop no new dispatch, in-flight settlement/unknown outcome, Gateway graceful shutdown, crash/reopen, missing/corrupt artifacts, retry and duplicate prevention, RS-01–23 |
| Package/quality | PKG-01–10, original bytes/preview/download issuance+consumption, export interruption/no source mutation, Critical Failure Gates and approved R3 methodology; benchmark parameters/budget pending |
| Privacy/offline/collaboration | Authenticated offline access, authorization cache, server unavailable, permissions/revocation, private/shared isolation, operation ownership, partial sync, concurrent revisions/conflict, deliverable consistency |
| Cross-platform/distribution | Clean-machine installation no terminal, native Windows first, macOS/Ubuntu target matrix, native libs, installer security, total footprint, supervision/Safe Stop; no default always-on |
| Upgrade/portability | Coordinated client/runtime/extensions, state migrations, verified backup/restore, rollback, business data import/export and no legacy API |
| Licensing | Actual OpenClaw/Lobster/SDK/native dependencies, Node/Bun, providers/models/weights, fonts/assets/reused UI and open-source redistribution; manifest MIT not full audit |
| Observability | Connection/run/child/task/attempt/operation/approval/artifact/package/export/cost correlation; uncertainty and actual ownership |
| Comprehensive Hard Budget | Mandatory OPEN, EP-01–07 all-path pre-dispatch admission, current authority, conservative bound, concurrency, reservations/unknown cost, retry/fallback and recovery accounting |
| Deployment | Local orchestration, account does not imply centralized AI; no chosen sync authority or service topology; missed schedule and offline behavior pending |

No direct Facebook publishing/Meta OAuth/App Review/Graph API or automatic Facebook analytics current research. AI-provider OAuth/entitlement remains current as relevant. R6 handoff prepared, not executed or approved to start by this document.

### 24.4. Stop condition

R5 Technical Research Conditional Pass; RD-R5-01–09 Approved; RV-R5-01–08 incorporated in 1.0-rc.1. Pending Final Coordinator Review — R5 checkpoint not yet closed. Architecture Approval not granted; technology stack selection Pending; Hard Budget Validation Gate OPEN; PoC Execution and Implementation Not started; R6 Not started. No framework, frontend/host language, IPC topology, database, asset/package schema, export engine/format, auth/sync protocol, runtime packaging, process supervisor, agent topology, repository structure, provider or cost architecture selected. Do not update Project Knowledge or begin R6/Gap Analysis/Architecture Proposal/PoC/implementation in this consolidation.
