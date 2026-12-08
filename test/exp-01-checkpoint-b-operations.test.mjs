import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CHECKPOINT_B_LIMITS,
  CHECKPOINT_B_METHODS,
  createPublicOperationAdapter,
  runX0105AuthenticationCases,
  runX0106LeastPrivilege,
  runX0107SessionAndChat,
  runX0108StatusAndCancellation,
  runX0109ReconnectAndRecovery,
  validateStandaloneOperationSelector,
  summarizeCheckpointBResults,
} from '../experiments/exp-01/checkpoint-b-operations.mjs';
import {
  classifyGatewayRequestTiming,
  extractMockProviderMessageText,
  reconcileX0107ProviderRequests,
  validateX0107MockModelConfiguration,
  X0107_MOCK_MODEL_CONFIG,
} from '../experiments/exp-01/checkpoint-b-runtime.mjs';

const assistantMarker = 'SYNTHETIC-ASSISTANT-MARKER';
let preparedFixtureCounter = 0;

function eventWaiter(events) {
  return async (predicate, _timeoutMs, { signal } = {}) => {
    const event = events.find(predicate);
    if (!event) throw new Error('synthetic event barrier was not satisfied');
    if (signal?.aborted) throw signal.reason ?? new Error('synthetic event wait aborted');
    return event;
  };
}

