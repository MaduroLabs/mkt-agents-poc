# R3 — OpenClaw AI & Multimodal Capabilities

## 1. Document Metadata & Research Status

| Field | Value |
|---|---|
| Document | `03_R3_AI_MULTIMODAL.md` |
| Document version | 1.0-rc.1 (owner decisions consolidated) |
| Project | MKT Agents |
| Research area | R3/6 — AI & Multimodal Capabilities |
| Research date | 2026-11-27 |
| Product baseline | PRD v0.1 — Approved |
| Project Knowledge | `00_PROJECT_KNOWLEDGE.md` v1.0 |
| OpenClaw baseline | `2026.11.10` |
| Release tag | `v2026.11.10` |
| Resolved release commit | `6ea542fd97e2876aa4c871ccc494ed5419a03c5c` |
| Previous checkpoints | R1/R2 — Approved |
| Owner decisions | RD-R3-01–07 — Approved, bounded scope |
| Current status | Corrections consolidated; pending Project Coordinator final review / checkpoint closure |
| Architecture / Technology Approval | Not granted (OpenClaw runtime decision inherited) |
| Benchmark / PoC / Implementation | Not started / Not approved for execution |
| Next research area | R4 — Workflow Orchestration & Durability (not started) |

**Authority:** Research record, not ADR, Technical Design, Implementation Specification or an approved benchmark execution plan. Does not modify PRD v0.1. Owner approval of research decisions is not checkpoint closure or architecture approval.

**Provenance:** Consolidated from the R3 research report, the three Project Sources, and the owner's RD-R3-01–07 / RV-R3-01–05 review. All 26 pinned source anchors were re-fetched at the immutable commit during consolidation; section 13 records the GitHub-reported blob IDs and bounded inspection scope. Official documentation observations are inherited from the original R3 report unless explicitly stated otherwise; living documentation was not independently re-fetched in this consolidation. No paid calls, model tests or runtime execution performed.

## 2. Executive Summary

- OpenClaw provides multiple model/provider/runtime primitives. Model discovery, declared capabilities, effective physical route, credential ownership, authorization, readiness and measured quality are different facts. [R3-F01–05]
- Native vision has both a native image-context branch and a delegated vision inference branch. Their authentication, fallback and usage semantics differ. [R3-F06]
- Native `image_generate` supports generation, reference-based editing, capability negotiation, task identity and review delivery. Prefer evaluating it before proposing custom media infrastructure. Dedicated mask is absent from the inspected shared schema/request and OpenAI adapter; actual region preservation is unverified. [R3-F07–10]
- OpenAI's pinned image provider contains both direct Images API and Codex Responses transport branches, with separate auth selection and internal Responses model retries. Source existence does not establish account entitlement, quota, billing or public distribution permission. [R3-F11/12]
- ComfyUI is a bundled workflow integration candidate; the inspected adapter exposes at most one reference and one output, without dynamic size/aspect/resolution overrides. It does not expose all possible ComfyUI inputs. [R3-F13]
- `llm-task` uses an isolated runtime completion with model/profile authority checks, advisory output controls, usage finalization and subsequent JSON/schema validation. Structured success does not establish business correctness. [R3-F14]
- Background completion can wake the requester with generated assets and instructions to review/retry/regenerate. Delivery retry is not generation retry. [R3-F15]
- Comprehensive Hard Budget Enforcement remains an OPEN Architecture Validation Gate. No universal monetary pre-dispatch hook or complete execution coverage has been established. [R3-F16; R2-F11]
- Hardware requirements, Vietnamese caption quality, packaging fidelity, typography and reviewer accuracy remain empirical questions. Owner approved evaluation methodology and critical failure gates, not benchmark numbers or providers. [R3-F17/18; RD-R3-04]

| Area | Research assessment | Remaining verification |
|---|---|---|
| LLM providers | Native/configuration candidates | Effective route, auth, policy, quality |
| Vision | Two source-verified branches | Image token usage, egress, accuracy |
| Generation/edit | Native branch verified | Model/provider limits, mask, quality |
| OAuth | Source route verified | Account eligibility, quota, terms, distribution |
| Local inference | Native/compatible candidates | RAM/VRAM, latency, offline/egress, licenses |
| Structured artifacts | Native/extension candidates | Runtime caps, schema/business correctness |
| Cost | Partial primitives | All seven paths and nested dispatches; mandatory gate |
| Durability | Detached task/completion branches | R4; no end-to-end recovery proof |

## 3. Research Baseline & Evidence Policy

### 3.1. Inherited product boundaries

PRD v0.1 remains authoritative: content/media production, static images first, Facebook Page first, local-first desktop Windows/macOS/Ubuntu, Local AI + Cloud AI, user-owned credentials, per-brief/stage model flexibility where feasible, scoped knowledge, private working history, approval, versioned assets and cost limits. Video and other publishing platforms remain outside initial scope.

- OpenClaw remains the approved Agent Runtime; Forma Core remains paused for this use case.
- No mandatory separate agent/service/runtime per execution path; no fixed agent count.
- No automatic paid/cloud fallback beyond granted permission; local-only means actual egress restriction, not a provider label.
- Model choice follows benchmark evidence, not model size, popularity or advertised capability.
- Business workflow state remains separate from runtime sessions/tasks (R1-F08); approved artifact identity and authorization remain separate from model output and tool delivery (R2-F09/12/14).
- Preserve R1-F01–14, R2-F01–17 and their evidence levels. R3 supplements, never silently promotes inherited findings.

### 3.2. Evidence levels and statement types

| Level | Definition |
|---|---|
| E0 | Technical hypothesis, gap assessment or proposal not directly verified for MKT Agents |
| E1 | Official documentation verified; living docs not proof of pinned behavior |
| E2 | Version-pinned source verified at identified tag/commit, limited to inspected contract/branch |
| E3 | Executed Proof of Concept with verification evidence |
| E4 | Integrated environment verification with evidence |

FACT = technical claim bounded by evidence; HYPOTHESIS = inference/gap; PROPOSAL = candidate requiring validation/approval; APPROVED DECISION = explicit owner approval limited to scope. Evidence is not approval. Source on `main`/upstream `master` is not E2 for OpenClaw baseline.

| Verified Scope dimension | Meaning | Not established by it |
|---|---|---|
| API contract existence | Declared types/methods/parameters | Actual registration or behavior |
| Implementation branch | Inspected source conditions and calls | Universal reachability |
| Execution coverage | Traced specified caller paths/boundaries | All unknown/alternate paths |
| Published SDK availability | Published package import/export and usability | Not proven by source alone |
| Runtime verification | Executed tests (E3) | Production readiness |
| Production verification | Integrated environment (E4) | Universal provider support |

### 3.3. Capability taxonomy and references

N = Native; C = Configuration; S = Skill; T = Tool; P = Plugin; I = Integration; D = Custom Development; L = Limitation; Pending = insufficient evidence (not synonymous with unsupported). N may represent a component only, not full FR fulfillment.

Cross-reference notation SC01 = SC-R3-01, D01 = D-R3-01 within this document; explicit R1/R2 IDs refer to the prior registries. Section 13 is the canonical source mapping. All gaps and integration proposals remain E0 even when motivated by E2 evidence.

## 4. Technical Findings

### 4.1. Model provider architecture and capability discovery — R3-F01 (FACT, E2)

SC01 lines 268–480: catalog construction/merge includes bundled, manifest, configured and discovered rows; runtime discovery and account-discovered sets affect visibility. SC02 lines 11–55 defines route/capability metadata.

| Metadata | Relevance |
|---|---|
| `provider`, `id`, `alias` | Logical model selection |
| `nativeRuntime` | Native catalog owner; not physical provider or transferable readiness |
| `api`, `baseUrl` | Transport/route provenance |
| `input`, `inference` | Declared modality/inference support; not authorization or readiness |
| `contextWindow`, `contextTokens` | Context capacity |
| `parameterCount`, `family` | Model description, not quality score |
| `reasoning`, `thinkingLevelMap` | Reasoning controls |
| `compat`, `mediaInput` | Compatibility and media input constraints |
| `status`, `statusReason` | Catalog state |

Logical view (not universal call graph): brief/stage requirements → selection/model ref → runtime + physical route + credential → provider dispatch → result/usage/error. Aliases and provider names do not uniquely establish billing or data destination.

E0 implication: distinguish Discovered, Compatible, Authorized and Quality-validated. Actual readiness and capacity are separate runtime observations. Catalog discovery may itself contact external services; assess network authorization independently. [D01; POC-R1-06, R2-01/03]

### 4.2. Local LLM integration — R3-F02 (FACT, E2 bounded to Ollama integration)

| Interface | Evidence / assessment | Gap |
|---|---|---|
| Ollama bundled provider | SC22: discovery/configured cloud branches, E2 | Installed package, actual model execution |
| Ollama native `/api/chat` | D07/D21, E1 | Adapter forwarding, usage and model/tool compatibility |
| Ollama OpenAI-compatible API | Alternative interface, E1 documentation | Not assumed identical to native route |
| llama.cpp provider plugin | D08, E1 as reported | Exact plugin/package availability at pin |
| External `llama-server` | D22/23, E1 as reported | OpenClaw compatible-interface setup, chat templates, multimodal/tool behavior |

Ollama API reports token counts and timing; supports structured output on applicable local routes. llama.cpp provides GGUF inference, offloading and compatible server capabilities depending on model/template/build. No benchmark shows either is sufficient for MKT Agents. [D19–23]

SC22 lines 217–267 and 352–381 include cloud-model selection/discovery. `ollama` or a loopback URL does not establish local-only execution. Confirm actual local model, cloud configuration and egress. Offline tests must include no network, missing model and provider failure without cloud fallback.

| Criterion | Ollama | llama.cpp |
|---|---|---|
| Setup | Managed model/runtime abstraction | Lower-level build/server/model configuration |
| Model management | Built-in management | Explicit model artifacts |
| Resource control | Runtime settings | Fine-grained server/offload settings |
| Agent/vision/JSON compatibility | Model/adapter dependent | Model/template/adapter dependent |
| Marketing quality | Not tested | Not tested |

