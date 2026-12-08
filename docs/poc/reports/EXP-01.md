# EXP-01 — Checkpoint A Recovery & Checkpoint B Runtime Attempt

Status: **Consolidated official disposition: X01-01–04 `PASS` within accepted scope; X01-05 `BLOCKED` with six accepted authentication scenarios; X01-06–17 `NOT_RUN`; Hard Budget Validation Gate `OPEN`**. Historical Checkpoint A/B attempts and their narrower dispositions are preserved below and are not overwritten by this summary. This report does not change the OpenClaw baseline, qualify either development host, or qualify production behavior.

## Authority and scope

The Owner accepted Checkpoint A within its tested scope and authorized local finalization plus Checkpoint B. The approved pin remains OpenClaw `2026.11.10` / `6ea542fd97e2876aa4c871ccc494ed5419a03c5c`. The Checkpoint A local commit is `b81b31c4fdafea1b83d1033e94ee5b906abca165`. The earlier A execution had no Gateway startup; the subsequent B attempt is recorded below.

Canonical controls used: `AGENTS.md`, approved P0 v1.0 (`P0 §6`, `§6.0`, `§6.1`), R1/R2 public-contract and PoC sections, R5 `§5.1–§5.2`, and G1 `§12.1–§12.2`. The eight knowledge files and approved P0 remained immutable.

## Separate execution records

### Previous external-volume attempt — preserved blocked record

- Workspace: `/Volumes/Transcend/mkt-agents-poc`
- Last known HEAD: `cabb131afdd2bcf1e9f2a7c9674e4aeee16cdfbf`
- Coordinator disposition supplied for this retry: X01-01 `PASS`; X01-02 package publication/tarball integrity verified, overall installation `BLOCKED` by external-volume I/O stall; X01-03 `NOT_RUN`; X01-04–17 `NOT_RUN`.
- This execution did not read, modify, reset, repair, delete or repeatedly access that workspace.

### Internal recovery retry — `retry-x01-a`

- Workspace: `/Users/maduro/Developer/mkt-agents-poc`
- Filesystem: `/System/Volumes/Data` on `/dev/disk3s5`; approximately 78 GiB free before installation.
- Branch: `poc/exp-01`
- Starting and ending HEAD: `cabb131afdd2bcf1e9f2a7c9674e4aeee16cdfbf`
- Checkpoint A local finalization commit: `b81b31c4fdafea1b83d1033e94ee5b906abca165` (`test(poc): validate OpenClaw installation and public SDK imports`)
- `05a9c25e9978c090f368b49bfaff3c4bd43de986` is an ancestor; `git diff 05a9c25 -- docs/knowledge/` was clean.
- The requested path already held a partial internal attempt. It was preserved, unchanged, at `/private/tmp/mkt-agents-poc-pre-recovery.v4VwuF/workspace`; its partial `node_modules`, pnpm store, tarballs and manager-only lockfile were not reused.
- GitHub SSH clone attempts on port 22 and SSH-over-443 were unavailable. A fresh clone was therefore made from the already-verified clean local clone, and its existing origin was restored to `git@github.com:MaduroLabs/mkt-agents-poc.git`. No remote repository was created or changed. Remote freshness beyond the local `origin/main` ref could not be independently fetched during this run.

## Preflight and toolchain

| Check | Result |
| --- | --- |
| Internal disk and filesystem | `PASS`; internal device confirmed; 78 GiB free before install, 77 GiB after |
| Main baseline | `PASS`; HEAD matched `cabb131`; expected origin and ancestry verified |
| Approved plan | `PASS`; SHA-256 `6c77065a32ccf4b5ecf86219d02d22d4ebb9c9eca478a3a82aace9aba0666238` |
| Eight knowledge hashes | `PASS`; all matched the reviewed bootstrap values; no knowledge diff from `05a9c25` |
| Node | `PASS`; `/Users/maduro/.nvm/versions/node/v24.22.3/bin/node`, `v24.22.3`, ARM64 |
| pnpm | `PASS`; `12.16.1`; `pnpm exec node` resolved to Node `v24.22.3` |
| Deterministic tests | `PASS`; initial baseline test 1/1, post-install suite 3/3 |
| `check:knowledge` | `PASS` before and after installation |
| Store/temp placement | `PASS`; isolated store, npm cache and temporary paths all under the internal workspace |

## X01-02 — Exact package resolution, integrity and installation

Registry metadata was queried only from `https://registry.npmjs.org`. All three exact versions were published and matched the requested engines and repository metadata. The npm `gitHead` field was absent for all three packages; package-to-commit provenance and exact source equivalence therefore remain **unverified**.

| Package | npm integrity | Fresh tarball SHA-256 | Previously reported SHA-256 | Lifecycle metadata |
| --- | --- | --- | --- | --- |
| `openclaw@2026.11.10` | `sha512-/FKDjxY1ZdUSXHx1a9b4EUpPRZywM3uv4181g22XImJfp/5+h+fFUZ7B7HthNrdYzq//05zH0Yf7mefzIlWFaQ==` | `19c923bc781ea06de56888b2a4690967aaa641a4832d1f2112b3f779870cfc30` | same | `preinstall`, `postinstall` |
| `@openclaw/gateway-client@2026.11.10` | `sha512-Yue8muvacPdYnDmqbDuou/+4nFrlahTkC9UWzvJRSH5UQrSRgstyxqmxCJoS9oHjM9xHWNekDsjac1TQ2NyDmw==` | `0958927b3115e19d7965ba7750adab0f3ff3fd71e20502e7eaf675aab13a5148` | same | none |
| `@openclaw/gateway-protocol@2026.11.10` | `sha512-dnuGg74lL/3ehOWmMEiaDuaHNwCcg9cv68rMcX8EjsNrw5740PdoNimto/PKyHX5oh6yzNodoyI7sJfiAGLK/Q==` | `32666ae85611ca090e135a8e027ad95c836132308c03d4fb9ed52850ce1c7c38` | same | none |

The single authorized install command was:

```text
pnpm add --save-exact --ignore-scripts --store-dir /Users/maduro/Developer/mkt-agents-poc/.poc-local/retry-x01-a/pnpm-store --registry=https://registry.npmjs.org openclaw@2026.11.10 @openclaw/gateway-client@2026.11.10 @openclaw/gateway-protocol@2026.11.10
```

Observed result: **PASS**. It resolved 364 packages, downloaded 367 package artifacts and added 364 packages in 8.42 seconds real time (`user 2.36s`, `sys 14.90s`). The generated `pnpm-lock.yaml` is a complete 4,080-line lockfile with 454 integrity entries and direct exact entries for all three requested packages. Top-level `pnpm list --depth 0` showed only the three requested direct dependencies.

Lifecycle scripts were disabled. Review found OpenClaw `preinstall`/`postinstall` plus 75 lifecycle-bearing installed manifests across the dependency tree; none executed. The installed `.openclaw-lifecycle-pending` marker confirms OpenClaw `postinstall` did not run. No lifecycle script was necessary for the public-import probe, so no script was approved or executed. Native/build/plugin lifecycle behavior remains outside this checkpoint and must not be inferred from this install.

Resource observations after the single install: `node_modules` 681 MiB, isolated pnpm store 984 MiB, package tarball temp 107 MiB, npm cache 140 MiB, and approximately 77 GiB free on the internal filesystem. A continuous RSS sample was unavailable because the sandbox denied `ps`; elapsed/user/system time and disk measurements were captured. The install did not stall, and no second install or package-manager change was attempted.

**X01-02 status: `PASS` for this internal-SSD retry.** The previous external-volume installation remains separately `BLOCKED`; the new result is not a claim that the external I/O problem was reproduced or repaired.

## X01-03 — Installed public SDK imports

Minimal reproducible test: [`test/exp-01-public-imports.test.mjs`](../../../test/exp-01-public-imports.test.mjs). It imports only public package exports and asserts actual exported symbols and Gateway Protocol v4 schema structure.

| Public entry | Result | Observable check |
| --- | --- | --- |
| `@openclaw/gateway-client` | `PASS` | `GatewayClient` function; 56 exports |
| `@openclaw/gateway-client/readiness` | `PASS` | `startGatewayClientWithReadinessWait`; 2 exports |
| `@openclaw/gateway-protocol` | `PASS` | `PROTOCOL_VERSION === 4`, frame/connect/hello schemas; 1,856 exports |
| `@openclaw/gateway-protocol/schema` | `PASS` | public `GatewayFrameSchema`; 1,445 exports |
| `openclaw/plugin-sdk/core` | `PASS` | `definePluginEntry`; 66 exports |
| `openclaw/plugin-sdk/runtime` | `PASS` | `createLoggerBackedRuntime`; 10 exports |
| `openclaw/plugin-sdk/gateway-method-runtime` | `PASS` | `dispatchGatewayMethod`; 1 export |

`pnpm test` passed all three tests, including the existing knowledge-baseline test. No private/internal module import was used. No Gateway, runtime process, agent, provider, network dispatch, credential or model was started.

**X01-03 status: `PASS` within installed-public-import scope.** This does not establish Gateway handshake, authentication, runtime readiness, provider compatibility, plugin activation, wire behavior or production qualification.

## Checkpoint A disposition

| Case | Status | Reason / scope |
| --- | --- | --- |
| X01-01 | `PASS` | Internal clean clone, baseline, immutable inputs, toolchain and paths verified |
| X01-02 | `PASS` | Exact package publication, tarball integrity, lifecycle review and complete lockfile/install verified in the retry workspace |
| X01-03 | `PASS` | Public Client, Protocol/schema and Plugin SDK imports executed successfully |
| X01-04–17 | `NOT_RUN` | Not released; no Gateway startup, agent execution, inference, mock provider, extension runtime, process fault test or platform qualification |

Remaining limitations: package-to-commit provenance is unverified because `gitHead` is absent; remote main freshness could not be fetched because GitHub SSH transport was unavailable; the previous external-volume I/O stall remains unresolved as an external-state issue. The Hard Budget Validation Gate stays `OPEN`; UB-01–08 and all unreleased obligations remain unchanged.

## Checkpoint B — Prior runtime attempt (preserved)

### Isolation preflight

The required process-level boundary was implemented with the macOS `/usr/bin/sandbox-exec` mechanism and the ignored profile `.poc-local/retry-x01-b/loopback-only.sb`. The profile denies network outbound by default and allows only localhost outbound, inbound and bind operations. A synthetic unconfined Node listener was reachable from a sandboxed parent and child process; a TCP probe to TEST-NET `192.0.2.1:80` failed immediately with `EPERM`. No credentials, provider or private data were used. See [`isolation-probe.json`](../../../evidence/EXP-01/retry-x01-b/isolation-probe.json).

The public SDK import test also passed under this profile with no Gateway or provider started; see [`import-network-safety.json`](../../../evidence/EXP-01/retry-x01-b/import-network-safety.json).

The reviewed OpenClaw lifecycle completion ran once through the installed CLI `--help` path under the same profile. The pending lifecycle marker was removed, and no non-loopback network operation was observed. See [`lifecycle-completion.json`](../../../evidence/EXP-01/retry-x01-b/lifecycle-completion.json).

### Runtime boundary failure

The prior harness, now corrected at [`experiments/exp-01/checkpoint-b-runtime.mjs`](../../../experiments/exp-01/checkpoint-b-runtime.mjs), used the installed public `GatewayClient`, a synthetic Ed25519 identity, an isolated HOME/state/config/workspace, a loopback-only HTTP mock provider, and a physical request cap of 10. It launched one owned foreground Gateway with the documented `gateway run`, `--bind loopback`, `--auth token` and `--token` options. The generated config used the documented `models.providers` OpenAI-compatible loopback route with `models.mode: replace` and no fallback provider.

The Gateway process opened a loopback listener, but the actual launch context could not complete runtime readiness. OpenClaw's model/plugin workers repeatedly attempted to use a private temporary Unix `resource.sock` and received `EPERM`; the config watcher also reported that directory notifications were unavailable. Therefore no authenticated v4 hello, pairing request, RPC result or mock-provider request was obtained. The owned harness, Gateway and worker descendants were terminated after this first bounded failure. No provider request was observed; the retained evidence does not claim impossible external egress. See [`runtime-attempt-2.json`](../../../evidence/EXP-01/retry-x01-b/runtime-attempt-2.json). The earlier public-mode parameter rejection is preserved separately in [`runtime-attempt-1.json`](../../../evidence/EXP-01/retry-x01-b/runtime-attempt-1.json).

The missing prerequisite is an enforced process-level boundary that continues to deny non-loopback network while permitting the pinned OpenClaw runtime's required private Unix IPC and filesystem notification primitives. No profile relaxation, administrator privilege, system firewall change, Docker/VM, foreign installation or second Gateway retry was attempted. Minimal options for Coordinator review are: approve a separately reviewed equivalent isolation mechanism with those narrowly required local primitives, or approve a revised macOS sandbox profile after its exact rules and positive/negative probes are independently reviewed.

### Checkpoint B dispositions

| Case | Status | Reason / scope |
| --- | --- | --- |
| X01-04 | `BLOCKED` | Owned Gateway process and loopback listener started inside the boundary, but required runtime workers could not use private Unix IPC; no readiness, health response or authenticated v4 hello |
| X01-05 | `NOT_RUN` | No authenticated hello or native pairing flow reached |
| X01-06 | `NOT_RUN` | No authenticated RPC connection reached |
| X01-07 | `NOT_RUN` | No actual agent execution or mock-provider dispatch reached |
| X01-08 | `NOT_RUN` | No accepted run existed to cancel |
| X01-09 | `NOT_RUN` | No authenticated connection/run existed to reconnect or restart |
| X01-10–17 | `NOT_RUN` | Outside this blocked Checkpoint B attempt and not authorized for progression |

The Checkpoint A commit remains the only commit created. All Checkpoint B harness/evidence/report changes remain uncommitted pending Coordinator review. No external provider, real credential, personal profile, model download, Gateway inference, Checkpoint C/D or later experiment was used.

## EXP-01B — Harness safety correction and runtime isolation recovery

### Harness correction

