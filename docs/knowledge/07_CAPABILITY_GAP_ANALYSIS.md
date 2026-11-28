# G1 — Capability & Gap Analysis

**Project:** MKT Agents · **Document Version:** 1.0 · **Date:** 28/11/2026  
**G1 Status:** Checkpoint Approved · **Product:** Project Knowledge v1.2 / PRD v0.3  
**Authority:** E0 capability/gap judgments; approved G1 decisions are governance records, not runtime verification, ADR, Architecture Proposal, PoC Execution Plan or implementation specification.

| Status field | Value |
|---|---|
| Product Baseline | PRD v0.3; Project Knowledge v1.2 |
| GD-G1-01–03 | Approved |
| RV-G1-01–05 | Incorporated; Coordinator verified |
| Research Checkpoints R1–R6 | Approved |
| G1 Status | Checkpoint Approved |
| Hard Budget Validation Gate | OPEN |
| UB-01–08 | Unresolved |
| PoC Execution Plan | Not approved / not started |
| PoC Execution | Not started |
| Architecture Approval | Not granted (OpenClaw runtime decision inherited) |
| Technology Stack Selection | Pending |
| Technical Roadmap / Implementation | Not started |

Provenance: G1 Draft 0.1, Coordinator Conditional Pass (9/10), Final Owner Approval (GD-G1-01–03; no additional comments), RV-G1-01–05 and all seven mounted Project Sources. Consolidation only; no new upstream source inspection or execution. The subsequent Final Coordinator Review approved the G1 checkpoint; no runtime verification or execution approval is implied.

## 1. Executive assessment

OpenClaw provides a credible reusable agent execution substrate: Gateway, agent loop, sessions, delegation, tool invocation, provider integration, native media and selected recovery/approval/artifact primitives. The evidence does not establish a finished content production product. The decisive gaps are **monetary admission at every physical billable path, enforceable business authority, actual content quality, durable exact-version artifact adoption, and deployability**. An otherwise successful chat-to-image demonstration cannot close these gaps.

The approved product is a desktop-local, authenticated content production application, ending at a completed Publication Package, not a publishing platform. The application owns business truth, authorization and lifecycle semantics; native runtime state is evidence for execution, not a substitute. No demonstrated blocker requires a Core fork. A native primitive can be a reuse candidate without being runtime-qualified.

## 2. Source precedence and controls

| Source | Canonical authority |
|---|---|
| 00_PROJECT_KNOWLEDGE.md v1.2 | PRD v0.3 §§3, 6–19, 21, 29–31; approved policies and current status |
| 01_R1_CORE_ARCHITECTURE.md | §§13–15 findings, risks, PoCs; runtime/session/trust evidence |
| 02_R2_EXTENSIBILITY.md | §§3, 5–7 SDK/policy, structured outputs and extensions |
| 03_R3_AI_MULTIMODAL.md | §§5, 7, 9–12 EP paths, quality and provider constraints |
| 04_R4_WORKFLOW_DURABILITY.md | §§9–14, 17–19 recovery, PKG, RS, approval and scope overlays |
| 05_R5_DESKTOP_INTEGRATION.md | §§4–15, 17–20 desktop/Gateway, distribution, account and Safe Stop |
| 06_R6_PRODUCTION_READINESS.md | §§4–24 security, budget, readiness, canonical risk overlay and UB |

Immutable OpenClaw `2026.11.10`, tag `v2026.11.10`, commit `6ea542fd97e2876aa4c871ccc494ed5419a03c5c`. Optional Lobster `@clawdbot/lobster@2026.10.1`, `openclaw/lobster` commit `85307ff538c0052f989f50c1c94f2ea7f199971a`. No update. R1–R6 checkpoint status follows PK §30, not old RC metadata. RD-R3-01–07, RD-R4-01–03, RD-R5-01–09, RD-R6-01–05, PSA-01 and Final Approval Policy remain binding within their approved scope. No evidence promotion.

E0 = hypothesis/proposal/gap; E1 = official docs (including pinned docs); E2 = pinned source, only inspected contract/branch; E3 = executed PoC; E4 = integrated environment. All new capability-fit/gap judgments are E0. A referenced finding retains its own level; a list of E2 references does not make the business capability E2. All production acceptance is unverified. Source anchors resolve through the canonical finding registries; no new source inspection.

Taxonomy is multi-label: N native, C configuration, S skill, T tool, P plugin, I external integration, D custom application/extension logic, L identified limitation, Pending insufficient verification. N is not business fulfillment. Scope C = Current, O = Optional Current, Df = Deferred, U = Undecided candidate; parent FR-09/13/16 Partially Deferred. Readiness NC native primitive exists, IH integration hypothesis, VP validation pending, MU mandatory unresolved, DEF deferred; these are independent axes. A normal development gap is not automatically a blocker. G1 gap types: DEV ordinary development, INT integration uncertainty, ARCH architecture-sensitive, MU mandatory unresolved, CB conditional blocker, DEF deferred. A row may have several types; only hard budget is a formal gate.

IDs `CAP-xx-yy` derive from stable FR group and independent behavior; `GAP-xxx` independent of implementation. Never recycle IDs; future split/supersession recorded. G1 CAP/GAP baseline approved by GD-G1-01; classifications and readiness remain E0 judgments. No service/agent count implied. PoC shorthand `1-03` = POC-R1-03, `2-03` = POC-R2-03 throughout. All linked PoC criteria in R1 §15, R2 §7, R3 §12, R4 §19, R5 §20, R6 §22 accumulate, not replace.

### 2.1. Approved G1 decisions

| ID | Status | Decision / bounds |
|---|---|---|
| GD-G1-01 | Approved | Preserve 139 CAP, 36 GAP, 16 FR, 12 NFR IDs. Analytical baseline, not tasks, modules, services, independent blockers or agent/extension counts. Classification/readiness remain E0. |
| GD-G1-02 | Approved | Six EXP-01–06 groups as named in §12; preserve 13 historical PoCs (12 Current, one Deferred). Shared fixtures/harness encouraged, no repository/application count implied and no execution approval. |
| GD-G1-03 | Approved | Lean viability-first: minimum code needed to falsify/confirm hypotheses; synthetic fixtures, temporary state, mock authority, deterministic providers, small adapters. No production desktop, auth service, sync server, persistence layer, workflow engine, installer/update, observability infrastructure or agent topology in PoC. Temporary harness choices are not stack selections. Negative outcomes are useful evidence with bounded cause/implications. |

## 3. Master Capability Matrix — FR-01–16

Every row identifies independently testable behavior. Verified Scope refers only to inherited evidence, not delivery of the requirement. Responsibility boundary, risk and PoC are resolved by the explicit GAP IDs in §5 (relational join, not implicit FR-level attribution). Each row has its own remaining verification. Readiness is VP by default, NC when N identifies a supported primitive, IH for integration proposals, MU when linked to a mandatory unresolved gap; DEF for Deferred. Optional/undecided rows do not make their parents optional. NC refers to an identified E1/E2 primitive within the stated Verified Scope, not a business mode, quality result or end-to-end policy. The taxonomy/readiness audit in §14 records corrected references/classifications; all other rows retain bounded native contracts/branches only. Taxonomy on atomic rows describes candidate composition; does not replace the canonical parent mapping.

| FR | Name | Canonical R5/R6 taxonomy | Scope | Atomic rows |
| --- | --- | --- | --- | --- |
| FR-01 | Workspace Management | N,C,D | Current | 7 |
| FR-02 | Knowledge Management | N,S,T,P,D,Pending | Current | 10 |
| FR-03 | Research & Weekly Planning | N,C,S,T,D | Current | 9 |
| FR-04 | Content Brief Management | N,D | Current | 5 |
| FR-05 | Creative Brainstorming | N,S,T,P,D | Current | 10 |
| FR-06 | Image Production | N,C,T,P,I,D,L,Pending | Current | 8 |
| FR-07 | Quality Control | N,S,T,D,Pending | Current | 7 |
| FR-08 | Caption Production | N,S,P,T,D | Current | 7 |
| FR-09 | Publication Package Management & Export | N,T,P,I,D,Pending | Partially Deferred | 15 |
| FR-10 | Asset Management | N,T,D | Current | 5 |
| FR-11 | Model Management | N,C,P,I,D,Pending | Current | 9 |
| FR-12 | Cost Management | N,C,P,I,D,L,Pending | Current | 11 |
| FR-13 | Automation & Recovery | N,C,P,D,L,Pending | Partially Deferred | 12 |
| FR-14 | Collaboration | N,D,I,L,Pending | Current | 11 |
| FR-15 | Manual Editing | D,I | Current | 7 |
| FR-16 | Analytics & Feedback | T,P,I,D,Pending | Partially Deferred | 6 |

### FR-01 — Workspace Management

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-01-01 | Mandatory account sign-in and no guest | D,I,Pending | C / IH,VP,MU | R6-F10/F11 | Account mechanism E0 | Reject first launch without valid sign-in | GAP-001 |
| CAP-01-02 | Authenticated personal workspace | D | C / IH,VP,MU | R5-F20 | Local-first candidate E0 | Personal without shared membership | GAP-001 |
| CAP-01-03 | Company and shared workspace management | N,C,D | C / NC,IH,VP | R1-F09/F10; R5-F20 | Workspace separation documented E1; business company/membership E0; workspace is not authorization | Scoped create/edit/list membership-aware | GAP-002 |
| CAP-01-04 | Brand management | D | C / IH,VP | R1-F09 | Business domain E0 | Brand association and rules | GAP-002 |
| CAP-01-05 | Product management | D | C / IH,VP | R1-F09 | Business domain E0 | Multiple products no hardcode | GAP-002 |
| CAP-01-06 | Channel/Page target management | D | C / IH,VP | R4-F24 | Package context E0 | Per-channel requirements no Meta token | GAP-002 |
| CAP-01-07 | Workspace navigation and settings | N,C,D | C / NC,IH,VP | R5-F03/F04/F05/F06/F18 | Static RPC descriptors and chat/session/projection branches E2; marketing navigation/settings UX E0 | Nontechnical navigation and authorized configuration | GAP-036 |

### FR-02 — Knowledge Management

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-02-01 | Company context | N,P,D,Pending | C / NC,IH,VP,MU | R2-F05; R1-F09 | Context merge branch | Resolve applicable general policy | GAP-003 |
| CAP-02-02 | Brand context and scoped shared rules | N,S,P,D,Pending | C / NC,IH,VP,MU | R2-F05/F15; R6-F18 | Injection and memory distinct | Resolve current brand version and authorized shared references | GAP-003, GAP-024 |
| CAP-02-03 | Product knowledge and scoped retrieval | N,T,P,D,Pending | C / NC,IH,VP,MU | R2-F02/F05/F15 | Factory and prompt contracts | Ground product facts and reject wrong/revoked product | GAP-003, GAP-024 |
| CAP-02-04 | Channel context and content history | N,T,D | C / NC,IH,VP,MU | R1-F05/F09; R2-F05/F15 | Native session history E1 and prompt merge E2; business channel history/retrieval E0 | Channel-specific rules/history | GAP-003, GAP-030 |
| CAP-02-05 | User private context and preferences | N,C,D | C / NC,IH,VP,MU | R1-F05/F09/F10; R2-F05 | Session persistence/workspace boundary E1 and context injection E2; user preferences and privacy policy E0 | No cross-account access or default sync | GAP-003, GAP-025 |
| CAP-02-06 | Content context and exact artifact references | N,P,D | C / NC,IH,VP,MU | R2-F05; R4-F13 | Context merge vs durable artifacts | Correct brief/revision across restart | GAP-003, GAP-006 |
| CAP-02-07 | One-time context scoped to work | N,P,D | C / NC,IH,VP,MU | R2-F05 | Turn context fields | No silent promotion to memory/business rules | GAP-003 |
| CAP-02-08 | Persistent knowledge proposal | S,T,D | C / IH,VP,MU | R2-F15 | Proposal candidate | Extract candidate rule with scope and provenance | GAP-004 |
| CAP-02-09 | Explicit human confirmation of persistent update | P,T,D,Pending | C / IH,VP,MU | R2-F09; R4-F15 | Approval branch not business write | No AI-only or stale approval writes | GAP-004, GAP-008 |
| CAP-02-10 | Knowledge version/revocation and egress | P,D,Pending | C / IH,VP,MU | R6-F05/F06; R2-F05 | Guard contract only | Fail safely on stale/denied/timeout and prevent cloud leakage | GAP-003, GAP-025 |

### FR-03 — Research & Weekly Planning

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-03-01 | Trend and competitor research | N,S,T,D | C / NC,IH,VP,MU | R2-F01/F02 | R2 §3.3 documented web research tool inventory E1; custom Tool Factory E2, skill guidance E1; actual research access/quality pending | Trace sources, treat untrusted content as data | GAP-005, GAP-003 |
| CAP-03-02 | Weekly planning on demand | N,S,D | C / NC,IH,VP | R1-F03; R2-F01 | Agent loop docs | Default user-led planning not schedule | GAP-005 |
| CAP-03-03 | Configurable brief count default seven per channel | S,D | C / IH,VP | R2-F12 | JSON schema branch | 7/14/21/custom count independent of posting days | GAP-005, GAP-007 |
| CAP-03-04 | Historical deduplication | T,D | C / IH,VP | R2-F15 | Retrieval proposal | Avoid repeated ideas against prior weeks | GAP-005, GAP-030 |
| CAP-03-05 | Carryover with original week | D | C / IH,VP | R1-F08 | Lifecycle gap E0 | Unproduced backlog retained and origin visible | GAP-005, GAP-006 |
| CAP-03-06 | Channel-specific idea adaptation | S,D | C / IH,VP,MU | R2-F01 | Guidance only | Same idea allowed if channel-specific adaptation | GAP-005, GAP-003 |
| CAP-03-07 | Suitability ranking and production priority | S,D | C / IH,VP | R1-F03; R2-F01 | Reasoning/skill docs | Human evaluation of rankings | GAP-005 |
| CAP-03-08 | Typed weekly backlog without production | T,P,D | C / IH,VP | R2-F12; R3-F14 | Schema validation after inference | No full caption/generation; validate IDs and count | GAP-007, GAP-005 |
| CAP-03-09 | Optional parallel research delegation | N,C,D,Pending | O / NC,IH,VP,MU | R1-F07; R3-F05 | Spawn and child model branches | Optional only if valuable; compare single-agent execution, bounded child scope/cost; not prerequisite for weekly planning | GAP-032, GAP-019 |

### FR-04 — Content Brief Management

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-04-01 | Select/create/edit/archive brief and backlog status | D | C / IH,VP | R1-F08; R4-F13 | Session not business lifecycle | Durable identity, edits/retention, correct transition | GAP-006 |
| CAP-04-02 | Brief chat association and history | N,D | C / NC,IH,VP | R1-F05/F06; R5-F04 | Session/chat schemas | Multiple briefs and account-aware history | GAP-006 |
| CAP-04-03 | Switch briefs without losing progress | N,D | C / NC,IH,VP | R5-F05/F06 | Projection/reconnect branches | No active tab adoption of other brief results | GAP-006 |
| CAP-04-04 | Durable lifecycle from idea to completed package | D | C / IH,VP,MU | R4-F13/F24 | Business lifecycle E0; no native business lifecycle demonstrated | Technical pause/fail/interruption distinct from acceptance | GAP-006, GAP-015, GAP-021 |
| CAP-04-05 | Auto-save checkpoints and version history | D | C / IH,VP,MU | R4-F13 | Business checkpoints/version history E0; runtime persistence not a business checkpoint | Persist exact business versions and accepted facts | GAP-006, GAP-021 |

### FR-05 — Creative Brainstorming

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-05-01 | Interactive deep brainstorming | N,S,D | C / NC,IH,VP | R1-F03; R2-F01 | Agent loop and instructions | Context-aware clarification without redundant questions | GAP-009, GAP-006 |
| CAP-05-02 | Reference selection/upload | N,T,D | C / NC,IH,VP,MU | R5-F04/F07 | Attachment/download contracts | Allowed references from library or one-time | GAP-009, GAP-014 |
| CAP-05-03 | Identify desired elements of each reference | N,T,S,D,Pending | C / NC,IH,VP | R3-F06 | Vision branches | No wholesale copying; evaluate understanding | GAP-009 |
| CAP-05-04 | Creative concept and key message | N,S,D | C / NC,IH,VP | R2-F01/F12 | Guidance/schema primitives | Grounded concept and message | GAP-009, GAP-007 |
| CAP-05-05 | Visual direction, typography and style | N,S,D | C / NC,IH,VP,MU | R3-F06/F18 | Vision/hybrid candidates | Explicit intended style and constraints | GAP-009, GAP-012 |
| CAP-05-06 | User-selected image count and per-image ratio | D,T | C / IH,VP | R2-F12; R3-F07 | Schema and media geometry fields | Validate count and dimensions | GAP-007, GAP-009 |
| CAP-05-07 | Per-image layout, text and role | S,T,D | C / IH,VP | R2-F12 | Structured primitive | All required fields and mandatory text | GAP-007, GAP-009 |
| CAP-05-08 | Image order and social multi-image layout | D,T | C / IH,VP,MU | R4-F24 | Business composition E0 | Preserve exact proposed/accepted arrangement | GAP-007, GAP-015 |
| CAP-05-09 | Generate image prompts | N,S,D | C / NC,IH,VP | R2-F01; R3-F07 | Prompt guidance and media schema | Ground references, constraints and per-image requirements | GAP-009 |
| CAP-05-10 | Accept exact concept and prompt before dispatch | N,P,D,Pending | C / NC,IH,VP,MU | R2-F09; R4-F15 | Native approval branches | Default human or explicitly delegated checkpoint | GAP-008 |

### FR-06 — Image Production

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-06-01 | Text-to-image generation | N,C,T,P,I,D,Pending | C / NC,IH,VP,MU | R3-F07/F10 | Native generation and direct route branches | Qualified provider and physical admission | GAP-010, GAP-019 |
| CAP-06-02 | Reference-conditioned generation | N,T,I,D,Pending | C / NC,IH,VP | R3-F07/F13 | Reference contracts, provider limits | Actual multi-reference fidelity/count | GAP-010, GAP-011 |
| CAP-06-03 | Per-image geometry/format/count adherence | N,T,I,D,L,Pending | C / NC,IH,VP | R3-F07/F13 | Normalization branch | Verify actual values; reject ignored constraints | GAP-010 |
| CAP-06-04 | Reference-based image editing | N,T,I,D,Pending | C / NC,IH,VP | R3-F09/F10 | Edit branch | Measure localized preservation | GAP-010, GAP-011 |
| CAP-06-05 | Protected region/mask candidate | L,I,D,Pending | C / IH,VP | R3-F09/F18 | Mask absent from inspected shared contract | Compare alternatives; no mandatory custom engine | GAP-011 |
| CAP-06-06 | Regeneration when edit insufficient | N,T,D | C / NC,IH,VP,MU | R3-F07/F15 | Media/completion branches | Bounded new attempts only under policy | GAP-010, GAP-012, GAP-019 |
| CAP-06-07 | Capture background media task and held results | N,T,D,Pending | C / NC,IH,VP,MU | R3-F15; R5-F07 | Producer/completion and transcript artifacts; held pending | Recover exact output and review custody | GAP-014, GAP-021 |
| CAP-06-08 | Image revision lineage | D | C / IH,VP,MU | R4-F24; R5-F18 | Business E0 | Separate versions, retain accepted source | GAP-014, GAP-029 |

