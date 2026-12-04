# Bootstrap environment record

Status: **Bootstrap record retained; consolidated official EXP-01 disposition: X01-01–04 `PASS` within accepted scope; X01-05 `BLOCKED` with six accepted authentication scenarios; X01-06–17 `NOT_RUN`; Hard Budget Validation Gate `OPEN`**. Earlier EXP-01B authentication-correction recovery attempts remain preserved below with their original scope; this file does not qualify either development host or production behavior.

## EXP-01 Checkpoint A recovery record

Owner authorization for this recovery allowed relocating the active PoC copy to the internal Mac SSD and retrying Checkpoint A (`X01-01`–`X01-03`) only. The previous external-volume workspace was not read, modified, repaired, reset, deleted or repeatedly accessed.

| Item | Previous blocked attempt | Recovery retry |
| --- | --- | --- |
| Workspace | `/Volumes/Transcend/mkt-agents-poc` | `/Users/maduro/Developer/mkt-agents-poc` |
| Starting/ending HEAD | `cabb131afdd2bcf1e9f2a7c9674e4aeee16cdfbf` (reported) | `cabb131afdd2bcf1e9f2a7c9674e4aeee16cdfbf` |
| Branch | Not changed | `poc/exp-01` |
| Filesystem | External volume; installation stalled on I/O | Internal `/System/Volumes/Data` (`/dev/disk3s5`) |
| Outcome | X01-02 overall installation `BLOCKED`; X01-03 `NOT_RUN` | X01-01–03 executed; see `docs/poc/reports/EXP-01.md` |

The pre-existing internal partial clone found at the requested path was preserved, unchanged, at `/private/tmp/mkt-agents-poc-pre-recovery.v4VwuF/workspace`. Its partial `node_modules`, pnpm store, tarballs and manager-only lockfile were not reused. The fresh internal clone was created from the already-verified clean local clone after GitHub SSH on ports 22 and 443 was unavailable; its GitHub origin remains `git@github.com:MaduroLabs/mkt-agents-poc.git`. This local-clone fallback is a recorded transport deviation, not a new remote repository.

### Recovery toolchain and paths

| Item | Observed value |
| --- | --- |
| Internal free space | Approximately 78 GiB before install; 77 GiB after install |
| Node executable used by pnpm | `/Users/maduro/.nvm/versions/node/v24.22.3/bin/node` |
| Node | `v24.22.3`, ARM64 |
| pnpm | `12.16.1`; pnpm executable `/Users/maduro/.nvm/versions/node/v22.23.2/bin/pnpm`; `pnpm exec node` resolved to Node 24.22.3 |
| Package store | `/Users/maduro/Developer/mkt-agents-poc/.poc-local/retry-x01-a/pnpm-store` |
| Temporary path | `/Users/maduro/Developer/mkt-agents-poc/.poc-local/retry-x01-a/tmp` |
| npm cache | `/Users/maduro/Developer/mkt-agents-poc/.poc-local/retry-x01-a/npm-cache` |
| Selected evidence | `evidence/EXP-01/retry-x01-a` |

All listed paths resolve to the internal filesystem. No global pnpm configuration, administrator privilege, Docker, Bun, Python, Ollama, Gateway, provider, credential, model download or runtime state was used.

## EXP-01 Checkpoint B runtime attempt

Checkpoint A local finalization commit: `b81b31c4fdafea1b83d1033e94ee5b906abca165`.

The B preflight and owned runtime attempt used only the internal workspace and the ignored runtime root `/Users/maduro/Developer/mkt-agents-poc/.poc-local/retry-x01-b/`. Its `home`, `state`, `config`, `workspace`, `tmp` and evidence paths were isolated under that root; no personal HOME, OpenClaw profile, credentials or external-volume path was used. The effective Node executable was `/Users/maduro/.nvm/versions/node/v24.22.3/bin/node`.

The prior process boundary was `/usr/bin/sandbox-exec` with the ignored `.poc-local/retry-x01-b/loopback-only.sb` profile. Controlled probes confirmed loopback TCP success and descendant non-loopback TCP denial with `EPERM`, but the actual Gateway failed on private Unix IPC and directory notifications. This prior record is preserved and was not treated as a successful runtime isolation proof; no provider request was observed, but the evidence does not claim impossible external egress.

### EXP-01B recovery

The corrected harness is [`experiments/exp-01/checkpoint-b-runtime.mjs`](../../experiments/exp-01/checkpoint-b-runtime.mjs), outside default unit-test discovery. `pnpm test` explicitly lists the deterministic unit tests, and [`scripts/run-exp-01b-integration.mjs`](../../scripts/run-exp-01b-integration.mjs) refuses launch without authorization and a same-context proof. The post-correction suite passed 7/7; importing the runtime was inert and no Gateway/provider request occurred during unit tests.

The candidate profile added the documented local Unix bind/connect rules and passed standalone descendant probes for loopback TCP, private Unix IPC, filesystem notifications, worker communication, owned paths and synthetic credential denial, while non-loopback TCP returned `EPERM`. The actual Gateway still failed because the long internal TMPDIR path exceeded OpenClaw's pinned Darwin 103-byte socket limit and caused its broker to fall back to `/tmp/oc-br-*/resource.sock`, outside the allowed profile root. X01-04 is therefore `BLOCKED`; X01-05–09 and X01-10–17 remain `NOT_RUN`. The Gateway and descendants were cleaned up, and no second attempt was made. See [`recovery-result.json`](../../evidence/EXP-01/retry-x01b/recovery-result.json) and [`runtime-result.json`](../../evidence/EXP-01/retry-x01-b/runtime-result.json).

### EXP-01B targeted Unix socket correction