The prior executable was moved from `test/exp-01-checkpoint-b-runtime.mjs` to [`experiments/exp-01/checkpoint-b-runtime.mjs`](../../../experiments/exp-01/checkpoint-b-runtime.mjs). The `pnpm test` script now enumerates the three deterministic unit-test files explicitly. The runtime executable has no top-level Gateway/provider side effects when imported, and direct execution requires explicit authorization, the integration-launcher context, and a same-context isolation proof. [`scripts/run-exp-01b-integration.mjs`](../../../scripts/run-exp-01b-integration.mjs) is the separate launcher and refuses execution without authorization or a passing proof.

The post-correction deterministic suite passed 7/7, including regression checks that default test execution does not start Gateway, runtime workers or provider requests. The previous accidental node:test discovery is recorded as a safety deviation: its retained evidence shows that an owned Gateway listener opened, authenticated hello did not complete, no mock-provider request was observed, and owned processes were terminated. The evidence does not claim impossible egress or retrospective absence of sensitive access.

### EPERM diagnosis and qualification

The original EPERM came from the PoC-owned profile's blanket `(deny network-outbound)`. The pinned OpenClaw documentation states that this also denies Unix-domain IPC, and documents narrowly scoped local Unix bind/connect rules. A candidate profile added those rules, retained non-loopback denial, denied synthetic credential fixtures and allowed only the owned local paths. Standalone probes in the actual `sandbox-exec` launch context passed for loopback TCP, private Unix IPC, filesystem notifications, descendant worker communication, owned paths and credential-fixture denial; TEST-NET access returned `EPERM`. The installed OpenClaw `--help` smoke also passed without Gateway or provider activity.

The candidate was not sufficient for the actual Gateway launch. The pinned OpenClaw source uses a Darwin socket-path limit of 103 bytes and falls back from `<TMPDIR>/oc-br-*/resource.sock` to `/tmp/oc-br-*/resource.sock` when the isolated workspace path is too long. The actual Gateway therefore received `EPERM` on `/tmp/oc-br-*/resource.sock`; runtime readiness, filesystem notifications and authenticated v4 hello were not established. This is a PoC profile/path-layout qualification failure, not evidence of an OpenClaw Core change. No safe compatible boundary was demonstrated for the actual runtime launch, so the recovery stops here.

### Bounded recovery result

One bounded recovery attempt used the internal workspace, Node `v24.22.3` ARM64, the candidate `/usr/bin/sandbox-exec` profile, synthetic credentials, isolated state/config/workspace paths and one owned foreground Gateway. The process opened a loopback listener, then failed before authenticated readiness. Physical mock-provider request count was 0. The owned Gateway and descendants exited cleanly; no second Gateway attempt was made. The observed duration was 124,477 ms against the 120,000 ms startup budget because the pre-correction pairing poll allowed an in-flight CLI probe to outlive the deadline; the harness now bounds each probe by remaining startup time, without rerunning the Gateway.

| Case | Status | Observed scope / evidence |
| --- | --- | --- |
| Harness correction | `PASS` | Explicit test discovery, import inertness, authorization guard and launcher refusal tests; [`harness-correction.json`](../../../evidence/EXP-01/retry-x01b/harness-correction.json) |
| Isolation qualification | `BLOCKED` | Standalone primitive probes passed, but the actual OpenClaw broker socket fell back outside the permitted root; [`isolation-probe.json`](../../../evidence/EXP-01/retry-x01b/isolation-probe.json), [`recovery-result.json`](../../../evidence/EXP-01/retry-x01b/recovery-result.json) |
| X01-04 | `BLOCKED` | Listener opened; broker IPC returned `EPERM`; no readiness, health response or authenticated hello; [`runtime-result.json`](../../../evidence/EXP-01/retry-x01-b/runtime-result.json) |
| X01-05 | `NOT_RUN` | No authenticated connection or native pairing completion |
| X01-06 | `NOT_RUN` | No authenticated RPC session |
| X01-07 | `NOT_RUN` | No agent execution, stream/history proof or mock-provider dispatch |
| X01-08 | `NOT_RUN` | No accepted run to cancel |
| X01-09 | `NOT_RUN` | No authenticated run to reconnect or restart |
| X01-10–17 | `NOT_RUN` | Not authorized for this recovery |

The minimum alternatives for Coordinator review are to requalify the same boundary with a short internal temporary root that keeps the broker socket below the Darwin limit and an exact scoped profile rule, or use another approved native isolation environment. Docker/VM startup, host-security weakening, elevated permissions and another Gateway retry were not authorized or performed.

### EXP-01B evidence hashes

| Evidence | SHA-256 |
| --- | --- |
| `evidence/EXP-01/retry-x01b/harness-correction.json` | `2ed661bed60773e593cf4632b084e8e5c9a671c62fe561c8947bdbf16626df38` |
| `evidence/EXP-01/retry-x01b/isolation-probe.json` | `638b2655b5d129f746555ce0d02323bff233a88243a06637bb01f5a90a8f3baf` |
| `evidence/EXP-01/retry-x01b/recovery-result.json` | `68ff2330e719641587303acac0927e6c010eb2b0fe4dd2689d0725b12dca2d95` |
| `evidence/EXP-01/retry-x01b/final-verification.json` | `880dc400210421051e912b8ac6dc768c9fa8de07c80ffc5739562af22b8d7189` |
| `evidence/EXP-01/retry-x01-b/runtime-result.json` (targeted retry result) | `90da28057ebfebafb927010348a5cc7adb3ba3bde857b7bfbf53ad3bd42bf6a4` |

### EXP-01B final status

HEAD remains `b81b31c4fdafea1b83d1033e94ee5b906abca165`. The accepted Checkpoint A commit is preserved. Uncommitted changes are limited to the harness correction, explicit launcher/probes, deterministic test configuration, sanitized evidence and the three requested PoC documentation files. No orphan owned process or listener remains. X01-10–17 remain `NOT_RUN`; the Hard Budget Validation Gate remains `OPEN`.

## EXP-01B — Targeted Unix socket path correction

### Corrected path and preflight

The pinned OpenClaw source constructs `oc-br-` plus 32 hexadecimal characters and `resource.sock`, and falls back to `/tmp/oc-br-*/resource.sock` when the complete Darwin pathname exceeds 103 bytes. The previous internal path measured 118 UTF-8 bytes and therefore required fallback. The targeted correction allocates a unique `mkdtemp` directory below canonical `/private/tmp`, verifies canonicalization, user ownership, restrictive `0700` mode, emptiness and collision safety, and passes that exact directory as both `TMPDIR` and the `ISOLATED_ROOT` sandbox parameter.

| Path | Complete broker socket template | UTF-8 bytes | Margin below 103 | Fallback |
| --- | --- | ---: | ---: | --- |
| Previous internal TMPDIR | `/Users/maduro/Developer/mkt-agents-poc/.poc-local/retry-x01-b/tmp/oc-br-<32 hex>/resource.sock` | 118 | -15 | Required |
| Corrected preflight root | `/private/tmp/exp01b-kplNFZ/oc-br-<32 hex>/resource.sock` | 79 | 24 | Not required |
| Corrected Gateway root | `/private/tmp/exp01b-kAE7eR/oc-br-<32 hex>/resource.sock` | 79 | 24 | Not required |

The actual sandboxed preflight passed private Unix socket communication, filesystem notifications, descendant worker communication, loopback TCP, non-loopback denial (`EPERM`) and synthetic protected-fixture denial. The actual inherited `TMPDIR` matched the canonical isolated root. The temporary roots were removed after each bounded phase. No Gateway was started during probe-only qualification.

### Startup deadline correction

The harness now starts the 120-second startup budget before TCP readiness, passes the remaining budget into pairing polls and approval RPCs, and records startup elapsed time separately from cleanup. The deterministic suite passed 9/9, including absolute-deadline assertions; `pnpm check:knowledge` also passed. The retry’s recorded 124,180 ms is end-to-end, including cleanup, because the measurement correction was applied after that launch; it is not treated as a measured startup overrun. No budget was increased.

### Bounded retry result

The single authorized Gateway retry used the corrected root and reached a loopback listener without the previous broker-socket or filesystem-notification EPERM. The Gateway device listing showed the synthetic CLI device as paired, connected and `approvedVia: silent`, rather than exposing a pending pairing request. The harness was written to wait only for a pending request and therefore did not record the Client SDK’s authenticated v4 hello. No authentication bypass was used, and the Gateway was stopped after this first bounded failure.

| Case | Status | Observed scope / evidence |
| --- | --- | --- |
| Socket-path correction | `PASS` | 118-byte prior path corrected to 79 bytes; fallback not required; [`socket-path-correction.json`](../../../evidence/EXP-01/retry-x01c/socket-path-correction.json) |
| Isolation preflight | `PASS` | Required local primitives passed and non-loopback remained denied before Gateway startup |
| Startup deadline regression | `PASS` | 9/9 deterministic tests; absolute 120-second budget retained; [`deadline-verification.json`](../../../evidence/EXP-01/retry-x01c/deadline-verification.json) |
| X01-04 | `BLOCKED` | Listener opened and broker path was valid, but authenticated SDK hello/readiness was not recorded because silent pairing did not produce a pending request; [`runtime-attempt.json`](../../../evidence/EXP-01/retry-x01c/runtime-attempt.json) |
| X01-05–09 | `NOT_RUN` | No recorded authenticated hello/run was available to release the downstream cases |
| X01-10–17 | `NOT_RUN` | Outside this authorization |

Physical mock-provider request count was 0. No provider request was observed; the evidence does not claim impossible external egress. Owned processes, listeners and the short private temp root were cleaned up. The remaining blocker is the supported silent-pairing path not being handled by the current harness, not the Unix socket path.

### EXP-01B targeted-correction evidence hashes

| Evidence | SHA-256 |
| --- | --- |
| `evidence/EXP-01/retry-x01c/socket-path-correction.json` | `6c8112d68632bd215b2512ddb14f8113959265773420bdbc5b6715d6c97ec76e` |
| `evidence/EXP-01/retry-x01c/runtime-attempt.json` | `5e27e87df658c82892b3d6b85ae242d37480e924e36d6e1ed9bf7660936b8981` |
| `evidence/EXP-01/retry-x01c/deadline-verification.json` | `a73ed9bccdff99dd831eff3ec8e9422ddf9c26b47042d8bc0f212d576d3fdca9` |
| `evidence/EXP-01/retry-x01-b/runtime-result.json` | `90da28057ebfebafb927010348a5cc7adb3ba3bde857b7bfbf53ad3bd42bf6a4` |

HEAD remains `b81b31c4fdafea1b83d1033e94ee5b906abca165`; no commit, push, PR or merge was made. Final Git status and all Checkpoint B changes remain pending Coordinator review.

Final `git status --short` contains only:

```text
 M docs/poc/coverage.md
 M docs/poc/environment.md
 M docs/poc/reports/EXP-01.md
 M package.json
?? experiments/exp-01/checkpoint-b-runtime.mjs
?? experiments/exp-01/isolation-probe.mjs
?? experiments/exp-01/runtime-deadline.mjs
?? experiments/exp-01/socket-path.mjs
?? scripts/run-exp-01b-integration.mjs
?? test/exp-01-harness-safety.test.mjs
```

The exact OpenClaw and SDK versions, complete lockfile and accepted Checkpoint A commit are unchanged. Evidence and raw runtime state remain ignored; no credentials or raw sensitive logs are reportable.

### Sanitized evidence hashes

| Evidence | SHA-256 |
| --- | --- |
| `import-network-safety.json` | `54ff54e8487bb04069fed8b86a893f83d54b26126468e9981c505bc1b08ba9b0` |
| `isolation-probe.json` | `59e4f0d8d2c3250e98aa4070d21670f0d70d4aec732a06a4721d7ec22ee82d75` |
| `lifecycle-completion.json` | `6a40668ac37ababe37e566d6d6768480c7c7f7769a56fde98b704ef4e04dfd2c` |
| `runtime-attempt-1.json` | `a0dd2adc5fc7843e132c7b8e4e483d8e55837fcd0d5ee914f35bf219ddc34140` |
| `runtime-attempt-2.json` | `6ccde36bbef7c8ef4297c471d13f53d845f4138f2ac15d76bdac23c83dbb711f` |
| Evidence set size | approximately 20 KiB |

### Final Git status

At the end of that prior attempt, HEAD remained `b81b31c4fdafea1b83d1033e94ee5b906abca165`; the current final status is recorded in the EXP-01B section below. The prior runtime state remains ignored under `.poc-local/retry-x01-b/`.

## Evidence and commands

Selected sanitized evidence:

- [`execution-manifest.json`](../../../evidence/EXP-01/retry-x01-a/execution-manifest.json)
- [`package-integrity.json`](../../../evidence/EXP-01/retry-x01-a/package-integrity.json)
- [`import-results.json`](../../../evidence/EXP-01/retry-x01-a/import-results.json)
- [`lifecycle-review.json`](../../../evidence/EXP-01/retry-x01-a/lifecycle-review.json)

Raw package/cache/install state remains ignored under `.poc-local/retry-x01-a/`; raw runtime state and synthetic credentials remain ignored under `.poc-local/retry-x01-b/`. No raw logs, device keys, real credentials or user profiles were captured in the report. Checkpoint A is finalized in the authorized local commit; Checkpoint B changes and evidence remain uncommitted pending review. No push, PR, merge or Checkpoint C/D action was performed.

## EXP-01B authentication and silent-pairing correction — `retry-x01d`

This is a distinct bounded correction record. It preserves the accepted Checkpoint A commit, the prior socket-correction execution and the prior runtime observation. It does not rewrite the prior `retry-x01c` result.

| Item | Observation |
| --- | --- |
| Workspace | `/Users/maduro/Developer/mkt-agents-poc` on `poc/exp-01` |
| Baseline | `b81b31c4fdafea1b83d1033e94ee5b906abca165`; OpenClaw package pin unchanged at `2026.11.10` |
| Authentication correction | Side-effect-free state machine in `experiments/exp-01/auth-state-machine.mjs`; runtime uses public `GatewayClient.onHelloOk` and public `@openclaw/gateway-protocol/connect-error-details` only |
| Required proof | SDK protocol-v4 `hello-ok`, effective role/scopes, then successful `health` readiness response |
| Pairing rule | Exact synthetic SDK `deviceId` and request ID only; CLI listing and silent pairing are observations, never SDK proof |
| Deterministic tests | `pnpm test`: 16/16 PASS, including seven authentication/deadline regressions |
| Knowledge/P0 | `pnpm check:knowledge`: PASS; approved P0 hash and all eight knowledge hashes matched |
| Isolation preflight | BLOCKED in this execution context before Gateway launch: outer Codex sandbox rejected nested `/usr/bin/sandbox-exec` with `sandbox_apply: Operation not permitted` |
| Gateway startup | Not attempted after the preflight block |
| Mock-provider requests | 0 |
| Startup/auth/readiness/cleanup timing | Not applicable; no Gateway process was launched |
| Package-to-commit provenance | Remains unverified because published `gitHead` is absent |