function syntheticAdapter({
  includeOptional = true,
  malformedCode = 'INVALID_REQUEST',
  finalForCancel = false,
  providerDispatchDelayMs = 0,
  duplicateDispatch = false,
  wrongRunId = false,
  wrongSessionKey = false,
  missingProviderAccounting = false,
  terminalState = 'final',
  historyMode = 'assistant',
  inconsistentAssistant = false,
  agentWaitStatus = 'ok',
  omitAbortEvent = false,
  abortEventWrongSession = false,
  replaceDelta = false,
  staleConnectionEvidence = true,
  reusedGeneration = false,
  reconnectUnauthenticated = false,
  missingSubscriptionConfirmation = false,
  wrongRecoveryHistory = false,
  wrongRecoveryStatus = false,
  incompleteProcessTree = false,
  differentProfile = false,
  lostTerminal = false,
  duplicateDispatchAfterReconnect = false,
  delayedCleanupFailure = false,
  staleEventCursor = false,
  missingOldListener = false,
  activeRecoveryStatus = false,
  successfulTerminalBeforeProvider = false,
} = {}) {
  const events = [];
  const providerRequests = [];
  const idempotentRuns = new Map();
  let requestCount = 0;
  let sessionKey = null;
  let runCounter = 0;
  let connectionGeneration = 'g1';
  let connectionEventCursor = 0;
  let lastRpc = null;
  let mutationStateVersion = 1;
  const requestLog = [];
  const methods = [
    CHECKPOINT_B_METHODS.health,
    CHECKPOINT_B_METHODS.agentsList,
    CHECKPOINT_B_METHODS.sessionsList,
    CHECKPOINT_B_METHODS.configGet,
    CHECKPOINT_B_METHODS.configPatch,
    CHECKPOINT_B_METHODS.sessionsCreate,
    CHECKPOINT_B_METHODS.chatSend,
    CHECKPOINT_B_METHODS.chatHistory,
    CHECKPOINT_B_METHODS.chatAbort,
    CHECKPOINT_B_METHODS.sessionsAbort,
    CHECKPOINT_B_METHODS.sessionsMessagesSubscribe,
  ];
  if (includeOptional) methods.push(CHECKPOINT_B_METHODS.modelsList, CHECKPOINT_B_METHODS.agent, CHECKPOINT_B_METHODS.agentWait);
  const assistantMarkerForMessage = (message) => `${assistantMarker}:${message}`;
  const publishRunEvents = (run) => {
    if (run.message.includes('EXP01-CANCEL') && !finalForCancel) return;
    if (run.message.includes('EXP01-X0109') && lostTerminal) return;
    const eventSessionKey = wrongSessionKey ? `${run.sessionKey}-wrong` : run.sessionKey;
    const firstPart = `${run.assistantMarker}-PART-1`;
    const fullText = `${run.assistantMarker}-PART-1-PART-2`;
    events.push({ event: 'chat', payload: { runId: run.runId, sessionKey: eventSessionKey, seq: ++run.eventSeq, state: 'delta', deltaText: firstPart } });
    events.push({ event: 'chat', payload: { runId: run.runId, sessionKey: eventSessionKey, seq: ++run.eventSeq, state: 'delta', deltaText: replaceDelta ? fullText : '-PART-2', ...(replaceDelta ? { replace: true } : {}) } });
    if (terminalState !== 'unknown') {
      const terminalText = inconsistentAssistant ? `${run.assistantMarker}-STREAMED-DIFFERENT` : fullText;
      events.push({ event: 'chat', payload: { runId: run.runId, sessionKey: eventSessionKey, seq: ++run.eventSeq, state: terminalState, message: { role: 'assistant', content: terminalText } } });
    }
  };
  const dispatchProvider = (run, { emitEvents = true } = {}) => {
    const record = {
      count: null,
      method: 'POST',
      url: '/v1/chat/completions',
      messageMarker: true,
      correlationToken: run.message,
      expectedAssistantMarker: run.assistantMarker,
      delayed: run.message.includes('EXP01-CANCEL') || run.message.includes('EXP01-X0109'),
      inFlight: run.message.includes('EXP01-CANCEL') || run.message.includes('EXP01-X0109'),
      owned: true,
      requestCompleted: true,
      requestConnectionState: 'request-complete',
      cleanupComplete: false,
      responseState: run.message.includes('EXP01-X0109') ? 'pending' : 'completed',
      responseCompleted: run.message.includes('EXP01-X0109') !== true,
    };
    const commit = () => {
      requestCount += 1;
      record.count = requestCount;
      providerRequests.push(record);
      if (emitEvents) publishRunEvents(run);
    };
    if (providerDispatchDelayMs > 0) setTimeout(commit, providerDispatchDelayMs);
    else commit();
    return record;
  };
  const requestImpl = async (method, params) => {
    requestLog.push({ method, params });
    if (method === CHECKPOINT_B_METHODS.configPatch) throw Object.assign(new Error('synthetic expected denial'), { code: 'FORBIDDEN' });
    if (method === CHECKPOINT_B_METHODS.sessionsList && params.limit === 0) throw Object.assign(new Error('synthetic malformed parameters'), { code: malformedCode });
    if (method === CHECKPOINT_B_METHODS.sessionsCreate) {
      sessionKey = params.agentId ? `agent:${params.agentId}:${params.key}` : params.key;
      return { ok: true, key: sessionKey, sessionId: `session-${sessionKey}` };
    }
    if (method === CHECKPOINT_B_METHODS.chatSend) {
      let run = idempotentRuns.get(params.idempotencyKey);
      if (!run) {
        run = {
          runId: `run-${++runCounter}`,
          sessionKey: params.sessionKey,
          sessionId: `session-${params.sessionKey}`,
          message: params.message,
          assistantMarker: assistantMarkerForMessage(params.message),
          eventSeq: 0,
        };
        idempotentRuns.set(params.idempotencyKey, run);
        if (successfulTerminalBeforeProvider) {
          events.push({
            event: 'chat',
            payload: {
              runId: run.runId,
              sessionKey: run.sessionKey,
              seq: ++run.eventSeq,
              state: 'final',
              message: { role: 'assistant', content: `${run.assistantMarker}-PART-1-PART-2` },
            },
          });
        }
        dispatchProvider(run);
      } else if (duplicateDispatch) {
        dispatchProvider(run, { emitEvents: false });
      }
      return { runId: wrongRunId ? `${run.runId}-wrong` : run.runId, status: 'started', sessionKey: run.sessionKey };
    }
    if (method === CHECKPOINT_B_METHODS.agent) return { runId: `agent-${++runCounter}`, sessionKey: params.sessionKey };
    if (method === CHECKPOINT_B_METHODS.agentWait) return { runId: params.runId, status: agentWaitStatus };
    if (method === CHECKPOINT_B_METHODS.chatAbort || method === CHECKPOINT_B_METHODS.sessionsAbort) {
      const runId = params.runId;
      const targetKey = params.sessionKey ?? params.key;
      const run = [...idempotentRuns.values()].find((entry) => entry.runId === runId);
      if (!omitAbortEvent) events.push({ event: 'chat', payload: { runId, sessionKey: abortEventWrongSession ? `${targetKey}-wrong` : targetKey, seq: run ? ++run.eventSeq : 0, state: 'aborted' } });
      if (method === CHECKPOINT_B_METHODS.chatAbort) return { ok: true, aborted: true, runIds: [runId] };
      return { ok: true, abortedRunId: runId, status: 'aborted' };
    }
    if (method === CHECKPOINT_B_METHODS.chatHistory) {
      const sessionRuns = [...idempotentRuns.values()].filter((entry) => entry.sessionKey === params.sessionKey);
      const run = sessionRuns.find((entry) => entry.message.includes('EXP01-X0109')) ?? sessionRuns[0];
      const recoveryRun = run?.message.includes('EXP01-X0109') === true;
      const responseSessionKey = wrongSessionKey || (recoveryRun && wrongRecoveryHistory) ? `${params.sessionKey}-wrong` : params.sessionKey;
      if (!run) return { sessionKey: responseSessionKey, sessionId: `session-${responseSessionKey}`, messages: [] };
      const messages = historyMode === 'user-only' || (recoveryRun && lostTerminal)
        ? [{ role: 'user', content: run.message, runId: run.runId, sessionKey: run.sessionKey }]
        : [
          { role: 'user', content: run.message, runId: run.runId, sessionKey: run.sessionKey },
          { role: 'assistant', content: inconsistentAssistant ? `${run.assistantMarker}-PERSISTED-DIFFERENT` : `${run.assistantMarker}-PART-1-PART-2`, runId: run.runId, sessionKey: run.sessionKey },
        ];
      return { sessionKey: responseSessionKey, sessionId: `session-${responseSessionKey}`, messages };
    }
    if (method === CHECKPOINT_B_METHODS.sessionsMessagesSubscribe) return { key: missingSubscriptionConfirmation ? `${params.key}-wrong` : params.key, subscriptionId: params.subscriptionId };
    if (method === CHECKPOINT_B_METHODS.health) return { ok: true, coreReady: true, ts: 1, durationMs: 1, channels: {}, channelOrder: [], channelLabels: {}, heartbeatSeconds: 0, agents: [], sessions: { path: '/synthetic/session-store', count: 0, recent: [] } };
    if (method === CHECKPOINT_B_METHODS.agentsList) return { defaultId: 'main', mainKey: 'main', scope: 'global', agents: [{ id: 'main' }] };
    if (method === CHECKPOINT_B_METHODS.configGet) return {
      config: {
        syntheticVersion: mutationStateVersion,
        gateway: { controlUi: { communityInvite: false } },
      },
      hash: 'synthetic-config-hash',
    };
    if (method === CHECKPOINT_B_METHODS.sessionsList) {
      const runs = [...idempotentRuns.values()].filter((entry) => entry.sessionKey === sessionKey);
      const recoveryRun = runs.find((entry) => entry.message.includes('EXP01-X0109'));
      return { sessions: sessionKey ? [{ key: sessionKey, sessionId: `session-${sessionKey}`, runIds: wrongRecoveryStatus && recoveryRun ? ['wrong-run-id'] : runs.map((entry) => entry.runId), ...(activeRecoveryStatus && recoveryRun ? { activeRunIds: [recoveryRun.runId], hasActiveRun: true } : {}) }] : [] };
    }
    if (method === CHECKPOINT_B_METHODS.modelsList) return { models: [] };
    return { ok: true };
  };
  const request = async (method, params) => {
    try {
      const response = await requestImpl(method, params);
      lastRpc = { method, ok: true };
      return response;
    } catch (error) {
      lastRpc = { method, ok: false };
      throw error;
    }
  };
  const adapter = createPublicOperationAdapter({
    request,
    advertisedMethods: methods,
    waitForEvent: eventWaiter(events),
    readEvents: () => events.slice(),
    waitForProviderRequest: async (predicate, timeoutMs = CHECKPOINT_B_LIMITS.runMs, { signal } = {}) => {
      const startedAt = Date.now();
      while (Date.now() - startedAt <= timeoutMs) {
        const match = providerRequests.find(predicate);
        if (match) return match;
        if (signal?.aborted) throw signal.reason ?? new Error('synthetic provider wait aborted');
        await new Promise((resolve) => setTimeout(resolve, Math.min(5, Math.max(1, timeoutMs - (Date.now() - startedAt)))));
      }
      throw new Error('synthetic provider barrier was not satisfied');
    },
    releaseDelayedProvider: ({ correlationToken } = {}) => {
      for (const record of providerRequests) {
        if (!correlationToken || record.correlationToken === correlationToken) {
          if (!delayedCleanupFailure) {
            record.inFlight = false;
            record.cleanupComplete = true;
            record.responseState = 'completed';
            record.responseCompleted = true;
            record.requestConnectionState = 'request-complete';
          }
        }
      }
    },
    providerStateSnapshot: async () => ({
      activeCorrelationTokens: providerRequests.filter((record) => record.inFlight === true).map((record) => record.correlationToken),
      ownedCorrelationTokens: providerRequests.filter((record) => record.owned === true && record.cleanupComplete !== true).map((record) => record.correlationToken),
      requestStates: providerRequests.map((record) => ({ ...record })),
    }),
    providerSnapshot: async () => missingProviderAccounting
      ? { capExceeded: requestCount > CHECKPOINT_B_LIMITS.maxMockRequests }
      : { requestCount, capExceeded: requestCount > CHECKPOINT_B_LIMITS.maxMockRequests },
    mutationStateSnapshot: async () => ({
      complete: true,
      source: 'config.get',
      digest: String(mutationStateVersion),
      baseHash: 'synthetic-config-hash',
      configPathPresent: true,
      configPathValue: false,
    }),
    rpcAuditSnapshot: async () => ({ last: lastRpc }),
    disconnect: async () => ({ closed: true, transportClosed: true, generationBefore: 'g1', closeGeneration: 'g1', staleEventsIgnored: staleConnectionEvidence }),
    reconnect: async () => {
      if (duplicateDispatchAfterReconnect) {
        const run = [...idempotentRuns.values()].find((entry) => entry.message.includes('EXP01-X0109'));
        if (run) dispatchProvider(run, { emitEvents: false });
      }
      connectionGeneration = reusedGeneration ? 'g1' : 'g2';
      const eventCursorBefore = connectionEventCursor;
      const eventCursor = staleEventCursor ? eventCursorBefore : ++connectionEventCursor;
      return { authenticated: !reconnectUnauthenticated, generationBefore: 'g1', generationAfter: connectionGeneration, eventGeneration: connectionGeneration, connectionAttemptId: 'synthetic-reconnect-attempt', eventCursorBefore, eventCursor, authority: { role: 'operator', scopes: ['operator.read', 'operator.write'] }, staleEventsIgnored: staleConnectionEvidence, authLifecycle: { distinct: !reusedGeneration, authenticated: !reconnectUnauthenticated } };
    },
    restartGateway: async () => { connectionGeneration = 'g3'; const eventCursorBefore = connectionEventCursor; const eventCursor = staleEventCursor ? eventCursorBefore : ++connectionEventCursor; return { owned: true, sameProfile: !differentProfile, oldExited: true, oldProcessTreeCaptured: !incompleteProcessTree, oldDescendantsExited: !incompleteProcessTree, oldListenerClosed: !incompleteProcessTree && !missingOldListener, newProcessTreeCaptured: !incompleteProcessTree, boundAddressVerified: !incompleteProcessTree, readinessVerified: !incompleteProcessTree, transportClosed: true, authenticated: true, generationBefore: 'g2', generationAfter: 'g3', eventGeneration: 'g3', connectionAttemptId: 'synthetic-restart-attempt', eventCursorBefore, eventCursor, authority: { role: 'operator', scopes: ['operator.read', 'operator.write'] }, staleEventsIgnored: staleConnectionEvidence, authLifecycle: { distinct: true, authenticated: true } }; },
    connectionStateSnapshot: async () => ({ generation: connectionGeneration, authenticated: true, authority: { role: 'operator', scopes: ['operator.read', 'operator.write'] } }),
    adminRequest: request,
    authority: { role: 'operator', scopes: ['operator.read', 'operator.write'] },
    authorityIdentity: { deviceId: 'least-priv-device' },
    adminAuthority: { role: 'operator', scopes: ['operator.admin'] },
    adminIdentity: { deviceId: 'admin-device' },
    providerAssistantMarker: assistantMarker,
  });
  return { adapter, events, providerRequests, requestLog, setOwnedSession(session) { adapter.ownedSessionProof = { sessionKey: session.sessionKey, sessionId: session.sessionId, runId: session.runId, sourceCase: 'X01-07' }; } };
}

