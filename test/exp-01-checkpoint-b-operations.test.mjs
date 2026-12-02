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
  summarizeCheckpointBResults,
} from '../experiments/exp-01/checkpoint-b-operations.mjs';

function eventWaiter(events) {
  return async (predicate) => {
    const event = events.find(predicate);
    if (!event) throw new Error('synthetic event barrier was not satisfied');
    return event;
  };
}

function syntheticAdapter({ includeOptional = true } = {}) {
  const events = [];
  const methods = [
    CHECKPOINT_B_METHODS.health,
    CHECKPOINT_B_METHODS.agentsList,
    CHECKPOINT_B_METHODS.sessionsList,
    CHECKPOINT_B_METHODS.configPatch,
    CHECKPOINT_B_METHODS.sessionsCreate,
    CHECKPOINT_B_METHODS.chatSend,
    CHECKPOINT_B_METHODS.chatHistory,
    CHECKPOINT_B_METHODS.chatAbort,
    CHECKPOINT_B_METHODS.sessionsMessagesSubscribe,
  ];
  if (includeOptional) methods.push(CHECKPOINT_B_METHODS.modelsList, CHECKPOINT_B_METHODS.agent, CHECKPOINT_B_METHODS.agentWait);
  let requestCount = 0;
  let sessionKey = null;
  let runCounter = 0;
  let delayed = false;
  const history = [];
  const request = async (method, params) => {
    if (method === CHECKPOINT_B_METHODS.configPatch || (method === CHECKPOINT_B_METHODS.sessionsList && params.limit === 0)) {
      throw Object.assign(new Error('synthetic expected denial'), { code: 'FORBIDDEN' });
    }
    if (method === CHECKPOINT_B_METHODS.sessionsCreate) {
      sessionKey = params.key;
      return { key: sessionKey };
    }
    if (method === CHECKPOINT_B_METHODS.chatSend) {
      const runId = `run-${++runCounter}`;
      if (!history.some((entry) => entry.idempotencyKey === params.idempotencyKey)) {
        requestCount += 1;
        history.push({ idempotencyKey: params.idempotencyKey, message: params.message, runId });
        events.push({ event: 'chat', payload: { runId, sessionKey: params.sessionKey, state: params.message.includes('EXP01-CANCEL') ? 'aborted' : 'final', message: params.message } });
      }
      return { runId };
    }
    if (method === CHECKPOINT_B_METHODS.agent) return { runId: `agent-${++runCounter}` };
    if (method === CHECKPOINT_B_METHODS.agentWait) return { status: 'done' };
    if (method === CHECKPOINT_B_METHODS.chatAbort) return { ok: true };
    if (method === CHECKPOINT_B_METHODS.chatHistory) return { messages: history.map((entry) => ({ content: entry.message })) };
    if (method === CHECKPOINT_B_METHODS.sessionsMessagesSubscribe) return { key: params.key, initialHistory: { ok: true, payload: {} } };
    if (method === CHECKPOINT_B_METHODS.health) return { ok: true };
    if (method === CHECKPOINT_B_METHODS.agentsList) return { agents: [] };
    if (method === CHECKPOINT_B_METHODS.sessionsList) return { sessions: [] };
    if (method === CHECKPOINT_B_METHODS.modelsList) return { models: [] };
    return { ok: true };
  };
  return createPublicOperationAdapter({
    request,
    advertisedMethods: methods,
    waitForEvent: eventWaiter(events),
    waitForProviderRequest: async () => { delayed = true; },
    releaseDelayedProvider: () => { delayed = false; },
    providerSnapshot: async () => ({ requestCount, delayed }),
    reconnect: async () => ({ generation: 'g2' }),
    restartGateway: async () => ({ generation: 'g3' }),
  });
}

test('Checkpoint B operation contracts preserve the approved public method names and cap', () => {
  assert.equal(CHECKPOINT_B_METHODS.chatSend, 'chat.send');
  assert.equal(CHECKPOINT_B_METHODS.sessionsMessagesSubscribe, 'sessions.messages.subscribe');
  assert.equal(CHECKPOINT_B_LIMITS.maxMockRequests, 10);
});

test('X01-05 stays BLOCKED when runtime authentication callbacks are absent', async () => {
  const outcome = await runX0105AuthenticationCases();
  assert.equal(outcome.status, 'BLOCKED');
  assert.equal(outcome.observations.length, 7);
  assert.ok(outcome.observations.every((entry) => entry.status === 'BLOCKED'));
});

test('X01-06 requires denial and malformed-parameter observations', async () => {
  const outcome = await runX0106LeastPrivilege(syntheticAdapter());
  assert.equal(outcome.status, 'PASS');
  assert.equal(outcome.forbiddenMutation.status, 'PASS');
  assert.equal(outcome.malformedParameters.status, 'PASS');
});

test('X01-07 correlates accepted send, terminal event and history without a canned transcript', async () => {
  const outcome = await runX0107SessionAndChat(syntheticAdapter(), { sessionKey: 'exp01-test-session', marker: 'EXP01-X0107-TEST' });
  assert.equal(outcome.status, 'PASS');
  assert.equal(outcome.idempotencyReplayAttempted, true);
  assert.equal(outcome.noCannedTranscript, true);
});

test('X01-08 and X01-09 use explicit barriers and preserve no-blind-resend checks', async () => {
  const adapter = syntheticAdapter();
  const session = await runX0107SessionAndChat(adapter, { sessionKey: 'exp01-recovery-session', marker: 'EXP01-X0107-RECOVERY' });
  assert.equal(session.status, 'PASS');
  const cancellation = await runX0108StatusAndCancellation(adapter, { sessionKey: 'exp01-recovery-session' });
  assert.equal(cancellation.status, 'PASS');
  const recovery = await runX0109ReconnectAndRecovery(adapter, { sessionKey: 'exp01-recovery-session' });
  assert.equal(recovery.status, 'PASS');
  assert.equal(recovery.noBlindResend, true);
});

test('summary is conservative when a capability is not advertised', () => {
  const adapter = syntheticAdapter({ includeOptional: false });
  assert.deepEqual(summarizeCheckpointBResults([
    { caseId: 'X01-05', status: 'BLOCKED' },
    { caseId: 'X01-06', status: 'PASS' },
  ]), { status: 'BLOCKED', cases: { 'X01-05': 'BLOCKED', 'X01-06': 'PASS' } });
  assert.equal(adapter.methods.has(CHECKPOINT_B_METHODS.agent), false);
});