The installed pinned source inspection explains the previous ambiguity: the OpenClaw CLI administrative probe and the intended SDK are separate connection initiators and identities. `startup-local-cli-pairing-DWwkfmOw.mjs` creates or loads the canonical CLI identity and may silently pair it with `clientId` `cli`, while the harness SDK uses a synthetic `gateway-client` identity. The previous device listing therefore could not prove SDK authentication. The corrected harness waits on the SDK callback, independently classifies pending/silent-paired/rejected/ambiguous states, and refuses unrelated approvals.

The one authorized retry stopped before Gateway startup because the required same-context process isolation could not be reproduced under the current outer execution boundary. This is an execution-environment blocker, not evidence that the PoC profile passed or failed when applied; the previously passing standalone proof remains preserved separately. No sandbox weakening, elevated permission, profile change, Gateway process, provider request or credential access occurred.

| Case | `retry-x01d` status | Evidence |
| --- | --- | --- |
| Authentication state-machine correction | `PASS` | [`auth-correction.json`](../../../evidence/EXP-01/retry-x01d/auth-correction.json) |
| Deterministic authentication regressions | `PASS` | [`test-results.json`](../../../evidence/EXP-01/retry-x01d/test-results.json) |
| Same-context isolation preflight | `BLOCKED` | [`preflight-attempt.json`](../../../evidence/EXP-01/retry-x01d/preflight-attempt.json) |
| X01-04 | `BLOCKED` | Required precondition failed before Gateway startup |
| X01-05–09 | `NOT_RUN` | X01-04 was not released |
| X01-10–17 | `NOT_RUN` | Outside this authorization |

No startup duration exists for this execution. Cleanup was limited to the failed preflight's owned temporary allocation; no Gateway process or listener was created. Final Git status and all Checkpoint B changes remain pending Coordinator review. The Hard Budget Validation Gate remains `OPEN`.

#### `retry-x01d` evidence hashes

| Evidence | SHA-256 |
| --- | --- |
| `evidence/EXP-01/retry-x01d/auth-correction.json` | `74cde7d4cb653acb54edb0556461be23fa7fc500bdabed11549e9d74b363e954` |
| `evidence/EXP-01/retry-x01d/preflight-attempt.json` | `d1b0e53340bbfe5ab2429c8a96b02bf864fd711eff2ce3221047919f80e05770` |
| `evidence/EXP-01/retry-x01d/test-results.json` | `b7ac5b0ae355835452e252654a9326a801d113f24a0caf47b89ba45d79358b78` |
| `evidence/EXP-01/retry-x01d/runtime-attempt.json` | `703c7d72c7e0889274ee8070c7834b93b9f3548e83452c4bc18ca576aae73b25` |

## EXP-01B final harness review — Owner-operated X01-04 preparation

No Gateway or integration command was run from the Codex execution context. The state-machine correction is prepared for one separately reviewed manual macOS Terminal execution. The launcher now refuses any repository other than the internal workspace and any Node executable other than `/Users/maduro/.nvm/versions/node/v24.22.3/bin/node` (`v24.22.3`, `arm64`).

### Exact Owner command

```sh
cd /Users/maduro/Developer/mkt-agents-poc
PATH=/Users/maduro/.nvm/versions/node/v24.22.3/bin:/usr/bin:/bin \
EXP01B_AUTHORIZED=1 \
/Users/maduro/.nvm/versions/node/v24.22.3/bin/node \
scripts/run-exp-01b-integration.mjs
```

The command uses the existing `.poc-local/retry-x01-b/loopback-local-ipc.sb` profile, allocates a fresh unique `0700` root below canonical `/private/tmp`, verifies the complete broker socket path and ownership, runs the same-context descendant probes, and refuses to launch Gateway unless every mandatory probe passes. There is no unsandboxed fallback, elevated-permission path or Codex-sandbox bypass.

The owner-operated launcher runs only X01-04. After the actual public SDK receives protocol-v4 `hello-ok`, the expected `gateway-client` identity/role/scopes are verified, and the typed health response has `ok: true` and `coreReady: true` for the same `server.connId`, the runtime records X01-04 `PASS`, records X01-05–17 `NOT_RUN`, and immediately begins cleanup. It does not execute agents, sessions, model requests or provider calls.

Expected successful preflight output:

```text
Isolation proof PASS: loopback=true privateIpc=true fsWatch=true nonLoopbackDenied=true
```

Expected evidence output is sanitized under `evidence/EXP-01/owner-x01-04/`, including `runtime-result.json`; ignored raw state and synthetic credentials remain under `.poc-local/retry-x01-b/`. A failed mandatory probe exits 78 before Gateway startup. A failed X01-04 attempt also exits 78 after owned cleanup and records a blocked runtime result. On success, the owned Gateway receives SIGTERM with a 10-second graceful limit, SIGKILL verification has up to 5 additional seconds, and the private temporary root is removed only after canonical-path revalidation.

Current preparation status: authentication correction `PASS` by 21/21 deterministic tests; Owner-operated isolation/runtime execution `PENDING OWNER REVIEW`. X01-05–17 remain `NOT_RUN`; the Hard Budget Validation Gate remains `OPEN`.

## PR #2 coordinator code-review corrections — RV-EXP01-01–05

This is a separate review-correction record for reviewed HEAD `acbdd0bea500d90cf9b189653e73b790d1432c3a`. It preserves all earlier blocked execution records and does not represent a Gateway or integration execution.

| Finding | Resolution status | Scope and evidence |
| --- | --- | --- |
| RV-EXP01-01 isolation false positives | `RESOLVED IN CODE` | Explicit policy denial is limited to `EPERM`/`EACCES`; endpoint and protected-fixture positive controls are required; `ENOENT`, `ECONNREFUSED`, `ENETUNREACH`, `EHOSTUNREACH` and timeout observations fail closed. Regression coverage is in `test/exp-01-harness-safety.test.mjs`. |
| RV-EXP01-02 same-context proof binding | `RESOLVED IN CODE` | Proof version, attempt ID, canonical temporary root, reviewed profile template digest, complete mandatory probe set and positive controls are bound and checked by both launcher and runtime. |
| RV-EXP01-03 connection generation binding | `RESOLVED IN CODE` | Public SDK `onClose`, `onRequestTiming`, `onHelloOk`, `request(..., { signal })` and `stopAndWait()` contracts are used. Readiness is rejected on close/replacement, timing-generation mismatch or deadline cancellation; late pairing cannot restart after terminal failure, expiry or cleanup. |
| RV-EXP01-04 complete X01-04 acceptance | `RESOLVED IN CODE; RUNTIME PENDING` | PASS is assigned only after typed health, exact authority, same-generation timing, startup deadline, zero mock requests, listener/process cleanup and no observed unauthorized effect all succeed. No runtime result exists yet; X01-04 remains `BLOCKED` pending Owner execution. |
| RV-EXP01-05 reviewable configuration/evidence | `RESOLVED IN CODE` | Tracked parameterized profile [`loopback-local-ipc.sb.template`](../../../experiments/exp-01/loopback-local-ipc.sb.template) and sanitized review record [`profile-template-review.json`](../../../evidence/EXP-01/review/profile-template-review.json) added. Raw `.poc-local/` and unreviewed `evidence/` remain ignored. |

The launcher now runs an unconfined probe coordinator only to establish real positive controls for the synthetic protected fixture and controlled non-loopback endpoint. That coordinator launches the actual descendant probe under `/usr/bin/sandbox-exec` with the reviewed template and exact per-attempt parameters. The Gateway runtime is launched separately under the same profile and binding; environment flags and JSON fields are not accepted as a substitute for the OS boundary.

### Verification for PR #2 corrections

- Node `v24.22.3` ARM64 via the existing pnpm `12.16.1` shim.
- `pnpm test`: `27/27 PASS`.
- `pnpm check:knowledge`: `PASS`; approved P0 and all eight knowledge hashes unchanged.
- `git diff --check`: `PASS`.
- Dependency versions and lockfile unchanged; immutable knowledge/P0 sources unchanged.
- Gateway, integration launcher, providers, model inference and Owner runtime were not executed.
- Reviewed profile template SHA-256: `47cb97a897d40ed332f2027402fc0bd9fbf2959306b89a9d9b00a62c2a2173f8`.

### Exact Owner-operated X01-04 command after PR #2 corrections

```sh
cd /Users/maduro/Developer/mkt-agents-poc
PATH=/Users/maduro/.nvm/versions/node/v24.22.3/bin:/usr/bin:/bin \
EXP01B_AUTHORIZED=1 \
/Users/maduro/.nvm/versions/node/v24.22.3/bin/node \
scripts/run-exp-01b-integration.mjs
```

The launcher derives a fresh short `0700` root below canonical `/private/tmp`, verifies the profile digest and complete socket pathname, starts the controlled non-loopback fixture, runs the nested sandboxed probes, and refuses Gateway startup on any incomplete or mismatched proof. Expected sanitized runtime evidence, if the Owner executes the command, is `evidence/EXP-01/owner-x01-04/runtime-result.json`; no such new runtime evidence is claimed in this review. X01-05–17 remain `NOT_RUN`, and the Hard Budget Validation Gate remains `OPEN`.

## PR #2 targeted coordinator re-review corrections — RV-EXP01-06–09

This is a separate static correction record for reviewed HEAD `2c4ce1a5c19ad146c22aaac00b11f003b3cfe968`. It preserves RV-EXP01-01–03 and all prior execution records. No Gateway, provider, integration launcher or model execution was performed for this correction.

| Finding | Resolution status | Scope and evidence |
| --- | --- | --- |
| RV-EXP01-06 false-success exit code | `RESOLVED IN CODE` | The runtime no longer returns from the acceptance path before the final post-cleanup check. Evidence records `PASS`/exit `0` only after complete acceptance and cleanup; failed acceptance records `BLOCKED`/exit `78`. X01-05–17 remain unreachable and `NOT_RUN`. Regression coverage is in `test/exp-01-harness-safety.test.mjs`. |
| RV-EXP01-07 isolation boundary | `BLOCKED; FAIL-CLOSED` | `sandbox-exec(1)`, `sandbox(7)` and `sandbox_init(3)` semantics were reviewed. The tracked candidate still contains `(allow default)`, lacks default inbound/bind denial and does not provide fail-closed filesystem confinement. The launcher rejects it before probe or Gateway startup. The non-loopback fixture now refuses host-interface binds. A dedicated isolated execution environment is required; no speculative profile expansion was made. |
| RV-EXP01-08 complete X01-04 acceptance | `RESOLVED IN CODE; RUNTIME BLOCKED` | Acceptance now independently requires challenge evidence, protocol-v4 SDK hello, actual loopback-only bound-address verification, exact public client identity plus effective role/scopes, typed same-generation health, deadline compliance, zero mock requests, owned process-tree cleanup, listener closure, mock cleanup and an independently derived no-observed-unauthorized-effects result. Incomplete or ambiguous observations cannot produce `PASS`. |
| RV-EXP01-09 evidence completeness | `RESOLVED IN REVIEW RECORD` | [`historical-execution-review.json`](../../../evidence/EXP-01/review/historical-execution-review.json) records sanitized prior observations and limitations without changing them. Raw state, credentials, device keys and unreviewed evidence remain ignored. The revised [`profile-template-review.json`](../../../evidence/EXP-01/review/profile-template-review.json) records the blocked boundary review. |

### Boundary disposition

The candidate profile's explicit loopback and private-IPC rules are retained as historical implementation material, but they are not treated as a comprehensive security boundary. The launcher now stops at profile review with a nonzero refusal before allocating the fixture or starting the nested probe. This is intentionally a `BLOCKED` result, not an isolation `PASS`; the current scope does not authorize Docker, a VM, privilege escalation or host-security changes.

The corrected candidate template SHA-256 is `f69678a663e6f61e59782cffe08ccab9e8400f391ced5b7f66b54e990a1e4e04`; the earlier `47cb97a...` value remains only as historical evidence for the prior review record.

The historical non-loopback positive-control design was also corrected fail-closed: no PoC-owned listener is created on a host interface. The existing probe contract therefore cannot be satisfied by this launcher until a separately approved isolated environment provides a safe controlled endpoint.

### Verification for RV-EXP01-06–09

- `pnpm test`: `31/31 PASS` under `/Users/maduro/.nvm/versions/node/v24.22.3/bin/node` (`v24.22.3`, ARM64); `pnpm check:knowledge`: `PASS`; `git diff --check`: `PASS`. Sanitized verification is [`correction-verification.json`](../../../evidence/EXP-01/review/correction-verification.json).
- `git diff --check` is required to pass.
- No dependency, package version, lockfile, immutable knowledge source or approved P0 source was changed.
- Gateway, integration launcher, provider, model inference and external network execution were not performed.
- X01-04 remains `BLOCKED`; X01-05–17 remain `NOT_RUN`; the Hard Budget Validation Gate remains `OPEN`.

## EXP-01B dedicated Docker PoC environment preparation

This is a separate preparation record after the accepted macOS sandbox block. The Owner authorized temporary Docker infrastructure; earlier macOS observations and evidence remain unchanged. No Gateway, agent, inference, provider or X01-04 execution was performed.

Docker Desktop was verified through `desktop-linux` (CLI/server `28.2.2`, Linux ARM64 engine). Global Docker Desktop resource settings were not changed. The official base is `node:24.22.3-bookworm-slim` pinned to `sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`. The project image is `mkt-agents-exp01b:node-24.22.3-pnpm-12.16.1`, digest `sha256:ea3971b254a633aa9fba330ffe0f46c1f54bcee207531bcfd2e415a513d5d72c`, Linux ARM64, runtime UID/GID `10001:10001`.