The previous broker template was 118 UTF-8 bytes and required OpenClaw's `/tmp` fallback. The targeted launcher now allocates a unique canonical `0700` directory under `/private/tmp`, verifies ownership and emptiness, and passes it as the actual inherited `TMPDIR` plus the sandbox's exact `ISOLATED_ROOT`. The corrected broker template was 79 bytes with a 24-byte margin below Darwin's 103-byte limit. Probe-only qualification passed private Unix IPC, filesystem notifications, descendant communication, loopback access, non-loopback denial and unauthorized-fixture denial before Gateway startup.

The one corrected Gateway retry opened its loopback listener without broker-socket EPERM. The device listing showed silent pairing (`paired`, `connected`, `approvedVia: silent`) instead of a pending request; the harness therefore did not record the authenticated SDK hello and X01-04 remains `BLOCKED`. X01-05–09 remain `NOT_RUN`; the mock-provider count was 0. The 120-second startup budget remains unchanged; deterministic deadline tests passed in the 9-test suite, with cleanup now measured separately. Evidence: [`socket-path-correction.json`](../../evidence/EXP-01/retry-x01c/socket-path-correction.json), [`runtime-attempt.json`](../../evidence/EXP-01/retry-x01c/runtime-attempt.json), [`deadline-verification.json`](../../evidence/EXP-01/retry-x01c/deadline-verification.json).

## Authorization and baseline

- Owner approval date: 2026-11-28.
- Approved decisions: PD-P0-01, PD-P0-02, PD-P0-03; RV-P0-01–04.
- Repository: `MaduroLabs/mkt-agents-poc` (private), `/Volumes/Transcend/mkt-agents-poc`.
- Remote: `git@github.com:MaduroLabs/mkt-agents-poc.git`.
- Baseline commit: `05a9c25e9978c090f368b49bfaff3c4bd43de986`.
- Working branch: `poc/bootstrap`; finalization is limited to the authorized bootstrap commit, push and PR.
- Approved plan: `docs/poc/P0_POC_EXECUTION_PLAN.md`, P0 v1.0.
- Approved plan SHA-256: `6c77065a32ccf4b5ecf86219d02d22d4ebb9c9eca478a3a82aace9aba0666238`.
- Scope: bootstrap only. EXP-01 remains held pending Bootstrap Review and explicit checkpoint release.

### Verified input hashes

| Input | SHA-256 |
| --- | --- |
| `docs/poc/P0_POC_EXECUTION_PLAN.md` | `6c77065a32ccf4b5ecf86219d02d22d4ebb9c9eca478a3a82aace9aba0666238` |
| `docs/knowledge/00_PROJECT_KNOWLEDGE.md` | `72c58d6dd8e0f5227361bc9be293774a58dcd4f9767bfbf1de8336e83408bddc` |
| `docs/knowledge/01_R1_CORE_ARCHITECTURE.md` | `f444d8684700ad823701cbce9b4cc028027234fa2862723d8a3c298e51f74905` |
| `docs/knowledge/02_R2_EXTENSIBILITY.md` | `a88130959f9edf887079136ce680f8fee85b63b7bdaf57dde52dfd5932331ab1` |
| `docs/knowledge/03_R3_AI_MULTIMODAL.md` | `edde5b59574d96f92fd4c8c58af8329207e804c729a64c6bcb50310b40dde591` |
| `docs/knowledge/04_R4_WORKFLOW_DURABILITY.md` | `4150494e3d4f6e79c315dfa96ebeffc441c2ab534fa1348e9c79ecedde2cc943` |
| `docs/knowledge/05_R5_DESKTOP_INTEGRATION.md` | `ddc5452126b22950696af3900f19db521b9d16720fa925b472856312895bf0b0` |
| `docs/knowledge/06_R6_PRODUCTION_READINESS.md` | `ad5fcedcb0224e5b90680f90dd651bfa209eb955b8aa49fd45c980567e269d8f` |
| `docs/knowledge/07_CAPABILITY_GAP_ANALYSIS.md` | `044aeb727b665e13e430e2a768c43d058adc7b26a4f1493d8b412cffa52a1c1f` |

## Host observations

| Item | Observed value |
| --- | --- |
| OS | macOS 26.5.1, build 25F80 |
| Architecture | arm64 |
| CPU | MacBook Air, Apple M3, 8 cores (4 performance / 4 efficiency) |
| Memory | 16 GB RAM |
| Repository volume | `/Volumes/Transcend`: 119 GiB total, 75 GiB free at preflight |
| Git | `/opt/homebrew/bin/git`, 2.48.1 |
| Python | `/opt/homebrew/bin/python3`, 3.14.3 |
| Docker | `/usr/local/bin/docker`, CLI 28.2.2; not started by bootstrap |
| Ollama | `/opt/homebrew/bin/ollama`, client 0.35.1; no running instance observed |
| Bun | Not installed/available |
| OpenClaw | Not installed/available |

## Selected Node and pnpm

The existing NVM installation was safe to reuse and already provided an authorized Node 24 patch, so no download, archive extraction, package installation or shell-profile change was needed.

| Item | Observed value |
| --- | --- |
| Node executable | `/Users/maduro/.nvm/versions/node/v24.22.3/bin/node` |
| Node version | `v24.22.3` |
| Node architecture | Mach-O 64-bit executable, arm64 |
| Node executable SHA-256 | `ba7073582822078d8c90bca3facacc46690bc5366fab4b815aeef9148cd6e854` |
| npm executable | `/Users/maduro/.nvm/versions/node/v24.22.3/bin/npm` |
| npm version under Node 24 | `11.19.1` |
| pnpm executable | `/Users/maduro/.nvm/versions/node/v22.23.2/bin/pnpm` (existing Corepack shim) |
| pnpm version using Node 24 | `12.16.1` |
| pnpm shim SHA-256 | `7c2a67995976b5b592b611d8b236e3b0633bd654fb49aedd96c6eb7ce04c9cbb` |
| Official Node archive URL/digest | Not applicable: no download; existing version-manager installation was reused |

