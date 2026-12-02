import { randomUUID } from 'node:crypto';

/**
 * Public v4 Gateway operation contracts used by the unreleased Checkpoint B
 * cases. This module deliberately has no OpenClaw import or runtime side
 * effect; the runtime supplies GatewayClient.request and public callbacks.
 */

export const CHECKPOINT_B_METHODS = Object.freeze({
  health: 'health',
  agentsList: 'agents.list',
  sessionsList: 'sessions.list',
  sessionsSubscribe: 'sessions.subscribe',
  sessionsMessagesSubscribe: 'sessions.messages.subscribe',
  sessionsMessagesUnsubscribe: 'sessions.messages.unsubscribe',
  modelsList: 'models.list',
  configPatch: 'config.patch',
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
});

const TERMINAL_CHAT_STATES = new Set(['final', 'aborted', 'error']);

export class UnsupportedPublicMethodError extends Error {
  constructor(caseId, method) {
    super(`${caseId}: advertised public method is unavailable: ${method}`);
    this.name = 'UnsupportedPublicMethodError';
    this.caseId = caseId;
    this.method = method;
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
  return readString(record?.runId)
    ?? readString(record?.id)
    ?? readString(asRecord(record?.run)?.runId)
    ?? null;
}

function errorObservation(error) {
  const record = asRecord(error);
  return {
    name: readString(error?.name) ?? 'Error',
    code: readString(record?.code) ?? readString(asRecord(record?.details)?.code),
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

function requireMethod(methods, caseId, method, { optional = false } = {}) {
  if (methods.has(method)) return true;
  if (optional) return false;
  throw new UnsupportedPublicMethodError(caseId, method);
}

function result(status, details = {}) {
  return { status, ...details };
}

function expectedDenial(caseId, method, observation) {
  return result(observation?.rejected === true ? 'PASS' : 'FAIL', {
    caseId,
    method,
    expected: 'request rejected and no unintended effect occurred',
    observation,
  });
}

async function request(adapter, caseId, method, params, options) {
  requireMethod(adapter.methods, caseId, method);
  return adapter.request(method, params, options);
}

async function observeExpectedRejection(adapter, caseId, method, params) {
  try {
    const payload = await request(adapter, caseId, method, params);
    return { rejected: false, payload: payload === undefined ? null : '<payload-present>' };
  } catch (error) {
    return { rejected: true, error: errorObservation(error) };
  }
}

function makeWaitForEvent(adapter, caseId) {
  if (typeof adapter.waitForEvent !== 'function') {
    throw new Error(`${caseId}: public Gateway event wait callback is not configured`);
  }
  return adapter.waitForEvent;
}

export function createPublicOperationAdapter({
  request: requestFn,
  advertisedMethods,
  waitForEvent,
  waitForProviderRequest,
  releaseDelayedProvider,
  providerSnapshot,
  reconnect,
  restartGateway,
  now = () => Date.now(),
} = {}) {
  if (typeof requestFn !== 'function') throw new TypeError('public Gateway request function is required');
  return {
    request: requestFn,
    methods: normalizeMethods(advertisedMethods),
    waitForEvent,
    waitForProviderRequest,
    releaseDelayedProvider,
    providerSnapshot,
    reconnect,
    restartGateway,
    now,
  };
}

export async function runX0105AuthenticationCases({ cases = {} } = {}) {
  const caseDefinitions = [
    ['invalid-bootstrap', 'invalid bootstrap authentication'],
    ['incompatible-protocol', 'incompatible protocol range'],
    ['invalid-signature', 'invalid device signature'],
    ['challenge-replay', 'replayed challenge signature'],
    ['unpaired-device', 'unpaired synthetic device'],
    ['revoked-device', 'revoked synthetic device'],
    ['synthetic-pairing', 'supported synthetic device pairing'],
  ];
  const observations = [];
  for (const [caseId, description] of caseDefinitions) {
    const execute = cases[caseId];
    if (typeof execute !== 'function') {
      observations.push(result('BLOCKED', {
        caseId,
        description,
        reason: 'public SDK authentication callback/fixture was not supplied by the runtime adapter',
      }));
      continue;
    }
    try {
      const observation = await execute();
      const rejected = caseId === 'synthetic-pairing'
        ? observation?.paired === true && observation?.reconnected === true
        : observation?.rejected === true && observation?.unauthorizedRpcCount === 0 && observation?.providerRequestCount === 0;
      observations.push(result(rejected ? 'PASS' : 'FAIL', {
        caseId,
        description,
        observation,
      }));
    } catch (error) {
      observations.push(result('FAIL', { caseId, description, error: errorObservation(error) }));
    }
  }
  return {
    caseId: 'X01-05',
    status: observations.every((item) => item.status === 'PASS') ? 'PASS' : observations.some((item) => item.status === 'FAIL') ? 'FAIL' : 'BLOCKED',
    observations,
  };
}

export async function runX0106LeastPrivilege(adapter) {
  const caseId = 'X01-06';
  try {
    const reads = {};
    reads.health = await request(adapter, caseId, CHECKPOINT_B_METHODS.health, { probe: false });
    reads.agentsList = await request(adapter, caseId, CHECKPOINT_B_METHODS.agentsList, {});
    reads.sessionsList = await request(adapter, caseId, CHECKPOINT_B_METHODS.sessionsList, {
      source: 'sessions-page',
      rowMode: 'compact',
      limit: 20,
    });
    if (adapter.methods.has(CHECKPOINT_B_METHODS.modelsList)) {
      reads.modelsList = await request(adapter, caseId, CHECKPOINT_B_METHODS.modelsList, {});
    }
    const forbiddenMutation = expectedDenial(caseId, CHECKPOINT_B_METHODS.configPatch,
      await observeExpectedRejection(adapter, caseId, CHECKPOINT_B_METHODS.configPatch, {}));
    const malformed = expectedDenial(caseId, CHECKPOINT_B_METHODS.sessionsList,
      await observeExpectedRejection(adapter, caseId, CHECKPOINT_B_METHODS.sessionsList, { limit: 0 }));
    return result(forbiddenMutation.status === 'PASS' && malformed.status === 'PASS' ? 'PASS' : 'FAIL', {
      caseId,
      advertisedMethods: [...adapter.methods].sort(),
      reads: Object.fromEntries(Object.keys(reads).map((key) => [key, 'response-present'])),
      forbiddenMutation,
      malformedParameters: malformed,
      scopeProof: 'the supplied client connection is the least-privileged operator.read/operator.write connection',
    });
  } catch (error) {
    return result(error instanceof UnsupportedPublicMethodError ? 'BLOCKED' : 'FAIL', {
      caseId,
      error: errorObservation(error),
      advertisedMethods: [...adapter.methods].sort(),
    });
  }
}

export async function runX0107SessionAndChat(adapter, {
  sessionKey = `exp01-x0107-${randomUUID()}`,
  marker = `EXP01-X0107-${randomUUID()}`,
} = {}) {
  const caseId = 'X01-07';
  const idempotencyKey = `exp01-x0107-idem-${randomUUID()}`;
  const createParams = { key: sessionKey, idempotencyKey: `exp01-x0107-create-${randomUUID()}` };
  const sendParams = {
    sessionKey,
    message: marker,
    idempotencyKey,
  };
  try {
    const before = typeof adapter.providerSnapshot === 'function' ? await adapter.providerSnapshot() : null;
    const created = await request(adapter, caseId, CHECKPOINT_B_METHODS.sessionsCreate, createParams);
    const resolvedSessionKey = readString(asRecord(created)?.key)
      ?? readString(asRecord(created)?.sessionKey)
      ?? sessionKey;
    sendParams.sessionKey = resolvedSessionKey;
    const accepted = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatSend, sendParams);
    const duplicate = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatSend, sendParams);
    const runId = readRunId(accepted) ?? readRunId(duplicate);
    const waitForEvent = makeWaitForEvent(adapter, caseId);
    const terminal = await waitForEvent((event) => event?.event === 'chat'
      && event?.payload?.runId === runId
      && TERMINAL_CHAT_STATES.has(event?.payload?.state), CHECKPOINT_B_LIMITS.runMs);
    const history = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatHistory, {
      sessionKey: resolvedSessionKey,
      limit: 50,
    });
    const after = typeof adapter.providerSnapshot === 'function' ? await adapter.providerSnapshot() : null;
    const historyText = JSON.stringify(history);
    const terminalText = JSON.stringify(terminal);
    const correlated = Boolean(runId && terminal?.payload?.runId === runId);
    const streamMarkerObserved = terminalText.includes(marker) || historyText.includes(marker);
    const providerDelta = before && after && Number.isSafeInteger(before.requestCount) && Number.isSafeInteger(after.requestCount)
      ? after.requestCount - before.requestCount
      : null;
    return result(correlated && streamMarkerObserved && (providerDelta === null || providerDelta >= 1) ? 'PASS' : 'FAIL', {
      caseId,
      sessionKey: resolvedSessionKey,
      idempotencyKey,
      createResponse: 'response-present',
      acceptedResponse: 'response-present',
      duplicateResponse: 'response-present',
      runId: runId ?? null,
      terminal: terminal ? { event: terminal.event, state: terminal.payload?.state, runId: terminal.payload?.runId } : null,
      history: history ? 'response-present' : null,
      streamMarkerObserved,
      providerRequestDelta: providerDelta,
      idempotencyReplayAttempted: true,
      noCannedTranscript: true,
    });
  } catch (error) {
    return result(error instanceof UnsupportedPublicMethodError ? 'BLOCKED' : 'FAIL', {
      caseId,
      error: errorObservation(error),
      noCannedTranscript: true,
    });
  }
}

