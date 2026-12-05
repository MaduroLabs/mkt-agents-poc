# EXP-01 Checkpoint B consolidated contract audit

Baseline: OpenClaw `2026.11.10`, immutable commit `6ea542fd97e2876aa4c871ccc494ed5419a03c5c`.

Scope: static integration audit of X01-04–09 on Ubuntu. No Gateway, Docker,
provider, model inference, dependency installation, or runtime Checkpoint B
execution was performed for this audit. Synthetic fixtures are deterministic
acceptance-regression inputs only and are not Gateway evidence.

## Disposition summary

X01-04 remains accepted within its previously tested scope. X01-05–09 remain
officially `NOT_RUN` because no new authenticated runtime execution was
authorized here. The harness is prepared for the qualified ARM64 runtime only
within the limitations recorded below. The Hard Budget Validation Gate remains
`OPEN`; Checkpoint C is not released.

The audit resolves the concrete integration findings as follows:

- RV-EXP01-34: X01-09 now reports `agentCompletion` separately from
  `recoveryContract`. It distinguishes `restored-terminal`, `restored-active`,
  `lost-after-restart`, and `unknown`; overall `PASS` requires both successful
  agent completion and the recovery contract.
- RV-EXP01-35: reconnect and restart hello evidence is bound to a newly
  initiated connection-attempt ID and a monotonic event cursor strictly newer
  than the pre-attempt cursor. Historical connection events cannot satisfy the
  barrier.
- RV-EXP01-36: the owned restart adapter proves old process exit, captured
  descendants, descendant exit, and old listener closure before it spawns a
  replacement. Missing ownership evidence fails closed.
- RV-EXP01-37: with the approved `maxConcurrent: 1`, X01-08 no longer treats a
  second session created after target cleanup as a scope control. The
  concurrent unrelated-run scope proof is explicitly `BLOCKED` until a valid
  pre-existing queued/in-flight control contract or approved concurrency
  change is available.

## Cross-cutting integration controls

| Control | Harness reference | Static coverage | Runtime requirement |
| --- | --- | --- | --- |
| Startup, operation and final cleanup are separate | `experiments/exp-01/runtime-finalization.mjs:5-31`; `experiments/exp-01/checkpoint-b-runtime.mjs:1774-1845` | `test/exp-01-harness-safety.test.mjs` finalization control-flow cases | Runtime evidence must contain complete startup, selected operation and mandatory cleanup records; safety failure cannot be overridden by operation summary |
| Selected-case completeness and stop gate | `experiments/exp-01/checkpoint-b-operations.mjs:1110-1145`; runtime selected-case dispatch | Checkpoint B operation tests for missing selected cases and first non-PASS | Combined execution stops at first `FAIL` or `BLOCKED`; absent/unclassified operation evidence is not PASS |
| Bounded provider/event evidence | `experiments/exp-01/checkpoint-b-operations.mjs:179-214,337-355`; runtime event collector at `:70-120` | delayed dispatch, stale barrier, missing accounting, overflow and cleanup regressions | Physical request cap `10`, event cap `256`, evidence cap `128 KiB`, per-run causal barriers, approved deadlines and bounded cleanup |
| Public-only boundary | operation adapter request surface; pinned X01-05/06/07/08/09 contract records | dependency-free operation tests | Qualified runtime must use published SDK/wire contracts and synthetic identity only; no private Core import or real credential |

## Case matrix

### X01-04 — authenticated readiness and isolation

- Approved P0 acceptance: boot one isolated foreground Gateway, verify loopback
  binding, protocol-v4 challenge and authenticated hello, required readiness/RPC
  after bounded startup, owned process identity, and final cleanup. A socket or
  challenge alone is insufficient.
- Harness implementation: `experiments/exp-01/checkpoint-b-runtime.mjs`
  startup/readiness path and `experiments/exp-01/runtime-finalization.mjs`.
  Same-generation typed health, effective authority, loopback inspection,
  startup deadline, zero provider requests and owned cleanup are independent
  predicates.
- Pinned contract/evidence: `evidence/EXP-01/review/X01-05-06-upstream-contracts.md`
  for v4 authentication/error surfaces and the accepted sanitized runtime
  evidence `evidence/EXP-01/review/readiness-challenge-x0104-review.json`.
- Deterministic coverage: `test/exp-01-harness-safety.test.mjs`,
  authentication/readiness state-machine tests and `npm run check:knowledge`.
  These tests do not recreate the accepted Gateway execution.
- Limitations: the accepted evidence is scoped to its qualified ARM64 image and
  tested isolation boundary. It does not release downstream runtime cases.
- Remaining runtime requirement: none for the accepted scope; any new
  Checkpoint B run must repeat startup, isolation, readiness and cleanup gates.
- Static preparation disposition: `PASS` within accepted tested scope.
- Official runtime disposition: `PASS` within tested scope; historical/runtime
  evidence is preserved and not regenerated here.