The verification used Node 24 first in `PATH` and invoked the existing pnpm shim. Node 22.23.2 was not selected as the project runtime; it is retained only as the location of the existing pnpm shim.

## Bootstrap checks and constraints

| Check | Result |
| --- | --- |
| Eight knowledge files vs baseline | Unchanged; SHA-256 checked by the baseline checker |
| Approved P0 plan hash | Matches supplied handoff |
| OpenClaw/SDK resolution | Not performed |
| Dependency resolution / lockfile | Not performed; dependency-free checks use `--lockfile=false`, and no lockfile is tracked |
| Gateway/runtime start | Not performed |
| Provider/AI/network execution | Not performed |
| Credential/profile access | Not performed |
| Ollama/Docker/Bun/Python setup | Not performed |
| Production source/architecture selection | Not performed |

No prerequisites were installed. Windows and Ubuntu access, future OpenClaw/SDK package provenance, runtime egress isolation, provider eligibility and later experiment fixture approvals remain unresolved and outside bootstrap.

## Bootstrap command record

| Command | Exit | Observed outcome |
| --- | ---: | --- |
| `node --version` with selected Node 24 path | 0 | `v24.22.3` |
| `npm --version` with selected Node 24 path | 0 | `11.19.1` |
| existing pnpm shim under selected Node 24 | 0 | `12.16.1`; `pnpm exec node --version` returned `v24.22.3` |
| `node --test` | 0 | 1 deterministic test passed; zero-write, no network/AI/runtime dispatch |
| `node scripts/check-knowledge.mjs` | 0 | Approved plan plus eight knowledge hashes matched |
| `pnpm --offline --lockfile=false test` | 0 | 1 deterministic test passed; pnpm also generated manager-only metadata, removed and not tracked |
| `pnpm --offline --lockfile=false run check:knowledge` | 0 | Approved plan plus eight hashes matched; generated manager-only metadata removed and not tracked |
| `git diff --check` | 0 | No whitespace errors |
| knowledge diff against `05a9c25` | 0 | No changed knowledge paths |

An initial dependency-free pnpm invocation generated pnpm's automatic package-manager lockfile. It was inspected and removed because bootstrap has no project dependencies to resolve. Final zero-write reproduction uses Node directly; no lockfile is tracked.

## Documentary discrepancy: R5 source hash

The Coordinator independently compared the repository R5 source with the canonical final Project Source and confirmed a documentary-only discrepancy:

| Item | Version | SHA-256 |
| --- | --- | --- |
| Repository R5, preserved at baseline | 1.0-rc.1 | `ddc5452126b22950696af3900f19db521b9d16720fa925b472856312895bf0b0` |
| Canonical final R5 | 1.0 | `2f292116a88d6aa08a9d5c5cc07ec658a403e29c210c942774c6e7ef7b4465e6` |

The Coordinator verified that only seven checkpoint-closure and review-metadata lines differ; technical content, evidence and approved policies are unchanged. Project Knowledge v1.2 §30 establishes the accepted R5 checkpoint status.

Disposition: preserve the repository R5 file and baseline `05a9c25` exactly. Do not replace or rehash the committed repository input against the canonical final document. The bootstrap checker continues to protect the repository's preserved R5 bytes; this discrepancy creates no experiment result, evidence promotion, architecture decision or source edit.

## EXP-01B authentication-correction execution environment — `retry-x01d`

The active workspace remained `/Users/maduro/Developer/mkt-agents-poc` on `poc/exp-01`; the previous external SSD workspace was not accessed. The accepted Checkpoint A commit and prior `retry-x01b`/`retry-x01c` evidence were preserved. The package versions, complete lockfile, Node `v24.22.3` ARM64 executable and pnpm `12.16.1` were unchanged. The existing short-root profile `.poc-local/retry-x01-b/loopback-local-ipc.sb` was not modified.

The authentication correction was unit-tested without starting OpenClaw. It uses only the installed public Gateway Client callback and public Gateway Protocol connect-error-details entry point. The installed source inspection was limited to documenting the CLI silent-pairing helper; no private module was imported or executed directly.

The preflight command was run once:

```text
EXP01B_AUTHORIZED=1 node scripts/run-exp-01b-integration.mjs --probe-only
```

It failed before the PoC profile could be applied with `sandbox-exec: sandbox_apply: Operation not permitted`. The observed source is the outer Codex execution sandbox rejecting nested macOS `sandbox-exec`; this attempt did not establish a new same-context proof and did not start Gateway. The existing passing proof from `retry-x01b` remains historical evidence only. No permission escalation, sandbox weakening, profile change, external network contact, provider request or credential access was used.

`pnpm test` passed 16/16 and `pnpm check:knowledge` passed the approved P0 plus all eight knowledge hashes. Because the preflight was blocked, no runtime startup, authentication, readiness, startup timing or cleanup timing was measured for `retry-x01d`; X01-04 is BLOCKED and X01-05–17 remain NOT_RUN.

## Owner-operated X01-04 preparation

The exact manual command is documented in the EXP-01 report and is reproduced here:

```sh
cd /Users/maduro/Developer/mkt-agents-poc
PATH=/Users/maduro/.nvm/versions/node/v24.22.3/bin:/usr/bin:/bin EXP01B_AUTHORIZED=1 /Users/maduro/.nvm/versions/node/v24.22.3/bin/node scripts/run-exp-01b-integration.mjs
```