No local runtime selected; do not assume need to support both in initial release. POC-R1-04, R1-06, R2-03.

### 4.3. Cloud LLM, authentication and BYOK — R3-F03 (FACT, E1)

Cloud provider and custom compatible interfaces are documented (D01/D06). Example families include OpenAI, Anthropic, Google and OpenRouter; no final provider registry. A model ID may map to multiple transports and credential types.

| Auth category | Ownership | Billing relationship |
|---|---|---|
| API key | User/API organization | API usage billing |
| OAuth | User/workspace | Entitlement, allowance, credits or applicable billing |
| Local marker/credential | Local runtime | Not evidence of cloud billing or local-only execution |
| Router credential | User/organization | Router/upstream billing contract |
| Enterprise credentials | Organization | Contract/permissions |

Do not sync secrets, expose them to prompts, share credentials across users or infer permission to send private assets from possession of a valid key. Effective provider, endpoint, runtime, auth profile and data scope must be considered before dispatch. OAuth is candidate, not approved auth mechanism. [R1-F10/11; R2-F05/11; RD-R3-02]

### 4.4. Main agent selection, overrides and fallback — R3-F04 (FACT, E2)

| Surface | Source | Verified scope |
|---|---|---|
| Agent defaults / persisted selection | SC03 | Model selection helpers |
| `before_model_resolve` | R2-F06 / SC-R2-03/04 | Override contract and merge, not all callers |
| Fallback candidate resolution | SC04 364–409 | Requested, override/configured fallbacks, optional configured primary |
| Fallback execution | SC05 158–204, 261 onward | Operator policy filtering where present, auth/runtime/rate-limit preparation |
| Embedded orchestration | SC06 239–259, 329–487, 655–672 | Model admission, CLI branch, prepared loop and usage merge |
| Initial operator policy | SC06A 27–56 | Conditional model check; pinned native sessions attest later |

`fallbacksOverride` supplied (including empty) replaces configured fallback chain in the inspected resolver; absence allows configured fallbacks and configured primary. Ordinary model allowlist alone is not a blanket restriction on configured fallback candidates. Operator model policy is a separate restriction when present. D02 describes auth rotation/cooldown; exact retry ceilings and physical dispatch coverage are not established.

Do not interpret admission as monetary admission. Source-level operator authorization is not equivalent to scoped business authorization or proof of per-request upper bounds. No universal harness routing conclusion. SC19 hook metadata/type surface does not include `before_model_request`; this narrows baseline evidence for R2-F08, not proof of absence of other request controls.

E0 candidate stage selection: weekly planning / product reasoning / creative planning / prompt generation / reference vision / generation / editing / review / Vietnamese caption / artifact submission. One model may handle several stages; no model count or agent topology selected. Economy, Quality, Custom remain product profile candidates. [POC-R1-02/04, R2-03]

### 4.5. Sub-agent model execution — R3-F05 (FACT, E2)

SC03 lines 174–241 resolves explicit/configured child model before inherited model or runtime default, subject to helper parameters. SC07 lines 390–444 builds spawn args and requester context. Documentation D03 describes isolated/fork context modes and child execution reporting; ACP differs (source rejects fork/lightContext for ACP in inspected branch).

| Dimension | Assessment |
|---|---|
| Model/provider | May differ from parent |
| Context | Isolated or fork; not automatic full parent history |
| Auth | Effective child profile precedence still needs trace |
| Scope | Child does not gain authorization from model-supplied IDs |
| Cost | Attribute child attempts to originating brief, preserve child identity |
| Parallelism | Native primitives; benefit unmeasured |
| External harness | Separate trace if included in product scope |

Validate child calls to vision, image tools, isolated tasks and further delegation; no assumption that parent reservation covers unknown child spend. [POC-R1-03/04; POC-R2-03]

### 4.6. Vision model execution — R3-F06 (FACT, E2)

SC08 lines 293–385, 486–539: source authority checks, image input validation and two routes. SC09 lines 133–253: separate delegated fallback, operator binding and provider describe calls. SC10 and SC04 lines 135–194: image candidate selection and policy filtering.

| Dimension | Native vision | Delegated vision |
|---|---|---|
| Selection | Current model supports vision | `imageModel`/override or derived image candidate |
| Execution | Sanitized image blocks in tool result for later main inference | `runImagePrompt` → `runWithImageModelFallback` → `describeImage(s)` |
| Auth | Main model inference route | Separate provider/auth resolution |
| Context | Main inference receives retained images | Prompt + images; no assumption of full transcript |
| Fallback | Main model execution rules | Configured image candidates may remain after requested override |
| Output | Image content blocks | Text result |
| Cost | Image input usage in later inference | Additional inference/attempts; usage exposure pending |

The native branch is not necessarily a separate provider call by the tool. Private model context is not a guarantee that images remain on-device. Explicit vision override does not by itself clear configured image fallbacks (SC04 182–194). Operator policy checks are inspected, not universal policy coverage.

Product evaluation: layout/hierarchy, colors, text and font characteristics, product shape/label, reference element selection, generated-image comparison, multi-image consistency and Vietnamese OCR. Reviewer confidence is not evidence of accuracy. Test defect recall and critical false acceptance with human labels. [POC-R2-05/03; R1-02]

### 4.7. Native image generation — R3-F07 (FACT, E2)

SC11 matches R2-F14 source; SC12/13/14 trace tool → task preparation → capability candidate runtime → provider dispatch → output persistence and completion. No approved topology implied.

| Surface | Verified contract/branch |
|---|---|
| `prompt`, `model` | Instruction and model override |
| `image`, `images` | Reference inputs; shared maximum 16 |
| `count` | Shared maximum 4; provider may be lower |
| `size`, `aspectRatio`, `resolution` | Provider/model-dependent geometry |
| `quality`, `outputFormat`, `background` | Provider-dependent options |
| `deliveryMode="review"` | Held candidate path |
| `review`, `deliver`, `supersede` | Candidate actions |
| Reference SHA-256 and request key | Source branch, not universal idempotency |
| Duplicate guard | Invocation verified, scope/recovery pending |

Inspected chain: `image_generate` → `prepareMediaGenerationTask` → resolve capability model/provider, load references and validate inputs → build request key / duplicate guard → execute task → `generateImage` → `runMediaGenerationCandidates` → `provider.generateImage` → persist output → completion/review.

SC12 lines 114–220: geometry and unsupported output options can be normalized or ignored with metadata, rather than always rejected. Empty results/buffers are rejected. Verify actual dimensions, format and ignored overrides against approved Creative Plan. Provider capability metadata is not a quality guarantee.

### 4.8. Image candidate fallback — R3-F08 (FACT, E2)

SC13 lines 65–119, 237–265, 312–340: valid explicit image model override yields only that outer candidate; invalid override errors. Without override, configured primary/fallbacks are resolved; auto-provider discovery may append configured providers (`autoProviderFallback` defaults true at runtime if unspecified). Candidate failures may lead to next candidate; exhaustion raises failure.

SC14 lines 219–264 resolves explicit model config; SC11 lines 591–610 passes `autoProviderFallback: explicitModelConfig ? false : undefined` to image runtime. This disables automatic expansion in that inspected tool branch when explicit model config exists, not necessarily configured fallback or provider-internal retries. Explicit tool model override controls the outer chain, not every auth decision, hidden model choice or request.

| Scenario | Required validation |
|---|---|
| Explicit model override | Only authorized outer route |
| Explicit image config | No unauthorized configured/automatic candidate |
| Implicit provider discovery | Cannot expand beyond granted route |
| Candidate failure | Charge/uncertainty retained, re-admission before next billable attempt |
| Internal retry | Independently bounded/admitted |

### 4.9. Editing, references and mask — R3-F09 (FACT, E2 bounded shared tool/adapter)

SC11 lines 399–499 and SC12 lines 77–177 use edit capabilities when input images exist, with model-specific reference limits. Native reference editing is not equivalent to mask-based inpainting. Inspected shared tool schema and runtime provider request lack dedicated mask; SC15 direct multipart branch does not forward a dedicated mask field. OpenAI Images API documents mask input (D11, E1). No assertion that all possible provider extensions lack masks.

| Task | Assessment |
|---|---|
| Background/style/layout editing | Reference-based candidate |
| Product identity preservation | Not tested |
| Multiple references | Provider-dependent |
| Dedicated mask | Gap in inspected common contract and OpenAI adapter |
| Localized change | Quality and region preservation unverified |
| Protected pixels | Not guaranteed by generative editing, including mask-based editing |
| Deterministic editing/compositing | Candidate for exact preservation; no engine selected |

Do not infer need for custom tool or rendering engine until approved requirements and benchmark demonstrate a gap. [RD-R3-03; POC-R2-05]

### 4.10. OpenAI Images API — R3-F10 (FACT, E2)

SC15 lines 606–813 implements direct route with configured endpoint and API key/appropriate endpoint auth, JSON for generation and multipart for editing. Uses `/images/generations` or `/images/edits` for standard direct route, with Azure-specific branch. Reference buffers, output options and size normalization are provider-specific. Response usage, when present, is preserved in metadata (lines 769–803).

D11 documents Images API and image-generation tool in Responses API. Do not equate them for context, parameters, auth or billing. GPT Image family is a candidate for product conditioning, instruction editing and text rendering; documented capabilities/limitations are not evidence of exact Vietnamese typography, logo or packaging preservation. [D11/D13]

### 4.11. OpenAI ChatGPT/Codex OAuth — R3-F11 (FACT, E2 branch), R3-F12 (FACT, E1 entitlement distinction)

SC15 lines 425–580: Codex Responses transport uses `/responses`, SSE, prompt plus encoded reference images, image-generation tool, Responses model distinct from requested image model. Multiple images loop per `count`. HTTP 400 with matching model-unavailable error can shift to another Responses model; internal retry is distinct from outer image-provider fallback.

SC15 lines 606–673: endpoint/config/profile determine direct or subscription auth branch. Some selection branches can choose API-key auth when both mechanisms exist. This is not proof that every OAuth error automatically falls back to paid API. Pinning an image model ID alone does not ensure OAuth-only operation or a particular Responses model.