function validAuthCases(overrides = {}) {
  const negative = (errorCode, extra = {}) => ({ rejected: true, errorCode, applicationRpcCount: 0, applicationRpcUnknownCount: 0, unauthorizedRpcCount: 0, providerRequestCount: 0, sideEffects: { rpcDispatched: false, rpcDispatchUncertain: false, providerDispatched: false }, ...extra });
  return {
    'invalid-bootstrap': async () => negative('AUTH_BOOTSTRAP_TOKEN_INVALID'),
    'incompatible-protocol': async () => negative('PROTOCOL_MISMATCH'),
    'invalid-signature': async () => negative('DEVICE_AUTH_SIGNATURE_INVALID'),
    'challenge-replay': async () => negative('DEVICE_AUTH_NONCE_MISMATCH', {
      challengeCount: 2,
      distinctChallengeCount: 2,
      distinctNonceCount: 2,
      nonceEvidenceComplete: true,
      sameSyntheticIdentity: true,
      firstHandshake: { authenticatedHello: true, challengeNonceDigest: 'nonce-1' },
      secondHandshake: { challengeNonceDigest: 'nonce-2' },
      handshakeAttemptCount: 2,
      distinctHandshakeAttemptCount: 2,
      replayAttempted: true,
    }),
    'unpaired-device': async () => negative('PAIRING_REQUIRED'),
    'revoked-device': async () => negative('AUTH_DEVICE_TOKEN_MISMATCH', {
      revocationAccepted: true,
      revokedDeviceTokenCaptured: true,
      tokenOnlyPositiveControl: true,
      adminAuthorityVerified: true,
      revokedTokenReconnectAttempted: true,
      revokedTokenAuthenticated: false,
      reconnectedWithRevokedToken: true,
    }),
    'synthetic-pairing': async () => ({
      paired: true,
      reconnected: true,
      helloObserved: true,
      initialHelloObserved: true,
      initialConnectionClosed: true,
      issuedDeviceTokenCaptured: true,
      pairedIdentityVerified: true,
      tokenOnlyAuthenticated: true,
      connectionGenerationDistinct: true,
      sharedCredentialFallbackDisabled: true,
      identityDistinct: true,
      effectiveAuthority: { role: 'operator', scopes: ['operator.read', 'operator.write'] },
      applicationRpcCount: 0,
      applicationRpcUnknownCount: 0,
      unauthorizedRpcCount: 0,
      providerRequestCount: 0,
      sideEffects: { rpcDispatched: false, rpcDispatchUncertain: false, providerDispatched: false },
    }),
    ...overrides,
  };
}

async function preparedX0109Fixture(options = {}) {
  const fixture = syntheticAdapter(options);
  const session = await runX0107SessionAndChat(fixture.adapter, {
    sessionKey: options.sessionKey ?? `exp01-x0109-${++preparedFixtureCounter}`,
    marker: options.seedMarker ?? 'EXP01-X0107-RECONNECT-PREREQUISITE',
  });
  fixture.setOwnedSession(session);
  return { fixture, session };
}

test('Checkpoint B preserves public method names and physical request cap', () => {
  assert.equal(CHECKPOINT_B_METHODS.chatSend, 'chat.send');
  assert.equal(CHECKPOINT_B_METHODS.sessionsMessagesSubscribe, 'sessions.messages.subscribe');
  assert.equal(CHECKPOINT_B_LIMITS.maxMockRequests, 10);
});

test('X01-05 stays BLOCKED when authentication adapters are absent', async () => {
  const outcome = await runX0105AuthenticationCases();
  assert.equal(outcome.status, 'BLOCKED');
  assert.equal(outcome.observations.length, 7);
  assert.ok(outcome.observations.every((entry) => entry.status === 'BLOCKED'));
});

test('X01-05 requires exact public error classification and side-effect evidence', async () => {
  const outcome = await runX0105AuthenticationCases({ cases: validAuthCases({
    'challenge-replay': async () => ({ rejected: true, errorCode: 'TIMEOUT', timeout: true, unauthorizedRpcCount: 0, providerRequestCount: 0, sideEffects: { rpcDispatched: false, providerDispatched: false } }),
  }) });
  assert.equal(outcome.status, 'FAIL');
  assert.equal(outcome.observations.find((entry) => entry.caseId === 'challenge-replay').status, 'FAIL');
});

test('X01-05 separates application RPC accounting from the authentication handshake', async () => {
  const outcome = await runX0105AuthenticationCases({ cases: validAuthCases({
    'invalid-bootstrap': async () => ({
      rejected: true,
      errorCode: 'AUTH_BOOTSTRAP_TOKEN_INVALID',
      applicationRpcCount: 1,
      applicationRpcUnknownCount: 0,
      unauthorizedRpcCount: 1,
      applicationRpcAudit: [{ phase: 'application-rpc', method: 'health', dispatch: 'confirmed-by-response', response: 'error' }],
      providerRequestCount: 0,
      sideEffects: { rpcDispatched: true, rpcDispatchUncertain: false, providerDispatched: false },
    }),
  }) });
  const observation = outcome.observations.find((entry) => entry.caseId === 'invalid-bootstrap');
  assert.equal(observation.status, 'FAIL');
  assert.equal(observation.observation.applicationRpcAudit[0].method, 'health');
});

test('GatewayClient connect timing is recorded as handshake, not application RPC', () => {
  assert.deepEqual(classifyGatewayRequestTiming({ id: 1, method: 'connect', ok: false, errorCode: 'INVALID_REQUEST', durationMs: 3 }), {
    phase: 'authentication-handshake',
    handshake: true,
    method: 'connect',
    requestId: '<request-id>',
    dispatch: 'confirmed-by-response',
    response: 'error',
    errorCode: 'INVALID_REQUEST',
    durationMs: 3,
  });
  assert.equal(classifyGatewayRequestTiming({ id: 2, method: 'health', ok: true, durationMs: 4 }).phase, 'application-rpc');
});

