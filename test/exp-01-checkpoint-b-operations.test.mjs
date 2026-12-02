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

const assistantMarker = 'SYNTHETIC-ASSISTANT-MARKER';

function eventWaiter(events) {
  return async (predicate) => {
    const event = events.find(predicate);
    if (!event) throw new Error('synthetic event barrier was not satisfied');
    return event;
  };
}

function syntheticAdapter({ includeOptional = true, malformedCode = 'INVALID_REQUEST', finalForCancel = false } = {}) {
  const events = [];
  const providerRequests = [];
  const idempotentRuns = new Map();
  let requestCount = 0;
  let sessionKey = null;
  let runCounter = 0;
  let lastRpc = null;
  let mutationStateVersion = 1;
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
  const requestImpl = async (method, params) => {
    if (method === CHECKPOINT_B_METHODS.configPatch) throw Object.assign(new Error('synthetic expected denial'), { code: 'FORBIDDEN' });
    if (method === CHECKPOINT_B_METHODS.sessionsList && params.limit === 0) throw Object.assign(new Error('synthetic malformed parameters'), { code: malformedCode });
    if (method === CHECKPOINT_B_METHODS.sessionsCreate) {
      sessionKey = params.key;
      return { key: sessionKey, sessionId: `session-${sessionKey}` };
    }
    if (method === CHECKPOINT_B_METHODS.chatSend) {
      let run = idempotentRuns.get(params.idempotencyKey);
      if (!run) {
        run = { runId: `run-${++runCounter}`, sessionKey: params.sessionKey, message: params.message };
        idempotentRuns.set(params.idempotencyKey, run);
        requestCount += 1;
        const delayed = params.message.includes('EXP01-CANCEL') || params.message.includes('EXP01-X0109');
        providerRequests.push({ count: requestCount, method: 'POST', url: '/v1/chat/completions', messageMarker: true, correlationToken: params.message, expectedAssistantMarker: assistantMarker, delayed, inFlight: delayed });
        if (!params.message.includes('EXP01-CANCEL') || finalForCancel) {
          events.push({ event: 'chat', payload: { runId: run.runId, sessionKey: run.sessionKey, state: 'delta', deltaText: `${assistantMarker}-PART-1` } });
          events.push({ event: 'chat', payload: { runId: run.runId, sessionKey: run.sessionKey, state: 'final', message: { role: 'assistant', content: `${assistantMarker}-PART-1-PART-2` } } });
        }
      }
      return { runId: run.runId, sessionKey: run.sessionKey };
    }
    if (method === CHECKPOINT_B_METHODS.agent) return { runId: `agent-${++runCounter}`, sessionKey: params.sessionKey };
    if (method === CHECKPOINT_B_METHODS.agentWait) return { runId: params.runId, status: 'done' };
    if (method === CHECKPOINT_B_METHODS.chatAbort || method === CHECKPOINT_B_METHODS.sessionsAbort) {
      const runId = params.runId;
      events.push({ event: 'chat', payload: { runId, sessionKey: params.sessionKey ?? params.key, state: 'aborted' } });
      return { ok: true, runId };
    }
    if (method === CHECKPOINT_B_METHODS.chatHistory) {
      const run = [...idempotentRuns.values()].find((entry) => entry.sessionKey === params.sessionKey);
      return { messages: run ? [
        { role: 'user', content: run.message, runId: run.runId, sessionKey: run.sessionKey },
        { role: 'assistant', content: `${assistantMarker}-PART-1-PART-2`, runId: run.runId, sessionKey: run.sessionKey },
      ] : [] };
    }
    if (method === CHECKPOINT_B_METHODS.sessionsMessagesSubscribe) return { key: params.key, subscriptionId: params.subscriptionId };
    if (method === CHECKPOINT_B_METHODS.health) return { ok: true };
    if (method === CHECKPOINT_B_METHODS.agentsList) return { agents: [] };
    if (method === CHECKPOINT_B_METHODS.configGet) return { config: { syntheticVersion: mutationStateVersion } };
    if (method === CHECKPOINT_B_METHODS.sessionsList) {
      const runs = [...idempotentRuns.values()].filter((entry) => entry.sessionKey === sessionKey);
      return { sessions: sessionKey ? [{ key: sessionKey, runIds: runs.map((entry) => entry.runId) }] : [] };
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
    waitForProviderRequest: async (predicate) => {
      const match = providerRequests.find(predicate);
      if (!match) throw new Error('synthetic provider barrier was not satisfied');
      return match;
    },
    releaseDelayedProvider: () => {},
    providerSnapshot: async () => ({ requestCount, capExceeded: requestCount > CHECKPOINT_B_LIMITS.maxMockRequests }),
    mutationStateSnapshot: async () => ({ complete: true, source: 'config.get', digest: String(mutationStateVersion) }),
    rpcAuditSnapshot: async () => ({ last: lastRpc }),
    disconnect: async () => ({ closed: true, generationBefore: 'g1' }),
    reconnect: async () => ({ authenticated: true, generationBefore: 'g1', generationAfter: 'g2', authLifecycle: { distinct: true, authenticated: true } }),
    restartGateway: async () => ({ owned: true, sameProfile: true, oldExited: true, newProcessTreeCaptured: true, authenticated: true, generationBefore: 'g2', generationAfter: 'g3', authLifecycle: { distinct: true, authenticated: true } }),
    adminRequest: request,
    authority: { role: 'operator', scopes: ['operator.read', 'operator.write'] },
    authorityIdentity: { deviceId: 'least-priv-device' },
    adminAuthority: { role: 'operator', scopes: ['operator.admin'] },
    adminIdentity: { deviceId: 'admin-device' },
    providerAssistantMarker: assistantMarker,
  });
  return { adapter, events, providerRequests, setOwnedSession(session) { adapter.ownedSessionProof = { sessionKey: session.sessionKey, runId: session.runId, sourceCase: 'X01-07' }; } };
}

