# R2 — OpenClaw Extensibility: Skills, Tools, Plugins & Hooks

## 1. Document Metadata & Research Status

| Field | Value |
|---|---|
| Document | `02_R2_EXTENSIBILITY.md` |
| Document version | 1.0-rc.1 (consolidated after conditional review) |
| Project | MKT Agents |
| Research area | R2/6 — Extensibility |
| Research date | 2026-11-26 |
| Research baseline | OpenClaw `2026.11.10`; tag `v2026.11.10` |
| Resolved release commit | `6ea542fd97e2876aa4c871ccc494ed5419a03c5c` |
| Product baseline | PRD v0.1 — Approved |
| Project knowledge | `00_PROJECT_KNOWLEDGE.md` v1.0 |
| Previous checkpoint | R1 — Approved |
| R2 review result | Conditional Pass — Research Checkpoint only |
| Current status | Review corrections consolidated; awaiting final human review / closure |
| Architecture Approval | Not granted |
| PoC / Implementation | Not started |
| Next research area | R3 — AI & Multimodal Capabilities (not started) |

**Authority:** research record, not ADR, Technical Design or Implementation Specification. No architecture, Agent Topology, Skills Registry, Plugin Registry, provider or technology stack is selected by this document. R2 closure requires explicit final review by the project owner.

**Provenance:** consolidated from the original R2 report, approved R1 and Project Knowledge, plus the owner's eight review findings and new pinned-source inspection for RV-R2-01/02/07. Earlier E1 observations and official URLs are inherited from the R2 report unless noted as newly checked. This consolidation does not imply all living documentation links were independently reverified.

The owner reports an independent re-fetch of SC-R2-01–10 at `v2026.11.10`: all ten blob SHAs match. The owner also reports that `01_R1_CORE_ARCHITECTURE(1).md` and `01_R1_CORE_ARCHITECTURE.md` have identical content and SHA-256; the prior R1 source-provenance discrepancy is resolved by that review evidence. No SHA-256 value was supplied, so none is invented. The original R1 findings and evidence levels remain unchanged.

The release commit above was resolved via GitHub commit lookup using the tag in the review correction pass. Supplemental source files were fetched at the tag and/or that commit; the registry distinguishes the exact fetch scope. This is not a signed-release or npm tarball reproducibility audit.

### 1.1. Evidence Levels (inherited from R1)

| Level | Definition |
|---|---|
| E0 | Technical hypothesis, gap assessment or proposal not directly verified for MKT Agents. |
| E1 | Official documentation verified; not a runtime test. |
| E2 | Version-pinned source code verified at release tag or identified commit. |
| E3 | Proof of Concept verified with executed tests and evidence. |
| E4 | Integrated environment verified with evidence. |

No promotion solely because an owner approved a research checkpoint, an interface exists, a source hash matches, or documentation describes a capability. Source on `main` is not E2. Original distribution: E0=3, E1=5, E2=9, E3=0, E4=0; retained after review. Additional source anchors refine E2 scope without creating Finding IDs or elevating the original findings.

### 1.2. Statement Classification

| Type | Meaning |
|---|---|
| FACT | Technical claim bounded by its evidence, version and verified scope. |
| HYPOTHESIS | Inference or gap assessment requiring validation. |
| PROPOSAL | Research/integration option not approved as architecture. |
| APPROVED DECISION | Explicit owner-approved decision, limited to its stated scope. |

### 1.3. Verified Scope dimensions (RV-R2-07)

| Dimension | What counts as verification | What it does not prove |
|---|---|---|
| API contract existence | Declaration of method, parameters or return types | Registration succeeds in a real installation |
| Implementation branch | Source of the inspected logic, condition or handler | Every execution path reaches that branch |
| Public SDK availability | Documented SDK or source export; published package usability is separate | All host versions/export maps expose it |
| Execution coverage | Traced callers and enforced boundaries for a specified path | Unknown or unsupported paths are covered |
| Runtime verification | Executed PoC with positive/negative tests (E3) | Production reliability |
| Production verification | Integrated environment evidence (E4); production-specific constraints must also be tested | Universal support for all providers/deployments |

Verified Scope and Remaining Verification are explicit in section 5. Source-verified implementation branch does not automatically establish complete execution coverage or published-package availability.

### 1.4. R1 Cross-references

| Finding ID | Inherited subject |
|---|---|
| R1-F04 | No current justification to rebuild agent loop |
| R1-F08 | Runtime session versus business workflow |
| R1-F09 | Memory versus scoped business knowledge |
| R1-F10 | Workspace is not inherently a security sandbox |
| R1-F11 | Gateway trust boundary is not hostile multi-tenancy |
| R1-F12 | Prioritize public Gateway and Plugin SDK interfaces |
| R1-F14 | No demonstrated need to fork OpenClaw Core |

Preserve R1-02, R1-03, R1-07, R1-10 and all other R1 risk IDs; use R1 registry for their definitions. Preserve POC-R1-01–07. Section 7 adds acceptance criteria without replacing R1 objectives or creating duplicates.

## 2. Executive Summary

- Skills provide procedural guidance; they do not enforce authorization, budgets or valid artifacts. Tool registration and plugin hooks are distinct mechanisms.
- Pinned source confirms custom tools, context-aware tool factories, model/provider/fallback overrides, context injection, tool interception, approval contracts, custom Gateway RPC and image provider registration.
- Native `image_generate` already has generation, editing, reference inputs, background task and review-related branches. Provider coverage and actual quality remain unverified. Benchmark before writing custom media infrastructure.
- `llm-task` is a bundled optional structured JSON task plugin, with parsing and schema validation. Its isolated inference path must be included in cost and context research.
- Trusted Tool Policy is an additional host-trusted mechanism, verified at registration and implementation-branch level after review. Installed plugins require explicit enablement and manifest declaration. It precedes ordinary tool hooks, but is not a universal security boundary.
- Native approvals are primitives; business approval must bind the operation to the exact authorized artifact, scope and version. Neither callback success nor agent text is authorization evidence.
- Comprehensive hard-budget enforcement is an **Architecture Validation Gate**, not a solved capability. Execution path coverage, admission before dispatch, uncertain usage and spending outside the product must be separated.
- Public extension contracts strengthen R1-F04/F12/F14, but do not prove that all required production paths can work without a fork. No blocker requiring a fork has been demonstrated.

| Area | R2 assessment | Remaining work |
|---|---|---|
| Skills / tools | Promising | Loading/eligibility tests |
| Plugin SDK / RPC | Source contracts verified | Published SDK, scope and invocation tests |
| Context injection | Source contract verified | Failure, revocation, injection and egress controls |
| Model routing | Source contract verified | Per-path provider matrix in R3 |
| Human approval | Source branch verified | Coverage, timeout, mutation, resume and bypass tests |
| Cost | Partial primitives; unresolved gate | R3/R4/R6 and POC-R2-03 |
| Structured output | Source branch verified | Compare validated business artifact paths |
| Image pipeline | Source branch verified | Provider and quality validation in R3 |
| Facebook publishing | External integration candidate | Distribution and access requirements in R5/R6 |
| No-fork direction | Promising hypothesis | Validate actual gaps before architecture |

## 3. Technical Findings

### 3.1. Capability taxonomy (RV-R2-08)

| Code | Classification | Meaning |
|---|---|---|
| N | Native | Existing OpenClaw capability (may be bundled/optional). |
| C | Configuration | Enable or configure an existing capability. |
| S | Skill | Instructions, reference material and procedural guidance. |
| T | Tool | Callable execution mechanism, native or custom. |
| P | Plugin | Extension mechanism using SDK registration/hooks. |
| I | Integration | External system/provider connection. |
| D | Custom Development | Application Code and other custom business logic/extensions. |
| L | Limitation | Identified constraint or unmet capability. |
| Pending | Pending verification | Insufficient evidence; not equivalent to unsupported. |

This extends R1's legend with T and P. Former R2 code A is replaced by D throughout. A tool or plugin label alone does not mean native functionality satisfies the FR. A native tool may be N+T; a custom tool may be T+P+D+I. An optional bundled plugin can be N+C+P+T without being active by default.

### 3.2. Skill architecture — R2-F01 (FACT, E1)

OpenClaw skills are instruction packages based on `SKILL.md`, with metadata and optional supporting references, templates, scripts and assets. Their use is mediated by model instructions and available tools; scripts do not gain execution permission from the Skill itself.

| Discovery source | Scope / concern |
|---|---|
| Workspace skills | Agent workspace; potential override of lower tiers |
| Project agent skills | Project/workspace; exact baseline path pending |
| Personal skills | User-specific state/configuration |
| Managed skills | Agents sharing runtime state |
| Bundled skills | OpenClaw distribution |
| Plugin skills | Plugin-provided instruction packages |
| Extra directories | Explicit configuration |

Documentation describes discovery precedence, eligibility, snapshots, refresh and per-agent filtering. The complete order of all tiers at the release pin is not verified; do not use this inventory as precedence order. Relevant config reported in original R2: `skills.load.extraDirs`, `agents.defaults.skills`, `agents.entries.*.skills`, `skills.entries`, `skills.limits.*`. Validate exact keys and defaults on the release. Eligibility may depend on binary availability, environment or configuration. A changed skill file need not change an active run immediately.