Dependency installation is a separate build stage with lifecycle scripts disabled and exact OpenClaw, Gateway Client, Gateway Protocol, Node and pnpm versions preserved. Runtime containers use `--network none`, no published ports, no host networking, no host mounts, non-root/read-only execution, all capabilities dropped, `no-new-privileges`, `2g` memory, `3g` memory-plus-swap, two CPUs, PID limit 256, `json-file` logs with `5m`/2-file rotation and restart disabled. The image has no Gateway default command.

The actual constrained probe passed: loopback TCP, private Unix IPC, filesystem notifications, worker/descendant communication, no configured non-loopback addresses, no default route, controlled non-loopback denial (`ENETUNREACH`), synthetic protected-fixture denial (`EACCES`), absent credential paths and a 57-byte socket path with 46-byte margin. The separate constrained deterministic verification passed `34 PASS, 0 FAIL, 1 SKIP` (the macOS-only launcher test); host Node verification passed `35/35`; `check:knowledge` passed. Evidence is summarized in [`docker-environment-review.json`](../../../evidence/EXP-01/review/docker-environment-review.json); raw per-run Docker snapshots remain ignored.

The verification container observed `227.9MiB / 2GiB`, `128.11%` CPU and 15 PIDs, captured 4,238 log bytes, and was removed successfully. The probe container and all project-owned volumes were also removed. One current project image remains. Docker build cache was observed at approximately `3.839GB` and retained because cache ownership is not established; no global prune was run.

The prepared, not-yet-authorized X01-04 command is:

```sh
cd /Users/maduro/Developer/mkt-agents-poc
PATH=/Users/maduro/.nvm/versions/node/v24.22.3/bin:/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin \
EXP01B_AUTHORIZED=1 \
/Users/maduro/.nvm/versions/node/v24.22.3/bin/node \
scripts/run-exp-01b-docker.mjs --x01-04
```

The launcher reruns same-context probes, refuses startup on incomplete proof, uses one owned bounded container and removes it on completion/failure. It has not been run. X01-04 remains `BLOCKED` pending Coordinator review and explicit runtime release; X01-05–17 remain `NOT_RUN`; the Hard Budget Validation Gate remains `OPEN`.

## EXP-01B Docker execution-boundary corrections — RV-EXP01-10–14

This is a separate correction record from reviewed HEAD `f87a60ce34b2a53e744d912afb806a9146a57819`. Earlier Docker preparation and macOS blocked observations remain unchanged. No OpenClaw Gateway, agent, provider or inference execution was performed.

| Finding | Status | Correction and observed scope |
| --- | --- | --- |
| RV-EXP01-10 isolation proof binding | `RESOLVED IN CODE; SMOKE PASS` | The launcher creates one owned constrained container per attempt. Fresh probes and the future runtime entrypoint share the launcher attempt ID, profile digest and container policy. The synthetic smoke accepted only the current attempt and cleaned the container. |
| RV-EXP01-11 Linux runtime compatibility | `RESOLVED IN CODE; BUILD PASS` | Gateway listener/process inspection now uses Linux `/proc/net/tcp*`, `/proc/<pid>/fd` and `/proc/<pid>/stat`; runtime metadata reports Linux/ARM64. The installed OpenClaw `--help` contract check is help-only; lifecycle scripts remain unexecuted. |
| RV-EXP01-12 evidence durability | `RESOLVED IN CODE; SMOKE PASS` | The in-container wrapper emits bounded structured evidence before exit. The host launcher consumes Docker logs and never uses post-termination `docker cp`; missing or malformed evidence fails closed. |
| RV-EXP01-13 exit status and acceptance | `RESOLVED IN CODE; SMOKE PASS` | Host status is `PASS` only for zero container exit, valid current-attempt evidence, complete assertions and verified cleanup/inventory. Timeout, nonzero execution, missing evidence or incomplete cleanup return `78`. |
| RV-EXP01-14 resource lifecycle/image identity | `RESOLVED IN CODE; SMOKE PASS` | The exact project image ID is inspected before create, distinguished from the pinned base digest, and runtime creation uses `--pull never`. Actual limits, network-none, non-root/read-only policy, exact tmpfs targets, labels, inventory and cleanup are checked. |

The current project image is `mkt-agents-exp01b:node-24.22.3-pnpm-12.16.1`, ID `sha256:354ffa527459e72bd72932a7d7d258ca05409c43fde28fb0a1d283fe5b7978b6`, Linux ARM64, 418,569,660 bytes. This is distinct from the official base digest `sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`. The reviewed profile digest is `a7da7dcf00cc26d9f1e1967bc0e3a7b7c85eae775cc2487942d0c6f902e1f350`.

The bounded synthetic lifecycle smoke used run ID `lifecycle-smoke-1796138707915` and attempt ID `docker-lifecycle-9da7a3d3-e095-48ee-8f0a-996829210eaf`. Fresh in-container probes passed: loopback TCP, private Unix IPC, filesystem notifications, workers, no non-loopback address/default route, protected-fixture `EACCES`, absent credential paths and the 57-byte socket path with 46-byte margin. Structured evidence was exported before exit; success and failure fixtures returned `0` and `23`; the container returned `0`; cleanup removed the owned container and left zero owned containers and volumes. A preceding wrapper mismatch was recorded as `BLOCKED_FAIL_CLOSED` and was not reused as success.

Docker resource observations were captured before and after: the project image remained, no owned container or volume remained, and the existing 6.746GB build cache was retained because ownership was not established. No global prune ran. The tracked sanitized record is [`docker-lifecycle-review.json`](../../../evidence/EXP-01/review/docker-lifecycle-review.json); raw per-run state remains ignored.

Verification under Node `v24.22.3` ARM64 and pnpm `12.16.1`: host deterministic tests `35/35 PASS`, Docker build verification `34 PASS, 0 FAIL, 1 SKIP` (macOS-only launcher guard), `check:knowledge PASS`, and `git diff --check PASS`. X01-04 remains unreleased/`BLOCKED`; X01-05–17 remain `NOT_RUN`; the Hard Budget Validation Gate remains `OPEN`.

## EXP-01B final corrections and conditional X01-04 attempt — RV-EXP01-15–17

This separate record starts from reviewed HEAD `64b73fd36a7e37e982bb6e209b282021f6a717bf` and preserves all prior Docker preparation and synthetic-smoke evidence.

| Finding | Status | Correction and verification |
| --- | --- | --- |
| RV-EXP01-15 fail-closed cleanup | `RESOLVED IN CODE; TEST PASS` | Inventory queries now return an explicit success state; query or JSON parsing errors fail closed rather than becoming empty lists. Container creation cleans partially created resources when inspection fails. Lifecycle tests verify cleanup and inventory success. |
| RV-EXP01-16 image identity/concurrency | `RESOLVED IN CODE; TEST PASS` | The exact qualified project image ID is inspected and passed to `docker create`; `--pull never`, base/project identity separation, atomic exclusive locking and resource limits remain enforced. A replacement image was required for the in-container probe-exit gate and was qualified before execution. |
| RV-EXP01-17 negative lifecycle verification | `RESOLVED IN CODE; TEST PASS` | The runtime entrypoint requires probe exit `0` plus a complete current-attempt proof. Host failure mode returned `78` for a synthetic container exit `23`; missing, malformed and truncated evidence failed closed; bounded log collection occurs during execution; failure cleanup was verified. |

### Conditional X01-04 result

The one authorized Docker X01-04 attempt was `BLOCKED_BEFORE_GATEWAY_STARTUP`. Run ID: `x01-04-1796142018065`; attempt ID: `docker-x01-04-c50ccbe7-4ee6-4fad-8bb3-eeb1b521d0a3`. The fresh in-container probe exited `0` and produced a valid current-attempt proof. The runtime then performed the installed-package lifecycle check; OpenClaw reported `package lifecycle is incomplete` and refused `--help` under the read-only root with `EROFS`, instructing that package scripts be enabled before retry. No unreviewed lifecycle scripts were run.

Because the prerequisite failed, the runtime stopped before Gateway startup. There was no Gateway PID, listener, protocol-v4 hello, readiness response, startup duration, or provider dispatch. Mock-provider requests were `0`. The container returned `78`, was removed, and successful post-cleanup inventory verified zero owned containers and volumes. No automatic retry was made.

The replacement qualified project image is `mkt-agents-exp01b:node-24.22.3-pnpm-12.16.1`, ID `sha256:d376d3d7bc6a551c1b442810319ce63527775c762fab14908a9c72cbc3d10c31`, Linux ARM64, 418,571,141 bytes. The pinned base remains separate at `sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`. The container sample was `0.00%` CPU, `0B / 2GiB`, and `0` PIDs because execution stopped during pre-Gateway validation; these are not Gateway utilization measurements. Host filesystem availability was `58Gi`; Docker build cache was `5.255GB` and retained without pruning.

Sanitized evidence: [`docker-final-corrections-review.json`](../../../evidence/EXP-01/review/docker-final-corrections-review.json). Raw attempt evidence remains ignored at `evidence/EXP-01/docker/x01-04-1796142018065/`. X01-05–17 remain `NOT_RUN`; the Hard Budget Validation Gate remains `OPEN`.

## EXP-01B OpenClaw lifecycle completion and conditional X01-04 retry

This is a distinct bounded execution record following the accepted Docker lifecycle correction. Previous blocked observations remain unchanged. The dependency stage continued to use `pnpm install --frozen-lockfile --ignore-scripts --prod=false`; only the installed OpenClaw package's supported lifecycle coordinator was allowed to run in a disposable writable build stage.

| Item | Result |
| --- | --- |
| Lifecycle operation | `node node_modules/openclaw/openclaw.mjs --help` in a writable Docker preparation stage with `--network=none` |
| Coordinated scripts | OpenClaw `preinstall-package-manager-warning.mjs` and `postinstall-bundled-plugins.mjs`; no unrelated dependency scripts |
| Postinstall effects reviewed | Packaged dist cleanup and fs-safe native readiness/repair check |
| Lifecycle state | Pending marker observed before preparation; pending and legacy guard absent after; no external lifecycle download observed |
| Read-only CLI verification | `openclaw --help` exit `0`, help observed, bounded output not truncated in the lifecycle smoke |
| Project image | `mkt-agents-exp01b:node-24.22.3-pnpm-12.16.1`, qualified ID `sha256:b0288fb9175724053c80a94179321acc28c7e06ca937f5adddf6a1d962dbb1da` |
| Base image | `node:24.22.3-bookworm-slim`, digest `sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530` |
| Verification | `pnpm test` 36/36 PASS; Docker lifecycle tests 3/3 PASS; `check:knowledge` PASS; `git diff --check` PASS |

The one authorized X01-04 attempt used a fresh current-attempt isolation proof in the same constrained container and started the owned Gateway. Gateway startup completed in 5,214 ms within the 120,000 ms budget; the bound-address inspection verified loopback-only listeners. The public SDK received protocol-v4 hello for OpenClaw `2026.11.10` with synthetic `operator` role and `operator.read`/`operator.write` scopes. The health request completed successfully on the same observed connection generation, but the actual response did not satisfy the typed public readiness contract. The challenge event was not observed, and the authentication state became `ambiguous`; acceptance therefore failed closed. No mock-provider request occurred.

Cleanup completed: the Gateway child exited `0` after controlled shutdown, the listener closed, owned descendants exited, and Docker inventory verified zero owned containers and zero owned volumes. Container observation was approximately 187.5 MiB of 2 GiB and 86.54% CPU at the captured sample, with 34 PIDs. Gateway diagnostic capture was bounded and marked truncated; structured sanitized acceptance evidence was retained. Docker after-state was 7.102 GB of images and 5.257 GB of build cache; no global prune or unrelated-resource deletion was performed.

| Case | Status | Evidence |
| --- | --- | --- |
| Lifecycle completion and read-only CLI | `PASS` | [`docker-lifecycle-completion-retry-review.json`](../../../evidence/EXP-01/review/docker-lifecycle-completion-retry-review.json) |
| X01-04 | `BLOCKED` | Same record; actual typed readiness contract failed closed after one attempt |
| X01-05–09 | `NOT_RUN` | X01-04 was not released |
| X01-10–17 | `NOT_RUN` | Outside this authorization |

The full sanitized execution summary is [`docker-lifecycle-completion-retry-review.json`](../../../evidence/EXP-01/review/docker-lifecycle-completion-retry-review.json). Raw container/runtime state remains ignored. Package-to-commit provenance remains unverified because published `gitHead` is absent. The Hard Budget Validation Gate remains `OPEN`.

Sanitized evidence SHA-256: `35b2724cdd98c2f6c9dd743a30dfae9bfb34c60dc99a9258aeca95053753109a`.

## EXP-01B readiness contract and challenge verification — RV-EXP01-18–19

This is a distinct correction and execution record from reviewed HEAD
`916695a0b251e50766e8628c5ff4767b69201b4b`. Earlier lifecycle, Docker
isolation and blocked readiness observations remain unchanged. The current
workspace was `/Users/maduro/mkt/mkt-agents-poc` on `poc/exp-01`; the previous
external SSD workspace was not accessed.

The installed package was inspected against the pinned health implementation
(`src/gateway/server-methods/health.ts`), health type contract
(`src/gateway/health/types.ts`) and public Gateway Client declarations. The
health handler returns a `HealthSummary` whose readiness is represented by
`coreReady`; the corrected validator requires the typed top-level fields and
fails closed on missing or malformed values. A valid `coreReady: false`
response is recorded as `not-ready` and polled on the same authenticated
connection under the original 120-second deadline. The prior raw health body
is unavailable in this clone, so its exact missing/invalid field was not
reconstructed; the preserved historical record remains the authoritative
observation that its typed contract was not accepted.

The public client contract confirms that `connect.challenge` is handled inside
the protocol client and that the device-auth plan calls the public
`hostDeps.signDevicePayload` dependency. The runtime no longer treats
`onEvent` challenge delivery as proof. It records only a redacted signing
invocation marker bound to the synthetic device and SDK connection attempt;
nonce, signed payload, token and private key values are never recorded.