The launcher verifies the canonical internal repository, pinned Node v24.22.3 ARM64, the existing installed package tree and the existing sandbox profile. It creates a fresh short private `/private/tmp/exp01b-*` root, runs all mandatory isolation probes in the actual launch context, and only then starts the owned foreground Gateway under the same profile. Any probe failure is fail-closed; no unsandboxed fallback is present.

The prepared runtime stops after X01-04 readiness. Its acceptance evidence requires the public SDK's v4 `hello-ok`, exact `gateway-client` identity policy, effective operator role and exactly the requested scopes, plus a typed `health` payload with `ok === true` and `coreReady === true` bound to the same `server.connId`. The corrected deterministic suite passed 21/21. Evidence is written to `evidence/EXP-01/owner-x01-04/`; raw state remains ignored. The command has not been run here.

## PR #2 coordinator correction record

Reviewed HEAD: `acbdd0bea500d90cf9b189653e73b790d1432c3a`. The five requested corrections are prepared without Gateway execution. Isolation observations now require explicit `EPERM`/`EACCES` policy denial plus real positive controls; proof records are bound to the current attempt ID, canonical short root, complete mandatory result set and reviewed profile-template SHA-256 `47cb97a897d40ed332f2027402fc0bd9fbf2959306b89a9d9b00a62c2a2173f8`; SDK close/request-timing callbacks bind readiness to the active logical connection generation; X01-04 PASS is deferred until all cleanup and zero-provider-request assertions complete; and the profile/evidence review record is tracked at [`profile-template-review.json`](../../evidence/EXP-01/review/profile-template-review.json).

The tracked profile template is [`loopback-local-ipc.sb.template`](../../experiments/exp-01/loopback-local-ipc.sb.template). It contains no credentials or machine-specific values. The Owner launcher supplies only the fresh `ISOLATED_ROOT`, synthetic `PROTECTED_ROOT`, and generated personal-profile denial parameters, verifies the template digest, and uses the exact profile for both the nested probes and runtime. Historical raw evidence remains ignored and unchanged.

PR #2 correction verification: `pnpm test` `27/27 PASS`; `pnpm check:knowledge` `PASS`; `git diff --check` `PASS`; Node `v24.22.3` ARM64 and pinned package versions unchanged. No Gateway, integration command, provider, model or new runtime evidence was executed. X01-04 remains `BLOCKED` pending Owner-operated execution; X01-05–17 remain `NOT_RUN`.

## PR #2 targeted coordinator re-review corrections — RV-EXP01-06–09

The correction started from reviewed HEAD `2c4ce1a5c19ad146c22aaac00b11f003b3cfe968` on `/Users/maduro/Developer/mkt-agents-poc`, branch `poc/exp-01`. RV-EXP01-01–03 were preserved. No Gateway or integration launcher was run.

The runtime acceptance path now reaches its final status decision only after SDK/client cleanup, owned-child termination, listener closure, descendant-process verification and mock-provider cleanup. It writes `PASS` with exit code `0` only when every X01-04 criterion is true; otherwise it writes `BLOCKED` with exit code `78`, and X01-05–17 remain `NOT_RUN`. Acceptance includes challenge evidence, protocol-v4 hello, public client identity metadata, exact effective role/scopes, typed same-generation health, actual loopback-only bound-address inspection, startup deadline, zero physical mock requests, process-tree cleanup and an independently derived no-observed-unauthorized-effects observation.

The installed macOS documentation reviewed for the candidate boundary was `sandbox-exec(1)`, `sandbox(7)` and `sandbox_init(3)`. The tracked template remains a historical candidate containing `(allow default)`; it lacks default network-inbound, network-bind and fail-closed filesystem rules. The launcher therefore rejects it before fixture creation, probe execution or Gateway startup. The non-loopback fixture has defense-in-depth refusal for host-interface binds. The result is intentionally `BLOCKED`; a separately reviewed dedicated isolated execution environment is required before runtime execution can resume.

The tracked sanitized review record is [`historical-execution-review.json`](../../evidence/EXP-01/review/historical-execution-review.json). It preserves the previous retry-x01b, retry-x01c and retry-x01d observations as historical claims and does not promote them to current isolation proof. Raw `.poc-local/` and unreviewed evidence remain ignored.

Final correction verification: `pnpm test` `31/31 PASS` with `/Users/maduro/.nvm/versions/node/v24.22.3/bin/node` (`v24.22.3`, ARM64); `pnpm check:knowledge` `PASS`; `git diff --check` `PASS`. Sanitized record: [`correction-verification.json`](../../evidence/EXP-01/review/correction-verification.json). No Gateway or integration launcher was started.

## EXP-01B Docker environment preparation

The Owner-started Docker Desktop daemon was used only to prepare and qualify a temporary Linux ARM64 PoC environment. Context `desktop-linux`, Docker CLI/server `28.2.2`, engine architecture `aarch64`; no global Docker Desktop settings were changed. The base image is the official `node:24.22.3-bookworm-slim` at digest `sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`. The built project image is `mkt-agents-exp01b:node-24.22.3-pnpm-12.16.1` at digest `sha256:ea3971b254a633aa9fba330ffe0f46c1f54bcee207531bcfd2e415a513d5d72c`; it is Linux ARM64 and runs as `10001:10001`.

