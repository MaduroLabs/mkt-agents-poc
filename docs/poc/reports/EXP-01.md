# EXP-01 — Checkpoint A Recovery & Retry

Status: **Checkpoint A accepted within tested scope; Checkpoint B pending**. Only X01-01–03 were released in the preceding execution. X01-04–17 remain `NOT_RUN` until their individual checkpoint releases. This report records the recovery as a separate execution from the prior external-volume block; it does not change the OpenClaw baseline, close the Hard Budget Validation Gate, or qualify production behavior.

## Authority and scope

The Owner accepted Checkpoint A within its tested scope and authorized local finalization plus Checkpoint B. The approved pin remains OpenClaw `2026.11.10` / `6ea542fd97e2876aa4c871ccc494ed5419a03c5c`; no Gateway startup, agent execution, inference, provider call, credential access or Checkpoint B work was performed in this report's prior execution.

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

Minimal reproducible test: [`test/exp-01-public-imports.test.mjs`](/Users/maduro/Developer/mkt-agents-poc/test/exp-01-public-imports.test.mjs). It imports only public package exports and asserts actual exported symbols and Gateway Protocol v4 schema structure.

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

Remaining limitations: package-to-commit provenance is unverified because `gitHead` is absent; lifecycle-dependent runtime/native behavior is untested; remote main freshness could not be fetched because GitHub SSH transport was unavailable; the previous external-volume I/O stall remains unresolved as an external-state issue. The Hard Budget Validation Gate stays `OPEN`; UB-01–08 and all unreleased obligations remain unchanged.

## Evidence and commands

Selected sanitized evidence:

- [`execution-manifest.json`](/Users/maduro/Developer/mkt-agents-poc/evidence/EXP-01/retry-x01-a/execution-manifest.json)
- [`package-integrity.json`](/Users/maduro/Developer/mkt-agents-poc/evidence/EXP-01/retry-x01-a/package-integrity.json)
- [`import-results.json`](/Users/maduro/Developer/mkt-agents-poc/evidence/EXP-01/retry-x01-a/import-results.json)
- [`lifecycle-review.json`](/Users/maduro/Developer/mkt-agents-poc/evidence/EXP-01/retry-x01-a/lifecycle-review.json)

Raw package/cache/install state remains ignored under `.poc-local/retry-x01-a/`; no raw logs, tokens, device keys, credentials or user profiles were captured. Checkpoint A changes are being finalized in the authorized local commit; any subsequent Checkpoint B changes and evidence must remain uncommitted pending review. No push, PR, merge or Checkpoint B action was performed in this prior record.