The existing project image did not contain the corrected runtime modules. A
full rebuild was stopped when the dependency stage required fresh registry
downloads. One stopped writable, network-none preparation container then
layered only the corrected runtime modules onto the accepted lifecycle image;
the staging container was removed. The replacement was qualified by exact
project image ID `sha256:0902b0f0bf5f7845c751d2ee20a544e1dc17e14b5a9448009a1bde6bad66884d`,
Linux ARM64 metadata, reviewed labels and the separate base digest
`sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`.
Runtime creation used that ID with `--pull never`.

### One authorized X01-04 execution

The fresh in-container isolation proof passed before Gateway launch. X01-04
then passed all acceptance assertions in run
`x01-04-1796145893501`:

| Assertion | Observation |
| --- | --- |
| Gateway startup | `7,943 ms`, within `120,000 ms` |
| Protocol/authentication | Protocol `4`; authenticated synthetic `operator` with `operator.read` and `operator.write` |
| Challenge | Public signing callback observed once and bound to the SDK attempt/device; payload not recorded |
| Readiness | `23` same-generation health polls: `22` valid not-ready, then `1` typed ready response |
| Binding and effects | Loopback bound address, same connection generation, zero mock-provider requests, no observed unauthorized effects |
| Cleanup | Child exit `0`, listener closed, descendants exited, owned Docker containers/volumes `0` |
| Resource sample | `276.3MiB / 2GiB`, `143.27%` CPU, `43` PIDs |

The container and Gateway cleanup completed in `318 ms`; total execution was
`8,261 ms`. Sanitized evidence is
[`readiness-challenge-x0104-review.json`](../../../evidence/EXP-01/review/readiness-challenge-x0104-review.json),
with the ignored per-run Docker record retained locally at
`evidence/EXP-01/docker/x01-04-1796145893501/`.

Sanitized evidence SHA-256: `3f8cd9d7712a67a1a27ac7fb8b5d440286fe7688af5538fa928aacab366cc12b`.

The released Docker launcher has an explicit X01-04-only entry point and no
reviewed X01-05–09 operation harness. No new runtime-operation harness was
invented in this targeted correction, so X01-05–09 remain `NOT_RUN`; X01-10–17
also remain `NOT_RUN`. This does not advance Checkpoint C or close the Hard
Budget Validation Gate. Package-to-commit provenance remains unverified because
published `gitHead` is absent.

## EXP-01B Mac runtime validation — X01-04/X01-05 recovery

This bounded recovery used `/Users/maduro/Developer/mkt-agents-poc` on
`poc/exp-01`, fast-forwarded from `916695a0b251e50766e8628c5ff4767b69201b4b`
to remote `8dcc81b603bd7de5a19fdbd347a47afcdb9a3795`. The previous external
workspace was not accessed. Docker context `desktop-linux` and Docker
28.2.2/Linux ARM64 were verified. Host disk availability was `57 GiB` and
the Mac reports `16 GiB` memory; the Docker daemon reports `8` CPUs and about
`7.65 GiB` available to the engine. Before and after the run, Docker reported
`2` images, `0` containers, `0` volumes and approximately `5.257 GB` of build
cache. No global prune or Docker Desktop setting change was performed.

The existing qualified lifecycle image was reused. A disposable network-none
staging container layered only the latest reviewed runtime files and produced
qualified project image `sha256:3a3d012ea398e8efaf61b0016a969341c0ed372820842b3007a7c0249297fa77`
(Linux ARM64, `418649963` bytes). The official base remains separate at
`sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`.
The image contains Node `v24.22.3`, pnpm `12.16.1`, OpenClaw and both public
SDK packages at `2026.11.10`; runtime creation used the exact project ID and
`--pull never`. The old qualified image was retained as an existing layer;
no obsolete or unowned Docker resource was deleted.

The final host verification passed `70/70` deterministic tests under the
Node `v24.22.3` ARM64 executable, `pnpm check:knowledge`, and
`git diff --check`. One initial test run was `69/70` because a static safety
assertion expected the runtime's explicit final exit-code assignment; the
minimal control-flow correction was applied and the complete suite was then
rerun successfully. The fresh same-context Docker isolation probe passed
before Gateway startup.

### X01-04 — `PASS` within the observed run

The one authorized run was `x01-04-1796226802381`. The public SDK received
authenticated protocol-v4 hello from OpenClaw `2026.11.10` with synthetic
`operator` authority and exactly `operator.read`/`operator.write` scopes. The
public `hostDeps.signDevicePayload` callback was observed once and correlated
to the synthetic SDK attempt/device; nonce, payload, signature and keys were
not recorded. No pairing request was observed and no CLI pairing result was
used as SDK proof.

Typed readiness used `19` health polls on one connection generation: `18`
valid `not-ready` responses followed by one `ready` response. Startup elapsed
time was `6754 ms`, authentication `774 ms`, total execution `7090 ms`, and
cleanup `336 ms`, all within the `120000 ms` startup budget. Procfs verified
loopback-only binding; the Gateway child exited `0`, listeners and owned
descendants closed, physical mock-provider requests were `0`, and post-cleanup
inventory contained zero owned containers and volumes. Resource sampling was
`311.4 MiB / 2 GiB`, `147.99%` CPU, `43` PIDs and `0B / 0B` network I/O.

The run also exposed a resource limitation that must not be silently waived:
OpenClaw's `memory-core` and model/provider catalog workers repeatedly failed
plugin source capture because the approved `/tmp` tmpfs had approximately
`42–47 MiB` available while the installed runtime requires at least `512 MiB`.
The formal X01-04 acceptance predicates passed, but this degraded runtime
observation blocks downstream execution until the Owner reviews whether the
temporary `/tmp` allocation may be increased. No limit was changed in this
recovery.

### X01-05/X01-06 disposition

X01-05 is `NOT_RUN`: authentication-negative, pairing, invalid-signature,
challenge-replay and revocation cases were not attempted after the resource
limitation was observed. No challenge-replay success or revocation claim is
made. X01-06 is also `NOT_RUN`; its conditional independent release applies
only when X01-05 is blocked solely by an unsupported or unresolved
authentication scenario, which was not the observed blocker. X01-07–09 and
X01-10–17 remain `NOT_RUN`.

Sanitized evidence is
[`mac-x0104-x0105-runtime-review.json`](../../../evidence/EXP-01/review/mac-x0104-x0105-runtime-review.json).
Ignored raw per-run evidence remains at
`evidence/EXP-01/docker/x01-04-1796226802381/`. The Hard Budget Validation
Gate remains `OPEN`; no automatic retry, Checkpoint C or merge was performed.

## EXP-01B temporary storage capacity correction — X01-04/X01-05 recovery

This bounded correction started from `6a17a9708bdef3d8ef6f91c4fd243e81b3f41236`
in `/Users/maduro/Developer/mkt-agents-poc` on `poc/exp-01`. The Owner-approved
deviation changed only the EXP-01B `/tmp` tmpfs from `64m` to `768m`.
`/run` remains `16m`; state and evidence tmpfs remain `256m` each. The
`rw,noexec,nosuid,nodev`, UID/GID `10001`, mode `700`, network-none,
read-only-root, non-root, dropped-capability, `no-new-privileges`, memory,
swap, CPU, PID, log-rotation and restart constraints were preserved. Docker
Desktop settings were not changed.

The policy and verification tests now derive all tmpfs arguments from explicit
configuration and validate actual `HostConfig.Tmpfs` options, not only mount
targets. Direct Docker inspection confirmed `/tmp` `size=768m` and all other
flags/limits. The complete deterministic suite passed `71/71`, knowledge
verification passed, and `git diff --check` passed under Node `v24.22.3` ARM64
and pnpm `12.16.1`.

The first fresh probe after the policy edit exposed a launcher defect: valid
probe evidence lacked a probe-only status/exit code and the host returned
`78`. That fail-closed defect was corrected and regression-tested. The
corrected probe `probe-only-1796231112999` passed with exit `0`, all mandatory
probes passed, and owned-container/volume cleanup was verified.

The first and only X01-04 attempt for this correction was
`x01-04-1796231151194`. Its fresh probe passed, but the reused project image
still contained the previous `runtime-boundary.json`; the host proof digest
therefore did not match the image runtime template. The runtime correctly
rejected the stale proof before Gateway startup with exit `78`. No Gateway
PID/listener, SDK hello, readiness response, provider request or plugin
capacity observation was produced in this attempt. Cleanup and inventory
completed successfully with zero owned containers and volumes.

The image was then requalified without a dependency rebuild by layering only
the reviewed policy file. The new exact project image is
`sha256:4591619995ac672b3724617170590cc46760f274f8b30a4d6e20efcd56597e6e`,
Linux ARM64, with the same pinned packages and base digest. A fresh
post-requalification isolation probe `probe-only-1796231234938` passed with
exit `0`. No second Gateway/X01-04 attempt was made because the authorization
prohibits automatic runtime retries.

X01-04 is `BLOCKED_BEFORE_GATEWAY_STARTUP` for this correction attempt;
X01-05 and X01-06 are `NOT_RUN`. The X01-06 conditional release does not
apply because the observed blocker was stale image/profile binding, not an
unsupported authentication scenario. X01-07–09 and X01-10–17 remain
`NOT_RUN`. Absence of the prior plugin source-capture error after the 768 MiB
change remains unverified. Sanitized evidence is
[`tmpfs768-x0104-runtime-review.json`](../../../evidence/EXP-01/review/tmpfs768-x0104-runtime-review.json).
The Hard Budget Validation Gate remains `OPEN`.

## EXP-01B qualified image runtime retry — RV-EXP01-38

This bounded retry preserved the prior tmpfs correction and used the existing
replacement image without rebuilding dependencies. The exact project image
ID was `sha256:4591619995ac672b3724617170590cc46760f274f8b30a4d6e20efcd56597e6e`
on Docker context `desktop-linux` / Linux ARM64. The official base digest
remained separate at
`sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`.
Host and in-image `runtime-boundary.json` matched at SHA-256
`ba630d3d6581a109c42ad7a1a7596c929a8ad963a008fc3dfb0fd756cd2d7cda`.
Node `v24.22.3`, pnpm `12.16.1`, OpenClaw and both public SDK packages were
verified at `2026.11.10`.

RV-EXP01-38 is corrected: probe-only PASS and exit `0` now require both a
complete current-attempt isolation proof and `cleanupAndInventory.complete`,
which requires successful owned-container removal, successful inventory
queries/parsing, and zero owned containers and volumes. The targeted
regression passed in the `71/71` deterministic suite. The fresh probe
`probe-only-1796231940840` returned PASS/0 with complete cleanup and zero
owned containers/volumes.

The approved Docker limits were unchanged: 2 GiB memory, 3 GiB memory+swap,
2 CPUs, PID 256, network none, non-root/read-only root, dropped capabilities,
no-new-privileges, no host mounts, JSON log rotation and exact tmpfs policy
(`/tmp` 768 MiB, `/run` 16 MiB, state/evidence 256 MiB). Before and after
snapshots recorded 0 owned containers, 0 owned volumes and 5.257 GB build
cache; the retained project image inventory contained three owned image
records and no resource was globally pruned.

### X01-04 — `PASS` within the observed scope

The one authorized run was `x01-04-1796231959794`. OpenClaw Gateway
2026.11.10 started in 8,380 ms, within the 120,000 ms budget. The SDK
received authenticated protocol-v4 hello with synthetic `operator` role and
exact `operator.read`/`operator.write` scopes. Public challenge-signing
evidence was observed once and bound to the synthetic SDK attempt/device.
Typed `HealthSummary` readiness used 19 same-generation polls: 18 valid
not-ready responses followed by one ready response. Loopback binding and
cleanup were verified; physical mock-provider requests were `0`; the owned
Gateway/container/listener cleanup completed in 406 ms. The resource sample
was 188.8 MiB / 2 GiB, 83.71% CPU and 34 PIDs.

The prior plugin source-capture capacity failure was absent under the 768 MiB
tmpfs. A separate non-fatal `worker task pool closed` warning appeared during
skills refresh and is retained as a limitation; it did not invalidate the
X01-04 acceptance predicates.

### X01-05/X01-06 disposition

The one authorized X01-05 run was `x01-05-1796232006505` and is `BLOCKED`
with host/runtime exit `78`. Its fresh proof passed and cleanup completed,
but the runtime evidence was truncated/incomplete and no valid operation
evidence was exported. Therefore the blocker cannot be classified solely as
an unsupported or unresolved authentication scenario, so the conditional
X01-06 exception does not apply. X01-06, X01-07–09 and X01-10–17 remain
`NOT_RUN`; no further retry was made.

Sanitized evidence is
[`qualified-image-x0104-x0105-runtime-review.json`](../../../evidence/EXP-01/review/qualified-image-x0104-x0105-runtime-review.json).
Ignored per-run Docker records remain local at the run-specific paths. The
Hard Budget Validation Gate remains `OPEN`; no checkpoint advancement or
merge occurred.

## EXP-01B structured evidence transport correction — RV-EXP01-39

The retained sanitized record for `x01-05-1796232006505` was reviewed before
retry. It records host/runtime exit `78`, a passing fresh isolation proof and
complete cleanup, but no recoverable `runtime-result.json`; the ignored
per-run file is not present in the active workspace. Authentication scenario
outcomes were therefore not reconstructed, and the missing evidence is not
classified as an authentication failure.

The correction separates bounded diagnostic logs from structured evidence.
The runtime writes the complete `runtime-result.json` first. The container
entrypoint reads that file after the child `close` event, emits bounded
base64-framed records with attempt/operation/exit identity, byte count and
SHA-256, and drains stdout with backpressure. The host validates the complete
frame independently; diagnostic truncation cannot invalidate a complete
structured record, while missing, oversized, malformed, truncated or
mismatched structured evidence fails closed. The reviewed limits are 512 KiB
for the JSON payload, 768 KiB for transport and 12 KiB per chunk.

The replacement ARM64 image was qualified at
`sha256:a10aa6c2f41e78dcbb7499d5bd56a2483cf11c580f5727b7f54d59bce2f56ff1`,
with the base digest retained separately. Image verification
`verify-only-1796234480857` passed, and fresh isolation probe
`probe-only-1796234485431` passed with complete cleanup. The host/in-image
profile hash remained
`ba630d3d6581a109c42ad7a1a7596c929a8ad963a008fc3dfb0fd756cd2d7cda`.
Deterministic tests passed `73/73`, `check:knowledge` passed and
`git diff --check` passed.

