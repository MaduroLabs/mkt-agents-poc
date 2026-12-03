# Canonical coverage scaffold

Status: **Accepted EXP-01 Checkpoint A evidence plus EXP-01B Checkpoint B `IN_PROGRESS`**. X01-01–03 and X01-04 have accepted evidence within their tested scopes; X01-05–17 remain `NOT_RUN` pending the approved harness review and qualified ARM64 runtime execution. Historical `BLOCKED` rows remain governed by their stated dispositions. This file does not promote historical E0/E1/E2 analysis, close the Hard Budget Validation Gate, or release Checkpoint C/D.

## Source ledger

The canonical sources remain authoritative and unchanged:

| Source | Scope retained |
| --- | --- |
| `docs/knowledge/00_PROJECT_KNOWLEDGE.md` | PK v1.2 / PRD v0.3, product boundaries, FR/NFR and registries |
| `docs/knowledge/01_R1_CORE_ARCHITECTURE.md` | R1 findings, risks, capabilities and historical PoCs |
| `docs/knowledge/02_R2_EXTENSIBILITY.md` | R2 findings, risks, extensibility and historical PoCs |
| `docs/knowledge/03_R3_AI_MULTIMODAL.md` | R3 findings, risks, media/quality and historical PoCs |
| `docs/knowledge/04_R4_WORKFLOW_DURABILITY.md` | R4 findings, risks, PKG/RS and historical PoCs |
| `docs/knowledge/05_R5_DESKTOP_INTEGRATION.md` | R5 findings, risks, desktop and historical PoCs |
| `docs/knowledge/06_R6_PRODUCTION_READINESS.md` | R6 findings, risks, acceptance and historical PoCs |
| `docs/knowledge/07_CAPABILITY_GAP_ANALYSIS.md` | G1 v1.0, CAP/GAP/NFR/risk/PoC crosswalk, EP/PKG/RS/UB and six EXP groups |
| `docs/poc/P0_POC_EXECUTION_PLAN.md` | Approved P0 v1.0 execution subsets, boundaries and PRE/POST obligations |

## Registry inventory and crosswalk

The following inventory keeps every canonical identifier in scope. Descriptions, levels, severity, scope and acceptance wording remain in the cited source; this scaffold only supplies bootstrap disposition and future mapping anchors.

### Functional requirements and capabilities

| Registry | Canonical IDs | Source reference | Bootstrap disposition |
| --- | --- | --- | --- |
| FR | FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-07, FR-08, FR-09, FR-10, FR-11, FR-12, FR-13, FR-14, FR-15, FR-16 | G1 §3; R6 §19.1 | Retained; not tested |
| NFR | NFR-01, NFR-02, NFR-03, NFR-04, NFR-05, NFR-06, NFR-07, NFR-08, NFR-09, NFR-10, NFR-11, NFR-12 | G1 §4; R6 §19.2 | Retained; candidate taxonomy is noncanonical; not tested |
| CAP-01 | CAP-01-01, CAP-01-02, CAP-01-03, CAP-01-04, CAP-01-05, CAP-01-06, CAP-01-07 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-02 | CAP-02-01, CAP-02-02, CAP-02-03, CAP-02-04, CAP-02-05, CAP-02-06, CAP-02-07, CAP-02-08, CAP-02-09, CAP-02-10 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-03 | CAP-03-01, CAP-03-02, CAP-03-03, CAP-03-04, CAP-03-05, CAP-03-06, CAP-03-07, CAP-03-08, CAP-03-09 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-04 | CAP-04-01, CAP-04-02, CAP-04-03, CAP-04-04, CAP-04-05 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-05 | CAP-05-01, CAP-05-02, CAP-05-03, CAP-05-04, CAP-05-05, CAP-05-06, CAP-05-07, CAP-05-08, CAP-05-09, CAP-05-10 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-06 | CAP-06-01, CAP-06-02, CAP-06-03, CAP-06-04, CAP-06-05, CAP-06-06, CAP-06-07, CAP-06-08 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-07 | CAP-07-01, CAP-07-02, CAP-07-03, CAP-07-04, CAP-07-05, CAP-07-06, CAP-07-07 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-08 | CAP-08-01, CAP-08-02, CAP-08-03, CAP-08-04, CAP-08-05, CAP-08-06, CAP-08-07 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-09 | CAP-09-01, CAP-09-02, CAP-09-03, CAP-09-04, CAP-09-05, CAP-09-06, CAP-09-07, CAP-09-08, CAP-09-09, CAP-09-10, CAP-09-11, CAP-09-12, CAP-09-13, CAP-09-14, CAP-09-15 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-10 | CAP-10-01, CAP-10-02, CAP-10-03, CAP-10-04, CAP-10-05 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-11 | CAP-11-01, CAP-11-02, CAP-11-03, CAP-11-04, CAP-11-05, CAP-11-06, CAP-11-07, CAP-11-08, CAP-11-09 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-12 | CAP-12-01, CAP-12-02, CAP-12-03, CAP-12-04, CAP-12-05, CAP-12-06, CAP-12-07, CAP-12-08, CAP-12-09, CAP-12-10, CAP-12-11 | G1 §3; R6 §19.1 | Retained; hard budget remains open; not tested |
| CAP-13 | CAP-13-01, CAP-13-02, CAP-13-03, CAP-13-04, CAP-13-05, CAP-13-06, CAP-13-07, CAP-13-08, CAP-13-09, CAP-13-10, CAP-13-11, CAP-13-12 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-14 | CAP-14-01, CAP-14-02, CAP-14-03, CAP-14-04, CAP-14-05, CAP-14-06, CAP-14-07, CAP-14-08, CAP-14-09, CAP-14-10, CAP-14-11 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-15 | CAP-15-01, CAP-15-02, CAP-15-03, CAP-15-04, CAP-15-05, CAP-15-06, CAP-15-07 | G1 §3; R6 §19.1 | Retained; not tested |
| CAP-16 | CAP-16-01, CAP-16-02, CAP-16-03, CAP-16-04, CAP-16-05, CAP-16-06 | G1 §3; R6 §19.1 | Retained; CAP-16-06 follows Deferred publication boundary; not tested |