### FR-07 — Quality Control

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-07-01 | Review against plan/user/ref | N,S,T,D,Pending | C / NC,IH,VP,MU | R3-F06 | Vision routes | Human-labeled adherence and reference evaluation | GAP-012 |
| CAP-07-02 | Review product identity and labels/facts | N,S,T,D,Pending | C / NC,IH,VP,MU | R3-F06/F18 | Vision capability only | Critical rejects, no invented facts/claims | GAP-012, GAP-011 |
| CAP-07-03 | Review typography/spelling and mandatory text | N,S,T,D,Pending | C / NC,IH,VP,MU | R3-F06/F18 | Vision branch; OCR quality unknown | Exact Vietnamese text and logo | GAP-012 |
| CAP-07-04 | Review aesthetics, layout, hierarchy, colors and AI artifacts | N,S,T,D,Pending | C / NC,IH,VP,MU | R3-F06/F18 | Vision/quality proposal | Human scoring no critical compensation | GAP-012 |
| CAP-07-05 | Review brand and multi-image consistency | N,S,T,D,Pending | C / NC,IH,VP,MU | R3-F06/F18 | Vision support only | Cross-image constraints and brand gate | GAP-012 |
| CAP-07-06 | Review feedback edit-first loop | N,T,D,Pending | C / NC,IH,VP,MU | R3-F15; R4-F19 | Completion can request edit/retry | Persist counters and stop if limits/failures | GAP-012, GAP-019, GAP-022 |
| CAP-07-07 | Image acceptance of exact version | N,P,D,Pending | C / NC,IH,VP,MU | R4-F14/F15 | Verdict store; business E0 | Human/AI provenance, no native deliver equals acceptance | GAP-008, GAP-012 |

### FR-08 — Caption Production

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-08-01 | Caption only after accepted images | D,P | C / IH,VP,MU | R4-F15; R5-F18 | Business ordering E0 | Reject stale/unaccepted image input | GAP-013, GAP-008 |
| CAP-08-02 | Read accepted image content | N,T,P,D | C / NC,IH,VP | R3-F06 | Native/delegated vision | Caption matches actual accepted set | GAP-013 |
| CAP-08-03 | Brand voice and personal writing rules | N,S,D | C / NC,IH,VP,MU | R2-F01/F05 | Instruction/context branches | Vietnamese tone and avoid AI slop | GAP-013, GAP-003 |
| CAP-08-04 | Product/channel grounding and no invented facts | S,T,D | C / IH,VP,MU | R1-F09; R2-F15 | Scoped retrieval candidate | Reject wrong or unauthorized claims | GAP-013, GAP-003 |
| CAP-08-05 | Generate multiple caption versions | N,S,T,D | C / NC,IH,VP | R2-F12; R3-F14 | Structured output branch | Versioned alternatives and authoring quality | GAP-013, GAP-007 |
| CAP-08-06 | AI caption review | N,S,T,D | C / NC,IH,VP,MU | R1-F03; R2-F01; R3-F18 | Native agent inference and skill guidance documented E1; caption review accuracy and business quality E0 | Human labels and acceptance criteria | GAP-013, GAP-012 |
| CAP-08-07 | Caption manual revision/acceptance | D | C / IH,VP,MU | R5-F18; R4-F15 | Business E0 | Exact changed caption revalidated | GAP-029, GAP-008 |

### FR-09 — Publication Package Management & Export

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-09-01 | Compose exact accepted artifact set and references | T,D | C / IH,VP,MU | R4-F24; R5-F19 | Business package composition E0; native retrieval input separately CAP-09-07/10 | PKG-01/02 | GAP-015 |
| CAP-09-02 | Preserve image order | D | C / IH,VP,MU | R4-F24 | Business E0 | PKG-03 | GAP-015 |
| CAP-09-03 | Preserve social layout | D | C / IH,VP,MU | R4-F24 | Business E0 | PKG-04 | GAP-015 |
| CAP-09-04 | Final acceptance human default | N,P,D | C / NC,IH,VP,MU | R4-F14/F15 | Approval branches, policy separate | Exact artifact set and current authority | GAP-008, GAP-015 |
| CAP-09-05 | Explicit Full-auto final AI completion | D,P,Pending | C / IH,VP,MU | R4-F15/F19 | Policy approved; implementation E0 | Quality/current grant/budget/critical gates and distinct provenance | GAP-008, GAP-012, GAP-019 |
| CAP-09-06 | Complete only after full durable package | D | C / IH,VP,MU | R4-F24; R5-F19 | Business E0 | No incomplete artifact set falsely Completed | GAP-015, GAP-021 |
| CAP-09-07 | Retrieve completed package after restart | N,T,D | C / NC,IH,VP,MU | R5-F07/F19 | Artifact retrieval branches | PKG-05 exact bytes and provenance | GAP-014, GAP-015, GAP-016 |
| CAP-09-08 | Preview complete post | D | C / IH,VP,MU | R5-F18/F19 | UI candidate E0 | Correct layout/order, no false pixel-exact claim | GAP-029, GAP-015 |
| CAP-09-09 | Copy accepted caption | D | C / IH,VP,MU | R4-F25 | Business E0 | Exact version and no mutation/inference | GAP-016 |
| CAP-09-10 | Download ordered images | N,T,D | C / NC,IH,VP,MU | R5-F07; R4-F25 | Download contract | Exact original set and order | GAP-014, GAP-016 |
| CAP-09-11 | Export complete package independently | D,I | C / IH,VP,MU | R4-F25; R5-F19 | Business E0 | PKG-06/07 safe retry, no mutation or regeneration | GAP-016 |
| CAP-09-12 | Revision and later approval of AI-completed version | D | C / IH,VP,MU | R4-F15/F24 | Policy, not implementation | PKG-09 history preserved; revalidate affected checkpoint | GAP-015, GAP-008 |
| CAP-09-13 | Authorized package share | D,I | C / IH,VP,MU | R4-F26; R6-F18 | Sync E0 | PKG-08 no private data | GAP-024, GAP-016 |
| CAP-09-14 | Direct Facebook posting, Page auth and remote receipts | T,P,I,D,Pending | Df / DEF | R2-F16; R4-F21 | Historical E1/E0 | Deferred only | GAP-034 |
| CAP-09-15 | Manual publication tracking/calendar candidate | D,Pending | U / IH,VP | R4-F27; PSA-01 | Undecided | Undecided independent manual tracking/calendar policy; no Meta/remote state prerequisite; GAP-034 link is historical scope adjacency only, not a dependency or Deferred classification | GAP-034 |

### FR-10 — Asset Management

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-10-01 | Asset upload/import | N,T,D | C / NC,IH,VP,MU | R5-F04/F07 | Attachments/download schemas | Authorized local assets and integrity | GAP-014 |
| CAP-10-02 | Asset classify and search | D | C / IH,VP,MU | R1-F09; R5-F18 | No native business library proof | Product/logo/fonts/ref/background/KOL/generated/reusable categories | GAP-014 |
| CAP-10-03 | Reuse asset and select exact versions | N,T,D | C / NC,IH,VP,MU | R5-F07 | Artifact scope filters | Correct authorized original and lineage | GAP-014, GAP-003 |
| CAP-10-04 | Private local vs shared reference assets | D | C / IH,VP,MU | R6-F18; R5-F20 | Business policy E0 | Only authorized assets sync | GAP-024, GAP-025 |
| CAP-10-05 | Original bytes versus preview and expiring URL | N,T,D,Pending | C / NC,IH,VP,MU | R5-F07 | Download branch | Integrity, issue/consume auth and retention | GAP-014 |

### FR-11 — Model Management

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-11-01 | Discover models and declared modalities | N,C,D | C / NC,IH,VP | R3-F01 | Catalog metadata branches | Actual readiness/capability probe | GAP-017 |
| CAP-11-02 | Configure local LLM route | N,C,I,D,Pending | C / NC,IH,VP | R3-F02/F17 | Ollama discovery E2; alternatives E1 | Actual local-only execution and resource suitability | GAP-017, GAP-032 |
| CAP-11-03 | Configure cloud LLM/vision/image routes | N,C,I,D,Pending | C / NC,IH,VP | R3-F03/F06/F10 | Provider docs and selected route branches | BYOK and permitted destination | GAP-017 |
| CAP-11-04 | User-specific credential setup/rotation | N,C,I,D,Pending | C / NC,IH,VP,MU | R6-F08/F09 | Secret activation branches | No key sync; correct actual account after rotation | GAP-025, GAP-017 |
| CAP-11-05 | Per-brief model selection | N,C,P,D | C / NC,IH,VP | R3-F04; R5-F04 | Selection/schema branches | Actual effective route for each brief | GAP-017 |
| CAP-11-06 | Stage-level selection where feasible | N,C,P,D,Pending | C / NC,IH,VP | R3-F04/F05/F06/F08/F14 | Separate resolver branches | EP-specific selection, no assumption single hook | GAP-017 |
| CAP-11-07 | Authorize fallback and prevent unintended cloud/paid | N,C,P,D,L,Pending | C / NC,IH,VP,MU | R3-F04/F08/F11; R6-F12 | Model and image candidate/fallback resolution branches E2; no universal authorization enforcement | Physical attempt coverage and credential check | GAP-017, GAP-019 |
| CAP-11-08 | Economy/Quality/Custom profile candidates | C,D,Pending | U / IH,VP | R3-F04/F17 | Candidate E0 | Only after measured fit; not required profile schema | GAP-017, GAP-032 |
| CAP-11-09 | Optional OAuth candidate | N,I,D,L,Pending | O / NC,IH,VP | R3-F11/F12; R6-F21 | Source route and terms docs | Eligibility and terms before reliance | GAP-018 |

### FR-12 — Cost Management

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-12-01 | Track input/output token usage where available | N,P,D,Pending | C / NC,IH,VP,MU | R2-F10; R3-F14 | Usage metadata branches | Missing/ambiguous metrics explicit | GAP-020 |
| CAP-12-02 | Track generation and editing attempts separately | N,T,D | C / NC,IH,VP,MU | R3-F07/F15 | Task/count/metadata branches | Physical requests vs outputs | GAP-020 |
| CAP-12-03 | Attribute costs by model and provider | N,I,D | C / NC,IH,VP,MU | R3-F01/F14 | Model usage and catalog | Effective route and pricing provenance | GAP-020, GAP-017 |
| CAP-12-04 | Attribute costs per brief/product/Page/user/time | D | C / IH,VP,MU | R4-F22 | Business E0 | Complete correlation and scope | GAP-020 |
| CAP-12-05 | Configure authorized budget and soft limit | D | C / IH,VP,MU | R2-F11; R6-F13 | Policy E0 | Warnings and explicit authority for changes | GAP-019 |
| CAP-12-06 | Hard monetary limit pre-dispatch | P,I,D,L,Pending | C / IH,VP,MU | R3-F16; R6-F12/F13 | Root admission branch E2 is not monetary admission; no native hard monetary capability established | All EP coverage; OPEN formal gate | GAP-019 |
| CAP-12-07 | Concurrent reservations and unknown charges | D,Pending | C / IH,VP,MU | R4-F22; R6-F13 | Conceptual invariant E0 | Atomic exposure and safe settlement | GAP-019, GAP-020 |
| CAP-12-08 | Warn before high-cost tasks | D | C / IH,VP,MU | R2-F10/F11 | Estimation docs not guarantee | Conservative estimate and consent | GAP-019, GAP-020 |
| CAP-12-09 | Enforce review/retry limits | D,P | C / IH,VP,MU | R4-F22; R3-F15 | Business E0 | Counter persistence and attempt re-admission | GAP-019, GAP-022 |
| CAP-12-10 | Private cost visibility | D | C / IH,VP,MU | R6-F18/F24 | Policy E0 | No default detailed personal metadata sync | GAP-024, GAP-020 |
| CAP-12-11 | Evaluate local compute efficiency | N,C,D,Pending | C / NC,IH,VP | R3-F17 | Documented local resource/concurrency controls E1; resource-efficiency assessment E0 | Peak RAM/VRAM/time/rework | GAP-032 |

### FR-13 — Automation & Recovery

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-13-01 | Interactive mode | N,D | C / NC,IH,VP,MU | R1-F03; R5-F04; R4-F19 | Agent loop documented E1 and chat send/abort schema E2; interactive business mode E0 | User-led checkpoints | GAP-022 |
| CAP-13-02 | Semi-auto mode | N,P,D | C / NC,IH,VP,MU | R1-F03; R4-F14/F19 | Agent execution E1 and native approval store/verdict branches E2; semi-auto business mode E0 | Pause at required gates | GAP-022, GAP-008 |
| CAP-13-03 | Full-auto mode with explicit bounded grants | N,P,D,Pending | C / NC,IH,VP,MU | R1-F03; R2-F09; R4-F15/F19 | Agent execution E1 and selected tool approval branches E2; explicit Full-auto grant and business enforcement E0 | No implicit expansion, critical fail stops | GAP-022, GAP-008, GAP-019 |
| CAP-13-04 | Auto-save durable checkpoints | D | C / IH,VP,MU | R4-F13 | Business checkpoint/auto-save E0; runtime persistence not proof of business checkpoint | Restore progress and accepted versions | GAP-021, GAP-006 |
| CAP-13-05 | Pause and cancel new production | N,P,D,Pending | C / NC,IH,VP,MU | R5-F04; R6-F12/F14 | Abort/root shutdown branches | Stop new calls, late results and charges remain | GAP-021 |
| CAP-13-06 | Resume after interruption | N,D,Pending | C / NC,IH,VP,MU | R4-F10/F12/F20 | Conditional recovery docs/branches | Reconcile before continuation, no blanket resume | GAP-021 |
| CAP-13-07 | Retry safely without duplicate effect | D,L,Pending | C / IH,VP,MU | R4-F20/F22 | Business retry/reconciliation E0; no native safe business retry guarantee | Distinguish intent/attempt/unknown outcome | GAP-021, GAP-019 |
| CAP-13-08 | Safe Stop at app close | N,D,Pending | C / NC,IH,VP,MU | R6-F12/F14/F15 | Shutdown branches, no proof all calls freeze | No new dispatch including admitted continuation | GAP-021 |
| CAP-13-09 | Recover existing media/approval/package/export | N,D,Pending | C / NC,IH,VP,MU | R4-F12/F14/F25 | Selected branches and E0 export | Re-adopt existing data, no blind replay | GAP-021, GAP-014, GAP-016, GAP-008 |
| CAP-13-10 | Optional explicit production scheduling | N,C,P,D,Pending | O / NC,IH,VP | R4-F16/F18 | Cron docs and RPC handlers | No mandatory dependency, opt-in only | GAP-023 |
| CAP-13-11 | Optional missed schedule Ask | D,Pending | O / IH,VP | R6-F15; RD-R6-04 | Policy not implementation | Ask and revalidate before actual dispatch | GAP-023 |
| CAP-13-12 | Scheduled remote publishing | I,D,Pending | Df / DEF | R4-F21; PSA-01 | Deferred scope | Future only | GAP-034 |

### FR-14 — Collaboration

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-14-01 | Workspace invitation/membership and equal initial roles | D,I | C / IH,VP,MU | R5-F20; R6-F10 | Account/sync E0 | Equal roles ≠ all private access | GAP-001, GAP-024 |
| CAP-14-02 | Permission to access another user's brief/deliverable | D,I,Pending | C / IH,VP,MU | R6-F18 | Business E0 | Explicit scope and current authority | GAP-001, GAP-024, GAP-008 |
| CAP-14-03 | Share only authorized deliverables and provenance | D,I | C / IH,VP,MU | R4-F26; R6-F18 | Sync E0 | Exclude private working history by default | GAP-024 |
| CAP-14-04 | Synchronize Brand Knowledge | D,I | C / IH,VP,MU | R6-F18 | Sync E0 | Authorized scope/version and explicit writes | GAP-024, GAP-004 |
| CAP-14-05 | Synchronize Product Knowledge | D,I | C / IH,VP,MU | R6-F18 | Sync E0 | Correct product versions, conflict/revoke | GAP-024, GAP-004 |
| CAP-14-06 | Collaborate on shared deliverable revisions | D,I,Pending | C / IH,VP,MU | R4-F26; R6-F18 | Business E0 | No silent overwrite/mixed versions | GAP-024, GAP-015 |
| CAP-14-07 | Keep credentials/private production history local | N,D,I,L,Pending | C / NC,IH,VP,MU | R1-F11; R6-F08/F18 | Trust/secret primitives | No complete runtime replication, no cross-user keys | GAP-025, GAP-024 |
| CAP-14-08 | Authenticated offline operation-specific access | D,I,Pending | C / IH,VP,MU | R6-F11 | Offline revocation limitation E0 | Policy decisions on cached grants and expiry | GAP-035 |
| CAP-14-09 | Reconcile offline changes/current authorization | D,I,Pending | C / IH,VP,MU | R6-F18 | Consistency hypothesis | Reject stale shared commit; preserve drafts | GAP-024, GAP-035 |
| CAP-14-10 | Account-safe logout and re-login | D,Pending | C / IH,VP,MU | R6-F15/F18 | Business E0 | No deletion or cross-account adoption/liability leakage | GAP-035, GAP-021 |
| CAP-14-11 | Private detailed cost and provider metadata | D,I | C / IH,VP,MU | R6-F24; RD-R6-05 | Policy E0 | Payload and access controls | GAP-024, GAP-020 |

### FR-15 — Manual Editing

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-15-01 | Direct caption editing | D | C / IH,VP | R5-F18 | Business E0 | Version and affected reacceptance | GAP-029 |
| CAP-15-02 | Reorder images | D | C / IH,VP,MU | R4-F24 | Business E0 | Retain accepted order history | GAP-029, GAP-015 |
| CAP-15-03 | Crop image | D,I | C / IH,VP | R5-F18; R3-F18 | Transform candidate E0 | Preserve required label/region and validate revision | GAP-029, GAP-011 |
| CAP-15-04 | Resize image | D,I | C / IH,VP | R5-F18 | Transform candidate E0 | Actual dimensions and cross-platform quality | GAP-029 |
| CAP-15-05 | Select image version | D | C / IH,VP,MU | R4-F24 | Business E0 | Exact source and approval association | GAP-029, GAP-014 |
| CAP-15-06 | Upload replacement or externally edited asset | D,I | C / IH,VP,MU | R5-F18 | Business E0 | New version and original retained | GAP-029, GAP-014 |
| CAP-15-07 | Preview post before acceptance | D | C / IH,VP,MU | R5-F18 | UI E0 | Correct arrangement and caption | GAP-029, GAP-015 |

### FR-16 — Analytics & Feedback