The single authorized X01-05 attempt was
`x01-05-1796234357973`. It failed closed with host/container exit `78` because
the first transport implementation used inconsistent evidence paths: the
entrypoint looked in `docker/<run>`, while its child was given a duplicated
`docker/docker/<run>` path. Diagnostic and structured capture limits were not
exceeded, but the structured transport was empty. Cleanup completed with zero
owned containers and volumes. The path was corrected and requalified without
another Gateway execution; no authentication classification or provider
request count is claimed for that attempt. X01-06–17 remain `NOT_RUN`.

Sanitized details are in
[`structured-evidence-x0105-transport-review.json`](../../../evidence/EXP-01/review/structured-evidence-x0105-transport-review.json).
The Hard Budget Validation Gate remains open.

## EXP-01B final structured evidence transport corrections — RV-EXP01-40–42

The final transport correction was verified without another Gateway attempt.
The host collector now waits for the `docker logs` close event after
`docker wait`, with a bounded 5-second drain deadline and fail-closed timeout
handling. The entrypoint waits for child close and pending stdout/stderr
backpressure writes before exporting the framed `runtime-result.json`.
Intermediate stdout records are bounded at 64 KiB by bytes. Oversized
diagnostic lines are marked as diagnostic truncation and do not invalidate a
complete structured transport; oversized or incomplete structured records
remain fail-closed.

The replacement ARM64 image was qualified by layering only the corrected
harness and fixture onto the existing dependency/lifecycle image. The exact
project image is
`sha256:825afa748ca5e90e8a676116c4ab53bef929bdf5cdf8a451f47bc112856f33db`.
The official base digest remains
`sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`.
The runtime boundary hash matched on host and image at
`ba630d3d6581a109c42ad7a1a7596c929a8ad963a008fc3dfb0fd756cd2d7cda`.
All approved limits and the 768 MiB `/tmp` policy were unchanged.

The deterministic suite passed `73/73`, `check:knowledge` passed and
`git diff --check` passed. Image verification, a fresh isolation probe and
the actual end-to-end Docker transport smoke passed. The smoke used the real
evidence writer, entrypoint, bounded host collector and parser, with no
Gateway: success returned container exit `0`, failure returned `78`, both
drained completely, both exported valid structured evidence, both handled
diagnostics above 48 KiB, and both left zero owned containers and volumes.

The one bounded X01-05 attempt remains `BLOCKED` at
`x01-05-1796250724171` with host/runtime exit `78`. The complete structured
transport reported runtime status `FAIL`, operation evidence for all seven
authentication cases and zero provider requests. Invalid bootstrap,
incompatible protocol, invalid signature and revoked-device cases produced
explicit rejection classifications. Challenge-replay and unpaired-device
cases produced unexpected authenticated hellos with transport timeouts and
operator authority; synthetic pairing was supported but did not pair or
reconnect. These results are not a PASS and no unauthorized-effect absence is
claimed because local unauthorized RPC counts were recorded in the negative
cases. The persisted pre-correction runtime envelope did not serialize its
drain-complete field, so that field is not retroactively claimed for this
Gateway attempt; the corrected drain behavior is proven by the subsequent
no-Gateway fixture.

X01-06–17 remain `NOT_RUN`. No external provider calls or AI spending
occurred. Sanitized evidence is
[`structured-evidence-transport-final-review.json`](../../../evidence/EXP-01/review/structured-evidence-transport-final-review.json).
Sanitized evidence SHA-256: `0df2f72f9354dcf22c04d92da45499078249d907c6cdfb17a30e6fa9ab7133ce`.
The Hard Budget Validation Gate remains open; no automatic retry, checkpoint
advancement or merge was performed.

## EXP-01B authentication runtime corrections — RV-EXP01-43–46

This record preserves the prior X01-05 attempt and adds a derived correction
review; the prior runtime evidence was not rewritten. The authorized attempt
was `x01-05-1796252806856`, using project image
`sha256:8916270976b3d7352ad8548f95aa7b9180f56a9b4dfb72c1e2e5eba36dd85b2b`.
It exported complete structured evidence (71,752 bytes, eight chunks,
SHA-256 `57c17381cb4b85eb412da85f68b76623dd04803cd85b3c6273732b5c618b411a`)
and exited `78`; Gateway startup, protocol-v4 hello, typed same-connection
readiness and cleanup were observed, with zero mock-provider requests. The
attempt's final status was `FAIL` because all seven authentication scenarios
did not reach a valid X01-05 acceptance.

RV-EXP01-43 is corrected. Inspection of the pinned public SDK shows that
`GatewayProtocolRequestTiming` includes `method`, `ok`, `durationMs` and
optional `errorCode`, and that the `connect` request is reported through the
same callback as application requests. The previous `unauthorizedRpcCount=1`
values were therefore handshake timings: retained records identify method
`connect`, not a post-auth application method. The corrected harness records
handshake and application phases separately and leaves the independently
observed post-auth application count at zero. The original record and this
derived interpretation retain separate provenance.

RV-EXP01-44 is corrected and was genuinely exercised in the one attempt. Two
connections used one synthetic identity and distinct challenge/signing
digests; the first authenticated, the second used the stale signature and was
rejected with the actual pinned classification `DEVICE_AUTH_SIGNATURE_INVALID`.
No nonce, signature, token or private key was persisted. The harness accepts
this rejection only with two distinct handshakes and explicit stale-signature
evidence; a single successful handshake cannot satisfy replay.

RV-EXP01-45 is explicitly limited. The no-token synthetic device received
`AUTH_TOKEN_MISSING` before a native pairing request was emitted, so an
unauthenticated unpaired-device negative control could not be established
under the approved profile. This is recorded as `BLOCKED`, not as a pairing
bypass or a successful denial. Authorized native silent pairing is kept
distinct from explicit approval, token reconnect and revocation in the
harness; the latter two were not validly completed in this failed attempt.

RV-EXP01-46 is PASS within the Docker fixture scope. The collector now bounds
every UTF-8 line branch at 64 KiB, discards oversized fragments through their
terminating newline, and prevents forged structured prefixes from being
interpreted as records. The actual writer/entrypoint/transport/host collector
fixture passed for both success (`0`) and failure (`78`) with diagnostics over
48 KiB, complete drainage and cleanup.

After the runtime attempt, the corrected runtime files were layered onto the
existing dependency/lifecycle image without a dependency rebuild. The current
qualified image is
`sha256:f49e3b0e3df5bc22a28eb89ed08bc7d65aa0f89d54b61d98f8dbb4fa3c7f9eec`;
the base digest remains
`sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`.
The host/in-image runtime-boundary hash is
`ba630d3d6581a109c42ad7a1a7596c929a8ad963a008fc3dfb0fd756cd2d7cda`.
`pnpm test` passed `77/77`, `check:knowledge` and `git diff --check` passed;
the requalified image verification, transport smoke and fresh isolation probe
also passed (`verify-only-1796253105652`, `transport-smoke-1796253113240`,
`probe-only-1796253123029`). No Gateway retry followed the failed X01-05
attempt. X01-06–17 remain `NOT_RUN`, and the Hard Budget Validation Gate
remains `OPEN`.

Sanitized evidence is
[`authentication-runtime-corrections-review.json`](../../../evidence/EXP-01/review/authentication-runtime-corrections-review.json),
SHA-256 `399a9a73f78a2cc4f65ab485936de5ccabb97c22e527481a0fb6ee01e76af63e`.

## EXP-01B device identity lifecycle corrections — RV-EXP01-47–49

This is a distinct correction and runtime execution record; earlier X01-05
observations remain preserved and were not rewritten. The corrected harness
now verifies pairing through a fresh public `devices.list` observation, captures
the issued device token only in memory, observes closure of the shared-token
connection, and authenticates a fresh client using only that token. The
token-only connection had a distinct generation and exact `operator` authority
with `operator.read` and `operator.write` scopes. Synthetic pairing and
reconnection therefore passed without inferring either state from the initial
hello.

Revocation used the same lifecycle. A token-only positive control passed before
the separate admin client invoked the public `device.token.revoke` RPC. A fresh
connection using the revoked token was rejected with
`AUTH_DEVICE_TOKEN_MISMATCH`; no authenticated hello, application RPC or mock
provider request followed. The admin audit records the handshake separately
from the authorized application RPC.

Challenge replay retained two genuine handshakes using the same synthetic
identity. The first authenticated; the second used the stale signature and was
rejected with `DEVICE_AUTH_SIGNATURE_INVALID`. Acceptance now requires two
distinct nonce-specific SHA-256 digests, not only whole-payload digests. Raw
nonces, signatures, tokens and private keys were not persisted.

The one authorized X01-05 attempt was `x01-05-1796256587424` against project
image `sha256:82dd59f5d5477ad46c3eeeeb12e8158b04d9dd3dd9d868e76e92421b4b468dcf`.
X01-04 remained PASS within observed scope. X01-05 cases were: invalid
bootstrap PASS, incompatible protocol PASS, invalid signature PASS,
challenge replay PASS, unpaired device BLOCKED with the preserved
`AUTH_TOKEN_MISSING` limitation, revoked device PASS, and synthetic pairing
PASS. The overall X01-05 disposition is `BLOCKED` solely because the approved
profile requires shared authentication before it emits a native pairing
request, so a valid unauthenticated unpaired-device negative control could not
be established. Mock-provider requests were zero, Gateway startup duration was
14,826 ms, the listener and owned descendants were cleaned, and the final
owned-container/volume inventory was empty.

Qualification passed verify-only, transport smoke and a fresh isolation probe
(`verify-only-1796256546582`, `transport-smoke-1796256559579`,
`probe-only-1796256571132`). The initial requalification candidate was
rejected before Gateway execution because its staging entrypoint override was
preserved by `docker commit`; the final qualified image restored the original
entrypoint and was independently verified. Deterministic tests passed `80/80`,
`check:knowledge` passed and `git diff --check` passed. Sanitized evidence is
[`device-identity-lifecycle-corrections-review.json`](../../../evidence/EXP-01/review/device-identity-lifecycle-corrections-review.json),
SHA-256 `aaf887599b375eb838139843b95c43c83cacad11ab097e683bb3262b8bfafb53`.

X01-06–17 remain `NOT_RUN`. No external provider calls or AI spending
occurred. The Hard Budget Validation Gate remains open; no checkpoint
advancement or merge is claimed.

## EXP-01B dual-host tooling correction release — RV-DH-01–04

This correction release starts from the synchronized `poc/exp-01` recovery
head `60dbf508beba694ef70da16c22f562bacc81e06b`. The external-volume checkout
was retained as the writable validation workspace after read-only inspection of
the two internal alternatives; local changes in every checkout were preserved.
Native Git fetch and fast-forward-only synchronization completed for `main`
and `poc/exp-01`. No reset, discard, new branch, Gateway execution or merge
was performed.

### Correction scope

- RV-DH-01: the staging CLI now passes the required `--artifact-index`
  argument. The public generator → stage → verify → import workflow passed
  end-to-end with a synthetic lockfile-derived artifact source.
- RV-DH-02: `generate-artifact-index.mjs` requires explicit source records for
  every target-required locator, recomputes lockfile SRI and SHA-256 values,
  and rejects missing packages, duplicate locators or paths, unindexed files,
  symlinks, incompatible targets and integrity mismatches. Staging and import
  independently recheck the generated index; a self-declared `VERIFIED` flag
  is not accepted as proof.
- RV-DH-03: readiness now compares the actual pinned Node command output,
  reports failed Git observations as failed, and requires current host,
  platform, architecture, source commit, package/lockfile hashes, successful
  commands, positive controls and matching evidence files before promoting a
  dimension to `READY`. Positive and adversarial readiness tests passed.
- RV-DH-04: hardcoded Ubuntu filesystem paths were removed. Mac ARM64 and
  Ubuntu x86-64 target roles are explicit; bundle source provenance is
  separate from package/lockfile compatibility, so a compatible bundle may be
  reused across commits while actual test/runtime evidence remains bound to the
  exact current source revision.

### Recovered Mac observations

The selected native toolchain was Node `v24.22.3` on Darwin ARM64 with pnpm
`12.16.1`. The pinned OpenClaw packages are `2026.11.10`, with baseline
commit `6ea542fd97e2876aa4c871ccc494ed5419a03c5c`. Docker reports client
`28.2.2 darwin/arm64` in context `desktop-linux`, but daemon socket access was
denied by the execution environment. A bounded offline relink did not produce
usable project-root OpenClaw links; the pinned package directories remain in
the local pnpm tree. No network retry, replacement parser, lifecycle install,
bundle creation or cross-architecture copy was attempted.

The corrected readiness observation is `BLOCKED`: exact toolchain detection is
`READY`, dependency/build/full-test/runtime proof is absent, and source/evidence
synchronization is not proven while the correction tree is dirty. The tracked
operational record remains Mac `PENDING` and Ubuntu `BLOCKED`; neither host is
claimed `READY`.

### Verification

| Check | Result |
| --- | --- |
| Focused dual-host tooling | `PASS`; 11/11 tests |
| Public artifact-index workflow | `PASS`; generate → stage → verify → import |
| Project deterministic tests | `BLOCKED`; 15 passed, 3 dependency-gated module-load failures |
| Docker lifecycle/transport contract tests | `PASS`; 2 passed, 2 explicit runtime-smoke skips |
| Node/shell/Python syntax | `PASS` |
| `check:knowledge` | `PASS`; P0 and all eight knowledge hashes unchanged |
| `git diff --check` | `PASS` |
| Pinned manifest generation | `BLOCKED`; PyYAML `5.4.1` unavailable; no replacement installed |

The three project failures were `@openclaw/gateway-client` resolution failures
after the bounded offline relink, not test assertion failures. The ordinary
`pnpm test` path was not retried after its supply-chain hook attempted registry
access in the restricted environment. No Gateway, provider, model, Docker
runtime, or unreleased X01 scenario ran.

Sanitized correction evidence is
[`dual-host-tooling-correction-release.json`](../../../evidence/EXP-01/review/dual-host-tooling-correction-release.json);
the updated integration review is
[`dual-host-tooling-integration-review.json`](../../../evidence/EXP-01/review/dual-host-tooling-integration-review.json).