test('X01-05 challenge replay requires two distinct handshakes and stale-signature evidence', async () => {
  const complete = await runX0105AuthenticationCases({ cases: validAuthCases({
    'challenge-replay': async () => ({
      rejected: true,
      errorCode: 'DEVICE_AUTH_NONCE_MISMATCH',
      challengeCount: 2,
      distinctChallengeCount: 2,
      distinctNonceCount: 2,
      nonceEvidenceComplete: true,
      sameSyntheticIdentity: true,
      firstHandshake: { authenticatedHello: true, challengeNonceDigest: 'nonce-1' },
      secondHandshake: { challengeNonceDigest: 'nonce-2' },
      distinctHandshakeAttemptCount: 2,
      replayAttempted: true,
      applicationRpcCount: 0,
      applicationRpcUnknownCount: 0,
      unauthorizedRpcCount: 0,
      providerRequestCount: 0,
      sideEffects: { rpcDispatched: false, rpcDispatchUncertain: false, providerDispatched: false },
    }),
  }) });
  assert.equal(complete.observations.find((entry) => entry.caseId === 'challenge-replay').status, 'PASS');
  const singleHandshake = await runX0105AuthenticationCases({ cases: validAuthCases({
    'challenge-replay': async () => ({
      rejected: true,
      errorCode: 'DEVICE_AUTH_NONCE_MISMATCH',
      challengeCount: 1,
      distinctChallengeCount: 1,
      distinctNonceCount: 1,
      nonceEvidenceComplete: false,
      sameSyntheticIdentity: true,
      firstHandshake: { authenticatedHello: true, challengeNonceDigest: 'nonce-1' },
      secondHandshake: {},
      distinctHandshakeAttemptCount: 1,
      replayAttempted: false,
      applicationRpcCount: 0,
      applicationRpcUnknownCount: 0,
      unauthorizedRpcCount: 0,
      providerRequestCount: 0,
      sideEffects: { rpcDispatched: false, rpcDispatchUncertain: false, providerDispatched: false },
    }),
  }) });
  assert.equal(singleHandshake.observations.find((entry) => entry.caseId === 'challenge-replay').status, 'FAIL');

  const signatureRejected = await runX0105AuthenticationCases({ cases: validAuthCases({
    'challenge-replay': async () => ({
      rejected: true,
      errorCode: 'DEVICE_AUTH_SIGNATURE_INVALID',
      challengeCount: 2,
      distinctChallengeCount: 2,
      distinctNonceCount: 2,
      nonceEvidenceComplete: true,
      sameSyntheticIdentity: true,
      firstHandshake: { authenticatedHello: true, challengeNonceDigest: 'nonce-1' },
      secondHandshake: { challengeNonceDigest: 'nonce-2' },
      distinctHandshakeAttemptCount: 2,
      replayAttempted: true,
      applicationRpcCount: 0,
      applicationRpcUnknownCount: 0,
      unauthorizedRpcCount: 0,
      providerRequestCount: 0,
      sideEffects: { rpcDispatched: false, rpcDispatchUncertain: false, providerDispatched: false },
    }),
  }) });
  assert.equal(signatureRejected.observations.find((entry) => entry.caseId === 'challenge-replay').status, 'PASS');
});

test('X01-05 pairing acceptance requires an actual pairing transition and reconnect', async () => {
  const outcome = await runX0105AuthenticationCases({ cases: validAuthCases({
    'synthetic-pairing': async () => ({
      paired: false,
      reconnected: false,
      helloObserved: true,
      identityDistinct: true,
      effectiveAuthority: { role: 'operator', scopes: ['operator.read', 'operator.write'] },
      applicationRpcCount: 0,
      applicationRpcUnknownCount: 0,
      unauthorizedRpcCount: 0,
      providerRequestCount: 0,
      sideEffects: { rpcDispatched: false, rpcDispatchUncertain: false, providerDispatched: false },
    }),
  }) });
  assert.equal(outcome.observations.find((entry) => entry.caseId === 'synthetic-pairing').status, 'FAIL');
});

test('X01-05 pairing rejects inferred hello-only and token-less lifecycles', async () => {
  const outcome = await runX0105AuthenticationCases({ cases: validAuthCases({
    'synthetic-pairing': async () => ({
      paired: true,
      reconnected: true,
      helloObserved: true,
      initialHelloObserved: true,
      initialConnectionClosed: false,
      issuedDeviceTokenCaptured: false,
      pairedIdentityVerified: false,
      tokenOnlyAuthenticated: false,
      connectionGenerationDistinct: false,
      sharedCredentialFallbackDisabled: false,
      identityDistinct: true,
      effectiveAuthority: { role: 'operator', scopes: ['operator.read', 'operator.write'] },
      applicationRpcCount: 0,
      applicationRpcUnknownCount: 0,
      unauthorizedRpcCount: 0,
      providerRequestCount: 0,
      sideEffects: { rpcDispatched: false, rpcDispatchUncertain: false, providerDispatched: false },
    }),
  }) });
  assert.equal(outcome.observations.find((entry) => entry.caseId === 'synthetic-pairing').status, 'FAIL');
});

test('X01-05 revocation rejects a result without token-only positive control or admin authority', async () => {
  const outcome = await runX0105AuthenticationCases({ cases: validAuthCases({
    'revoked-device': async () => ({
      rejected: true,
      errorCode: 'AUTH_DEVICE_TOKEN_MISMATCH',
      revocationAccepted: true,
      revokedDeviceTokenCaptured: true,
      tokenOnlyPositiveControl: false,
      adminAuthorityVerified: false,
      revokedTokenReconnectAttempted: true,
      revokedTokenAuthenticated: false,
      reconnectedWithRevokedToken: true,
      applicationRpcCount: 0,
      applicationRpcUnknownCount: 0,
      unauthorizedRpcCount: 0,
      providerRequestCount: 0,
      sideEffects: { rpcDispatched: false, rpcDispatchUncertain: false, providerDispatched: false },
    }),
  }) });
  assert.equal(outcome.observations.find((entry) => entry.caseId === 'revoked-device').status, 'FAIL');
});

test('X01-05 challenge replay rejects same-nonce or missing-nonce evidence', async () => {
  const sameNonce = await runX0105AuthenticationCases({ cases: validAuthCases({
    'challenge-replay': async () => ({
      ...await validAuthCases()['challenge-replay'](),
      firstHandshake: { challengeNonceDigest: 'same' },
      secondHandshake: { challengeNonceDigest: 'same' },
    }),
  }) });
  assert.equal(sameNonce.observations.find((entry) => entry.caseId === 'challenge-replay').status, 'FAIL');

  const missingNonce = await runX0105AuthenticationCases({ cases: validAuthCases({
    'challenge-replay': async () => ({
      ...await validAuthCases()['challenge-replay'](),
      nonceEvidenceComplete: false,
      distinctNonceCount: 0,
      firstHandshake: { challengeNonceDigest: null },
      secondHandshake: { challengeNonceDigest: null },
    }),
  }) });
  assert.equal(missingNonce.observations.find((entry) => entry.caseId === 'challenge-replay').status, 'FAIL');
});

test('X01-05 challenge replay rejects a failed initial handshake', async () => {
  const outcome = await runX0105AuthenticationCases({ cases: validAuthCases({
    'challenge-replay': async () => ({
      ...await validAuthCases()['challenge-replay'](),
      firstHandshake: { authenticatedHello: false, challengeNonceDigest: 'nonce-1' },
    }),
  }) });
  assert.equal(outcome.observations.find((entry) => entry.caseId === 'challenge-replay').status, 'FAIL');
});

test('X01-05 records unexpected authenticated hellos instead of assuming absent authority', async () => {
  const cases = validAuthCases();
  const baseline = await cases['invalid-bootstrap']();
  const outcome = await runX0105AuthenticationCases({ cases: {
    ...cases,
    'invalid-bootstrap': async () => ({ ...baseline, effectiveAuthority: { role: 'operator', scopes: ['operator.read'] }, unexpectedAuthenticatedHello: true }),
  } });
  const observation = outcome.observations.find((entry) => entry.caseId === 'invalid-bootstrap');
  assert.equal(observation.status, 'FAIL');
  assert.deepEqual(observation.observation.effectiveAuthority, { role: 'operator', scopes: ['operator.read'] });
});