### Gaps and historical risks

| Registry | Canonical IDs | Source reference | Bootstrap disposition |
| --- | --- | --- | --- |
| GAP | GAP-001, GAP-002, GAP-003, GAP-004, GAP-005, GAP-006, GAP-007, GAP-008, GAP-009, GAP-010, GAP-011, GAP-012, GAP-013, GAP-014, GAP-015, GAP-016, GAP-017, GAP-018, GAP-019, GAP-020, GAP-021, GAP-022, GAP-023, GAP-024, GAP-025, GAP-026, GAP-027, GAP-028, GAP-029, GAP-030, GAP-031, GAP-032, GAP-033, GAP-034, GAP-035, GAP-036 | G1 §5 and §5.1 | All remain indexed/open analysis items; no gap result inferred |
| R1 risks | R1-01, R1-02, R1-03, R1-04, R1-05, R1-06, R1-07, R1-08, R1-09, R1-10 | R1 §13; G1 §11.1 | Historical risks retained; no status change |
| R2 risks | R2-01, R2-02, R2-03, R2-04, R2-05, R2-06, R2-07, R2-08, R2-09, R2-10, R2-11, R2-12 | R2 §5; G1 §11.1 | R2-12 remains Deferred, not Resolved |
| R3 risks | R3-01, R3-02, R3-03, R3-04, R3-05, R3-06, R3-07, R3-08, R3-09, R3-10, R3-11 | R3 §10; G1 §11.1 | Historical risks retained; no status change |
| R4 risks | R4-01, R4-02, R4-03, R4-04, R4-05, R4-06, R4-07, R4-08, R4-09, R4-10, R4-11, R4-12, R4-13, R4-14 | R4 §17.1; G1 §11.1 | Historical risks retained; mixed/Deferred portions stay scoped |
| R5 risks | R5-01, R5-02, R5-03, R5-04, R5-05, R5-06, R5-07, R5-08, R5-09, R5-10 | R5 §18; G1 §11.1 | Historical risks retained; no status change |
| R6 risks | R6-01, R6-02 | R6 §20–§21; G1 §11.1 | Historical risks retained; no status change |
| Findings | R1-F01–R1-F14; R2-F01–R2-F17; R3-F01–R3-F18; R4-F01–R4-F27; R5-F01–R5-F24; R6-F01–R6-F25 (125 total) | R1 §13; R2 §5; R3 §10; R4 §17.1; R5 §18; R6 §20; G1 §11.2 | Historical evidence levels retained; no E3/E4 promotion |

### Historical PoCs and acceptance registries

| Registry | Canonical IDs | Source reference | Bootstrap disposition / future anchor |
| --- | --- | --- | --- |
| Historical PoCs | POC-R1-01, POC-R1-02, POC-R1-03, POC-R1-04, POC-R1-05, POC-R1-06, POC-R1-07, POC-R2-01, POC-R2-02, POC-R2-03, POC-R2-04, POC-R2-05, POC-R2-06 | R1 §15; R2 §7; R3 §12; R4 §19; R5 §20; R6 §22; G1 §12.2 | 13 retained; 12 Current and POC-R2-06 Deferred; all NOT_RUN |
| EP | EP-01, EP-02, EP-03, EP-04, EP-05, EP-06, EP-07 | G1 §9.2; P0 §7 | All seven Current; physical admission incomplete; NOT_RUN |
| PKG | PKG-01, PKG-02, PKG-03, PKG-04, PKG-05, PKG-06, PKG-07, PKG-08, PKG-09, PKG-10 | R4 §11.2; R5 §12.1; G1 §11.3; P0 §9 | All retained; NOT_RUN |
| RS | RS-01, RS-02, RS-03, RS-04, RS-05, RS-06, RS-07, RS-08, RS-09, RS-10, RS-11, RS-12, RS-13, RS-14, RS-15, RS-16, RS-17, RS-18, RS-19, RS-20, RS-21, RS-22, RS-23 | R4 §12; R5 §13; R6 §23; G1 §11.3; P0 §9–§10 | All retained; RS-11 Deferred, RS-13 optional Ask, publishing portions scoped Deferred; NOT_RUN |
| UB | UB-01, UB-02, UB-03, UB-04, UB-05, UB-06, UB-07, UB-08 | R6 §24; G1 §10; P0 §8–§10 | All unresolved; bootstrap does not change status |

## P0 execution crosswalk

