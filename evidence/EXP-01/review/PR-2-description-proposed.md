# Proposed PR #2 description

## Summary

Resolves RV-EXP01-20 through RV-EXP01-51 for the Checkpoint B runtime-operation harness on `poc/exp-01`. Accepted X01-01–04 evidence remains preserved within its accepted scope. No Gateway, Docker runtime, provider, model inference, or Checkpoint C execution was performed on Ubuntu. Official disposition remains X01-05 `BLOCKED` with six accepted authentication scenarios, X01-06–17 `NOT_RUN`, and the Hard Budget Validation Gate `OPEN`.

### Dual-host preparation tooling integration

- Promotes portable manifest generation, bundle staging, checksum/import verification, authorization-gated hydration and actual-host readiness observation under `scripts/dual-host/`.
- Supports only detected native `mac-arm64` and `ubuntu-x64`; keeps Node `24.22.3`, pnpm `12.16.1` and OpenClaw `2026.11.10` pinned.
- Binds manifests to repository, package, lockfile and generator hashes; verifies lockfile integrity metadata, target platform compatibility and verified artifact-index provenance; rejects missing, corrupt, stale or incompatible artifacts.
- Adds the durable independent host record [`dual-host-readiness.json`](../../../docs/poc/dual-host-readiness.json). Current statuses are Mac `PENDING` and Ubuntu `BLOCKED`; script presence and synthetic tests do not promote readiness.
- Focused dual-host tooling regression passed `11/11`, including public artifact-index generation → staging → verification → import, missing/partial indexes, unindexed payloads, corrupted payload checksums, incompatible platforms, mismatched lockfile bindings, failed Git observations and forged READY claims. Syntax checks, `check:knowledge` and `git diff --check` passed.
- No dependency installation, build, runtime qualification, Docker execution or unreleased X01 scenario was performed. Generated bundles, stores, binaries, credentials and raw evidence remain ignored.

### Latest correction release — RV-DH-01–04

- RV-DH-01 is resolved: `create-offline-dependency-bundle.mjs --stage` now requires and passes `--artifact-index`; the documented public generator → stage → verify → import workflow passes end-to-end with synthetic lockfile-derived artifacts.
- RV-DH-02 is resolved in the tooling contract: the artifact-index producer requires one reviewed record per target-required locator, recomputes lockfile SRI plus payload SHA-256, and fail-closes on missing, duplicate, unindexed, incompatible, symlinked or mismatched content. A self-declared `VERIFIED` flag is insufficient.
- RV-DH-03 is resolved in code and regression coverage: failed Git commands cannot appear clean, the duplicated Node prefix is removed, and readiness requires current host-bound command, positive-control and file-hash evidence. A complete synthetic proof can produce READY; forged and failed-observation cases cannot.
- RV-DH-04 is resolved in the portable tooling: hardcoded Ubuntu paths are removed, both `mac-arm64` and `ubuntu-x64` contracts are tested, and original bundle source provenance is separate from package/lockfile compatibility. Runtime/test evidence remains exact-source bound.
- Recovered Mac observation: native Node `v24.22.3` ARM64 and pnpm `12.16.1` are present; Docker client is `28.2.2 darwin/arm64` but daemon access is blocked; the bounded offline relink did not produce usable project-root OpenClaw links. Mac remains `PENDING`, Ubuntu remains `BLOCKED`; neither host is READY.
- The actual Linux amd64 artifact bundle is not created or transferred in this release. The next bounded execution requires a native Ubuntu x86-64 artifact source, pinned PyYAML `5.4.1`, reviewed records for every target-required locator, and independent SRI/SHA-256 verification. Mac and Linux dependency stores remain separate; `node_modules` is not portable.

### Harness corrections

