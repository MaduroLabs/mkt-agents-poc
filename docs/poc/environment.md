# Bootstrap environment record

Status: **Bootstrap record retained; EXP-01 Checkpoint A accepted within tested scope; Checkpoint B pending**. This file includes separate recovery/retry records; it does not qualify production behavior or close the Hard Budget Validation Gate.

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
| Selected evidence | `/Users/maduro/Developer/mkt-agents-poc/evidence/EXP-01/retry-x01-a` |

All listed paths resolve to the internal filesystem. No global pnpm configuration, administrator privilege, Docker, Bun, Python, Ollama, Gateway, provider, credential, model download or runtime state was used.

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