test('X01-05 accepts only the pinned auth classifications and verified revocation path', async () => {
  const outcome = await runX0105AuthenticationCases({ cases: validAuthCases() });
  assert.equal(outcome.status, 'PASS');
  assert.equal(outcome.observations.find((entry) => entry.caseId === 'invalid-bootstrap').observation.errorCode, 'AUTH_BOOTSTRAP_TOKEN_INVALID');
  assert.equal(outcome.observations.find((entry) => entry.caseId === 'revoked-device').observation.errorCode, 'AUTH_DEVICE_TOKEN_MISMATCH');
  const widened = await runX0105AuthenticationCases({ cases: validAuthCases({
    'invalid-bootstrap': async () => ({ rejected: true, errorCode: 'AUTH_TOKEN_MISMATCH', unauthorizedRpcCount: 0, providerRequestCount: 0, sideEffects: { rpcDispatched: false, providerDispatched: false } }),
  }) });
  assert.equal(widened.observations.find((entry) => entry.caseId === 'invalid-bootstrap').status, 'FAIL');
});

test('X01-06 requires effective authority, a separate admin identity and exact denials', async () => {
  const fixture = syntheticAdapter();
  const { adapter } = fixture;
  const outcome = await runX0106LeastPrivilege(adapter);
  assert.equal(outcome.status, 'PASS');
  assert.equal(outcome.writePositiveControl.status, 'PASS');
  assert.equal(outcome.writePositiveControl.method, CHECKPOINT_B_METHODS.sessionsCreate);
  assert.equal(outcome.writePositiveControl.stateChange, true);
  assert.equal(outcome.writePositiveControl.providerDelta, 0);
  assert.equal(outcome.forbiddenMutation.status, 'PASS');
  assert.equal(outcome.malformedParameters.status, 'PASS');
  const forbiddenMutationCall = fixture.requestLog.find((entry) => entry.method === CHECKPOINT_B_METHODS.configPatch);
  assert.deepEqual(forbiddenMutationCall.params, {
    raw: '{"gateway":{"controlUi":{"communityInvite":true}}}',
    baseHash: 'synthetic-config-hash',
    response: 'summary',
  });
  const wrongCode = await runX0106LeastPrivilege(syntheticAdapter({ malformedCode: 'FORBIDDEN' }).adapter);
  assert.equal(wrongCode.status, 'FAIL');
  const noRpcAudit = syntheticAdapter();
  noRpcAudit.adapter.rpcAuditSnapshot = undefined;
  const unaudited = await runX0106LeastPrivilege(noRpcAudit.adapter);
  assert.equal(unaudited.status, 'FAIL');
  const missingState = syntheticAdapter();
  missingState.adapter.mutationStateSnapshot = undefined;
  const noStateEvidence = await runX0106LeastPrivilege(missingState.adapter);
  assert.equal(noStateEvidence.status, 'BLOCKED');
  const changingState = syntheticAdapter();
  let stateRead = 0;
  changingState.adapter.mutationStateSnapshot = async () => ({
    complete: true,
    source: 'config.get',
    digest: String(++stateRead),
    baseHash: 'synthetic-config-hash',
    configPathPresent: true,
    configPathValue: false,
  });
  const stateChanged = await runX0106LeastPrivilege(changingState.adapter);
  assert.equal(stateChanged.status, 'FAIL');
  const nonAdmin = syntheticAdapter();
  nonAdmin.adapter.adminAuthority = { role: 'operator', scopes: ['operator.read', 'operator.write'] };
  const missingAdminScope = await runX0106LeastPrivilege(nonAdmin.adapter);
  assert.equal(missingAdminScope.status, 'BLOCKED');
});

test('X01-06 requires the sessions.create response and owned state transition', async () => {
  const fixture = syntheticAdapter();
  const originalRequest = fixture.adapter.request;
  fixture.adapter.request = async (method, params, options) => {
    const response = await originalRequest(method, params, options);
    if (method === CHECKPOINT_B_METHODS.sessionsCreate) return { ok: true, key: `${params.key}-wrong`, sessionId: 'wrong-session' };
    return response;
  };
  const outcome = await runX0106LeastPrivilege(fixture.adapter);
  assert.equal(outcome.status, 'FAIL');
  assert.match(outcome.reason, /expected response and owned state change/u);
});

test('X01-06 binds an unqualified request key to the pinned canonical agent key', async () => {
  const fixture = syntheticAdapter();
  const outcome = await runX0106LeastPrivilege(fixture.adapter);
  assert.equal(outcome.status, 'PASS');
  assert.match(outcome.writePositiveControl.canonicalKey, /^agent:main:exp01-x0106-write-/u);
  assert.equal(outcome.writePositiveControl.returnedKey, outcome.writePositiveControl.canonicalKey);
  assert.equal(outcome.writePositiveControl.returnedSessionId, `session-${outcome.writePositiveControl.canonicalKey}`);
  const create = fixture.requestLog.find((entry) => entry.method === CHECKPOINT_B_METHODS.sessionsCreate);
  const list = fixture.requestLog
    .filter((entry) => entry.method === CHECKPOINT_B_METHODS.sessionsList && entry.params.limit === 20)
    .at(-1);
  assert.equal(create.params.agentId, 'main');
  assert.equal(list.params.agentId, 'main');
  assert.equal(list.params.includeGlobal, true);
  assert.equal(list.params.includeUnknown, true);
});

test('X01-06 rejects an arbitrary returned key even when the response is otherwise successful', async () => {
  const fixture = syntheticAdapter();
  const originalRequest = fixture.adapter.request;
  fixture.adapter.request = async (method, params, options) => {
    const response = await originalRequest(method, params, options);
    if (method === CHECKPOINT_B_METHODS.sessionsCreate) return { ok: true, key: 'agent:other:arbitrary', sessionId: 'arbitrary-session' };
    return response;
  };
  const outcome = await runX0106LeastPrivilege(fixture.adapter);
  assert.equal(outcome.status, 'FAIL');
  assert.equal(outcome.writePositiveControl.returnedKeyMatches, false);
  assert.equal(outcome.writePositiveControl.keyMapping, 'unverified');
  assert.equal(outcome.writePositiveControl.providerDelta, 0);
});

test('X01-06 blocks the guarded config probe when config.get has no projected baseHash', async () => {
  const fixture = syntheticAdapter();
  fixture.adapter.mutationStateSnapshot = async () => ({
    complete: true,
    source: 'config.get',
    digest: 'synthetic-config-digest',
    configPathPresent: true,
    configPathValue: false,
  });
  const outcome = await runX0106LeastPrivilege(fixture.adapter);
  assert.equal(outcome.status, 'BLOCKED');
  assert.match(outcome.reason, /projected baseHash/u);
});

test('X01-06 rejects truthy but contract-invalid positive controls', async () => {
  const fixture = syntheticAdapter();
  const originalRequest = fixture.adapter.request;
  fixture.adapter.request = async (method, params, options) => {
    const response = await originalRequest(method, params, options);
    return method === CHECKPOINT_B_METHODS.health ? { ok: true } : response;
  };
  const outcome = await runX0106LeastPrivilege(fixture.adapter);
  assert.equal(outcome.status, 'FAIL');
});

test('X01-07 requires provider correlation, assistant deltas/final and assistant history', async () => {
  const fixture = syntheticAdapter();
  const outcome = await runX0107SessionAndChat(fixture.adapter, { sessionKey: 'exp01-test-session', marker: 'EXP01-X0107-TEST' });
  assert.equal(outcome.status, 'PASS');
  assert.equal(outcome.agentId, 'main');
  assert.equal(outcome.canonicalSessionKey, 'agent:main:exp01-test-session');
  assert.equal(outcome.returnedSessionKey, outcome.canonicalSessionKey);
  assert.equal(outcome.sessionIdentityMapping, 'requested-key-to-pinned-canonical-agent-key');
  assert.equal(outcome.exactIdempotencyReplay, true);
  assert.equal(outcome.providerRequestDeltaForDuplicate, 0);
  assert.equal(outcome.history, 'assistant-history-match');
});