- Separates startup acceptance, operation acceptance, and mandatory final cleanup; runtime-safety failures cannot be overridden by an operation summary.
- Enforces selected-case completeness and stops combined X01-05–09 execution at the first FAIL or BLOCKED case.
- Binds host/container exit codes to complete structured evidence.
- Adds exact pinned public authentication error classification, genuine two-challenge replay evidence, unpaired-device rejection, public synthetic pairing, and public `device.token.revoke` verification with the resulting `AUTH_DEVICE_TOKEN_MISMATCH` reconnect rejection.
- Requires actual `sessions.create`/`chat.send` run identity, physical mock-provider correlation after a causal request barrier, a unique per-run assistant marker, assistant delta/final events, assistant history correlation, exact duplicate idempotency replay, and mandatory provider accounting.
- Requires public `agent`/`agent.wait` lifecycle status, distinguishes local wait timeout from remote cancellation, establishes a delayed per-run provider barrier, validates exact `chat.abort`/`sessions.abort` responses, requires a correlated aborted terminal, and fails closed when the approved `maxConcurrent: 1` limit cannot support a valid unrelated-run scope control.
- Adds controlled disconnect/reconnect generations, subscription/history/status reconciliation, owned same-profile restart proof, and no-blind-resend accounting. Reconnect/restart hello evidence is bound to a newly initiated connection-attempt ID and a monotonic event cursor newer than the pre-attempt cursor; stale historical events cannot satisfy the barrier.
- Adds per-run provider barriers, stale-barrier rejection, the physical request cap, bounded bodies/events/evidence, bounded deadlines, and delayed-provider cleanup.
- Fixes finalization scope so evidence and cleanup remain valid after success, early startup failure, timeout, and operation failure; adds an executable finalization-control-flow regression suite.
- Requires challenge replay to use distinct challenge payloads, records actual SDK signing/RPC dispatch observations, and keeps a revocation attempt BLOCKED only when its independently authenticated admin prerequisite or issued device token is unavailable.
- Binds assistant markers to the causal provider request, requires audited denial evidence plus an independent public `config.get` state digest beyond provider-request absence, and validates the separate admin helper's effective `operator.admin` authority.
- Reconstructs X01-07 assistant output from ordered public chat events using `seq` and `replace`, compares the reconstruction with the terminal event and persisted assistant history, and validates the pinned `sessions.create {ok:true,key}` result.
- Records provider state after Gateway cancellation as active or unknown, never as terminated solely from `chat.aborted` or `localModelMayStillBeFinishing`; delayed responses are always released during cleanup and provider liability remains unresolved for the Hard Budget Validation Gate.
- Corrects restart wrapper replacement by creating a fresh public `GatewayClient` after every controlled stop, proving old process exit, descendant cleanup and old listener closure before spawning a replacement, recording distinct authentication lifecycle state per connection generation, ignoring callbacks from retired clients, and rejecting unsupported X01-08/X01-09 standalone selectors before runtime startup.
- Requires X01-09 to prove actual old-connection closure, fresh authenticated generation/authority, connection-local subscription confirmation, exact session/run history or status reconciliation, owned same-profile Gateway replacement, old process-tree/listener cleanup, fresh bound-address/readiness evidence, and zero physical provider redispatch after reconnect/restart. Agent completion and recovery-contract validation are reported separately; only both together can produce PASS, with restored-active, lost-after-restart and unknown outcomes preserved explicitly.
- Distinguishes active transport, completed response, unknown provider termination, and bounded delayed-request cleanup. Duplicate correlation tokens retain independent cleanup ownership instead of replacing a promise handler.
- Preserves `maxConcurrent: 1` and fails closed on the X01-08 scope-control limitation: a second session created after target cleanup is not treated as evidence that an unrelated run was unaffected. X01-09 refuses to start after an unreconciled local wait timeout.
- Prevents a selected operation with missing or unclassified operation evidence from finalizing as PASS, and exposes that completeness in runtime-safety evidence.
- Records the exact public authentication, pairing, token, protocol, scope, and error-code contracts from OpenClaw commit `6ea542fd97e2876aa4c871ccc494ed5419a03c5c` in `evidence/EXP-01/review/X01-05-06-upstream-contracts.md`.
- Records the pinned X01-07 session, run, chat-event, history, idempotency, and OpenAI-compatible streaming contracts in `evidence/EXP-01/review/X01-07-upstream-contracts.md`.
- Records the pinned X01-08 agent, agent.wait, chat.abort, sessions.abort, event sequencing, controller ownership, and provider-cancellation limitations in `evidence/EXP-01/review/X01-08-upstream-contracts.md`.
- Records the pinned X01-09 GatewayClient lifecycle, connection-generation, event-gap, subscription, history/status, restart, persistence, and idempotency limitations in `evidence/EXP-01/review/X01-09-upstream-contracts.md`.
- Adds the consolidated X01-04–09 matrix and integration audit in `evidence/EXP-01/review/checkpoint-b-contract-audit.md`, explicitly separating static preparation from official runtime disposition.
- Requires challenge-replay acceptance to include `firstHandshake.authenticatedHello === true`; adds a regression proving that two nonce records alone cannot turn a failed first handshake into PASS.
- Validates X01-06 health, agent, session and optional model positive controls against their public response shapes for both the least-privileged and separate admin identities. The forbidden `config.patch` probe uses the pinned schema's non-empty raw payload, projected `baseHash`, and disposable toggle, while independent RPC-audit, config-digest and provider-counter checks remain mandatory.
- Adds a bounded X01-06 `sessions.create` write positive control for the least-privileged identity. It requires the pinned `{ok:true,key}` response, an exact newly owned `sessions.list` row, and zero provider-request delta; it does not start chat or inference.
- Replaces the no-op X01-06 `config.patch` fixture with a schema-valid toggle of disposable `gateway.controlUi.communityInvite`, selected from the independent `config.get` state and sent with its projected `baseHash`. The denied least-privileged request requires exact `FORBIDDEN`, a correlated RPC audit, unchanged independent config digest, and zero provider dispatch; the admin helper is not used for the mutation.