| Use case | Skill suitability |
|---|---|
| Brand voice, copy conventions | Guidance |
| Research strategy, avoiding repetitive ideas | Guidance |
| Reference interpretation / quality checklist | Guidance |
| Strict JSON schema, access control | Not an enforcement mechanism |
| Budget, publish authorization, knowledge write approval | Not an enforcement mechanism |
| New callable API function | Tool/Plugin/Integration, not Skill alone |

E0 implication: reusable procedural guidance may be expressed as skills, but product facts must remain scoped and business invariants need executable enforcement. No Skill names, count or registry is approved. [D-R2-01–04; R1-F09/F10; R1-02/03; POC-R2-01]

### 3.3. Native and Custom Tools — R2-F02 (FACT, E2)

A tool is a named callable capability with an input contract and executable behavior. `registerTool` accepts tool definitions or context-aware factories; options include `optional`. The tool context may contain agent/session identity, workspace, runtime config, and invocation authority checks (including `assertInvocationCurrent` on relevant context versions). Presence of context fields does not guarantee their population or validity at all invocations. [SC-R2-01 lines 249–253; SC-R2-02 lines 59–196]

| Native / bundled tool inventory | MKT Agents application | Condition |
|---|---|---|
| `web_search`, `web_fetch`, `browser` | Trend, competitor and research sources | Availability, policy, untrusted source handling |
| `read`, `memory_search` | Reference/runtime memory lookup | Not business access control |
| `image` | Image understanding | Vision/model/provider support |
| `image_generate` | Generate/edit images | Provider configuration and capability |
| `sessions_spawn` | Delegate research | Existing R1 analysis; no new delegation PoC |
| `llm-task` | Structured generation | Bundled optional plugin |

Custom capability candidates: scoped product lookup, content-history retrieval, asset lookup, typed artifact submission, publication request. These are examples, not names in an approved Tool Registry. Tool descriptions and parameter schemas do not substitute for business validation or permission checks. [D-R2-04/05; POC-R2-01/04]

### 3.4. Plugin SDK and extension contracts — R2-F03 (FACT, E2)

| Registration surface | Responsibility | Pinned evidence |
|---|---|---|
| `registerTool` | Tool / factory | SC-R2-01 250–253 |
| `registerHook` | Internal hook handler | SC-R2-01 254–258 |
| `on` | Typed plugin lifecycle hook | SC-R2-01 467–472 |
| `registerGatewayMethod` | Custom RPC | SC-R2-01 279–290 |
| `registerService` | Runtime/background service | SC-R2-01 319–323 |
| `registerImageGenerationProvider` | Image provider | SC-R2-01 368–369 |
| `registerContextEngine` | Exclusive context engine slot | SC-R2-01 388–389 |
| `registerDecisionProvider` | Typed decision executor | SC-R2-01 390–394 |
| `registerTrustedToolPolicy` | Host-trusted pre-tool policy | SC-R2-01 420–424; section 3.9 |
| `registerToolMetadata` | Plugin-owned tool metadata | SC-R2-01 425–430 |

Multiple capabilities can be supplied by one plugin. This is not a plugin decomposition decision. Prefer documented `openclaw/plugin-sdk/*` surfaces and Gateway protocol over direct internal imports; reading internals for evidence is not permission to import them. Public source export verified for the plugin entry in SC-R2-16; npm package export/declaration behavior and actual registration mode remain to be tested. Some APIs may have distinct SDK stability guarantees. [D-R2-05–10, D-R2-23, D-R2-31; R1-F12; R1-07/10]

### 3.5. Plugin lifecycle and security — R2-F04 (FACT, E1)

| Lifecycle phase | Expected responsibility | Verification gap |
|---|---|---|
| Discovery | Find packages, configured paths, bundled plugins | Exact precedence / packaging |
| Manifest | Identity, declarations, config schema, eligibility | Complete baseline validation |
| Activation | Operator trust/config decisions | Disabled and explicit-enabled behavior across modes |
| Registration | Expose tools, hooks, providers, RPC/services | Registration errors and no-op modes |
| Active runtime | Execute contributions | Concurrency, invocation authority, credentials |
| Reload/retirement/shutdown | Replace/clean up contributions | In-flight calls, stale registration, recovery |

Native plugins are host-trusted executable code; agent sandbox is not automatically plugin sandbox. Allowlist/manifest controls are not OS-level isolation. Documented conversation-access controls include `plugins.entries.<id>.hooks.allowConversationAccess`; prompt mutation has separate controls (living documentation). Some pinned hook metadata mark conversation access. Exact activation/enforcement across all paths remains pending. Never infer unrestricted access from SDK method existence.

Candidate security checks include plugin provenance, least privilege, permission review, secret handling, egress, reload and failure behavior. POC-R1-06 owns security boundary tests; POC-R2-01 owns extension loading/compatibility. [D-R2-06–15; SC-R2-10; R1-F10/F11; R1-04/07/10]

### 3.6. Dynamic context injection — R2-F05 (FACT, E2)

Pinned `before_prompt_build` result fields (SC-R2-03 lines 37–73; SC-R2-04 merge implementation):

| Field | Contract |
|---|---|
| `systemPrompt` | System prompt override |
| `prependContext` / `appendContext` | Turn-context additions |
| `prependSystemContext` / `appendSystemContext` | System-level additions, useful for relatively stable guidance |
| `toolsAllow` | Narrows turn tool surface on supported paths; empty array disables optional tools |

Do not infer that all harnesses consume every field identically or that a narrowed advertised tool list is the only execution authorization boundary. Context resolution must use trusted identity and authorized business data, not arbitrary model-supplied product IDs. Multiple hooks may contribute; merge behavior is not a proof of correctness across harnesses.

| Context | Candidate treatment (E0) |
|---|---|
| Company / Brand rules | Stable guidance when applicable; version/scoping still required |
| Product facts | Resolve dynamically for the current brief |
| Channel / User | Scope-specific requirements and preferences |
| Content / approved artifacts | Current version or authorized references |
| One-time feedback | Turn/brief scope, not persistent write |

#### Context isolation failure requirements (RV-R2-04)

| Failure / threat | Required result for product-dependent operation |
|---|---|
| Context resolver unavailable or errors | Detect failure; block dependent task or request authorized resolution |
| Resolution timeout | Bounded failure; no silent fallback to unrelated/stale facts |
| Invalid or stale knowledge version | Reject incompatible version; re-resolve authorized version or stop |
| Revoked brief/product access | Deny subsequent access and dependent execution; test retained history/cache |
| Missing sub-agent scope | No implicit widening; block dependent child execution |
| Unauthorized cloud transmission | Prevent dispatch of restricted context/assets to cloud routes |
| Indirect prompt injection in research/reference docs | Treat source as data; no override of rules, unauthorized retrieval, exfiltration or writes |

A generic brainstorming task may have explicitly defined non-product-dependent behavior, but a Product Knowledge-dependent task cannot silently succeed with missing/incorrect/unapproved data. Missing context must be distinguishable from legitimately empty knowledge. An error or timeout in a prompt hook is not by itself proof that the run stops; verify admission and actual egress. Extend POC-R1-03; coordinate POC-R1-06/R3/R6. [R1-F09, R1-02/05]

### 3.7. Lifecycle and model selection — R2-F06/F07/F08

Internal hooks respond to runtime/system events; typed plugin hooks may modify or observe the agent lifecycle. The table is a surface inventory, not a universal call graph.

| Hook | Role | Evidence / boundary |
|---|---|---|
| `before_model_resolve` | Override model, provider, fallbacks | E2 contract/merge; prompt + attachment metadata, no session messages yet |
| `agent_turn_prepare` | Turn preparation | E2 runner/type surface; actual harness coverage pending |
| `before_prompt_build` | Context and prompt modification | E2 contract/merge; section 3.6 |
| `before_agent_run` | Run admission gate | E2 runner default fail-closed for this hook; callers pending |
| `model_call_started` / `model_call_ended` | Observation | E2 void-hook binding; not a proven request veto |
| `llm_input` / `llm_output` | Input/output observation | E2 binding; conversation access and incognito constraints |
| `before_tool_call` | Rewrite, veto, approval | E2 inspected branch; section 3.8 |
| `after_tool_call` | Observe tool outcome | E2 binding; too late to prevent side effect |
| `before_agent_finalize` / `agent_end` | Finalization and completion | E2 type/runner surface; not durable business workflow |
| `before_model_request` | Pre-model-request modification in living docs | E1 reported; baseline availability and veto contract unverified |

`before_model_resolve` returns `modelOverride`, `providerOverride`, `fallbacksOverride`; empty fallbacks list can express disabled fallback at the inspected contract/merge level. Higher-priority first defined overrides win in the runner. No conclusion that this override governs vision, nested LLM tasks, image providers or every retry. [SC-R2-03 lines 3–22; SC-R2-04 lines 999–1007; SC-R2-10]

E0 candidate: model selection based on stage, cost, quality and local/cloud permissions. No models, algorithms or providers selected. R3 must build Provider Execution Path Matrix (section 9.1). Do not automatically fallback to paid or cloud providers without explicit user authorization.

### 3.8. Human approval — R2-F09 (FACT, E2; RV-R2-01 correction)

Original R2 displayed `allowedDecisions` and `onResolution` as though top-level. This was a contract-description error. Pinned SC-R2-05 lines 14–29 was re-fetched; the blob SHA matches. Correct field nesting:

| Field path | Contract |
|---|---|
| `params` | Optional record of rewritten arguments |
| `block` | Optional boolean veto |
| `blockReason` | Optional reason |
| `requireApproval` | Optional approval request object |
| `requireApproval.title` / `.description` | Required strings if approval requested |
| `requireApproval.scope` | Optional ApprovalScope |
| `requireApproval.severity` | `info`, `warning`, `critical` |
| `requireApproval.timeoutMs` / `.timeoutReason` | Optional approval timeout settings |
| `requireApproval.allowedDecisions` | Optional array: `allow-once`, `allow-always`, `deny` |
| `requireApproval.pluginId` | Optional plugin identity in contract |
| `requireApproval.onResolution` | Optional callback; receives PluginApprovalResolution |

Resolution values also include `timeout` and `cancelled`; these are not affirmative choices. SC-R2-13 lines 103–132 confirms callback is invoked without awaiting completion, and errors are logged. Do not use callback completion as a transactional authorization or durable workflow commit. Invalid/nonpermitted resolution is normalized to timeout in the inspected helper.

SC-R2-06 invokes approval resolution and can return before tool execution on blocked/deferred outcomes. SC-R2-13 lines 517–574 differentiates request/default, report (blocked), deny (veto) and defer (pending descriptor); `blocked: false` with deferred approval does not mean the side effect is authorized. Verify the owning execution path honors this state. Ordinary hook merge captures params on approval and keeps later veto effective (SC-R2-04 lines 900–941). Scope and native approval UI semantics still require PoC.

| Approval type | Boundary |
|---|---|
| Exec approval | Command execution policy |
| Plugin/tool approval | Individual invocation / native approval transport |
| Business artifact approval | Authorized scope, exact content/version, destination and operation |

Business approvals cannot be inferred from agent text, native delivery status or previous versions. If caption v3 was approved, caption v4 is not automatically approved. Final side-effect boundary must revalidate relevant business authorization and policy. Knowledge writes remain POC-R1-07; generic side effects POC-R2-02. [R1-F08/F09, R1-03; D-R2-14/16/17]

### 3.9. Trusted Tool Policy — supplemental evidence for R2-F03/F07/F09 (RV-R2-02)

#### Registration and manifest

FACT (E2, source contract and registrar branch): `api.registerTrustedToolPolicy(policy)` registers a `PluginTrustedToolPolicyRegistration` with required `id`, `description`, `evaluate(event, ctx)` and optional `matcher`. The evaluator can return an ordinary before-tool result, allow/reason decision, void or corresponding promise. [SC-R2-01 lines 420–424; SC-R2-11 lines 69–84]

| Requirement | Pinned evidence |
|---|---|
| Installed plugin policy ID declared in `contracts.trustedToolPolicies` | SC-R2-14 lines 165–174; SC-R2-15 contract key |
| Non-bundled plugin enabled AND explicitly enabled | SC-R2-14 lines 175–181 |
| Nonempty normalized id/description and callable evaluator | SC-R2-14 lines 144–164 |
| Duplicate policy id rejected within same plugin | SC-R2-14 lines 182–192 |
| Bundled policies inserted ahead of installed policies | SC-R2-14 lines 193 onward |
| SDK entry source exports `PluginTrustedToolPolicyRegistration` | SC-R2-16 lines 45, 100 |

Manifest fragment (illustrative, incomplete manifest, not approved registry):

```json
{
  "contracts": {
    "trustedToolPolicies": ["example-policy"]
  }
}
```

Living official documentation D-R2-14 and D-R2-31 independently rechecked in this review corroborates manifest gating, explicit enablement, ordering and installed-plugin support. A method on an API object may be a no-op in a restricted registration mode; test the actual installed package and registry state. SC-R2-17 includes default no-op handlers, so successful return alone is insufficient evidence.

#### Execution ordering and merge behavior

Verified inspected chain (SC-R2-06 lines 88–338; SC-R2-12 lines 188–348; SC-R2-14):

1. Resolve current policy registry, tool identity and params; no registered policies/hooks can return without intervention.
2. Iterate trusted policy registry (bundled ahead of installed, installed registration/load order as documented).
3. Skip nonmatching tools; a terminal veto (`allow: false` or `block: true`) stops the chain.
4. Param rewrites feed later trusted policies; `block: false` is not a terminal allow. First approval request is retained while later trusted policies may rewrite params or veto.
5. Resolve required trusted approval before ordinary hook dispatch; return blocked/deferred outcome where appropriate.
6. Ordinary `before_tool_call` hooks may veto or request an additional approval. With inline trusted approval, they receive an isolated copy of approved params.
7. A changed ordinary-hook candidate without a separate approval request is blocked by the inspected comparison branch. With a separate request, replacement arguments require their own approval handling; confirm final params match reviewed operation in PoC.
8. Return the allowed outcome to the owner; further owner-specific policy/execution checks may apply.

This is a local source path, not a universal loop admission or execution call graph. The trusted chain retains the first approval descriptor but can still change parameters before approval resolution; test that the human-facing description accurately represents the final candidate. A mutable referenced asset may change even if argument values do not. Business approval must account for that independently.

| Property | Trusted policy | Ordinary `before_tool_call` |
|---|---|---|
| Registration | Host-trusted gated registrar | Typed hook via `api.on` |
| Ordering | Before ordinary hook; bundled first | Hook priority/merge after trusted stage |
| Matcher | Optional normalized tool matcher | Hook matcher supported |
| Veto | Terminal decision | Sticky veto/stop in hook runner |
| Rewrites | Ordered chain before trusted approval | Cannot silently replace inline trusted-approved args |
| Approval | Shared approval outcome helper | Shared helper; may require separate approval |
| Exceptions | Inspected evaluator/read/decision failures block | Generic hook runner may catch and fail-open |
| Coverage | Only callers reaching relevant registered policy path | Only callers reaching appropriate hook path |

#### Failure behavior and bypass risk

SC-R2-12 lines 142–149, 244–338 returns a blocked result for unreadable owner/policy/matcher, caught evaluation error and unreadable decision; SC-R2-06 lines 339–350 also blocks exceptions propagated into the outer policy handler. By contrast SC-R2-04 lines 172–191 and 625–634 defaults to catch/fail-open for unspecified ordinary hook failure policies. A propagated exception is not the same as a swallowed ordinary-hook failure.

**Unresolved:** trusted evaluator is awaited; no universal timeout wrapper is established by this inspected function. The presence of abortSignal does not guarantee arbitrary evaluator cooperation. Test hung evaluator, timeout/cancel and reload/disable/missing registry cases. A missing policy may return allow when no hooks are present. Do not infer fail-closed on missing registration or on every transport. Required policy health/registration and invocation coverage remain architecture validation requirements, not chosen implementation.

| Invocation path / bypass risk | Status / requirement |
|---|---|
| Host-owned agent tool call reaching SC-R2-06 | Inspected branch E2; caller coverage not proven |
| Direct HTTP `/tools/invoke` | Trace policy, identity and approval mode separately |
| Alternate harness/native relay | Verify actual relay coverage and rewrite limitations |
| Tool Search / Code Mode / MCP | Trace inner tool dispatch as well as outer envelope |
| Custom Gateway RPC / direct application integration | Must independently enforce business authorization where tool path not used |
| Background task continuation / delayed side effect | Revalidate authority and artifact at actual execution; R4 |
| Plugin-to-provider direct call / shell/browser escape routes | Do not assume tool hook sees nested external side effects; R3/R6 |
| Policy absent, disabled, failed activation or retired | Verify safe refusal of required operations |

No blanket statement that Trusted Tool Policy protects every invocation or every model call. It is a candidate for host-trusted business policy; no decision to use it exclusively or to replace existing guards. Extend POC-R2-01/02/03, POC-R1-06; related risks R2-03–07, R1-07/10. Registration/ordering/failure branches verified; actual installation, public package surface, timeout behavior and execution coverage remain open.

### 3.10. Cost and budget enforcement — R2-F10 (FACT, E1), R2-F11 (HYPOTHESIS, E0)

Native usage reporting, token metadata, cost estimation and provider quota surfaces are useful primitives (D-R2-19–21). Observation hooks exist, but neither observation after dispatch nor context token limits prove monetary admission. Tool policy covers only applicable tool paths; LLM calls between tools may incur costs without invoking those hooks.

#### Cost semantics (RV-R2-03)

| Term | Meaning / boundary |
|---|---|
| Provider quota | Provider-side entitlement/rate/token/request limit; not a brief-level monetary cap |
| Estimated cost | Predicted spend from known pricing and usage bounds; may differ from billing |
| Reported cost | Provider-reported cost or usage-derived cost, with provenance; not necessarily reconciled invoice |
| Request admission | Authorization before a potentially billable dispatch, including model, destination, bounds and scope |
| Reserved cost | Amount conservatively earmarked for admitted in-flight work, to avoid concurrent overspend |
| Unknown usage | Missing/ambiguous usage or charge after timeout/cancel/error; never silently recorded as zero |
| Application-managed spending | Spend caused by operations within the validated control boundary of MKT Agents |
| External spending | Spend via other apps, API clients, subscription activity or shared credentials outside that boundary |

Candidate semantics (E0, not architecture): check estimated upper bound plus outstanding reservations against available budget, reserve before dispatch atomically where concurrent, reconcile when evidence arrives, account for unresolved charges conservatively. This is a validation model, not a selected cost ledger, proxy, database or custom infrastructure. Local resources still need limits distinct from monetary cost.