### Next bounded execution

The next execution requires Coordinator approval and a native Ubuntu x86-64
host with Node `24.22.3`, pnpm `12.16.1`, pinned PyYAML `5.4.1`, a clean
checkout, and an authorized Linux amd64 package-artifact source. Its records
must cover every target-required lockfile locator; the generator must recompute
lockfile SRI and payload SHA-256 values before staging. Mac ARM64 and Ubuntu
x86-64 stores remain separate, and `node_modules` must not cross architectures.
The actual Linux bundle is not created or transferred in this correction
release. Work stops at **Pending Coordinator Dual-Host Tooling Review**.

X01-01–04 remain `PASS` within accepted scope; X01-05 remains `BLOCKED` with
the six accepted scenarios; X01-06–17 remain `NOT_RUN`; and the Hard Budget
Validation Gate remains `OPEN`.

## Runtime Foundation and Environment Tooling Preparation — RV-DH-05–07

This closure-preparation checkpoint narrows PR #2's delivery boundary to
Runtime Foundation and Environment Tooling Preparation. It does not complete
EXP-01 and does not change the official X01 dispositions.

### Mac dependency restoration

Using the authorized registry and existing Mac cache, the pinned installation
was restored with Node `v24.22.3` ARM64 and pnpm `12.16.1`:

```text
pnpm install --frozen-lockfile --ignore-scripts --prefer-offline
```

Observed: `364` packages added, `363` reused and the missing pinned OpenClaw
archive downloaded. Root links for `openclaw@2026.11.10`,
`@openclaw/gateway-client@2026.11.10` and
`@openclaw/gateway-protocol@2026.11.10` resolve. `pnpm store status` reported
the store untouched after installation. No dependency versions changed and no
lifecycle script ran.

RV-DH-05 was then checked against a clean temporary Mac workspace. The first
offline attempt correctly failed because
`@lydell/node-pty@1.2.0-beta.18` was absent from the CAS. After authorized
cache population with lifecycle scripts disabled, a second clean workspace
installed successfully using:

```text
pnpm install --offline --frozen-lockfile --ignore-scripts --store-dir <existing-Mac-CAS>
```

The fresh workspace's public SDK import test passed `2/2`. This proves the
current Mac CAS can support a real offline install after population; it does
not prove a Linux amd64 store, a staged archive source, or a transferred
bundle. Archive-only bundle staging now records
`storeCompatibility: NOT_VERIFIED`, and gated hydration refuses to run until a
separate `VERIFIED_OFFLINE_INSTALL` result exists.

### RV-DH-06 and RV-DH-07 closure controls

Readiness evaluation now has no approved actual-host evidence producer in this
release. Synthetic fixtures, populated READY labels, failed Git observations
and incomplete proofs remain `PENDING` or `BLOCKED`; none can promote a real
host. Readiness also requires the complete pinned lockfile inventory, package
integrity records, lockfile-derived target inventory and compatibility hashes.
The Mac does not have pinned PyYAML `5.4.1`, so no new repository manifest was
generated here and no independent Linux dependency provenance is claimed.

### Final verification

| Check | Result |
| --- | --- |
| Complete deterministic suite | `PASS`; `pnpm test` 84/84 |
| Dual-host tooling suite | `PASS`; 12/12 |
| Clean offline public-import proof | `PASS`; 2/2 |
| Docker lifecycle contracts | `PASS`; 2 passed, 1 runtime-smoke skip |
| `check:knowledge` | `PASS` |
| `git diff --check` | `PASS` |
| Gateway/provider/X01-05–17 execution | `NOT_RUN` |

Sanitized evidence is
[`foundation-closure-preparation.json`](../../../evidence/EXP-01/review/foundation-closure-preparation.json).
Historical evidence remains unchanged. Deferred tasks are the approved actual
host evidence producer, Linux amd64 artifact provenance, actual Linux bundle
creation/transfer, runtime scenarios, managed provisioning and final platform
qualification.

The next state is **Pending Coordinator Final PR Closure Review**. X01-01–04
remain `PASS` within accepted scope; X01-05 remains `BLOCKED` with six accepted
scenarios; X01-06–17 remain `NOT_RUN`; and the Hard Budget Validation Gate
remains `OPEN`.

## Final merge-gate correction — hydration deferred

The foundation release now disables actual bundle hydration unconditionally.
The gated hydration command stops before verifier/import or `pnpm install`,
including when an authorized caller supplies a fully populated synthetic
`VERIFIED_OFFLINE_INSTALL` manifest. The regression constructs the complete
454-entry manifest and payload fixture, supplies
`OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED=1`, and verifies that neither the fake
`pnpm` command nor the destination store is touched.

Preparation tooling remains available for archive indexing, staging and
manifest-and-payload verification. Actual bundle hydration, independent
lockfile provenance verification, and host readiness qualification are
deferred to subsequent PRs; this correction does not implement them. The
Mac CAS offline-install observation remains Mac-only and does not qualify a
Linux amd64 bundle or cross-architecture store. No dependency bundle was
created or transferred.

Final verification for this correction is recorded in
[`final-merge-gate-correction.json`](../../../evidence/EXP-01/review/final-merge-gate-correction.json).
The full deterministic suite remains `84/84`; the dual-host tooling suite is
now `13/13` after adding the authorized-manifest hydration regression;
`check:knowledge` and `git diff --check` remain `PASS`.
The official experiment state remains unchanged: X01-01–04 are `PASS` within
accepted scope, X01-05 is `BLOCKED` with six accepted scenarios, X01-06–17 are
`NOT_RUN`, and the Hard Budget Validation Gate is `OPEN`. No Gateway or
provider scenario ran. The next state is **Pending Coordinator Final Merge
Approval**.

## EXP-01B actual Linux amd64 offline provisioning — scoped emulated result

This increment produces the first real reusable Linux amd64 pnpm dependency
bundle. The producer and verifier ran in isolated `linux/amd64` containers on
the Mac ARM64 Docker host, using Node `v24.22.3`, pnpm `12.16.1`, OpenClaw
`2026.11.10`, the pinned lockfile and authorized registry access. This is
eligible evidence for Linux amd64 artifact preparation and scoped offline
installation only; it is not native Ubuntu qualification.

The bundle contains a genuine pnpm v11 content-addressable store and the pnpm
v12 metadata cache required by the offline resolver. The lockfile-derived
inventory bound 454 packages, 454 snapshots, two importers and 366 required
Linux amd64 target artifacts, with no missing package-integrity records. The
store archive contains 40,233 files and 580,431,153 content bytes; the metadata
cache contains 422 files and 33,277,589 content bytes. The complete staged
bundle is 695,340,257 bytes. It remains outside Git and was not transferred
into the corporate environment.

The producer proof passed a clean offline frozen-lockfile installation with
`--ignore-scripts`, public SDK imports and `pnpm store status`. A separate clean
Linux amd64 container with networking disabled independently verified checksums,
store/cache inventories, network denial, offline installation, public SDK
imports and the deterministic project/tooling/knowledge commands. The public
gated hydration path also passed against new store and metadata-cache
destinations. The complete sanitized record, including archive checksums and
exact source binding, is [`offline-provisioning-linux-amd64-review.json`](../../../evidence/EXP-01/review/offline-provisioning-linux-amd64-review.json).

Mac ARM64 readiness is recorded independently: native Node `v24.22.3`, pnpm
`12.16.1`, 84/84 project tests, 13/13 dual-host tooling tests, 3/3 Docker
lifecycle tests, `check:knowledge` and `git diff --check` all passed. Native
Ubuntu readiness remains `PENDING` until the physical Ubuntu host is qualified.
No dependency stores were copied across architectures, and no Gateway runtime
scenario ran.

The next execution requires an approved transfer path, checksum verification,
the exact pinned toolchain, a clean physical Ubuntu x86-64 checkout, separate
new store/cache destinations, and independent target-host verification. The
official experiment disposition is unchanged: X01-01–04 remain `PASS`, X01-05
remains `BLOCKED` with six accepted scenarios, X01-06–17 remain `NOT_RUN`, and
the Hard Budget Validation Gate remains `OPEN`. The next state is **Pending
Coordinator Offline Provisioning Review**.

## PR #3 final corrections — direct verifier and archive-bound evidence

The retained bundle was not regenerated. The direct Linux verifier now requires
`OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED=1`, an independently supplied
`--expected-manifest-sha256`, and an exact `--source-commit` for the tested
target checkout. Before installation or public-import tests it independently
observes the Linux kernel network namespace: all non-loopback interfaces are
down, IPv4 route count is zero, and every observed IPv6 route is loopback-only.
The CLI argument, environment label and failed registry request are not used
as substitutes for that boundary.

Both retained archive SHA-256 values and byte sizes are now required in and
checked against the verified bundle manifest before extraction. Tar listings
are checked in both GNU and BSD formats, and unsafe entry types, traversal and
duplicate canonical paths fail closed before extraction. Focused dual-host
coverage is now `16/16 PASS`, including authorization, independent-digest,
archive-type, traversal, duplicate and archive-drift adversarial cases.

The final clean Linux amd64 run used the retained bundle manifest digest
`699f840e98b9e4c53358996be2cae329cb1c7caecdd9b3fbc0c9d8148b811580`. The
bundle producer revision is `374e66ddb5f54e92ec8a73b47fed89a40a7bfc5f`, while
the tested target revision is `aea9b0a1407b11ba063106d88702ce3cb96e8546`;
their package, lockfile and graph compatibility hashes agree. The target
observed Linux/x64 platform, kernel isolation, network negative control,
checksum and archive inventories, offline frozen install with lifecycle
scripts disabled, public SDK imports and deterministic commands all passed.
The public gated wrapper also passed with separate clean workspace, store and
metadata-cache destinations.

The retained bundle remains outside Git and was not transferred. Physical
Ubuntu qualification remains `PENDING`. Offline bootstrap still requires a
Linux x64 Node `v24.22.3` runtime or approved base image, a Linux-compatible
pnpm `12.16.1` executable or complete Corepack payload, Git, tar and
`sha256sum`, plus an approved transfer path. Mac ARM64 stores and
`node_modules` must remain separate. The sanitized correction record is
[`offline-provisioning-linux-amd64-review.json`](../../../evidence/EXP-01/review/offline-provisioning-linux-amd64-review.json).

No native Ubuntu qualification, Gateway runtime, X01-06–17, production
provisioning, corporate transfer or merge was performed. X01-01–04 remain
`PASS`, X01-05 remains `BLOCKED` with six accepted scenarios, X01-06–17 remain
`NOT_RUN`, and the Hard Budget Validation Gate remains `OPEN`. The next state
is **Final Coordinator PR #3 Review**.

## PR #3 final closure corrections — RV-DH-10 and RV-DH-11

The producer proof no longer declares a network mode. It records only the
offline resolver command (`pnpm --offline --frozen-lockfile --ignore-scripts`)
and explicitly leaves network-boundary observation to the target verifier.
The retained bundle was not regenerated, and its manifest and archive hashes
are unchanged.

The direct verifier now requires a successful Git root observation, an exact
HEAD match to `--source-commit`, and clean tracked, untracked and ignored
source status. The only excluded path is the approved
`.poc-offline-hydration-isolated` marker. Git command failures, dirty tracked
files and untracked source files are rejected before archive extraction or
installation. Focused dual-host coverage is `17/17 PASS`, including these
clean-checkout and failed-Git regressions.

The final verifier run used target revision
`eb43566cf21bc4a56c11b1eee64d838818dccfaf` in a separate Linux amd64
container with Docker networking disabled. Kernel isolation, the independent
manifest digest, archive hashes and sizes, store/cache inventories, network
negative control, offline frozen installation with lifecycle scripts disabled,
public SDK imports and `pnpm test`, `pnpm test:dual-host-tooling` and
`pnpm check:knowledge` all passed. The complete deterministic suite on the
Mac development checkout passed `84/84`; `check:knowledge` and
`git diff --check` passed.

The durable retained-bundle handoff is
[`offline-provisioning-handoff.md`](../../../evidence/EXP-01/review/offline-provisioning-handoff.md).
It records `/private/tmp/mkt-dual-host-offline-provisioning.95AguZ/bundle-v10`,
the exact manifest, archive and `SHA256SUMS` digests, the pinned Linux
bootstrap prerequisites, and the exact Ubuntu verifier command. No corporate
transfer, native Ubuntu qualification, Gateway runtime or X01-06–17 execution
was performed. Mac ARM64 and Linux amd64 stores remain separate. The official
experiment disposition is unchanged: X01-01–04 remain `PASS`, X01-05 remains
`BLOCKED` with six accepted scenarios, X01-06–17 remain `NOT_RUN`, and the
Hard Budget Validation Gate remains `OPEN`. The next state is **Final
Coordinator Merge Approval**.

## EXP-01 X01-06 least-privilege runtime validation — bounded attempt

The Mac verification environment was restored with Node `v24.22.3`, pnpm
`12.16.1`, OpenClaw `2026.11.10`, and the existing Docker lifecycle layers. The
retained Linux amd64 bundle was copied to
`/private/tmp/mkt-exp01-x0106-offline-provisioning/bundle-v10` outside Git;
all entries in `SHA256SUMS` passed after the copy. The accepted bundle was not
regenerated and no cross-architecture dependency store or `node_modules` was
copied.

The current-source runtime image was requalified as
`mkt-agents-exp01b:node-24.22.3-pnpm-12.16.1` with image ID
`sha256:4527b05cdbfa6ff96139737b8465c3449c42822edc0fc5de0ae5ea8968b12bae`.
Verify-only, transport smoke, and a fresh isolation probe passed. The Docker
evidence is scoped Linux ARM64 evidence on the Mac Docker host, not native
Ubuntu qualification.

Exactly one standalone X01-06 attempt ran:
`x01-06-1796465240213`. Authentication and readiness passed with protocol 4,
the least-privileged operator identity and `operator.read`/`operator.write`
scopes; a separate admin identity gate also passed. Advertised health,
`agents.list`, `sessions.list`, `models.list`, `sessions.create`, `config.get`,
and `config.patch` methods were observed, and the read-only contract checks
passed. The attempt then failed closed at the `sessions.create` write positive
control: the response contract was invalid and the subsequent list had no
owned session row. No provider request occurred and owned-resource cleanup
completed.