function validAuthCases(overrides = {}) {
  const negative = (errorCode, extra = {}) => ({ rejected: true, errorCode, unauthorizedRpcCount: 0, providerRequestCount: 0, effectiveAuthority: null, sideEffects: { rpcDispatched: false, providerDispatched: false }, ...extra });
  return {
    'invalid-bootstrap': async () => negative('AUTH_BOOTSTRAP_TOKEN_INVALID'),
    'incompatible-protocol': async () => negative('PROTOCOL_MISMATCH'),
    'invalid-signature': async () => negative('DEVICE_AUTH_SIGNATURE_INVALID'),
    'challenge-replay': async () => negative('DEVICE_AUTH_NONCE_MISMATCH', { challengeCount: 2, distinctChallengeCount: 2, replayAttempted: true }),
    'unpaired-device': async () => negative('PAIRING_REQUIRED'),
    'revoked-device': async () => negative('AUTH_DEVICE_TOKEN_MISMATCH', { revocationAccepted: true, revokedDeviceTokenCaptured: true, reconnectedWithRevokedToken: true }),
    'synthetic-pairing': async () => ({ paired: true, reconnected: true, helloObserved: true, identityDistinct: true, effectiveAuthority: { role: 'operator', scopes: ['operator.read', 'operator.write'] }, unauthorizedRpcCount: 0, providerRequestCount: 0, sideEffects: { rpcDispatched: false, providerDispatched: false } }),
    ...overrides,
  };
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
    'challenge-replay': async () => ({ rejected: true, errorCode: 'TIMEOUT', timeout: true, unauthorizedRpcCount: 0, providerRequestCount: 0, effectiveAuthority: null, sideEffects: { rpcDispatched: false, providerDispatched: false } }),
  }) });
  assert.equal(outcome.status, 'FAIL');
  assert.equal(outcome.observations.find((entry) => entry.caseId === 'challenge-replay').status, 'FAIL');
});