| ID | Atomic capability | Taxonomy | Scope / readiness | Evidence refs | Verified Scope | Remaining Verification | Gap links |
| --- | --- | --- | --- | --- | --- | --- | --- |
| CAP-16-01 | Persist completed content and production history | D | C / IH,VP,MU | R4-F24; R5-F19 | Business E0 | Scoped history and retrieval | GAP-030, GAP-015 |
| CAP-16-02 | Capture user-supplied performance data | D,T | C / IH,VP | R2-F15 | Retrieval candidate E0 | Optional user data, no automatic Facebook fetch | GAP-030 |
| CAP-16-03 | Capture private feedback and lessons | D,T | C / IH,VP,MU | R1-F09; R2-F15 | Memory/retrieval candidate | Private default; confirmed rule separate | GAP-030, GAP-004 |
| CAP-16-04 | Reuse feedback and authorized prior history | S,T,P,D | C / IH,VP,MU | R2-F01/F05/F15 | Instructions/context contracts | Improvement without wrong scope or silent knowledge writes | GAP-030, GAP-003 |
| CAP-16-05 | Production cost analytics | D | C / IH,VP,MU | R2-F10; R6-F24 | Usage docs | Authorized cost views, not Marketing KPI | GAP-020, GAP-030 |
| CAP-16-06 | Automatic Facebook analytics retrieval | I,D,Pending | Df / DEF | PSA-01; R2-F16 | No analytics coverage claim | Future scope only | GAP-034 |

Scope distribution: 130 Current, 4 Optional Current (CAP-03-09, CAP-11-09, CAP-13-10/11), 2 Undecided (CAP-09-15, CAP-11-08), 3 Deferred (CAP-09-14, CAP-13-12, CAP-16-06). Parent FR-09/13/16 remain Partially Deferred. CAP-09-15 is not subject to Meta integration; GAP-034 association is scope adjacency only, not a technical dependency. If manual calendar/tracking is approved later, validate as ordinary local business behavior under its own applicable policy; no new GAP ID.

## 4. NFR-01–12 — acceptance obligations

All Current; all VP, none accepted. The taxonomy column is a G1 descriptive candidate mapping consistent with R6 noncanonical NFR labels, not an approved historical taxonomy. Cross-cutting NFRs link to same gaps and PoCs rather than creating duplicate risks. Quantitative thresholds not approved: use test evidence and owner-approved target values before execution.

| NFR | Requirement | Candidate taxonomy | Readiness | Evidence refs | Verified Scope | Remaining Verification / acceptance | Gaps |
| --- | --- | --- | --- | --- | --- | --- | --- |
| NFR-01 | Cross-platform Compatibility | N/I/D/L | VP,MU,NC | R5-F12/F13/F14/F15; R4-F11 | Documented OS and engine branches; no installed validation | Native Windows first, then macOS/Ubuntu clean-machine tests; no manual terminal; verify actual OS/CPU and files/preview/runtime/shutdown; target matrix pending | GAP-027, GAP-028, GAP-029 |
| NFR-02 | Reliability | N/D/P | VP,MU,NC | R4-F12/F14/F20/F24/F25; R5-F05/F06; R6-F14 | Partial owner-specific recovery and event branches | Fault injection through RS and PKG, no lost accepted data, no duplicate unauthorized effect, no false completion or unknown-as-zero | GAP-006, GAP-014, GAP-015, GAP-016, GAP-021, GAP-024 |
| NFR-03 | Privacy | C/P/D/I | VP,MU | R1-F10/F11; R6-F08/F18/F24 | Trust limitation and secret branches; sync E0 | Inspect private chat/prompt/feedback/assets/cost/credentials across export, sync, logs, renderer, cloud egress; no unauthorized transmission | GAP-003, GAP-024, GAP-025, GAP-035 |
| NFR-04 | Security | N/C/P/D | VP,MU,NC | R2-F07/F09; R6-F03/F04/F05/F06/F07/F08/F19 | Partial auth/hook/secret branches; no universal enforcement | Negative tests at object/operation and physical effect, missing/hung policy, injection, IPC, revocation/rotation, account switch, payload integrity; threat model excludes malicious OS owner absolute guarantees | GAP-001, GAP-004, GAP-008, GAP-025, GAP-028, GAP-035 |
| NFR-05 | Cost Efficiency | N/C/I/D/L | VP,MU,NC | R2-F10; R3-F16/F17; R4-F22; R6-F12/F13 | Native usage estimates/resource controls E1 and root admission E2; no monetary gate proof | Prove all required EP hard cap; no unnecessary regeneration; cost per accepted package and bounded review/retry, local resource and user rework measurement | GAP-019, GAP-020, GAP-021, GAP-032 |
| NFR-06 | Extensibility | N/P/T/S | VP,NC | R2-F01/F02/F03/F13/F17; R5-F02 | Public contracts only | Actual package import/registration/reload; targeted extension without fork; optional helpers not required; no legacy Task Flow | GAP-026, GAP-033, GAP-017 |
| NFR-07 | Maintainability | N/C/D | VP,MU,NC | R1-F12/F14; R4-F01; R5-F02/F11/F22; R6-F22 | Public client exports and custom RPC contracts E2; removal/update docs E1; no migration proof | Pin compatible components, supported contracts, reversible upgrade/compatible restore; no direct internal DB, avoid custom infrastructure without proof | GAP-026, GAP-027, GAP-028 |
| NFR-08 | Data Portability | N/D/I | VP,MU,NC | R5-F07/F19; R6-F16/F17/F18 | Artifact transport branch and backup docs | Package export separate from runtime/business backup/import; restore exact original bytes/versions/provenance, avoid credentials and unauthorized scope | GAP-014, GAP-015, GAP-016, GAP-024 |
| NFR-09 | Observability | N/P/D | VP,MU,NC | R5-F05/F06; R3-F14; R6-F23/F24 | Event and usage observations only | Correlate operation/brief/run/task/attempt/approval/artifact/package; event gaps and unknown charge visible; redaction and safe diagnostics | GAP-006, GAP-020, GAP-031 |
| NFR-10 | Usability | D/I | VP,MU | R5-F12/F17/F18; R6-F10 | Setup guidance and UX E0 | Marketer completes sign-in/setup, planning through export, error recovery, human approval and budget; no terminal or technical runtime management | GAP-027, GAP-036, GAP-029 |
| NFR-11 | Content Quality | N/S/T/I/D | VP,MU,NC | R3-F06/F09/F18; R6-F25 | Vision/media branches and approved methodology | Independent human-labeled fixtures, zero accepted critical failures in tested cases; exact facts/labels/text/layout, Vietnamese caption, cost per accepted output; thresholds pending | GAP-009, GAP-010, GAP-011, GAP-012, GAP-013, GAP-015 |
| NFR-12 | Offline Capability | N/I/D/L | VP,MU,NC | R3-F02; R6-F10/F11/F18 | Local/cloud routes and offline revocation limit | First login mandatory; operation-sensitive valid cached authority, no unauthorized cloud fallback, reconnect permission/conflict checks; offline duration/exact permission pending | GAP-017, GAP-019, GAP-024, GAP-025, GAP-035 |

## 5. Consolidated Gap Registry

All current gaps are OPEN analysis items, not newly assigned historical risks. P0 highest uncertainty/viability, P1 critical product slice, P2 conventional development/optimization, P3 optional conditional validation. Priority is G1 proposal, not canonical risk severity or execution order. The GAP row supplies explicit boundary, risk and PoC for every linked capability/NFR.

| ID | Gap | Type | Responsibility boundary | Evidence references | Verified Scope | Remaining Verification | Historical risk IDs | PoCs | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| GAP-001 | Business account and workspace identity | MU,ARCH | App/Sync account authority; Gateway separate | R5-F20; R6-F03/F10/F11 | Gateway scope branches; account design E0 | Mandatory login, personal workspace, membership/object checks, expiry/offline and switch/logout denial | R1-04 R2-10 R5-06 | 1-06 1-01 | P0 |
| GAP-002 | Marketing domain and user-facing workspace | DEV | App | R1-F08/F09; R5-F18 | Session/workspace primitives only; domain E0 | Company/brand/product/channel CRUD, navigation and access-scoped association | R1-01 R1-02 | 1-02 1-03 2-04 | P2 |
| GAP-003 | Scoped knowledge retrieval and context admission | MU,INT | App resolves authorized scope; runtime injection/retrieval | R1-F09; R2-F05/F15; R3-F05/F14; R6-F05/F06 | Prompt merge and tool/context contracts, not all harnesses | Wrong product, stale/revoked/missing context, timeout, child/isolated scope, untrusted research and egress fail safely | R1-02 R1-05 R2-02 R2-04 R4-12 | 1-03 1-06 2-01 | P0 |
| GAP-004 | Knowledge proposal and explicit write approval | MU,DEV | App write boundary; runtime may propose | R1-F09; R2-F09/F15; R4-F15 | Native approval branch only | Exact scope/version and user confirmation on every write including Full-auto, revoke and retry | R1-03 R2-06 | 1-07 2-02 | P0 |
| GAP-005 | Research and backlog relevance/deduplication | DEV,INT | App history/backlog; runtime research and skill guidance | R1-F03/F07; R2-F01/F02/F12 | Runtime and tool contracts, guidance not relevance | History carryover, channel tailoring, count, source provenance, prioritization, no accidental production | R1-02 R2-01 R2-08 R3-10 | 1-03 1-04 2-04 2-05 | P2 |
| GAP-006 | Brief identity, lifecycle and chat projection | ARCH,DEV | App business state; Gateway session/run state | R1-F05/F08; R4-F13; R5-F04/F05/F06/F18 | Schemas, sequencing/reconnect branches; lifecycle E0 | Three sessions, cross-brief/account late results, compaction/reset, snapshot races, durable progress | R1-01 R1-05 R1-08 R1-09 R4-12 | 1-01 1-02 1-05 2-04 | P1 |
| GAP-007 | Typed artifact business validation | DEV,INT | App schema/business/authority; runtime generation/submission | R2-F12; R3-F14; R4-F24; R5-F18 | JSON/schema parse branch; isolated limits advisory | Compare typed submission/isolated/constrained output; reject valid schema wrong scope/facts/assets | R2-08 R1-01 | 2-04 2-03 | P1 |
| GAP-008 | Version-bound business acceptance and execution guard | MU,ARCH | App authority at effect; native approval transport optional | R2-F07/F09; R4-F14/F15/F19; R6-F04/F05/F06 | Approval/trusted chain, direct HTTP common hook and persisted verdict branches only | Every enabled path, missing/hung policy, mutated args/assets, lost waiter, expiry, consume, explicit AI grant and provenance | R2-04 R2-05 R2-06 R2-10 R4-02 R4-08 R4-09 | 2-02 1-06 1-05 1-07 | P0 |
| GAP-009 | Creative reference interpretation and plan/prompt quality | INT,DEV | App approved plan; model/skill procedural output | R2-F01/F12; R3-F06/F18; R5-F18 | Vision/structured branches, no accuracy | Reference element selection, all plan fields, ask missing not repeated, exact source/version | R1-05 R2-08 R3-05 R3-10 | 1-03 2-04 2-05 | P1 |
| GAP-010 | Native generation and edit route suitability | INT,CB | Runtime native media; provider execution; app requirements | R2-F14; R3-F07/F08/F09/F10/F11/F13 | Generate/edit/reference and provider candidate branches; no quality | Actual count/geometry/format, ignored normalization, references, held output, effective route; provider capability limits | R2-11 R3-01 R3-08 R3-11 | 2-05 2-03 | P1 |
| GAP-011 | Protected region and product identity preservation | INT,CB | App QC/constraints; provider/edit/composition candidate | R3-F09/F18; R6-F25 | Dedicated mask absent in inspected shared schema and OpenAI adapter; preservation not proven | Compare reference, mask, localized, deterministic/hybrid/manual; reject identity/region failure | R3-02 R3-03 R3-04 R3-08 | 2-05 | P1 |
| GAP-012 | Content quality and bounded review | MU,INT | App critical gate and loop limits; model/vision assist | R3-F06/F17/F18; R4-F15/F19; R6-F25 | Vision routes, methodology approved, quality E0 | Independent human labels, defect recall/false acceptance, Vietnamese text, cross-image consistency, stop on critical/limits | R3-02 R3-03 R3-05 R3-10 R2-09 | 2-05 2-04 2-03 | P1 |
| GAP-013 | Caption grounding and version quality | INT,DEV | App exact accepted input and version; runtime text/vision | R1-F09; R3-F06/F14/F18; R5-F18 | Model/vision/schema branches; no Vietnamese quality | Accepted image gating, brand/channel/product facts, no invented claims or AI slop, variants and review | R1-02 R2-08 R3-05 R3-10 | 1-03 2-04 2-05 | P1 |
| GAP-014 | Original artifact adoption and library | MU,INT | Runtime artifact transport; app durable original ownership | R3-F15; R4-F12; R5-F07/F18; R6-F17 | Transcript-backed list/get/download branches; held/detached coverage pending | Original bytes vs preview/URL, expiry, scope, retention, late result, integrity, no blind regeneration | R4-07 R4-12 R5-10 R4-10 | 1-05 2-04 2-05 | P1 |
| GAP-015 | Completed package consistency and acceptance provenance | MU,ARCH | App exact accepted artifact set, package truth | R4-F24/F27; R5-F19; R6-F25 | E0 package obligations; native retrieval/approval only | PKG-01–05/09/10, exact versions/order/layout, human vs AI, atomic observable completion and restart | R4-09 R4-10 R4-12 R2-08 | 2-04 2-02 1-05 | P1 |
| GAP-016 | Independent retrieval/export and business portability | MU,DEV | App filesystem/backup/import; runtime backup separate | R4-F25; R5-F19; R6-F16/F17 | Backup and secure-file docs, business E0 | PKG-05–08/10; no inference/source mutation, disk full, interrupted copy, restore originals/provenance and secret exclusions | R4-10 R4-11 R4-13 R5-08 | 1-05 2-04 1-06 | P1 |
| GAP-017 | Effective model route and authorization | INT,ARCH | Runtime resolves models; app authorizes actual provider/profile/data destination | R2-F06/F08; R3-F01/F02/F03/F04/F05/F08/F14; R6-F08 | Catalog/resolver/credential branches; no universal route gate | Declared vs actual capability, explicit paid/cloud fallback, per-brief/stage where feasible, auth rotation and offline egress | R3-01 R2-07 R6-02 R1-02 | 2-03 2-01 1-06 2-05 | P0 |
| GAP-018 | Provider OAuth entitlement and permitted distribution | CB,INT | Provider account/terms; app route qualification | R3-F11/F12; R6-F21 | Responses transport/internal retry branch, terms distinction E1 | Exact eligible account, quotas, credits, terms, automation/distribution and physical credential; exclude uncleared optional route | R3-06 R3-07 R6-02 | 2-03 2-05 1-06 | P1 conditional |
| GAP-019 | Comprehensive hard budget admission | MU,ARCH | App policy; actual dispatch owner must enforce | R2-F11; R3-F16; R4-F22; R5-F23; R6-F12/F13 | Partial EP branches, root admission not monetary; no proven bound | All EP-01–07 physical attempts or proven compound bound; atomic reservations, retries/fallback/unknowns/recovery | R2-04 R2-07 R4-04 R4-08 R6-02 | 2-03 1-04 1-05 2-05 | P0 formal gate |
| GAP-020 | Usage attribution and liability reconciliation | MU,ARCH | App accounting scope; provider/runtime observations | R2-F10; R3-F14/F15/F16; R4-F22; R6-F23/F24 | Usage diagnostics and optional provider metadata; incomplete | Per user/brief/product/Page/time/route/attempt; estimated/reported/settled/reserved/unknown, no double count; crash/logout | R2-07 R4-04 R1-09 R6-02 | 2-03 1-05 1-06 | P0 |
| GAP-021 | Safe Stop, continuation and operation recovery | MU,ARCH | App operation ownership and new dispatch guard; runtime shutdown/recovery | R4-F10/F11/F12/F13/F20; R5-F06/F21; R6-F12/F14/F15 | Root/child distinctions, shutdown/settlement branches; not full coverage | Applicable RS-01–23 (RS-11 Deferred; RS-13 optional; remote publishing portions Deferred), close/minimize/crash/reboot, pending/rootless continuation, reconcile before retry, preserve costs and versions | R1-08 R1-09 R4-04 R4-06 R4-07 R4-08 R5-04 | 1-05 2-02 2-03 2-04 | P0 |
| GAP-022 | Automation modes and bounded stage progression | MU,DEV | App business grant/stage/loop rules; native agent run | R4-F13/F15/F19/F23; R3-F15 | Agent/approval primitives; modes E0 | Interactive/semi/full-auto same invariants; revalidate authority/version/quality/budget; stop on missing info | R1-01 R2-06 R2-07 R4-08 | 2-02 1-05 2-03 2-05 | P1 |
| GAP-023 | Optional schedule and missed-run Ask | INT,CB | App schedule policy; native Cron candidate | R4-F16/F17/F18; R5-F09; R6-F15 | Cron docs/handler/static scopes; owner path pending | Explicit setup only, Ask on missed schedule, scope/time/duplicate/budget revalidate; no always-on default | R4-05 R4-08 | 1-05 2-02 2-03 | P3 optional |
| GAP-024 | Selective collaboration and offline conflict | MU,ARCH | App/Sync account/shared data authority; local runtime stays private | R1-F11; R4-F26; R5-F20; R6-F11/F18 | Trust limits E1, sync E0 | Two users/devices; partial sync, conflict, revoked membership, no silent overwrite/acceptance transfer, cost privacy | R1-04 R4-13 R4-14 | 1-06 2-04 1-05 | P1 |
| GAP-025 | Credential, renderer and host isolation | MU,ARCH | App/OS custody, runtime plugin/transport controls | R1-F10/F11; R2-F04/F07; R5-F03/F10; R6-F02/F03/F04/F08/F09/F19 | Auth/secret branches, framework security docs; no end-to-end proof | Local-process, IPC, renderer XSS/path, rotation/revoke, no raw secrets in logs/exports/sync/children; actual cloud egress | R1-04 R2-02 R2-03 R2-04 R5-06 R6-02 R4-13 | 1-06 2-02 2-03 | P0 |
| GAP-026 | Installed SDK and public extension compatibility | INT,CB | App integration and runtime extension host | R1-F12/F14; R2-F02/F03/F04/F13/F17; R5-F01/F02/F11/F24 | Public-oriented source exports/contracts and manifests, not published usability | Install/import/handshake, registration mode/manifest, skill precedence, reload and custom RPC auth; supported alternatives if SDK fails | R1-07 R1-10 R2-01 R2-10 R5-01 | 1-01 2-01 1-06 | P0 |
| GAP-027 | Zero-terminal managed cross-platform runtime | MU,ARCH | App provisioning/host; installed OpenClaw | R4-F11; R5-F12/F13/F14/F15/F21; R6-F14/F19 | Engine/manifests/profile branches, OS docs; no clean install | Native Windows first, macOS/Ubuntu, real Node, dependencies, ports/profile ownership, readiness/repair/close | R4-06 R5-02 R5-03 R5-04 R5-05 R5-09 | 2-01 1-01 1-05 1-06 | P0 |
| GAP-028 | Distribution integrity, licensing and upgrade | MU,INT,CB | App distribution owner; provider/weights/third-party obligations | R6-F07/F20/F21/F22; R5-F22; R4-F01 | MIT texts/docs only, installed dependency/license graph unverified | Provenance signed/integrity payload, dependency/weight/font/workflow terms, update/migration/rollback and backups; no legacy facade | R6-01 R3-09 R5-07 R1-10 R4-01 | 2-01 1-06 1-05 | P1 |
| GAP-029 | Manual edit revision and UI behavior | DEV,INT | App deterministic transform/preview and version checks | R5-F17/F18/F19; R6-F19/F25 | Candidate framework/transform E0, security docs E1 | Crop/resize/replace/reorder/caption/preview across OS; affected reapproval, preserve original, no unnecessary AI | R5-08 R4-09 R3-04 | 2-04 2-05 | P2 |
| GAP-030 | Feedback and content history reuse | DEV | App history/feedback privacy and user metrics; AI guidance | R1-F09; R2-F15; R4-F26; R6-F18/F24 | Business reuse proposal; memory not official facts | User-supplied metrics and lessons, scope, no silent persistent update; no KPI system | R1-02 R1-03 R4-13 | 1-03 1-07 2-04 | P2 |
| GAP-031 | Observability and safe diagnostics | DEV,INT | App correlated projection; runtime events/usage | R5-F05/F06; R6-F23/F24; R3-F14 | Event/gap and diagnostic branches/docs; no end-to-end correlation | Distinct run/task/attempt/operation/approval/package/export status, missing evidence explicit, redacted exports | R1-08 R4-07 R2-03 R2-07 | 1-01 1-05 1-06 2-03 | P1 |
| GAP-032 | Local resource and delegation efficiency | INT,CB | Runtime concurrency/provider; app policy/UX | R1-F07; R3-F02/F05/F17; R5-F17 | Delegation/model branches and resource docs; no benchmark | Compare single/child work, memory peak and latency, local actual quality/egress; avoid custom scheduler unless proven | R1-06 R3-10 R3-01 | 1-04 2-05 2-03 | P2 |
| GAP-033 | Optional workflow helpers safe suitability | INT,CB | Runtime Lobster/Goal optional; app business lifecycle | R4-F01/F03/F04/F05/F06/F07/F08/F23 | Embedded checkpoint/consume/env branches, Goal docs; no atomic external effect | Only if valuable: sandbox, owner token, nested auth, secrets, crash, caps; omit if unsafe; no legacy Task Flow | R4-01 R4-02 R4-03 R4-04 | 2-01 1-06 1-05 2-02 | P3 optional |
| GAP-034 | Direct/scheduled Facebook publication and remote analytics | DEF | Future app + Meta integration | R2-F16; R4-F21; PSA-01 | Historical Page surfaces E1, not current qualification | Future review of Graph API/terms/permissions/receipts and remote ambiguity; auto analytics not validated. CAP-09-15 manual tracking/calendar undecided independently, not subject to this Deferred integration obligation | R2-12 | 2-06 | Deferred |
| GAP-035 | Authenticated offline and account-safe logout | MU,ARCH | App account authority/cache; Sync validates reconnect | R6-F10/F11/F15/F18; R5-F20 | E0 policies and candidates; disconnected revocation limit | Exact operation permissions/expiry/duration, no guest, private read/edit and local inference only valid authority; logout freeze, re-login isolation | R1-04 R4-08 R4-14 R6-02 | 1-06 1-05 2-03 2-04 | P0 |
| GAP-036 | User-facing setup and uncertainty handling | DEV | App UX; runtime status inputs | R5-F06/F12/F17/F18; R6-F23/F24 | Readiness/reconnect docs/branches, UX E0 | Nontechnical onboarding, clear errors/approval/budget/recovery, no false progress or secret leaks; test representative marketers | R5-02 R1-08 R4-11 | 1-01 2-01 1-05 2-04 | P2 |