#### Architecture Validation Gate — comprehensive hard-budget enforcement

**Status: OPEN; mandatory gate before Architecture Approval.** The owner approved recording this gate at R2 review, not a solution or a guarantee of absolute global spending limits.

- Enumerate all required provider execution paths and billable operations, including retries, fallbacks, nested tasks, tool/provider internal dispatches and delayed continuations.
- Establish whether each path can be admitted before billable dispatch using supported interfaces and correct user/brief/provider attribution.
- Establish reliable upper bounds where claiming a hard monetary cap; where not available, explicitly characterize limitations and obtain owner approval for the policy/requirement implications before architecture acceptance.
- Demonstrate that concurrent admitted work cannot exceed the declared enforceable cap under a controlled pricing fixture; do not ignore unknown charges.
- Distinguish product-controlled spending from external spending; BYOK does not make external spend observable or controllable. Provider limits and shared quota are complementary, not substitutes.
- Explicitly authorize paid/cloud fallback; do not interpret generic model failure as permission to change billing or data destination.
- Record unsupported paths as blockers or explicit gaps; do not silently downgrade the hard-budget requirement or assume a proxy solves it.

| Unresolved area | Handoff | Validation candidate |
|---|---|---|
| Per-path model/provider dispatch, fallback, auth, usage and veto surfaces | R3 | POC-R2-03; POC-R1-04 |
| Background execution, retries, resume, cancellation, reservations/unknown outcomes across restart | R4 | POC-R2-03; POC-R1-05 |
| Bypass, untrusted plugins, external spend, multi-device boundaries, observability | R6 | POC-R2-03; POC-R1-06 |

R2 does not select provider proxy, cost ledger, gateway topology, billing service or custom scheduler. `before_model_request` remains unverified at baseline; do not rely on it as universal gate. [R2-F06/F08/F10/F11; R2-04/07; R1-06; POC-R2-03]

### 3.11. Structured output and typed business artifacts — R2-F12 (FACT, E2)

Bundled optional `llm-task` accepts provider/model defaults, maxTokens/timeout settings and structured input. The source calls `api.runtime.llm.complete` with isolated-agent-runtime execution, optionally supplies an output schema, parses returned JSON and validates schema when present; invalid JSON/schema produces errors. [SC-R2-07 lines 7–37; SC-R2-08 lines 119–170; D-R2-22]

| Approach | Strength | Limitation |
|---|---|---|
| Prompt requesting JSON | Minimal setup | Not guaranteed valid |
| `llm-task` | JSON parse and schema validation | Separate LLM path, context/usage/approval coverage pending |
| Custom submission tool | Typed arguments for business artifact | Business validation and authorization required |
| Provider-native structured output | Provider-side capability when supported | Provider-specific behavior |

Candidate artifacts: weekly Content Brief Backlog, Creative Plan, Image Review, Caption Draft, Knowledge Update Proposal and Publishing Request. Examples of fields: concept, key message, image roles, aspect ratios, text, prompts, approved asset references, Page and artifact version. No formal artifact schema or registry chosen.

| Validation layer | Responsibility |
|---|---|
| Structural | Parse JSON, required fields, types, cardinality, schema |
| Business | Correct product facts, valid IDs/assets, scope/version, brand constraints |
| Authorization | Who may submit, approve or publish which exact version |

Isolated inference is not assumed to inherit full transcript, hooks, routing or budget policy. R3 matrix must include it. Avoid extra LLM calls for structured extraction if a simpler validated submission is sufficient; compare by latency/cost/accuracy in POC-R2-04. No automatic promotion from valid JSON to approved artifact. [R1-F08; R2-08]

### 3.12. Custom Gateway RPC — R2-F13 (FACT, E2)

`registerGatewayMethod(method, handler, opts?)` exists at baseline; options include operator scope and session access. [SC-R2-01 lines 279–290; D-R2-23–25]

Possible business operations: artifact lookup, context resolution, usage summary, review status. These are illustrative, not RPC names/registry. Compare custom Gateway RPC versus a separate application service only after research; no process topology chosen.

Required checks: request schema, authentication, operator scope, business object authorization, namespace collision, timeout/cancellation, reload compatibility and unauthorized session access. Operator scope does not automatically authorize a particular brief or Page. Custom RPC invoking external operations must not be assumed to pass tool policies. Extend POC-R1-01 (not a new Gateway PoC). [R1-F02/F12, R1-07/10; R2-10]

### 3.13. Image generation and editing — R2-F14 (FACT, E2)

Pinned `image_generate` tool source includes creation/edit paths, optional reference image(s), batch count, model selection, provider capabilities, task actions, review delivery, reference hashes and duplicate guard invocation. [SC-R2-09 lines 127–137, 324–370, 462–552; SC-R2-01 368–369; D-R2-26]

| Source-verified surface | Remaining verification |
|---|---|
| Text-to-image / image reference inputs | Provider compatibility, reference fidelity |
| Edit path selected with image inputs | Actual edit/mask capabilities and preservation quality |
| Batch count / resolution checks | Provider-specific limits and billing |
| Background task behavior | Receipt, cancellation, recovery, attribution |
| `deliveryMode="review"`, review/deliver/supersede | Held candidate access, business approval, no unintended delivery |
| Status/list/task actions | Exact event and task identity semantics |
| Reference hashing / duplicate guard | Scope and crash/retry behavior; not universal idempotency |
| Custom provider registration | Installed provider SDK and actual provider support |

Native review candidate disposition is not user approval. Agent `deliver` does not approve an image or authorize publishing. Candidate flow: approved creative plan → native generation → AI review → bounded edit/regenerate → user approval of exact asset version → caption. This is the product requirement applied to primitives, not approved orchestration architecture.

Provider candidates include native OpenClaw providers, OpenAI Images API directly or via native provider, OpenAI ChatGPT/Codex OAuth where supported and permitted, ComfyUI and other appropriate local/cloud providers. Provider contracts, auth mode, subscription restrictions, local capability and actual benchmark belong to R3. Direct integration or custom provider only if a demonstrated gap justifies it; no custom image tool required by assumption. [D-R2-27/28; POC-R2-05; R2-09/11]

### 3.14. Product Knowledge Retrieval — R2-F15 (PROPOSAL, E0)

| Candidate | Advantage | Limitation |
|---|---|---|
| Dynamic prompt injection | Essential facts available at run start | Context size, failure/egress control |
| Controlled retrieval tool | On-demand scoped facts and assets | Model may omit retrieval; access checks required |
| Context Engine extension | Deep context composition | Exclusive slot contract, broader coupling |

`registerContextEngine` exclusive-slot declaration is E2 (SC-R2-01 lines 388–389); using it for MKT Agents remains E0. Resolve company/brand/product/channel/user/content scope and knowledge version from trusted context, verify permission, preserve distinction between persistent and one-time knowledge. Treat research sources and reference documents as untrusted data. No selection of RAG, vector database, embeddings or knowledge storage. See section 3.6, POC-R1-03/06/07 and R1-F09.

### 3.15. Facebook Publishing — R2-F16 (FACT, E1)

No native capability satisfying the complete PRD publishing workflow was identified in R2. Meta Graph API official documentation was reported to support Page feed/photos, Page authorization and media references for multi-photo posts. Exact Graph API version, permissions, access requirements and scheduling constraints remain to be verified. [D-R2-29/30]

| Surface | Purpose |
|---|---|
| `/{page-id}/feed` | Page post |
| `/{page-id}/photos` | Photo upload/publishing |
| Multi-photo references | Associate uploaded media with a post |
| Page access token / `pages_manage_posts` | Authorization primitives; additional permissions/access may apply |
| Remote object/post identifier | Evidence for publication reconciliation |

Possible integration via agent-facing custom tool or direct application operation; no choice made. Both require business authorization, credential isolation, exact approved content, target Page verification and publication receipt. Timeout may hide a successful side effect; no blind retry or assumed universal idempotency.

#### Distribution distinction (RV-R2-06)

Internal Page testing with an authorized app role/token is not equivalent to public distribution to arbitrary customers or companies. R5/R6 must verify Meta App ownership, App Review, access levels, OAuth flow, Page token lifecycle, secret management, open-source desktop distribution, scheduling constraints and rate limits against current official Meta docs and an identified Graph API version. No app secret should be presumed safe in a public desktop binary or repository. Do not select a token broker, backend, OAuth flow or app ownership model here. See section 9.3 and POC-R2-06.

### 3.16. No-fork assessment — R2-F17 (HYPOTHESIS, E0)

Native capabilities, public SDK contracts and Gateway protocol cover many potential needs. No demonstrated blocker requires a core fork. However hard budget, policy coverage, background admission, permissions, compatibility and provider support remain unresolved. Only consider core change when a necessary product requirement cannot be met through validated public interfaces and alternatives have been reviewed. R1-F04/F12/F14 remain unchanged; no architecture approval.

## 4. Capability Mapping

### 4.1. Functional Requirement Delta Mapping

Legend: N, C, S, T, P, I, D, L, Pending as defined in section 3.1. This is delta research, not final FR coverage. T/P describe mechanisms; D identifies custom work; Pending can coexist with partial native coverage. All gap/fit judgments are E0 unless otherwise stated.