test('X01-07 mock model preflight accepts the smallest pinned contract-valid configuration and rejects incompatible values', () => {
  assert.deepEqual(validateX0107MockModelConfiguration(X0107_MOCK_MODEL_CONFIG), {
    valid: true,
    contextWindow: 4096,
    contextTokens: 4096,
    maxTokens: 256,
    hardMinimumTokens: 4000,
  });
  assert.throws(() => validateX0107MockModelConfiguration({ ...X0107_MOCK_MODEL_CONFIG, contextTokens: 3999 }), /contextTokens must be at least 4000/iu);
  assert.throws(() => validateX0107MockModelConfiguration({ ...X0107_MOCK_MODEL_CONFIG, contextWindow: 3999 }), /contextWindow must be at least 4000/iu);
  assert.throws(() => validateX0107MockModelConfiguration({ ...X0107_MOCK_MODEL_CONFIG, contextTokens: 8192 }), /must not exceed contextWindow/iu);
});

test('X01-07 mock provider extracts correlation markers from contract-valid structured message content', () => {
  const marker = 'EXP01-B-MOCK-structured-content-X01-07';
  assert.equal(extractMockProviderMessageText(marker), marker);
  assert.equal(extractMockProviderMessageText([{ type: 'text', text: marker }]), marker);
  assert.equal(extractMockProviderMessageText([{ type: 'input_text', input_text: marker }]), marker);
  assert.equal(extractMockProviderMessageText([{ type: 'text', text: marker }, { type: 'text', text: '-suffix' }]), `${marker}\n-suffix`);
  assert.equal(extractMockProviderMessageText([{ type: 'image_url', image_url: { url: 'fixture' } }]), null);
});

test('X01-07 stops the provider barrier on a correlated terminal error', async () => {
  const fixture = syntheticAdapter();
  const originalRequest = fixture.adapter.request;
  fixture.adapter.request = async (method, params, options) => {
    if (method === CHECKPOINT_B_METHODS.chatSend) {
      const runId = 'run-terminal-before-provider';
      fixture.events.push({ event: 'chat', payload: { runId, sessionKey: params.sessionKey, seq: 1, state: 'error', errorMessage: 'mock model rejected' } });
      return { runId, status: 'started', sessionKey: params.sessionKey };
    }
    return originalRequest(method, params, options);
  };
  const outcome = await runX0107SessionAndChat(fixture.adapter, { sessionKey: 'exp01-terminal-before-provider', marker: 'EXP01-X0107-TERMINAL-BEFORE-PROVIDER' });
  assert.equal(outcome.status, 'FAIL');
  assert.equal(outcome.providerDispatchObserved, false);
  assert.equal(outcome.executionOutcome, 'failure');
  assert.equal(outcome.providerBarrierOutcome, 'TERMINAL_EVIDENCE_OBSERVED');
  assert.equal(outcome.terminal.state, 'error');
  assert.equal(fixture.providerRequests.length, 0);
});

test('X01-07 does not treat a successful final event as provider failure', async () => {
  const fixture = syntheticAdapter({ successfulTerminalBeforeProvider: true, providerDispatchDelayMs: 15 });
  const outcome = await runX0107SessionAndChat(fixture.adapter, { sessionKey: 'exp01-final-before-provider', marker: 'EXP01-X0107-FINAL-BEFORE-PROVIDER' });
  assert.equal(outcome.status, 'PASS');
  assert.equal(outcome.executionOutcome, 'success');
  assert.equal(outcome.providerRequestDeltaBeforeDuplicate, 1);
  assert.equal(outcome.exactIdempotencyReplay, true);
});

test('X01-07 preserves unknown when neither provider nor authoritative terminal evidence exists', async () => {
  const fixture = syntheticAdapter();
  const originalRequest = fixture.adapter.request;
  fixture.adapter.request = async (method, params, options) => {
    const response = await originalRequest(method, params, options);
    if (method === CHECKPOINT_B_METHODS.chatSend) {
      fixture.adapter.waitForProviderRequest = async () => { throw new Error('synthetic provider barrier unavailable'); };
      fixture.adapter.waitForEvent = async () => { throw new Error('synthetic terminal evidence unavailable'); };
    }
    return response;
  };
  const outcome = await runX0107SessionAndChat(fixture.adapter, { sessionKey: 'exp01-unknown-provider-barrier', marker: 'EXP01-X0107-UNKNOWN-BARRIER' });
  assert.equal(outcome.status, 'FAIL');
  assert.equal(outcome.executionOutcome, 'unknown');
  assert.equal(outcome.providerBarrierOutcome, 'UNKNOWN_NO_TERMINAL_EVIDENCE');
});

test('X01-07 final provider reconciliation requires exactly one correlated request', () => {
  const evidence = { results: [{ caseId: 'X01-07', providerCorrelationToken: 'marker-1', status: 'PASS' }] };
  assert.equal(reconcileX0107ProviderRequests(evidence, [{ method: 'POST', url: '/v1/chat/completions', correlationToken: 'marker-1' }]).status, 'PASS');
  assert.equal(reconcileX0107ProviderRequests(evidence, [
    { method: 'POST', url: '/v1/chat/completions', correlationToken: 'marker-1' },
    { method: 'POST', url: '/v1/chat/completions', correlationToken: 'marker-1' },
  ]).status, 'FAIL');
  assert.equal(reconcileX0107ProviderRequests(evidence, [
    { method: 'POST', url: '/v1/chat/completions', correlationToken: 'marker-1' },
    { method: 'POST', url: '/v1/chat/completions', correlationToken: 'unexpected' },
  ]).status, 'FAIL');
});

test('X01-07 rejects an arbitrary sessions.create key before streaming or provider dispatch', async () => {
  const fixture = syntheticAdapter();
  const originalRequest = fixture.adapter.request;
  fixture.adapter.request = async (method, params, options) => {
    const response = await originalRequest(method, params, options);
    if (method === CHECKPOINT_B_METHODS.sessionsCreate) return { ok: true, key: 'agent:other:arbitrary', sessionId: 'arbitrary-session' };
    return response;
  };
  const outcome = await runX0107SessionAndChat(fixture.adapter, { sessionKey: 'exp01-x0107-arbitrary-key', marker: 'EXP01-X0107-ARBITRARY-KEY' });
  assert.equal(outcome.status, 'FAIL');
  assert.equal(outcome.sessionIdentityMapping, 'unverified');
  assert.equal(outcome.providerDispatchObserved, false);
  assert.equal(fixture.providerRequests.length, 0);
});

test('X01-07 rejects the old marker-only false-positive path', async () => {
  const fixture = syntheticAdapter();
  const originalRequest = fixture.adapter.request;
  fixture.adapter.request = async (method, params, options) => {
    const response = await originalRequest(method, params, options);
    if (method === CHECKPOINT_B_METHODS.chatHistory) return { messages: [{ role: 'user', content: params.sessionKey }] };
    return response;
  };
  const outcome = await runX0107SessionAndChat(fixture.adapter, { sessionKey: 'exp01-history-mismatch', marker: 'EXP01-X0107-MISMATCH' });
  assert.equal(outcome.status, 'FAIL');
  assert.equal(outcome.historyAssistant, false);
});