### 5.1. Architecture Decision Impact (RV-G1-03)

This is a view of the existing 36 GAP IDs, not a new registry. A = pre-architecture viability validation; B = ordinary product development; C = architecture-dependent validation; D = optional/conditional qualification or Deferred applicability (GAP-034 explicitly Deferred). Dimensions overlap; dependencies are analytical inputs, not selected topology or hard sequential implementation order. Waves indicate urgency of minimum evidence, not deadlines or approval. Numeric upstream references denote existing GAP-xxx IDs. No new formal gate.

| Gap | Relevance | Validation urgency | Upstream GAPs | Affected architecture decisions | Required evidence before architecture selection (PRE-ARCH) | Remaining implementation-stage verification (POST-ARCH) | Optional omission / applicability |
|---|---|---|---|---|---|---|---|
| GAP-001 | A,C | Wave 2/3 | 026 | Account authority, local profile boundaries | Mock object authority separates Gateway from account; no guest/scope bypass | Selected auth/session/device lifecycle, membership service | None; mandatory account remains |
| GAP-002 | B,C | POST-ARCH | 001,003 | Domain ownership and UI only | No separate PoC blocker; confirm scoped identities via EXP-03/04 | CRUD, navigation, membership-aware lists | None |
| GAP-003 | A,C | Wave 2 | 026,001 | Context injection/retrieval and policy placement | Scope, stale context, prompt injection, child/isolated coverage; egress captured | Production context resolver, knowledge indexing and data permissions | Omit unneeded retrieval extension, not scoped knowledge |
| GAP-004 | A,B,C | Wave 2 | 003,008 | Persistent write boundary and proposal/confirmation | Mock exact version/scope confirmation; all enabled write paths deny unapproved change | Actual knowledge CRUD and confirmation UI | None |
| GAP-005 | B,A | Wave 2 screen / Wave 3 | 003,007 | Research/skill integration only if useful | Grounded backlog fixture; no need to build planning UI; source and history validity | Production dedup, carryover, rankings, backlog UI | Optional delegation if no gain |
| GAP-006 | A,C | Wave 3 | 026,003 | Session mapping, event projection, durable lifecycle | Three briefs, reconnect/lost events, exact origin identity | Production business state storage and Kanban | No mandatory session cardinality choice yet |
| GAP-007 | A,B,C | Wave 2/3 | 003,026 | Structured output/submission boundary | Compare minimal schema-valid but wrong business objects; verify routes and cost | Selected schema, typed APIs, validation/UI | Omit llm-task if simpler supported structured route |
| GAP-008 | A,C | Wave 2 | 026,001 | Policy interception, approval and effect admission | Installed registered/evaluated guard on every relevant path incl direct HTTP/default approval; negative tests | Integrated exact-version authorization, UI and persistence | Omit optional RPC/tool or Lobster if unsafe; mandatory authority unchanged |
| GAP-009 | A,B | Wave 2 Stage A | 003,010 | Reference handling, vision and prompt approach | Human-labeled cue extraction and plan/prompt fidelity | Production creative plan editing, reference UI | Optional specific model/skill if inferior |
| GAP-010 | A,D | Wave 2 Stage A | 026,017,019 for billable scope | Native media adapter vs external integration | Native generate/edit actual output, geometry, count, route and reference handling | Selected adapter regression, provider support matrix | Reject unsuitable optional provider, retain image production |
| GAP-011 | A,D | Wave 2 Stage A | 010,012 | Edit technique, deterministic composition vs native | Identity/mandatory text and protected-region fixture; evaluate alternatives if native fails | Integrated editing/quality regression | Omit failing native edit route, not preservation |
| GAP-012 | A,C | Wave 2 Stage A | 009,010,011 | Review method and enforcement placement | Independent labels, critical gate failures and reviewer reliability; bound attempts | Integrated QC gate, accepted quality thresholds and rework | Omit unreliable reviewer, never waive critical gates |
| GAP-013 | A,B | Wave 2 Stage A | 003,012 | Text/vision grounding and caption approach | Vietnamese caption quality, exact accepted images/facts and claim grounding | Version editor, actual accepted image gating and regression | Optional model alternatives |
| GAP-014 | A,C | Wave 3; early retrieval probe Wave 1 | 026,010 | Artifact retrieval/adoption versus app custody | Exact original bytes, held/detached result availability, expiry and scope | Selected durable asset storage/retention, library UX | Omit unavailable transport if supported alternative preserves bytes |
| GAP-015 | A,B,C | Wave 3 | 008,014 | Business state/acceptance storage boundary | Exact versions/order/layout/provenance, PKG-01–05/09/10; minimal fixture | Production persistence/atomic observable completion | None |
| GAP-016 | B,C | Wave 3 synthetic | 014,015 | Backup/export and file ownership | Synthetic export/restore interruption and source integrity; no inference | Final format, paths/UI, storage and integrated backup/restore | Optional format/engine not mandated |
| GAP-017 | A,C | Wave 2 | 026,025 | Model route and credential control | Trace effective physical route, fallback, authorized data and profile; no silent cloud | Selected provider stack, credential bridge and regression | Reject unqualified optional route |
| GAP-018 | D,A | Before any applicable external test | 017,025 | OAuth route eligibility and terms | Read-only route/account/terms clearance; prove bounded authorized route if tested | Selected route rotation and entitlement regressions | Omit OAuth if no clearance; BYOK capability remains |
| GAP-019 | A,C | Wave 2 formal gate | 026,017,008 | Budget admission boundary, adapter/proxy/compound alternatives | Physical attempt tracing and deterministic concurrent bound tests EP-01–07; actual required route evidence as applicable | Integrated all-path admission, final persistence and actual route pricing/recovery; gate remains OPEN until suitable E3/E4 | Only omit optional uncontrolled routes; mandatory route failure escalates |
| GAP-020 | A,C | Wave 2/3 | 019,017 | Accounting correlation and durable exposure | Mock attempt/settlement, unknown and reservation conservation across restart | Actual provider accounting and final durable ledger semantics | None |
| GAP-021 | A,C | Wave 2/3 | 006,019,020,008 | Safe Stop and operation ownership/recovery | Freeze new dispatch, distinguish settlement, fault windows and late results; no blind replay | Selected supervisor/storage/OS lifecycle, integrated recovery | Optional scheduler absent does not waive recovery |
| GAP-022 | A,B,C | Wave 2/3 | 008,012,019 | Business mode boundaries, not agent topology | Mock explicit grants and checkpoint policy; stale grant denial and bounded loops | Actual mode UI/state transitions and limits | Optional workflow helper not required |
| GAP-023 | D,C | Conditional only | 021,008,019 | Scheduling mechanism/owner scope | If selected, explicit schedule Ask, duplicate/time/scope revalidation | Actual scheduling UI and platform missed-run behavior | Omit Cron if no benefit; scheduling remains optional product capability |
| GAP-024 | A,C | Wave 3 | 001,015,035 | Selective sync and revision/authority semantics | Two-account/device simulation, partial payload and conflict/revocation | Actual Sync Server/protocol/real devices and conflict resolution | No optional sync mechanism required; selective collaboration mandatory |
| GAP-025 | A,C | Wave 2 | 026,001,017 | Credential custody, trust boundary and IPC constraints | Minimal runtime host/secret/egress and effective route rotation probes; mock object guards | Selected framework IPC/renderer, OS secret store, account custody, integrated attacks | Reject overprivileged plugin or transport |
| GAP-026 | A,D | Wave 1 | None | Gateway SDK/protocol and extension integration | Pinned installed import/handshake/RPC and required registration; compatible public alternative if SDK fails | Integrated client, updates and final extension package | Omit optional extension/SDK wrapper only if supported alternative works |
| GAP-027 | A,C | Wave 1 feasibility | 026 | Runtime packaging, supervisor, OS support | Native Windows first smoke, minimal process ownership/readiness; macOS/Ubuntu probes | Zero-terminal installer, complete OS/CPU, repair and actual supervision | WSL fallback only after demonstrated gap; not required default |
| GAP-028 | A,C,D | Wave 1/2 targeted | 026,027,017 | Distribution/license/update constraints | Inspect selected candidate payload identity, license/terms/provenance and compatibility; no uncleared redistribution | Signed distribution/update, exact dependency audit and compatible rollback | Exclude uncleared optional binaries/weights/plugins |
| GAP-029 | B,C,A | Wave 2 edit technique / Wave 3 synthetic | 011,014,015 | Manual transform/preview integration | Minimal protected-region/crop/resize/revision fixture; platform feasibility if relevant | Actual cross-platform editor, preview/export fidelity and UI | Optional advanced editing not required |
| GAP-030 | B,C | POST-ARCH; minimal scope Wave 2/3 | 003,004,024 | Feedback/history ownership only | Scoped reuse/write confirmation via existing fixtures; no separate PoC product | User data capture, privacy and feedback UX | Automatic Facebook analytics deferred separately |
| GAP-031 | A,B,C | Wave 1–3 shared | 026,019,021 | Observation/correlation at runtime boundary | Capture events, physical requests and known/unknown outcomes; redact fixtures | Production diagnostics/retention/telemetry and UI | No separate observability infrastructure required |
| GAP-032 | A,D | Wave 2 Stage A | 026,017 | Local route/hardware and optional delegation | Resource/latency/output quality; compare single vs child only if valuable | Actual supported hardware/selected concurrency configuration | Omit optional delegation/unsuitable local candidate, keep local AI requirement |
| GAP-033 | D,A | Conditional only | 026,008,019,021 | Lobster/Goal optional workflow mechanisms | If selected, installed sandbox/env/ownership/retry/continuation and bounds | Integrated chosen helper lifecycle, regression | Omit Lobster/Goal if insufficient benefit or unsafe; no Task Flow restoration |
| GAP-034 | D | Deferred; manual tracking undecided | None in current scope | Future Meta integration; manual calendar separate policy | No current Meta PoC; manual tracking requires owner scope decision, not API | Future direct/scheduled posting/analytics only after separate approval | No execution now; CAP-09-15 not Deferred and no Meta dependency |
| GAP-035 | A,C | Wave 2/3 | 001,024,025,021 | Offline authority and logout ownership | Mock operation-sensitive rules after owner approval; account switching and liability preservation | Selected token expiry/cache/retention, real re-login and revocation | No guest/blanket offline authority |
| GAP-036 | B,C | POST-ARCH; readiness smoke Wave 1 | 026,027,021 | Desktop UX only; runtime readiness contract | Minimal authenticated client and error evidence; no production UI prerequisite | Marketer onboarding, recovery, settings, clear errors/approval and budget UX | None |

## 6. Native Reuse Inventory

Reuse at the smallest supported boundary. **Evaluate first, not ship by default.** The “remaining” and gap references identify the validation obligations; no item qualified E3/E4. Do not replace native code unless evidence of insufficiency and a justified alternative.

| Primitive | Taxonomy | Evidence | Verified Scope | Gaps | Remaining Verification |
| --- | --- | --- | --- | --- | --- |
| Agent runtime and agent loop | N | R1-F01/F03 (E1) | Documented execution and Gateway-centric model | GAP-006, GAP-026 | Installed execution/latency and correct session attribution |
| Session/history/persistence and queue | N,C | R1-F05/F06/F07/F13 (E1); R5-F04 (E2) | Session primitives and chat schemas | GAP-006, GAP-021 | Retention, compaction, concurrency/reconnect; not business workflow |
| Sub-agents and delegation | N,T,C | R1-F07 (E1); R3-F05 (E2) | Child resolution/spawn branch | GAP-032, GAP-019 | Optional benefit, scope/cost/resource probes |
| Web research and read/memory tools | N,T,C | R2 §3.3 documented inventory (E1); R2-F01 skill guidance (E1) | Documented tool inventory, not actual web availability | GAP-005, GAP-003 | Installed eligibility, source injection and access control |
| Skills loading | N,S,C | R2-F01/F04 (E1) | Documented discovery/lifecycle | GAP-026 | Precedence, stale snapshots, reload and tool policy |
| Gateway Protocol v4 and SDK | N,I | R5-F01/F02/F03 (E2) | Schemas, manifests, static scopes | GAP-026, GAP-001 | Published import/negotiation, dynamic scope and pairing |
| Chat/session subscriptions and reference projection | N | R5-F04/F05/F06 (E2) | Schemas, sequence and gap branches | GAP-006, GAP-031 | Snapshot race, actual delivery, no universal replay |
| Tool registration and factories | N,P,T | R2-F02/F03 (E2) | SDK contract | GAP-026, GAP-008 | Installed context and registration; no universal authority |
| Context/routing/hooks | N,P | R2-F05/F06/F07 (E2); F08 (E1) | Types/merge/bindings; before_model_request baseline unverified | GAP-003, GAP-017, GAP-019 | Harness coverage and actual dispatch, fail-safe guard |
| Trusted Tool Policy | N,P,C | R2-F03/F07/F09; R6-F04/F05 (E2) | Gated registrar, ordering and selected hook execution | GAP-008, GAP-025 | Missing/hung policy, direct/nested paths and final effect |
| Native approvals | N,P | R2-F09; R4-F14; R5-F08 (E2) | Approval contracts, stored verdict, local waiter/RPC | GAP-008, GAP-021 | Restart/expiry/consume; not business version acceptance |
| llm-task optional | N,C,P,T | R2-F12; R3-F14 (E2) | Isolated parse/schema and usage branches | GAP-007, GAP-019 | Advisory caps, owner dispatch, invalid output after charge |
| Model catalog, auth and providers | N,C,I | R3-F01/F02/F04 (E2); R3-F03 (E1); R6-F08 (E2) | Catalog/resolver/secret activation branches | GAP-017, GAP-025 | Actual credential/route, fallback and rotation |
| Native image vision | N,T,I | R3-F06 (E2) | Native image blocks and delegated provider branches | GAP-009, GAP-012, GAP-019 | Egress, review accuracy and usage |
| Native image_generate generation/edit/review | N,T,C,P,I | R2-F14; R3-F07/F08/F09/F10/F11/F13 (E2) | Image/provider/geometry/ref/review branches | GAP-010, GAP-011, GAP-012, GAP-014, GAP-019 | Capability/quality, internal retries, custody and held access |
| Media task/completion | N | R3-F15; R4-F12 (E2) | Detached producer and delivery/wake branches | GAP-014, GAP-021, GAP-019 | Late results, settlement vs new inference |
| `artifacts.list`, `artifacts.get`, `artifacts.download` | N,T | R5-F07 (E2) | Transcript-backed lookup/download contracts | GAP-014, GAP-016 | Original bytes, expiry/auth/retention, held/detached coverage |
| Usage/diagnostics | N,P | R2-F10 (E1); R3-F14 (E2); R6-F23 (E1) | Usage metadata and logging primitives | GAP-020, GAP-031 | Correlation/redaction, actual cost/failed calls |
| Runtime lifecycle and backup | N,C | R4-F10/F11 (E1); R6-F14 (E2); R6-F16 (E1) | Documented recovery/backup and shutdown branches | GAP-021, GAP-027, GAP-016 | No guaranteed remote cancellation or complete business backup |
| Lobster optional | N,C,P,T | R4-F04/F05/F08 (E2); R4-F06/F07 (E1) | Embedded runtime, checkpoint consume/lock, post-usage tracker | GAP-033, GAP-019 | Sandbox disables tool, env/token/auth; no standalone requirement or hard cap |
| Goal optional | N,C | R4-F03 (E1) | Session objective/token windows | GAP-033, GAP-019 | No business state or cumulative monetary cap |
| Automations/Cron optional | N,C,P | R4-F16/F17 (E1); R4-F18/R5-F09 (E2) | Documented schedule/recovery and handlers | GAP-023, GAP-021 | Explicit schedule Ask, owner scopes and actual Safe Stop |
| Secure file and tool sandbox primitives | N,C | R6-F17 (E1); R1-F10 (E1) | Documented file/sandbox limitations | GAP-025, GAP-016 | Application-wide authorization; plugin host not sandboxed |
| Legacy Task Flow/shared Tasks | L (excluded) | R4-F01 (E1); RD-R4-01 | Removed APIs at pin; retained tables not API | GAP-033, GAP-028 | No restoration, facade, internal DB or fork; not reuse candidate |