The Dockerfile uses a minimal explicit context and `.dockerignore`, separates dependency installation from runtime, preserves OpenClaw/SDK `2026.11.10`, Node `24.22.3` and pnpm `12.16.1`, and runs build-time deterministic verification. Runtime policy is fixed at 2GB memory, 3GB memory-plus-swap, 2 CPUs, PID 256, `json-file` 5MB/2-file rotation, no restart, `--network none`, no published ports, no host mounts, non-root/read-only root, dropped capabilities and `no-new-privileges`. No Docker socket, personal home, SSH key, credential or profile is mounted.

Actual constrained probe and verification results, resource observations and cleanup are recorded in [`docker-environment-review.json`](../../evidence/EXP-01/review/docker-environment-review.json). The Linux container suite passed 34 tests with 1 macOS-only skip; the host suite passed 35/35. The runtime image has no default Gateway command. The X01-04 launcher is prepared but has not been executed; this record is not native macOS, Windows or Ubuntu compatibility evidence.

### RV-EXP01-10–14 Docker execution-boundary correction record

The corrected launcher binds fresh isolation proof and future runtime execution to one attempt and one constrained container. It performs host-side inspection of the exact project image ID and actual container policy before execution, uses `--pull never`, and records the project image identity separately from the official base digest. Linux runtime inspection is implemented with `/proc/net/tcp*`, `/proc/<pid>/fd` and `/proc/<pid>/stat`; the installed OpenClaw lifecycle check is `--help` only and no lifecycle script is executed.

Evidence is emitted as a bounded `EXP01B_CONTAINER_EVIDENCE` stdout record before the container exits. The host launcher consumes logs, validates the current attempt, and does not use `docker cp` after termination. Final status is fail-closed on nonzero/timeout, invalid or missing evidence, incomplete acceptance, or incomplete cleanup/inventory.

The single-container synthetic smoke passed under Docker Desktop `desktop-linux` / `28.2.2`, Linux ARM64 engine. It used attempt `docker-lifecycle-9da7a3d3-e095-48ee-8f0a-996829210eaf`, passed all mandatory fresh probes, exported evidence before exit, returned expected fixture statuses `0` and `23`, and cleaned up to zero owned containers and volumes. The first wrapper attempt was blocked by a mismatched fallback attempt ID and was cleaned up; it was not treated as success. No Gateway or inference ran. The project image ID is `sha256:354ffa527459e72bd72932a7d7d258ca05409c43fde28fb0a1d283fe5b7978b6`, while the pinned base digest remains `sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`. Sanitized evidence: [`docker-lifecycle-review.json`](../../evidence/EXP-01/review/docker-lifecycle-review.json).

### RV-EXP01-15–17 and conditional X01-04 execution

The final correction suite passed under Node `v24.22.3` ARM64: deterministic tests `35/35`, lifecycle tests `3/3`, and `check:knowledge` passed. Inventory query/parse errors now fail closed; partial container creation is cleaned; the exact qualified project image ID is used with `--pull never`; and an atomic execution lock prevents concurrent project runs. The runtime entrypoint requires successful probe exit and complete current-attempt proof. Live Docker log collection is bounded during execution, and missing/malformed/truncated evidence plus synthetic nonzero execution are rejected.

The required replacement image was built from the corrected sources and qualified before the single runtime attempt: project ID `sha256:d376d3d7bc6a551c1b442810319ce63527775c762fab14908a9c72cbc3d10c31`, base digest `sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`. X01-04 was then attempted once. The fresh probe passed, but OpenClaw `--help` refused because package lifecycle completion was missing under the read-only root (`EROFS`). No Gateway started, no SDK hello/readiness was recorded, and no provider request occurred. The container exited `78`, cleanup and inventory succeeded with zero owned containers/volumes, and no retry or unreviewed lifecycle script execution followed. Sanitized record: [`docker-final-corrections-review.json`](../../evidence/EXP-01/review/docker-final-corrections-review.json).

## EXP-01B OpenClaw lifecycle completion and conditional X01-04 retry

The lifecycle prerequisite was corrected in a new disposable writable Docker build stage. Dependency installation remained `pnpm install --frozen-lockfile --ignore-scripts --prod=false`; the supported OpenClaw CLI lifecycle coordinator was then invoked as `node node_modules/openclaw/openclaw.mjs --help` with Docker build networking disabled. OpenClaw coordinated its package `preinstall-package-manager-warning.mjs` and `postinstall-bundled-plugins.mjs` scripts, including the packaged-dist cleanup and fs-safe native readiness/repair check. No unrelated lifecycle scripts were enabled, no external lifecycle download was observed, and the pending plus legacy lifecycle markers were absent after the stage.

The resulting project image is `mkt-agents-exp01b:node-24.22.3-pnpm-12.16.1`, qualified by exact ID `sha256:b0288fb9175724053c80a94179321acc28c7e06ca937f5adddf6a1d962dbb1da`, Linux ARM64, 418,576,285 bytes. The official base remains separate: `node:24.22.3-bookworm-slim`, digest `sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`. Runtime execution used the existing 2 GiB/3 GiB, 2 CPU, 256 PID, network-none, non-root, read-only and no-host-mount policy with `--pull never`.

The required read-only container CLI smoke passed with exit `0` and visible OpenClaw help. The one authorized X01-04 attempt then started Gateway under the same constrained container after a fresh probe passed. Gateway startup was 5,214 ms within the 120,000 ms budget; actual loopback-only binding was verified; the SDK received protocol-v4 hello with synthetic operator identity and expected scopes; and the health request completed on the same observed connection generation. X01-04 remained `BLOCKED` because the actual health payload failed the typed readiness contract, the challenge event was not observed, and the authentication state was ambiguous. Physical mock-provider requests were `0`.