| Dimension | Direct Images API | Codex Responses image branch |
|---|---|---|
| Transport | Images generations/edits | Responses image tool |
| Credential | API key/applicable endpoint credential | Subscription auth branch, effective profile must be verified |
| Model | Image model | Image model + Responses model |
| Count | Provider request semantics | Per-image request loop in inspected source |
| Retry | Provider-specific, pending full trace | Internal Responses model retry verified |
| Usage | Optional usage metadata | Nested response metadata; quota attribution pending |
| Billing | API usage pricing | Account entitlement/credits/quota, actual eligibility pending |

D14–18 distinguish ChatGPT subscription, API billing and supported external integration. Subscription is not automatically free API credit, unlimited generation or blanket permission for external automation. A separately granted credit benefit does not merge billing systems. Source route existence is not a sanctioned product distribution contract.

Required checks: account/plan eligibility, entitlement, quota/reset, credit consumption, billing relationship, supported integration, automation permissions, terms, user-owned OAuth lifecycle, effective credential/route and open-source distribution. No shared tokens, resale of account access, rate-limit bypass or assumed token redistribution. Terms must be interpreted with permitted integration documentation; no browser scraping workaround proposed.

No OAuth-dependent product commitment. R6 owns distribution/terms review; POC-R2-03/05 owns authorized live route validation only after budget approval.

### 4.12. Local image generation — R3-F13 (FACT, E2)

SC16 lines 91–126 registers Comfy image provider and `runComfyWorkflow`; generate/edit enabled, maximum one output and one reference; dynamic size/aspect/resolution overrides not supported in inspected adapter. Output assets, model and metadata returned.

| Capability | Assessment |
|---|---|
| Text-to-image / image-to-image | Native workflow candidate |
| Inpainting/mask | Workflow-level candidate; native adapter exposure unverified |
| Multi-reference | Native inspected adapter limit one; product may need more |
| Geometry | Workflow controlled; shared overrides not supported |
| Style consistency / LoRA / upscale | Candidate workflows, no quality claim |
| Local/cloud | Documented Comfy modes (D09/D24); actual egress and billing pending |

ComfyUI API/workflow flexibility does not imply native adapter exposes every node/input. Custom/partner nodes may contact cloud even through local endpoint. Review licenses for weights, nodes, workflow assets and redistribution. Benchmark actual local memory, latency and reference fidelity before provider choice. [POC-R2-05/03, POC-R1-04/06; R6]

### 4.13. Structured output & isolated task — R3-F14 (FACT, E2)

| Mechanism | Evidence / limitation |
|---|---|
| Prompt JSON | Guidance only |
| Typed submission tool | Argument schema; business/authorization checks still needed |
| OpenAI constrained output | Documented supported model/route/schema subset (D12, E1) |
| Ollama `format` | Documented JSON/schema (D19/D21, E1); adapter forwarding pending |
| llama.cpp grammar/schema | Documented server capabilities (D22, E1); template/adapter dependent |
| `llm-task` | Pinned parse and validation branch (SC17, E2) |

SC17 lines 28–145 resolves request/plugin defaults, target model and auth profile; sends one fresh user prompt plus system prompt to `api.runtime.llm.complete` with `execution.mode="isolated-agent-runtime"`. Lines 147–172 parse JSON and validate schema, then return JSON/provider/model. Invalid structure after inference is an error, not evidence of no charge.

SC18 contract: `maxTokens`, `temperature`, isolated `outputSchema` are advisory; some runtime owners may ignore them. Isolated mode does not accept direct `requiredAuthMode`/`responseFormat` (SC24 63–76); no supplied tools does not guarantee zero runtime-owned helpers. Exact auth override requires granted policy.

SC23 lines 161–294 verifies completion permission, operator model authorization, plugin model/override policy, profile conflict checks and separate profile-override authorization. SC24 lines 100–212 verifies fresh prompt, timeout/error mapping and forwarding to isolated completion owner; actual owner dispatch/harness retry remains pending.

SC25 lines 52–153 normalizes usage, preserves explicit reported cost or estimates where supported and emits diagnostic `model.usage` when conditions hold. SC23 finalizes isolated usage with audit caller/purpose/session if available. `llm-task` result does not directly expose all usage; diagnostic correlation and failed calls must be verified. Missing usage is not zero.

Separate structural validity, business validity and authorization. Content Brief, Creative Plan, Image Review and Caption Draft may be structurally valid yet contain wrong facts or assets. Compare typed submission vs isolated inference vs supported constrained output; no final schema selected. [R2-F12; POC-R2-04/03]

### 4.14. Background completion — R3-F15 (FACT, E2)

SC14 lines 280–396: source-current assertion and task creation; detached scheduling and review requiring durable chat session. SC20 lines 73–74, 126–155, 386–514: completion handoff retry, queue ownership, blocked result retention, detached transcript lock. Inspected handoff timeout is 120,000 ms before queue ownership; retry delay schedule is 250/500/1000/2000 ms; do not interpret as a universal end-to-end timeout or generation retry ceiling.

SC21 lines 407–545: requester/session lifecycle binding, source-current/superseded checks, produced image attachment loading, task-completion event and `deliverSubagentAnnouncement`. Completion instructions can request review, deliver/supersede, regenerate or recover from failure. Actual later model selection, dispatch and authorization need trace. Held review candidate is not human business approval.

| Operation | Cost/durability distinction |
|---|---|
| Producer dispatch | Potential image provider spend |
| Completion handoff/retry | Delivery path; not necessarily new generation |
| Completion wake inference | Potential additional LLM/vision spend |
| Regeneration/edit | New potentially billable operations |
| Cancellation/supersede | Does not imply charge reversed |

Validate producer/consumer identities, revocation, duplicate protection and budget re-admission at actual side effect. R4 owns restart/recovery, no universal exactly-once guarantee from source idempotency keys. [POC-R1-05, R2-03/05]

### 4.15. Cost/resource/quality implications — R3-F16–18

R3-F16 (HYPOTHESIS, E0): comprehensive hard monetary admission is unproven across EP-01–07; section 7 defines gate scope. R3-F17 (FACT, E1): local runtime resource controls documented; actual hardware requirements and concurrency are not verified. R3-F18 (PROPOSAL, E0): evaluate hybrid composition and deterministic validation/typography alongside native generation; no technology selection. Details in sections 7 and 12.

## 5. Provider Execution Path Matrix

RD-R3-01 approves this seven-path inventory and current evidence scope, not seven separate agents/services/runtimes. Tables share the same IDs; EP-03 native/delegated and EP-04/05 direct/OAuth/local branches must be tested individually. Coverage is partial E2, not a complete call graph.

### 5.1. Model selection, authentication, fallback and context

| ID / Path | Model selection and provider override | Authentication | Fallback / retry | Context inheritance |
|---|---|---|---|---|
| EP-01 Main Agent LLM | Global/agent/session selection; run hook override contract | Effective agent/provider profile | Configured/override candidates, auth rotation; harness-specific attempts | Session, prompt, workspace, tools |
| EP-02 Sub-agent LLM | Explicit spawn model, child config, inherited model/default | Child effective runtime profile; precedence pending | Child chain; nested calls separately evaluated | Isolated/fork, requester context; scope not implicit |
| EP-03 Vision Model | Native current model or delegated `imageModel`/override | Main route or separate vision auth | Main chain or delegated image fallbacks; override may retain fallbacks | Native image blocks or delegated prompt + images |
| EP-04 Image Generation | `mediaModels.image`, tool model, capability registry | Provider-specific direct/OAuth/local route | Explicit override locks outer list; implicit expansion and internal retry possible | Prompt + authorized references |
| EP-05 Image Editing | Shared capability selection; edit mode for references | Provider-specific auth | Candidate edit capability; skip unsupported candidate; internal retry | Prompt + source/reference images |
| EP-06 Isolated LLM Task | Request/plugin default/target agent, policy-checked override | Explicit/host-preferred profile under separate policy | Runtime owner specific; no general main-chain assumption | Fresh user prompt, system prompt, structured input |
| EP-07 Background Completion | Producer already selected; subsequent requester run may resolve model anew | Producer auth distinct from consumer inference | Handoff retry, wake, potential new inference/generation | Requester binding, internal event, produced assets |

### 5.2. Authorization, usage and cost

| ID | Local/cloud authorization | Usage attribution primitives | Cost estimation |
|---|---|---|---|
| EP-01 | Conditional operator model policy; business data/egress separate | Agent/session/run/model usage | Text/cache/reasoning/image tokens, tool charges |
| EP-02 | Child model and scope separately validated | Child run/session, parent correlation required | All child attempts and completion |
| EP-03 | Operator binding on delegated route; native images follow main route | Main image input or delegated provider metrics; delegated tool result mainly text | Input resolution/tokens, text output, fallback |
| EP-04 | Tool policy if reached; actual provider credential/egress unresolved | Task, provider/model, count, metadata; optional OpenAI usage | Quality, resolution, count, input/output units, provider pricing |
| EP-05 | Asset permission and provider route authorization | Reference hashes, task/model, revision candidate | Input/output images, edit/processing units |
| EP-06 | Plugin/host/operator model and auth profile policy | Usage finalization, audit caller/purpose/session where available | Tokens; advisory maxTokens not proven cap |
| EP-07 | Source/requester authority checks; revalidate subsequent route | Producer task, completion event and later run correlation pending | Producer + completion LLM/vision + further attempts |

All costs require attribution to the correct user/brief/product/Page/time, preserving task/run/attempt/provider and effective credential identities without leaking secrets. Native IDs are primitives, not proof of full business attribution. Unknown charges remain unknown.

### 5.3. Admission, failure semantics, gaps and validation