## 7. Configuration, Skill, Tool, Plugin, Hook, RPC and Integration candidates

All proposed business uses E0. These are candidate surfaces, not approved registries or deployment topology. One extension can cover multiple purposes; app operations need not become agent tools. Prefer supported existing functionality, then validate targeted extension only where there is actual need.

| Surface | Candidate use / what not to infer | Evidence / scope | Gap / PoC |
| --- | --- | --- | --- |
| Configuration | Model/provider and auth profiles; explicit allowed fallbacks, agent/session and workspace settings, concurrency limits, tool allow/deny, skill eligibility, sandbox and manifest; separate runtime profile, ports, attachment limits. Configuration not proof of actual egress, cost or security. | R1-F05/F07/F10; R2-F01/F04; R3-F04/F08; R5-F21 | GAP-017/025/026/027/032; 2-01, 2-03, 1-06 |
| Skills | Research strategy/dedup, weekly planning, reference interpretation, creative/caption rules, AI review checklist and feedback proposals. Product facts fetched scoped; not authority or strict validation. No skill count. | R2-F01 E1 | GAP-003/005/009/012/013/030; 1-03, 2-01, 2-05 |
| Native tools | web_search/web_fetch/browser/read/memory_search (subject to availability), image, image_generate, sessions_spawn, optional llm-task. Prefer native before custom media. | R2 §3.3; R2-F12/F14; R3-F06/F07/F14 | GAP-005/007/010/012/032; 2-04/05, 1-04 |
| Custom tools | Controlled product/history/asset retrieval and typed artifact submission if needed; schema plus scope/current version check. Knowledge proposal separate from confirmed write. No current Facebook tool. | R2-F02/F15 | GAP-003/004/007/014; 1-03/07, 2-04 |
| Plugin registration | registerTool, registerGatewayMethod, registerImageGenerationProvider if native adapter gap; registerTrustedToolPolicy for eligible tool paths. registerService and registerDecisionProvider only if demonstrated need. Exclusive registerContextEngine not default. | R2-F03 E2 contract, §3.9 registrar branches; R6-F05 | GAP-008/010/026; 2-01/02/05 |
| Context / model hooks | before_prompt_build: context fields/toolsAllow; before_model_resolve: overrides/fallbacks; agent_turn_prepare and before_agent_run potential preparation/admission. Actual harness and failure coverage pending. | R2-F05/F06/F07 E2; R3-F04 | GAP-003/017/019; 1-03, 2-03 |
| Tool policy/hooks | Trusted policy before ordinary before_tool_call; block/rewrite/requireApproval nested contract; after_tool_call observation not veto. Trusted exceptions blocked inspected branch, missing registry can allow, hung evaluator timeout unproven; ordinary hook may fail-open. | R2-F07/F09; R6-F04/F05/F06 | GAP-008/025/019; 1-06, 2-02/03 |
| Observation / finalization hooks | model_call_started/ended, llm_input/output, after_tool_call, before_agent_finalize/agent_end. Respect conversation access. Not a durable commit or admission; before_model_request only E1 living doc, baseline not established. | R2-F07/F08; R3-F04/F14 | GAP-019/020/031; 2-03, 1-05 |
| Native RPC | `health`, `config.get`, `config.patch`, `agents.list`, `sessions.create`, `sessions.list`, `sessions.patch`, `sessions.subscribe`, `sessions.messages.subscribe`, `sessions.messages.unsubscribe`, `chat.send`, `chat.history`, `chat.abort`, `agent`, `agent.wait`, `sessions.abort`, `models.list`, `models.authStatus`, `usage.cost`, `artifacts.list`, `artifacts.get`, `artifacts.download`; `exec.approval.list/get/request/waitDecision/resolve` and `plugin.approval.list/request/waitDecision/resolve` are namespace shorthand for individual methods; device pairing and optional Cron per R5 §5.2. `sessions.usage` unadvertised in inspected descriptor. Static scope/schema only; actual advertisement/effective authority pending. | R5 §5.2 F03/F04/F07–09 | GAP-001/006/014/026/031; 1-01/05, 2-01 |
| Custom RPC | Artifact status/context resolution/typed submission/usage summary only where client needs it; input validation, namespace, current business object and effect authorization. Compare application API later; no mandated RPC. | R2-F13; R5-F11; R6-F03 | GAP-008/026; 1-01, 2-02 |
| External integrations | User-owned local/cloud LLM, vision and image provider routes, account/auth and selective sync, OS credential custody/packaging/filesystem. Ollama/llama.cpp, OpenAI direct/OAuth, ComfyUI and others only candidates; no selected provider. | R3-F02/F03/F10–13; R5-F20; R6-F08–11/F18/F21 | GAP-001/010/017/018/024/025/027/035; 1-06, 2-01/03/05 |
| Future integrations | Meta Graph API/Page tokens/App Review, direct/scheduled publishing/automatic analytics. No current credentials or tests. | R2-F16 E1; PSA-01 | GAP-034; 2-06 Deferred |

## 8. Application-owned Business Responsibilities

These are logical ownership boundaries only (not service/agent decomposition). A single implementation may satisfy several. The app may delegate computation or transport but must own correctness of the business outcome.

| Business authority | Required responsibility | Gaps |
| --- | --- | --- |
| Identity and workspaces | Mandatory account, personal/shared membership, object access, offline and logout policy, not Gateway operator role | 001,002,035 |
| Knowledge | Six scopes, confirmed versions, one-time vs persistent, explicit human write approval and selective sharing | 003,004,024 |
| Content planning | Backlog, carryover, counts, priorities, history and dedup, no production at planning stage | 005,030 |
| Creative work | Brief/session association, reference selection, typed plan/prompt, versioned artifacts and state | 006,007,009 |
| Acceptance | Exact target and version, grant, critical gate and provenance, current authority at boundary | 008,012,015,022 |
| Production | Effective provider policy, permitted scope/egress, edit/review/attempt bounds, output custody; runtime/provider do inference | 010–014,017–020,032 |
| Accounting | Cost estimate/report/settlement/reservation/unknown, per-scope policy, warning, atomic admission and recovery | 019,020 |
| Durability | Operation intent/outcome, version and checkpoint, recovery reconciliation, Safe Stop no new dispatch | 006,014–016,021,022 |
| Package/export | Exact set/order/layout, completion after persistence, preview/copy/download/export no mutation/inference | 014–016,029 |
| Collaboration | Selective sync, private history/keys/cost, version/permission/conflict/partial transfer, account isolation | 001,024,025,035 |
| Desktop operations | Provision/pair/auth/readiness/supervision/diagnostics/update; nontechnical UI and local editing | 026–029,031,036 |
| Feedback | User-provided metrics, scoped lessons and proposals; not a KPI suite | 030 |

## 9. Comprehensive Hard Budget Enforcement — OPEN (sole formal mandatory Architecture Validation Gate)

### 9.1. Invariant and control boundary

Inherited R2-F11, RD-R3-06, R3-F16, R4-F22, R5-F23, R6-F12/F13; PK §11; R3 §5/7, R6 §9. The application-controlled budget covers attributable MKT Agents operations, not external BYOK spend. Define currency/pricing provenance, charge unit, effective account/profile/physical route, authorization, attempt identity and outstanding liabilities. Local compute limits and subscription quota/credits differ from monetary exposure; never assume free API usage. A configured provider quota, rate limit, output token limit, observation hook, approval or post-dispatch tracker cannot independently guarantee hard spend. Root Gateway admission and shutdown freeze do not establish prevention of nested, pending-owner, already-admitted or rootless continuation.

`settled + outstanding reservations + unreserved unknown liabilities + conservative upper bound(new operation) <= authorized budget`

Reservations must cover all in-flight attempts at the applicable scope, atomically under concurrency. Unknown charges retain coverage; don't double-count a liability already reserved. Release only after adequate outcome/settlement evidence. If no reliable finite upper bound, do not admit the operation under a claimed hard cap. Either pre-admit each physical attempt or prove a compound reservation covers all nested requests, retries, provider-internal attempts, completions and billed units. Never use an advisory token cap as proof. No default shared monetary budget or centralized billing; explicitly distinguish local admission from multi-device coordination if shared budget ever chosen.

### 9.2. EP coverage and test obligations

All seven paths Current, inherited E2 partial branch evidence, zero paths established fully covered. Related gaps GAP-017/019/020/021/025; related risk R2-04/R2-07/R4-04/R4-08/R6-02. App owns policy and attribution; actual dispatcher must enforce a proven admission or bounded reservation. Below is validation plan direction only.

| Path | Findings | Verified Scope | Actual route / billable boundary | Concurrency/recovery exposure | Remaining Verification | PoC |
| --- | --- | --- | --- | --- | --- | --- |
| EP-01 Main Agent LLM | R3-F04; R6-F12; R2-F06/F08 | Candidate/run policy and root admission; not physical attempt | Agent/session/profile, configured fallback, auth rotation, each inference iteration and CLI/harness; token/cache/image/tool units | Concurrent sessions; missing usage/timeout, no free retry; freeze follow-up on close | Trace final dispatch and price bounds, reject unauthorized fallback, fixture counter agrees with attempts | 2-03,1-05 |
| EP-02 Sub-agent LLM | R3-F05; R1-F07 | Spawn/model/context helper only | Explicit/inherited model, child profile, nested EP calls and completion | Parallel atomic reservations; parent/child independent outcome and cost | No child exceeds scope; parent budget includes all nested attempts or rejects; compare resource impact | 2-03,1-04 |
| EP-03 Vision | R3-F06 | Native blocks for later main inference vs delegated describeImage(s) | Native image input cost in EP-01; separate delegated route and fallbacks, requested override may retain candidates | Parallel reviews; preserve image and usage; no double-count native attachment | Both physical routes, actual auth/egress, price units, delegated fallback deny | 2-03,2-05 |
| EP-04 Image Generation | R3-F07/F08/F10/F11/F13 | Tool/candidate and provider branches | Direct API vs OAuth Responses vs local adapter; count != requests; automatic expansion, internal retry, effective model and credential, geometry/quality billing | Parallel detached producers; late output and unknown charges; no hidden regeneration | Count actual transport attempts including count loops/internal model retry; prove cap/route; reject unauthorized candidate | 2-03,2-05,1-05 |
| EP-05 Image Editing | R3-F09/F10/F11/F13 | Edit/reference capability branch, no shared dedicated mask | Reference/input/output units, edit provider/profile, fallback/retry/regenerate | Multiple revisions; exact source/late result, failure may charge | Physical attempts including retries and count, unsupported edit no unapproved fallback; region preservation separate | 2-03,2-05 |
| EP-06 Isolated LLM Task | R3-F14; R2-F12 | Authority and usage finalization/schema checks; maxTokens advisory | Fresh prompt, isolated owner/runtime/model/profile, helper/retry path; malformed JSON after charge | Concurrent isolated tasks; retain usage even after parse fail or timeout | Prove actual dispatch and cap; verify schema failure charged, no unobserved helper | 2-03,2-04 |
| EP-07 Background Completion | R3-F15; R4-F12; R6-F14 | Producer task, handoff/retry and requester wake branches | Producer cost distinct from completion delivery and new LLM/vision/generation; consumer may resolve different route | Delayed/duplicate delivery, close/revoke/crash, no new inference under settlement guise | Re-admit new dispatch; reconcile existing output without producer replay or incorrect charge release | 2-03,1-05,2-05 |

### 9.3. Enforcement candidate comparison — no solution selected

| Candidate | Benefit | Failure to prove / condition |
|---|---|---|
| Run admission | Simple outer entry | Every inner physical attempt must be bounded; rootless/continuation paths separate |
| Trusted Tool Policy | Pre-tool guard, veto/approval | Main inference and provider-internal work may bypass tool hook; registration and failure modes required |
| Model/provider constraints | Reduce routes and unauthorized fallback | Not cap alone, auth selection/internal retries remain |
| Provider adapter/SDK control | Potential physical attempt interception | Requires published supported extension, actual call coverage and pricing; hidden retries |
| Conservative compound reservation | No need to intercept every attempt if proven bound | Must prove finite ceilings, including retries/count/side effects; lower utilization |
| Provider proxy | Potential centralized admission for supported routes | Local/OAuth/custom compatibility, direct/nested bypass, infrastructure; not selected |
| Provider quota | Complementary guard | Entitlement/rate/token scope differs from authorized brief cap |
| Restricted qualified route set | Exclude unbounded optional routes | Must retain mandatory capability; owner review if required route cannot be bounded |

### 9.4. Gate pass/fail criteria (proposal for plan)

First trace installed supported caller/dispatcher surfaces, record exact enabled routes and reject all unqualified ones. Use deterministic mock provider pricing and physical-request capture, not only hook logs; simulate cost bounds and refusal before request, synchronized concurrent requests competing for remaining budget, retries/fallbacks including provider-internal, nested MCP/Code Mode/direct HTTP/custom RPC/plugin calls, missing usage, invalid JSON, rotation, cancellation, late producer/completion, Safe Stop/restart/logout and unknown reconciliation. Preserve run/child/task/attempt/operation correlation and reservation state. Verify no unauthorized dispatch and no cap exceedance for tested scope; unknown charges cannot vanish. Required routes need proof of bound plus E3/E4 appropriate to claim; mock success alone does not establish real provider price/route/terms ceilings. Test real routes only with separate authorization, price bounds and approved spend. A required unbounded/uninterceptable route is a blocker; optional route may be excluded only if required capability remains. No gate closure now, no soft-limit substitution.

## 10. UB-01–08 and conditional blockers

UB identifiers are inherited mandatory unresolved requirement references, not risk IDs or new formal architecture gates. Status all unresolved; qualitative impacts here E0.

| UB | Unresolved requirement | Gaps | Why unresolved / scope | Failure condition & validation direction | PoCs |
| --- | --- | --- | --- | --- | --- |
| UB-01 | Business authorization | 001,003,004,008,025 | Gateway role, skill visibility and native approval are not business object authority | Any required effect bypasses valid exact scope/version/grant check or guard missing/fail-open | 1-06,2-02,1-07 |
| UB-02 | Mandatory Account & authenticated offline | 001,035 | Account/operation authority is not pairing; disconnected revocation limit | Guest allowed, cross-account ownership or unspecified required offline authority; policy approval then negative tests | 1-06,1-05 |
| UB-03 | Safe Stop & Resume | 021,020 | Shutdown branches not full continuation freeze; ambiguous remote outcome | New protected dispatch after close/logout or lost liabilities/accepted artifacts; prove reconcile before retry | 1-05,2-03,2-02 |
| UB-04 | Private data and credential isolation | 003,024,025,028 | Native trusted plugin/host not isolated by workspace | Cross-account leak, wrong effective profile, unintended cloud egress, unsafe supply chain | 1-06,1-03,2-01,2-03 |
| UB-05 | Publication Package integrity | 014,015,016,029 | Native artifact retrieval not durable exact package | Wrong bytes/versions/provenance or false completion/export; recovery from failure | 2-04,1-05,2-02 |
| UB-06 | Cross-platform zero-terminal install | 026,027,028,036 | Manifest/OS docs not clean install proof | Required OS cannot be supported via managed native or acceptable alternate route; no terminal workaround default | 2-01,1-01,1-05 |
| UB-07 | Production content quality | 009,010,011,012,013 | Native image/vision/text does not prove useful output | Required content fails critical gates or agreed acceptable quality/cost; test alternative supported methods | 2-05,2-04,2-03 |
| UB-08 | Selective collaboration | 001,024,035 | Sync server accepted purpose, no consistency/auth implementation | Wrong shared versions, partial sync false availability, private cost/history/keys leak, stale conflict commit | 1-06,2-04,1-05 |

| Conditional blocker | Trigger | Disposition / boundary | Gaps |
| --- | --- | --- | --- |
| OAuth entitlement/terms | Specific route unqualified, automation/distribution impermissible or actual account/billing unknown | Do not rely on route; evaluate permitted BYOK candidate. If no required capability route remains, escalate. | 018,017,019 |
| Lobster sandbox/secret/ownership | Requires disabling required sandbox, broadened env secrets, invalid resume auth or unsafe nested effects | Omit optional Lobster; native execution/business lifecycle still required. Goal/Cron also optional. | 033,008 |
| Protected-region edit | Native reference edit fails protected region/label or requires absent mask | Evaluate mask/provider adapter/hybrid/deterministic/manual with same criteria; no mandatory new engine assumed. | 011,012 |
| Published SDK incompatible | Install/import/registration cannot satisfy required public contract | Try documented wire/public surface, isolate compatibility; no internal import or fork by default. | 026 |
| Local hardware/quality insufficient | Candidate cannot meet target memory/latency/quality on supported classes | Evaluate model/runtime alternatives, measure trade-offs; cannot silently remove local/offline capability. | 032,017,012 |
| Weight/workflow redistribution | License/rights unverified or restrictive | Do not bundle uncleared artifacts; evaluate permitted distribution/provisioning. | 028 |
| Native Windows incompatible | Demonstrated native platform gap | Investigate approved WSL/platform fallback only if acceptable zero-terminal/permissions; all OS remain in scope. | 027 |
| Required route cannot be monetarily bounded | Physical admission or compound bound cannot be proved | Formal hard budget gate remains OPEN; escalate required path and alternatives to Owner. | 019 |

## 11. Traceability and historical registry preservation

### 11.1. Forward and reverse mapping

The complete relational chain is FR → CAP (section 3) → direct Finding refs + GAP (section 3) → gap-specific findings, risks and PoCs (section 5). NFR links in §4. The reverse matrix below makes coverage inspectable. All canonical risk names/severities retained, R6 §21 scope overlay authoritative. The risk mapping is a G1 proposal and does not replace original risk-specific validation or PoC criteria. Every gap has at least one historical risk and PoC link. A risk may map to multiple gaps; related PoCs are gap-level union, not all necessarily primary for that specific risk.