test('X01-05 accepts only the pinned auth classifications and verified revocation path', async () => {
  const outcome = await runX0105AuthenticationCases({ cases: validAuthCases() });
  assert.equal(outcome.status, 'PASS');
  assert.equal(outcome.observations.find((entry) => entry.caseId === 'invalid-bootstrap').observation.errorCode, 'AUTH_BOOTSTRAP_TOKEN_INVALID');
  assert.equal(outcome.observations.find((entry) => entry.caseId === 'revoked-device').observation.errorCode, 'AUTH_DEVICE_TOKEN_MISMATCH');
  const widened = await runX0105AuthenticationCases({ cases: validAuthCases({
    'invalid-bootstrap': async () => ({ rejected: true, errorCode: 'AUTH_TOKEN_MISMATCH', unauthorizedRpcCount: 0, providerRequestCount: 0, effectiveAuthority: null, sideEffects: { rpcDispatched: false, providerDispatched: false } }),
  }) });
  assert.equal(widened.observations.find((entry) => entry.caseId === 'invalid-bootstrap').status, 'FAIL');
});

test('X01-06 requires effective authority, a separate admin identity and exact denials', async () => {
  const { adapter } = syntheticAdapter();
  const outcome = await runX0106LeastPrivilege(adapter);
  assert.equal(outcome.status, 'PASS');
  assert.equal(outcome.forbiddenMutation.status, 'PASS');
  assert.equal(outcome.malformedParameters.status, 'PASS');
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
  changingState.adapter.mutationStateSnapshot = async () => ({ complete: true, source: 'config.get', digest: String(++stateRead) });
  const stateChanged = await runX0106LeastPrivilege(changingState.adapter);
  assert.equal(stateChanged.status, 'FAIL');
  const nonAdmin = syntheticAdapter();
  nonAdmin.adapter.adminAuthority = { role: 'operator', scopes: ['operator.read', 'operator.write'] };
  const missingAdminScope = await runX0106LeastPrivilege(nonAdmin.adapter);
  assert.equal(missingAdminScope.status, 'BLOCKED');
});

test('X01-07 requires provider correlation, assistant deltas/final and assistant history', async () => {
  const fixture = syntheticAdapter();
  const outcome = await runX0107SessionAndChat(fixture.adapter, { sessionKey: 'exp01-test-session', marker: 'EXP01-X0107-TEST' });
  assert.equal(outcome.status, 'PASS');
  assert.equal(outcome.exactIdempotencyReplay, true);
  assert.equal(outcome.providerRequestDeltaForDuplicate, 0);
  assert.equal(outcome.history, 'assistant-history-match');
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
});

test('X01-09 requires distinct generations, restart ownership and complete accounting', async () => {
  const fixture = syntheticAdapter();
  const session = await runX0107SessionAndChat(fixture.adapter, { sessionKey: 'exp01-reconnect-session', marker: 'EXP01-X0107-RECONNECT' });
  fixture.setOwnedSession(session);
  const recovery = await runX0109ReconnectAndRecovery(fixture.adapter, { sessionKey: session.sessionKey, marker: 'EXP01-X0109-RECONNECT' });
  assert.equal(recovery.status, 'PASS');
  assert.equal(recovery.noBlindResend, true);
  assert.equal(recovery.recoveryOutcome, 'restored');
  const incomplete = syntheticAdapter();
  incomplete.adapter.disconnect = async () => ({ closed: true });
  const incompleteSession = await runX0107SessionAndChat(incomplete.adapter, { sessionKey: 'exp01-missing-generation', marker: 'EXP01-X0107-GENERATION' });
  incomplete.setOwnedSession(incompleteSession);
  const failed = await runX0109ReconnectAndRecovery(incomplete.adapter, { sessionKey: incompleteSession.sessionKey });
  assert.equal(failed.status, 'FAIL');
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