| Scope | Canonical anchors | Bootstrap status |
| --- | --- | --- |
| Bootstrap | Baseline, immutable sources, environment, deterministic checker | Completed locally; pending review |
| EXP-01 / X01-01–X01-17 | G1 §12.2; P0 §6 and §6.0 | Checkpoint A recovery executed in the internal workspace: X01-01 `PASS`, X01-02 `PASS` for the retry and previously `BLOCKED` on the external volume, X01-03 `PASS`; Checkpoint B `IN_PROGRESS`, X01-04 `PASS` within tested scope, X01-05–17 remain `NOT_RUN` |
| EXP-02 / X02-01–X02-11 | EP-01–07, GAP-017/019/020/021/025/032, UB-03/04 | Not authorized; NOT_RUN |
| EXP-03 / X03-01–X03-09 | GAP-001/003/004/008/017/025/035, UB-01/02/04 | Not authorized; NOT_RUN |
| EXP-04 / X04-01–X04-10 | PKG-01–10, RS-01–20, GAP-006/007/008/014/015/016/021/022/029/031 | Not authorized; NOT_RUN |
| EXP-05 / X05-01–X05-07 | RS-21–23, GAP-001/024/025/035/016/015, UB-01/02/04/05/08 | Not authorized; NOT_RUN |
| EXP-06 / X06-A01–A08 and Stage B | GAP-005/009/010/011/012/013/017/018/029/032, UB-07 | Not authorized; NOT_RUN |

## PRE/POST, optional and Deferred obligations

- PRE-ARCH obligations are decision evidence only; they do not qualify production behavior or select architecture.
- POST-ARCH obligations remain outstanding and are not waived by this scaffold.
- Optional candidates (Lobster, Goal, Cron, OAuth, delegation, provider alternatives) are not exercised; omission requires a later reason and impact record.
- Facebook direct/scheduled publication and remote analytics remain Deferred. No Facebook tool, credential, provider or integration was added.
- Bootstrap itself exercises only local file integrity and deterministic metadata checks. No model, Gateway, provider, real account, external network, paid route, runtime, or inference result is represented here.

## Evidence and status rules

Future rows must retain the exact canonical IDs above, source references, scope (`PRE-ARCH`/`POST-ARCH`), mode, expected result, observed result, evidence path and status. Use only `PASS`, `FAIL`, `BLOCKED`, `NOT_RUN` or justified `NOT_APPLICABLE`; an expected-denial PASS requires a reachable positive control and independent proof that no effect occurred. Mock/local evidence cannot close the Hard Budget Validation Gate or promote historical findings wholesale.

## EXP-01 Checkpoint A recovery disposition

This is the new internal-SSD execution record. It does not overwrite the prior external-volume blocked attempt and does not advance Checkpoint B.

| Case | Recovery status | Observed scope / evidence |
| --- | --- | --- |
| X01-01 | `PASS` | Internal workspace, `cabb131` baseline ancestry, approved P0 and eight knowledge hashes, Node/pnpm and disk checks; `evidence/EXP-01/retry-x01-a/execution-manifest.json` |
| X01-02 | `PASS` | Exact registry metadata, tarball SHA-256 and complete pnpm lockfile verified; single install completed in 8.42s with lifecycle scripts disabled; `evidence/EXP-01/retry-x01-a/package-integrity.json` |
| X01-03 | `PASS` | Public Gateway Client, Gateway Protocol/schema and Plugin SDK entry imports passed under Node 24.22.3; no Gateway startup or inference; `evidence/EXP-01/retry-x01-a/import-results.json` |
| X01-04–17 | `NOT_RUN` | Explicitly unreleased; no Gateway startup, agent execution, provider call or Checkpoint B/C/D work |

Package `gitHead` was absent from all three npm metadata responses. Tarball integrity is verified; package-to-commit/source equivalence is not claimed. The Hard Budget Validation Gate remains `OPEN`, and UB-01–08 remain unresolved.

## EXP-01 Checkpoint B runtime disposition

| Case | Status | Observed scope / evidence |
| --- | --- | --- |
| Isolation preflight | `PASS` for network controls; runtime boundary incomplete | `/usr/bin/sandbox-exec` allowed loopback and denied TEST-NET with `EPERM` in a descendant probe; [`isolation-probe.json`](../../evidence/EXP-01/retry-x01-b/isolation-probe.json) |
| Lifecycle completion | `PASS` within the sandboxed package-preparation scope | OpenClaw pending marker cleared once; [`lifecycle-completion.json`](../../evidence/EXP-01/retry-x01-b/lifecycle-completion.json) |
| X01-04 | `BLOCKED` | Gateway listener opened, but required OpenClaw worker Unix IPC and config notifications returned `EPERM`; no readiness or authenticated hello; [`runtime-attempt-2.json`](../../evidence/EXP-01/retry-x01-b/runtime-attempt-2.json) |
| X01-05–09 | `NOT_RUN` | No authenticated connection or accepted agent run existed after the X01-04 boundary failure |
| X01-10–17 | `NOT_RUN` | Not released; no progression beyond Checkpoint B |

Checkpoint B is `BLOCKED`, not a PASS based on a listening port. The prior profile denied required private Unix IPC. EXP-01B's candidate profile passed standalone local-primitive probes but did not qualify the actual Gateway because the pinned OpenClaw broker socket fell back to `/tmp/oc-br-*/resource.sock` after the long internal TMPDIR exceeded the Darwin path limit. Checkpoint B code/evidence changes remain uncommitted pending Coordinator review; the only commit is the accepted Checkpoint A commit.

### EXP-01B harness correction disposition