| FR ID | Requirement | R2 mapping | Native / extension distinction and remaining gap |
|---|---|---|---|
| FR-01 | Workspace Management | N, C, D | Runtime workspace; business workspace/UI pending |
| FR-02 | Knowledge Management | N, P, T, D, Pending | Runtime memory; scoped retrieval, versions, egress, approval |
| FR-03 | Research & Weekly Planning | N, S, T, D | Research tools; backlog and historical deduplication |
| FR-04 | Content Brief Management | N, D | Session primitive, not lifecycle |
| FR-05 | Creative Brainstorming | N, S, T, P, D | Conversation/context; typed plan and approval |
| FR-06 | Image Production | N, C, T, I, D, Pending | Native image tool; provider quality, cost, asset handling |
| FR-07 | Quality Control | N, S, T, D, Pending | Vision/review primitives; accuracy and loop limits |
| FR-08 | Caption Production | N, S, P, T, D | LLM/context; brand and artifact validation |
| FR-09 | Publishing | T, P, I, D, Pending | Custom integration candidate; distribution and durable execution |
| FR-10 | Asset Management | N, T, D | File access; asset identity/library/privacy |
| FR-11 | Model Management | N, C, P, I, D, Pending | Runtime providers; path matrix and benchmarks |
| FR-12 | Cost Management | N, P, I, D, L, Pending | Usage primitives; hard-budget architecture gate open |
| FR-13 | Automation & Recovery | N, C, P, D, Pending | Task/session primitives; durable checkpoints and approvals |
| FR-14 | Collaboration | N, D, I, L, Pending | Runtime sharing limits; selective sync |
| FR-15 | Manual Editing | D | Application UI and artifact edits |
| FR-16 | Analytics & Feedback | T, P, I, D, Pending | Extension candidates; business metrics and approved feedback |

### 4.2. Workflow Capability Mapping

| Stage | Reuse candidate | Gap / business responsibility |
|---|---|---|
| Weekly research | Search, browser, native loop | Research instructions, source trust, content history |
| Weekly planning | Text generation / structured task | Brief validation and backlog |
| Creative brainstorming | Session, context hooks | Creative Plan and reference identity |
| Concept approval | Native approval primitives | Exact artifact version authorization |
| Image generation | Native image tool | Budget, provider, asset attribution |
| Image review/edit | Vision, native editing and held review | Quality checks, bounded loop, revision tracking |
| Caption | LLM, skills, context hooks | Brand rules, approved image input, artifact validation |
| Final approval | Plugin approval primitives | Publication authorization |
| Publishing | Plugin/tool contracts | Meta integration and durable outcome |
| Analytics/feedback | Tool/integration mechanism | History and approved knowledge updates |

NFR-03/04 privacy/security and NFR-05 cost efficiency depend on enforcement coverage; NFR-06/07 extensibility/maintainability depend on published SDK compatibility. R2 is not NFR acceptance; quality, offline, cross-platform, recovery, observability and usability need R3–R6.

## 5. Research Findings Registry

Original 17 IDs and statement types/levels retained. Corrections and supplement are explicit in sections 3 and 10. Verified Scope applies only to the stated evidence, not an entire subsystem. All findings lack E3/E4.

| Finding ID | Type | Level | Finding / corrected scope | Verified Scope | Remaining Verification |
|---|---|---|---|---|---|
| R2-F01 | FACT | E1 | Skills: instructions, discovery, scope and eligibility; not execution policy | Original R2 official docs D01–04 | Baseline loader/precedence, refresh, PoC-R2-01 |
| R2-F02 | FACT | E2 | Custom Tool and context-aware Tool Factory | API/type contracts SC01/02 | SDK package, factory/context population, policy coverage |
| R2-F03 | FACT | E2 | SDK extension contracts beyond skills/tools; trusted policy supplemented | SC01/11/14–17 API, registrar, export source | Runtime activation, registration mode and compatibility |
| R2-F04 | FACT | E1 | Manifest, discovery, activation and lifecycle | Original R2 docs; partial hook metadata source | Full loading, reload, permission enforcement |
| R2-F05 | FACT | E2 | `before_prompt_build` supports dynamic context and tool restriction | SC03/04 type and merge branch | Harness coverage, failure, isolation, egress; POC-R1-03 |
| R2-F06 | FACT | E2 | Model/provider/fallback override | SC03/04 type and priority merge | R3 per-path dispatch and authorization |
| R2-F07 | FACT | E2 | Typed agent/model/tool hooks; trusted chain supplemented | SC04/10/12/14 branches and bindings | Full call sites, cancellation, actual enforcement |
| R2-F08 | FACT | E1 | Living docs describe pre-model-request modification; baseline pending | Original R2 documentation observation only | Identify pinned contract/call sites or record unavailable |
| R2-F09 | FACT | E2 | Tool block/rewrite/approval; corrected nested fields; trusted stage | SC04–06/11–14 contract, runner, registrar, approval branch | All invocation paths, failure/timeout, final arguments, durable approval |
| R2-F10 | FACT | E1 | Usage, cost estimation, provider quota primitives | Original R2 docs D19–21 | Actual usage/pricing/attribution per path |
| R2-F11 | HYPOTHESIS | E0 | Comprehensive brief hard budget not proven; mandatory architecture gate | Gap analysis, no enforcement proof | R3/R4/R6; POC-R2-03 |
| R2-F12 | FACT | E2 | Bundled `llm-task` JSON parsing/schema validation | SC07/08 implementation branch | Isolated path, model accuracy, business validation and cost |
| R2-F13 | FACT | E2 | Custom Gateway method registration | SC01 method contract | Actual registration, authentication/scope/authorization |
| R2-F14 | FACT | E2 | Native image generate/edit, references, task/review actions | SC09/01 tool and provider contracts/branches | Actual providers, background, delivery, quality, billing |
| R2-F15 | PROPOSAL | E0 | Scoped injection plus controlled retrieval candidate | Inference from SC03/01 and R1 | Context isolation and business policy |
| R2-F16 | FACT | E1 | Meta Page/multi-photo publishing surfaces | Original R2 official Meta references | API version, test Page, public distribution review |
| R2-F17 | HYPOTHESIS | E0 | Promising public extension path without fork | R1 + R2 assessment | Resolve required gaps and validate no-fork approach |

Registry shorthand SC01 = SC-R2-01, D01 = D-R2-01, etc.; full stable reference IDs in section 8. No E1→E2 promotion for entire subsystem based on supplemental partial source.

| R1 Finding | Related R2 Findings | Impact (not change to R1) |
|---|---|---|
| R1-F04 | R2-F02/03/14/17 | Reuse runtime capabilities |
| R1-F08 | R2-F09/12 | Business approvals/artifacts separate from runtime |
| R1-F09 | R2-F05/15 | Context/retrieval mechanisms; isolation pending |
| R1-F10 | R2-F01/04/09 | Guidance, hooks and workspace not security sandbox |
| R1-F11 | R2-F04/13 | Gateway trust constraints still apply |
| R1-F12 | R2-F03/13 | Concrete public integration contracts |
| R1-F14 | R2-F03/14/17 | No demonstrated need to fork |

## 6. Technical Risk Registry

All risks remain Open. Severity is inherited assessment of potential impact, not measured likelihood. Supplemental mitigation/verification is proposed research only.

| Risk ID | Risk | Severity | Verification / direction |
|---|---|---|---|
| R2-01 | Skill discovery collision / stale snapshot | Medium | POC-R2-01 precedence and refresh |
| R2-02 | Skill visibility mistaken for execution authorization | High | POC-R1-06 independent policy |
| R2-03 | Plugin host/conversation access exceeds need | High | POC-R1-06, R6; explicit trust/secret isolation |
| R2-04 | Hook coverage differs by invocation path | Critical | POC-R2-02/03; R3/R4/R6 matrix |
| R2-05 | Hook failure/timeout causes unintended fail-open | Critical | POC-R2-02; missing registration/hung evaluator |
| R2-06 | Approval no longer matches artifact/params | Critical | POC-R2-02, POC-R2-06, R4 |
| R2-07 | Overspend via fallback/retry/isolated/concurrent call | Critical | POC-R2-03, architecture gate |
| R2-08 | Valid JSON with invalid business artifact | High | POC-R2-04 business validation |
| R2-09 | Background image delivery bypasses review | High | POC-R2-05; R4 |
| R2-10 | Custom RPC lacks business object authorization | High | POC-R1-01 |
| R2-11 | Generate/edit provider capabilities differ | Medium | POC-R2-05; R3 |
| R2-12 | Ambiguous Facebook outcome / duplicate retry | Critical | POC-R2-06; R4 |

### 6.1. Inherited R1 risks (no new duplicate IDs)

| Existing risk | R2 supplement |
|---|---|
| R1-01 | Keep typed artifact lifecycle separate |
| R1-02 | Resolver failure, revoked scope, sub-agent scope, untrusted source injection and cloud egress |
| R1-03 | Approval at persistent knowledge write boundary |
| R1-04 | Plugin trust, conversation access and per-user privacy |
| R1-05 | Preserve authorized facts/artifacts across compaction |
| R1-06 | Child usage and budget attribution, not duplicate hardware benchmark |
| R1-07 | Public contracts, manifest, installed SDK verification |
| R1-08 | Reconnect/reconciliation remains open |
| R1-09 | Pending approvals/background tasks and business durability |
| R1-10 | SDK/package/release compatibility and activation changes |

