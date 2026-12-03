# Proposed PR #2 description

## Summary

Resolves RV-EXP01-20 through RV-EXP01-49 for the Checkpoint B runtime-operation harness on `poc/exp-01`. Accepted X01-04 startup/readiness/challenge/isolation behavior remains preserved. No Gateway, Docker, provider, model inference, or Checkpoint C execution was performed on Ubuntu.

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
- Validates X01-06 health, agent, session and optional model positive controls against their public response shapes for both the least-privileged and separate admin identities. The forbidden `config.patch` probe now uses the pinned schema's non-empty `raw` payload instead of `{}`, while independent RPC-audit, config-digest and provider-counter checks remain mandatory.

### Verification

- Node v22.23.2 x86-64 is the available interpreter on this Ubuntu machine; syntax checks: PASS. Required Node v24.22.3 was not installed or changed under this task.
- Focused Checkpoint B operation tests: 26/26 deterministic tests PASS when executed directly, including the X01-08 maxConcurrent=1 scope-limitation regression and X01-09 stale-generation/cursor, authentication, subscription, identity, process/listener ownership, restored-active/completion separation, terminal-loss, duplicate-dispatch, provider-accounting, cleanup, and lifecycle-reconciliation regressions.
- Finalization control-flow regression tests: 5/5 PASS.
- Docker boundary/evidence tests: 6/6 PASS.
- `check:knowledge`: PASS; approved P0 and all eight knowledge hashes unchanged.
- `git diff --check`: PASS.
- Runtime-dependent public SDK/import and harness safety suites: BLOCKED because pinned OpenClaw dependencies are not installed on this Ubuntu machine; no alternative dependencies were installed. The aggregate `npm test` result was 4 PASS / 2 BLOCKED for this dependency reason.

### Runtime limitations

- X01-05 remains officially BLOCKED solely by the accepted unpaired-device limitation; it was not repeated in this preparation. X01-06 remains NOT_RUN and is prepared only for a separately released bounded runtime attempt. X01-07–17 remain NOT_RUN.
- The qualified ARM64 Docker image remains the primary runtime-validation environment and must be requalified before execution.
- Hard Budget Validation Gate remains OPEN.
- No external providers, real credentials, model downloads, Core modifications, merge, or Checkpoint C work were performed.