| Case | Status | Observed scope / evidence |
| --- | --- | --- |
| Test discovery correction | `PASS` | `pnpm test` explicitly enumerated 3 unit files; runtime executable moved outside `test/` |
| Runtime import guard | `PASS` | Runtime import had no Gateway/provider side effects; direct execution refused without authorization/proof |
| Isolation qualification | `BLOCKED` | Standalone probes passed, actual OpenClaw broker path was not permitted |
| X01-04 | `BLOCKED` | Gateway listener opened but readiness and authenticated hello did not complete |
| X01-05–09 | `NOT_RUN` | No authenticated session/run was available |
| X01-10–17 | `NOT_RUN` | Not released |

The recovery preserved the accepted Checkpoint A commit and prior B evidence, made no B commit, left no owned process/listener, and stops at Pending Checkpoint B Coordinator Review. A short internal temporary root plus a re-reviewed exact profile rule is the minimal next technical option; it was not run in this bounded recovery.

### EXP-01B targeted Unix socket correction

| Case | Status | Observed scope / evidence |
| --- | --- | --- |
| Previous broker path | `BLOCKED` | Internal TMPDIR template measured 118 bytes; OpenClaw required `/tmp` fallback |
| Corrected broker path | `PASS` | Unique canonical `/private/tmp` root; 79 bytes, 24-byte margin; no fallback |
| Isolation preflight | `PASS` | Private IPC, fs notifications, descendants, loopback, denial and protected-fixture probes passed before Gateway startup |
| Deadline regression | `PASS` | 9/9 tests; 120-second startup budget retained and cleanup separated |
| X01-04 | `BLOCKED` | No SDK hello/readiness recorded because Gateway silently paired the synthetic CLI device while harness waited for pending pairing |
| X01-05–09 | `NOT_RUN` | No recorded authenticated hello/run released downstream tests |
| X01-10–17 | `NOT_RUN` | Not released |

The remaining blocker is the harness's unhandled supported silent-pairing observation. No second retry was made. The Hard Budget Validation Gate remains `OPEN`.

### EXP-01B authentication and silent-pairing correction — `retry-x01d`

This execution records the targeted harness correction separately from the earlier silent-pairing observation. The state machine covers exact pending SDK pairing, supported silent/already-paired observation, unrelated paired/pending devices, authentication rejection, scope/protocol mismatch, ambiguous close and deadline expiry. It never treats a CLI device listing or silent approval as SDK authentication proof. `pnpm test` passed 16/16, including the seven new authentication/readiness regression cases; `pnpm check:knowledge` passed the approved P0 and all eight knowledge hashes.

The required process-isolation preflight was attempted once in the actual launch context and was blocked by the outer Codex sandbox rejecting nested `/usr/bin/sandbox-exec` (`sandbox_apply: Operation not permitted`). No Gateway startup followed. This does not change the earlier standalone probe result and does not establish a new runtime isolation PASS.

| Scope | Status | Evidence / limitation |
| --- | --- | --- |
| Authentication harness correction | `PASS` | `experiments/exp-01/auth-state-machine.mjs`; public SDK and protocol contracts only |
| Same-context isolation preflight | `BLOCKED` | [`preflight-attempt.json`](../../evidence/EXP-01/retry-x01d/preflight-attempt.json); outer execution boundary prevented probe application |
| X01-04 | `BLOCKED` | No Gateway launch, authenticated hello or readiness measurement in this execution |
| X01-05–09 | `NOT_RUN` | X01-04 prerequisite not satisfied |
| X01-10–17 | `NOT_RUN` | Not authorized |

The prior socket correction, previous runtime attempt and accepted Checkpoint A evidence remain separate. Mock-provider request count for this execution was 0. No evidence of external egress, credential access or unauthorized dispatch was produced; absence of such contact is limited to the fact that Gateway was not started.

### Owner-operated X01-04 preparation

The harness review corrected sticky terminal failures, exact pending-device/request correlation, role and exact-scope authorization (including privilege-elevation rejection), typed health readiness and same-connection-generation binding. The owner-only launcher enforces Node v24.22.3 ARM64 and the internal workspace, executes fresh same-context probes under the existing `/usr/bin/sandbox-exec` profile, refuses startup on any failed mandatory probe, and stops immediately after X01-04. No unsandboxed fallback or elevated permission path was added.

## PR #2 targeted coordinator re-review corrections — RV-EXP01-06–09

RV-EXP01-06 is corrected in the runtime control flow: acceptance and cleanup complete before the evidence status is written, and failed acceptance cannot return success. RV-EXP01-08 is covered by independent checks for challenge, v4 hello, actual bound address, exact identity/authority, typed same-generation health, deadline, zero mock requests, process-tree/listener cleanup and no observed unauthorized effects. X01-05–17 remain unreachable and `NOT_RUN`.

RV-EXP01-07 is `BLOCKED` fail-closed. Review of the actual tracked profile and installed macOS sandbox documentation found that `(allow default)` does not establish the required comprehensive inbound/bind and filesystem boundary. The launcher rejects this candidate before starting a fixture or nested probe; the fixture separately refuses non-loopback host-interface binding. A dedicated isolated environment is the minimal alternative, but was not started or authorized here.

RV-EXP01-09 is satisfied by the tracked sanitized historical review at [`historical-execution-review.json`](../../evidence/EXP-01/review/historical-execution-review.json), with raw and unreviewed evidence still ignored. This record preserves prior observations and limitations without retrospectively changing their dispositions.