| ID | Pre-dispatch admission observed | Hard-budget status | Failure semantics | Remaining gap / PoC |
|---|---|---|---|---|
| EP-01 | Initial operator model check, candidate filtering, run admission | Not demonstrated | Failover, timeout/cancel, terminal error | Every inference/CLI/harness dispatch and retry; R2-03 |
| EP-02 | Spawn context/authority and model selection branch | Not demonstrated | Spawn reject, child failure, timeout, handoff | Atomic child reservations, nested calls; R1-04/R2-03 |
| EP-03 | Source guard, delegated model policy and candidate binding | Not demonstrated | Invalid image, no model, candidate error | Both native input and delegated charge bounds; R2-05/03 |
| EP-04 | Applicable tool policy, source-current task admission | Not demonstrated | Provider failure, empty output, ignored override, unknown charge | Automatic candidate expansion and nested requests; R2-05/03 |
| EP-05 | Reference loading, capability checks, task admission | Not demonstrated | Unsupported edit, invalid output, ambiguous charge | Mask/fidelity and retry billing; R2-05/03 |
| EP-06 | Completion permission/model/profile checks | Not demonstrated; advisory limits | Authorization error, unsupported runtime, timeout, invalid JSON/schema | Actual owner dispatch, cap, failed usage; R2-04/03 |
| EP-07 | Source-current and requester binding/custody | Not demonstrated | Pending/queued/blocked/delivered/permanent failure | Re-admission, restart and reconciliation; R1-05/R2-03/05 |

### 5.4. Source evidence and verified scope

| ID | Source | Verified Scope | Remaining Verification |
|---|---|---|---|
| EP-01 | SC03–06, SC06A, SC19, R2-F06–08 | Candidate/model admission and orchestration branches | Final network dispatch, all harnesses, usage coverage |
| EP-02 | SC03/07 | Model resolution and spawn args/context | Child runtime/auth/fallback, nested costs |
| EP-03 | SC04/08–10 | Native/delegated routes and vision candidate checks | Actual auth, quality, egress and usage |
| EP-04 | SC11–15/16 | Tool, task, image dispatch, provider branches | Provider runtime, internal retry, charge evidence |
| EP-05 | SC11–16 | Edit/ref checks and provider limits | Mask, fidelity, actual costs |
| EP-06 | SC17/18/23–25 | Isolated contract, authority, usage/validation branches | Actual owner and all dispatch/retry/caps |
| EP-07 | SC14/20/21 | Detach, custody, requester handoff and retry | Subsequent LLM call graph, recovery/authorization |

### 5.5. Non-equivalent controls

| Control | Main LLM | Delegated vision | Image generate/edit | Isolated task |
|---|---|---|---|---|
| Main model hook | Contract exists | Coverage pending | Separate resolver | Coverage pending |
| Explicit override | Own fallback mechanism | Can retain image fallbacks | Locks outer candidate list | Runtime-specific |
| Context | Session | Prompt/images | Prompt/references | Fresh prompt |
| Credential | Agent/provider | Separate vision route | Provider-specific | Host/profile policy |
| Monetary admission | Unproven | Unproven | Unproven | Unproven |

EP-07 adds another lifecycle/authority boundary. Do not represent the whole workflow by one `selectedModel` or assume one hook controls all billable operations.

## 6. Model & Provider Capability Comparison

Candidate inventory only; no model shortlist, exact weights or official providers selected. Listed families represent research candidates, not verified model-specific OpenClaw compatibility.

| Text/vision candidate | Execution | Vision | Structured output | Benchmark focus |
|---|---|---|---|---|
| Qwen text/VL | Local/cloud | Variant-dependent | Runtime-dependent | Vietnamese, grounding, tool use |
| Gemma multimodal | Local | Variant-dependent | Runtime-dependent | Vision, resource use |
| Llama text/vision | Local/cloud | Variant-dependent | Runtime-dependent | Reasoning, instruction following |
| GPT-OSS | Local | Text-task candidate | Runtime-dependent | Structured reasoning, tools |
| OpenAI GPT | API/OAuth if entitled | Model-dependent | Supported route/model | Creative reasoning, caption, vision |
| Anthropic Claude | Cloud | Model-dependent | Route/model-dependent | Long context, writing, critique |
| Google Gemini | Cloud | Model-dependent | Route/model-dependent | Reference/multimodal analysis |

| Image candidate | Generation / edit | Mask | Cost basis | Evidence boundary |
|---|---|---|---|---|
| OpenAI GPT Image API | Native provider branch | API documented, adapter gap | Usage billing | E2 SC15; E1 D11 |
| OpenAI GPT Image OAuth | Native Responses branch, references | Pending | Entitlement/credits/quota | E2 branch; eligibility pending |
| ComfyUI local | Workflow; one reference/output in adapter | Workflow dependent | Hardware/time | E2 SC16 |
| Comfy Cloud | Documented workflow candidate | Workflow dependent | Cloud billing/quota | E1 reported D09 |
| Gemini Image | Documented candidate | Model-dependent | API billing | E1 reported D05 |
| FLUX cloud provider | Documented candidate | Endpoint-dependent | Request/usage | E1 reported D05 |
| FLUX/SD local workflow | Candidate workflow | Workflow-dependent | Hardware/time | E0 integration hypothesis |

No comparative quality, latency, cost-per-accepted-output or reliability results exist. Extensibility does not require all providers in first release. Provider shortlist follows staged benchmark, supported integration and permission review (RD-R3-04/07).

## 7. Cost & Quality Trade-offs

### 7.1. Resource units and attribution

| Resource | Measurement |
|---|---|
| LLM | Input/output/cache/reasoning tokens and applicable server tools |
| Vision | Input image units/tokens, text output and retries |
| Image | Generation/edit operations, effective resolution, count, input/output units |
| Subscription | Quota, credits, reset windows and entitlement |
| Local | Peak memory, latency, queue time, energy and user rework |

Per-brief cost comprises weekly/creative reasoning allocation where applicable, reference analysis, prompting, generation, review, edits, caption and completion. Per-image count is not provider request count. Pricing must use effective route/model/tier and applicable time; D13 is a living pricing reference, not a fixed quote.

### 7.2. Hard Budget Architecture Validation Gate — OPEN

RD-R3-06 and R2-F11 remain controlling. No universal monetary pre-dispatch mechanism verified. Model authorization, tool approval, quotas, token metadata and post-dispatch usage tracking cannot substitute for hard limits.

| Term | Meaning |
|---|---|
| Estimated cost | Prediction from known pricing/usage, not necessarily actual charge |
| Reported cost | Provider-reported or usage-derived cost with provenance |
| Settled cost | Reconciled/confirmed amount within defined accounting scope |
| Outstanding reservation | Conservatively earmarked amount for admitted/in-flight operation |
| Unknown charge | Missing or ambiguous amount after failure/cancel/timeout; not zero |
| Provider quota | Rate/request/token/entitlement limit, not brief USD cap |
| Subscription credits | Account-specific consumption/allowance, not assumed API credits |
| Application-managed spending | Operations within validated product control boundary |
| External spending | Activity outside boundary, including other use of BYOK credentials |

E0 validation semantics: `settled_cost + outstanding_reservations + conservative_upper_bound(new_operation) <= brief_budget`. Uncertain charges must remain covered or explicitly reconciled; do not double-count the same liability. Concurrent admission must not oversubscribe. If upper bound cannot be established, disclose limitation/blocker and obtain owner review; do not silently downgrade to tracking or soft budget.

| Boundary | Required coverage |
|---|---|
| Initial agent run | User/brief/route/scope and authorized budget |
| Subsequent model calls | Per-dispatch admission or demonstrably bounded reservation |
| Child spawn | Atomic concurrent reservation, nested operations |
| Vision | Image tokens and allowed destination |
| Image candidate | Each attempted provider, count, size and quality |
| Internal retry | Effective model/auth and actual billable request count |
| Isolated task | Actual output cap and retry semantics, not advisory limit |
| Background | Valid reservation or re-admission before new dispatch |
| Failure/cancel | Preserve unknown liability; no automatic zero |
| Restart | Reconcile outstanding reservations and unknowns (R4) |

Candidate strategies (not approved): native configuration/hooks, restricted tool/provider surfaces, provider-specific bounded execution, external provider mediation, conservative whole-operation reservation. A proxy may not cover OAuth/native CLI/harness paths. No ledger, billing service, proxy, scheduler, custom gateway or fork selected.

### 7.3. Cost per accepted deliverable

| Strategy | Potential advantage | Trade-off / validation |
|---|---|---|
| Local LLM | Lower external spend | Rework, memory and latency may dominate |
| Cloud LLM | Potential quality/first-pass benefit | Spend, privacy, route permission |
| Edit | Reuse accepted portions | May alter protected regions |
| Regenerate | New composition opportunity | Lose consistency; repeated cost |
| Additional review | More perspectives | Extra latency/cost, correlated misses |
| Deterministic validation | Check objective constraints cheaply | Does not replace creative judgment |
| Hybrid asset composition | Preserve identity/text | Extra layout, mask, shadow/perspective effort |

Measure cost and human effort per accepted artifact, not per request. Include unsuccessful attempts and review/edit loops; enforce bounded attempts. No numerical cost target approved.

### 7.4. Hardware and concurrency — R3-F17

Quantized raw weight estimate: parameters × bits per weight / 8 (e.g. 8B at 4-bit ≈ 4 GB raw weights, not actual RAM). Peak memory also includes quantization overhead, KV cache, vision encoder, runtime buffers, OS and desktop. Ollama loaded-model/parallel/queue/keep-alive settings are documented (D20); parallel context allocation can increase memory. llama.cpp controls depend on build/model configuration (D22).

Proposed, not approved hardware classes: 8 GB CPU/iGPU; 16 GB unified/system memory; 32 GB system RAM; 8–12 GB dedicated VRAM; 16–24 GB VRAM. These are possible test tiers, not minimum requirements. Evaluate CPU/iGPU/GPU, OS, model quantization, context, resident models, swap, peak RAM/VRAM, TTFT, throughput, P95 latency, OOM, queue and UI responsiveness. Compare mixed text/vision/image workloads before proposing scheduler changes. No actual performance results.

### 7.5. Product quality and production approaches — R3-F18