| Canonical risk ID | Canonical meaning | Severity | Scope/status (R6 §21) | G1 gaps | Related PoCs (via gaps) |
| --- | --- | --- | --- | --- | --- |
| R1-01 | Nhầm agent session với content workflow | High | OPEN; Current | GAP-002, GAP-006, GAP-007, GAP-022 | 1-01, 1-02, 1-03, 1-05, 2-02, 2-03, 2-04, 2-05 |
| R1-02 | Rò rỉ context giữa sản phẩm hoặc brief | High | OPEN; Current | GAP-002, GAP-003, GAP-005, GAP-013, GAP-017, GAP-030 | 1-02, 1-03, 1-04, 1-06, 1-07, 2-01, 2-03, 2-04, 2-05 |
| R1-03 | Agent tự cập nhật knowledge chưa được duyệt | High | OPEN; Current | GAP-004, GAP-030 | 1-03, 1-07, 2-02, 2-04 |
| R1-04 | Shared Gateway không đáp ứng privacy boundary | High | OPEN; Current | GAP-001, GAP-024, GAP-025, GAP-035 | 1-01, 1-05, 1-06, 2-02, 2-03, 2-04 |
| R1-05 | Mất chi tiết nghiệp vụ do compaction | Medium | OPEN; Current | GAP-003, GAP-006, GAP-009 | 1-01, 1-02, 1-03, 1-05, 1-06, 2-01, 2-04, 2-05 |
| R1-06 | Concurrency gây quá tải máy local | Medium | OPEN; Current | GAP-032 | 1-04, 2-03, 2-05 |
| R1-07 | Phụ thuộc implementation nội bộ | High | OPEN; Current | GAP-026 | 1-01, 1-06, 2-01 |
| R1-08 | Mất đồng bộ trạng thái khi client reconnect | Medium | OPEN; Current | GAP-006, GAP-021, GAP-031, GAP-036 | 1-01, 1-02, 1-05, 1-06, 2-01, 2-02, 2-03, 2-04 |
| R1-09 | Runtime persistence không đủ để recovery nghiệp vụ | High | OPEN; Current | GAP-006, GAP-020, GAP-021 | 1-01, 1-02, 1-05, 1-06, 2-02, 2-03, 2-04 |
| R1-10 | Runtime update thay đổi schema, behavior hoặc API | High | OPEN; Current | GAP-026, GAP-028 | 1-01, 1-05, 1-06, 2-01 |
| R2-01 | Skill discovery collision / stale snapshot | Medium | OPEN; Current | GAP-005, GAP-026 | 1-01, 1-03, 1-04, 1-06, 2-01, 2-04, 2-05 |
| R2-02 | Skill visibility mistaken for execution authorization | High | OPEN; Current | GAP-003, GAP-025 | 1-03, 1-06, 2-01, 2-02, 2-03 |
| R2-03 | Plugin host/conversation access exceeds need | High | OPEN; Current | GAP-025, GAP-031 | 1-01, 1-05, 1-06, 2-02, 2-03 |
| R2-04 | Hook coverage differs by invocation path | Critical | OPEN; Current | GAP-003, GAP-008, GAP-019, GAP-025 | 1-03, 1-04, 1-05, 1-06, 1-07, 2-01, 2-02, 2-03, 2-05 |
| R2-05 | Hook failure/timeout causes unintended fail-open | Critical | OPEN; Current | GAP-008 | 1-05, 1-06, 1-07, 2-02 |
| R2-06 | Approval no longer matches artifact/params | Critical | OPEN; Current | GAP-004, GAP-008, GAP-022 | 1-05, 1-06, 1-07, 2-02, 2-03, 2-05 |
| R2-07 | Overspend via fallback/retry/isolated/concurrent call | Critical | OPEN; Current | GAP-017, GAP-019, GAP-020, GAP-022, GAP-031 | 1-01, 1-04, 1-05, 1-06, 2-01, 2-02, 2-03, 2-05 |
| R2-08 | Valid JSON with invalid business artifact | High | OPEN; Current | GAP-005, GAP-007, GAP-009, GAP-013, GAP-015 | 1-03, 1-04, 1-05, 2-02, 2-03, 2-04, 2-05 |
| R2-09 | Background image delivery bypasses review | High | OPEN; Current | GAP-012 | 2-03, 2-04, 2-05 |
| R2-10 | Custom RPC lacks business object authorization | High | OPEN; Current | GAP-001, GAP-008, GAP-026 | 1-01, 1-05, 1-06, 1-07, 2-01, 2-02 |
| R2-11 | Generate/edit provider capabilities differ | Medium | OPEN; Current | GAP-010 | 2-03, 2-05 |
| R2-12 | Ambiguous Facebook outcome / duplicate retry | Critical | Deferred, not Resolved | GAP-034 | 2-06 |
| R3-01 | Catalog capability differs from actual behavior | Medium | OPEN; Current | GAP-010, GAP-017, GAP-032 | 1-04, 1-06, 2-01, 2-03, 2-05 |
| R3-02 | Product packaging identity corrupted | High | OPEN; Current | GAP-011, GAP-012 | 2-03, 2-04, 2-05 |
| R3-03 | Vietnamese typography incorrect/inconsistent | High | OPEN; Current | GAP-011, GAP-012 | 2-03, 2-04, 2-05 |
| R3-04 | Editing changes protected region | High | OPEN; Current | GAP-011, GAP-029 | 2-04, 2-05 |
| R3-05 | Vision reviewer misses critical defects | High | OPEN; Current | GAP-009, GAP-012, GAP-013 | 1-03, 2-03, 2-04, 2-05 |
| R3-06 | OAuth entitlement unsuitable | High | OPEN; Current | GAP-018 | 1-06, 2-03, 2-05 |
| R3-07 | OAuth distribution/automation terms incompatible | High | OPEN; Current | GAP-018 | 1-06, 2-03, 2-05 |
| R3-08 | Provider capability not exposed by native adapter | Medium | OPEN; Current | GAP-010, GAP-011 | 2-03, 2-05 |
| R3-09 | Model/weight/workflow license restricts distribution | High | OPEN; Current | GAP-028 | 1-05, 1-06, 2-01 |
| R3-10 | Local output structurally valid but low quality | High | OPEN; Current | GAP-005, GAP-009, GAP-012, GAP-013, GAP-032 | 1-03, 1-04, 2-03, 2-04, 2-05 |
| R3-11 | Silent output normalization/ignored requirements | Medium | OPEN; Current | GAP-010 | 2-03, 2-05 |
| R4-01 | Dependence on removed Task Flow/shared Tasks API | High | OPEN; Current production scope | GAP-028, GAP-033 | 1-05, 1-06, 2-01, 2-02 |
| R4-02 | Unauthorized Lobster token resume or wrong owner | Critical | OPEN; Current production scope | GAP-008, GAP-033 | 1-05, 1-06, 1-07, 2-01, 2-02 |
| R4-03 | Sandbox/nested invocation incompatibility or excessive secret exposure | High | OPEN; Current production scope | GAP-033 | 1-05, 1-06, 2-01, 2-02 |
| R4-04 | Consumed checkpoint/active-step crash causes ambiguous effect or duplicate | Critical | OPEN; remote publishing example Deferred; Current production scope | GAP-019, GAP-020, GAP-021, GAP-033 | 1-04, 1-05, 1-06, 2-01, 2-02, 2-03, 2-04, 2-05 |
| R4-05 | Missed schedule catch-up executes stale work | High | OPEN; publishing-specific catch-up Deferred; Current production scope | GAP-023 | 1-05, 2-02, 2-03 |
| R4-06 | Assumed durable execution across Windows/macOS/Ubuntu | High | OPEN; Current production scope | GAP-021, GAP-027 | 1-01, 1-05, 1-06, 2-01, 2-02, 2-03, 2-04 |
| R4-07 | Existing artifact lost or not adopted after successful producer | High | OPEN; Current production scope | GAP-014, GAP-021, GAP-031 | 1-01, 1-05, 1-06, 2-02, 2-03, 2-04, 2-05 |
| R4-08 | Late continuation after mode change/pause/cancel/revocation | High | OPEN; publication portion Deferred; Current production scope | GAP-008, GAP-019, GAP-021, GAP-022, GAP-023, GAP-035 | 1-04, 1-05, 1-06, 1-07, 2-02, 2-03, 2-04, 2-05 |
| R4-09 | Package contains wrong accepted version/order/layout or false provenance | Critical | OPEN; Current production scope | GAP-008, GAP-015, GAP-029 | 1-05, 1-06, 1-07, 2-02, 2-04, 2-05 |
| R4-10 | Completed artifact loss or source mutation during export/recovery | Critical | OPEN; Current production scope | GAP-014, GAP-015, GAP-016 | 1-05, 1-06, 2-02, 2-04, 2-05 |
| R4-11 | Interrupted export falsely reports success/incomplete output | High | OPEN; Current production scope | GAP-016, GAP-036 | 1-01, 1-05, 1-06, 2-01, 2-04 |
| R4-12 | Package uses another brief's artifacts | High | OPEN; Current production scope | GAP-003, GAP-006, GAP-014, GAP-015 | 1-01, 1-02, 1-03, 1-05, 1-06, 2-01, 2-02, 2-04, 2-05 |
| R4-13 | Shared/exported deliverable leaks private chat/prompt/feedback/credentials | Critical | OPEN; Current production scope | GAP-016, GAP-024, GAP-025, GAP-030 | 1-03, 1-05, 1-06, 1-07, 2-02, 2-03, 2-04 |
| R4-14 | Concurrent revisions or partial sync cause acceptance/version inconsistency | High | OPEN; Current production scope | GAP-024, GAP-035 | 1-05, 1-06, 2-03, 2-04 |
| R5-01 | Published SDK/package differs from pinned source contract | High | OPEN; Current | GAP-026 | 1-01, 1-06, 2-01 |
| R5-02 | Clean-machine runtime provisioning fails | High | OPEN; Current | GAP-027, GAP-036 | 1-01, 1-05, 1-06, 2-01, 2-04 |
| R5-03 | Native dependencies incompatible with target platform/architecture | High | OPEN; Current | GAP-027 | 1-01, 1-05, 1-06, 2-01 |
| R5-04 | Duplicate/orphan Gateway or lost process ownership | High | OPEN; Current | GAP-021, GAP-027 | 1-01, 1-05, 1-06, 2-01, 2-02, 2-03, 2-04 |
| R5-05 | Profile/port/state collision with other OpenClaw install | High | OPEN; Current | GAP-027 | 1-01, 1-05, 1-06, 2-01 |
| R5-06 | Privileged IPC/bootstrap credential exposed to renderer | Critical | OPEN; Current | GAP-001, GAP-025 | 1-01, 1-06, 2-02, 2-03 |
| R5-07 | Version drift/failed migration | High | OPEN; Current | GAP-028 | 1-05, 1-06, 2-01 |
| R5-08 | WebView/desktop differences break preview/edit/export | High | OPEN; Current | GAP-016, GAP-029 | 1-05, 1-06, 2-04, 2-05 |
| R5-09 | Windows requires unsuitable WSL/system permissions | High | OPEN; Current | GAP-027 | 1-01, 1-05, 1-06, 2-01 |
| R5-10 | Temporary URL/preview mistaken for durable original asset | High | OPEN; Current | GAP-014 | 1-05, 2-04, 2-05 |
| R6-01 | Compromised dependency/plugin/installer/update payload obtains trusted execution | Critical | OPEN; Current | GAP-028 | 1-05, 1-06, 2-01 |
| R6-02 | Credential rotation/revocation leaves stale or incorrectly bound effective provider authority | Critical | OPEN; Current | GAP-017, GAP-018, GAP-019, GAP-020, GAP-025, GAP-035 | 1-04, 1-05, 1-06, 2-01, 2-02, 2-03, 2-04, 2-05 |

### 11.2. Finding inventory — 125 historical entries

Canonical full wording, sources, statement classification, verified scope and remaining verification stay in original registries: R1 §13, R2 §5, R3 §10, R4 §17.1, R5 §18, R6 §20. Below is an ID/level index, not a replacement or new classification. Repeated/inherited findings remain distinct. Directly linked gaps are where G1 explicitly cites them; other findings remain historical evidence, not forcibly assigned to unrelated requirements. R2-F16 and R4-F21 Deferred; mixed R4-F17/F20 current production, remote portions Deferred; superseded legacy candidate applicability per RD-R4-01. No findings removed.