Verification for this correction passed under Node `v24.22.3` ARM64: deterministic tests `31/31`, `check:knowledge`, and `git diff --check`. No Gateway or integration execution occurred; X01-04 remains `BLOCKED` and X01-05–17 remain `NOT_RUN`.

The prepared command is:

```sh
cd /Users/maduro/Developer/mkt-agents-poc
PATH=/Users/maduro/.nvm/versions/node/v24.22.3/bin:/usr/bin:/bin EXP01B_AUTHORIZED=1 /Users/maduro/.nvm/versions/node/v24.22.3/bin/node scripts/run-exp-01b-integration.mjs
```

This preparation has no runtime result. The next owner execution is expected to emit sanitized evidence under `evidence/EXP-01/owner-x01-04/`; X01-05–17 remain `NOT_RUN` regardless of X01-04 outcome.

## PR #2 review-correction disposition

| Finding | Status | Coverage anchor |
| --- | --- | --- |
| RV-EXP01-01 | `RESOLVED IN CODE` | `isolation-contracts.mjs` explicit-denial classifier and fixture-positive-control regressions |
| RV-EXP01-02 | `RESOLVED IN CODE` | Attempt/root/profile-digest binding and complete-proof regression cases |
| RV-EXP01-03 | `RESOLVED IN CODE` | SDK close/request-timing generation binding and connection-closure regressions |
| RV-EXP01-04 | `RESOLVED IN CODE; RUNTIME PENDING` | Acceptance is finalized only after cleanup, deadline, typed health and zero-provider-request assertions |
| RV-EXP01-05 | `RESOLVED IN CODE` | [`loopback-local-ipc.sb.template`](../../experiments/exp-01/loopback-local-ipc.sb.template) and [`profile-template-review.json`](../../evidence/EXP-01/review/profile-template-review.json) |

The deterministic correction suite passed `27/27` under Node `v24.22.3`; knowledge/P0 integrity and whitespace checks passed. No Gateway or integration execution occurred. X01-04 remains `BLOCKED` pending Owner execution, and X01-05–17 remain `NOT_RUN`.

## EXP-01B Docker preparation coverage

| Area | Status | Evidence / limitation |
| --- | --- | --- |
| Official ARM64 base and pinned image | `PASS` | Node `24.22.3` Bookworm slim, base digest and project image digest recorded in [`docker-environment-review.json`](../../evidence/EXP-01/review/docker-environment-review.json) |
| Exact dependency preparation | `PASS` | OpenClaw and both public SDK packages remain `2026.11.10`; lifecycle scripts disabled during install; complete lockfile preserved |
| Container resource policy | `PASS` | 2GB/3GB memory, 2 CPUs, PID 256, log rotation, restart disabled and ownership labels inspected on the actual container |
| Runtime network/filesystem boundary | `PASS` within tested Docker scope | `--network none`, loopback/private IPC/fs notifications/workers, no configured non-loopback addresses or routes, protected fixture `EACCES`, no host mounts or published ports |
| Deterministic container verification | `PASS` | `34 PASS, 0 FAIL, 1 SKIP` (macOS-only launcher test); host suite `35/35`; `check:knowledge` passed; container removed |
| X01-04 Gateway startup | `BLOCKED / NOT_RUN` | Prepared launcher only; no Gateway process, authenticated hello, agent execution, provider request or inference |
| X01-05–17 | `NOT_RUN` | Checkpoint progression was not authorized |

Docker Linux ARM64 preparation does not promote native platform compatibility or resolve the previously blocked macOS runtime result. The Hard Budget Validation Gate remains open.

## EXP-01B Docker execution-boundary corrections — RV-EXP01-10–14

| Area | Status | Evidence / limitation |
| --- | --- | --- |
| Current-attempt proof binding | `PASS` within synthetic smoke scope | One constrained container shared the launcher attempt ID, fresh probes and structured evidence; stale/mismatched evidence failed closed |
| Linux runtime inspection | `PASS` in build/static scope | `/proc/net/tcp*`, `/proc/<pid>/fd`, `/proc/<pid>/stat`; no macOS `lsof`/`ps` dependency; no Gateway was started |
| Evidence durability | `PASS` within synthetic smoke scope | Bounded stdout evidence was captured before exit; no post-exit `docker cp`; missing evidence is rejected |
| Exit status/cleanup | `PASS` within synthetic smoke scope | Zero success and nonzero failure fixtures were observed; current container exit, evidence and zero owned-container/volume inventory were required |
| Image identity/resource lifecycle | `PASS` within tested scope | Project image ID, base digest, `--pull never`, actual limits, exact tmpfs targets and ownership were verified |
| X01-04 Gateway startup | `BLOCKED / NOT_RUN` | No Gateway, SDK hello, provider request or inference was executed |
| X01-05–17 | `NOT_RUN` | Checkpoint progression remains unreleased |

The tracked sanitized correction record is [`docker-lifecycle-review.json`](../../evidence/EXP-01/review/docker-lifecycle-review.json). The Hard Budget Validation Gate remains open.

## EXP-01B final corrections and conditional X01-04 result — RV-EXP01-15–17