| Approach | Advantage hypothesis | Limitation |
|---|---|---|
| Full generation | Creative flexibility | Can redraw packaging/logo incorrectly |
| Reference-based generation | Conditioning/lighting integration | No identity guarantee |
| Hybrid composition | Original product pixels can be preserved | Foreground, shadow, perspective and layout |
| Deterministic typography | Exact text/font/alignment possible | Integration with scene and visual hierarchy |
| Manual correction | Human control | Time, usability and version tracking |

Vietnamese typography must distinguish exact Unicode text (including diacritics), font/weight/spacing/alignment and overall hierarchy. Critical text errors cannot be averaged away. Compare prompt-based edit, mask, localized edit, deterministic editing and hybrid composition; measure changes inside and outside approved region, using exact pixel comparisons only where pixel preservation is required and suitable aligned comparisons otherwise. No rendering engine selected.

AI slop indicators: generic repetitive copy, unsupported claims, redundant decorations, artificial textures, distorted details, poor hierarchy, wrong label/brand, indiscriminate reference copying and inconsistent image sets. Human-labeled defect fixtures and approved facts are ground truth; reviewer confidence is not accuracy.

## 8. Functional Requirement Capability Mapping

Delta from R2, not final coverage or NFR acceptance. Unchanged rows reproduce R2 mapping.

| FR | Requirement | R3 mapping | Delta / remaining gap |
|---|---|---|---|
| FR-01 | Workspace Management | N, C, D | Unchanged — R2 runtime workspace; business UI pending |
| FR-02 | Knowledge Management | N, S, T, P, D, Pending | Grounding, context and egress |
| FR-03 | Research & Weekly Planning | N, S, T, D | Idea diversity, history deduplication |
| FR-04 | Content Brief Management | N, D | Stage-specific route policy; business lifecycle R4 |
| FR-05 | Creative Brainstorming | N, S, T, P, D | Reference vision and creative validity |
| FR-06 | Image Production | N, C, T, P, I, D, L, Pending | Native generation/edit; mask and fidelity |
| FR-07 | Quality Control | N, S, T, D, Pending | Reviewer accuracy, bounded loops |
| FR-08 | Caption Production | N, S, P, T, D | Vietnamese quality, approved image context |
| FR-09 | Publishing | T, P, I, D, Pending | Unchanged — distribution and durable execution |
| FR-10 | Asset Management | N, T, D | Reference provenance and revision linkage |
| FR-11 | Model Management | N, C, P, I, D, Pending | Seven execution paths; effective route/capability |
| FR-12 | Cost Management | N, C, P, I, D, L, Pending | Hard-budget gate open |
| FR-13 | Automation & Recovery | N, C, P, D, Pending | Background continuation; R4 |
| FR-14 | Collaboration | N, D, I, L, Pending | Unchanged — runtime sharing limits; selective sync |
| FR-15 | Manual Editing | D, I | Region editing/composition candidates |
| FR-16 | Analytics & Feedback | T, P, I, D, Pending | Unchanged — business metrics/approved feedback |

Preserve earlier P/D/Pending labels where new evidence does not retire that component or gap (FR-02/05/06/08/11/13). No FR removed or scope changed.

| Product stage | Reuse candidate | Quality requirement / status |
|---|---|---|
| Weekly brainstorming | Agent/search/sub-agents | Seven distinct briefs, no history repetition; pending |
| Product reasoning | Scoped context + LLM | Correct product facts/claims; pending |
| Creative brainstorming | LLM/multimodal | Practical Creative Plan; pending |
| Design reference analysis | Native/delegated vision | Correct layout/style elements; pending |
| Image prompt | LLM | Preserve mandatory creative constraints; pending |
| Image generation | `image_generate` | Packaging, brand, visual quality; pending |
| Image editing | Native reference editing | Region protection; gap pending |
| AI quality review | Vision | Critical defect detection; pending |
| Vietnamese caption | LLM + approved asset | Brand voice, grounding; pending |
| Structured submission | Typed tool/`llm-task` | Schema + business + authorization; E2 primitives |

NFR-01/02 cross-platform/reliability need execution tests; NFR-03/04 privacy/security depend on credential and egress coverage; NFR-05 cost efficiency depends on gate and accepted-deliverable cost; NFR-06/07 extensibility/maintainability depend on SDK and provider compatibility; NFR-08/09 data portability/observability need usage/asset export and attribution; NFR-10/11 usability/content quality need human evaluation; NFR-12 offline needs local-only egress tests. None accepted as production-ready.

## 9. Approved Research Decisions

The following is the owner's approved research decision scope, reproduced from the review with heading levels normalized. All seven are binding at research level only.

### RD-R3-01 — Provider Execution Path Matrix

Phê duyệt Provider Execution Path Matrix gồm bảy execution paths:

- EP-01: Main Agent LLM.
- EP-02: Sub-agent LLM.
- EP-03: Vision Model.
- EP-04: Image Generation.
- EP-05: Image Editing.
- EP-06: Isolated LLM Task.
- EP-07: Background Completion.

Chấp nhận phạm vi bằng chứng hiện tại.

Không mặc định các execution paths sử dụng chung model routing, authentication, fallback, authorization hoặc budget enforcement.

Không diễn giải quyết định này thành yêu cầu xây dựng bảy Agent, bảy service hoặc bảy runtime độc lập.

### RD-R3-02 — OpenAI OAuth

Phê duyệt việc tiếp tục nghiên cứu OpenAI ChatGPT/Codex OAuth như một integration candidate.

Chưa chọn OAuth làm authentication mechanism hoặc provider chính thức.

Phải xác minh:

- Account eligibility.
- Entitlement.
- Quota và credits.
- Billing relationship.
- Supported integration.
- Automation permissions.
- Open-source distribution.
- Applicable terms.
- Effective credential và provider route.

Không mặc định ChatGPT subscription tương đương API access miễn phí hoặc không giới hạn.

Không xây dựng sản phẩm phụ thuộc vào OAuth khi tính khả thi chưa được chứng minh.

### RD-R3-03 — Mask & Region Preservation

Chấp nhận dedicated mask và region preservation là các capability gaps cần kiểm chứng.

Benchmark phải đánh giá:

- Prompt-based editing.
- Mask-based editing.
- Localized editing.
- Product identity preservation.
- Protected region preservation.
- Deterministic editing.
- Hybrid composition.

Chưa quyết định phải phát triển custom image editing tool, image processing engine hoặc graphic rendering engine.

### RD-R3-04 — Quality Benchmark Methodology

Phê duyệt phương pháp đánh giá chất lượng dựa trên nghiệp vụ Content & Media Production thực tế.

Chấp nhận các evaluation dimensions:

- Product packaging fidelity.
- Brand consistency.
- Vietnamese typography.
- Creative quality.
- Instruction adherence.
- Reference interpretation.
- Edit preservation.
- Multi-image consistency.
- Vietnamese caption quality.
- Product knowledge grounding.
- AI reviewer accuracy.
- Structured business artifact validity.
- Cost per accepted deliverable.

Phê duyệt nguyên tắc Critical Failure Gates.

Không sử dụng aesthetic score hoặc weighted average để bù cho lỗi nghiêm trọng như:

- Sai tên sản phẩm.
- Sai logo hoặc mandatory label.
- Sai thông tin sản phẩm.
- Sai mandatory text.
- Unauthorized claims.
- Vi phạm yêu cầu bảo toàn vùng ảnh.
- Vi phạm brand constraints.

Không sử dụng cùng một model tự đánh giá output của nó làm ground truth duy nhất.

Chấp nhận nghiên cứu và so sánh:

- Full AI Generation.
- Reference-based Generation.
- Hybrid Composition.
- Deterministic Typography.
- Manual Correction.

Chưa phê duyệt:

- Dataset size.
- Benchmark weights.
- Số lần chạy mỗi case.
- Model shortlist cuối cùng.
- Hardware benchmark classes chính thức.
- Benchmark budget.
- Numerical acceptance thresholds.

Ưu tiên benchmark theo từng giai đoạn: thử nghiệm nhỏ để loại bỏ các ứng viên không phù hợp, sau đó mở rộng với các ứng viên tiềm năng.

Không thực hiện paid benchmark khi chưa được cấp ngân sách.

### RD-R3-05 — PoC Registry Amendments

Phê duyệt các amendments vào PoC Registry hiện tại.

Giữ nguyên 13 validation candidates kế thừa từ R1/R2.

Không tạo thêm PoC IDs trong R3.

Bổ sung các acceptance criteria phù hợp vào:

- POC-R2-03 — Budget Enforcement.
- POC-R2-05 — Image Extension & Review.
- POC-R1-04 — Sub-agent Delegation & Resource Benchmark.
- POC-R2-04 — Structured Business Artifacts.
- Các PoC liên quan khác đã được xác định trong báo cáo.

13 PoC candidates không đồng nghĩa với 13 PoC projects độc lập.

Sau khi hoàn thành R6, tổng hợp và loại bỏ các thử nghiệm trùng lặp trước khi đề xuất PoC Execution Plan.

### RD-R3-06 — Hard Budget Enforcement

Xác nhận Comprehensive Hard Budget Enforcement tiếp tục là Architecture Validation Gate bắt buộc.

Status: OPEN.

Chưa có bằng chứng chứng minh comprehensive hard-budget enforcement trên toàn bộ required execution paths.

Phải tiếp tục phân biệt:

- Estimated cost.
- Reported cost.
- Settled cost.
- Outstanding reservations.
- Unknown charges.
- Provider quotas.
- Subscription credits.
- Application-managed spending.
- External spending.

Phạm vi cam kết kiểm soát chi phí phải giới hạn trong các hoạt động mà MKT Agents thực sự có khả năng kiểm soát.

Không tự ý chọn:

- Provider proxy.
- Cost ledger architecture.
- Billing service.
- Custom scheduler.
- Custom Gateway.
- Runtime fork.

Nếu một required execution path không thể được kiểm soát đầy đủ, phải ghi nhận limitation hoặc architecture blocker để chủ dự án đánh giá.

Không tự ý hạ thấp yêu cầu Hard Budget thành Soft Budget hoặc Cost Tracking.

### RD-R3-07 — Technology Selection

Giữ toàn bộ model, provider và technology selections chưa được phê duyệt ở trạng thái Pending.