test('X01-07 waits for causal provider dispatch before accounting', async () => {
  const fixture = syntheticAdapter({ providerDispatchDelayMs: 15 });
  const outcome = await runX0107SessionAndChat(fixture.adapter, { sessionKey: 'exp01-delayed-dispatch', marker: 'EXP01-X0107-DELAYED' });
  assert.equal(outcome.status, 'PASS');
  assert.equal(outcome.providerRequestDeltaBeforeDuplicate, 1);
});

test('X01-07 reconstructs ordered assistant deltas with replace semantics and validates sessions.create success', async () => {
  const replaced = await runX0107SessionAndChat(syntheticAdapter({ replaceDelta: true }).adapter, { sessionKey: 'exp01-replace-delta', marker: 'EXP01-X0107-REPLACE' });
  assert.equal(replaced.status, 'PASS');
  assert.equal(replaced.streamReconstruction.deltas[1].replace, true);
  assert.equal(replaced.terminalStreamConsistent, true);

  const invalidCreate = syntheticAdapter();
  const originalRequest = invalidCreate.adapter.request;
  invalidCreate.adapter.request = async (method, params, options) => {
    const response = await originalRequest(method, params, options);
    return method === CHECKPOINT_B_METHODS.sessionsCreate ? { ...response, ok: false } : response;
  };
  const rejected = await runX0107SessionAndChat(invalidCreate.adapter, { sessionKey: 'exp01-invalid-create', marker: 'EXP01-X0107-INVALID-CREATE' });
  assert.equal(rejected.status, 'FAIL');
});

test('X01-07 rejects duplicate physical dispatch and identity mismatches', async () => {
  const duplicate = await runX0107SessionAndChat(syntheticAdapter({ duplicateDispatch: true }).adapter, { sessionKey: 'exp01-duplicate-dispatch', marker: 'EXP01-X0107-DUPLICATE' });
  assert.equal(duplicate.status, 'FAIL');
  assert.equal(duplicate.providerRequestDeltaForDuplicate, 1);

  const wrongRun = await runX0107SessionAndChat(syntheticAdapter({ wrongRunId: true }).adapter, { sessionKey: 'exp01-wrong-run', marker: 'EXP01-X0107-WRONG-RUN' });
  assert.equal(wrongRun.status, 'FAIL');

  const wrongSession = await runX0107SessionAndChat(syntheticAdapter({ wrongSessionKey: true }).adapter, { sessionKey: 'exp01-wrong-session', marker: 'EXP01-X0107-WRONG-SESSION' });
  assert.equal(wrongSession.status, 'FAIL');
});

test('X01-07 rejects missing accounting, user-only history and inconsistent assistant output', async () => {
  const missingAccounting = await runX0107SessionAndChat(syntheticAdapter({ missingProviderAccounting: true }).adapter, { sessionKey: 'exp01-missing-accounting', marker: 'EXP01-X0107-MISSING-ACCOUNTING' });
  assert.equal(missingAccounting.status, 'FAIL');

  const userOnly = await runX0107SessionAndChat(syntheticAdapter({ historyMode: 'user-only' }).adapter, { sessionKey: 'exp01-user-only', marker: 'EXP01-X0107-USER-ONLY' });
  assert.equal(userOnly.status, 'FAIL');
  assert.equal(userOnly.historyAssistant, false);

  const inconsistent = await runX0107SessionAndChat(syntheticAdapter({ inconsistentAssistant: true }).adapter, { sessionKey: 'exp01-inconsistent', marker: 'EXP01-X0107-INCONSISTENT' });
  assert.equal(inconsistent.status, 'FAIL');
  assert.equal(inconsistent.terminalHistoryConsistent, false);
});

test('X01-07 distinguishes terminal error, abort and unknown outcomes', async () => {
  const errored = await runX0107SessionAndChat(syntheticAdapter({ terminalState: 'error' }).adapter, { sessionKey: 'exp01-terminal-error', marker: 'EXP01-X0107-ERROR' });
  assert.equal(errored.status, 'FAIL');
  assert.equal(errored.executionOutcome, 'failure');

  const aborted = await runX0107SessionAndChat(syntheticAdapter({ terminalState: 'aborted' }).adapter, { sessionKey: 'exp01-terminal-aborted', marker: 'EXP01-X0107-ABORTED' });
  assert.equal(aborted.status, 'FAIL');
  assert.equal(aborted.executionOutcome, 'cancellation');

  const unknown = await runX0107SessionAndChat(syntheticAdapter({ terminalState: 'unknown' }).adapter, { sessionKey: 'exp01-terminal-unknown', marker: 'EXP01-X0107-UNKNOWN' });
  assert.equal(unknown.status, 'FAIL');
  assert.equal(unknown.executionOutcome, 'unknown');
});

test('X01-08 requires remote aborted terminal evidence and an owned-session prerequisite', async () => {
  const fixture = syntheticAdapter();
  const blocked = await runX0108StatusAndCancellation(fixture.adapter, { sessionKey: 'unowned' });
  assert.equal(blocked.status, 'BLOCKED');
  const session = await runX0107SessionAndChat(fixture.adapter, { sessionKey: 'exp01-recovery-session', marker: 'EXP01-X0107-RECOVERY' });
  fixture.setOwnedSession(session);
  const cancellation = await runX0108StatusAndCancellation(fixture.adapter, { sessionKey: session.sessionKey, marker: 'EXP01-CANCEL-REMOTE' });
  assert.equal(cancellation.status, 'PASS');
  assert.equal(cancellation.observations.at(-1).terminalState, 'aborted');
  const falseFinal = syntheticAdapter({ finalForCancel: true });
  const falseSession = await runX0107SessionAndChat(falseFinal.adapter, { sessionKey: 'exp01-final-cancel', marker: 'EXP01-X0107-FINAL' });
  falseFinal.setOwnedSession(falseSession);
  const falseOutcome = await runX0108StatusAndCancellation(falseFinal.adapter, { sessionKey: falseSession.sessionKey, marker: 'EXP01-CANCEL-FINAL' });
  assert.equal(falseOutcome.status, 'FAIL');
  assert.equal(falseOutcome.observations.at(-1).normalCompletionRace, true);
});

test('X01-08 records local agent.wait timeout without treating it as remote cancellation', async () => {
  const fixture = syntheticAdapter({ agentWaitStatus: 'timeout' });
  const session = await runX0107SessionAndChat(fixture.adapter, { sessionKey: 'exp01-local-wait-timeout', marker: 'EXP01-X0107-LOCAL-WAIT' });
  fixture.setOwnedSession(session);
  const outcome = await runX0108StatusAndCancellation(fixture.adapter, { sessionKey: session.sessionKey, marker: 'EXP01-CANCEL-LOCAL-WAIT' });
  assert.equal(outcome.status, 'PASS');
  const wait = outcome.observations.find((entry) => entry.kind === 'agent-lifecycle');
  assert.equal(wait.localWaitOutcome, 'local-wait-timeout');
  assert.equal(wait.remoteCancellationProven, false);
  assert.equal(outcome.observations.find((entry) => entry.kind === 'delayed-chat-abort').remoteCancellationProven, true);
});

test('X01-08 rejects an acknowledged abort without a correlated aborted terminal', async () => {
  const fixture = syntheticAdapter({ omitAbortEvent: true });
  const session = await runX0107SessionAndChat(fixture.adapter, { sessionKey: 'exp01-abort-no-terminal', marker: 'EXP01-X0107-NO-ABORT-EVENT' });
  fixture.setOwnedSession(session);
  const outcome = await runX0108StatusAndCancellation(fixture.adapter, { sessionKey: session.sessionKey, marker: 'EXP01-CANCEL-NO-TERMINAL' });
  assert.equal(outcome.status, 'FAIL');
  assert.equal(outcome.error.name, 'Error');
});