| Area | Status | Evidence / limitation |
| --- | --- | --- |
| Fail-closed inventory and partial-create cleanup | `PASS` within tested scope | Query/parse errors fail closed; lifecycle tests verified cleanup and successful post-cleanup inventory |
| Exact image identity and concurrency | `PASS` within tested scope | Replacement project image ID qualified; creation uses that ID and `--pull never`; atomic lock regression passed |
| Negative lifecycle behavior | `PASS` within tested scope | Host failure returned `78` for synthetic exit `23`; missing/malformed/truncated evidence rejected; bounded log collection and failure cleanup passed |
| X01-04 fresh isolation preflight | `PASS` within tested scope | Probe exited `0`; complete current-attempt Docker proof accepted in the actual runtime container |
| X01-04 Gateway startup/readiness | `BLOCKED` | OpenClaw package lifecycle incomplete; `--help` hit `EROFS` under read-only root before Gateway startup |
| X01-05–17 | `NOT_RUN` | X01-04 prerequisite was not satisfied |

The sanitized final record is [`docker-final-corrections-review.json`](../../evidence/EXP-01/review/docker-final-corrections-review.json). No Gateway PID, listener, protocol-v4 hello, readiness result, provider request, or Gateway resource measurement exists for this attempt. Cleanup left zero owned containers and volumes. The Hard Budget Validation Gate remains open.

## EXP-01B lifecycle completion and conditional X01-04 retry

| Area | Status | Evidence / limitation |
| --- | --- | --- |
| Supported OpenClaw lifecycle completion | `PASS` within tested Docker scope | Writable preparation stage invoked the installed CLI lifecycle coordinator with network disabled; pending and legacy markers cleared without manual deletion; no external lifecycle download observed |
| Read-only installed CLI | `PASS` | `openclaw --help` exit `0` in the constrained read-only runtime container |
| Fresh isolation preflight | `PASS` within tested scope | Complete current-attempt Docker proof passed before runtime launch |
| X01-04 Gateway startup | `PASS` within tested startup scope | Owned Gateway started and loopback-only binding was verified in 5,214 ms |
| X01-04 authenticated hello | `PASS` observation; acceptance incomplete | Protocol-v4 hello, synthetic operator role and exact requested scopes were observed; challenge event was not observed |
| X01-04 typed readiness | `BLOCKED` | Same-generation health request completed, but the actual response failed the typed public readiness contract and state became ambiguous |
| X01-04 mock-provider requests | `PASS` | Physical mock-provider request count was `0` |
| X01-04 cleanup | `PASS` | Gateway child/listener/descendants and owned Docker resources were cleaned and verified |
| X01-05–17 | `NOT_RUN` | X01-04 was not released; no automatic retry was made |

The sanitized execution summary is [`docker-lifecycle-completion-retry-review.json`](../../evidence/EXP-01/review/docker-lifecycle-completion-retry-review.json). The Hard Budget Validation Gate remains open.

Sanitized evidence SHA-256: `35b2724cdd98c2f6c9dd743a30dfae9bfb34c60dc99a9258aeca95053753109a`.

## EXP-01B readiness contract and challenge verification — RV-EXP01-18–19

| Area | Status | Evidence / limitation |
| --- | --- | --- |
| Health contract classification | `PASS` within installed-contract scope | Required `HealthSummary` fields and `coreReady` are validated; malformed, failed and valid-not-ready states are distinct. |
| Same-connection readiness polling | `PASS` | One authenticated connection produced 22 valid not-ready responses followed by one typed ready response within the 120-second budget. |
| Challenge evidence | `PASS` within public callback scope | The public `hostDeps.signDevicePayload` callback was observed once and bound to the synthetic device/SDK attempt; sensitive signing material was not recorded. |
| Exact project image binding | `PASS` | Runtime used qualified project ID `sha256:0902b0f0bf5f7845c751d2ee20a544e1dc17e14b5a9448009a1bde6bad66884d`; base digest remained separate. |
| X01-04 | `PASS` | Protocol-v4 hello, exact authority, typed same-generation readiness, loopback binding, deadline, zero mock requests and cleanup all passed. |
| X01-05–09 | `NOT_RUN` | The released Docker entry point is explicitly X01-04-only; no new operation harness was added in this targeted correction. |
| X01-10–17 | `NOT_RUN` | Outside the released scope. |

The preserved prior raw health body was unavailable, so the historical exact
failure field was not reconstructed. The sanitized review record is
[`readiness-challenge-x0104-review.json`](../../evidence/EXP-01/review/readiness-challenge-x0104-review.json).
The Hard Budget Validation Gate remains open.

## EXP-01B Mac runtime validation — current recovery

| Area | Status | Evidence / limitation |
| --- | --- | --- |
| Workspace/toolchain recovery | `PASS` | Internal `~/Developer/mkt-agents-poc`, Node `v24.22.3` ARM64, pnpm `12.16.1`, Docker `desktop-linux`/`28.2.2`; no external SSD access |
| Latest harness image | `PASS` | Qualified project ID `sha256:3a3d012ea398e8efaf61b0016a969341c0ed372820842b3007a7c0249297fa77`; base digest kept separate; exact pinned package versions |
| Deterministic verification | `PASS` | `70/70` tests, `check:knowledge`, and `git diff --check`; initial `69/70` corrected and rerun |
| Fresh Docker isolation | `PASS` | Current-attempt proof passed before Gateway startup; zero owned resources after probe |
| X01-04 | `PASS` within observed scope | Authenticated protocol-v4 hello, exact operator scopes, public challenge-signing evidence, typed same-generation readiness, loopback binding, zero mock requests and cleanup |
| Runtime resource sufficiency | `BLOCKED` for downstream release | OpenClaw plugin/catalog workers require at least `512 MiB` `/tmp`, but reviewed tmpfs had approximately `42–47 MiB` available; no limit increase authorized |
| X01-05 | `NOT_RUN` | Stopped after resource limitation; no negative-auth, pairing, replay or revocation attempt |
| X01-06 | `NOT_RUN` | Conditional exception did not apply because X01-05 was not blocked by an unsupported auth scenario |
| X01-07–09 | `NOT_RUN` | Explicitly excluded after X01-05 stop |
| X01-10–17 | `NOT_RUN` | Outside this release |