| Finding | Canonical level | Applicability | Direct gap references | Direct atomic capability references | Direct NFR references |
| --- | --- | --- | --- | --- | --- |
| R1-F01 | E1 | Current | Historical retained | Indirect / historical | Indirect / historical |
| R1-F02 | E1 | Current | Historical retained | Indirect / historical | Indirect / historical |
| R1-F03 | E1 | Current | GAP-005 | CAP-03-02, CAP-03-07, CAP-05-01, CAP-08-06, CAP-13-01, CAP-13-02, CAP-13-03 | Indirect / historical |
| R1-F04 | E0 | Current | Historical retained | Indirect / historical | Indirect / historical |
| R1-F05 | E1 | Current | GAP-006 | CAP-02-04, CAP-02-05, CAP-04-02 | Indirect / historical |
| R1-F06 | E1 | Current | Historical retained | CAP-04-02 | Indirect / historical |
| R1-F07 | E1 | Current | GAP-005, GAP-032 | CAP-03-09 | Indirect / historical |
| R1-F08 | E0 | Current | GAP-002, GAP-006 | CAP-03-05, CAP-04-01 | Indirect / historical |
| R1-F09 | E0 | Current | GAP-002, GAP-003, GAP-004, GAP-013, GAP-030 | CAP-01-03, CAP-01-04, CAP-01-05, CAP-02-01, CAP-02-04, CAP-02-05, CAP-08-04, CAP-10-02, CAP-16-03 | Indirect / historical |
| R1-F10 | E1 | Current | GAP-025 | CAP-01-03, CAP-02-05 | NFR-03 |
| R1-F11 | E1 | Current | GAP-024, GAP-025 | CAP-14-07 | NFR-03 |
| R1-F12 | E0 | Current | GAP-026 | Indirect / historical | NFR-07 |
| R1-F13 | E1 | Current | Historical retained | Indirect / historical | Indirect / historical |
| R1-F14 | E0 | Current | GAP-026 | Indirect / historical | NFR-07 |
| R2-F01 | E1 | Current | GAP-005, GAP-009 | CAP-03-01, CAP-03-02, CAP-03-06, CAP-03-07, CAP-05-01, CAP-05-04, CAP-05-09, CAP-08-03, CAP-08-06, CAP-16-04 | NFR-06 |
| R2-F02 | E2 | Current | GAP-005, GAP-026 | CAP-02-03, CAP-03-01 | NFR-06 |
| R2-F03 | E2 | Current | GAP-026 | Indirect / historical | NFR-06 |
| R2-F04 | E1 | Current | GAP-025, GAP-026 | Indirect / historical | Indirect / historical |
| R2-F05 | E2 | Current | GAP-003 | CAP-02-01, CAP-02-02, CAP-02-03, CAP-02-04, CAP-02-05, CAP-02-06, CAP-02-07, CAP-02-10, CAP-08-03, CAP-16-04 | Indirect / historical |
| R2-F06 | E2 | Current | GAP-017 | Indirect / historical | Indirect / historical |
| R2-F07 | E2 | Current | GAP-008, GAP-025 | Indirect / historical | NFR-04 |
| R2-F08 | E1 | Current | GAP-017 | Indirect / historical | Indirect / historical |
| R2-F09 | E2 | Current | GAP-004, GAP-008 | CAP-02-09, CAP-05-10, CAP-13-03 | NFR-04 |
| R2-F10 | E1 | Current | GAP-020 | CAP-12-01, CAP-12-08, CAP-16-05 | NFR-05 |
| R2-F11 | E0 | Current | GAP-019 | CAP-12-05, CAP-12-08 | Indirect / historical |
| R2-F12 | E2 | Current | GAP-005, GAP-007, GAP-009 | CAP-03-03, CAP-03-08, CAP-05-04, CAP-05-06, CAP-05-07, CAP-08-05 | Indirect / historical |
| R2-F13 | E2 | Current | GAP-026 | Indirect / historical | NFR-06 |
| R2-F14 | E2 | Current | GAP-010 | Indirect / historical | Indirect / historical |
| R2-F15 | E0 | Current | GAP-003, GAP-004, GAP-030 | CAP-02-02, CAP-02-03, CAP-02-04, CAP-02-08, CAP-03-04, CAP-08-04, CAP-16-02, CAP-16-03, CAP-16-04 | Indirect / historical |
| R2-F16 | E1 | Deferred | GAP-034 | CAP-09-14, CAP-16-06 | Indirect / historical |
| R2-F17 | E0 | Current | GAP-026 | Indirect / historical | NFR-06 |
| R3-F01 | E2 | Current | GAP-017 | CAP-11-01, CAP-12-03 | Indirect / historical |
| R3-F02 | E2 | Current | GAP-017, GAP-032 | CAP-11-02 | NFR-12 |
| R3-F03 | E1 | Current | GAP-017 | CAP-11-03 | Indirect / historical |
| R3-F04 | E2 | Current | GAP-017 | CAP-11-05, CAP-11-06, CAP-11-07, CAP-11-08 | Indirect / historical |
| R3-F05 | E2 | Current | GAP-003, GAP-017, GAP-032 | CAP-03-09, CAP-11-06 | Indirect / historical |
| R3-F06 | E2 | Current | GAP-009, GAP-012, GAP-013 | CAP-05-03, CAP-05-05, CAP-07-01, CAP-07-02, CAP-07-03, CAP-07-04, CAP-07-05, CAP-08-02, CAP-11-03, CAP-11-06 | NFR-11 |
| R3-F07 | E2 | Current | GAP-010 | CAP-05-06, CAP-05-09, CAP-06-01, CAP-06-02, CAP-06-03, CAP-06-06, CAP-12-02 | Indirect / historical |
| R3-F08 | E2 | Current | GAP-010, GAP-017 | CAP-11-06, CAP-11-07 | Indirect / historical |
| R3-F09 | E2 | Current | GAP-010, GAP-011 | CAP-06-04, CAP-06-05 | NFR-11 |
| R3-F10 | E2 | Current | GAP-010 | CAP-06-01, CAP-06-04, CAP-11-03 | Indirect / historical |
| R3-F11 | E2 | Current | GAP-010, GAP-018 | CAP-11-07, CAP-11-09 | Indirect / historical |
| R3-F12 | E1 | Current | GAP-018 | CAP-11-09 | Indirect / historical |
| R3-F13 | E2 | Current | GAP-010 | CAP-06-02, CAP-06-03 | Indirect / historical |
| R3-F14 | E2 | Current | GAP-003, GAP-007, GAP-013, GAP-017, GAP-020, GAP-031 | CAP-03-08, CAP-08-05, CAP-11-06, CAP-12-01, CAP-12-03 | NFR-09 |
| R3-F15 | E2 | Current | GAP-014, GAP-020, GAP-022 | CAP-06-06, CAP-06-07, CAP-07-06, CAP-12-02, CAP-12-09 | Indirect / historical |
| R3-F16 | E0 | Current | GAP-019, GAP-020 | CAP-12-06 | NFR-05 |
| R3-F17 | E1 | Current | GAP-012, GAP-032 | CAP-11-02, CAP-11-08, CAP-12-11 | NFR-05 |
| R3-F18 | E0 | Current | GAP-009, GAP-011, GAP-012, GAP-013 | CAP-05-05, CAP-06-05, CAP-07-02, CAP-07-03, CAP-07-04, CAP-07-05, CAP-08-06, CAP-15-03 | NFR-11 |
| R4-F01 | E1 | Current | GAP-028, GAP-033 | Indirect / historical | NFR-07 |
| R4-F02 | E2 | Current | Historical retained | Indirect / historical | Indirect / historical |
| R4-F03 | E1 | Current | GAP-033 | Indirect / historical | Indirect / historical |
| R4-F04 | E2 | Current | GAP-033 | Indirect / historical | Indirect / historical |
| R4-F05 | E2 | Current | GAP-033 | Indirect / historical | Indirect / historical |
| R4-F06 | E1 | Current | GAP-033 | Indirect / historical | Indirect / historical |
| R4-F07 | E1 | Current | GAP-033 | Indirect / historical | Indirect / historical |
| R4-F08 | E2 | Current | GAP-033 | Indirect / historical | Indirect / historical |
| R4-F09 | E0 | Current | Historical retained | Indirect / historical | Indirect / historical |
| R4-F10 | E1 | Current | GAP-021 | CAP-13-06 | Indirect / historical |
| R4-F11 | E1 | Current | GAP-021, GAP-027 | Indirect / historical | NFR-01 |
| R4-F12 | E2 | Current | GAP-014, GAP-021 | CAP-13-06, CAP-13-09 | NFR-02 |
| R4-F13 | E0 | Current | GAP-006, GAP-021, GAP-022 | CAP-02-06, CAP-04-01, CAP-04-04, CAP-04-05, CAP-13-04 | Indirect / historical |
| R4-F14 | E2 | Current | GAP-008 | CAP-07-07, CAP-09-04, CAP-13-02, CAP-13-09 | NFR-02 |
| R4-F15 | E0 | Current | GAP-004, GAP-008, GAP-012, GAP-022 | CAP-02-09, CAP-05-10, CAP-07-07, CAP-08-01, CAP-08-07, CAP-09-04, CAP-09-05, CAP-09-12, CAP-13-03 | Indirect / historical |
| R4-F16 | E1 | Current | GAP-023 | CAP-13-10 | Indirect / historical |
| R4-F17 | E1 | Current / mixed | GAP-023 | Indirect / historical | Indirect / historical |
| R4-F18 | E2 | Current | GAP-023 | CAP-13-10 | Indirect / historical |
| R4-F19 | E0 | Current | GAP-008, GAP-012, GAP-022 | CAP-07-06, CAP-09-05, CAP-13-01, CAP-13-02, CAP-13-03 | Indirect / historical |
| R4-F20 | E0 | Current / mixed | GAP-021 | CAP-13-06, CAP-13-07 | NFR-02 |
| R4-F21 | E0 | Deferred | GAP-034 | CAP-09-14, CAP-13-12 | Indirect / historical |
| R4-F22 | E0 | Current | GAP-019, GAP-020 | CAP-12-04, CAP-12-07, CAP-12-09, CAP-13-07 | NFR-05 |
| R4-F23 | E0 | Current | GAP-022, GAP-033 | Indirect / historical | Indirect / historical |
| R4-F24 | E0 | Current | GAP-007, GAP-015 | CAP-01-06, CAP-04-04, CAP-05-08, CAP-06-08, CAP-09-01, CAP-09-02, CAP-09-03, CAP-09-06, CAP-09-12, CAP-15-02, CAP-15-05, CAP-16-01 | NFR-02 |
| R4-F25 | E0 | Current | GAP-016 | CAP-09-09, CAP-09-10, CAP-09-11, CAP-13-09 | NFR-02 |
| R4-F26 | E0 | Current | GAP-024, GAP-030 | CAP-09-13, CAP-14-03, CAP-14-06 | Indirect / historical |
| R4-F27 | E0 | Current | GAP-015 | CAP-09-15 | Indirect / historical |
| R5-F01 | E2 | Current | GAP-026 | Indirect / historical | Indirect / historical |
| R5-F02 | E2 | Current | GAP-026 | Indirect / historical | NFR-06, NFR-07 |
| R5-F03 | E2 | Current | GAP-025 | CAP-01-07 | Indirect / historical |
| R5-F04 | E2 | Current | GAP-006 | CAP-01-07, CAP-04-02, CAP-05-02, CAP-10-01, CAP-11-05, CAP-13-01, CAP-13-05 | Indirect / historical |
| R5-F05 | E2 | Current | GAP-006, GAP-031 | CAP-01-07, CAP-04-03 | NFR-02, NFR-09 |
| R5-F06 | E2 | Current | GAP-006, GAP-021, GAP-031, GAP-036 | CAP-01-07, CAP-04-03 | NFR-02, NFR-09 |
| R5-F07 | E2 | Current | GAP-014 | CAP-05-02, CAP-06-07, CAP-09-07, CAP-09-10, CAP-10-01, CAP-10-03, CAP-10-05 | NFR-08 |
| R5-F08 | E2 | Current | Historical retained | Indirect / historical | Indirect / historical |
| R5-F09 | E2 | Current | GAP-023 | Indirect / historical | Indirect / historical |
| R5-F10 | E1 | Current | GAP-025 | Indirect / historical | Indirect / historical |
| R5-F11 | E2 | Current | GAP-026 | Indirect / historical | NFR-07 |
| R5-F12 | E1 | Current | GAP-027, GAP-036 | Indirect / historical | NFR-01, NFR-10 |
| R5-F13 | E2 | Current | GAP-027 | Indirect / historical | NFR-01 |
| R5-F14 | E1 | Current | GAP-027 | Indirect / historical | NFR-01 |
| R5-F15 | E2 | Current | GAP-027 | Indirect / historical | NFR-01 |
| R5-F16 | E2 | Current | Historical retained | Indirect / historical | Indirect / historical |
| R5-F17 | E0 | Current | GAP-029, GAP-032, GAP-036 | Indirect / historical | NFR-10 |
| R5-F18 | E0 | Current | GAP-002, GAP-006, GAP-007, GAP-009, GAP-013, GAP-014, GAP-029, GAP-036 | CAP-01-07, CAP-06-08, CAP-08-01, CAP-08-07, CAP-09-08, CAP-10-02, CAP-15-01, CAP-15-03, CAP-15-04, CAP-15-06, CAP-15-07 | NFR-10 |
| R5-F19 | E0 | Current | GAP-015, GAP-016, GAP-029 | CAP-09-01, CAP-09-06, CAP-09-07, CAP-09-08, CAP-09-11, CAP-16-01 | NFR-08 |
| R5-F20 | E0 | Current | GAP-001, GAP-024, GAP-035 | CAP-01-02, CAP-01-03, CAP-10-04, CAP-14-01 | Indirect / historical |
| R5-F21 | E1 | Current | GAP-021, GAP-027 | Indirect / historical | Indirect / historical |
| R5-F22 | E1 | Current | GAP-028 | Indirect / historical | NFR-07 |
| R5-F23 | E0 | Current | GAP-019 | Indirect / historical | Indirect / historical |
| R5-F24 | E0 | Current | GAP-026 | Indirect / historical | Indirect / historical |
| R6-F01 | E0 | Current | Historical retained | Indirect / historical | Indirect / historical |
| R6-F02 | E1 | Current | GAP-025 | Indirect / historical | Indirect / historical |
| R6-F03 | E2 | Current | GAP-001, GAP-025 | Indirect / historical | NFR-04 |
| R6-F04 | E2 | Current | GAP-008, GAP-025 | Indirect / historical | NFR-04 |
| R6-F05 | E2 | Current | GAP-003, GAP-008 | CAP-02-10 | NFR-04 |
| R6-F06 | E0 | Current | GAP-003, GAP-008 | CAP-02-10 | NFR-04 |
| R6-F07 | E1 | Current | GAP-028 | Indirect / historical | NFR-04 |
| R6-F08 | E2 | Current | GAP-017, GAP-025 | CAP-11-04, CAP-14-07 | NFR-03, NFR-04 |
| R6-F09 | E0 | Current | GAP-025 | CAP-11-04 | Indirect / historical |
| R6-F10 | E0 | Current | GAP-001, GAP-035 | CAP-01-01, CAP-14-01 | NFR-10, NFR-12 |
| R6-F11 | E0 | Current | GAP-001, GAP-024, GAP-035 | CAP-01-01, CAP-14-08 | NFR-12 |
| R6-F12 | E2 | Current | GAP-019, GAP-021 | CAP-11-07, CAP-12-06, CAP-13-05, CAP-13-08 | NFR-05 |
| R6-F13 | E0 | Current | GAP-019 | CAP-12-05, CAP-12-06, CAP-12-07 | NFR-05 |
| R6-F14 | E2 | Current | GAP-021, GAP-027 | CAP-13-05, CAP-13-08 | NFR-02 |
| R6-F15 | E0 | Current | GAP-021, GAP-023, GAP-035 | CAP-13-08, CAP-13-11, CAP-14-10 | Indirect / historical |
| R6-F16 | E1 | Current | GAP-016 | Indirect / historical | NFR-08 |
| R6-F17 | E1 | Current | GAP-014, GAP-016 | Indirect / historical | NFR-08 |
| R6-F18 | E0 | Current | GAP-024, GAP-030, GAP-035 | CAP-02-02, CAP-09-13, CAP-10-04, CAP-12-10, CAP-14-02, CAP-14-03, CAP-14-04, CAP-14-05, CAP-14-06, CAP-14-07, CAP-14-09, CAP-14-10 | NFR-03, NFR-08, NFR-12 |
| R6-F19 | E1 | Current | GAP-025, GAP-027, GAP-029 | Indirect / historical | NFR-04 |
| R6-F20 | E1 | Current | GAP-028 | Indirect / historical | Indirect / historical |
| R6-F21 | E1 | Current | GAP-018, GAP-028 | CAP-11-09 | Indirect / historical |
| R6-F22 | E0 | Current | GAP-028 | Indirect / historical | NFR-07 |
| R6-F23 | E1 | Current | GAP-020, GAP-031, GAP-036 | Indirect / historical | NFR-09 |
| R6-F24 | E0 | Current | GAP-020, GAP-030, GAP-031, GAP-036 | CAP-12-10, CAP-14-11, CAP-16-05 | NFR-03, NFR-09 |
| R6-F25 | E0 | Current | GAP-011, GAP-012, GAP-015, GAP-029 | Indirect / historical | NFR-11 |

### 11.3. Registry integrity

| Registry | Count | Preservation |
|---|---:|---|
| FR | 16 | Parent taxonomy unchanged (R6 §19.1) |
| NFR | 12 | Current; R6 candidate taxonomy noncanonical |
| Findings | 125 | E0 39; E1 38; E2 48; E3/E4 0 |
| Historical risks | 59 | 58 OPEN current/mixed; R2-12 Deferred not resolved |
| Historical PoCs | 13 | 12 Current; POC-R2-06 Deferred; no execution |
| EP | 7 | All Current; no universal monetary admission |
| PKG | 10 | All retained per R4 §11.2/R5 §12.1 |
| RS | 23 | RS-11 Deferred; RS-13 optional schedule only with Ask; mixed publishing portions Deferred |

Historical criteria preserved by reference; the annex below maps PKG/RS IDs into the proposed experiments without reassigning original meanings.

| PKG | Invariant (R4 §11.2 / R5 §12.1) | Gaps | Experiment |
| --- | --- | --- | --- |
| PKG-01 | Exact accepted set and provenance; critical gates | 015,008,012 | EXP-04 |
| PKG-02 | Correct brief/product/channel and scope | 015,003 | EXP-04 |
| PKG-03 | Accepted order | 015,029 | EXP-04 |
| PKG-04 | Accepted social layout | 015,029 | EXP-04 |
| PKG-05 | Restart retrieval of exact package | 014,015,016,021 | EXP-04 |
| PKG-06 | Export no source mutation or unintended inference | 016,019 | EXP-04 |
| PKG-07 | No false success on incomplete export | 016,021 | EXP-04 |
| PKG-08 | Authorized selective share; no private history/keys | 024,025,016 | EXP-04 / EXP-05 |
| PKG-09 | Preserve historical version/revalidate affected acceptance | 015,008,029 | EXP-04 |
| PKG-10 | No implication of remote publication | 015,034 | EXP-04 |

| RS | Scenario | Gaps | Proposed EXP IDs |
| --- | --- | --- | --- |
| RS-01 | Before dispatch | 019,021 | 02 |
| RS-02 | During request | 019,020,021 | 02/04 |
| RS-03 | Success before artifact save | 014,021 | 04 |
| RS-04 | Asset saved before stage update | 014,021 | 04 |
| RS-05 | Pending approval | 008,021 | 03/04 |
| RS-06 | Approval before execution (remote part Deferred) | 008,019,021 | 02/03/04 |
| RS-07 | Artifact changed after acceptance (remote part Deferred) | 008,015,029 | 03/04 |
| RS-08 | Background producer running | 014,019,021 | 02/04 |
| RS-09 | Completion not processed | 014,019,021 | 02/04 |
| RS-10 | Reservation unreconciled | 019,020 | 02 |
| RS-11 | Facebook success before receipt — Deferred | 034 | Deferred |
| RS-12 | Desktop/Gateway restart | 006,021,027 | 01/04 |
| RS-13 | Optional missed schedule — Ask; publication Deferred | 023,021 | 04 optional |
| RS-14 | Concurrent operation instances; publishing portion Deferred | 019,024,021 | 02/04/05 |
| RS-15 | Final acceptance saved; incomplete package | 015,021 | 04 |
| RS-16 | Package complete before crash | 015,016 | 04 |
| RS-17 | Interrupted export | 016 | 04 |
| RS-18 | Export written; status lost | 016,021 | 04 |
| RS-19 | Revision after final acceptance | 008,015,029 | 03/04 |
| RS-20 | Switch brief during package/export | 006,014 | 04 |
| RS-21 | Shared sync interrupted | 024 | 05 |
| RS-22 | Concurrent shared revision | 024,035 | 05 |
| RS-23 | Shared payload exceeds privacy scope | 024,025 | 05 |

## 12. PoC handoff — approved grouping, proposed validation sequencing; not an execution plan

GD-G1-02 approves six experiment groups, not independent projects; GD-G1-03 requires lean evidence-first validation. Historical priorities/criteria are unchanged, cross-reference §12.2. PRE-ARCH = feasible and relevant before Architecture Proposal; POST-ARCH = architecture-dependent obligations deferred to appropriate phase, not passed/resolved/waived. The stage split is proposed under RV-G1-04/05, no new IDs or execution approval.

### 12.1. Shared fixtures, three waves and validation boundaries

- F-A: immutable installed baseline and dependency/SDK identity, ephemeral authorized runtime/profile, two test accounts and separate private/shared scope, three briefs across two products and two channels; synthetic assets/facts, two deliberately conflicting rules. No real credentials in fixtures.
- F-B: deterministic mock pricing/provider request capture with controllable attempts, response delays, cancellation, unknown charge, fallback and route identity; concurrent dispatch fixture with known budget bound. Mock routes do not prove actual provider limits/terms.
- F-C: versioned plan, approved/reference asset original bytes, deliberately bad schema/facts, pending/consumed approvals, human vs AI acceptance, multi-image ordering/layout, old/new revision. Synthetic provider results may be reused for reliability and authorization tests without paid generation.
- F-D: authorized human-labeled marketing fixtures (packaging/mandatory text, Vietnamese typography, brand/color, selected reference cues, protected region, multi-image set, caption and facts). Stage 1 screen before wider benchmark; sample count/repeats/weights/numeric thresholds/provider shortlist/hardware/budget remain Pending.
- F-E: clean machine OS targets, foreign Gateway profile/port, offline/server failure, partial transfer, disk full/corrupt/permission/path failures and controlled restart/crash. Native Windows first, then macOS/Ubuntu; exact target versions/CPU classes pending.

| Wave | Groups | Dependencies and scope |
|---|---|---|
| 1 — Runtime Foundation | EXP-01 minimal smoke | Pin installed package, authenticated Gateway, supported SDK/protocol, minimal agent/session and required extension registration. Native Windows first; macOS/Ubuntu retained. No production installer/framework required. |
| 2 — Product Viability | EXP-02, EXP-03, EXP-06 Stage A | Share F-A/B/C; minimal installed baseline from Wave 1 for runtime-dependent tests. Prepare labels/fixtures and free checks early. Stage A early image/text/vision screening; isolated billable tests need route-specific approval/bound, not entire gate closure. |
| 3 — Business Integration Validation | EXP-04, EXP-05, EXP-06 Stage B | Use previous evidence and minimal durable/authority fixtures. Stage B expands promising candidates only; no requirement to benchmark every model/provider. Architecture-dependent verification remains POST-ARCH. |

Billable experiments require exact authorized route, applicable provider entitlement/terms clearance, approved credentials/data scope, demonstrable conservative bound or attempt-level admission, Owner-approved experiment budget, applicable authority controls and stop conditions. No paid tests before all applicable conditions and plan approval. No need to close all EP paths before an isolated bounded experiment; its pass cannot close production all-path gate. No package installation, repository creation, Codex, credentials, live providers or spend authorized by this consolidation. Mock/synthetic, local inference, read-only inspection, installed runtime, external provider and billable experiments are distinct classes; each requires applicable explicit execution scope. Local inference is not assumed zero resource cost.

| EXP | Approved group | Priority / wave | Historical PoC links | GAP/UB links | Fixtures / dependencies | Primary technical questions (PRE-ARCH) | POST-ARCH obligations (not waived) |
|---|---|---|---|---|---|---|---|
| EXP-01 | Runtime Integration & Extension Compatibility | P0 / W1 | 1-01,2-01; supports 1-05/06 | 026,027,028,031,036; UB-06 | F-A/E; baseline | Installed pin/package/SDK import, Gateway v4 handshake/auth/RPC, minimal agent/session lifecycle, required extension registration, skill precedence/refresh, minimal readiness/process ownership, foreign profile/port protection, platform feasibility native Windows first then macOS/Ubuntu; provenance candidate inspection | Production installer, final desktop packaging, signed installer/update chain, full managed provisioning, repair/migration, complete selected OS/CPU matrix and integrated process ownership |
| EXP-02 | Hard Budget Enforcement & Cost Recovery | P0 formal gate / W2 | 2-03,1-04; supports 1-05/06,2-04/05 | 017,019,020,021,025,032; UB-03/04 | F-A/B; EXP-01 smoke, share EXP-03 | EP-01–07 physical dispatch tracing, deterministic mock pricing, pre-dispatch/compound bound feasibility, concurrency, nested and background work, internal retry/fallback/count, credential rotation, invalid JSON charge, unknown liabilities, close/reopen, required-route coverage; compare single vs delegated if useful | Integrated final app/persistence/actual provider-route enforcement and production concurrency/accounting; actual bound/route and E3/E4 evidence needed to close gate, mock alone insufficient |
| EXP-03 | Business Authority, Context & Security | P0 / W2 | 1-03,1-06,1-07,2-02; supports 1-01,2-01 | 001,003,004,008,017,025,035; UB-01/02/04 | F-A/B/C; EXP-01; share EXP-02 | Minimal mock business object authority, scoped context (three briefs/two products/accounts), untrusted input, current grant/expiry/consume/revoke and version, native approval/trusted policy registration/evaluation and missing/disabled/hung policy, direct HTTP/default approval, nested/MCP/Code Mode/RPC/plugin, knowledge confirmation, effective credential/account and egress, secret rotation and host boundaries | Actual account service/auth protocol, selected credential custody, actual IPC/renderer and integrated business authorization; production policy lifecycle and negative tests |
| EXP-04 | Durable Content Pipeline & Publication Package | P1 / W3 | 1-02,1-05,2-04; supports 1-01,2-02/03/05 | 006,007,008,014,015,016,021,022,029,031; UB-03/05 | F-A/B/C/E; EXP-01/02/03 relevant evidence | Minimal temporary durable state; multi-brief/session identity, event loss/duplicates/snapshot race/reconnect, exact original-byte/held media retrieval and late adoption, typed artifacts/invalid facts, exact acceptance and AI provenance, crash/recovery, PKG-01–10 and RS-01–20 current (RS-11 Deferred, RS-13 optional), manual revision and synthetic export/restore faults; no unnecessary generation/replay | Selected persistence/asset storage, production state transitions, full Creative Workspace/Kanban, final export format/UI, integrated backup/restore and real OS lifecycle |
| EXP-05 | Authenticated Offline Access & Selective Collaboration | P1 / W3 | 1-06,1-03,2-04,1-05; supports 1-07,2-02 | 001,024,025,035,016,015; UB-01/02/04/05/08 | F-A/C/E; EXP-03 authority; EXP-04 package fixture | Minimal two-user/account/device simulation, mock authority, operation-sensitive offline and expiry, permission/revision semantics, selective payload inspection, partial sync/conflicts, revoked rights on reconnect, account switch/logout and late-result ownership, RS-21–23 and mixed RS-14; no credentials/history/cost leakage | Actual authentication/Sync Server, selected sync protocol, production conflict resolution, real cross-device behavior, integrated membership revocation and cost visibility; exact policy owner-approved before assertions |
| EXP-06 | Content Quality & Media Production | P1 / W2 Stage A, W3 Stage B | 2-05,2-04,1-04; supports 2-03,1-03 | 005,009,010,011,012,013,017,018,029,032; UB-07 | F-D/A/B/C; EXP-01 for native; scoped route admission/authority before billable tests | Stage A: early identity fidelity, Vietnamese typography, labels/text, reference adherence, actual generation/edit capability, protected-region preservation, AI reviewer reliability and caption grounding/Vietnamese quality; independent human-labeled fixtures, actual useful marketing output, resource/cost measures, compare alternate techniques if native fails. Stage B: expand promising candidates under approved parameters/budget; no mandatory exhaustive model benchmark | Integrated end-to-end production acceptance, selected provider/model regression, production manual editing/export fidelity, final operational and quality thresholds |

