import { randomUUID } from 'node:crypto';
import { isHealthReadyResponse } from './auth-state-machine.mjs';

/**
 * Public v4 Gateway operation contracts used by Checkpoint B.
 *
 * This module is runtime-neutral. The runtime supplies public
 * GatewayClient request/event callbacks and bounded mock-provider
 * observations. No OpenClaw module or private RPC is imported here.
 */

export const CHECKPOINT_B_METHODS = Object.freeze({
  health: 'health',
  agentsList: 'agents.list',
  sessionsList: 'sessions.list',
  sessionsSubscribe: 'sessions.subscribe',
  sessionsMessagesSubscribe: 'sessions.messages.subscribe',
  sessionsMessagesUnsubscribe: 'sessions.messages.unsubscribe',
  modelsList: 'models.list',
  configGet: 'config.get',
  configPatch: 'config.patch',
  devicePairList: 'device.pair.list',
  devicePairApprove: 'device.pair.approve',
  deviceTokenRevoke: 'device.token.revoke',
  sessionsCreate: 'sessions.create',
  chatSend: 'chat.send',
  chatHistory: 'chat.history',
  chatAbort: 'chat.abort',
  agent: 'agent',
  agentWait: 'agent.wait',
  sessionsAbort: 'sessions.abort',
});

export const CHECKPOINT_B_LIMITS = Object.freeze({
  rpcMs: 15_000,
  runMs: 60_000,
  maxMockRequests: 10,
  maxCapturedEvents: 256,
  maxCapturedEvidenceBytes: 128 * 1024,
});

const TERMINAL_CHAT_STATES = new Set(['final', 'aborted', 'error']);
const PROVIDER_FAILURE_TERMINAL_CHAT_STATES = new Set(['aborted', 'error']);
const AGENT_WAIT_STATES = new Set(['pending', 'ok', 'timeout', 'error']);
const AUTH_EXPECTED_CODES = Object.freeze({
  'invalid-bootstrap': new Set(['AUTH_BOOTSTRAP_TOKEN_INVALID']),
  'incompatible-protocol': new Set(['PROTOCOL_MISMATCH']),
  'invalid-signature': new Set(['DEVICE_AUTH_SIGNATURE_INVALID']),
  // The pinned Gateway may classify a genuinely stale signature as either a
  // nonce mismatch or an invalid signature. Both are rejection outcomes; the
  // replay-specific acceptance gate still requires two distinct handshakes and
  // explicit stale-signature use.
  'challenge-replay': new Set(['DEVICE_AUTH_NONCE_MISMATCH', 'DEVICE_AUTH_SIGNATURE_INVALID']),
  'unpaired-device': new Set(['PAIRING_REQUIRED']),
  'revoked-device': new Set(['AUTH_DEVICE_TOKEN_MISMATCH']),
});
const DENIAL_CODES = Object.freeze({
  forbidden: new Set(['FORBIDDEN']),
  malformed: new Set(['INVALID_REQUEST']),
});

// ConfigPatchParamsSchema requires a non-empty raw config patch. The selected
// field is a harmless, observable Control UI preference in the disposable
// profile; the value is chosen from config.get so the request is not a no-op.
const X0106_DISPOSABLE_CONFIG_PATH = 'gateway.controlUi.communityInvite';

function buildX0106ForbiddenConfigPatch(configState, caseId) {
  if (configState?.configPathPresent !== true || !readString(configState?.baseHash)) {
    throw new ProviderEvidenceError(`${caseId}: config.get did not provide the disposable path and projected baseHash required by config.patch`);
  }
  const currentValue = configState.configPathValue;
  const nextValue = currentValue === null ? false : !currentValue;
  return {
    raw: JSON.stringify({ gateway: { controlUi: { communityInvite: nextValue } } }),
    baseHash: configState.baseHash,
    response: 'summary',
  };
}

export class UnsupportedPublicMethodError extends Error {
  constructor(caseId, method) {
    super(`${caseId}: advertised public method is unavailable: ${method}`);
    this.name = 'UnsupportedPublicMethodError';
    this.caseId = caseId;
    this.method = method;
  }
}

export class ProviderEvidenceError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'ProviderEvidenceError';
    Object.assign(this, details);
  }
}

function asRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? value : null;
}

