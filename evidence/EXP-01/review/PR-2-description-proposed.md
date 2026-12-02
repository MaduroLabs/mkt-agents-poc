# Proposed PR #2 description

## Summary

Resolves RV-EXP01-20 through RV-EXP01-33 for the Checkpoint B runtime-operation harness on `poc/exp-01`. Accepted X01-04 startup/readiness/challenge/isolation behavior remains preserved. No Gateway, Docker, provider, model inference, or Checkpoint C execution was performed on Ubuntu.

### Harness corrections

- Separates startup acceptance, operation acceptance, and mandatory final cleanup; runtime-safety failures cannot be overridden by an operation summary.
- Enforces selected-case completeness and stops combined X01-05–09 execution at the first FAIL or BLOCKED case.
- Binds host/container exit codes to complete structured evidence.
- Adds exact pinned public authentication error classification, genuine two-challenge replay evidence, unpaired-device rejection, public synthetic pairing, and public `device.token.revoke` verification with the resulting `AUTH_DEVICE_TOKEN_MISMATCH` reconnect rejection.
- Requires actual `sessions.create`/`chat.send` run identity, physical mock-provider correlation after a causal request barrier, a unique per-run assistant marker, assistant delta/final events, assistant history correlation, exact duplicate idempotency replay, and mandatory provider accounting.
- Requires public `agent`/`agent.wait` lifecycle status, distinguishes local wait timeout from remote cancellation, establishes a delayed per-run provider barrier, validates exact `chat.abort`/`sessions.abort` responses, requires a correlated aborted terminal, and uses a second owned session as a cancellation-scope negative control.
- Adds controlled disconnect/reconnect generations, subscription/history/status reconciliation, owned same-profile restart proof, and no-blind-resend accounting.
- Adds per-run provider barriers, stale-barrier rejection, the physical request cap, bounded bodies/events/evidence, bounded deadlines, and delayed-provider cleanup.
- Fixes finalization scope so evidence and cleanup remain valid after success, early startup failure, timeout, and operation failure; adds an executable finalization-control-flow regression suite.
- Requires challenge replay to use distinct challenge payloads, records actual SDK signing/RPC dispatch observations, and keeps a revocation attempt BLOCKED only when its independently authenticated admin prerequisite or issued device token is unavailable.
- Binds assistant markers to the causal provider request, requires audited denial evidence plus an independent public `config.get` state digest beyond provider-request absence, and validates the separate admin helper's effective `operator.admin` authority.
- Reconstructs X01-07 assistant output from ordered public chat events using `seq` and `replace`, compares the reconstruction with the terminal event and persisted assistant history, and validates the pinned `sessions.create {ok:true,key}` result.
- Records provider state after Gateway cancellation as active or unknown, never as terminated solely from `chat.aborted` or `localModelMayStillBeFinishing`; delayed responses are always released during cleanup and provider liability remains unresolved for the Hard Budget Validation Gate.
- Corrects restart wrapper replacement by creating a fresh public `GatewayClient` after every controlled stop, records distinct authentication lifecycle state per connection generation, ignores callbacks from retired clients, and rejects unsupported X01-08/X01-09 standalone selectors before runtime startup.
- Requires X01-09 to prove actual old-connection closure, fresh authenticated generation/authority, connection-local subscription confirmation, exact session/run history or status reconciliation, owned same-profile Gateway replacement, old process-tree cleanup, fresh bound-address/readiness evidence, and zero physical provider redispatch after reconnect/restart.
- Distinguishes active transport, completed response, unknown provider termination, and bounded delayed-request cleanup. Duplicate correlation tokens retain independent cleanup ownership instead of replacing a promise handler.
- Preserves `maxConcurrent: 1` and changes the X01-08 second-session negative control to a sequential-after-target-cleanup mode; no runtime concurrency limit is increased silently. X01-09 refuses to start after an unreconciled local wait timeout.
- Prevents a selected operation with missing or unclassified operation evidence from finalizing as PASS, and exposes that completeness in runtime-safety evidence.
- Records the exact public authentication, pairing, token, protocol, scope, and error-code contracts from OpenClaw commit `6ea542fd97e2876aa4c871ccc494ed5419a03c5c` in `evidence/EXP-01/review/X01-05-06-upstream-contracts.md`.
- Records the pinned X01-07 session, run, chat-event, history, idempotency, and OpenAI-compatible streaming contracts in `evidence/EXP-01/review/X01-07-upstream-contracts.md`.
- Records the pinned X01-08 agent, agent.wait, chat.abort, sessions.abort, event sequencing, controller ownership, and provider-cancellation limitations in `evidence/EXP-01/review/X01-08-upstream-contracts.md`.
- Records the pinned X01-09 GatewayClient lifecycle, connection-generation, event-gap, subscription, history/status, restart, persistence, and idempotency limitations in `evidence/EXP-01/review/X01-09-upstream-contracts.md`.

### Verification

- Node v22.23.2 x86-64 is the available interpreter on this Ubuntu machine; syntax checks: PASS. Required Node v24.22.3 was not installed or changed under this task.
- Focused Checkpoint B operation tests: 25/25 deterministic tests PASS when executed directly, including X01-08 sequential maxConcurrent=1 negative-control handling and X01-09 stale-generation, authentication, subscription, identity, process ownership, terminal-loss, duplicate-dispatch, provider-accounting, cleanup, and lifecycle-reconciliation regressions.
- Finalization control-flow regression tests: 5/5 PASS.
- Docker boundary/evidence tests: 6/6 PASS.
- `check:knowledge`: PASS; approved P0 and all eight knowledge hashes unchanged.
- `git diff --check`: PASS.
- Runtime-dependent public SDK/import and harness safety suites: BLOCKED because pinned OpenClaw dependencies are not installed on this Ubuntu machine; no alternative dependencies were installed. The aggregate `npm test` result was 4 PASS / 2 BLOCKED for this dependency reason.

### Runtime limitations

- X01-05–17 remain NOT_RUN on Ubuntu. X01-07 and X01-08 are contract/harness-prepared only and are not claimed runtime-ready or complete solely from synthetic fixtures; X01-05/06 remain the next authorized runtime-validation targets.
- The qualified ARM64 Docker image remains the primary runtime-validation environment and must be requalified before execution.
- Hard Budget Validation Gate remains OPEN.
- No external providers, real credentials, model downloads, Core modifications, merge, or Checkpoint C work were performed.