### X01-05 — authentication negatives, pairing and revocation

- Approved P0 acceptance: invalid bootstrap, incompatible protocol, invalid
  signature/challenge replay, unpaired/revoked device where supported, and
  approved synthetic pairing must reject or authenticate with exact observed
  classifications, no unauthorized RPC/provider effect, and negotiated scope.
  Unsupported device flows are `BLOCKED`, not skipped.
- Harness implementation: `runX0105AuthenticationCases` in
  `experiments/exp-01/checkpoint-b-operations.mjs:526-591`; runtime adapters
  and synthetic identity setup in
  `experiments/exp-01/checkpoint-b-runtime.mjs:910-1100` and `:1478-1664`.
  Expected-denial checks require exact codes, non-transport rejection, audited
  dispatch failure and independent zero-effect/provider evidence.
- Pinned contract: `evidence/EXP-01/review/X01-05-06-upstream-contracts.md`,
  including public challenge signing, bootstrap/Gateway token distinction,
  pairing approval and token revocation references.
- Deterministic coverage: X01-05 operation tests cover exact classifications,
  timeout/transport false positives, unexpected authenticated hello, distinct
  challenge attempts, unsupported/revocation dispositions and side effects.
- Limitations: challenge replay and revocation remain runtime-dependent; static
  adapters cannot establish a Gateway-authenticated result. A silent pairing
  observation is not an authenticated hello.
- Remaining runtime requirement: qualified ARM64 execution with two genuine
  handshake attempts, distinct server nonces, intended stale signature,
  separately authenticated synthetic identities, actual public error details,
  and cleanup before any next case.
- Static preparation disposition: `PASS` for rejection/authority predicates;
  unsupported runtime flows remain explicitly `BLOCKED`.
- Official runtime disposition: `NOT_RUN`.

### X01-06 — least privilege, admin authority and denial effects

- Approved P0 acceptance: separate least-privileged and bootstrap/admin
  identities; advertised read/write operations succeed, forbidden admin
  mutation and malformed parameters are rejected with exact classifications,
  and rejected calls have no independently observed state/provider effect.
- Harness implementation: `runX0106LeastPrivilege` in
  `experiments/exp-01/checkpoint-b-operations.mjs:675-742`; the runtime keeps
  `adminRequest`, `adminAuthority` and `adminIdentity` separate from the
  ordinary client, records effective hello authority, validates contract-shaped
  positive controls for both identities, proves a disposable `sessions.create`
  response and exact new `sessions.list` row for the least-privileged write
  control, and sends a schema-valid, base-hash-guarded toggle of the disposable
  `gateway.controlUi.communityInvite` field for the forbidden mutation probe.
- Pinned contract: `evidence/EXP-01/review/X01-05-06-upstream-contracts.md`.
  The contract record distinguishes authorization rejection from parameter
  validation and requires effective `operator.admin`, not a claimed helper
  identity.
- Deterministic coverage: exact `FORBIDDEN` and `INVALID_REQUEST` checks,
  missing admin scope, missing RPC audit, changing mutation digest,
  contract-invalid positive responses, missing `sessions.create` state change,
  missing projected config base hash, schema-valid forbidden mutation
  parameters, and provider-request false-positive tests.
- Limitations: no actual Gateway RPC or state mutation was executed in this
  audit; static zero-provider evidence alone is never accepted as proof of an
  unauthorized-effect denial.
- Remaining runtime requirement: authenticated positive controls, actual
  effective authorities, public method advertisement, exact rejection payloads,
  independent before/after state digest and provider accounting, followed by
  ownership cleanup.
- Static preparation disposition: `PASS` for fail-closed acceptance logic after
  the RV-EXP01-49 replay predicate and X01-06 positive-control/payload
  corrections.
- Official runtime disposition: `NOT_RUN`.

### X01-07 — session/run execution, streaming, history and idempotency

- Approved P0 acceptance: `sessions.create` success and `chat.send` accepted
  run identity, actual causal loopback provider request within the cap, streamed
  assistant deltas and successful final event, matching assistant history, and
  exact duplicate idempotency returning the original run without another
  physical dispatch.
- Harness implementation: `runX0107SessionAndChat` in
  `experiments/exp-01/checkpoint-b-operations.mjs:626-723`. It validates
  `sessions.create {ok:true,key}`, waits for the provider barrier before
  accounting, uses a unique provider-derived assistant marker, reconstructs
  ordered `seq`/`replace` deltas, compares terminal and persisted assistant
  output, and checks duplicate request deltas.
- Pinned contract: `evidence/EXP-01/review/X01-07-upstream-contracts.md`.
  It records the exact public schemas and pinned implementation for session
  creation, chat admission/run IDs, idempotency, chat events/history and the
  OpenAI-compatible streaming transport.