function readString(value) {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function readRunId(value) {
  const record = asRecord(value);
  const metadata = asRecord(record?.__openclaw);
  const messageMetadata = asRecord(asRecord(record?.message)?.__openclaw);
  return readString(record?.runId)
    ?? readString(record?.id)
    ?? readString(asRecord(record?.run)?.runId)
    ?? readString(metadata?.runId)
    ?? readString(messageMetadata?.runId)
    ?? null;
}

function readSessionKey(value) {
  const record = asRecord(value);
  return readString(record?.sessionKey)
    ?? readString(record?.key)
    ?? readString(asRecord(record?.session)?.key)
    ?? null;
}

function readSessionId(value) {
  const record = asRecord(value);
  return readString(record?.sessionId)
    ?? readString(asRecord(record?.session)?.sessionId)
    ?? null;
}

function readAgentIds(value) {
  const record = asRecord(value);
  const ids = Array.isArray(record?.agents)
    ? record.agents.map((agent) => readString(asRecord(agent)?.id)).filter(Boolean)
    : [];
  const defaultId = readString(record?.defaultId);
  return [...new Set([defaultId, ...ids].filter(Boolean))];
}

/**
 * OpenClaw 2026.11.10 canonicalizes an unqualified session key to
 * agent:<resolved-agent-id>:<key>. The installed session-store-key
 * implementation preserves opaque key text; this is intentionally narrower
 * than accepting any returned key so the X01-06 positive control remains
 * identity-bound.
 */
function canonicalSessionKeyForAgent(agentId, requestedKey) {
  const normalizedAgentId = readString(agentId)?.trim().toLowerCase();
  const normalizedKey = readString(requestedKey)?.trim().toLowerCase();
  if (!normalizedAgentId || !normalizedKey || !/^[a-z0-9][a-z0-9_-]*$/u.test(normalizedAgentId)) return null;
  const loweredKey = normalizedKey;
  if (loweredKey === 'global' || loweredKey === 'unknown') return loweredKey;
  if (normalizedKey.startsWith('agent:')) return normalizedKey;
  return `agent:${normalizedAgentId}:${normalizedKey}`;
}

function verifiedSessionKeyMapping({ agentId, requestedKey, returnedKey }) {
  const canonicalKey = canonicalSessionKeyForAgent(agentId, requestedKey);
  return canonicalKey !== null && returnedKey === canonicalKey
    ? { valid: true, canonicalKey }
    : { valid: false, canonicalKey };
}

function readMessageSessionKey(value) {
  const record = asRecord(value);
  const metadata = asRecord(record?.__openclaw);
  const messageMetadata = asRecord(asRecord(record?.message)?.__openclaw);
  return readSessionKey(record)
    ?? readString(metadata?.sessionKey)
    ?? readString(messageMetadata?.sessionKey)
    ?? null;
}

function errorObservation(error) {
  const record = asRecord(error);
  const details = asRecord(record?.details);
  return {
    name: readString(error?.name) ?? 'Error',
    code: readString(record?.code) ?? readString(details?.code),
    message: String(error?.message ?? error).slice(0, 240),
  };
}

function normalizeMethods(value) {
  const methods = Array.isArray(value)
    ? value
    : Array.isArray(value?.features?.methods)
      ? value.features.methods
      : [];
  return new Set(methods.filter((method) => typeof method === 'string' && method.length > 0));
}

function requireMethod(methods, caseId, method) {
  if (!methods.has(method)) throw new UnsupportedPublicMethodError(caseId, method);
}

function result(status, details = {}) {
  return { status, ...details };
}

function withTimeout(promise, timeoutMs, label) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} exceeded ${timeoutMs}ms`)), timeoutMs);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function authoritySnapshot(value) {
  const record = asRecord(value);
  const normalized = Array.isArray(record?.scopes)
    ? record.scopes.map((scope) => typeof scope === 'string' ? scope : null)
    : null;
  const scopes = normalized && normalized.every((scope) => scope !== null)
    ? normalized.slice().sort()
    : null;
  const valid = scopes !== null && new Set(scopes).size === scopes.length && scopes.every((scope) => scope.length > 0 && scope.trim() === scope);
  return { role: readString(record?.role), scopes: valid ? scopes : null };
}

function isExpectedLeastPrivilegeAuthority(value) {
  const authority = authoritySnapshot(value);
  return authority.role === 'operator'
    && Array.isArray(authority.scopes)
    && authority.scopes.join(',') === 'operator.read,operator.write';
}

function isEffectiveAdminAuthority(value) {
  const authority = authoritySnapshot(value);
  return authority.role === 'operator'
    && Array.isArray(authority.scopes)
    && authority.scopes.includes('operator.admin');
}

function isPositiveReadResponse(method, response) {
  const record = asRecord(response);
  if (!record || record.ok === false) return false;
  if (method === CHECKPOINT_B_METHODS.health) return isHealthReadyResponse(response);
  if (method === CHECKPOINT_B_METHODS.agentsList) return readAgentIds(record).length > 0;
  if (method === CHECKPOINT_B_METHODS.sessionsList) return Array.isArray(record.sessions);
  if (method === CHECKPOINT_B_METHODS.modelsList) return Array.isArray(record.models);
  return true;
}

function sessionListRows(response) {
  const record = asRecord(response);
  return Array.isArray(record?.sessions) ? record.sessions.map(asRecord).filter(Boolean) : [];
}

function sessionListRow(response, sessionKey, sessionId = null) {
  return sessionListRows(response).find((row) => row.key === sessionKey && (!sessionId || row.sessionId === sessionId)) ?? null;
}

function hasNumericRequestCount(snapshot) {
  return Number.isSafeInteger(snapshot?.requestCount) && snapshot.requestCount >= 0;
}

async function providerSnapshot(adapter, caseId) {
  if (typeof adapter.providerSnapshot !== 'function') {
    throw new ProviderEvidenceError(`${caseId}: provider accounting callback is not configured`);
  }
  const snapshot = await adapter.providerSnapshot();
  if (!hasNumericRequestCount(snapshot)) throw new ProviderEvidenceError(`${caseId}: provider request counter is missing or invalid`);
  if (snapshot.requestCount > adapter.maxMockRequests || snapshot.capExceeded === true) {
    throw new ProviderEvidenceError(`${caseId}: approved physical mock-provider request cap exceeded`, { capExceeded: true });
  }
  return snapshot;
}

function providerDelta(before, after, caseId) {
  if (!hasNumericRequestCount(before) || !hasNumericRequestCount(after)) throw new ProviderEvidenceError(`${caseId}: provider accounting is incomplete`);
  const delta = after.requestCount - before.requestCount;
  if (delta < 0) throw new ProviderEvidenceError(`${caseId}: provider counter moved backwards`);
  return delta;
}

function validateProviderRecord(record, { caseId, correlationToken, assistantMarker } = {}) {
  if (!record || record.method !== 'POST' || !String(record.url ?? '').endsWith('/chat/completions')) {
    throw new ProviderEvidenceError(`${caseId}: barrier did not identify an actual mock-provider chat request`);
  }
  if (record.messageMarker !== true || record.correlationToken !== correlationToken) {
    throw new ProviderEvidenceError(`${caseId}: provider request correlation did not match the active run`);
  }
  if (assistantMarker && record.expectedAssistantMarker !== assistantMarker) {
    throw new ProviderEvidenceError(`${caseId}: provider record is not bound to the expected assistant marker`);
  }
  return record;
}

async function waitForProvider(adapter, caseId, predicate, correlationToken, { runId = null, sessionKey = null } = {}) {
  if (typeof adapter.waitForProviderRequest !== 'function') throw new ProviderEvidenceError(`${caseId}: per-run provider barrier callback is not configured`);
  const providerAbort = new AbortController();
  const providerPromise = Promise.resolve()
    .then(() => adapter.waitForProviderRequest(predicate, CHECKPOINT_B_LIMITS.runMs, { caseId, correlationToken, signal: providerAbort.signal }))
    .then((record) => ({ kind: 'provider', record }))
    .catch((error) => ({ kind: 'provider-error', error }));
  const terminalPromise = typeof adapter.waitForEvent === 'function' && readString(runId) && readString(sessionKey)
    ? Promise.resolve()
      .then(() => adapter.waitForEvent((event) => event?.event === 'chat'
        && event?.payload?.runId === runId
        && event?.payload?.sessionKey === sessionKey
        && PROVIDER_FAILURE_TERMINAL_CHAT_STATES.has(event?.payload?.state), CHECKPOINT_B_LIMITS.runMs, { signal: providerAbort.signal }))
      .then((event) => ({ kind: 'terminal', event }))
      .catch(() => ({ kind: 'terminal-timeout' }))
    : Promise.resolve({ kind: 'terminal-unavailable' });
  const winner = await Promise.race([providerPromise, terminalPromise]);
  if (winner.kind === 'terminal') {
    providerAbort.abort();
    const terminalState = readString(winner.event?.payload?.state);
    throw new ProviderEvidenceError(`${caseId}: correlated terminal ${terminalState ?? 'unknown'} observed before physical provider request`, {
      terminalEvent: winner.event,
      terminalState,
      providerBarrierOutcome: 'TERMINAL_EVIDENCE_OBSERVED',
    });
  }
  if (winner.kind === 'provider') {
    providerAbort.abort();
    return validateProviderRecord(winner.record, { caseId, correlationToken });
  }
  const providerResult = await providerPromise;
  if (providerResult.kind === 'provider') {
    providerAbort.abort();
    return validateProviderRecord(providerResult.record, { caseId, correlationToken });
  }
  providerAbort.abort();
  if (providerResult.error instanceof ProviderEvidenceError) throw providerResult.error;
  throw new ProviderEvidenceError(`${caseId}: provider barrier ended without provider or authoritative terminal evidence`, {
    cause: errorObservation(providerResult.error),
    providerBarrierOutcome: 'UNKNOWN_NO_TERMINAL_EVIDENCE',
  });
}

function textFromContent(value) {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map((entry) => textFromContent(entry)).join('');
  const record = asRecord(value);
  if (!record) return '';
  return textFromContent(record.text ?? record.content ?? record.deltaText ?? record.message ?? '');
}

function eventText(event) {
  const payload = asRecord(event?.payload) ?? event;
  return textFromContent(payload?.deltaText ?? payload?.message ?? payload?.content ?? '');
}

function assistantHistoryMatch(history, { runId, sessionKey, assistantMarker }) {
  const record = asRecord(history);
  const messages = Array.isArray(history)
    ? history
    : Array.isArray(record?.messages)
      ? record.messages
      : Array.isArray(record?.history)
        ? record.history
        : [];
  return messages.find((message) => {
    const item = asRecord(message);
    const role = item?.role ?? asRecord(item?.message)?.role;
    const text = textFromContent(item?.content ?? item?.message ?? item?.text);
    const itemRunId = readRunId(item) ?? readRunId(item?.message);
    const itemSessionKey = readSessionKey(item) ?? readSessionKey(item?.message);
    return role === 'assistant'
      && text.includes(assistantMarker)
      && (!itemRunId || itemRunId === runId)
      && (!itemSessionKey || itemSessionKey === sessionKey);
  }) ?? null;
}

function exactAssistantHistoryMatch(history, { runId, sessionKey, sessionId, assistantMarker }) {
  const record = asRecord(history);
  if (!record || record.sessionKey !== sessionKey || (sessionId && record.sessionId !== sessionId)) {
    return null;
  }
  const messages = Array.isArray(record.messages) ? record.messages : [];
  return messages.find((message) => {
    const item = asRecord(message);
    const role = item?.role ?? asRecord(item?.message)?.role;
    const text = textFromContent(item?.content ?? item?.message ?? item?.text);
    const itemRunId = readRunId(item) ?? readRunId(item?.message);
    const itemSessionKey = readMessageSessionKey(item) ?? readMessageSessionKey(item?.message);
    return role === 'assistant'
      && itemRunId === runId
      && (!itemSessionKey || itemSessionKey === sessionKey)
      && text.includes(assistantMarker);
  }) ?? null;
}

function exactSessionRunStatus(value, { sessionKey, sessionId, runId }) {
  const record = asRecord(value);
  const sessions = Array.isArray(record?.sessions) ? record.sessions : [];
  return sessions.find((candidate) => {
    const row = asRecord(candidate);
    if (!row || row.key !== sessionKey || (sessionId && row.sessionId !== sessionId)) return false;
    const runIds = [
      ...(Array.isArray(row.runIds) ? row.runIds : []),
      ...(Array.isArray(row.activeRunIds) ? row.activeRunIds : []),
      ...(readString(row.runId) ? [row.runId] : []),
      ...(readString(row.lifecycleRunId) ? [row.lifecycleRunId] : []),
    ];
    return runIds.includes(runId);
  }) ?? null;
}

function sessionRunIsActive(statusRow, runId) {
  const row = asRecord(statusRow);
  if (!row || !readString(runId)) return false;
  if (Array.isArray(row.activeRunIds) && row.activeRunIds.includes(runId)) return true;
  return row.hasActiveRun === true && (
    row.runId === runId
    || row.lifecycleRunId === runId
    || (Array.isArray(row.runIds) && row.runIds.includes(runId))
  );
}

function authorityMatches(expected, observed) {
  const expectedSnapshot = authoritySnapshot(expected);
  const observedSnapshot = authoritySnapshot(observed);
  return expectedSnapshot.role === observedSnapshot.role
    && Array.isArray(expectedSnapshot.scopes)
    && Array.isArray(observedSnapshot.scopes)
    && expectedSnapshot.scopes.join(',') === observedSnapshot.scopes.join(',');
}

function providerStateForToken(snapshot, correlationToken) {
  const record = asRecord(snapshot);
  const states = Array.isArray(record?.requestStates) ? record.requestStates : [];
  return states.find((entry) => asRecord(entry)?.correlationToken === correlationToken) ?? null;
}

function requireProviderState(snapshot, caseId, correlationToken, { inFlight = null, phase = 'provider' } = {}) {
  const record = asRecord(snapshot);
  if (!Array.isArray(record?.activeCorrelationTokens) || !Array.isArray(record?.ownedCorrelationTokens)) {
    throw new ProviderEvidenceError(`${caseId}: ${phase} provider state omitted bounded ownership and active-token evidence`);
  }
  const state = asRecord(providerStateForToken(record, correlationToken));
  if (!state || state.correlationToken !== correlationToken || state.owned !== true) {
    throw new ProviderEvidenceError(`${caseId}: ${phase} provider state was not causally bound to the requested correlation token`);
  }
  if (inFlight !== null && state.inFlight !== inFlight) {
    throw new ProviderEvidenceError(`${caseId}: ${phase} provider in-flight state did not match the required barrier`);
  }
  if (inFlight === true && (state.requestCompleted !== true || !['open', 'request-complete'].includes(state.requestConnectionState) || state.responseState !== 'pending' || state.responseCompleted === true)) {
    throw new ProviderEvidenceError(`${caseId}: ${phase} provider HTTP request was not proven owned and pending at the causal barrier`);
  }
  return state;
}

function summarizeEvent(event) {
  const payload = asRecord(event?.payload);
  return event ? {
    event: readString(event.event),
    state: readString(payload?.state),
    runId: readString(payload?.runId),
    sessionKey: readString(payload?.sessionKey),
    seq: Number.isSafeInteger(payload?.seq) ? payload.seq : null,
    replace: payload?.replace === true,
    textBytes: Buffer.byteLength(eventText(event), 'utf8'),
  } : null;
}

function readBoundedEvents(adapter, caseId) {
  if (typeof adapter.readEvents !== 'function') {
    throw new ProviderEvidenceError(`${caseId}: bounded public Gateway event collector is not configured`);
  }
  const events = adapter.readEvents();
  if (!Array.isArray(events) || events.length > CHECKPOINT_B_LIMITS.maxCapturedEvents) {
    throw new ProviderEvidenceError(`${caseId}: bounded public Gateway event evidence is incomplete`);
  }
  return events;
}

function reconstructAssistantOutput(events, { caseId, runId, sessionKey } = {}) {
  const related = events.filter((event) => {
    const payload = asRecord(event?.payload);
    return event?.event === 'chat'
      && payload?.runId === runId
      && payload?.sessionKey === sessionKey;
  });
  if (related.length === 0) throw new ProviderEvidenceError(`${caseId}: no correlated chat events were retained`);
  let previousSeq = -1;
  let output = '';
  const deltas = [];
  for (const event of related) {
    const payload = asRecord(event.payload);
    if (!Number.isSafeInteger(payload?.seq) || payload.seq < 0 || payload.seq <= previousSeq) {
      throw new ProviderEvidenceError(`${caseId}: correlated chat event sequence is missing or not strictly increasing`);
    }
    previousSeq = payload.seq;
    if (payload.state !== 'delta') continue;
    const deltaText = textFromContent(payload.deltaText);
    output = payload.replace === true ? deltaText : output + deltaText;
    deltas.push({ seq: payload.seq, replace: payload.replace === true, textBytes: Buffer.byteLength(deltaText, 'utf8') });
  }
  if (deltas.length === 0) throw new ProviderEvidenceError(`${caseId}: correlated assistant delta sequence is missing`);
  return { output, eventCount: related.length, deltas };
}

function normalizeBarrierResult(value) {
  const record = asRecord(value);
  return {
    closed: record?.closed === true,
    authenticated: record?.authenticated === true,
    generationBefore: readString(record?.generationBefore),
    generationAfter: readString(record?.generationAfter) ?? readString(record?.generation),
    sameProfile: record?.sameProfile === true,
    owned: record?.owned === true,
    oldExited: record?.oldExited === true,
    newProcessTreeCaptured: record?.newProcessTreeCaptured === true,
    oldProcessTreeCaptured: record?.oldProcessTreeCaptured === true,
    oldDescendantsExited: record?.oldDescendantsExited === true,
    oldListenerClosed: record?.oldListenerClosed === true,
    boundAddressVerified: record?.boundAddressVerified === true,
    readinessVerified: record?.readinessVerified === true,
    transportClosed: record?.transportClosed === true,
    closeGeneration: readString(record?.closeGeneration),
    eventGeneration: readString(record?.eventGeneration),
    connectionAttemptId: readString(record?.connectionAttemptId),
    eventCursorBefore: Number.isSafeInteger(record?.eventCursorBefore) ? record.eventCursorBefore : null,
    eventCursor: Number.isSafeInteger(record?.eventCursor) ? record.eventCursor : null,
    staleEventsIgnored: record?.staleEventsIgnored === true,
    subscriptionGeneration: readString(record?.subscriptionGeneration),
    authority: authoritySnapshot(record?.authority),
    authLifecycle: asRecord(record?.authLifecycle),
  };
}

async function request(adapter, caseId, method, params, options) {
  requireMethod(adapter.methods, caseId, method);
  return adapter.request(method, params, options);
}

async function observeExpectedRejection(adapter, caseId, method, params, expectedCodes) {
  const before = await providerSnapshot(adapter, caseId);
  const stateBefore = await mutationStateSnapshot(adapter, caseId);
  const auditBefore = typeof adapter.rpcAuditSnapshot === 'function' ? await adapter.rpcAuditSnapshot() : null;
  try {
    const payload = await request(adapter, caseId, method, params);
    const auditAfter = typeof adapter.rpcAuditSnapshot === 'function' ? await adapter.rpcAuditSnapshot() : null;
    const after = await providerSnapshot(adapter, caseId);
    const stateAfter = await mutationStateSnapshot(adapter, caseId);
    return { rejected: false, expectedCodes: [...expectedCodes], payload: payload === undefined ? null : '<payload-present>', providerDelta: providerDelta(before, after, caseId), stateChanged: stateBefore.digest !== stateAfter.digest, effectFree: false, rpcAudit: auditAfter ?? auditBefore };
  } catch (error) {
    const auditAfter = typeof adapter.rpcAuditSnapshot === 'function' ? await adapter.rpcAuditSnapshot() : null;
    const after = await providerSnapshot(adapter, caseId);
    const stateAfter = await mutationStateSnapshot(adapter, caseId);
    const observed = errorObservation(error);
    const delta = providerDelta(before, after, caseId);
    const lastRpc = asRecord(auditAfter?.last);
    const rpcAudit = lastRpc?.method === method && lastRpc?.ok === false;
    const stateChanged = stateBefore.digest !== stateAfter.digest;
    return { rejected: true, error: observed, expectedCodes: [...expectedCodes], providerDelta: delta, stateChanged, effectFree: delta === 0 && rpcAudit && stateChanged === false, rpcAudit, transportFailure: ['ETIMEDOUT', 'ECONNRESET', 'ECONNREFUSED', 'TIMEOUT'].includes(observed.code) };
  }
}

async function mutationStateSnapshot(adapter, caseId) {
  if (typeof adapter.mutationStateSnapshot !== 'function') {
    throw new ProviderEvidenceError(`${caseId}: independent mutation-state snapshot callback is not configured`);
  }
  const snapshot = asRecord(await adapter.mutationStateSnapshot());
  if (snapshot?.complete !== true || !readString(snapshot.digest)) {
    throw new ProviderEvidenceError(`${caseId}: independent mutation-state snapshot is incomplete`);
  }
  return {
    digest: snapshot.digest,
    source: readString(snapshot.source) ?? 'unspecified',
    baseHash: readString(snapshot.baseHash),
    configPathPresent: snapshot.configPathPresent === true,
    configPathValue: typeof snapshot.configPathValue === 'boolean' ? snapshot.configPathValue : null,
  };
}

function expectedDenial(caseId, method, observation, expectedCodes) {
  const pass = observation?.rejected === true
    && observation.transportFailure !== true
    && expectedCodes.has(observation?.error?.code)
    && observation.effectFree === true
    && observation.rpcAudit === true
    && observation.providerDelta === 0;
  return result(pass ? 'PASS' : 'FAIL', { caseId, method, expected: [...expectedCodes], observation });
}

function makeWaitForEvent(adapter, caseId) {
  if (typeof adapter.waitForEvent !== 'function') throw new ProviderEvidenceError(`${caseId}: public Gateway event wait callback is not configured`);
  return adapter.waitForEvent;
}

export function createPublicOperationAdapter({
  request: requestFn,
  advertisedMethods,
  waitForEvent,
  readEvents,
  waitForProviderRequest,
  releaseDelayedProvider,
  providerStateSnapshot,
  providerSnapshot,
  mutationStateSnapshot: mutationStateSnapshotFn,
  disconnect,
  reconnect,
  restartGateway,
  connectionStateSnapshot,
  requiresLifecycleReconciliation = false,
  adminRequest,
  authority,
  authorityIdentity = null,
  adminAuthority,
  adminIdentity = null,
  ownedSessionProof = null,
  providerAssistantMarker = null,
  concurrencyLimit = null,
  maxMockRequests = CHECKPOINT_B_LIMITS.maxMockRequests,
  rpcAuditSnapshot,
  now = () => Date.now(),
} = {}) {
  if (typeof requestFn !== 'function') throw new TypeError('public Gateway request function is required');
  return {
    request: (method, params, options) => withTimeout(
      Promise.resolve().then(() => requestFn(method, params, options)),
      options?.timeoutMs ?? CHECKPOINT_B_LIMITS.runMs,
      `${method} public RPC`,
    ),
    methods: normalizeMethods(advertisedMethods),
    waitForEvent,
    readEvents,
    waitForProviderRequest,
    releaseDelayedProvider,
    providerStateSnapshot,
    providerSnapshot,
    mutationStateSnapshot: mutationStateSnapshotFn,
    disconnect,
    reconnect,
    restartGateway,
    connectionStateSnapshot,
    requiresLifecycleReconciliation,
    adminRequest,
    authority: authoritySnapshot(authority),
    authorityIdentity,
    adminAuthority: authoritySnapshot(adminAuthority),
    adminIdentity,
    identityDistinct: Boolean(authorityIdentity?.deviceId && adminIdentity?.deviceId && authorityIdentity.deviceId !== adminIdentity.deviceId),
    ownedSessionProof,
    providerAssistantMarker: readString(providerAssistantMarker),
    concurrencyLimit: Number.isSafeInteger(concurrencyLimit) && concurrencyLimit > 0 ? concurrencyLimit : null,
    maxMockRequests,
    rpcAuditSnapshot,
    now,
  };
}

export async function runX0105AuthenticationCases({ cases = {} } = {}) {
  const definitions = [
    ['invalid-bootstrap', 'invalid bootstrap authentication'],
    ['incompatible-protocol', 'incompatible protocol range'],
    ['invalid-signature', 'invalid device signature'],
    ['challenge-replay', 'replayed challenge signature'],
    ['unpaired-device', 'unpaired synthetic device'],
    ['revoked-device', 'revoked synthetic device'],
    ['synthetic-pairing', 'supported synthetic device pairing'],
  ];
  const observations = [];
  for (const [caseId, description] of definitions) {
    const execute = cases[caseId];
    if (typeof execute !== 'function') {
      observations.push(result('BLOCKED', { caseId, description, reason: 'supported public SDK authentication callback was not supplied' }));
      continue;
    }
    try {
      const observation = await execute();
      if (observation?.status === 'BLOCKED' || observation?.supported === false) {
        observations.push(result('BLOCKED', { caseId, description, observation, reason: observation.reason ?? 'flow is not supported by the pinned public contract' }));
        continue;
      }
      if (caseId === 'synthetic-pairing') {
        const authority = authoritySnapshot(observation?.effectiveAuthority);
        const pass = observation?.paired === true
          && observation?.reconnected === true
          && observation?.helloObserved === true
          && observation?.initialHelloObserved === true
          && observation?.initialConnectionClosed === true
          && observation?.issuedDeviceTokenCaptured === true
          && observation?.pairedIdentityVerified === true
          && observation?.tokenOnlyAuthenticated === true
          && observation?.connectionGenerationDistinct === true
          && observation?.sharedCredentialFallbackDisabled === true
          && authority.role === 'operator'
          && authority.scopes?.join(',') === 'operator.read,operator.write'
          && observation?.identityDistinct === true
          && observation?.applicationRpcCount === 0
          && observation?.applicationRpcUnknownCount === 0
          && observation?.unauthorizedRpcCount === 0
          && observation?.sideEffects?.rpcDispatched === false
          && observation?.providerRequestCount === 0;
        observations.push(result(pass ? 'PASS' : 'FAIL', { caseId, description, observation }));
        continue;
      }
      const code = observation?.errorCode ?? observation?.detail?.code ?? observation?.detail?.errorCode;
      const pass = observation?.rejected === true
        && AUTH_EXPECTED_CODES[caseId]?.has(code)
        && observation?.transportFailure !== true
        && observation?.timeout !== true
        && observation?.missingAdvertisement !== true
        && (caseId !== 'challenge-replay' || (observation?.challengeCount >= 2
          && observation?.distinctChallengeCount >= 2
          && observation?.distinctNonceCount >= 2
          && observation?.nonceEvidenceComplete === true
          && observation?.sameSyntheticIdentity === true
          && observation?.firstHandshake?.authenticatedHello === true
          && observation?.firstHandshake?.challengeNonceDigest
          && observation?.secondHandshake?.challengeNonceDigest
          && observation?.firstHandshake?.challengeNonceDigest !== observation?.secondHandshake?.challengeNonceDigest
          && observation?.distinctHandshakeAttemptCount >= 2
          && observation?.replayAttempted === true))
        && observation?.applicationRpcCount === 0
        && observation?.applicationRpcUnknownCount === 0
        && observation?.unauthorizedRpcCount === 0
        && observation?.providerRequestCount === 0
        && observation?.unexpectedAuthenticatedHello !== true
        && observation?.sideEffects?.rpcDispatched === false
        && observation?.sideEffects?.providerDispatched === false
        && (caseId !== 'revoked-device' || (observation?.revocationAccepted === true
          && observation?.revokedDeviceTokenCaptured === true
          && observation?.tokenOnlyPositiveControl === true
          && observation?.adminAuthorityVerified === true
          && observation?.revokedTokenReconnectAttempted === true
          && observation?.revokedTokenAuthenticated === false
          && observation?.reconnectedWithRevokedToken === true));
      observations.push(result(pass ? 'PASS' : 'FAIL', { caseId, description, observation }));
    } catch (error) {
      observations.push(result('FAIL', { caseId, description, error: errorObservation(error) }));
    }
  }
  return {
    caseId: 'X01-05',
    status: observations.some((entry) => entry.status === 'FAIL') ? 'FAIL' : observations.some((entry) => entry.status === 'BLOCKED') ? 'BLOCKED' : 'PASS',
    observations,
    complete: observations.length === definitions.length,
  };
}

export async function runX0106LeastPrivilege(adapter) {
  const caseId = 'X01-06';
  try {
    if (!isExpectedLeastPrivilegeAuthority(adapter.authority)) return result('BLOCKED', { caseId, reason: 'effective hello authority is not operator.read/operator.write', authority: adapter.authority });
    if (!adapter.adminRequest || !isEffectiveAdminAuthority(adapter.adminAuthority) || adapter.identityDistinct !== true) return result('BLOCKED', { caseId, reason: adapter.adminSetupError ?? 'separate effective operator.admin identity helper was not supplied or was not distinct', authority: adapter.authority, adminAuthority: adapter.adminAuthority });
    const adminProbe = await adapter.adminRequest(CHECKPOINT_B_METHODS.health, { probe: false });
    if (!isPositiveReadResponse(CHECKPOINT_B_METHODS.health, adminProbe)) return result('FAIL', { caseId, reason: 'admin helper did not return a contract-valid public health response', adminAuthority: adapter.adminAuthority });
    const reads = {};
    reads.health = await request(adapter, caseId, CHECKPOINT_B_METHODS.health, { probe: false });
    reads.agentsList = await request(adapter, caseId, CHECKPOINT_B_METHODS.agentsList, {});
    reads.sessionsList = await request(adapter, caseId, CHECKPOINT_B_METHODS.sessionsList, { source: 'sessions-page', rowMode: 'compact', limit: 20 });
    if (adapter.methods.has(CHECKPOINT_B_METHODS.modelsList)) reads.modelsList = await request(adapter, caseId, CHECKPOINT_B_METHODS.modelsList, {});
    const invalidRead = Object.entries(reads).find(([method, response]) => !isPositiveReadResponse(CHECKPOINT_B_METHODS[method], response));
    if (invalidRead) return result('FAIL', { caseId, reason: `least-privileged positive control returned an invalid ${invalidRead[0]} response`, positiveControls: Object.fromEntries(Object.keys(reads).map((key) => [key, isPositiveReadResponse(CHECKPOINT_B_METHODS[key], reads[key])])) });
    const agentIds = readAgentIds(reads.agentsList);
    const agentId = readString(asRecord(reads.agentsList)?.defaultId);
    if (!agentId || !agentIds.includes(agentId)) return result('FAIL', { caseId, reason: 'agents.list did not provide a usable default agent identity' });
    if (!adapter.methods.has(CHECKPOINT_B_METHODS.sessionsCreate)) return result('BLOCKED', { caseId, reason: 'supported sessions.create write positive control was not advertised' });
    if (!adapter.methods.has(CHECKPOINT_B_METHODS.configGet) || typeof adapter.mutationStateSnapshot !== 'function') return result('BLOCKED', { caseId, reason: 'independent public config.get mutation-state evidence is unavailable' });
    if (!adapter.methods.has(CHECKPOINT_B_METHODS.configPatch)) return result('BLOCKED', { caseId, reason: 'forbidden mutation method was not advertised; denial cannot be claimed' });
    const configState = await mutationStateSnapshot(adapter, caseId);
    if (!configState.baseHash || configState.configPathPresent !== true) return result('BLOCKED', { caseId, reason: 'config.get did not expose the projected baseHash and disposable config path required for the forbidden mutation probe' });

    const disposableSessionKey = `exp01-x0106-write-${randomUUID()}`;
    const sessionCreateParams = {
      key: disposableSessionKey,
      agentId,
      idempotencyKey: `exp01-x0106-write-${randomUUID()}`,
    };
    const sessionRowsBefore = sessionListRows(reads.sessionsList);
    const expectedCanonicalKey = canonicalSessionKeyForAgent(agentId, disposableSessionKey);
    if (!expectedCanonicalKey) return result('FAIL', { caseId, reason: 'requested session key could not be canonically resolved for the selected agent' });
    if (sessionRowsBefore.some((row) => row.key === expectedCanonicalKey)) return result('FAIL', { caseId, reason: 'disposable sessions.create key unexpectedly existed before the write positive control' });
    const providerBeforeWrite = await providerSnapshot(adapter, caseId);
    const createdSession = await request(adapter, caseId, CHECKPOINT_B_METHODS.sessionsCreate, sessionCreateParams);
    const providerAfterWrite = await providerSnapshot(adapter, caseId);
    const createdSessionId = readSessionId(createdSession);
    const returnedKey = readSessionKey(createdSession);
    const keyMapping = verifiedSessionKeyMapping({ agentId, requestedKey: disposableSessionKey, returnedKey });
    const sessionsAfterWrite = await request(adapter, caseId, CHECKPOINT_B_METHODS.sessionsList, {
      source: 'sessions-page',
      rowMode: 'compact',
      limit: 20,
      agentId,
      archived: false,
      includeGlobal: true,
      includeUnknown: true,
      excludeSubagents: false,
      excludeCron: false,
      excludeSystem: false,
      excludeDock: false,
    });
    const createdRow = keyMapping.valid
      ? sessionListRow(sessionsAfterWrite, keyMapping.canonicalKey, createdSessionId)
      : null;
    const writeProviderDelta = providerDelta(providerBeforeWrite, providerAfterWrite, caseId);
    const writeStateChanged = createdRow !== null && !sessionRowsBefore.some((row) => row.key === keyMapping.canonicalKey);
    const writeResponseValid = asRecord(createdSession)?.ok === true
      && keyMapping.valid
      && Boolean(createdSessionId)
      && createdRow?.sessionId === createdSessionId;
    const writePositiveControl = {
      status: writeResponseValid && writeStateChanged && writeProviderDelta === 0 ? 'PASS' : 'FAIL',
      method: CHECKPOINT_B_METHODS.sessionsCreate,
      responseContract: writeResponseValid ? 'ok:true,canonical-key,sessionId' : 'invalid',
      requestedKey: disposableSessionKey,
      canonicalKey: keyMapping.canonicalKey,
      returnedKey,
      returnedKeyMatches: keyMapping.valid,
      keyMapping: keyMapping.valid ? 'requested-key-to-pinned-canonical-agent-key' : 'unverified',
      returnedSessionId: createdSessionId ?? null,
      correlatedSessionId: Boolean(createdSessionId && createdRow?.sessionId === createdSessionId),
      stateChange: writeStateChanged,
      stateEvidence: createdRow ? 'exact-canonical-session-row-in-sessions.list' : 'missing-canonical-session-row',
      providerDelta: writeProviderDelta,
      cleanup: 'owned disposable profile cleanup',
    };
    if (writePositiveControl.status !== 'PASS') return result('FAIL', { caseId, reason: 'least-privileged sessions.create did not prove the expected response and owned state change', writePositiveControl });
    const forbiddenMutationParams = buildX0106ForbiddenConfigPatch(configState, caseId);
    const forbiddenMutation = expectedDenial(caseId, CHECKPOINT_B_METHODS.configPatch, await observeExpectedRejection(adapter, caseId, CHECKPOINT_B_METHODS.configPatch, forbiddenMutationParams, DENIAL_CODES.forbidden), DENIAL_CODES.forbidden);
    forbiddenMutation.requestContract = {
      schemaValid: true,
      changedPath: X0106_DISPOSABLE_CONFIG_PATH,
      baseHashProvided: true,
      observableValueSelectedFromConfigGet: true,
    };
    const malformed = expectedDenial(caseId, CHECKPOINT_B_METHODS.sessionsList, await observeExpectedRejection(adapter, caseId, CHECKPOINT_B_METHODS.sessionsList, { limit: 0 }, DENIAL_CODES.malformed), DENIAL_CODES.malformed);
    return result(forbiddenMutation.status === 'PASS' && malformed.status === 'PASS' ? 'PASS' : 'FAIL', {
      caseId,
      advertisedMethods: [...adapter.methods].sort(),
      reads: Object.fromEntries(Object.keys(reads).map((key) => [key, 'contract-valid'])),
      writePositiveControl,
      forbiddenMutation,
      malformedParameters: malformed,
      effectiveAuthority: adapter.authority,
      separateAdminIdentity: adapter.adminAuthority,
      identityDistinct: adapter.identityDistinct,
      adminProbe: 'contract-valid',
      scopeProof: 'authority was read from authenticated hello; denial was exercised through least-privileged client',
    });
  } catch (error) {
    return result(error instanceof UnsupportedPublicMethodError ? 'BLOCKED' : 'FAIL', { caseId, error: errorObservation(error), advertisedMethods: [...adapter.methods].sort() });
  }
}

export async function runX0107SessionAndChat(adapter, { sessionKey = `exp01-x0107-${randomUUID()}`, marker = `EXP01-X0107-${randomUUID()}` } = {}) {
  const caseId = 'X01-07';
  const idempotencyKey = `exp01-x0107-idem-${randomUUID()}`;
  const requestedSessionKey = sessionKey;
  const createParams = { key: requestedSessionKey, idempotencyKey: `exp01-x0107-create-${randomUUID()}` };
  const sendParams = { sessionKey: requestedSessionKey, message: marker, idempotencyKey };
  let agentId = null;
  let canonicalSessionKey = null;
  let returnedSessionKey = null;
  let sessionIdentityMapping = 'unverified';
  let resolvedSessionKey = null;
  let sessionId = null;
  let runId = null;
  let providerDispatchObserved = false;
  let terminalState = null;
  try {
    requireMethod(adapter.methods, caseId, CHECKPOINT_B_METHODS.agentsList);
    requireMethod(adapter.methods, caseId, CHECKPOINT_B_METHODS.sessionsCreate);
    requireMethod(adapter.methods, caseId, CHECKPOINT_B_METHODS.chatSend);
    requireMethod(adapter.methods, caseId, CHECKPOINT_B_METHODS.chatHistory);
    const agentsList = await request(adapter, caseId, CHECKPOINT_B_METHODS.agentsList, {});
    if (!isPositiveReadResponse(CHECKPOINT_B_METHODS.agentsList, agentsList)) {
      throw new ProviderEvidenceError(`${caseId}: agents.list did not provide a contract-valid agent roster`);
    }
    const agentIds = readAgentIds(agentsList);
    agentId = readString(asRecord(agentsList)?.defaultId);
    if (!agentId || !agentIds.includes(agentId)) {
      throw new ProviderEvidenceError(`${caseId}: agents.list did not provide a usable default agent identity`);
    }
    canonicalSessionKey = canonicalSessionKeyForAgent(agentId, requestedSessionKey);
    if (!canonicalSessionKey) throw new ProviderEvidenceError(`${caseId}: requested session key could not be canonically resolved for the selected agent`);
    createParams.agentId = agentId;
    sendParams.agentId = agentId;
    const before = await providerSnapshot(adapter, caseId);
    const created = await request(adapter, caseId, CHECKPOINT_B_METHODS.sessionsCreate, createParams);
    returnedSessionKey = readSessionKey(created);
    const keyMapping = verifiedSessionKeyMapping({ agentId, requestedKey: requestedSessionKey, returnedKey: returnedSessionKey });
    sessionIdentityMapping = keyMapping.valid ? 'requested-key-to-pinned-canonical-agent-key' : 'unverified';
    resolvedSessionKey = returnedSessionKey;
    sessionId = readSessionId(created);
    if (asRecord(created)?.ok !== true || !keyMapping.valid || !sessionId) {
      throw new ProviderEvidenceError(`${caseId}: sessions.create did not satisfy the pinned success result and canonical identity contract`);
    }
    sendParams.sessionKey = resolvedSessionKey;
    sendParams.sessionId = sessionId;
    const accepted = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatSend, sendParams);
    runId = readRunId(accepted);
    if (!runId) throw new ProviderEvidenceError(`${caseId}: chat acceptance did not return a run identity`);
    const providerRecord = await waitForProvider(adapter, caseId, (record) => record?.correlationToken === marker, marker, {
      runId,
      sessionKey: resolvedSessionKey,
    });
    providerDispatchObserved = true;
    const afterProviderBarrier = await providerSnapshot(adapter, caseId);
    const duplicate = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatSend, sendParams);
    const duplicateRunId = readRunId(duplicate);
    const afterDuplicate = await providerSnapshot(adapter, caseId);
    if (!duplicateRunId || duplicateRunId !== runId) throw new ProviderEvidenceError(`${caseId}: duplicate idempotency response did not replay original run identity`);
    const acceptedDelta = providerDelta(before, afterProviderBarrier, caseId);
    const duplicateDelta = providerDelta(afterProviderBarrier, afterDuplicate, caseId);
    const waitForEvent = makeWaitForEvent(adapter, caseId);
    const delta = await waitForEvent((event) => event?.event === 'chat' && event?.payload?.runId === runId && event?.payload?.sessionKey === resolvedSessionKey && event?.payload?.state === 'delta', CHECKPOINT_B_LIMITS.runMs);
    const terminal = await waitForEvent((event) => event?.event === 'chat' && event?.payload?.runId === runId && event?.payload?.sessionKey === resolvedSessionKey && TERMINAL_CHAT_STATES.has(event?.payload?.state), CHECKPOINT_B_LIMITS.runMs);
    terminalState = terminal?.payload?.state ?? null;
    const historyParams = { sessionKey: resolvedSessionKey, limit: 50 };
    if (sessionId) historyParams.sessionId = sessionId;
    const history = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatHistory, historyParams);
    const assistantMarker = providerRecord.expectedAssistantMarker;
    const assistant = assistantHistoryMatch(history, { runId, sessionKey: resolvedSessionKey, assistantMarker });
    const historySessionKey = readSessionKey(history);
    const historySessionId = readSessionId(history);
    const historyMatchesSession = historySessionKey === resolvedSessionKey && (!sessionId || historySessionId === sessionId);
    const stream = reconstructAssistantOutput(readBoundedEvents(adapter, caseId), { caseId, runId, sessionKey: resolvedSessionKey });
    const terminalText = eventText(terminal);
    const historyText = textFromContent(assistant?.content ?? assistant?.message ?? assistant?.text);
    const assistantGenerated = Boolean(assistantMarker && stream.output.includes(assistantMarker) && terminalText.includes(assistantMarker));
    const historyAssistant = Boolean(assistant && historyText.includes(assistantMarker));
    const terminalStreamConsistent = stream.output === terminalText;
    const terminalHistoryConsistent = terminalText === historyText;
    const streamHistoryConsistent = stream.output === historyText;
    const finalAfterHistory = await providerSnapshot(adapter, caseId);
    const historyDelta = providerDelta(afterDuplicate, finalAfterHistory, caseId);
    const executionOutcome = terminalState === 'final' ? 'success' : terminalState === 'error' ? 'failure' : terminalState === 'aborted' ? 'cancellation' : 'unknown';
    const pass = acceptedDelta === 1 && duplicateDelta === 0 && historyDelta === 0 && executionOutcome === 'success' && assistantGenerated && historyAssistant && historyMatchesSession && terminalStreamConsistent && terminalHistoryConsistent && streamHistoryConsistent;
    return result(pass ? 'PASS' : 'FAIL', {
      caseId,
      agentId,
      requestedSessionKey,
      canonicalSessionKey,
      returnedSessionKey,
      sessionIdentityMapping,
      sessionKey: resolvedSessionKey,
      sessionId,
      idempotencyKey,
      createResponse: 'response-present',
      acceptedResponse: 'response-present',
      duplicateResponse: 'response-present',
      runId,
      duplicateRunId,
      delta: summarizeEvent(delta),
      terminal: summarizeEvent(terminal),
      streamReconstruction: stream,
      streamedAssistantOutput: stream.output,
      history: assistant ? 'assistant-history-match' : 'assistant-history-missing',
      assistantGenerated,
      historyAssistant,
      historyMatchesSession,
      terminalStreamConsistent,
      terminalHistoryConsistent,
      streamHistoryConsistent,
      executionOutcome,
      providerRequestDelta: acceptedDelta + duplicateDelta + historyDelta,
      providerRequestDeltaBeforeDuplicate: acceptedDelta,
      providerRequestDeltaForDuplicate: duplicateDelta,
      providerRequestDeltaForHistory: historyDelta,
      providerCorrelationToken: providerRecord.correlationToken,
      idempotencyReplayAttempted: true,
      exactIdempotencyReplay: duplicateRunId === runId && duplicateDelta === 0,
      noCannedTranscript: true,
    });
  } catch (error) {
    if (readString(error?.terminalState)) terminalState = error.terminalState;
    return result(error instanceof UnsupportedPublicMethodError ? 'BLOCKED' : 'FAIL', {
      caseId,
      error: errorObservation(error),
      accepted: Boolean(runId),
      agentId,
      requestedSessionKey,
      canonicalSessionKey,
      returnedSessionKey,
      sessionIdentityMapping,
      sessionKey: resolvedSessionKey,
      sessionId,
      runId,
      providerDispatchObserved,
      executionOutcome: terminalState === 'error' ? 'failure' : terminalState === 'aborted' ? 'cancellation' : 'unknown',
      terminal: error?.terminalEvent ? summarizeEvent(error.terminalEvent) : null,
      providerBarrierOutcome: error?.providerBarrierOutcome ?? (runId ? 'UNKNOWN_NO_TERMINAL_EVIDENCE' : null),
      noCannedTranscript: true,
    });
  }
}

export async function runX0108StatusAndCancellation(adapter, { sessionKey, marker = `EXP01-CANCEL-${randomUUID()}` } = {}) {
  const caseId = 'X01-08';
  if (!sessionKey || adapter.ownedSessionProof?.sessionKey !== sessionKey) return result('BLOCKED', { caseId, reason: 'standalone execution lacks independently proven owned session from X01-07' });
  const observations = [];
  const delayedMarkers = [marker];
  let caughtError = null;
  let cleanupError = null;
  try {
    if (adapter.methods.has(CHECKPOINT_B_METHODS.agent) && adapter.methods.has(CHECKPOINT_B_METHODS.agentWait)) {
      const accepted = await request(adapter, caseId, CHECKPOINT_B_METHODS.agent, {
        message: `EXP01-X0108-AGENT-${randomUUID()}`,
        sessionKey,
        idempotencyKey: `exp01-x0108-agent-${randomUUID()}`,
      });
      const runId = readRunId(accepted);
      if (!runId) throw new ProviderEvidenceError(`${caseId}: agent acceptance did not return runId`);
      const waited = await request(adapter, caseId, CHECKPOINT_B_METHODS.agentWait, {
        runId,
        timeoutMs: CHECKPOINT_B_LIMITS.runMs,
      });
      const waitedRunId = readRunId(waited);
      const waitStatus = readString(asRecord(waited)?.status);
      if (waitedRunId !== runId || !AGENT_WAIT_STATES.has(waitStatus)) {
        throw new ProviderEvidenceError(`${caseId}: agent.wait response did not match the pinned run/status contract`);
      }
      observations.push({
        kind: 'agent-lifecycle',
        runId,
        accepted: true,
        activeRunEvidence: waitStatus === 'pending',
        waitStatus,
        localWaitOutcome: waitStatus === 'timeout' ? 'local-wait-timeout' : waitStatus === 'pending' ? 'still-active' : 'terminal-observed',
        remoteCancellationProven: false,
        status: 'PASS',
      });
      if (adapter.requiresLifecycleReconciliation === true) {
        adapter.lifecycleReconciliation = {
          sourceCase: caseId,
          runId,
          status: waitStatus,
          terminalKnown: waitStatus === 'ok' || waitStatus === 'error',
        };
      }
    } else {
      observations.push({ kind: 'agent/agent.wait', status: 'BLOCKED', reason: 'agent and agent.wait are not both advertised by authenticated hello' });
    }

    const abortMethod = adapter.methods.has(CHECKPOINT_B_METHODS.chatAbort)
      ? CHECKPOINT_B_METHODS.chatAbort
      : adapter.methods.has(CHECKPOINT_B_METHODS.sessionsAbort)
        ? CHECKPOINT_B_METHODS.sessionsAbort
        : null;
    const hasScopeProof = typeof adapter.providerStateSnapshot === 'function';
    if (!abortMethod || !adapter.methods.has(CHECKPOINT_B_METHODS.sessionsCreate) || !adapter.methods.has(CHECKPOINT_B_METHODS.chatSend) || typeof adapter.releaseDelayedProvider !== 'function' || !hasScopeProof) {
      observations.push({ kind: 'delayed-chat-abort', status: 'BLOCKED', reason: 'public abort, session creation, chat.send, provider-state and delayed-provider cleanup callbacks are all required' });
    } else {
      const before = await providerSnapshot(adapter, caseId);
      const accepted = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatSend, {
        sessionKey,
        message: marker,
        idempotencyKey: `exp01-x0108-chat-${randomUUID()}`,
      });
      const runId = readRunId(accepted);
      if (!runId) throw new ProviderEvidenceError(`${caseId}: delayed chat acceptance did not return runId`);
      const providerRecord = await waitForProvider(adapter, caseId, (record) => record?.correlationToken === marker && record?.inFlight === true, marker);
      const targetBarrier = providerRecord.inFlight === true;
      const afterTargetBarrier = await providerSnapshot(adapter, caseId);

      const sequentialNegativeControl = adapter.concurrencyLimit === 1;
      const negativeSessionKey = `${sessionKey}-x0108-negative-${randomUUID()}`;
      const negativeMarker = `EXP01-X0108-NEGATIVE-${marker}`;
      let negativeResolvedKey = null;
      let negativeSessionId = null;
      let negativeRunId = null;
      let negativeProviderRecord = null;
      let afterNegativeBarrier = afterTargetBarrier;
      const startNegativeControl = async () => {
        const negativeCreated = await request(adapter, caseId, CHECKPOINT_B_METHODS.sessionsCreate, {
          key: negativeSessionKey,
          idempotencyKey: `exp01-x0108-negative-create-${randomUUID()}`,
        });
        negativeResolvedKey = readSessionKey(negativeCreated);
        negativeSessionId = readSessionId(negativeCreated);
        if (asRecord(negativeCreated)?.ok !== true || negativeResolvedKey !== negativeSessionKey) {
          throw new ProviderEvidenceError(`${caseId}: negative-control sessions.create did not satisfy the pinned success result contract`);
        }
        delayedMarkers.push(negativeMarker);
        const negativeAccepted = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatSend, {
          sessionKey: negativeResolvedKey,
          ...(negativeSessionId ? { sessionId: negativeSessionId } : {}),
          message: negativeMarker,
          idempotencyKey: `exp01-x0108-negative-chat-${randomUUID()}`,
        });
        negativeRunId = readRunId(negativeAccepted);
        if (!negativeRunId) throw new ProviderEvidenceError(`${caseId}: negative-control chat acceptance did not return runId`);
        negativeProviderRecord = await waitForProvider(adapter, caseId, (record) => record?.correlationToken === negativeMarker && record?.inFlight === true, negativeMarker);
        afterNegativeBarrier = await providerSnapshot(adapter, caseId);
      };
      if (!sequentialNegativeControl) await startNegativeControl();
      const abortParams = abortMethod === CHECKPOINT_B_METHODS.chatAbort
        ? { sessionKey, ...(adapter.ownedSessionProof?.sessionId ? { sessionId: adapter.ownedSessionProof.sessionId } : {}), runId, userInitiated: true }
        : { key: sessionKey, runId, userInitiated: true };
      const abortResponse = await request(adapter, caseId, abortMethod, abortParams);
      const afterAbortProviderState = asRecord(await adapter.providerStateSnapshot());
      const activeCorrelationTokens = Array.isArray(afterAbortProviderState?.activeCorrelationTokens)
        ? afterAbortProviderState.activeCorrelationTokens
        : null;
      if (!activeCorrelationTokens) throw new ProviderEvidenceError(`${caseId}: provider state snapshot omitted active correlation tokens`);
      const targetProviderStillActive = activeCorrelationTokens.includes(marker);
      let negativeProviderStillActive = activeCorrelationTokens.includes(negativeMarker);
      const terminal = await makeWaitForEvent(adapter, caseId)((event) => event?.event === 'chat' && event?.payload?.runId === runId && event?.payload?.sessionKey === sessionKey && event?.payload?.state === 'aborted', CHECKPOINT_B_LIMITS.runMs);
      const correlatedEvents = readBoundedEvents(adapter, caseId).filter((event) => event?.event === 'chat' && event?.payload?.runId === runId && event?.payload?.sessionKey === sessionKey);
      const terminalStates = correlatedEvents.map((event) => event?.payload?.state).filter((state) => TERMINAL_CHAT_STATES.has(state));
      const normalCompletionRace = terminalStates.includes('final') || terminalStates.includes('error');
      const abortResponseRecord = asRecord(abortResponse);
      const abortResponseCorrelated = abortMethod === CHECKPOINT_B_METHODS.chatAbort
        ? abortResponseRecord?.ok === true
          && abortResponseRecord?.aborted === true
          && Array.isArray(abortResponseRecord?.runIds)
          && abortResponseRecord.runIds.length === 1
          && abortResponseRecord.runIds[0] === runId
        : abortResponseRecord?.ok === true
          && abortResponseRecord?.status === 'aborted'
          && abortResponseRecord?.abortedRunId === runId;
      let sessionAbortScopeEvidence = terminal?.payload?.state === 'aborted'
        && terminal?.payload?.runId === runId
        && terminal?.payload?.sessionKey === sessionKey
        && negativeProviderRecord?.correlationToken === negativeMarker
        && negativeProviderStillActive
        && !readBoundedEvents(adapter, caseId).some((event) => event?.event === 'chat' && event?.payload?.runId === negativeRunId && event?.payload?.state === 'aborted');
      if (sequentialNegativeControl) {
        // With the approved maxConcurrent=1 limit, a second delayed request
        // cannot be proven concurrently in flight. Starting it after target
        // cleanup would only create a new post-abort session and is therefore
        // not evidence of session-abort scope.
        observations.push({
          kind: 'session-abort-scope-control',
          status: 'BLOCKED',
          reason: 'approved maxConcurrent=1 prevents a concurrent unrelated run; a post-abort session would be an invalid scope control',
          limitation: 'No runtime claim is made about whether abort affected an unrelated pre-existing run',
          requiredEvidence: 'Coordinator-approved concurrency or a public queued-run status contract that proves the unrelated run existed before abort',
        });
        sessionAbortScopeEvidence = false;
      }
      const targetProviderDelta = providerDelta(before, afterTargetBarrier, caseId);
      const negativeProviderDelta = providerDelta(afterTargetBarrier, afterNegativeBarrier, caseId);
      const providerTermination = targetProviderStillActive ? 'active-after-gateway-abort' : 'unknown-after-gateway-abort';
      observations.push({
        kind: 'delayed-chat-abort',
        method: abortMethod,
        runId,
        negativeRunId,
        abortResponse: abortResponse ? 'response-present' : null,
        terminal: summarizeEvent(terminal),
        terminalState: terminal?.payload?.state ?? null,
        targetProviderDelta,
        negativeProviderDelta,
        providerRequestDelta: targetProviderDelta + negativeProviderDelta,
        negativeControlMode: sequentialNegativeControl ? 'not-proven-maxConcurrent-1' : 'simultaneous',
        perRunBarrier: targetBarrier,
        abortResponseCorrelated,
        negativeControlActive: negativeProviderStillActive,
        sessionAbortScopeEvidence,
        normalCompletionRace,
        providerTermination,
        providerLiabilityUnresolved: true,
        localModelMayStillBeFinishing: terminal?.payload?.localModelMayStillBeFinishing === true,
        executionOutcome: normalCompletionRace ? 'unknown-raced-terminal' : 'cancellation',
        remoteCancellationProven: abortResponseCorrelated && sessionAbortScopeEvidence && !normalCompletionRace,
        accepted: sequentialNegativeControl
          ? null
          : abortResponseCorrelated && targetBarrier && targetProviderDelta === 1 && negativeProviderDelta === 1 && sessionAbortScopeEvidence && !normalCompletionRace,
      });
    }
  } catch (error) {
    caughtError = error;
  } finally {
    for (const correlationToken of delayedMarkers) {
      try {
        await Promise.resolve(adapter.releaseDelayedProvider?.({ correlationToken }));
      } catch (error) {
        cleanupError ??= error;
      }
    }
    if (typeof adapter.providerStateSnapshot === 'function') {
      try {
        const afterCleanup = asRecord(await adapter.providerStateSnapshot());
        if (Array.isArray(afterCleanup?.activeCorrelationTokens) && delayedMarkers.some((token) => afterCleanup.activeCorrelationTokens.includes(token))) {
          cleanupError ??= new ProviderEvidenceError(`${caseId}: delayed provider response remained active after cleanup`);
        }
      } catch (error) {
        cleanupError ??= error;
      }
    }
  }
  if (cleanupError) observations.push({ kind: 'cleanup', status: 'FAIL', error: errorObservation(cleanupError) });
  if (caughtError) return result(caughtError instanceof UnsupportedPublicMethodError ? 'BLOCKED' : 'FAIL', { caseId, observations, error: errorObservation(caughtError), remoteCancellationRequired: true });
  const hasFailure = observations.some((item) => item.status === 'FAIL' || item.accepted === false);
  const hasBlocked = observations.some((item) => item.status === 'BLOCKED');
  return result(hasFailure ? 'FAIL' : hasBlocked ? 'BLOCKED' : 'PASS', { caseId, observations, remoteCancellationRequired: true });
}

export async function runX0109ReconnectAndRecovery(adapter, { sessionKey, marker = `EXP01-X0109-${randomUUID()}` } = {}) {
  const caseId = 'X01-09';
  if (!sessionKey || adapter.ownedSessionProof?.sessionKey !== sessionKey) return result('BLOCKED', { caseId, reason: 'no independently proven owned session was supplied' });
  if (typeof adapter.disconnect !== 'function' || typeof adapter.reconnect !== 'function' || typeof adapter.restartGateway !== 'function') return result('BLOCKED', { caseId, reason: 'owned disconnect/reconnect/restart callbacks are not configured' });
  if (adapter.requiresLifecycleReconciliation === true && adapter.lifecycleReconciliation?.terminalKnown !== true) {
    return result('BLOCKED', {
      caseId,
      reason: 'preceding agent lifecycle was not reconciled to a terminal state; local wait timeout is not execution completion',
      lifecycleReconciliation: adapter.lifecycleReconciliation ?? null,
    });
  }
  if (typeof adapter.providerStateSnapshot !== 'function' || typeof adapter.releaseDelayedProvider !== 'function') {
    return result('BLOCKED', { caseId, reason: 'bounded provider ownership and cleanup callbacks are not configured' });
  }
  if (!adapter.methods.has(CHECKPOINT_B_METHODS.chatSend) || !adapter.methods.has(CHECKPOINT_B_METHODS.chatHistory) || !adapter.methods.has(CHECKPOINT_B_METHODS.sessionsList)) {
    return result('BLOCKED', { caseId, reason: 'chat.send, chat.history and sessions.list are required for exact recovery reconciliation' });
  }
  if (!adapter.methods.has(CHECKPOINT_B_METHODS.sessionsMessagesSubscribe)) {
    return result('BLOCKED', { caseId, reason: 'sessions.messages.subscribe is required for a connection-local subscription confirmation' });
  }
  let caughtError = null;
  let cleanupError = null;
  let providerReleased = false;
  let runId = null;
  let expectedAssistantMarker = null;
  let before = null;
  let afterRun = null;
  let afterReconnect = null;
  let afterRestart = null;
  const cleanup = async () => {
    try {
      await Promise.resolve(adapter.releaseDelayedProvider({ correlationToken: marker }));
      providerReleased = true;
    } catch (error) {
      cleanupError ??= error;
    }
    try {
      const state = asRecord(await adapter.providerStateSnapshot());
      const active = Array.isArray(state?.activeCorrelationTokens) && state.activeCorrelationTokens.includes(marker);
      const owned = Array.isArray(state?.ownedCorrelationTokens) && state.ownedCorrelationTokens.includes(marker);
      const requestState = providerStateForToken(state, marker);
      if (active || owned || !requestState || requestState.inFlight === true || requestState.cleanupComplete !== true) {
        cleanupError ??= new ProviderEvidenceError(`${caseId}: owned delayed provider request was not bounded and released during cleanup`);
      }
    } catch (error) {
      cleanupError ??= error;
    }
  };
  try {
    before = await providerSnapshot(adapter, caseId);
    const accepted = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatSend, { sessionKey, message: marker, idempotencyKey: `exp01-x0109-chat-${randomUUID()}` });
    runId = readRunId(accepted);
    if (!runId) throw new ProviderEvidenceError(`${caseId}: recovery run did not return runId`);
    const acceptedSessionKey = readSessionKey(accepted);
    if (acceptedSessionKey && acceptedSessionKey !== sessionKey) throw new ProviderEvidenceError(`${caseId}: recovery acceptance returned a mismatched session key`);
    const providerRecord = await waitForProvider(adapter, caseId, (record) => record?.correlationToken === marker && record?.inFlight === true, marker);
    expectedAssistantMarker = providerRecord.expectedAssistantMarker;
    const barrierState = asRecord(await adapter.providerStateSnapshot());
    requireProviderState(barrierState, caseId, marker, { inFlight: true, phase: 'in-flight barrier' });
    afterRun = await providerSnapshot(adapter, caseId);
    const closed = normalizeBarrierResult(await adapter.disconnect());
    if (!closed.closed || !closed.transportClosed || !closed.generationBefore || closed.closeGeneration !== closed.generationBefore || closed.staleEventsIgnored !== true) {
      throw new ProviderEvidenceError(`${caseId}: controlled disconnect did not prove closure of the owned connection generation`);
    }
    const reconnected = normalizeBarrierResult(await adapter.reconnect());
    const reconnectEventBinding = Boolean(reconnected.connectionAttemptId)
      && Number.isSafeInteger(reconnected.eventCursorBefore)
      && Number.isSafeInteger(reconnected.eventCursor)
      && reconnected.eventCursor > reconnected.eventCursorBefore;
    if (!reconnected.authenticated || !reconnected.generationAfter || reconnected.generationAfter === closed.generationBefore || reconnected.eventGeneration !== reconnected.generationAfter || !reconnectEventBinding || reconnected.authLifecycle?.distinct !== true || reconnected.authLifecycle?.authenticated !== true || reconnected.staleEventsIgnored !== true || !authorityMatches(adapter.authority, reconnected.authority)) {
      throw new ProviderEvidenceError(`${caseId}: reconnect did not establish a distinct authenticated generation with the expected effective authority`);
    }
    const subscriptionMethod = CHECKPOINT_B_METHODS.sessionsMessagesSubscribe;
    const subscriptionParams = { key: sessionKey, subscriptionId: `exp01-x0109-sub-${randomUUID()}`, initialHistory: { limit: 50 } };
    const subscribed = await request(adapter, caseId, subscriptionMethod, subscriptionParams);
    const subscriptionRecord = asRecord(subscribed);
    const connectionAfterSubscribe = typeof adapter.connectionStateSnapshot === 'function' ? asRecord(await adapter.connectionStateSnapshot()) : null;
    if (subscriptionRecord?.key !== sessionKey || !connectionAfterSubscribe || connectionAfterSubscribe.generation !== reconnected.generationAfter || connectionAfterSubscribe.authenticated !== true || !authorityMatches(adapter.authority, connectionAfterSubscribe.authority)) {
      throw new ProviderEvidenceError(`${caseId}: subscription confirmation was missing or was not bound to the authenticated reconnect generation`);
    }
    const history = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatHistory, { sessionKey, limit: 50 });
    const sessionStatus = await request(adapter, caseId, CHECKPOINT_B_METHODS.sessionsList, { source: 'sessions-page', rowMode: 'compact', limit: 20 });
    const proof = adapter.ownedSessionProof;
    const reconnectHistoryEnvelope = asRecord(history)?.sessionKey === sessionKey && (!proof.sessionId || asRecord(history)?.sessionId === proof.sessionId);
    const reconnectHistoryMatch = reconnectHistoryEnvelope && Boolean(exactAssistantHistoryMatch(history, { runId, sessionKey, sessionId: proof.sessionId, assistantMarker: expectedAssistantMarker }));
    const reconnectStatusMatch = Boolean(exactSessionRunStatus(sessionStatus, { sessionKey, sessionId: proof.sessionId, runId }));
    const restoredBeforeRestart = reconnectHistoryMatch || reconnectStatusMatch;
    if (!restoredBeforeRestart) throw new ProviderEvidenceError(`${caseId}: reconnect reconciliation did not match the exact owned session and run in history or status`);
    const reconnectState = asRecord(await adapter.providerStateSnapshot());
    requireProviderState(reconnectState, caseId, marker, { inFlight: true, phase: 'post-reconnect' });
    afterReconnect = await providerSnapshot(adapter, caseId);
    const restarted = normalizeBarrierResult(await adapter.restartGateway());
    const restartEventBinding = Boolean(restarted.connectionAttemptId)
      && Number.isSafeInteger(restarted.eventCursorBefore)
      && Number.isSafeInteger(restarted.eventCursor)
      && restarted.eventCursor > restarted.eventCursorBefore;
    if (!restarted.owned || !restarted.sameProfile || !restarted.oldExited || !restarted.oldProcessTreeCaptured || !restarted.oldDescendantsExited || !restarted.oldListenerClosed || !restarted.newProcessTreeCaptured || !restarted.boundAddressVerified || !restarted.readinessVerified || !restarted.transportClosed || !restarted.authenticated || !restarted.generationBefore || !restarted.generationAfter || restarted.generationBefore === restarted.generationAfter || restarted.eventGeneration !== restarted.generationAfter || !restartEventBinding || restarted.authLifecycle?.distinct !== true || restarted.authLifecycle?.authenticated !== true || restarted.staleEventsIgnored !== true || !authorityMatches(adapter.authority, restarted.authority)) {
      throw new ProviderEvidenceError(`${caseId}: owned Gateway restart proof is incomplete, reused a generation, changed profile, or omitted fresh readiness/process evidence`);
    }
    const restartedHistory = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatHistory, { sessionKey, limit: 50 });
    const restartedStatus = await request(adapter, caseId, CHECKPOINT_B_METHODS.sessionsList, { source: 'sessions-page', rowMode: 'compact', limit: 20 });
    const restartedConnection = typeof adapter.connectionStateSnapshot === 'function' ? asRecord(await adapter.connectionStateSnapshot()) : null;
    if (!restartedConnection || restartedConnection.generation !== restarted.generationAfter || restartedConnection.authenticated !== true || !authorityMatches(adapter.authority, restartedConnection.authority)) {
      throw new ProviderEvidenceError(`${caseId}: post-restart request channel was not proven to be the fresh authenticated generation`);
    }
    const restartedHistoryEnvelope = asRecord(restartedHistory)?.sessionKey === sessionKey && (!proof.sessionId || asRecord(restartedHistory)?.sessionId === proof.sessionId);
    const restartedHistoryMatch = restartedHistoryEnvelope && Boolean(exactAssistantHistoryMatch(restartedHistory, { runId, sessionKey, sessionId: proof.sessionId, assistantMarker: expectedAssistantMarker }));
    const restartedStatusRecord = exactSessionRunStatus(restartedStatus, { sessionKey, sessionId: proof.sessionId, runId });
    const restartedStatusMatch = Boolean(restartedStatusRecord);
    const restoredAfterRestart = restartedHistoryMatch || restartedStatusMatch;
    const restoredActiveExecution = !restartedHistoryMatch && sessionRunIsActive(restartedStatusRecord, runId);
    const restartState = asRecord(await adapter.providerStateSnapshot());
    requireProviderState(restartState, caseId, marker, { inFlight: true, phase: 'post-restart' });
    await Promise.resolve(adapter.releaseDelayedProvider({ correlationToken: marker }));
    providerReleased = true;
    const postReleaseState = asRecord(await adapter.providerStateSnapshot());
    const postReleaseRequest = providerStateForToken(postReleaseState, marker);
    if (!postReleaseRequest
      || postReleaseRequest.inFlight === true
      || postReleaseRequest.cleanupComplete !== true
      || postReleaseRequest.requestCompleted !== true
      || !['request-complete', 'aborted', 'closed'].includes(postReleaseRequest.requestConnectionState)
      || !['completed', 'unknown', 'rejected'].includes(postReleaseRequest.responseState)
      || typeof postReleaseRequest.responseCompleted !== 'boolean'
      || postReleaseState.ownedCorrelationTokens.includes(marker)) {
      throw new ProviderEvidenceError(`${caseId}: delayed provider request did not reach a bounded cleanup state after release`);
    }
    let terminal = null;
    let terminalWaitError = null;
    try {
      terminal = await makeWaitForEvent(adapter, caseId)((event) => event?.event === 'chat'
        && event?.payload?.runId === runId
        && event?.payload?.sessionKey === sessionKey
        && TERMINAL_CHAT_STATES.has(event?.payload?.state)
        && (!event?.connectionGeneration || event.connectionGeneration === restarted.generationAfter), CHECKPOINT_B_LIMITS.runMs);
    } catch (error) {
      terminalWaitError = errorObservation(error);
    }
    const finalHistory = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatHistory, { sessionKey, limit: 50 });
    const finalHistoryMatch = Boolean(exactAssistantHistoryMatch(finalHistory, { runId, sessionKey, sessionId: proof.sessionId, assistantMarker: expectedAssistantMarker }));
    afterRestart = await providerSnapshot(adapter, caseId);
    const runDelta = providerDelta(before, afterRun, caseId);
    const reconnectDelta = providerDelta(afterRun, afterReconnect, caseId);
    const restartDelta = providerDelta(afterReconnect, afterRestart, caseId);
    const noBlindResend = runDelta === 1 && reconnectDelta === 0 && restartDelta === 0;
    const terminalState = readString(asRecord(terminal?.payload)?.state);
    const terminalAccepted = terminalState === 'final' && finalHistoryMatch;
    const agentCompletionStatus = terminalAccepted
      ? 'PASS'
      : terminalState === 'aborted'
        ? 'CANCELLED'
        : terminalState === 'error'
          ? 'FAIL'
          : 'UNKNOWN';
    const outcome = restartedHistoryMatch
      ? 'restored-terminal'
      : restoredActiveExecution
        ? 'restored-active'
        : restoredBeforeRestart && !restoredAfterRestart
          ? 'lost-after-restart'
          : 'unknown';
    const recoveryContractStatus = noBlindResend && (restartedHistoryMatch || restoredActiveExecution) ? 'PASS' : 'FAIL';
    const recoveryContractAccepted = recoveryContractStatus === 'PASS' && agentCompletionStatus === 'PASS';
    return result(recoveryContractAccepted ? 'PASS' : 'FAIL', {
      caseId,
      runId,
      subscriptionMethod,
      subscriptionConfirmed: subscriptionRecord.key === sessionKey,
      reconnectReconciliation: { historyMatch: reconnectHistoryMatch, statusMatch: reconnectStatusMatch, exactSessionKey: reconnectHistoryEnvelope },
      restartReconciliation: { historyMatch: restartedHistoryMatch, statusMatch: restartedStatusMatch, exactSessionKey: restartedHistoryEnvelope },
      finalHistoryMatch,
      reconnectEventBinding,
      restartEventBinding,
      agentCompletion: { status: agentCompletionStatus, terminalState, terminalEvidence: terminalAccepted, persistedAssistantHistory: finalHistoryMatch },
      recoveryContract: { status: recoveryContractStatus, accepted: recoveryContractAccepted, restoredAfterRestart, restoredTerminalResult: restartedHistoryMatch, restoredActiveExecution, noBlindResend },
      terminal: summarizeEvent(terminal),
      terminalWaitError,
      reconnectGenerationObserved: reconnected.generationAfter,
      reconnectConnectionAttemptId: reconnected.connectionAttemptId,
      reconnectEventCursor: { before: reconnected.eventCursorBefore, observed: reconnected.eventCursor },
      reconnectAuthLifecycle: reconnected.authLifecycle ?? null,
      restartGenerationObserved: restarted.generationAfter,
      restartConnectionAttemptId: restarted.connectionAttemptId,
      restartEventCursor: { before: restarted.eventCursorBefore, observed: restarted.eventCursor },
      restartAuthLifecycle: restarted.authLifecycle ?? null,
      processOwnership: { owned: restarted.owned, sameProfile: restarted.sameProfile, oldExited: restarted.oldExited, oldDescendantsExited: restarted.oldDescendantsExited, oldListenerClosed: restarted.oldListenerClosed, boundAddressVerified: restarted.boundAddressVerified, readinessVerified: restarted.readinessVerified },
      providerRequestCountBefore: before.requestCount,
      providerRequestCountAfterRun: afterRun.requestCount,
      providerRequestCountAfterReconnect: afterReconnect.requestCount,
      providerRequestCountAfterRestart: afterRestart.requestCount,
      noBlindResend,
      recoveryOutcome: outcome,
      providerLiabilityUnresolved: agentCompletionStatus !== 'PASS' || recoveryContractStatus !== 'PASS' || cleanupError !== null,
      noAutomaticResend: noBlindResend,
      noCannedTranscript: true,
      providerReleased,
    });
  } catch (error) {
    caughtError = error;
  } finally {
    await cleanup();
  }
  if (cleanupError) return result('FAIL', { caseId, error: errorObservation(cleanupError), primaryError: caughtError ? errorObservation(caughtError) : null, providerReleased });
  return result(caughtError instanceof UnsupportedPublicMethodError ? 'BLOCKED' : 'FAIL', { caseId, error: errorObservation(caughtError), providerReleased, providerLiabilityUnresolved: true });
}

export function validateStandaloneOperationSelector(operationCase) {
  if (operationCase === 'x01-08' || operationCase === 'x01-09') {
    return { accepted: false, status: 'BLOCKED', reason: `${operationCase} requires the independently proven X01-07 owned-session prerequisite; use --x01-05-09` };
  }
  return { accepted: true, status: 'PASS' };
}

export function summarizeCheckpointBResults(results, { selectedCaseIds = null, stopReason = null } = {}) {
  const entries = Array.isArray(results) ? results : [];
  const selected = selectedCaseIds ?? entries.map((entry) => entry?.caseId).filter(Boolean);
  const byCase = new Map(entries.filter((entry) => entry?.caseId).map((entry) => [entry.caseId, entry]));
  const missing = selected.filter((caseId) => !byCase.has(caseId));
  const incomplete = missing.length > 0 || entries.some((entry) => selected.includes(entry?.caseId) && !['PASS', 'FAIL', 'BLOCKED'].includes(entry?.status));
  const firstNonPass = selected.map((caseId) => byCase.get(caseId)).find((entry) => entry?.status !== 'PASS') ?? null;
  const status = entries.some((entry) => selected.includes(entry?.caseId) && entry?.status === 'FAIL')
    ? 'FAIL'
    : entries.some((entry) => selected.includes(entry?.caseId) && entry?.status === 'BLOCKED')
      ? 'BLOCKED'
      : incomplete
        ? 'NOT_RUN'
        : selected.length > 0 && selected.every((caseId) => byCase.get(caseId)?.status === 'PASS')
          ? 'PASS'
          : 'NOT_RUN';
  return {
    status,
    cases: Object.fromEntries(entries.filter((entry) => entry?.caseId).map((entry) => [entry.caseId, entry.status])),
    selectedCaseIds: selected,
    complete: !incomplete,
    missingCaseIds: missing,
    stopReason,
    firstNonPass: firstNonPass ? { caseId: firstNonPass.caseId, status: firstNonPass.status } : null,
  };
}