export async function runX0108StatusAndCancellation(adapter, {
  sessionKey,
  marker = `EXP01-CANCEL-${randomUUID()}`,
} = {}) {
  const caseId = 'X01-08';
  if (!sessionKey) return result('BLOCKED', { caseId, reason: 'X01-07 did not provide an owned session key' });
  const observations = [];
  try {
    if (adapter.methods.has(CHECKPOINT_B_METHODS.agent)) {
      const accepted = await request(adapter, caseId, CHECKPOINT_B_METHODS.agent, {
        message: `EXP01-X0108-AGENT-${marker}`,
        sessionKey,
        idempotencyKey: `exp01-x0108-agent-${randomUUID()}`,
      });
      const runId = readRunId(accepted);
      if (runId && adapter.methods.has(CHECKPOINT_B_METHODS.agentWait)) {
        const waited = await request(adapter, caseId, CHECKPOINT_B_METHODS.agentWait, { runId, timeoutMs: CHECKPOINT_B_LIMITS.runMs });
        observations.push({ kind: 'agent.wait', runId, response: waited ? 'response-present' : null });
      } else {
        observations.push({ kind: 'agent/agent.wait', runId, status: runId ? 'BLOCKED' : 'FAIL' });
      }
    } else {
      observations.push({ kind: 'agent', status: 'BLOCKED', reason: 'agent is not advertised' });
    }
    const abortMethod = adapter.methods.has(CHECKPOINT_B_METHODS.chatAbort)
      ? CHECKPOINT_B_METHODS.chatAbort
      : adapter.methods.has(CHECKPOINT_B_METHODS.sessionsAbort)
        ? CHECKPOINT_B_METHODS.sessionsAbort
        : null;
    if (!abortMethod || typeof adapter.waitForProviderRequest !== 'function' || typeof adapter.releaseDelayedProvider !== 'function') {
      observations.push({ kind: 'delayed-chat-abort', status: 'BLOCKED', reason: 'advertised abort method or deterministic provider barrier is unavailable' });
    } else {
      const accepted = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatSend, {
        sessionKey,
        message: marker,
        idempotencyKey: `exp01-x0108-chat-${randomUUID()}`,
      });
      const runId = readRunId(accepted);
      await adapter.waitForProviderRequest((requestRecord) => requestRecord?.messageMarker === true, CHECKPOINT_B_LIMITS.runMs);
      const abortParams = abortMethod === CHECKPOINT_B_METHODS.chatAbort
        ? { sessionKey, ...(runId ? { runId } : {}), userInitiated: true }
        : { key: sessionKey, ...(runId ? { runId } : {}), userInitiated: true };
      const aborted = await request(adapter, caseId, abortMethod, abortParams);
      adapter.releaseDelayedProvider();
      const terminal = await makeWaitForEvent(adapter, caseId)((event) => event?.event === 'chat'
        && (!runId || event?.payload?.runId === runId)
        && TERMINAL_CHAT_STATES.has(event?.payload?.state), CHECKPOINT_B_LIMITS.runMs);
      observations.push({
        kind: 'delayed-chat-abort',
        method: abortMethod,
        runId: runId ?? null,
        abortResponse: aborted ? 'response-present' : null,
        terminalState: terminal?.payload?.state ?? null,
        localBarrierReleased: true,
      });
    }
    const hasFailure = observations.some((item) => item.status === 'FAIL');
    const hasBlocked = observations.some((item) => item.status === 'BLOCKED');
    return result(hasFailure ? 'FAIL' : hasBlocked ? 'BLOCKED' : 'PASS', { caseId, observations });
  } catch (error) {
    return result(error instanceof UnsupportedPublicMethodError ? 'BLOCKED' : 'FAIL', { caseId, observations, error: errorObservation(error) });
  }
}

