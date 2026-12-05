# X01-08 upstream contract record

Baseline: OpenClaw `2026.11.10`, immutable commit `6ea542fd97e2876aa4c871ccc494ed5419a03c5c`.

This is a static contract record for the Ubuntu harness. No Gateway, provider, Docker, or inference execution was performed for this checkpoint.

## Public request and result contracts

- `packages/gateway-protocol/src/schema/agent.ts:283-362` defines `AgentParamsSchema` and `AgentWaitParamsSchema`. `agent` requires a non-empty `message` and `idempotencyKey`; `agent.wait` requires the exact non-empty `runId` and accepts optional `timeoutMs`.
- `src/gateway/server-methods/agent-run-handler.ts:17-55` validates `agent`, emits the acceptance frame before asynchronous turn work, and then starts the turn through the public handler.
- `src/gateway/server-methods/agent.ts:16-83` validates `agent.wait`, waits through the agent-turn service, returns its projected observation, and returns `INVALID_REQUEST` when the run cannot be found or read.
- `src/gateway/agent-turn/agent-wait.ts:22-105` shows the supported wait outcomes: queued `pending`, restored `ok`, and bounded local `timeout`; a wait timeout does not invoke remote cancellation.
- `packages/gateway-protocol/src/schema/logs-chat.ts:403-445` defines `ChatSendParamsSchema`: `sessionKey`, `message`, and `idempotencyKey` are required.
- `packages/gateway-protocol/src/schema/logs-chat.ts:455-467` defines `ChatAbortParamsSchema`: `sessionKey` is required, `runId` is optional, and `sessionId` is the optional physical-session fence.
- `packages/gateway-protocol/src/schema/sessions.ts:350-367` defines `SessionsAbortParamsSchema`: `key` and `runId` are optional, with `agentId`, `clearQueued`, and presentation-only `userInitiated` controls.
- `packages/gateway-protocol/src/schema/sessions.ts:293-304` defines the `sessions.create` result: `ok: true` and `key` are required; `sessionId`, `runId`, and `runError` are optional.

The pinned server result shapes are enforced without private imports:

- `src/gateway/server-methods/chat-abort-handler.ts:439-451,691-693` returns `chat.abort` success as `{ok:true, aborted, runIds}`. For an exact active run the run ID must be present in the returned `runIds` collection.
- `src/gateway/server-methods/sessions-abort.ts:69-75,590-603` projects `sessions.abort` success as `{ok:true, abortedRunId, status}`, with `status` equal to `aborted` only when the requested run was actually accepted for cancellation; `no-active-run` is not cancellation evidence.

## Event, identity, and lifecycle contracts

- `packages/gateway-protocol/src/schema/logs-chat.ts:510-550` defines the public chat event base and delta/final schemas. Every chat event carries the exact `runId`, `sessionKey`, and monotonic protocol `seq`; delta events carry `deltaText` and optional `replace`.
- `packages/gateway-protocol/src/schema/logs-chat.ts:552-567` defines the aborted terminal event. `localModelMayStillBeFinishing` is explicitly a local-model observation and is not evidence that backend provider work or spending has stopped.
- `src/gateway/chat-abort.ts:376-404,456-499,510-584` captures the exact run, requests cancellation through the registered source/controller, publishes the correlated `chat` aborted event, and records a cancelled terminal outcome. A missing or mismatched active source returns `aborted: false`.
- `src/gateway/server-methods/chat-abort-exact-run.ts:21-119` preserves the exact captured source identity across asynchronous cancellation and routes the cancellation to `abortChatRunById`; this is the run-level scope boundary.
- `src/gateway/server-methods/chat-abort-handler.ts:601-691` waits for cancellation acknowledgment/terminal persistence before returning the exact-run result. A response alone is therefore insufficient evidence for the harness.
- `src/gateway/server-methods/sessions-abort.ts:81-164,229-300,510-603` resolves and fences the session/run target, delegates to the same chat-abort lifecycle, and returns the session-level projection. `sessions.abort` may target a whole session when `runId` is omitted; the harness supplies an exact run ID and checks the second owned session remains active.
- `src/gateway/chat-abort.ts:238-251` registers the run's abort controller against the session-controller input; the forwarding controller owns no independent cancellation state. `src/gateway/chat-abort-lifecycle-internal.ts:88-118` separates cancellation acknowledgment and terminal persistence from controller removal.
- `src/agents/embedded-agent-runner/abort.ts:3-15` only classifies an embedded runner exception as an abort. It does not provide a public proof that a provider request was terminated.

## Harness consequences

The X01-08 operation therefore records separate facts for accepted run, active delayed-provider barrier, local `agent.wait` outcome, remote abort acknowledgment, correlated Gateway aborted terminal, session-scope negative control, and provider state after Gateway cancellation. It never promotes a local wait timeout, an ordinary final response, an `aborted` event, or a request parameter into proof of provider termination. Delayed provider responses are explicitly released during cleanup; provider liability remains unresolved for the later Hard Budget Validation Gate.