The Gateway child exited `0` after controlled shutdown, the listener closed, owned descendants exited, and post-cleanup Docker inventory was successful with zero owned containers and volumes. The captured sample was 187.5 MiB, 86.54% CPU and 34 PIDs. Gateway diagnostics were bounded and flagged truncated; the structured sanitized result is retained in [`docker-lifecycle-completion-retry-review.json`](../../evidence/EXP-01/review/docker-lifecycle-completion-retry-review.json). Docker after-state was 7.102 GB of images and 5.257 GB of build cache; no global prune or unrelated-resource deletion occurred. X01-05–17 remain `NOT_RUN`; package-to-commit provenance remains unverified because published `gitHead` is absent.

Sanitized evidence SHA-256: `35b2724cdd98c2f6c9dd743a30dfae9bfb34c60dc99a9258aeca95053753109a`.

## EXP-01B readiness/challenge correction and X01-04 execution

The current correction was verified in `/Users/maduro/mkt/mkt-agents-poc` on
`poc/exp-01` with Node `v24.22.3` ARM64 and pnpm `12.16.1`. The approved P0
and all eight knowledge hashes remained unchanged. `pnpm test` passed `38/38`,
`pnpm check:knowledge` passed, and `git diff --check` passed.

The prior preserved runtime record did not include the raw health payload, so
the exact historical invalid/missing field remains unknown. Installed public
contracts and pinned implementation were inspected instead. The corrected
runtime requires the typed health summary, polls valid `coreReady: false` on
the same connection generation, and uses the public device-signing dependency
for challenge evidence without retaining sensitive signing material.

The accepted lifecycle image was qualified at project ID
`sha256:b0288fb9175724053c80a94179321acc28c7e06ca937f5adddf6a1d962dbb1da`.
Because it did not contain the corrected runtime modules, a full rebuild was
attempted and stopped when fresh registry downloads were required. A bounded
network-none writable preparation stage then produced and qualified the
replacement project ID
`sha256:0902b0f0bf5f7845c751d2ee20a544e1dc17e14b5a9448009a1bde6bad66884d`.
The official base remained `sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`.
The staging container was removed; runtime containers remained read-only,
non-root, network-none and used the approved resource limits.

The one authorized X01-04 Docker run used the replacement image and fresh
proof. Startup was `7,943 ms`; 23 health polls remained on one authenticated
connection (22 not-ready, one ready); public protocol-v4 hello and challenge
signing evidence passed; mock requests were `0`; child/listener/descendant and
Docker cleanup passed. The container sample was `276.3MiB / 2GiB`, `143.27%`
CPU and `43` PIDs. Final owned inventory was zero containers and zero volumes.
Sanitized tracked evidence is
[`readiness-challenge-x0104-review.json`](../../evidence/EXP-01/review/readiness-challenge-x0104-review.json).

X01-05–09 remain `NOT_RUN` because the released Docker launcher exposes only
the explicitly bounded X01-04 operation; no additional operation harness was
created implicitly in this targeted correction. X01-10–17 remain `NOT_RUN`.

## EXP-01B Mac runtime validation — X01-04/X01-05 recovery

The active workspace was `/Users/maduro/Developer/mkt-agents-poc` on
`poc/exp-01`; it was clean before fast-forwarding to remote
`8dcc81b603bd7de5a19fdbd347a47afcdb9a3795`. Node `v24.22.3` ARM64 was
selected through the existing NVM installation for all verification commands;
pnpm was `12.16.1` and the actual Node executable was
`/Users/maduro/.nvm/versions/node/v24.22.3/bin/node`. Docker context was
`desktop-linux`, Docker `28.2.2`, Linux ARM64 engine. Host disk availability
was `57 GiB`; the Mac reports `16 GiB` memory and Docker reports `8` CPUs.

The previous qualified lifecycle image was reused without dependency
installation. A disposable network-none staging container layered the latest
reviewed harness into project image
`sha256:3a3d012ea398e8efaf61b0016a969341c0ed372820842b3007a7c0249297fa77`.
The pinned base digest remains
`sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`.
The image was verified as Linux ARM64 with Node `24.22.3`, pnpm `12.16.1`,
and exact OpenClaw/SDK versions `2026.11.10`. Runtime uses the existing
network-none, non-root, read-only, dropped-capability and bounded-resource
policy with no host mounts. No dependency download or full rebuild was done.

Final checks: `pnpm test` `70/70 PASS`, `pnpm check:knowledge` `PASS`, and
`git diff --check` `PASS`. The initial `69/70` result was corrected by the
minimal explicit final exit-code assignment required by the safety regression;
the suite was rerun to `70/70`.

The fresh isolation probe passed. The one X01-04 runtime attempt passed its
formal acceptance and cleaned all owned resources. Its degraded worker
diagnostic reported only `42–47 MiB` available in the approved `/tmp` tmpfs
against an installed OpenClaw minimum of `512 MiB` for plugin source capture.
No tmpfs or other resource limit was increased. X01-05 and X01-06 were not
run; X01-06's conditional exception did not apply because the blocker was
resource capacity, not an unsupported authentication scenario. See the
sanitized record [`mac-x0104-x0105-runtime-review.json`](../../evidence/EXP-01/review/mac-x0104-x0105-runtime-review.json).

## EXP-01B temporary storage capacity correction — X01-04/X01-05 recovery

The Owner-approved change increased only the runtime container's `/tmp`
tmpfs from `64m` to `768m`. Exact direct Docker inspection confirmed the
new capacity and preserved `rw,noexec,nosuid,nodev`, UID/GID `10001`, mode
`700`; `/run` remains `16m` and the two PoC state/evidence mounts remain
`256m`. Memory `2g`, memory+swap `3g`, CPU `2`, PID limit `256`, JSON log
rotation, no restart, network-none, read-only root, non-root, dropped
capabilities, no-new-privileges and no-host-mounts were unchanged.

