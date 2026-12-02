# X01-09 upstream contract record

Baseline: OpenClaw `2026.11.10`, immutable commit `6ea542fd97e2876aa4c871ccc494ed5419a03c5c`.

This is a static contract record for the Ubuntu harness. No Gateway, provider, Docker, or inference execution was performed for this checkpoint.

## GatewayClient lifecycle and generation boundaries

- `packages/gateway-client/src/client.ts:629-630` exposes `connected` as transport state only; it is not authentication or readiness evidence.
- `packages/gateway-client/src/client.ts:803-858` implements `stop()`/`stopAndWait()`. `beginStop()` marks the client stopped, flushes pending requests, closes the socket, and may force-terminate it after the bounded grace period. A stopped `GatewayClient` cannot be restarted by calling `start()` again; the harness therefore creates a fresh public client for every controlled reconnect and restart generation.
- `packages/gateway-client/src/protocol-client.ts:116-143` defines `start`, `stop`, request flushing, and socket close behavior. `packages/gateway-client/src/protocol-client.ts:204-209` increments the internal transport generation and resets the outer event sequence for each WebSocket connection.
- `packages/gateway-client/src/protocol-client.ts:400-454` publishes authenticated hello only while the socket/generation is current. Late responses from a closing or retired socket are not readiness evidence.
- `packages/gateway-client/src/protocol-client.ts:532-555` detects event sequence gaps, reports `onGap`, dispatches a terminal chat snapshot when available, and closes the current socket. Sequence numbers are therefore connection-generation scoped; the harness does not compare sequence values across reconnects.
- `packages/gateway-client/src/protocol-client.ts:565-584` snapshots listeners and suppresses callbacks after a socket/generation becomes inactive. The runtime adapter additionally ignores callbacks from retired client instances.
- `packages/gateway-client/src/client.ts:469-536` binds the authenticated hello to the current connect authority and starts the tick watch only after hello acceptance. The harness records role and scopes from each generation's actual hello.

## Subscriptions, event recovery, and history

- `packages/gateway-protocol/src/schema/sessions.ts:319-341` defines `SessionsMessagesSubscribeParamsSchema`: the public subscription is keyed by the exact session key, may carry a connection-local `subscriptionId`, and may request a bounded `initialHistory` snapshot.
- `packages/gateway-protocol/src/schema/sessions.ts:351-355` defines the matching public unsubscribe parameters.
- `packages/gateway-client/src/session-subscriptions.ts:115-235` acquires a session-message subscription and rejects acquisition on a replaced Gateway connection. `packages/gateway-client/src/session-subscriptions.ts:327-337` retires all leases on reconnect; a new connection must subscribe again.
- `packages/gateway-client/src/session-subscriptions.ts:467-479` sends only the public `sessions.messages.subscribe`/`sessions.messages.unsubscribe` RPCs and retains the acknowledged canonical key.
- `packages/gateway-protocol/src/schema/logs-chat.ts:39-67` defines `ChatHistoryParamsSchema`, including exact `sessionKey`, optional physical `sessionId`, bounded `limit`/`maxBytes`, and cursor fields.
- `src/gateway/server-methods/chat-history-handler.ts:412-435` derives public `sessionInfo`, including `hasActiveRun`, `activeRunIds`, and status from the selected session's active-run state. `src/gateway/server-methods/chat-history-handler.ts:503-517` supplies a bounded `inFlightRun` snapshot for an active run.
- `src/gateway/server-methods/chat-history-handler.ts:600-623` returns `sessionKey`, `sessionId`, bounded messages, `sessionInfo`, and optional `inFlightRun` in the public history payload. The harness requires exact structured envelope identity and exact message/run identity; it never uses JSON substring matching.
- `packages/gateway-client/src/run-recovery-text.ts:9-113` is the pinned client recovery helper. It rejects terminal-receipt mismatch, verifies the history page's `sessionId`, bounds pagination, and matches assistant messages by exact run metadata or the exact terminal idempotency receipt. A missing exact occurrence is unavailable, not a successful recovery.

## Chat run and idempotency limitations

- `packages/gateway-protocol/src/schema/logs-chat.ts:404-454` requires `chat.send` `sessionKey`, `message`, and non-empty `idempotencyKey`.
- `packages/gateway-protocol/src/schema/logs-chat.ts:477-489` defines the shared chat-event identity (`runId`, `sessionKey`, `seq`). `packages/gateway-protocol/src/schema/logs-chat.ts:512-550` defines public delta and final events; delta replacement is explicit through `replace`, and terminal events retain exact run/session identity.
- `src/gateway/server-methods/chat-send-admission.ts:98-135` records a cached accepted result keyed by the admitted client run identity and returns replay metadata for a matching retry. `src/gateway/server-methods/chat-send-admission.ts:534-573` stores the accepted chat dedupe entry in the Gateway request context and replays an in-flight result when that context still owns it.
- `src/gateway/server-methods/session-create-idempotency.ts:37-135` implements session-creation idempotency in a `WeakMap` keyed by the live `GatewayRequestContext`, with bounded retention and authorization/request-identity checks.
- `src/gateway/server-methods/chat-send-retry.ts:9-68` bounds accepted-send retry attempts and requires projection reconciliation before a retry. These sources do not establish a durable idempotency guarantee across a Gateway process restart. X01-09 therefore requires zero additional physical provider dispatch after reconnect/restart and classifies a missing recovery result as lost/unknown rather than assuming cross-process replay protection.

## Gateway shutdown and restart

- `src/gateway/server.ts:34-67` wraps shutdown steps with bounded cleanup accounting and reports retained resources when the close deadline is exceeded.
- `src/gateway/server.ts:118-145` owns the Gateway server close operation and releases the owned lock only after the server close completes. The harness restarts only the process it spawned and verifies the old process tree has exited before accepting the replacement.
- `src/gateway/events.ts:20-56` includes public `shutdown` and `gateway.suspension` event names. These are lifecycle signals, not proof that a provider HTTP request completed or terminated.

## Harness acceptance consequences

X01-09 now requires an exact X01-07-owned session/run, a per-run provider request held at an in-flight barrier, a transport-close observation for the old generation, a fresh authenticated client generation with effective authority, an acknowledged connection-local subscription, exact history or status reconciliation, same-profile owned Gateway replacement, old descendant cleanup, fresh loopback/readiness/process evidence, and zero post-reconnect/restart provider-dispatch delta. Provider request state separately records active transport, response completion, ownership, unknown termination, and bounded cleanup. A restored active result, restored terminal result, lost result, and unknown outcome remain distinct; only a correlated terminal plus exact persisted assistant history can produce PASS.