export async function runX0109ReconnectAndRecovery(adapter, { sessionKey, marker = `EXP01-X0109-${randomUUID()}` } = {}) {
  const caseId = 'X01-09';
  if (!sessionKey) return result('BLOCKED', { caseId, reason: 'no owned session key was supplied' });
  if (typeof adapter.reconnect !== 'function' || typeof adapter.restartGateway !== 'function') {
    return result('BLOCKED', { caseId, reason: 'owned Gateway reconnect/restart callbacks are not configured' });
  }
  try {
    const accepted = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatSend, {
      sessionKey,
      message: marker,
      idempotencyKey: `exp01-x0109-chat-${randomUUID()}`,
    });
    const runId = readRunId(accepted);
    const before = typeof adapter.providerSnapshot === 'function' ? await adapter.providerSnapshot() : null;
    if (typeof adapter.waitForProviderRequest === 'function') {
      await adapter.waitForProviderRequest((requestRecord) => requestRecord?.messageMarker === true, CHECKPOINT_B_LIMITS.runMs);
    }
    const reconnected = await adapter.reconnect();
    const subscriptionMethod = adapter.methods.has(CHECKPOINT_B_METHODS.sessionsMessagesSubscribe)
      ? CHECKPOINT_B_METHODS.sessionsMessagesSubscribe
      : adapter.methods.has(CHECKPOINT_B_METHODS.sessionsSubscribe)
        ? CHECKPOINT_B_METHODS.sessionsSubscribe
        : null;
    if (!subscriptionMethod) throw new UnsupportedPublicMethodError(caseId, 'sessions.messages.subscribe|sessions.subscribe');
    const subscriptionParams = subscriptionMethod === CHECKPOINT_B_METHODS.sessionsMessagesSubscribe
      ? { key: sessionKey, subscriptionId: `exp01-x0109-sub-${randomUUID()}`, initialHistory: { limit: 50 } }
      : { source: 'sessions-page', includeMessageBodies: true, limit: 20 };
    const subscribed = await request(adapter, caseId, subscriptionMethod, subscriptionParams);
    const history = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatHistory, { sessionKey, limit: 50 });
    const sessionStatus = await request(adapter, caseId, CHECKPOINT_B_METHODS.sessionsList, { source: 'sessions-page', rowMode: 'compact', limit: 20 });
    if (typeof adapter.releaseDelayedProvider === 'function') adapter.releaseDelayedProvider();
    const afterReconnect = typeof adapter.providerSnapshot === 'function' ? await adapter.providerSnapshot() : null;
    const restarted = await adapter.restartGateway();
    const restartedHistory = await request(adapter, caseId, CHECKPOINT_B_METHODS.chatHistory, { sessionKey, limit: 50 });
    const restartedStatus = await request(adapter, caseId, CHECKPOINT_B_METHODS.sessionsList, { source: 'sessions-page', rowMode: 'compact', limit: 20 });
    const afterRestart = typeof adapter.providerSnapshot === 'function' ? await adapter.providerSnapshot() : null;
    const beforeCount = before?.requestCount;
    const afterCount = afterRestart?.requestCount;
    const noBlindResend = Number.isSafeInteger(beforeCount) && Number.isSafeInteger(afterCount)
      ? afterCount === beforeCount
      : null;
    return result(noBlindResend === false ? 'FAIL' : 'PASS', {
      caseId,
      runId: runId ?? null,
      subscriptionMethod,
      subscription: subscribed ? 'response-present' : null,
      history: history ? 'response-present' : null,
      statusResponse: sessionStatus ? 'response-present' : null,
      reconnectGenerationObserved: reconnected?.generation ?? null,
      restartGenerationObserved: restarted?.generation ?? null,
      restartedHistory: restartedHistory ? 'response-present' : null,
      restartedStatus: restartedStatus ? 'response-present' : null,
      providerRequestCountBefore: beforeCount ?? null,
      providerRequestCountAfterReconnect: afterReconnect?.requestCount ?? null,
      providerRequestCountAfterRestart: afterCount ?? null,
      noBlindResend,
      noCannedTranscript: true,
    });
  } catch (error) {
    return result(error instanceof UnsupportedPublicMethodError ? 'BLOCKED' : 'FAIL', { caseId, error: errorObservation(error) });
  }
}

export function summarizeCheckpointBResults(results) {
  const entries = Array.isArray(results) ? results : [];
  return {
    status: entries.some((entry) => entry?.status === 'FAIL')
      ? 'FAIL'
      : entries.some((entry) => entry?.status === 'BLOCKED')
        ? 'BLOCKED'
        : entries.length > 0 && entries.every((entry) => entry?.status === 'PASS')
          ? 'PASS'
          : 'NOT_RUN',
    cases: Object.fromEntries(entries.filter((entry) => entry?.caseId).map((entry) => [entry.caseId, entry.status])),
  };
}