The policy now validates actual tmpfs option strings. Final host verification
passed `71/71` deterministic tests, `pnpm check:knowledge`, and
`git diff --check` under Node `v24.22.3` ARM64 and pnpm `12.16.1`.

The first probe after the policy edit returned valid proof but exposed a
launcher status/exit-code defect; it was corrected and the next probe passed
with exit `0`. The single X01-04 attempt then stopped before Gateway startup
because the reused image still contained the prior runtime-boundary template,
so the runtime rejected the stale proof. No Gateway or provider ran in that
attempt; cleanup left zero owned resources. A replacement image containing the
updated template was qualified at
`sha256:4591619995ac672b3724617170590cc46760f274f8b30a4d6e20efcd56597e6e`,
and a fresh post-requalification isolation probe passed. No second Gateway
attempt was made. X01-05/X01-06 remain `NOT_RUN`; the prior plugin source
capture error is not yet re-tested under the corrected capacity. See
[`tmpfs768-x0104-runtime-review.json`](../../evidence/EXP-01/review/tmpfs768-x0104-runtime-review.json).

## EXP-01B qualified image runtime retry — RV-EXP01-38

The exact qualified project image
`sha256:4591619995ac672b3724617170590cc46760f274f8b30a4d6e20efcd56597e6e`
was independently inspected on Docker context `desktop-linux` / Docker
28.2.2 / ARM64. The image tag resolved to that ID, while the official base
digest remained separate at
`sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`.
The host and in-image runtime-boundary SHA-256 was
`ba630d3d6581a109c42ad7a1a7596c929a8ad963a008fc3dfb0fd756cd2d7cda`.
In-image Node was `v24.22.3` ARM64, pnpm was `12.16.1`, and OpenClaw plus
both public SDK packages were `2026.11.10`.

The actual container policy retained network none, no published ports, no
host mounts, non-root UID/GID `10001:10001`, read-only root, `ALL`
capabilities dropped, no-new-privileges, 2 GiB memory, 3 GiB memory+swap,
2 CPUs, PID 256, no restart, JSON logs at 5 MiB/2 files, and tmpfs options
of `/tmp` 768 MiB, `/run` 16 MiB and state/evidence 256 MiB with
`rw,noexec,nosuid,nodev` and mode 700. No Docker Desktop settings changed.

RV-EXP01-38 makes probe-only acceptance depend on both valid fresh isolation
proof and complete `cleanupAndInventory`; cleanup/inventory failures cannot
produce PASS or exit 0. The fresh probe passed as
`probe-only-1796231940840` and left zero owned containers and volumes.
The single X01-04 retry passed as `x01-04-1796231959794`. The single X01-05
retry failed closed as `x01-05-1796232006505` because bounded runtime output
was truncated and valid operation evidence was absent. X01-06 was not run
because this was not proven to be solely an unsupported authentication case.
No external provider request or AI spending occurred. See
[`qualified-image-x0104-x0105-runtime-review.json`](../../evidence/EXP-01/review/qualified-image-x0104-x0105-runtime-review.json).

## EXP-01B structured evidence transport correction — RV-EXP01-39

The prior X01-05 sanitized record was reviewed without executing Gateway.
Its raw runtime result is not available in this workspace, so the reported
authentication scenarios remain unknown. The correction now transports the
runtime's independently written `runtime-result.json` as bounded, ordered,
SHA-256-checked frames after the child `close` event. Diagnostic logs retain a
separate 48 KiB bounded capture and explicit truncation state. Structured
evidence is limited to 512 KiB with a 768 KiB transport limit and 12 KiB
chunks; incomplete or mismatched transport fails closed.

The corrected image is
`sha256:a10aa6c2f41e78dcbb7499d5bd56a2483cf11c580f5727b7f54d59bce2f56ff1`
on `desktop-linux` / Docker `28.2.2`, Linux ARM64. Node `v24.22.3`, pnpm
`12.16.1` and all three OpenClaw packages remain `2026.11.10`. The official
base digest is
`sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`.
The approved 2 GiB/3 GiB/2 CPU/256 PID/network-none/read-only/non-root policy
and 768 MiB `/tmp` policy are unchanged. Image verification and a fresh
isolation probe passed; no second Gateway attempt was made after the path
correction.

The single X01-05 retry failed closed at
`x01-05-1796234357973` because the initial corrected entrypoint and child
used different evidence paths. Its container cleanup and inventory passed,
but no structured runtime result was exported, so no authentication or
provider-request outcome is asserted. See the sanitized
[`structured-evidence-x0105-transport-review.json`](../../evidence/EXP-01/review/structured-evidence-x0105-transport-review.json).
X01-06–17 remain `NOT_RUN`.

## EXP-01B structured evidence transport final corrections — RV-EXP01-40–42

The final collector correction uses a bounded post-`docker wait` drain: the
`docker logs --follow` process must close within 5 seconds or the run fails
closed. The runtime entrypoint waits for child close and pending diagnostic
writes before exporting structured evidence. Host stdout remainder is bounded
at 64 KiB by bytes. Oversized diagnostic stdout is recorded as diagnostic
truncation, while structured evidence has its own 768 KiB transport limit and
cannot be accepted if its records are incomplete, malformed, oversized or
mismatched.

The requalified project image is
`sha256:825afa748ca5e90e8a676116c4ab53bef929bdf5cdf8a451f47bc112856f33db`;
the base digest is unchanged at
`sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`.
Host and image runtime-boundary SHA-256 remained
`ba630d3d6581a109c42ad7a1a7596c929a8ad963a008fc3dfb0fd756cd2d7cda`.
The approved 2 GiB/3 GiB/2 CPU/256 PID/network-none/read-only/non-root
policy and 768 MiB `/tmp` policy were preserved.