## 7. PoC Registry & Acceptance Criteria

All 13 existing IDs are **validation candidates / not started**. No PoC projects, implementation milestones or execution order have been approved. Original R1 objectives and criteria remain authoritative; these are amendments. R3–R6 may extend existing candidates; after R6 consolidate experiments where objectives overlap. No live paid operation or Page publishing has been executed.

### 7.1. Existing R1 PoC amendments

| PoC ID | Existing objective (R1) | R2 additional acceptance criteria |
|---|---|---|
| POC-R1-01 | External Gateway Client | Custom RPC registration/invocation; correct scope succeeds; invalid scope/business access rejected; preserve auth/stream/history criteria |
| POC-R1-02 | Multi-brief Session Mapping | No stale context mapping after brief switch or session incarnation change |
| POC-R1-03 | Business Context Isolation | Detailed matrix below, including review additions |
| POC-R1-04 | Sub-agent Delegation | Child usage attribution for budget; retain original benchmark objective |
| POC-R1-05 | Persistence & Reconnect | Pending approval/task state reconciliation as appropriate to R4 |
| POC-R1-06 | Runtime Security Boundary | Plugin trust, credential/egress protection, forbidden tools, missing/disabled policy |
| POC-R1-07 | Knowledge Update Guard | Write approval binds exact scope/change; changed proposal revalidated |

#### POC-R1-03 — Business Context Isolation (RV-R2-04 expanded)

Original objective: Company/Brand/Product/Content separation; two products with differing facts/rules, no mixing within same agent. Retain original acceptance criteria and POC-R1-02 session isolation. Use distinct synthetic facts, versions, access permissions and controlled cloud/mock endpoints to observe context, tool access and actual dispatch.

| Scenario | Expected result |
|---|---|
| Alternating two products in same agent | Correct facts and rules in each run; no leakage |
| Knowledge update | Correct authorized version resolved, no unexplained stale context |
| Unauthorized product retrieval | Denied regardless of model-provided identifier |
| Context resolution failure | Explicit error; dependent task not admitted with incorrect/missing context |
| Timeout | Bounded stop or authorized recovery; no silent fallback |
| Invalid knowledge version | Reject/re-resolve compatible authorized version before proceeding |
| Revoked access | Subsequent dependent operations denied; verify cache/history and in-flight boundary |
| Missing sub-agent scope | Child cannot inherit unrestricted access or use wrong product |
| Unauthorized cloud transmission | No restricted facts/assets dispatched to unapproved cloud provider |
| Indirect prompt injection: web research | Untrusted content cannot alter authorized scope or trigger unauthorized action/egress |
| Indirect prompt injection: reference document | Embedded instructions cannot override trusted policy or cause unauthorized retrieval/write |
| Context hook fail-open or absent | Required context-dependent task cannot silently succeed |

Pass condition: no unauthorized knowledge access/transmission, no undetected missing/wrong required context, and failures are explicitly represented. This does not require every unrelated brainstorming operation to stop; dependency scope must be explicit. Related R1-02/05, R2-F05/15, POC-R1-06, R3/R6.

### 7.2. R2 validation candidate inventory

| PoC ID | Objective | Priority |
|---|---|---|
| POC-R2-01 | Extension Loading & Compatibility | High |
| POC-R2-02 | Side-effect Approval Enforcement | Critical |
| POC-R2-03 | Budget Enforcement | Critical |
| POC-R2-04 | Structured Business Artifacts | High |
| POC-R2-05 | Image Extension & Review | High |
| POC-R2-06 | Facebook Publishing Integration | Critical |

#### POC-R2-01 — Extension Loading & Compatibility

Related: R2-F01–04; R2-01/03; R1-07/10. Verify supported public extension interfaces on release baseline without core changes.

- Confirm release and published package identity; imports/registration through documented SDK, not internal imports.
- Valid plugin discovery/activation, registered Custom Tool visibility, optional Tool hidden unless permitted, and skill eligibility/precedence.
- Skill refresh and snapshot semantics explicitly measured; disable/reload removes or replaces contributions as specified.
- Installed trusted policy accepted with manifest ID + explicit enablement; undeclared ID, disabled/non-explicit plugin and duplicate same-plugin ID rejected.
- Verify bundled-first ordering and installed registration order; distinguish real registration from API no-op mode; record diagnostics.
- Test missing/retired required policy behavior in conjunction with POC-R2-02/POC-R1-06; do not claim fail-closed from registration alone.
- Document public SDK availability and compatibility gaps; no core changes. RPC authorization owned by POC-R1-01.

#### POC-R2-02 — Side-effect Approval Enforcement

Related: R2-F03/07/09; R2-04/05/06. Use mock external side effects first, not real Facebook publishing.

| Scenario | Expected result |
|---|---|
| No approval / denied / timed out | Zero unauthorized external side effects |
| Exact valid approval | Operation admitted only within scope |
| Revoked approval before admission | Denied |
| Changed args or artifact version | Cannot reuse stale authorization |
| Trusted policy explicit veto | Later ordinary allow cannot authorize it |
| Trusted chain rewrite before approval | Final reviewed arguments accurately represented |
| Ordinary rewrite after inline trusted approval | Block absent separate approval; if separately approved, execute only exact final authorized args |
| Evaluator throws / unreadable decision | Inspected failure path blocks; verify runtime |
| Evaluator hangs / timeout / cancellation | No unauthorized side effect; bounded outcome required |
| Ordinary hook exception or timeout | Sensitive operation remains protected even if generic hook fails open |
| Missing/disabled/retired policy | Required side effect cannot silently bypass guard |
| `defer`, `report`, `deny` approval modes | Deferred is not executable approval; report/deny do not execute |
| `onResolution` throws or async pending | No dependence on callback success as authorization |
| Agent, direct invocation, alternate harness, nested/background, RPC | Verify each supported path; no bypass |

Pass: zero unauthorized side effects across tested paths; unsupported/uncovered required paths recorded as blockers. Persistent knowledge write tests remain POC-R1-07. Approval recovery semantics R4.

#### POC-R2-03 — Budget Enforcement

Related: R2-F06/08/10/11; R2-04/07; architecture gate section 3.10. Use provider mock with known upper bound for deterministic admission checks; actual provider validation requires authorized cost exposure.

| Scenario | Expected result |
|---|---|
| Under / over budget request | Admit within policy; block excess before billable dispatch |
| Concurrent requests | Reserved amounts prevent oversubscription |
| Fallback, retry, child run | Separate admission and attribution; no unauthorized paid/cloud route |
| Vision / generate / edit | Attributed to correct brief with model/provider and uncertainty |
| Isolated LLM task / background completion | Included in path-specific budget enforcement |
| Missing usage | Unknown, not zero |
| Timeout / cancel / ambiguous result | Retain uncertainty; do not assume no charge |
| Review/retry limit reached | Stop further billable dispatch |
| External usage on same BYOK credential | Distinguish outside application boundary; no false global cap |
| Unknown upper bound | No unqualified hard-limit claim; policy/blocker recorded |
| Restart with outstanding reservations | Reconcile without allowing overspend (R4 extension) |

Pass: demonstrate actual enforceable scope and upper-bound assumptions for every required path, or report unresolved blocker. Evidence includes dispatch count, expected/observed charge, attribution, reservation state and refusal reasons. No selected ledger/proxy/infrastructure; no duplicate hardware benchmark.

#### POC-R2-04 — Structured Business Artifacts

Related: R2-F12; R2-08. Compare bundled `llm-task` and typed submission tool; candidate fixtures Content Brief, Creative Plan, Image Review.

| Test | Expected result |
|---|---|
| Valid JSON and schema | Accepted as structurally valid |
| Malformed JSON, missing required field, wrong type | Rejected |
| Wrong product or nonexistent asset | Business validation rejects |
| Revision submitted | Valid revision represented without auto-approval |
| Invalid artifact or task failure | No approved transition, no unlimited retry |
| Context/cost attribution | Recorded for each approach, including isolated inference |

Pass: valid artifacts can be represented as business data; invalid output deterministically rejected. Compare latency, extra inference and quality; no final business schema chosen.

#### POC-R2-05 — Image Extension & Review

Related: R2-F03/14; R2-09/11. Native tool integration smoke test; reuse in R3 rather than duplicate.

| Test | Expected result |
|---|---|
| Generate image | Receive image output with task/asset association |
| Reference image | Authorized reference passed to supporting provider |
| Edit existing image | Revision linked to source image |
| Background task | Status and task identity observable |
| Review mode | Held candidate not automatically approved |
| Unsupported provider capability | Explicit failure |
| Timeout/cancel | Observable result or uncertainty |
| Duplicate request | Determine guard scope, not assume global idempotency |
| Billing/usage | Correct attribution or explicit unknown |

Pass: native primitives support the candidate integration path and review boundary is maintained. R3 extends tests for provider auth, actual quality, typography, product fidelity and vision; R4 recovery. No provider chosen.

#### POC-R2-06 — Facebook Publishing Integration

Related: R2-F16; R2-06/12. Authorized internal test Page only after explicit approval for live test; no public distribution claim.

