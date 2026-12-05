# EXP-01 X01-07 — pinned upstream contract record

This record is based on OpenClaw commit
[`6ea542fd97e2876aa4c871ccc494ed5419a03c5c`](https://github.com/openclaw/openclaw/commit/6ea542fd97e2876aa4c871ccc494ed5419a03c5c).
It records the public Gateway and provider contracts used by the static X01-07
harness. No Gateway, Docker, provider, or inference execution was performed on
Ubuntu.

## Session creation

- [`packages/gateway-protocol/src/schema/sessions-create.ts#L22-L24`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/gateway-protocol/src/schema/sessions-create.ts#L22-L24)
  defines `SessionsCreateParamsSchema` with optional non-empty `key` and
  `idempotencyKey`; the public schema also permits an initial `message`, but
  this harness uses a separate `chat.send` so the execution run is observable.
- [`packages/gateway-protocol/src/schema/sessions.ts#L293-L304`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/gateway-protocol/src/schema/sessions.ts#L293-L304)
  defines `SessionsCreateResultSchema`: successful creation returns `ok: true`
  and a non-empty `key`; `sessionId`, `runId`, `runStarted`, and `runError` are
  optional projections. The harness requires the returned key and records an
  optional returned `sessionId` for later history correlation.
- [`src/gateway/server-methods/sessions-create.ts#L654-L704`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server-methods/sessions-create.ts#L654-L704)
  shows the handler's successful response projection and includes the created
  session entry's `sessionId`; initial-turn results are merged only when the
  creation actually started a turn.

## `chat.send`, run identity, and idempotency

- [`packages/gateway-protocol/src/schema/logs-chat.ts#L404-L466`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/gateway-protocol/src/schema/logs-chat.ts#L404-L466)
  defines `ChatSendParamsSchema`. `sessionKey`, `message`, and a non-empty
  `idempotencyKey` are required; `sessionId`, timeout, thinking, queue, and
  delivery fields are optional public parameters.
- [`src/gateway/server-methods/chat-send-request.ts#L121-L137`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server-methods/chat-send-request.ts#L121-L137)
  validates the public request before normalization. Parameter validation is a
  separate failure class from authorization or provider failure.
- [`src/gateway/server-methods/chat-send-admission.ts#L554-L555`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server-methods/chat-send-admission.ts#L554-L555)
  projects the accepted run identity as `{ runId: clientRunId, status:
  "in_flight" }`; the same run identity is used by admission, abort, and chat
  event correlation.
- [`src/gateway/server-methods/chat-send-admission.ts#L534-L554`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server-methods/chat-send-admission.ts#L534-L554)
  stores the dedupe identity before dispatch and replays an in-flight response
  with the original `runId` for a duplicate. [`src/gateway/server-methods/chat-send-admission.ts#L554-L574`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server-methods/chat-send-admission.ts#L554-L574)
  covers cached in-flight responses during supersession/restart paths. The
  harness therefore requires a duplicate response with the original run ID and
  zero additional physical provider requests.
- [`src/gateway/server-methods/session-create-idempotency.ts#L37-L133`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server-methods/session-create-idempotency.ts#L37-L133)
  separately scopes `sessions.create` idempotency to the authenticated owner,
  compares the full request identity and effective authorization, and marks a
  replay response as cached. This does not replace the distinct `chat.send`
  run-id check.

## Chat stream events and terminal states

- [`packages/gateway-protocol/src/schema/logs-chat.ts#L477-L489`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/gateway-protocol/src/schema/logs-chat.ts#L477-L489)
  defines the shared chat event identity: non-empty `runId`, non-empty
  `sessionKey`, optional `agentId`, and sequence number `seq`.
- [`packages/gateway-protocol/src/schema/logs-chat.ts#L533-L543`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/gateway-protocol/src/schema/logs-chat.ts#L533-L543)
  defines `ChatDeltaEventSchema` with `state: "delta"`, required string
  `deltaText`, and optional complete-message projection.
- [`packages/gateway-protocol/src/schema/logs-chat.ts#L543-L562`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/gateway-protocol/src/schema/logs-chat.ts#L543-L562)
  defines successful `final` and cancellation `aborted` terminal events.
- [`packages/gateway-protocol/src/schema/logs-chat.ts#L613-L631`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/gateway-protocol/src/schema/logs-chat.ts#L613-L631)
  defines failed `error` events and the public `ChatEventSchema` union. The
  harness treats `final` as success, `error` as failure, `aborted` as
  cancellation, and a missing terminal event as unknown; neither an ordinary
  response nor a user-message marker is sufficient.

## `chat.history` and correlation

- [`packages/gateway-protocol/src/schema/logs-chat.ts#L40-L72`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/gateway-protocol/src/schema/logs-chat.ts#L40-L72)
  defines bounded `ChatHistoryParamsSchema` with required `sessionKey` and
  optional `sessionId`, limit, cursor, and byte/character bounds.
- [`src/gateway/server-methods/chat-history-handler.ts#L605-L618`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server-methods/chat-history-handler.ts#L605-L618)
  returns the requested top-level `sessionKey`, resolved `sessionId`, and
  bounded `messages` projection. X01-07 checks that envelope and then requires
  an assistant-role message containing the unique provider-derived marker;
  user-only history cannot pass.

## Provider configuration and streaming transport

- [`docs/gateway/config-tools/custom-providers.md#L10-L40`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/docs/gateway/config-tools/custom-providers.md#L10-L40)
  documents `models.providers.<id>` with an exact `baseUrl`, `api:
  "openai-completions"`, `auth`, and bounded model metadata. The experiment's
  loopback provider uses this public configuration shape and no external route.
- [`packages/ai/src/transports/provider-transport-stream.ts#L11-L23`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/ai/src/transports/provider-transport-stream.ts#L11-L23)
  maps public `openai-completions` to the OpenClaw managed transport factory.
- [`packages/ai/src/transports/openai-completions-transport.ts#L223-L255`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/ai/src/transports/openai-completions-transport.ts#L223-L255)
  constructs the OpenAI-compatible streaming request path, while
  [`packages/ai/src/transports/openai-completions-transport.ts#L415-L470`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/ai/src/transports/openai-completions-transport.ts#L415-L470)
  sends `client.chat.completions.create`, observes provider acceptance, and
  consumes the returned stream.
- [`packages/ai/src/transports/openai-completions-stream.ts#L132-L168`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/ai/src/transports/openai-completions-stream.ts#L132-L168)
  reduces streamed completion chunks into assistant output events. The
  harness's physical barrier is the bounded loopback HTTP request observation,
  not the `chat.send` acceptance response or a local synthetic transcript.

## Harness limitations and acceptance boundary

- The static adapter now waits for a causal provider-request barrier before the
  first accounting snapshot, binds provider records and output markers to the
  active message, and checks duplicate deltas, exact run/session identities,
  terminal state, top-level history identity, and terminal/history text
  consistency.
- Adversarial deterministic fixtures cover delayed dispatch, duplicate
  dispatch, wrong run/session identities, missing accounting, user-only history,
  terminal error/abort/unknown outcomes, and inconsistent streamed/persisted
  assistant output. These fixtures validate rejection logic only; they are not
  Gateway or provider evidence.
- The dependency-based Gateway suite remains BLOCKED on Ubuntu when the pinned
  packages are not installed. X01-07 remains `NOT_RUN`; this file records the
  contract and harness preparation, not runtime completion or budget-gate
  closure.