### Verification

- Native Mac Node v24.22.3 ARM64 and pnpm 12.16.1 were verified through explicit version commands; the default Node v22 installation was not changed. Syntax checks for the changed modules/tests: PASS.
- Focused dual-host tooling suite: 11/11 PASS, including the public artifact-index workflow and positive/adversarial readiness cases.
- Project deterministic tests: 15 PASS and 3 dependency-gated module-load failures because root `@openclaw/gateway-client` links are unavailable after the bounded offline relink. No alternative dependency was installed.
- Docker lifecycle/transport contract tests: 2 PASS and 2 explicit runtime-smoke skips. Docker client is darwin/arm64; daemon socket access is blocked, so no Docker runtime was started.
- `check:knowledge`: PASS; approved P0 and all eight knowledge hashes unchanged.
- `git diff --check`: PASS.
- Runtime-dependent public SDK/import and harness safety suites: BLOCKED because the recovered Mac workspace has no usable project-root OpenClaw links. The pinned package directories remain in the local pnpm tree; no network retry or installation bypass was attempted.
- Sanitized dual-host correction record: [`dual-host-tooling-correction-release.json`](../../../evidence/EXP-01/review/dual-host-tooling-correction-release.json). No Gateway, provider, inference, Docker runtime or project-owned Docker resource was started.

### Runtime limitations

- X01-05 remains officially BLOCKED solely by the accepted unpaired-device limitation; it was not repeated in this preparation. X01-06 remains NOT_RUN and is prepared only for a separately released bounded runtime attempt. X01-07–17 remain NOT_RUN.
- X01-06 remains `NOT_RUN`. A qualified ARM64 Docker image is a supporting runtime-validation option only and would require requalification on a compatible environment before any separately authorized execution.
- Hard Budget Validation Gate remains OPEN.
- No external providers, real credentials, model downloads, Core modifications, merge, or Checkpoint C work were performed.