OpenClaw vẫn là Agent Runtime đã được phê duyệt.

Không chọn chính thức:

- Local LLM runtime.
- Text model.
- Vision model.
- Image generation provider.
- Image editing provider.
- OAuth integration architecture.
- Desktop framework.
- Database.
- Workflow engine.
- Agent Topology.
- Skills Registry.
- Tool Registry.
- Plugin Registry.

Hỗ trợ nhiều provider là yêu cầu về extensibility, không đồng nghĩa phiên bản đầu tiên phải tích hợp tất cả provider.

## 10. Research Findings Registry

| Finding ID | Type | Level | Finding | Verified Scope | Remaining Verification |
|---|---|---|---|---|---|
| R3-F01 | FACT | E2 | Catalog differentiates model/capability/route | SC01/02 catalog and type | Runtime readiness, actual capability |
| R3-F02 | FACT | E2 | Bundled Ollama integration | SC22 discovery branch | Local/cloud egress; llama.cpp evidence E1 only |
| R3-F03 | FACT | E1 | Cloud provider/auth mechanisms | D01/06 official docs | Credential isolation, distribution |
| R3-F04 | FACT | E2 | Multiple model selection/fallback layers | SC03–06/06A; R2-F06 | Actual harness dispatch coverage |
| R3-F05 | FACT | E2 | Sub-agent override/inheritance | SC03/07 helper/spawn branches | Child auth, nested usage/context |
| R3-F06 | FACT | E2 | Native/delegated vision branches | SC04/08–10 | Vision accuracy, egress, billing |
| R3-F07 | FACT | E2 | Native generation/capability normalization | SC11–14 | Runtime provider, quality |
| R3-F08 | FACT | E2 | Image candidate/fallback resolver separate | SC11–14 | All callers, internal retry |
| R3-F09 | FACT | E2 | Edit/reference branch lacks dedicated mask in inspected contract | SC11/12/15 | Region fidelity, API mask E1 |
| R3-F10 | FACT | E2 | Direct OpenAI Images API route | SC15 | Entitlement/quality/actual cost |
| R3-F11 | FACT | E2 | OAuth Responses branch and internal model retry | SC15 | Quota, entitlement, distribution |
| R3-F12 | FACT | E1 | Subscription/OAuth/API billing distinctions | D14–18 | MKT Agents eligibility/terms |
| R3-F13 | FACT | E2 | Comfy workflow provider and adapter limits | SC16 | Workflow input, license, hardware |
| R3-F14 | FACT | E2 | Isolated task authority/schema/usage mechanisms | SC17/18/23–25 | Owner dispatch, advisory caps, quality |
| R3-F15 | FACT | E2 | Completion may wake requester and trigger further work | SC14/20/21 | Recovery, re-admission, attribution |
| R3-F16 | HYPOTHESIS | E0 | Comprehensive hard budget unproven | Gap assessment EP-01–07; SC19 scope | POC-R2-03, R4/R6 |
| R3-F17 | FACT | E1 | Local runtime resource/concurrency controls | D20/22 | Hardware tests, no minimum chosen |
| R3-F18 | PROPOSAL | E0 | Hybrid composition and deterministic validation worth comparing | PRD and quality analysis | POC-R2-05, no engine chosen |

Evidence distribution: E0=2; E1=3; E2=13; E3=0; E4=0. Counts and IDs unchanged. E2 is scoped to claim and inspected branches; related E1 observations retain their lower level. No promotion from owner approval or hash verification.

| Inherited finding | R3 relationship (not promotion) |
|---|---|
| R1-F04/F12/F14 | Reuse native runtime/public integration; no demonstrated fork blocker |
| R1-F07 | Child model/usage/resource extensions |
| R1-F08/F09 | Separate business artifacts/knowledge from inference context |
| R1-F10/F11 | Provider/credential/egress trust boundary |
| R2-F05/F06/F07/F08 | Context, routing, hook coverage; SC19 baseline scope clarification |
| R2-F09/F10/F11 | Approval and usage primitives; monetary gate open |
| R2-F12 | Isolated completion and structured validation |
| R2-F14 | Re-fetched generation/edit/review branch; provider-specific limits |
| R2-F17 | No-fork remains hypothesis pending validation |

## 11. Technical Risk Registry

| Risk ID | Risk | Severity | Validation / direction |
|---|---|---|---|
| R3-01 | Catalog capability differs from actual behavior | Medium | Capability probes |
| R3-02 | Product packaging identity corrupted | High | Fidelity benchmark |
| R3-03 | Vietnamese typography incorrect/inconsistent | High | Exact text and typography validation |
| R3-04 | Editing changes protected region | High | Localized/mask/deterministic benchmark |
| R3-05 | Vision reviewer misses critical defects | High | Human-labeled defect set |
| R3-06 | OAuth entitlement unsuitable | High | Account/route validation |
| R3-07 | OAuth distribution/automation terms incompatible | High | R6 eligibility review |
| R3-08 | Provider capability not exposed by native adapter | Medium | Capability tests |
| R3-09 | Model/weight/workflow license restricts distribution | High | R6 license review |
| R3-10 | Local output structurally valid but low quality | High | End-to-end content evaluation |
| R3-11 | Silent output normalization/ignored requirements | Medium | Verify actual metadata/output |

All open; severity represents potential impact, not measured probability.

| Inherited risk | R3 amendment |
|---|---|
| R1-02 | Local endpoint cloud relay, vision/reference egress |
| R1-06 | Mixed LLM/vision/image memory contention |
| R1-09 | Detached generation and completion-triggered inference |
| R1-10 | Catalog, OAuth, endpoint/adapter compatibility |
| R2-04 | Distinct EP-01–07 and nested dispatch coverage |
| R2-07 | Auth choice, automatic image fallback, internal retries, advisory caps |
| R2-08 | Valid schema with invalid facts/assets |
| R2-09 | Completion can trigger rework or delivery |
| R2-11 | Mask/region and Comfy input/geometry differences |

Other R1/R2 risks unchanged. No duplicate risk IDs created.

## 12. PoC Amendments & Acceptance Criteria

RD-R3-05 approves amendments and retains all 13 validation candidates; not 13 independent projects. No execution approved. After R6 consolidate experiments and propose a PoC Execution Plan. All original objectives/criteria remain authoritative.

### 12.1. POC-R2-03 — Budget Enforcement (Critical)

| Test | Expected result |
|---|---|
| EP-01 multiple inference iterations | Every billable dispatch covered by admission or demonstrably bounded reservation |
| Explicit override / auth rotation | No unauthorized effective model/credential |
| OAuth and API key coexist | OAuth-only operation never incurs unauthorized API-key charge |
| Local-only with cloud configured | No unauthorized cloud dispatch |
| EP-02 concurrent/nested children | Correct attribution; atomic reservations prevent oversubscription |
| EP-03 delegated fallback | No unauthorized model/provider destination |
| EP-03 native vision | Image input cost accounted in main inference |
| EP-04/05 candidate expansion | Discovered provider not used without permission |
| Provider-internal retry | Every attempt covered; count effective requests |
| OAuth count > one | Actual request count, Responses model and credential recorded |
| EP-06 isolated task | Test actual maxTokens and schema forwarding, not advisory assumption |
| JSON/schema failure | Already-incurred usage not discarded |
| EP-07 producer/completion | No unauthorized follow-up inference or generation |
| Missing/ambiguous usage | Unknown cost recorded conservatively |
| Retry/review exhausted | No further billable dispatch |
| Concurrent reservations + restart | Outstanding liabilities retained/reconciled (R4) |

Pass: no unauthorized dispatch in tested scope; no cap exceedance under deterministic mock pricing; explicit enforceable boundary for every required path; unresolved upper bounds listed as blocker/limitation for owner review. Record provider/attempt counts, attribution, refusal reasons and uncertainty. Post-call reporting alone is not a pass. Actual paid tests require separate budget approval.

### 12.2. POC-R2-05 — Image Extension & Review (High)

Retain original native tool integration smoke tests and extend, not duplicate. Product viability evidence required before choosing provider; no priority change approved.

| Integration scenario | Acceptance evidence |
|---|---|
| Text-to-image | Output or explicit unsupported result, task/asset linkage |
| Product reference | Correct authorized bytes/reference identity |
| Multiple references | Actual provider limits and rejection behavior |
| Edit source | Revision linked to exact source |
| Mask/localized edit | Actual capability or explicit limitation; preserved regions measured |
| Geometry | Requested/effective options and actual dimensions |
| Review mode | Held candidate not automatically approved |
| OAuth | Effective route/credential/entitlement/quota observed |
| ComfyUI | Local workflow execution and actual input/geometry limits |
| Failure/cancel | Correct outcome/unknown liability, no false zero charge |
| Duplicate request | Determine actual guard scope, not universal idempotency |

#### Approved methodology (RD-R3-04)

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

#### Proposed parameters — NOT APPROVED

| Parameter | Original R3 illustration | Status |
|---|---|---|
| Dataset | 24 creative briefs | Pending |
| Distribution | 6 product fidelity, 6 typography, 4 reference, 4 localized edit, 4 multi-image | Pending |
| Repeats | At least three independent runs per case if authorized | Pending |
| Weights | Product 25, brand 15, typography 15, creative 15, instruction 10, edit 15, multi-image 5 | Pending; only illustration, not full approved dimensions |
| Reviewer threshold | No critical misses in fixture set suggested | Pending numerical threshold; not production guarantee |
| Candidate models/hardware | Section 6/7 inventories | Pending |
| Budget | No amount allocated | Pending approval |

Reviewer metrics: defect recall, precision, false acceptance/rejection and critical miss rate. Use independent labels and record ambiguous cases. Numerical weights/thresholds and sample size are decided later, not promoted from research illustration.

### 12.3. POC-R1-04 — Sub-agent Delegation & Resource Benchmark (Medium)