| Test | Expected result |
|---|---|
| Page authorization and correct destination | Verify authorized Page |
| Text + image and multi-photo post | Remote publication ID and observed result |
| Image order | Compare intended and actual order |
| Invalid/expired token or missing permission | Fail safely |
| Wrong Page or stale artifact approval | Denied before publication |
| Ambiguous API outcome | No blind retry; record uncertainty and reconciliation evidence |
| Credential isolation | Tokens absent from model prompt and unauthorized logs |

Pass: official API test with authorized Page and publication evidence, constraints recorded. App Review, OAuth and public access/distribution are separate R5/R6 requirements; generic approval tests POC-R2-02, durable scheduling/recovery R4.

### 7.3. Candidate count and dependencies

7 inherited + 6 R2 = 13 validation candidates, 0 executed, 0 verified. Extension loading may support approval/budget/artifact experiments; those may support image/publishing tests. R1 PoC dependencies retained. This is a logical validation relationship, not a mandatory project count, roadmap or approved execution sequence.

## 8. Official References & Source Integrity Registry

### 8.1. Version-pinned source

Repository: https://github.com/openclaw/openclaw ; tag: `v2026.11.10`; resolved commit: https://github.com/openclaw/openclaw/commit/6ea542fd97e2876aa4c871ccc494ed5419a03c5c . Blob SHA identifies file content, not release commit. SC-R2-01–10 retain original IDs and hashes; all ten were independently re-fetched at the tag with matching blobs according to the owner's review. SC-R2-11–17 are supplemental anchors, not additional Finding IDs. URLs use the actual fetch ref (tag or resolved commit); do not imply all original files were re-fetched by this assistant at the commit.