- Deterministic coverage: delayed provider dispatch, duplicate dispatch, wrong
  run/session IDs, missing accounting, user-only history, terminal error/abort,
  replace semantics and inconsistent streamed/persisted assistant output.
- Limitations: fixtures prove rejection logic only. They are not physical
  provider or Gateway observations and do not close the budget gate.
- Remaining runtime requirement: actual qualified ARM64 run with bounded
  request-body capture, provider counters after causal barriers, exact session/
  run correlation, stream reconstruction, history match and duplicate zero
  dispatch.
- Static preparation disposition: `PASS` for harness predicates only.
- Official runtime disposition: `NOT_RUN`.

### X01-08 — lifecycle and cancellation

- Approved P0 acceptance: when supported, validate `agent`/`agent.wait`, delayed
  `chat.abort` or `sessions.abort`, exact run/session correlation, aborted
  terminal evidence and session scope. Local wait timeout, ordinary completion,
  abort acknowledgement or `localModelMayStillBeFinishing` is not provider
  termination proof.
- Harness implementation: `runX0108StatusAndCancellation` in
  `experiments/exp-01/checkpoint-b-operations.mjs:725-925`. It separates accepted
  run, wait outcome, remote abort response, aborted event, provider state and
  unresolved provider liability. `maxConcurrent: 1` is preserved.
- Pinned contract: `evidence/EXP-01/review/X01-08-upstream-contracts.md`,
  including public agent/wait/abort schemas, terminal events, controller
  ownership and provider-cancellation limitation.
- Deterministic coverage: local wait timeout, normal-completion race, missing
  terminal, wrong session, stale provider barrier, unsupported methods and
  provider cleanup. The max-concurrency regression records the invalid
  post-abort negative-control pattern as `BLOCKED`.
- Limitations: under approved `maxConcurrent: 1`, the harness cannot prove an
  unrelated pre-existing run was unaffected without a supported queued-run
  status/control contract. It does not silently raise concurrency or use a
  newly created post-abort session as evidence.
- Remaining runtime requirement: qualified ARM64 execution of target abort and
  an approved valid scope control, or Coordinator disposition accepting the
  explicit scope limitation. Provider termination/liability remains unresolved.
- Static preparation disposition: `BLOCKED` for the unresolved scope subproof;
  all other predicates are prepared fail-closed.
- Official runtime disposition: `NOT_RUN`.

### X01-09 — reconnect, reconciliation and owned restart

- Approved P0 acceptance: during a verified in-flight run, prove old transport
  closure, a new authenticated generation, subscription and exact history/status
  reconciliation, owned same-profile Gateway restart, fresh bound/readiness and
  process evidence, no blind resend, and explicit restored/lost/unknown result.
  Successful agent completion and recovery-contract validation are separate.
- Harness implementation: `runX0109ReconnectAndRecovery` in
  `experiments/exp-01/checkpoint-b-operations.mjs:927-1109`. Runtime callbacks
  are in `experiments/exp-01/checkpoint-b-runtime.mjs:1291-1361`; event cursor and
  attempt binding are implemented at `:70-120`, `:1641-1664` and
  `:1685-1694`. Restart refuses replacement before old process/descendant and
  listener closure.
- Pinned contract: `evidence/EXP-01/review/X01-09-upstream-contracts.md`.
  It records GatewayClient stop/reconnect generation behavior, event gaps and
  subscriptions, exact history/status recovery limitations, server shutdown and
  the absence of a durable cross-process idempotency guarantee.
- Deterministic coverage: stale connection event/cursor, reused generation,
  unauthenticated reconnect, missing subscription, wrong history/status,
  different profile, incomplete process tree/listener, lost terminal, duplicate
  redispatch, missing counters, delayed cleanup and unreconciled local wait.
- Limitations: a live HTTP provider connection is not required to survive
  termination of its originating Gateway. Provider transport state is recorded
  as active/completed/unknown and unresolved liability is preserved; restart
  recovery cannot be inferred from response presence or JSON substring matches.
- Remaining runtime requirement: qualified ARM64 execution with actual
  connection attempts/cursors, old listener/process ownership proof, same
  profile, authenticated replacement, exact history/status result, complete
  physical request accounting, bounded delayed-provider cleanup and no resend.
- Static preparation disposition: `PASS` for recovery predicates with explicit
  active/lost/unknown outcomes; overall PASS still requires terminal assistant
  completion and exact persisted history.
- Official runtime disposition: `NOT_RUN`.

## Verification boundary

The deterministic operation suite is dependency-free and exercises the real
finalization/control-flow code. The full public SDK/runtime suite is not
available on Ubuntu without the pinned installed dependencies and is therefore
`BLOCKED`; no alternative dependencies were installed. No result in this file
is a claim of Gateway, provider, Docker, inference or external-runtime
execution.