`pnpm test` passed `73/73`; `pnpm check:knowledge` and `git diff --check`
passed. `verify-only-1796251078100`, `transport-smoke-1796251085675` and
`probe-only-1796251095455` passed. The transport smoke's success fixture
returned `0` and failure fixture returned `78`; both completed output drain,
retained valid structured evidence despite 383,095/383,100 bytes of bounded
diagnostic output, and cleaned all owned resources. No Gateway or inference
ran during this qualification.

The already-authorized single X01-05 run was
`x01-05-1796250724171`. Its structured result was complete and valid, but
the runtime status was `FAIL` and host/runtime exit was `78`. It recorded zero
mock-provider requests, explicit rejection classifications for invalid
bootstrap/protocol/signature/revocation, unexpected authenticated hello and
timeout ambiguity for challenge-replay/unpaired cases, and an unsupported
synthetic pairing completion. X01-06–17 remain `NOT_RUN`; no second Gateway
attempt was made.

Sanitized evidence: [`structured-evidence-transport-final-review.json`](../../evidence/EXP-01/review/structured-evidence-transport-final-review.json).
SHA-256: `0df2f72f9354dcf22c04d92da45499078249d907c6cdfb17a30e6fa9ab7133ce`.

## EXP-01B authentication runtime corrections — RV-EXP01-43–46

The one authorized X01-05 run was `x01-05-1796252806856`; it used the then
qualified image `sha256:8916270976b3d7352ad8548f95aa7b9180f56a9b4dfb72c1e2e5eba36dd85b2b`,
returned host/runtime exit `78`, and completed owned-container and listener
cleanup with zero owned containers and volumes. The run reached authenticated
Gateway startup and typed readiness, but X01-05 final status was `FAIL`.

The pinned SDK request-timing contract reports `connect` through
`onRequestTiming`. The corrected harness now records `connect` as
`authentication-handshake` and counts only non-`connect` methods as
post-authentication application RPCs. The retained prior `connect` timing
records therefore do not demonstrate unauthorized application effects; no
post-auth application method or mock-provider request was observed.

The same run genuinely attempted challenge replay twice with one synthetic
identity. It observed two distinct challenge/signing digests, an initial
authenticated hello, then stale-signature rejection with
`DEVICE_AUTH_SIGNATURE_INVALID`; raw signing material was not retained. The
unpaired-device case returned `AUTH_TOKEN_MISSING` before a native pairing
request, so that negative control is `BLOCKED` within this profile. This is a
limitation, not an authentication bypass claim.

The collector correction was verified by the actual Docker transport fixture:
success exit `0` and failure exit `78` both had valid structured evidence,
complete output drain, diagnostic truncation above 48 KiB and complete
cleanup. The requalified current image is
`sha256:f49e3b0e3df5bc22a28eb89ed08bc7d65aa0f89d54b61d98f8dbb4fa3c7f9eec`;
base digest and runtime-boundary hash remain separately recorded in the
sanitized review record. The approved 2 GiB/3 GiB/2 CPU/256 PID/network-none,
read-only, non-root, no-host-mount and 768 MiB `/tmp` policy is unchanged.

Verification: `77/77` deterministic tests, `check:knowledge`, `git diff
--check`, image verification, transport smoke and fresh isolation probe all
passed. No Gateway retry was made. Sanitized evidence:
[`authentication-runtime-corrections-review.json`](../../evidence/EXP-01/review/authentication-runtime-corrections-review.json).

## EXP-01B device identity lifecycle corrections — RV-EXP01-47–49

The final qualified ARM64 project image for this execution is
`sha256:82dd59f5d5477ad46c3eeeeb12e8158b04d9dd3dd9d868e76e92421b4b468dcf`.
The base image digest remains separately recorded as
`sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530`.
The runtime-boundary template hash matched on host and image at
`ba630d3d6581a109c42ad7a1a7596c929a8ad963a008fc3dfb0fd756cd2d7cda`.
Node `v24.22.3` ARM64, pnpm `12.16.1`, and all OpenClaw packages remained
`2026.11.10`. The approved 2 GiB memory, 3 GiB memory+swap, 2 CPU, 256 PID,
network-none, non-root, read-only-root and 768 MiB `/tmp` policy was unchanged.

The corrected pairing path used the public SDK token-storage callback, an
independent exact public device listing, a required initial close, and a fresh
token-only client with shared-token fallback disabled. The token-only hello
had exact operator read/write authority and a distinct connection generation.
The revocation positive control authenticated with that token before the admin
client invoked `device.token.revoke`; a fresh post-revocation token-only
connection returned `AUTH_DEVICE_TOKEN_MISMATCH` without application effects.
Replay evidence uses nonce-specific digests only; raw signing material is not
retained.

Qualification runs `verify-only-1796256546582`,
`transport-smoke-1796256559579`, and `probe-only-1796256571132` passed with
owned cleanup. The single X01-05 run `x01-05-1796256587424` exited `78` and
exported complete structured evidence. Gateway startup was 14,826 ms,
mock-provider requests were zero, and the final inventory contained zero owned
containers and zero owned volumes. The unpaired-device case remains
`BLOCKED` at `AUTH_TOKEN_MISSING`; the overall X01-05 disposition is therefore
`BLOCKED`, while the other six cases passed. X01-06–17 remain `NOT_RUN`.

Sanitized evidence:
[`device-identity-lifecycle-corrections-review.json`](../../evidence/EXP-01/review/device-identity-lifecycle-corrections-review.json).