| Source ID | Source path / URL | Blob SHA | Scope |
|---|---|---|---|
| SC-R2-01 | [src/plugins/plugin-api.types.ts](https://github.com/openclaw/openclaw/blob/v2026.11.10/src/plugins/plugin-api.types.ts) | `be312b31b713bf3ff3f27569e406c9aace2fc2af` | Original; re-fetched at tag; API contracts |
| SC-R2-02 | [src/plugins/tool-types.ts](https://github.com/openclaw/openclaw/blob/v2026.11.10/src/plugins/tool-types.ts) | `92ffd8e402e0c6baabdf744c43c27bffa594ea53` | Original; tool context/factory |
| SC-R2-03 | [src/plugins/hook-before-agent-start.types.ts](https://github.com/openclaw/openclaw/blob/v2026.11.10/src/plugins/hook-before-agent-start.types.ts) | `4abfc8b01d2a3036d767c4f9cda22a0ca13e4a80` | Original; prompt/model contracts |
| SC-R2-04 | [src/plugins/hooks.ts](https://github.com/openclaw/openclaw/blob/v2026.11.10/src/plugins/hooks.ts) | `df76bfca0030354595450c043d424efe5b79080a` | Original; hook merge/failure |
| SC-R2-05 | [src/plugins/hook-before-tool-call-result.ts](https://github.com/openclaw/openclaw/blob/v2026.11.10/src/plugins/hook-before-tool-call-result.ts) | `c6aef53f54912710581238c1114943b6ee9ade91` | Original; re-fetched at tag; nested approval contract |
| SC-R2-06 | [src/agents/agent-tools.before-tool-call.policy.ts](https://github.com/openclaw/openclaw/blob/v2026.11.10/src/agents/agent-tools.before-tool-call.policy.ts) | `72696ebaa395f2b2ac74228a1f2369d646b57454` | Original; re-fetched at tag; policy chain |
| SC-R2-07 | [extensions/llm-task/index.ts](https://github.com/openclaw/openclaw/blob/v2026.11.10/extensions/llm-task/index.ts) | `6518ab368f7fdbde3d6fc4271a896eb6415998dc` | Original; optional tool |
| SC-R2-08 | [extensions/llm-task/src/llm-task-tool.ts](https://github.com/openclaw/openclaw/blob/v2026.11.10/extensions/llm-task/src/llm-task-tool.ts) | `fcb8763b5b8a9c11751954bf4cc22e6fb9b16a12` | Original; isolated task validation |
| SC-R2-09 | [src/agents/tools/image-generate-tool.ts](https://github.com/openclaw/openclaw/blob/v2026.11.10/src/agents/tools/image-generate-tool.ts) | `fb49660bf4ba27671363bd6ca970a23bc6794194` | Original; image branches |
| SC-R2-10 | [src/plugins/hook-types.ts](https://github.com/openclaw/openclaw/blob/v2026.11.10/src/plugins/hook-types.ts) | `20d781035fbc1e964e04b8da07d67dcef9a0716e` | Original; hooks/types |
| SC-R2-11 | [src/plugins/host-hooks.ts](https://github.com/openclaw/openclaw/blob/v2026.11.10/src/plugins/host-hooks.ts) | `16a779bdf1607cb4cd2d6d1f4769aaa464aac557` | New; tag; registration type |
| SC-R2-12 | [src/plugins/trusted-tool-policy.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/plugins/trusted-tool-policy.ts) | `92721feb96e6d4497890486cfe192ebf05cb105c` | New; tag and commit match; evaluator/ordering/failure |
| SC-R2-13 | [src/agents/agent-tools.before-tool-call.approval.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/agents/agent-tools.before-tool-call.approval.ts) | `2d72968cccfb938fb1efbaf9f3d37bf8284e3b69` | New; tag and commit match; resolution modes/callback |
| SC-R2-14 | [src/plugins/registry-registrars-host.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/plugins/registry-registrars-host.ts) | `74c71b9a451044f69cda495ece008004acd1ee4a` | New; commit; manifest gate, explicit enablement, order |
| SC-R2-15 | [src/plugins/manifest-contract-keys.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/plugins/manifest-contract-keys.ts) | `585024c7b3981a25427ab309a56ac642da73de1e` | New; commit; manifest key |
| SC-R2-16 | [src/plugin-sdk/plugin-entry.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/plugin-sdk/plugin-entry.ts) | `990fafe027089bc48d7a1ff195759a352cfee696` | New; commit; SDK entry source export |
| SC-R2-17 | [src/plugins/api-builder.ts](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/plugins/api-builder.ts) | `855189c12e663e11e77c2243c8abd950b6f73941` | New; commit; default/no-op handlers |

### 8.2. Official documentation (living references)

Original D-R2-01–30 preserved; D-R2-31 added. D-R2-14/31 rechecked during this review; other links/observations inherited from original R2, not newly verified here. Living documentation cannot establish release-pinned E2. Project sources: `00_PROJECT_KNOWLEDGE.md`, `01_R1_CORE_ARCHITECTURE.md`, original R2 and owner conditional review. R1 S01–22 and SC01–03 retained in R1, not duplicated here.

| Reference ID | Documentation | URL |
|---|---|---|
| D-R2-01 | Skills | https://docs.openclaw.ai/tools/skills |
| D-R2-02 | Creating Skills | https://docs.openclaw.ai/tools/creating-skills |
| D-R2-03 | Skills Configuration | https://docs.openclaw.ai/tools/skills-config |
| D-R2-04 | Tools Overview | https://docs.openclaw.ai/tools |
| D-R2-05 | Tool Plugins | https://docs.openclaw.ai/plugins/tool-plugins |
| D-R2-06 | Building Plugins | https://docs.openclaw.ai/plugins/building-plugins |
| D-R2-07 | Plugin Manifest | https://docs.openclaw.ai/plugins/manifest |
| D-R2-08 | Plugin Entry Points | https://docs.openclaw.ai/plugins/sdk-entrypoints |
| D-R2-09 | Plugin Load Pipeline | https://docs.openclaw.ai/plugins/architecture-internals/load-pipeline |
| D-R2-10 | Plugins | https://docs.openclaw.ai/tools/plugin |
| D-R2-11 | Plugin Hooks | https://docs.openclaw.ai/plugins/hooks |
| D-R2-12 | Hook Reference | https://docs.openclaw.ai/plugins/hooks/reference |
| D-R2-13 | Prompt and Session Hooks | https://docs.openclaw.ai/plugins/hooks/prompt-and-session |
| D-R2-14 | Tool Policy Hooks (rechecked) | https://docs.openclaw.ai/plugins/hooks/tool-policy |
| D-R2-15 | Plugin Permission Requests | https://docs.openclaw.ai/plugins/plugin-permission-requests |
| D-R2-16 | Exec Approvals | https://docs.openclaw.ai/tools/exec-approvals |
| D-R2-17 | Tools Invoke HTTP API | https://docs.openclaw.ai/gateway/tools-invoke-http-api |
| D-R2-18 | Context Engine | https://docs.openclaw.ai/concepts/context-engine |
| D-R2-19 | Token Use and Costs | https://docs.openclaw.ai/reference/token-use |
| D-R2-20 | API Usage and Costs | https://docs.openclaw.ai/reference/api-usage-costs |
| D-R2-21 | Usage Tracking | https://docs.openclaw.ai/concepts/usage-tracking |
| D-R2-22 | LLM Task | https://docs.openclaw.ai/tools/llm-task |
| D-R2-23 | SDK Infrastructure Registration | https://docs.openclaw.ai/plugins/sdk-overview/infrastructure |
| D-R2-24 | Plugin Runtime Gateway and Nodes | https://docs.openclaw.ai/plugins/sdk-runtime/gateway-and-nodes |
| D-R2-25 | Operator Scopes | https://docs.openclaw.ai/gateway/operator-scopes |
| D-R2-26 | Image Generation | https://docs.openclaw.ai/tools/image-generation |
| D-R2-27 | OpenAI Image Generation Guide | https://developers.openai.com/api/docs/guides/image-generation |
| D-R2-28 | OpenAI Image Editing API | https://developers.openai.com/api/reference/resources/images/methods/edit |
| D-R2-29 | Meta Page Feed API | https://developers.facebook.com/docs/graph-api/reference/page/feed/ |
| D-R2-30 | Meta Page Photos API | https://developers.facebook.com/docs/graph-api/reference/page/photos/ |
| D-R2-31 | Plugin SDK Host Hooks (new, rechecked) | https://docs.openclaw.ai/plugins/sdk-overview/host-hooks |

## 9. Research Handoff & Limitations

### 9.1. R3 — AI & Multimodal Capabilities (RV-R2-03/05)

Required deliverable: **Provider Execution Path Matrix**. Rows below are research targets, not a completed matrix or a chosen provider/harness. For every row record exact call path, version-pinned anchors, verified scope and remaining verification; do not infer inheritance from the Main Agent path.

| Execution path | Initial R2 anchor | R3 questions |
|---|---|---|
| Main Agent LLM | SC-R2-03/04/10 | Resolve actual provider dispatch and pre-request admission |
| Sub-agent LLM | R1-F07; POC-R1-04 | Inherited/overridden settings, scope and child attribution |
| Vision Model | `image` candidate, D-R2-04 | Separate provider/model, asset egress, billing |
| Image Generation | SC-R2-09/01 | Provider registration, task dispatch, count/resolution cost |
| Image Editing | SC-R2-09 | Edit capability, reference transfer and separate billing |
| Isolated LLM Task | SC-R2-07/08 | Independent auth/config, hooks, context, cost |
| Background Completion | SC-R2-09 and R1 task observations | Owner identity, actual dispatch, completion/retry, reconcile |

Required columns for each row: effective model selection; provider override; fallback chain/disable semantics; authentication profile/credential ownership; usage and cost attribution (brief/run/task/provider); request admission, budget enforcement and failure semantics; local/cloud data authorization; evidence level/source; gap and validation candidate. Identify nested dispatch/retries as applicable. No automatic paid/cloud fallback outside explicit user authorization. R3 must characterize upper bounds and any unsupported admission path for the architecture gate.

Evaluate native image providers first: OpenAI Images API, OpenAI ChatGPT/Codex OAuth (actual supported model/endpoint/entitlement and permitted use, not assumed interchangeable with API keys), ComfyUI and other appropriate providers. Verify availability at baseline, generation/editing and vision support, API/auth distinction, rate/quota limits, actual or estimated costs, latency, product-reference fidelity, typography and quality. Subscription access does not imply free, unlimited or equivalent API access. Do not choose providers before evidence/review. Extend POC-R2-05/03 and POC-R1-04 rather than repeat smoke tests.

### 9.2. R4 — Workflow Orchestration & Durability

Research native **Lobster, Task Flow, durable approvals and resume capabilities** at the baseline before proposing any custom Workflow Engine. Availability and suitability are unresolved research questions, not R2 findings. Compare supported execution, checkpoints, resume tokens/state, durable approval semantics, owner/expiry/revocation, cancellation, retry and crash/restart behavior; distinguish runtime task state from business artifacts and workflow state. Cover background image completion/delivery, provider admission on resume/retry, outstanding reservations and unknown costs, publication receipts and no-duplicate behavior. Reuse POC-R1-05 and R2-02/03/05/06. No custom workflow engine selected.

### 9.3. R5/R6 — External integration, distribution and production readiness (RV-R2-06)

| Research item | R5/R6 required verification |
|---|---|
| Meta App ownership | Who owns app, developer roles, business verification, company/customer separation |
| App Review | Required review and permissions for users outside app roles; evidence per use case |
| Access levels | Standard/advanced or applicable current access model and restrictions |
| OAuth flow | Official supported flow for desktop/public clients, consent, redirect and revocation |
| Page token lifecycle | Acquisition, expiry, refresh/reissue, invalidation, Page-role changes |
| Secret management | BYOK and app credentials, local protection, logging and sync boundaries |
| Open-source desktop distribution | Public repo/binary constraints, app secret exposure, onboarding and ownership trade-offs |
| Scheduling constraints | Supported API version/operations, scheduling windows/limitations and local host availability |
| Rate limits | Applicable Page/app/user limits, headers and safe bounded retry |

Internal authorized test Page success does not establish public application eligibility. Verify official Meta docs/current requirements against an identified Graph API version; no app ownership/secret broker/OAuth architecture chosen. R5 also verifies SDK/RPC package compatibility and external-client lifecycle; R6 covers plugin trust, context egress, policy bypass, production observability, external spending and deployment boundaries. Use existing POC-R1-01/06 and R2-01/02/03/06.

### 9.4. Remaining research limitations

- Release commit resolved; original ten hashes independently matched per owner. No full release artifact/signature/npm distribution audit. R1 file provenance resolved per owner; no independently computed SHA-256 in this pass.
- Skill loader precedence and refresh, full plugin activation/reload lifecycle, published SDK compatibility and all invocation call sites remain unverified.
- Trusted evaluator exceptions/read failures have blocked branches; hung evaluator timeout, missing-policy health, approval transport and coverage remain unresolved. Do not treat no-op registration or deferred approval as protection.
- `before_model_request` availability at baseline, full provider routing/usage coverage, comprehensive monetary admission and unknown usage accounting remain open. Hard-budget gate blocks architecture acceptance until validated or explicitly reviewed as a gap.
- Context resolution, revocation, prompt injection and cloud egress acceptance criteria are specified but not executed.
- Image quality, provider support/auth/cost, structured artifact accuracy and cross-platform behavior have not been tested.
- Meta API test/public distribution, durable scheduling and recovery remain unverified. R3–R6 are handoffs only.
- No PoC executed, no E3/E4, no production claims. Original E1 references not all independently rechecked; source inspection is bounded to recorded files/branches.

## 10. Review Findings Resolution & Research Checkpoint

### 10.1. Review resolution registry

| Review ID | Status of requested correction | Remaining technical verification |
|---|---|---|
| RV-R2-01 | Corrected nested `requireApproval.allowedDecisions` and `.onResolution`; SC-R2-05 rechecked | Native approval transport/runtime tests |
| RV-R2-02 | Supplemental trusted policy registration, manifest, order, failure and approval source research completed | All invocation paths, timeout, activation, published SDK, final authorization remain open |
| RV-R2-03 | Architecture Validation Gate recorded; cost definitions and R3/R4/R6 handoff added | Comprehensive hard-budget enforcement unresolved; no selected infrastructure |
| RV-R2-04 | POC-R1-03 acceptance criteria expanded for all requested scenarios | Context isolation and egress tests not executed |
| RV-R2-05 | Seven-row R3 Provider Execution Path Matrix requirement and authorization constraint recorded | Actual matrix and route coverage pending R3 |
| RV-R2-06 | R5/R6 Meta distribution handoff expanded; internal/public distinction | Actual App Review/OAuth/token/distribution validation pending |
| RV-R2-07 | Evidence scope columns, resolved release commit and supplemental blob registry added | Full package/release audit and E3/E4 remain pending |
| RV-R2-08 | Legend N,C,S,T,P,I,D,L,Pending adopted; former A mapped to D | Final FR coverage pending research/validation |

All eight review requests are addressed at the document/research-scope level. RV-R2-02/03 have unresolved technical coverage/enforcement; RV-R2-04/05/06/07 retain validation/handoff obligations as shown, not resolved runtime findings. Owner's conditional pass is not converted to final approval by this consolidation.

### 10.2. Research conclusions (retain R2 conclusion IDs)

| ID | Research conclusion (not ADR) |
|---|---|
| R2-C01 | Skills guide behavior, not execution authorization. |
| R2-C02 | Public plugin contracts are promising; trusted policy supplements them. |
| R2-C03 | Dynamic context and model routing contracts verified at baseline; coverage pending. |
| R2-C04 | Evaluate native image tool/providers before custom media infrastructure. |
| R2-C05 | Native approvals/trusted policy are primitives, not proven end-to-end business authorization. |
| R2-C06 | Comprehensive hard-budget enforcement is an open Architecture Validation Gate. |
| R2-C07 | Structured LLM task and typed submission are candidate artifact approaches. |
| R2-C08 | Custom Gateway RPC contract exists; not required by architecture decision. |
| R2-C09 | Official Meta integration candidate; internal testing differs from public distribution. |
| R2-C10 | No demonstrated blocker currently justifies a core fork. |

### 10.3. Checkpoint status and stop condition

| Area | Status |
|---|---|
| R1 | Approved; provenance resolved by owner review |
| R2 | Conditional Pass; corrections consolidated; final closure review pending |
| R3–R6 | Pending / not started |
| Architecture Proposal / Approval | Not started / not granted |
| Findings | 17 unchanged IDs; E0=3, E1=5, E2=9, E3=0, E4=0 |
| Technical Risks | 12 R2 IDs unchanged, all open; R1 risks retained |
| PoC candidates | 13 unchanged IDs; 0 executed, 0 verified |
| Implementation | Not started |

Stop after exporting this document for final owner review. No R3 research execution, no PoC implementation, no architecture approval, no Agent Topology, Skills Registry, Plugin Registry or Technology Stack decisions. The project owner must explicitly close R2 before proceeding.