test('X01-08 rejects incorrect session scope and stale provider barriers', async () => {
  const wrongScope = syntheticAdapter({ abortEventWrongSession: true });
  const wrongSession = await runX0107SessionAndChat(wrongScope.adapter, { sessionKey: 'exp01-wrong-abort-scope', marker: 'EXP01-X0107-WRONG-ABORT-SCOPE' });
  wrongScope.setOwnedSession(wrongSession);
  const wrongOutcome = await runX0108StatusAndCancellation(wrongScope.adapter, { sessionKey: wrongSession.sessionKey, marker: 'EXP01-CANCEL-WRONG-SCOPE' });
  assert.equal(wrongOutcome.status, 'FAIL');

  const stale = syntheticAdapter();
  const staleSession = await runX0107SessionAndChat(stale.adapter, { sessionKey: 'exp01-stale-barrier', marker: 'EXP01-X0107-STALE-BARRIER' });
  stale.setOwnedSession(staleSession);
  const staleRecord = stale.providerRequests[0];
  stale.adapter.waitForProviderRequest = async () => staleRecord;
  const staleOutcome = await runX0108StatusAndCancellation(stale.adapter, { sessionKey: staleSession.sessionKey, marker: 'EXP01-CANCEL-STALE-BARRIER' });
  assert.equal(staleOutcome.status, 'FAIL');
});

test('X01-08 remains explicitly BLOCKED when agent lifecycle methods are not advertised', async () => {
  const fixture = syntheticAdapter({ includeOptional: false });
  const session = await runX0107SessionAndChat(fixture.adapter, { sessionKey: 'exp01-unsupported-agent-lifecycle', marker: 'EXP01-X0107-UNSUPPORTED-AGENT' });
  fixture.setOwnedSession(session);
  const outcome = await runX0108StatusAndCancellation(fixture.adapter, { sessionKey: session.sessionKey, marker: 'EXP01-CANCEL-UNSUPPORTED-AGENT' });
  assert.equal(outcome.status, 'BLOCKED');
  assert.equal(outcome.observations[0].status, 'BLOCKED');
});

test('X01-09 requires distinct generations, restart ownership and complete accounting', async () => {
  const fixture = syntheticAdapter();
  const session = await runX0107SessionAndChat(fixture.adapter, { sessionKey: 'exp01-reconnect-session', marker: 'EXP01-X0107-RECONNECT' });
  fixture.setOwnedSession(session);
  const recovery = await runX0109ReconnectAndRecovery(fixture.adapter, { sessionKey: session.sessionKey, marker: 'EXP01-X0109-RECONNECT' });
  assert.equal(recovery.status, 'PASS');
  assert.equal(recovery.noBlindResend, true);
  assert.equal(recovery.recoveryOutcome, 'restored-terminal');
  const incomplete = syntheticAdapter();
  incomplete.adapter.disconnect = async () => ({ closed: true });
  const incompleteSession = await runX0107SessionAndChat(incomplete.adapter, { sessionKey: 'exp01-missing-generation', marker: 'EXP01-X0107-GENERATION' });
  incomplete.setOwnedSession(incompleteSession);
  const failed = await runX0109ReconnectAndRecovery(incomplete.adapter, { sessionKey: incompleteSession.sessionKey });
  assert.equal(failed.status, 'FAIL');
});

test('X01-09 rejects stale, unauthenticated, reused and unconfirmed reconnect evidence', async () => {
  for (const options of [
    { staleConnectionEvidence: false },
    { staleEventCursor: true },
    { reusedGeneration: true },
    { reconnectUnauthenticated: true },
    { missingSubscriptionConfirmation: true },
  ]) {
    const { fixture, session } = await preparedX0109Fixture(options);
    const outcome = await runX0109ReconnectAndRecovery(fixture.adapter, { sessionKey: session.sessionKey, marker: `EXP01-X0109-ADVERSARIAL-${Object.keys(options)[0]}` });
    assert.equal(outcome.status, 'FAIL', JSON.stringify(options));
  }
});

test('X01-09 rejects wrong recovery identity, profile/process evidence and terminal loss', async () => {
  for (const options of [
    { wrongRecoveryHistory: true, wrongRecoveryStatus: true },
    { differentProfile: true },
    { incompleteProcessTree: true },
    { missingOldListener: true },
    { lostTerminal: true },
    { duplicateDispatchAfterReconnect: true },
    { delayedCleanupFailure: true },
    { missingProviderAccounting: true },
  ]) {
    const { fixture, session } = await preparedX0109Fixture(options.missingProviderAccounting ? {} : options);
    if (options.missingProviderAccounting) fixture.adapter.providerSnapshot = async () => ({ capExceeded: false });
    const outcome = await runX0109ReconnectAndRecovery(fixture.adapter, { sessionKey: session.sessionKey, marker: `EXP01-X0109-ADVERSARIAL-${Object.keys(options)[0]}` });
    assert.equal(outcome.status, 'FAIL', JSON.stringify(options));
  }
});

test('X01-09 separates restored-active recovery from agent completion', async () => {
  const { fixture, session } = await preparedX0109Fixture({ activeRecoveryStatus: true, lostTerminal: true });
  const outcome = await runX0109ReconnectAndRecovery(fixture.adapter, { sessionKey: session.sessionKey, marker: 'EXP01-X0109-RESTORED-ACTIVE' });
  assert.equal(outcome.status, 'FAIL');
  assert.equal(outcome.recoveryOutcome, 'restored-active');
  assert.equal(outcome.recoveryContract.status, 'PASS');
  assert.equal(outcome.agentCompletion.status, 'UNKNOWN');
});

test('X01-08 records the unresolved scope limitation when approved maxConcurrent is one', async () => {
  const fixture = syntheticAdapter();
  fixture.adapter.concurrencyLimit = 1;
  const session = await runX0107SessionAndChat(fixture.adapter, { sessionKey: 'exp01-sequential-negative-control', marker: 'EXP01-X0107-SEQUENTIAL-NEGATIVE' });
  fixture.setOwnedSession(session);
  const outcome = await runX0108StatusAndCancellation(fixture.adapter, { sessionKey: session.sessionKey, marker: 'EXP01-CANCEL-SEQUENTIAL-NEGATIVE' });
  assert.equal(outcome.status, 'BLOCKED');
  assert.equal(outcome.observations.find((entry) => entry.kind === 'delayed-chat-abort').negativeControlMode, 'not-proven-maxConcurrent-1');
  assert.equal(outcome.observations.find((entry) => entry.kind === 'session-abort-scope-control').status, 'BLOCKED');
});

test('X01-09 refuses to start after an unreconciled local wait', async () => {
  const { fixture, session } = await preparedX0109Fixture();
  fixture.adapter.requiresLifecycleReconciliation = true;
  fixture.adapter.lifecycleReconciliation = { sourceCase: 'X01-08', status: 'timeout', terminalKnown: false };
  const outcome = await runX0109ReconnectAndRecovery(fixture.adapter, { sessionKey: session.sessionKey });
  assert.equal(outcome.status, 'BLOCKED');
});

test('summary enforces selected-case completeness and records the first stop', () => {
  const summary = summarizeCheckpointBResults([
    { caseId: 'X01-05', status: 'BLOCKED' },
  ], { selectedCaseIds: ['X01-05', 'X01-06'], stopReason: 'stopped-after-X01-05-BLOCKED' });
  assert.equal(summary.status, 'BLOCKED');
  assert.equal(summary.complete, false);
  assert.deepEqual(summary.missingCaseIds, ['X01-06']);
  assert.deepEqual(summary.firstNonPass, { caseId: 'X01-05', status: 'BLOCKED' });
});

test('unsupported standalone selectors are rejected before runtime startup', () => {
  assert.equal(validateStandaloneOperationSelector('x01-08').accepted, false);
  assert.equal(validateStandaloneOperationSelector('x01-09').status, 'BLOCKED');
  assert.equal(validateStandaloneOperationSelector('x01-05').accepted, true);
});