Because the positive control failed, the guarded forbidden `config.patch`,
malformed-parameter rejection, and independent configuration-integrity checks
were not run. The runtime attempt was not retried. This was an executed scoped
`FAIL` attempt, not an X01-06 acceptance claim; it must not be recorded as
`NOT_RUN`. The sanitized record is
[`x0106-least-privilege-runtime-review.json`](../../../evidence/EXP-01/review/x0106-least-privilege-runtime-review.json).

The official dispositions remain unchanged: X01-01–04 are `PASS` within
accepted scope, X01-05 is `BLOCKED` with six accepted scenarios, X01-07–17 are
`NOT_RUN`, and the Hard Budget Validation Gate remains `OPEN`. No X01-05 retry,
later experiment scenario, corporate transfer, native Ubuntu qualification or
merge was performed. The next state is **Pending Coordinator X01-06 Review**.

## PR #4 RV-EXP01-52/53 — X01-06 session identity correction

The retained raw evidence for `x01-06-1796465240213` was reclassified accurately
as an executed scoped `FAIL`, not `NOT_RUN`. The failure occurred at the
positive-control correlation: the request used an unqualified disposable key,
while pinned OpenClaw `2026.11.10` canonicalized it to an agent-scoped store key.
The prior harness compared the returned key and `sessions.list` row against the
unqualified key. The pinned protocol schemas and installed implementation show
that the response shape, visibility, list filtering and runtime were consistent
with contract; no OpenClaw runtime defect was found. The historical raw and
sanitized records are preserved.

The correction derives the default agent from the public `agents.list` contract,
sends that `agentId` in `sessions.create`, computes the exact pinned canonical
key, rejects arbitrary returned keys, and requires the canonical list row to
contain the returned session ID. Focused regressions cover both the valid
canonical mapping and an otherwise successful response with an arbitrary key.
The relevant contract and implementation anchors are recorded in
[`x0106-session-identity-correction.json`](../../../evidence/EXP-01/review/x0106-session-identity-correction.json).

The corrected runtime image was requalified as
`sha256:f3bbca50aa57188da6ba900701779505f3c75fe3c4081efad62cb82c3402acad`
from source revision `436f9372c462bef9c3c2ec771663967c0d48a2e5`. Verify-only, transport smoke and a fresh
isolation probe passed. One new bounded standalone X01-06 attempt ran:
`x01-06-1796491138382`. It passed authentication with the least-privileged
operator identity and separate admin identity, contract-valid health,
`agents.list`, `sessions.list` and `models.list`, the canonical sessions.create
write positive control, forbidden baseHash-guarded `config.patch` rejection,
malformed parameter rejection, independent configuration-integrity checks,
zero provider requests and complete cleanup. No retry was performed.

The deterministic suite passed `86/86`; the dual-host tooling suite passed
`17/17`; `check:knowledge` and `git diff --check` passed. Evidence remains
scoped Linux ARM64 Docker evidence on the Mac host, not native Ubuntu
qualification. X01-01–04 remain accepted `PASS`, X01-05 remains `BLOCKED` and
was not repeated, X01-07–17 remain `NOT_RUN`, and the Hard Budget Validation
Gate remains `OPEN`. No later scenario, corporate transfer or merge was
performed. The next state is **Pending Coordinator X01-06 Review**.

## PR #5 — EXP-01 X01-07 session, streaming and idempotency preparation

The X01-07 harness now follows the pinned OpenClaw `2026.11.10` session-key
contract. It obtains the default agent from the public `agents.list` roster,
sends that `agentId` through `sessions.create` and `chat.send`, requires the
exact `agent:<agentId>:<requestedKey>` mapping and a non-empty returned
`sessionId`, and correlates later events and history with those identities.
An otherwise successful `sessions.create` response containing an arbitrary key
is rejected before streaming or provider dispatch. The existing fail-closed
stream, terminal-state, history, idempotency-replay and provider-counter
predicates remain in place. The pinned public schemas and installed anchors
are recorded in [`X01-07-upstream-contracts.md`](../../../evidence/EXP-01/review/X01-07-upstream-contracts.md).

The runtime image was corrected after the single bounded attempt exposed a
harness startup defect: `checkpoint-b-runtime.mjs` used `randomUUID` without
importing it. The corrected image is
`sha256:4a72a05f7da69e0a56292ee29762b519d7b23c1aa0ffdf424265e27adf5bfeb4`,
with the pinned Linux ARM64 base. Verify-only, transport smoke and a fresh
isolation probe all passed against the corrected source. The Docker evidence
is scoped Linux ARM64 evidence on the Mac host, not native Ubuntu
qualification.

Exactly one standalone X01-07 attempt ran:
`x01-07-1796552720762`. Authentication, readiness and isolation passed, but
the harness failed before Gateway operation selection with
`ReferenceError: randomUUID is not defined`. The attempt is recorded as an
executed `BLOCKED` attempt, not `NOT_RUN`; it produced no operation evidence,
zero provider requests and complete cleanup. The raw record is
[`docker-preparation.json`](../../../evidence/EXP-01/docker/x01-07-1796552720762/docker-preparation.json).
The corrected source was verified deterministically, but X01-07 was not
retried in this delivery. The sanitized record is
[`x0107-session-streaming-runtime-review.json`](../../../evidence/EXP-01/review/x0107-session-streaming-runtime-review.json).

The deterministic suite passed `87/87`; focused X01-07 operation tests passed
`40/40`; the dual-host tooling suite passed `17/17`; `check:knowledge` and
`git diff --check` passed. X01-01–04 remain accepted `PASS`, X01-05 remains
`BLOCKED` and was not repeated, X01-06 remains accepted `PASS` within the
tested Linux ARM64 Docker scope, X01-07 is `BLOCKED` from its executed
pre-operation harness failure, X01-08–17 remain `NOT_RUN`, and the Hard Budget
Validation Gate remains `OPEN`. No later scenario, corporate transfer or merge
was performed. The next state is **Pending Coordinator X01-07 Review**.

## PR #5 runtime revalidation — X01-07 bounded attempt

The existing qualified image was reused without regeneration:
`sha256:4a72a05f7da69e0a56292ee29762b519d7b23c1aa0ffdf424265e27adf5bfeb4`.
Current-source/image compatibility passed, as did verify-only, transport smoke
and a fresh isolation probe. The image reported Node `v24.22.3`, pnpm
`12.16.1`, OpenClaw `2026.11.10`, Linux ARM64 and the accepted base digest.
The current Mac shell independently reported Node `v22.23.2`; no host
dependency version was changed, and runtime qualification remained bound to
the pinned image.

Before execution, the installed public schema was checked directly. The
`chat.send` request used only required `sessionKey`, `message` and
`idempotencyKey`, plus optional `agentId` and `sessionId`; no unsupported
fields were sent. The public `sessions.create` schema also accepts `agentId`.

Exactly one new authorized standalone X01-07 attempt ran:
`x01-07-1796633738337`. Authentication, least-privileged operator authority,
readiness, canonical session-key mapping, correlated session ID and
`chat.send` acceptance with a run ID all passed. The attempt then failed at the
physical provider barrier after 60 seconds: OpenClaw rejected the configured
`mock/mock-model` before provider dispatch because the runtime configuration
sets `contextTokens: 3072`, below the installed minimum of `4000`. The raw
Gateway log records this cause and the sanitized result records
`mock-provider request barrier exceeded 60000ms`.

The attempt therefore observed zero physical mock-provider requests rather
than the required one. Streaming deltas, terminal event, reconstructed output,
persisted-history consistency and duplicate idempotency replay were not
observed; their outcome is `UNKNOWN`/`NOT_OBSERVED`, not a pass or an inferred
denial. Final counter reconciliation confirmed zero requests, and complete
owned-resource cleanup passed. The attempt was not retried. The raw evidence
is [`docker-preparation.json`](../../../evidence/EXP-01/docker/x01-07-1796633738337/docker-preparation.json),
and the updated sanitized record is
[`x0107-session-streaming-runtime-review.json`](../../../evidence/EXP-01/review/x0107-session-streaming-runtime-review.json).

The deterministic suite, dual-host tooling tests, `check:knowledge` and
`git diff --check` were run for this revalidation delivery. X01-01–04 remain
accepted `PASS`, X01-05 remains `BLOCKED`, X01-06 remains accepted `PASS`
within the tested Linux ARM64 Docker scope, X01-07 is an executed `FAIL`,
X01-08–17 remain `NOT_RUN`, and the Hard Budget Validation Gate remains
`OPEN`. No later scenario, infrastructure expansion, corporate transfer or
merge was performed. The next state is **Pending Coordinator X01-07 Runtime
Review**.

## PR #5 RV-EXP01-54/55/56/57 — X01-07 mock context and runtime corrections

The installed OpenClaw `2026.11.10` implementation was inspected directly.
Its context-window guard has a hard minimum of `4000` tokens
(`node_modules/openclaw/dist/context-window-guard-Db4qlpzX.mjs:3`), with a
warning below `8000`. The disposable mock model now uses the smallest
contract-valid bounded configuration that leaves fixture and output room:
`contextWindow=4096`, `contextTokens=4096`, and the unchanged `maxTokens=256`.
The runtime performs this preflight before creating profiles or starting the
Gateway, and deterministic regressions reject values below the hard minimum
or an invalid token/window relationship.

The provider barrier now races the owned physical-request wait against a
correlated terminal chat event. A definitive terminal error or abort is
recorded immediately; if neither provider evidence nor authoritative terminal
evidence arrives, the outcome remains `UNKNOWN`. After owned-resource cleanup,
X01-07 now requires exactly one physical `POST /chat/completions` with the
recorded correlation token and rejects missing, duplicate, delayed or
uncorrelated dispatch. The mock provider also accepts the pinned runtime's
OpenAI-compatible structured text content, with focused regression coverage.

The correction implementation is committed at
`a1c3c04bfea17c2c4040948c352b5d2376b16458`. The rebuilt scoped Linux ARM64
Docker image is
`sha256:7e584dcbfc0ccdff88ad44b29d48740700e68ec63c028a99b16653780312fefb`.
Its in-image deterministic verification used Node `v24.22.3`, pnpm
`12.16.1`, OpenClaw `2026.11.10`, and reported `90` passed, `0` failed and
`1` skipped. Verify-only (`verify-only-1796635608696`), transport smoke
(`transport-smoke-1796635628462`) and fresh isolation probe
(`probe-only-1796635645630`) all passed. Mac-shell checks also passed: the
deterministic suite `91/91`, dual-host tooling `17/17`, `check:knowledge`,
and `git diff --check`. The Mac shell still reports Node `v22.23.2`; the
authoritative runtime-image verification used the pinned Node 24 toolchain.

One newly authorized standalone X01-07 attempt ran, exactly once:
`x01-07-1796635301020`, using the then-built image
`sha256:e619a45a4a1eed45bbdd5d8f611016b785399757104acf62622aab83f65978c9`.
Authentication, readiness, canonical session identity, correlated session ID,
chat.send acceptance and the mock-model preflight passed. The terminal-aware
barrier then observed a correlated `final` terminal event before it could
recognize the physical provider request, so it stopped without claiming
successful execution. Final owned-resource reconciliation found one physical
mock-provider request but zero correlated records because the attempt-time
fixture extracted only string content while the pinned runtime supplied
structured content. Cleanup passed. Streaming deltas, a successful provider
correlation, persisted-history consistency and duplicate idempotency replay
were not established. This is an executed scoped `FAIL`, not `NOT_RUN`, and
was not retried.

The post-attempt structured-content correction is deterministic evidence only;
it does not convert the retained runtime failure into a PASS. Historical
X01-07 attempts remain preserved in the sanitized review record
[`x0107-session-streaming-runtime-review.json`](../../../evidence/EXP-01/review/x0107-session-streaming-runtime-review.json)
and raw evidence path
[`docker-preparation.json`](../../../evidence/EXP-01/docker/x01-07-1796635301020/docker-preparation.json).
Official dispositions remain X01-01–04 `PASS`, X01-05 `BLOCKED`, X01-06
accepted within tested Linux ARM64 Docker scope, X01-07 executed `FAIL`, and
X01-08–17 `NOT_RUN`; the Hard Budget Validation Gate remains `OPEN`. No
Gateway scenario beyond this one bounded attempt, later experiment scenario,
corporate transfer, native Ubuntu qualification or merge was performed. The
next state is **Pending Coordinator X01-07 Review**.

## PR #5 follow-up — RV-EXP01-55 terminal-aware barrier correction

Static review found one remaining concrete edge case: the provider barrier was
treating a successful `final` chat event as an early provider failure. The
barrier now stops early only for correlated authoritative `error` or `aborted`
events. A successful `final` event does not replace physical provider
accounting; the barrier continues until the correlated request is observed or
the bounded wait produces an explicit unknown outcome. Existing exact-one
request reconciliation, cleanup and the physical request cap are unchanged.

Focused regressions cover a successful final event arriving before delayed
provider observation, missing provider and terminal evidence, and the existing
correlated terminal-error early-stop path. Sanitized static evidence is
[`x0107-terminal-barrier-follow-up.json`](../../../evidence/EXP-01/review/x0107-terminal-barrier-follow-up.json).

Pinned Node `v24.22.3` syntax checks, dual-host tooling (`17/17` outside the
restricted child-process sandbox), runtime-finalization tests, knowledge
checks and `git diff --check` passed. The full dependency-based suite remains
`BLOCKED` because the pinned OpenClaw dependency tree is absent from
`node_modules`; no install was performed. Docker transport, image
requalification and the new X01-07 runtime attempt remain `BLOCKED` because
the Ubuntu Docker daemon socket is inaccessible. Historical X01-07 attempts
remain preserved; no retry or new runtime evidence is claimed.

Official dispositions remain X01-01–04 `PASS`, X01-05 `BLOCKED`, X01-06
accepted within tested Linux ARM64 Docker scope, X01-07 executed historical
`FAIL`, and X01-08–17 `NOT_RUN`. The Hard Budget Validation Gate remains
`OPEN`. The next state is **Pending Coordinator X01-07 Review**.