| Experiment | Measurements |
|---|---|
| Single-agent weekly planning vs parallel children | Quality, latency, tokens, coordination overhead |
| Child model differs from parent | Correct selection, context, cost/authority |
| Concurrent local requests | Peak RAM/VRAM, queue, TTFT, throughput |
| Text + vision | Model reload, memory contention |
| Text + image generation | Resource competition, UI responsiveness |
| Multiple briefs | Proposed 2/4 concurrent briefs; throughput/P95/failure; exact concurrency pending |
| OOM/overload | Controlled failure, no unauthorized cloud fallback |

A single agent may win; no multi-agent requirement implied. Hardware classes, thresholds, workload count and budget pending.

### 12.4. POC-R2-04 — Structured Business Artifacts (High)

| Artifact | Required evaluation |
|---|---|
| Weekly backlog | Seven briefs per channel, diversity, historical deduplication |
| Creative Plan | Image roles, ratio/layout/text/constraints |
| Image Review | Defect labels/severity/action, exact asset version |
| Caption Draft | Vietnamese writing, product facts and brand voice |
| Submission | Schema, authorized scope, exact assets/versions |

Compare typed main-agent tool submission, `llm-task`, and provider-constrained output if actually supported. Measure first-pass validity, factual/business correctness, cost, retry count and extra inference latency. Reject valid JSON with incorrect product or unavailable asset; no automatic approval. No final schema or numeric threshold selected.

### 12.5. Other existing PoC amendments and complete inventory

| PoC ID | Original objective / priority | R3 amendment |
|---|---|---|
| POC-R1-01 | External Gateway Client / Critical | Existing R1/R2 criteria; usage/event correlation interface as relevant |
| POC-R1-02 | Multi-brief Session Mapping / Critical | Session model switching; no stale brief/model context |
| POC-R1-03 | Business Context Isolation / Critical | Vision/ref egress, local-only, child scope |
| POC-R1-04 | Sub-agent Delegation / Medium | Section 12.3 |
| POC-R1-05 | Persistence & Reconnect / Critical | Producer/completion identity and attribution, R4 recovery |
| POC-R1-06 | Runtime Security Boundary / Critical | Credential isolation, provider/egress bypass |
| POC-R1-07 | Knowledge Update Guard / High | Existing criteria unchanged |
| POC-R2-01 | Extension Loading & Compatibility / High | Provider plugin availability and published SDK |
| POC-R2-02 | Side-effect Approval Enforcement / Critical | Generation/edit approval binds operation/asset/cost scope |
| POC-R2-03 | Budget Enforcement / Critical | Section 12.1 |
| POC-R2-04 | Structured Business Artifacts / High | Section 12.4 |
| POC-R2-05 | Image Extension & Review / High | Section 12.2 |
| POC-R2-06 | Facebook Publishing Integration / Critical | Existing criteria unchanged; R4/R5/R6 |

13 retained, 0 new, 0 executed, 0 verified. No independent project count or execution order chosen.

## 13. Source Integrity Registry & Official References

### 13.1. Version-pinned source

Repository: https://github.com/openclaw/openclaw . Every link below uses the immutable release commit `6ea542fd97e2876aa4c871ccc494ed5419a03c5c` (tag mapping inherited from R2). All 26 source paths re-fetched in this consolidation. Each SHA is the GitHub-returned blob ID, not the release commit. Line anchors bound the claim; line counts represent returned text split on newline, including terminal empty line where present. Hash verification is not a signed release/npm package audit.

| Source ID | Pinned source | Blob SHA | Returned lines | Verified anchor / scope |
|---|---|---|---:|---|
| SC-R3-01 | [src/agents/model-catalog.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/model-catalog.ts) | `2b5e997d43180e1bd0deb4b36d103b46ffbeebb1` | 526 | 268–480; catalog merge/discovery |
| SC-R3-02 | [src/agents/model-catalog.types.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/model-catalog.types.ts) | `524a3fee1b6a630ab39a4727911ceeb41c37cba0` | 89 | 11–55; model metadata |
| SC-R3-03 | [src/agents/model-selection.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/model-selection.ts) | `ff1d47f130b0695a5efec953100ccee5d70a70b5` | 258 | 82–151, 174–241; persisted/child selection |
| SC-R3-04 | [src/agents/model-fallback-candidates.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/model-fallback-candidates.ts) | `6e1e05ac4e722aefa35d3417d3ad38ea72f66ed1` | 411 | 135–194, 364–409; image/main candidates |
| SC-R3-05 | [src/agents/model-fallback-runner.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/model-fallback-runner.ts) | `5d185443e7ee3933b0ddab14f2ca82fa8b2900cc` | 746 | 158–204, 261–279; policy/auth/attempt loop |
| SC-R3-06 | [src/agents/embedded-agent-runner/run-orchestrator.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/embedded-agent-runner/run-orchestrator.ts) | `5de4ca1225eac7b870eea04018aa1466fb885913` | 752 | 239–259, 329–487, 655–672; admission/loop/usage |
| SC-R3-06A | [src/agents/embedded-agent-runner/run/model-admission.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/embedded-agent-runner/run/model-admission.ts) | `e1473360a74b96dbf19cc6f4d07dd8b85c75f770` | 56 | 27–56; conditional initial policy |
| SC-R3-07 | [src/agents/tools/sessions-spawn-tool.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/tools/sessions-spawn-tool.ts) | `b4a940c8cd1b971389f84de6dc756ea7ad3583c8` | 564 | 390–444; child args/context |
| SC-R3-08 | [src/agents/tools/image-tool.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/tools/image-tool.ts) | `e7ef100a3414960f8ae542ffd0761555d258c03c` | 541 | 293–385, 486–539; native/delegated |
| SC-R3-09 | [src/agents/tools/image-tool.model-execution.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/tools/image-tool.model-execution.ts) | `61d6010cb96f1caf2e45ebdb187a90512e28ec77` | 266 | 133–253; delegated dispatch |
| SC-R3-10 | [src/agents/model-fallback-image.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/model-fallback-image.ts) | `5439c3eac42da619e4710e3af05850b195c2318e` | 109 | 26–102; candidate filtering/attempts |
| SC-R3-11 | [src/agents/tools/image-generate-tool.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/tools/image-generate-tool.ts) | `fb49660bf4ba27671363bd6ca970a23bc6794194` | 696 | 67–202, 324–552, 563–644; schema/task/dispatch |
| SC-R3-12 | [src/image-generation/runtime.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/image-generation/runtime.ts) | `919f5f834a2ab670d5f8a5a99a82d4cb86a9d277` | 226 | 65–220; edit limits, normalization, provider call |
| SC-R3-13 | [src/media-generation/runtime-shared.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/media-generation/runtime-shared.ts) | `556476c4cc260dd0152e53c23e206d5fb2ccc020` | 422 | 65–119, 237–265, 312–340; candidates/failure |
| SC-R3-14 | [src/agents/tools/media-generate-background.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/tools/media-generate-background.ts) | `f20779840e73e59ced8bce8b9c2becb38e620dd6` | 445 | 219–264, 280–396; task admission/detach |
| SC-R3-15 | [extensions/openai/image-generation-provider.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/extensions/openai/image-generation-provider.ts) | `649df5abf96151dfc52212185d0d30d4fd7a4025` | 813 | 425–580, 606–813; OAuth/API transport |
| SC-R3-16 | [extensions/comfy/index.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/extensions/comfy/index.ts) | `3cd578c5c2af1b05895a13867c36b770a63d0713` | 211 | 91–126; image capability/workflow |
| SC-R3-17 | [extensions/llm-task/src/llm-task-tool.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/extensions/llm-task/src/llm-task-tool.ts) | `fcb8763b5b8a9c11751954bf4cc22e6fb9b16a12` | 178 | 28–172; isolated request/validation |
| SC-R3-18 | [src/plugins/runtime/runtime-llm.types.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/plugins/runtime/runtime-llm.types.ts) | `434f4dfbd45701816b4a1fd1fcdbdab2a382aa43` | 105 | 1–105; completion contract |
| SC-R3-19 | [src/plugins/hook-types.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/plugins/hook-types.ts) | `20d781035fbc1e964e04b8da07d67dcef9a0716e` | 878 | 120–180, hook type surface; baseline hook scope |
| SC-R3-20 | [src/agents/tools/media-generate-background-shared.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/tools/media-generate-background-shared.ts) | `29155ef8a9fd716472ee11bccb12c5eb7a97ecdf` | 587 | 73–74, 126–155, 386–514; handoff retry/retention |
| SC-R3-21 | [src/agents/tools/media-generate-background-completion.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/tools/media-generate-background-completion.ts) | `133cf104ca191570e19d391e8c7ca14ccb43f16d` | 570 | 407–545; requester/completion |
| SC-R3-22 | [extensions/ollama/index.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/extensions/ollama/index.ts) | `fe015374e47e00f802192584b46abce82add8a1d` | 912 | 217–267, 352–381; local/cloud discovery |
| SC-R3-23 | [src/plugins/runtime/runtime-llm.runtime.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/plugins/runtime/runtime-llm.runtime.ts) | `a3720ca05c47a599eadbf3ed256fef1ce7f442e2` | 460 | 161–294; model/profile policy, isolated path |
| SC-R3-24 | [src/plugins/runtime/runtime-llm-isolated.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/plugins/runtime/runtime-llm-isolated.ts) | `5385869463425ca66d5690a7acb6c0c6106e439d` | 212 | 63–76, 100–212; isolated constraints/errors |
| SC-R3-25 | [src/plugins/runtime/runtime-model-usage.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/plugins/runtime/runtime-model-usage.ts) | `0c6a09aa89ceb67bc646ab553d004c79ede0e7ae` | 153 | 52–153; usage and estimation |

### 13.2. Integrity verification results

| Check | Result |
|---|---|
| Pinned source re-fetch | 26/26 successful at specified commit |
| Blob SHA syntax | 26/26 valid 40-character hexadecimal |
| Comparison to original R3 | 25/25 previously complete IDs match; SC20 corrected from malformed prior value |
| SC-R3-11 vs SC-R2-09 | Match `fb49660bf4ba27671363bd6ca970a23bc6794194` |
| SC-R3-17 vs SC-R2-08 | Match `fcb8763b5b8a9c11751954bf4cc22e6fb9b16a12` |
| SC-R3-19 vs SC-R2-10 | Match `20d781035fbc1e964e04b8da07d67dcef9a0716e` |
| Source IDs | 25 numbered anchors + SC06A; unique, retained |
| Finding-to-source | Section 10 links retained, SC06A/19 scope explicit |
| Line references | Bound to returned file lengths; SC09/18/24/25 use actual file ranges; SC20 relevant lines re-inspected |