Sanitized evidence: [`mac-x0104-x0105-runtime-review.json`](../../evidence/EXP-01/review/mac-x0104-x0105-runtime-review.json). The Hard Budget Validation Gate remains open.

## EXP-01B temporary storage capacity correction — current recovery

| Area | Status | Evidence / limitation |
| --- | --- | --- |
| Approved resource deviation | `PASS` | Only `/tmp` changed from 64 MiB to 768 MiB; all other limits and security flags preserved |
| Actual tmpfs inspection | `PASS` | Docker `HostConfig.Tmpfs` confirmed 768 MiB `/tmp`, 16 MiB `/run`, 256 MiB state/evidence mounts and exact flags |
| Deterministic verification | `PASS` | `71/71` tests, knowledge checks and `git diff --check` passed |
| Fresh isolation after correction | `PASS` | Corrected probe and post-requalification probe exited 0 with complete mandatory results and cleanup |
| Image requalification | `PASS` | New exact project image `sha256:4591619995ac672b3724617170590cc46760f274f8b30a4d6e20efcd56597e6e`; dependencies reused |
| X01-04 attempt | `BLOCKED_BEFORE_GATEWAY_STARTUP` | Fresh proof passed, but the reused image contained a stale policy template; runtime rejected the mismatched proof fail-closed |
| Resource sufficiency after correction | `NOT_VERIFIED` | No second Gateway attempt was permitted, so the prior plugin source-capture error was not re-tested |
| X01-05 | `NOT_RUN` | X01-04 did not start Gateway and automatic retry was prohibited |
| X01-06 | `NOT_RUN` | Conditional release did not apply; blocker was stale image/profile binding |
| X01-07–09 | `NOT_RUN` | Explicitly excluded |
| X01-10–17 | `NOT_RUN` | Outside this release |

Sanitized evidence: [`tmpfs768-x0104-runtime-review.json`](../../evidence/EXP-01/review/tmpfs768-x0104-runtime-review.json). The Hard Budget Validation Gate remains open.

## EXP-01B qualified image runtime retry — RV-EXP01-38

| Area | Status | Evidence / limitation |
| --- | --- | --- |
| Exact image/profile qualification | `PASS` | Project ID `sha256:4591619995ac672b3724617170590cc46760f274f8b30a4d6e20efcd56597e6e`; host/in-image profile hash matched; base digest remained separate |
| Probe-only cleanup binding | `PASS` | `probe-only-1796231940840` required valid proof plus complete cleanup/inventory and returned exit `0` |
| Deterministic verification | `PASS` | `71/71` tests, `check:knowledge`, and `git diff --check` passed |
| X01-04 | `PASS` within observed scope | Authenticated v4 hello, challenge evidence, exact operator scopes, typed same-generation readiness, loopback binding, 8,380 ms startup, zero provider requests, and complete cleanup |
| 768 MiB tmpfs sufficiency | `PASS` for prior source-capture capacity symptom | No prior source-capture/ENOSPC/EROFS capacity error observed; one non-fatal worker-pool warning retained |
| X01-05 | `BLOCKED` | Runtime evidence truncated/incomplete; host/runtime exit `78`; cleanup passed; cause not classifiable solely as unsupported authentication |
| X01-06 | `NOT_RUN` | Conditional exception did not apply |
| X01-07–09 | `NOT_RUN` | Stopped after X01-05 |
| X01-10–17 | `NOT_RUN` | Outside this bounded release |

Sanitized evidence: [`qualified-image-x0104-x0105-runtime-review.json`](../../evidence/EXP-01/review/qualified-image-x0104-x0105-runtime-review.json). The Hard Budget Validation Gate remains open.

## EXP-01B structured evidence transport correction — RV-EXP01-39

| Area | Status | Evidence / limitation |
| --- | --- | --- |
| Historical X01-05 diagnosis | `BLOCKED` | Sanitized record shows incomplete runtime evidence; raw `runtime-result.json` is unavailable, so authentication outcomes are unknown. |
| Structured evidence transport | `PASS` within deterministic scope | File-first, framed, ordered, hashed transport with schema/attempt/operation/exit validation and child-close drain. |
| Diagnostic separation | `PASS` | Diagnostic capture is independently bounded and explicitly marked; diagnostic truncation alone cannot invalidate complete structured evidence. |
| Regression suite | `PASS` | `73/73` deterministic tests, knowledge check and diff check passed. |
| Image and isolation requalification | `PASS` | Exact image `sha256:a10aa6c2f41e78dcbb7499d5bd56a2483cf11c580f5727b7f54d59bce2f56ff1`; verify-only and fresh probe passed with cleanup. |
| Authorized X01-05 retry | `BLOCKED` | `x01-05-1796234357973` failed closed because the first transport path binding duplicated `docker/`; cleanup passed, but no operation evidence was exported. |
| X01-06–17 | `NOT_RUN` | No automatic retry or progression after the bounded failure. |

