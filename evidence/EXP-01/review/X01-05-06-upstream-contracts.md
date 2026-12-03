# EXP-01 X01-05/X01-06 — pinned upstream contract record

This record is based on OpenClaw commit
[`6ea542fd97e2876aa4c871ccc494ed5419a03c5c`](https://github.com/openclaw/openclaw/commit/6ea542fd97e2876aa4c871ccc494ed5419a03c5c),
not the repository's Ubuntu dependency state. It records the public contracts used by the
X01-05 and X01-06 harness preparation. No Gateway execution is claimed here.

## Authentication and challenge handling

- [`src/gateway/server/connection.ts#L325-L333`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server/connection.ts#L325-L333)
  creates a per-connection `connectNonce` and emits the public `connect.challenge` event before
  the connect frame is accepted.
- [`src/gateway/server/ws-connection/message-handler.ts#L467-L482`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server/ws-connection/message-handler.ts#L467-L482)
  validates the connect frame, calls `authenticateGatewayConnect`, then
  `authorizeGatewayConnectDevice`, and only then attaches the authenticated session.
- [`src/gateway/server/ws-connection/connect-auth.ts#L344-L461`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server/ws-connection/connect-auth.ts#L344-L461)
  verifies the derived device identity, signature freshness, nonce equality, payload version,
  and public key before resolving bootstrap/device-token authentication. The exact public detail
  mappings are `DEVICE_AUTH_SIGNATURE_INVALID` for signature verification failure and
  `DEVICE_AUTH_NONCE_MISMATCH` for a signature bound to a prior challenge.
- [`packages/gateway-client/src/device-auth.ts#L20-L74`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/gateway-client/src/device-auth.ts#L20-L74)
  defines the signed v2/v3 payload. The current client uses the v3 form, which includes normalized
  platform and device-family metadata. The replay adapter therefore returns the first signature
  only after a second, distinct challenge payload is observed.

## Bootstrap, shared Gateway, and device tokens

- [`packages/gateway-client/src/connect-auth.ts#L21-L105`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/gateway-client/src/connect-auth.ts#L21-L105)
  distinguishes `token`, `bootstrapToken`, and `deviceToken`. `preferBootstrapToken` selects the
  bootstrap credential and sets it as the signature token; it is not equivalent to the shared
  Gateway token.
- [`src/gateway/server/ws-connection/auth-context.ts#L42-L271`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server/ws-connection/auth-context.ts#L42-L271)
  verifies a bootstrap candidate first, then an explicit device-token candidate. An invalid
  bootstrap candidate is mapped to `bootstrap_token_invalid`; an invalid explicit device token is
  mapped to `device_token_mismatch`.
- [`packages/gateway-protocol/src/connect-error-details.ts#L83-L225`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/gateway-protocol/src/connect-error-details.ts#L83-L225)
  maps those reasons to the exact public codes `AUTH_BOOTSTRAP_TOKEN_INVALID`,
  `AUTH_DEVICE_TOKEN_MISMATCH`, `DEVICE_AUTH_NONCE_MISMATCH`, and
  `DEVICE_AUTH_SIGNATURE_INVALID`. The harness does not widen these cases to generic
  `AUTH_UNAUTHORIZED` or transport outcomes.

## Pairing and revocation

- [`src/gateway/server/ws-connection/connect-device-pairing.ts#L186-L354`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server/ws-connection/connect-device-pairing.ts#L186-L354)
  implements `requirePairing`, `requestDevicePairing`, and supported approval paths. A pending
  pairing is not treated as authentication success; the SDK must reconnect and produce an
  authenticated hello after the exact request is approved.
- [`packages/gateway-protocol/src/schema/devices.ts#L7-L62`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/gateway-protocol/src/schema/devices.ts#L7-L62)
  defines closed public schemas for `device.pair.list`, `device.pair.approve`, and
  `device.token.revoke` (`{ deviceId, role }`).
- [`src/gateway/methods/core-descriptors.ts#L275-L281`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/methods/core-descriptors.ts#L275-L281)
  advertises the device pairing and token methods under `operator.pairing`; `config.get` is
  `operator.read` and `config.patch` is `operator.admin` at
  [`#L46-L49`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/methods/core-descriptors.ts#L46-L49).
- [`src/gateway/server-methods/devices.ts#L167-L307`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server-methods/devices.ts#L167-L307)
  validates and executes `device.token.revoke`, applies device-management authorization, returns
  `{ deviceId, role, revokedAtMs }`, invalidates matching clients, and disconnects them.
  [`#L424-L464`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server-methods/devices.ts#L424-L464)
  provides the public pairing list/approval handlers; [`#L663-L664`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server-methods/devices.ts#L663-L664)
  registers the token handlers.

## RPC authorization and error separation

- [`src/gateway/method-scopes.ts#L130-L220`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/method-scopes.ts#L130-L220)
  resolves least-privilege scopes from the canonical method policy; unclassified methods are
  default-deny.
- [`src/gateway/server-methods/method-authorization.ts#L31-L107`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/src/gateway/server-methods/method-authorization.ts#L31-L107)
  applies effective authenticated role/scopes and returns `FORBIDDEN`/missing-scope errors before
  dispatch. Parameter validation remains a separate handler contract and is expected to return
  `INVALID_REQUEST`.
- [`packages/gateway-protocol/src/schema/config.ts#L31-L47`](https://github.com/openclaw/openclaw/blob/6ea542fd97e2876aa4c871ccc494ed5419a03c5c/packages/gateway-protocol/src/schema/config.ts#L31-L47)
  defines `config.patch` as a closed public payload with a non-empty `raw` string, optional
  `baseHash`, restart delivery fields, bounded `replacePaths`, and optional `response: "summary"`.
  The X01-06 forbidden mutation probe therefore uses a schema-valid, loopback-preserving raw
  patch; `{}` is not an acceptable request shape for an authorization-denial observation.
- X01-06 requires contract-valid positive responses for both authenticated identities, plus the
  RPC audit showing the denied method did not dispatch and an independent public `config.get`
  snapshot with an unchanged sanitized digest. A zero provider count or a merely truthy response
  alone is not accepted as proof of reachability or no mutation.