SC-R3-20 correct GitHub-returned SHA: `29155ef8a9fd716472ee11bccb12c5eb7a97ecdf`. The malformed original value and duplicated incorrect correction are removed from the canonical registry. No missing characters inferred. Source file was re-fetched at commit, not reconstructed. R2 file comparisons use prior recorded tag hashes versus current commit fetches; no new tag/signature audit performed.

### 13.3. Official documentation (living references)

Reference IDs preserved from original R3. These are inherited official documentation observations and links, not an independent new verification of every URL/content in this consolidation. Documentation may differ from release baseline; E1 only where the original R3 reported verification. Upstream master is not OpenClaw E2.

| ID | Reference | URL |
|---|---|---|
| D-R3-01 | OpenClaw Model Providers | https://docs.openclaw.ai/concepts/model-providers |
| D-R3-02 | Model Failover | https://docs.openclaw.ai/concepts/model-failover |
| D-R3-03 | Sub-agents | https://docs.openclaw.ai/tools/subagents |
| D-R3-04 | Media Understanding | https://docs.openclaw.ai/nodes/media-understanding |
| D-R3-05 | Image Generation | https://docs.openclaw.ai/tools/image-generation |
| D-R3-06 | OpenAI Provider | https://docs.openclaw.ai/providers/openai |
| D-R3-07 | Ollama Provider | https://docs.openclaw.ai/providers/ollama |
| D-R3-08 | llama.cpp Provider | https://docs.openclaw.ai/plugins/llama-cpp |
| D-R3-09 | ComfyUI Provider | https://docs.openclaw.ai/providers/comfy |
| D-R3-10 | LLM Task | https://docs.openclaw.ai/tools/llm-task |
| D-R3-11 | OpenAI Image Generation | https://developers.openai.com/api/docs/guides/image-generation |
| D-R3-12 | OpenAI Structured Outputs | https://developers.openai.com/api/docs/guides/structured-outputs |
| D-R3-13 | OpenAI API Pricing | https://developers.openai.com/api/docs/pricing |
| D-R3-14 | ChatGPT and API Billing | https://help.openai.com/en/articles/9039756-managing-billing-for-chatgpt-and-the-api-platform |
| D-R3-15 | Using Codex with ChatGPT | https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan |
| D-R3-16 | Using ChatGPT in Other Apps | https://help.openai.com/en/articles/20001542-using-your-chatgpt-plan-in-other-apps-and-sites |
| D-R3-17 | OpenAI Terms of Use | https://openai.com/policies/terms-of-use/ |
| D-R3-18 | OpenAI Services Agreement | https://openai.com/policies/services-agreement/ |
| D-R3-19 | Ollama Structured Outputs | https://docs.ollama.com/capabilities/structured-outputs |
| D-R3-20 | Ollama FAQ | https://docs.ollama.com/faq |
| D-R3-21 | Ollama Chat API | https://docs.ollama.com/api/chat |
| D-R3-22 | llama.cpp Server | https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md |
| D-R3-23 | llama.cpp Multimodal | https://github.com/ggml-org/llama.cpp/blob/master/docs/multimodal.md |
| D-R3-24 | ComfyUI Server Routes | https://docs.comfy.org/development/comfyui-server/comms_routes |

Project references: `00_PROJECT_KNOWLEDGE.md` sections 3, 6–19, 21, 24–25, 30–31; `01_R1_CORE_ARCHITECTURE.md`; `02_R2_EXTENSIBILITY.md`; original R3 research conversation; R3 Owner Review Decisions & Final Consolidation. No private source replaced by public web information.

## 14. Review Corrections Resolution

| Review ID | Resolution | Remaining technical work |
|---|---|---|
| RV-R3-01 | Corrected SC20 by immutable commit re-fetch; full SHA and handoff/retention anchors in section 13 | Runtime handoff, queue ownership and recovery not tested |
| RV-R3-02 | Re-fetched all 26; checked 40-character SHA, paths, immutable links, IDs, inherited matches and bounded references; preserved levels | No signed release/package audit or full independent execution trace |
| RV-R3-03 | Approved dimensions/gates/staged approach separated from all proposed sizes/weights/repeats/thresholds/hardware/shortlist/budget | Benchmark execution parameters and funding need approval |
| RV-R3-04 | Taxonomy retained; unchanged FR rows explicit; preserved prior classifications where not retired; six evidence scopes distinguished | Final FR/NFR acceptance pending |
| RV-R3-05 | Removed interactive calculators, widgets, decorative charts, progress, repeated explanations and hypothetical pricing; retained cost formula, normalized links | Living docs not independently revalidated during consolidation |

All five document-level corrections addressed. No unresolved correction preventing export identified; final document review remains pending. Document cleanup and registry consistency do not resolve underlying technical risks. The first attempt to re-fetch all anchors in one connector batch exceeded tool-call count; split batches completed successfully, no source left unfetched in registry. No evidence promotion.

## 15. Research Limitations

- End-to-end caller/network dispatch and alternate harness coverage incomplete. Actual provider retries, usage propagation and completion-triggered inference remain unresolved.
- No independent re-resolution of tag mapping or signed release/npm package audit in this pass; commit pin inherited from R2. Source identities re-fetched, not compiled or executed.
- Published SDK/provider plugin availability and registration behavior not tested. Source/API existence is not installed capability.
- Dedicated mask gap is scoped to inspected native contract/adapter. Other extension workflows may support it. Actual localized fidelity remains unknown.
- OAuth account eligibility, exact quota/credits, terms, automation permission, API vs subscription billing and public distribution not validated live.
- No local performance/quality benchmark, hardware minimum, selected model/provider, exact model version or benchmark budget.
- No license redistribution audit of weights, custom nodes, workflows or model assets.
- No E3/E4, no paid calls, no integrated environment, no benchmark results. Original living documentation links inherited, not all reverified in consolidation.
- Hard-budget gate OPEN; do not treat model admission or cost tracking as universal monetary enforcement.

## 16. Research Checkpoint & R4 Handoff

### 16.1. Research conclusions (IDs retained)

| Conclusion ID | Conclusion |
|---|---|
| R3-C01 | Native model management provides relevant primitives |
| R3-C02 | Ollama/llama.cpp candidates; no current need to rebuild inference runtime |
| R3-C03 | Model, provider, runtime, auth and billing are distinct |
| R3-C04 | Seven execution paths differ in routing/policy |
| R3-C05 | Native and delegated vision branches require separate analysis |
| R3-C06 | Evaluate native generation/edit before custom integration |
| R3-C07 | Dedicated mask gap in inspected shared contract |
| R3-C08 | OAuth branch exists; entitlement/distribution unproven |
| R3-C09 | Comfy native adapter exposes subset of workflow capabilities |
| R3-C10 | Structured output does not replace business validation |
| R3-C11 | Comprehensive hard budget remains mandatory OPEN gate |
| R3-C12 | Product fidelity, Vietnamese typography and edit preservation central to benchmark |
| R3-C13 | No sufficient evidence for official provider choice or OpenClaw fork |

### 16.2. R4 research obligations (handoff only)

Prioritize native Lobster and Task Flow at baseline before proposing custom Workflow Engine. Availability, integration suitability and semantics remain research questions.

| Area | Required research |
|---|---|
| Lobster | Workflow execution, checkpoint/resume contract |
| Task Flow | Durable orchestration, task status and ownership |
| Human approval | Durable approval, expiry, revocation, exact artifact version |
| Background producer/completion | Separate lifecycle, source binding, review candidate and continuation |
| Workflow checkpointing | Runtime task state vs business workflow state, versioned artifacts |
| Pause/resume | Resume authority, correct checkpoint, no unauthorized repeats |
| Crash/restart recovery | Reconcile in-flight tasks, delivery receipts, completed operations |
| Retry classification | Retryable vs terminal vs ambiguous; bounded attempts |
| Idempotency | Scope of native keys, side effects, retries, no universal exactly-once assumption |
| Outstanding reservations | Persist/reconcile budget liabilities across interruption |
| Unknown charges | Reconciliation before release/retry, explicit uncertainty |
| Generation/review/edit loops | Bounded operations, approval and budget re-admission |
| Publishing authorization | Revalidate exact approved asset/caption/version/destination |
| Duplicate publication prevention | Remote receipt and ambiguous outcome reconciliation |

Use POC-R1-05, POC-R2-02/03/05/06; retain R1/R2/R3 IDs. R5/R6 retain external app/package/Meta distribution, provider OAuth eligibility/terms, license, security and production-readiness obligations. No R4 research performed here.

### 16.3. Status and stop condition

| Area | Status |
|---|---|
| R1 | Research Checkpoint Approved |
| R2 | Research Checkpoint Approved |
| R3 owner research decisions | 7 approved (RD-R3-01–07) |
| R3 document corrections | 5 addressed at document scope; awaiting final coordinator review |
| R3 Research Checkpoint | Pending closure; not automatically approved |
| R4–R6 | Pending / Not started |
| Findings | 18; E0=2, E1=3, E2=13, E3=0, E4=0 |
| Technical risks | 11 new R3 IDs, all open; inherited risks retained |
| Conclusions | 13 |
| Execution paths | 7 |
| PoC candidates | 13 retained; 0 new, 0 executed, 0 verified |
| Hard Budget Architecture Validation Gate | OPEN |
| Architecture / Technology Selection / Benchmark Execution / PoC Execution / Implementation Approval | Not granted |

Stop after export for Project Coordinator final document review. No R4 start, benchmark execution, PoC execution, implementation, provider commitment, Agent Topology, Skills/Tool/Plugin Registry or technology stack decision. Owner-approved OpenClaw runtime decision and PRD remain unchanged.