| EXP | Optional candidate applicability | Proposed evidence capture and stop/escalation criteria | Remaining Owner approvals |
|---|---|---|---|
| EXP-01 | SDK fallback supported public protocol if installed SDK incompatible; Lobster/Goal/Cron only if valuable, WSL only demonstrated need | Record installed versions, hashes/import/negotiation, method results, readiness/process identity, error traces. Stop on unsupported required baseline or unsafe install; report UB-06; no production installer needed | Environments/OS/CPU, install commands/packages, permitted local runtime access, required extension list |
| EXP-02 | Optional delegation/OAuth/helpers only if applicable; all required routes accounted for; disabled routes documented, not silently dropped | Record actual physical dispatch vs admission counts, bound proof per route, concurrency/unknown ledger and restart observations; stop uncovered/unbounded required route or over-cap, escalate gate; separate bounded experiment vs production claim | Authorized routes, credentials, pricing/bounds, budget scope/currency, concurrency/fault scenarios and any paid spend |
| EXP-03 | Custom RPC/MCP/Lobster/optional tools only if needed; no broadened sandbox/secrets | Capture guard registration/evaluation and blocked effects, stale/changed approvals, scope and redacted egress/credential identity; stop dependent side effects if policy missing/fail-open or unauthorized access | Test authority/permissions, allowed data, credentials/egress, security negative-test scope, fixture rules |
| EXP-04 | Lobster/Goal not mandatory; explicit schedules only if selected, Ask before re-admission | Preserve event/operation IDs, hashes/original bytes, exact accepted version/provenance, fault before/during/after dispatch/adoption/export; stop on data loss, wrong brief, duplicate effect, false Completed/export or liability reset | Synthetic fixtures, acceptance and operation/recovery policy, fault injection scope; no final schema/engine selected |
| EXP-05 | Mock sync semantics not production server; aggregate costs not default | Capture permissions, payload diff, conflict and partial availability, logout/re-login and denied access; stop on privacy leak/incorrect shared commit; offline immediate revocation not promised | Exact offline operation policy/expiry/duration, collaboration authority and conflict/ownership semantics, fixture permissions |
| EXP-06 | Shortlist promising providers and techniques only; optional OAuth/mask/deterministic/hybrid/local options qualified separately | Record exact fixtures/labels, model/route/config/prompt/output hashes, actual attempts, cost, latency, resource and human rework; reject every tested critical failure, report reviewer recall/precision/false acceptance/rejection. Stop unqualified route, budget/authority loss or critical defects; escalate if required quality infeasible | Fixture rights, sample size/repeats/weights/numeric thresholds, candidate shortlist, human labels, hardware, exact route/entitlement and benchmark budget |

Historical acceptance criteria remain by reference in §12.2 and source registries, including platform-specific and production-integrated obligations moved POST-ARCH. Optional criteria not exercised require explicit disposition with reason and do not become passes. No mock-only gate closure or architecture selection.

### 12.2. Historical PoC inventory and ownership of acceptance evidence

All criteria preserved in R1 §15, R2 §7, R3 §12, R4 §19, R5 §20, R6 §22; R6 additional criteria apply. The proposed primary experiment does not change historical priority. Cross-experiment evidence required where indicated above.

| PoC ID | Historical objective | Historical priority | Scope | Primary experiment | Supporting experiments |
| --- | --- | --- | --- | --- | --- |
| POC-R1-01 | External Gateway Client | Critical | Current | EXP-01 | 03/04 |
| POC-R1-02 | Multi-brief Session Mapping | Critical | Current | EXP-04 | 03 |
| POC-R1-03 | Business Context Isolation | Critical | Current | EXP-03 | 04/05/06 |
| POC-R1-04 | Sub-agent Delegation | Medium | Current | EXP-02 | 06 |
| POC-R1-05 | Persistence & Reconnect | Critical | Current | EXP-04 | 01/02/03/05 |
| POC-R1-06 | Runtime Security Boundary | Critical | Current | EXP-03 | 01/02/05 |
| POC-R1-07 | Knowledge Update Guard | High | Current | EXP-03 | 05 |
| POC-R2-01 | Extension Loading & Compatibility | High | Current | EXP-01 | 03 |
| POC-R2-02 | Side-effect Approval Enforcement | Critical | Current | EXP-03 | 02/04/05 |
| POC-R2-03 | Budget Enforcement | Critical | Current | EXP-02 | 03/04/06 |
| POC-R2-04 | Structured Business Artifacts | High | Current | EXP-04 | 05/06 |
| POC-R2-05 | Image Extension & Review | High | Current | EXP-06 | 02/04 |
| POC-R2-06 | Facebook Publishing Integration | Critical | Deferred | Deferred | None |

### 12.3. Evidence recording and approval boundaries

Before any experiment: Coordinator reviews G1; Owner approves specific execution scope, permitted routes/data/credentials, budget, environment, success/stop criteria and fixture policy. Then document actual commands/versions, raw dispatch counts, input/output and fault evidence (redacted), expected vs actual outcomes and exact failed cases. Record evidence at finding/route level; E3 only for executed tests and E4 only for integrated evidence. A successful experiment does not automatically upgrade unrelated historical findings. No gate closed by draft or approval. Do not introduce a selected architecture via test harness. Synthetic-only fixtures preferred early; external provider or real account tests require explicit authorization. Optional candidates (Lobster, Goal, Cron, OAuth) only tested if they add value/are in approved proposed scope; preserve all original criteria and mark not exercised with reason, not passed.

## 13. Final handoff

### Native reuse summary

High-value candidates: agent loop, Gateway wire/client, sessions and delegation, tool/provider integration, skills, vision and native image generation/edit/review, background media, approvals, artifact download, usage/events and selected recovery primitives. Native execution supplies most runtime mechanics, but not a marketing domain or exact production policy. Optional bundled llm-task, Lobster, Goal and Cron remain conditional; no Task Flow restoration. No evidence justifies rebuilding the runtime.

### Custom development summary

App-owned: accounts/workspaces, scoped knowledge and approved writes, backlog/history, brief lifecycle and UI, validated typed creative artifacts, exact acceptance, quality/budget policy and attempt accounting, original asset custody, durable package/export/recovery, manual edits, selective collaboration, secure provisioning/update and diagnostics. Targeted tools/plugins/hooks/RPC/integrations are candidates for missing runtime interfaces, not automatic separate services. Ordinary CRUD/UI work is known development; integration and architecture uncertainties deserve validation first.

### Remaining blockers

Hard Budget Validation Gate OPEN, all seven EP coverage incomplete. UB-01–08 unresolved. Conditional blockers include route terms/entitlement, native edit preservation, installed SDK and platform compatibility, local hardware/quality, supply-chain/weight licenses and optional Lobster safety. These are unresolved or conditional, not demonstrated absolute product impossibility. No Core fork blocker demonstrated. Direct Facebook publishing/remote analytics Deferred, scheduling optional and Ask if missed.

### Recommended PoC priorities

Wave 1 minimal runtime smoke EXP-01; Wave 2 viability EXP-02/03 and EXP-06 Stage A early quality screening (free fixture preparation from early on; separately bounded/authorized paid routes only); Wave 3 EXP-04/05 and EXP-06 Stage B for promising candidates. Approved grouping (GD-G1-02) is not six independent projects or permission to execute. PRE-ARCH and POST-ARCH obligations in §12 are distinct; no mock-only closure.

### Decisions requiring owner approval

- GD-G1-01–03 approved; Final Coordinator Review completed. Priority/impact and wave sequencing remain analytical judgments. Approve PoC Execution Plan separately; no authority to install or run tests yet.
- Approve test matrix (OS/CPU/minimum hardware), representative fixtures and permission/budget, model/provider candidate shortlist, numerical quality thresholds, repeats/weights and any paid tests; route-specific terms clearance.
- Specify authorized monetary scopes/currencies and semantics, handling unknown/unbounded route, exact operation authority offline/expiry/duration/logout/unlock/retention, permission and conflict/ownership semantics; no shared budget or aggregate reporting by default.
- Decide optional scheduling priority/UI and configurable catch-up only if needed; manual publication tracking/calendar remains undecided; OAuth/Lobster/Goal optional.
- Later, after validation, decide integration/stack/framework/storage/schema/export format/agent topology, credential custody/auth protocol, sync, package/installer/update/supervisor, license and project engineering workflow. None selected here.

### Research limitations

G1 synthesizes research records, not independent re-verification of the OpenClaw repository or provider documentation. No E3/E4, no package install, runtime tests, paid benchmarks, complete execution call graph, current live provider terms/prices, licensing audit or integrated target validation. Draft 0.1 used Library text for v1.2/R6 when raw materialization was unavailable; all seven exact Project Source files and Draft 0.1 were mounted and read directly for this consolidation. Historical evidence/source anchors and PoC criteria retained by reference, not duplicated verbatim; canonical records prevail. G1 IDs and grouping are approved; classification, priority, impact and responsibility assessments remain E0. Counts describe the approved analytical baseline; not a percentage of implementation progress or estimated effort. All production acceptance remains unresolved.

## 14. Review Corrections Resolution

| Correction | Disposition | Remaining review / limitation |
|---|---|---|
| RV-G1-01 | CAP-03-09 Optional Current; CAP-09-15 Undecided independently of Meta; scope counts §3 | Coordinator verified; manual tracking decision Pending |
| RV-G1-02 | Native evidence/readiness audit below; canonical RPC `agent` and `agent.wait`; reverse refs regenerated incl NFR | No runtime verification or new evidence; native support claims bounded to original sources |
| RV-G1-03 | §5.1 impact view for all 36 gaps; A/B/C/D, urgency, dependencies, PRE/POST and optional omission | E0 judgments; no new gate or selected architecture |
| RV-G1-04 | §12.1 three waves, EXP-06 A early screening and B expansion; isolated billable route restrictions | No benchmark or execution; parameters and budget Pending |
| RV-G1-05 | §12.1 six groups with PRE-ARCH/POST-ARCH, fixtures/dependencies/stop/evidence/approvals | No POST-ARCH obligation passed/waived; execution plan separate |

### 14.1. Native evidence/readiness audit

Reviewed all CAP and NFR rows with N or NC against canonical finding levels and verified scope, not merely E0 linkage. The following table records changes (including conservative removals); unchanged rows retain their bounded documented/inspected primitive only. Parent FR taxonomy unchanged.

| Row | Prior taxonomy/readiness | Corrected taxonomy/readiness | Native evidence / corrected scope |
|---|---|---|---|
| CAP-01-03 | N,C,D; C / NC,IH,VP | N,C,D; C / NC,IH,VP | R1-F09/F10; R5-F20 — Workspace separation documented E1; business company/membership E0; workspace is not authorization |
| CAP-01-07 | N,C,D; C / NC,IH,VP | N,C,D; C / NC,IH,VP | R5-F03/F04/F05/F06/F18 — Static RPC descriptors and chat/session/projection branches E2; marketing navigation/settings UX E0 |
| CAP-02-04 | N,T,D; C / NC,IH,VP,MU | N,T,D; C / NC,IH,VP,MU | R1-F05/F09; R2-F05/F15 — Native session history E1 and prompt merge E2; business channel history/retrieval E0 |
| CAP-02-05 | N,C,D; C / NC,IH,VP,MU | N,C,D; C / NC,IH,VP,MU | R1-F05/F09/F10; R2-F05 — Session persistence/workspace boundary E1 and context injection E2; user preferences and privacy policy E0 |
| CAP-03-01 | N,S,T,D; C / NC,IH,VP,MU | N,S,T,D; C / NC,IH,VP,MU | R2-F01/F02 — R2 §3.3 documented web research tool inventory E1; custom Tool Factory E2, skill guidance E1; actual research access/quality pending |
| CAP-04-04 | N,D; C / NC,IH,VP,MU | D; C / IH,VP,MU | R4-F13/F24 — Business lifecycle E0; no native business lifecycle demonstrated |
| CAP-04-05 | N,D; C / NC,IH,VP,MU | D; C / IH,VP,MU | R4-F13 — Business checkpoints/version history E0; runtime persistence not a business checkpoint |
| CAP-08-06 | N,S,T,D; C / NC,IH,VP,MU | N,S,T,D; C / NC,IH,VP,MU | R1-F03; R2-F01; R3-F18 — Native agent inference and skill guidance documented E1; caption review accuracy and business quality E0 |
| CAP-09-01 | N,T,D; C / NC,IH,VP,MU | T,D; C / IH,VP,MU | R4-F24; R5-F19 — Business package composition E0; native retrieval input separately CAP-09-07/10 |
| CAP-11-07 | N,C,P,D,L,Pending; C / NC,IH,VP,MU | N,C,P,D,L,Pending; C / NC,IH,VP,MU | R3-F04/F08/F11; R6-F12 — Model and image candidate/fallback resolution branches E2; no universal authorization enforcement |
| CAP-12-06 | N,P,I,D,L,Pending; C / NC,IH,VP,MU | P,I,D,L,Pending; C / IH,VP,MU | R3-F16; R6-F12/F13 — Root admission branch E2 is not monetary admission; no native hard monetary capability established |
| CAP-12-11 | N,C,D,Pending; C / NC,IH,VP | N,C,D,Pending; C / NC,IH,VP | R3-F17 — Documented local resource/concurrency controls E1; resource-efficiency assessment E0 |
| CAP-13-01 | N,D; C / NC,IH,VP,MU | N,D; C / NC,IH,VP,MU | R1-F03; R5-F04; R4-F19 — Agent loop documented E1 and chat send/abort schema E2; interactive business mode E0 |
| CAP-13-02 | N,P,D; C / NC,IH,VP,MU | N,P,D; C / NC,IH,VP,MU | R1-F03; R4-F14/F19 — Agent execution E1 and native approval store/verdict branches E2; semi-auto business mode E0 |
| CAP-13-03 | N,P,D,Pending; C / NC,IH,VP,MU | N,P,D,Pending; C / NC,IH,VP,MU | R1-F03; R2-F09; R4-F15/F19 — Agent execution E1 and selected tool approval branches E2; explicit Full-auto grant and business enforcement E0 |
| CAP-13-04 | N,D; C / NC,IH,VP,MU | D; C / IH,VP,MU | R4-F13 — Business checkpoint/auto-save E0; runtime persistence not proof of business checkpoint |
| CAP-13-07 | N,D,L,Pending; C / NC,IH,VP,MU | D,L,Pending; C / IH,VP,MU | R4-F20/F22 — Business retry/reconciliation E0; no native safe business retry guarantee |
| NFR-05 | N/C/I/D/L; VP,MU,NC | N/C/I/D/L; VP,MU,NC | R2-F10; R3-F16/F17; R4-F22; R6-F12/F13 — Native usage estimates/resource controls E1 and root admission E2; no monetary gate proof |
| NFR-07 | N/C/D; VP,MU,NC | N/C/D; VP,MU,NC | R1-F12/F14; R4-F01; R5-F02/F11/F22; R6-F22 — Public client exports and custom RPC contracts E2; removal/update docs E1; no migration proof |

### 14.2. Registry validation and remaining limitations

Executed local documentary validation script; checks passed:

- CAP IDs unique and identical to Draft 0.1 (139)
- GAP IDs unique and identical to Draft 0.1 (36)
- NFR IDs unique (12)
- 16 FR IDs and canonical R6 parent taxonomy unchanged
- CAP counts by FR match parent table
- Scope distribution C=130, O=4, U=2, Df=3
- FR-09/13/16 Partially Deferred
- CAP/NFR gap links valid and all gaps linked
- 125 historical finding IDs and levels match R1–R6
- Evidence distribution E0=39 E1=38 E2=48 E3/E4=0
- All direct CAP/NFR/GAP finding references resolve
- All N/NC rows retain E1/E2 direct reference
- Finding forward/reverse joins match for CAP/NFR/GAP
- 59 risks match canonical R6 ID/name/severity/scope
- 58 OPEN, R2-12 Deferred not Resolved
- Gap risk references resolve and reverse links match
- 13 PoC IDs/priority/scope preserved; 12 Current 1 Deferred
- Gap PoC links resolve and risk-to-PoC union matches
- 36 architecture impact rows, six PRE/POST and six evidence/approval rows
- EP/PKG/RS/UB registry IDs retained
- All 12 Current historical PoCs assigned primary EXP; Deferred excluded
- Canonical agent.wait naming
- Markdown table column counts consistent
- Seven Project Sources unchanged

No changes to source documents or historical levels/severities; risk scope copied exactly from R6 §21 rather than paraphrasing mixed-scope ordering. Direct NFR reverse links added to the existing finding view for auditability. G1 analysis remains E0, not added to historical findings. This is documentary consistency checking, not source-code or runtime proof. Final Coordinator Review accepted this analytical baseline and RV-G1-01–05. Experiment execution scope and applicability remain subject to separate PoC plan approval.

**G1 CHECKPOINT APPROVED.** `07_CAPABILITY_GAP_ANALYSIS.md` v1.0 is the accepted analytical baseline. Next phase: P0 — PoC Execution Planning. Project Knowledge unchanged. PoC Execution Plan not approved/not started; zero executed PoCs. Architecture Approval not granted; no stack selection, Technical Roadmap or implementation.