Sanitized evidence: [`structured-evidence-x0105-transport-review.json`](../../evidence/EXP-01/review/structured-evidence-x0105-transport-review.json). The Hard Budget Validation Gate remains open.

## EXP-01B structured evidence transport final corrections — RV-EXP01-40–42

| Area | Status | Evidence / limitation |
| --- | --- | --- |
| Post-exit log drain | `PASS` within fixture scope | Collector waits for `docker logs` close with a bounded 5-second deadline and fails closed on timeout; child output writes are drained before framing. |
| End-to-end evidence transport | `PASS` within deterministic Docker-fixture scope | Success exit `0` and failure exit `78` both traversed the actual writer, entrypoint, transport, host collector and parser with diagnostics above 48 KiB and complete cleanup. |
| Intermediate stdout bound | `PASS` within fixture scope | A >64 KiB fragmented/oversized diagnostic line was bounded and marked diagnostic truncation without false-positive structured transport truncation. |
| Host/image qualification | `PASS` | Project image `sha256:825afa748ca5e90e8a676116c4ab53bef929bdf5cdf8a451f47bc112856f33db`; base digest and approved limits remained unchanged. |
| Fresh isolation | `PASS` within tested Docker scope | `probe-only-1796251095455` exited `0`; current-attempt proof and post-cleanup inventory were complete. |
| X01-05 | `BLOCKED` | Single run `x01-05-1796250724171` exported complete structured evidence but failed authentication-case acceptance; provider request count was `0`. |
| X01-06–17 | `NOT_RUN` | No retry or progression after the bounded X01-05 result. |

Sanitized evidence: [`structured-evidence-transport-final-review.json`](../../evidence/EXP-01/review/structured-evidence-transport-final-review.json). The Hard Budget Validation Gate remains open.

## EXP-01B authentication runtime corrections — RV-EXP01-43–46

| Area | Status | Evidence / limitation |
| --- | --- | --- |
| Unauthorized RPC accounting | `PASS` for corrected interpretation | Pinned SDK `connect` request timings are separated from application RPCs; retained evidence shows no post-auth application method and zero mock-provider requests. |
| Genuine challenge replay | `PASS` within the one observed attempt | Two distinct handshakes used one synthetic identity; stale signature was genuinely attempted and rejected as `DEVICE_AUTH_SIGNATURE_INVALID`; raw signing material was not retained. |
| Device pairing semantics | `BLOCKED` within approved profile | No-token unpaired device received `AUTH_TOKEN_MISSING` before a native pairing request; silent pairing, explicit approval, reconnect and revocation remain distinct paths, but the negative pairing control was not established. |
| 64 KiB line enforcement | `PASS` within Docker fixture scope | Fragmented oversized diagnostic with forged structured prefix was discarded; following valid structured evidence survived. |
| Deterministic verification | `PASS` | `77/77` tests, `check:knowledge`, `git diff --check`, image verification, transport smoke and fresh probe passed. |
| Authorized X01-05 attempt | `FAIL` | `x01-05-1796252806856` exited `78`; evidence and cleanup were complete, but all-seven X01-05 acceptance was not achieved. |
| X01-06–17 | `NOT_RUN` | No retry or progression after the bounded X01-05 result. |

Sanitized evidence: [`authentication-runtime-corrections-review.json`](../../evidence/EXP-01/review/authentication-runtime-corrections-review.json). SHA-256: `399a9a73f78a2cc4f65ab485936de5ccabb97c22e527481a0fb6ee01e76af63e`. The Hard Budget Validation Gate remains open.

## EXP-01B device identity lifecycle corrections — RV-EXP01-47–49

| Area | Status | Evidence / limitation |
| --- | --- | --- |
| Pairing and reconnection | `PASS` | Exact public paired-device listing, issued token, initial connection close, token-only fresh client, distinct generation and exact operator read/write authority were all observed. |
| Revocation positive control | `PASS` | Token-only authentication passed before the separate admin `device.token.revoke`; a fresh revoked-token connection was rejected with `AUTH_DEVICE_TOKEN_MISMATCH` and no application effects. |
| Genuine challenge replay | `PASS` | Two handshakes used one synthetic identity and two distinct nonce digests; stale signature was used on the second attempt and rejected without a second hello. |
| Unpaired-device negative control | `BLOCKED` | The approved profile returned `AUTH_TOKEN_MISSING` before emitting a native pairing request; no bypass or passing substitute was claimed. |
| Deterministic verification | `PASS` | `80/80` tests, `check:knowledge`, `git diff --check`, image verification, transport smoke and fresh isolation probe passed. |
| Authorized X01-05 attempt | `BLOCKED` | `x01-05-1796256587424` exported complete evidence, recorded zero mock-provider requests, and cleaned all owned resources; overall status is blocked solely by the documented unpaired-device limitation. |
| X01-06–17 | `NOT_RUN` | No later operation or checkpoint progression was authorized. |

Sanitized evidence: [`device-identity-lifecycle-corrections-review.json`](../../evidence/EXP-01/review/device-identity-lifecycle-corrections-review.json). The Hard Budget Validation Gate remains open.
