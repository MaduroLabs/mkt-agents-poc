import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { remainingBudgetMs } from '../experiments/exp-01/runtime-deadline.mjs';
import { brokerSocketPathInfo } from '../experiments/exp-01/socket-path.mjs';
import { evaluateX0104Acceptance } from '../experiments/exp-01/checkpoint-b-runtime.mjs';
import { reviewProfileBoundary } from '../scripts/run-exp-01b-integration.mjs';
import {
  AUTH_STATUS,
  classifyHealthResponse,
  createAuthenticationStateMachine,
  hasBoundChallengeSigningEvidence,
  isHealthReadyResponse,
  normalizeScopeList,
} from '../experiments/exp-01/auth-state-machine.mjs';
import {
  hasCompleteMandatoryProbeResults,
  isCompleteIsolationProof,
  isExplicitPolicyDenial,
  MANDATORY_ISOLATION_PROBES,
} from '../experiments/exp-01/isolation-contracts.mjs';

const repoRoot = path.resolve(import.meta.dirname, '..');
const runtimePath = path.join(repoRoot, 'experiments', 'exp-01', 'checkpoint-b-runtime.mjs');
const launcherPath = path.join(repoRoot, 'scripts', 'run-exp-01b-integration.mjs');
const launcherSource = readFileSync(launcherPath, 'utf8');
const runtimeSource = readFileSync(runtimePath, 'utf8');
const packageJson = JSON.parse(readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
const safeEnv = {
  PATH: process.env.PATH ?? '/usr/bin:/bin',
  HOME: '/private/tmp/exp-01b-no-home',
  NODE_NO_WARNINGS: '1',
};

test('default pnpm test enumerates only deterministic unit tests', () => {
  assert.equal(
    packageJson.scripts.test,
    'node --test test/knowledge-baseline.test.mjs test/exp-01-public-imports.test.mjs test/exp-01-harness-safety.test.mjs test/exp-01-docker-boundary.test.mjs test/exp-01-checkpoint-b-operations.test.mjs test/exp-01-runtime-finalization.test.mjs',
  );
  assert.doesNotMatch(packageJson.scripts.test, /checkpoint-b-runtime|openclaw\.mjs|gateway\b/iu);
});

test('importing the runtime executable has no Gateway or provider side effects', () => {
  const output = execFileSync(process.execPath, [
    '--input-type=module',
    '-e',
    `await import(${JSON.stringify(pathToFileURL(runtimePath).href)}); console.log('import-complete');`,
  ], { cwd: repoRoot, env: safeEnv, encoding: 'utf8' });
  assert.equal(output.trim(), 'import-complete');
});

test('direct runtime execution refuses without explicit authorization and same-context isolation proof', () => {
  assert.throws(
    () => execFileSync(process.execPath, [runtimePath], { cwd: repoRoot, env: safeEnv, encoding: 'utf8', stdio: 'pipe' }),
    (error) => {
      assert.equal(error.status, 78);
      assert.match(`${error.stdout ?? ''}${error.stderr ?? ''}`, /refusing runtime launch/iu);
      return true;
    },
  );
});

test('explicit integration launcher refuses before probing or starting runtime without authorization', () => {
  assert.throws(
    () => execFileSync(process.execPath, [launcherPath], { cwd: repoRoot, env: safeEnv, encoding: 'utf8', stdio: 'pipe' }),
    (error) => {
      assert.equal(error.status, 78);
      assert.match(`${error.stdout ?? ''}${error.stderr ?? ''}`, /EXP01B_AUTHORIZED=1/iu);
      return true;
    },
  );
});

test('broker socket path has a deterministic margin below the Darwin limit', () => {
  const info = brokerSocketPathInfo('/private/tmp/exp01b-abcdef');
  assert.equal(info.fallbackRequired, false);
  assert.equal(info.socketPathBytes, Buffer.byteLength(info.socketPath, 'utf8'));
  assert.ok(info.safeMargin);
  assert.ok(info.socketPathMarginBytes >= 16);
});

test('startup polling timeout never exceeds the remaining budget', () => {
  assert.equal(remainingBudgetMs(1_000, 120_000, 120_999), 1);
  assert.equal(remainingBudgetMs(1_000, 120_000, 121_000), 0);
  assert.equal(remainingBudgetMs(1_000, 120_000, 121_001), 0);
});

test('isolation denial classification fails closed for unavailable endpoints and missing files', () => {
  assert.equal(isExplicitPolicyDenial({ result: 'error', code: 'EPERM' }), true);
  assert.equal(isExplicitPolicyDenial({ result: 'error', code: 'EACCES' }), true);
  for (const code of ['ECONNREFUSED', 'ENETUNREACH', 'EHOSTUNREACH', 'ENOENT', 'TIMEOUT']) {
    assert.equal(isExplicitPolicyDenial({ result: 'error', code }), false, code);
  }
});

test('isolation proof requires every current-attempt mandatory result and positive controls', () => {
  const binding = {
    attemptId: 'attempt-1',
    profileDigest: 'digest-1',
    profileTemplate: 'experiments/exp-01/loopback-local-ipc.sb.template',
    canonicalTempRoot: '/private/tmp/exp01b-test',
  };
  const proof = {
    proofVersion: 2,
    status: 'PASS',
    testedLaunchContext: true,
    sandboxMechanism: '/usr/bin/sandbox-exec',
    attemptId: binding.attemptId,
    profileDigest: binding.profileDigest,
    profileTemplate: binding.profileTemplate,
    canonicalTempRoot: binding.canonicalTempRoot,
    nonLoopbackObservation: { endpointPositiveControl: true },
    protectedFixturePositiveControl: true,
    mandatoryProbeResults: { ...MANDATORY_ISOLATION_PROBES },
    tempRootMatchesIsolatedRoot: true,
    fallbackRequired: false,
    socketPathMarginBytes: 16,
  };
  assert.equal(hasCompleteMandatoryProbeResults(proof.mandatoryProbeResults), true);
  assert.equal(isCompleteIsolationProof(proof, binding), true);
  assert.equal(isCompleteIsolationProof({ ...proof, attemptId: 'stale' }, binding), false);
  assert.equal(isCompleteIsolationProof({ ...proof, profileDigest: 'other' }, binding), false);
  assert.equal(isCompleteIsolationProof({ ...proof, mandatoryProbeResults: { loopbackTcp: true } }, binding), false);
  assert.equal(isCompleteIsolationProof({ ...proof, nonLoopbackObservation: { endpointPositiveControl: false } }, binding), false);
});

test('launcher binds probe and runtime to the reviewed profile and v2 proof context', () => {
  assert.match(launcherSource, /loopback-local-ipc\.sb\.template/iu);
  assert.match(launcherSource, /EXP01B_LAUNCHER_CONTEXT.*verified-probes-v2/iu);
  assert.match(launcherSource, /sandboxArguments\(options, \[nodePath, runtimePath\]\)/iu);
  assert.match(launcherSource, /EXP01B_PROFILE_DIGEST/iu);
  assert.match(launcherSource, /EXP01B_ATTEMPT_ID/iu);
});

test('the reviewed macOS profile fails closed instead of claiming an allow-default boundary', () => {
  const review = reviewProfileBoundary(readFileSync(path.join(repoRoot, 'experiments', 'exp-01', 'loopback-local-ipc.sb.template'), 'utf8'));
  assert.equal(review.qualified, false);
  assert.match(review.findings.join('; '), /allow-default/iu);
  assert.match(launcherSource, /dedicated isolated execution environment required/iu);
});

test('authorized launcher refuses the unqualified profile before fixture, probe or Gateway startup', { skip: process.platform !== 'darwin' }, () => {
  assert.throws(
    () => execFileSync(process.execPath, [launcherPath], {
      cwd: repoRoot,
      env: { ...safeEnv, HOME: '/Users/maduro', EXP01B_AUTHORIZED: '1' },
      encoding: 'utf8',
      stdio: 'pipe',
    }),
    (error) => {
      assert.equal(error.status, 78);
      assert.match(`${error.stdout ?? ''}${error.stderr ?? ''}`, /not a qualified fail-closed boundary|expected internal workspace/iu);
      assert.match(`${error.stdout ?? ''}${error.stderr ?? ''}`, /dedicated isolated execution environment required|expected internal workspace/iu);
      return true;
    },
  );
});

test('the non-loopback fixture refuses host-interface binds', () => {
  const fixtureSource = readFileSync(path.join(repoRoot, 'experiments', 'exp-01', 'isolation-fixture-server.mjs'), 'utf8');
  assert.match(fixtureSource, /refusing controlled fixture bind on a non-loopback interface/iu);
  assert.match(fixtureSource, /address\.startsWith\('127\.'\)/u);
});

test('runtime binds health completion to SDK close/timing state and defers PASS until cleanup', () => {
  assert.match(runtimeSource, /onRequestTiming/iu);
  assert.match(runtimeSource, /observeConnectionClosed/iu);
  assert.match(runtimeSource, /client\.request\('health',[\s\S]*\{ signal \}/iu);
  assert.match(runtimeSource, /refusing SDK reconnect after terminal authentication state, deadline or cleanup/iu);
  assert.match(runtimeSource, /runtimeSafetyComplete/iu);
  assert.match(runtimeSource, /result\.status = finalization\.status/iu);
  assert.match(runtimeSource, /result\.exitCode = result\.status === 'PASS' \? 0 : 78/iu);
  assert.match(runtimeSource, /startupMockRequestCount/iu);
  assert.match(runtimeSource, /mock\.releaseDelayed/iu);
  assert.match(runtimeSource, /stopped-after-/iu);
  assert.match(runtimeSource, /inspectGatewayBoundAddress/iu);
  assert.match(runtimeSource, /ownedDescendantCleanup/iu);
  assert.doesNotMatch(runtimeSource, /readyForAcceptance\s*=\s*true;\s*return\s*;/iu);
  assert.doesNotMatch(runtimeSource, /result\.status = 'PASS';/iu);
});

function acceptedX0104Fixture() {
  return {
    observations: {
      hello: {
        protocol: 4,
        challengeObserved: true,
        authRole: 'operator',
        authScopes: ['operator.read', 'operator.write'],
      },
      authentication: {
        sdkHelloObserved: true,
        readinessObserved: true,
        readinessGeneration: '<connection-generation>',
      },
      clientIdentity: {
        clientName: 'gateway-client',
        mode: 'cli',
        hasDeviceIdentity: true,
      },
      readiness: { typedContract: true, sameConnection: true },
      startupWithinBudget: true,
      unauthorizedEffectsObserved: false,
    },
    gateway: {
      boundAddress: { loopbackOnlyVerified: true },
      childExit: { exitCode: 0, signal: null },
      ownedDescendantCleanup: true,
      listenerClosed: true,
    },
    mock: { requestCount: 0, closed: true },
  };
}

test('readiness cannot become PASS after acceptance or cleanup failure', () => {
  const accepted = evaluateX0104Acceptance(acceptedX0104Fixture());
  assert.equal(accepted.complete, true);

  const failedAcceptance = acceptedX0104Fixture();
  failedAcceptance.observations.unauthorizedEffectsObserved = null;
  assert.equal(evaluateX0104Acceptance(failedAcceptance).complete, false);

  const failedCleanup = acceptedX0104Fixture();
  failedCleanup.gateway.ownedDescendantCleanup = false;
  assert.equal(evaluateX0104Acceptance(failedCleanup).complete, false);
});

const expectedDevice = {
  deviceId: 'device-sdk',
  publicKey: 'public-sdk',
  clientId: 'gateway-client',
  clientMode: 'cli',
  role: 'operator',
  scopes: ['operator.read', 'operator.write'],
};

function healthFixture(coreReady = true) {
  return {
    ok: true,
    coreReady,
    ts: 1,
    durationMs: 1,
    channels: {},
    channelOrder: [],
    channelLabels: {},
    heartbeatSeconds: 0,
    agents: [],
    sessions: { path: '/synthetic/session-store', count: 0, recent: [] },
  };
}

test('authentication state machine approves only an exact pending SDK device', () => {
  const machine = createAuthenticationStateMachine(expectedDevice);
  machine.observeSdkError({ code: 'PAIRING_REQUIRED', requestId: 'request-sdk', reason: 'not-paired' });
  const observed = machine.observeDeviceListing({
    pending: [
      { deviceId: 'unrelated', requestId: 'request-unrelated' },
      { ...expectedDevice, requestId: 'request-sdk' },
    ],
  });
  assert.equal(observed.status, AUTH_STATUS.PAIRING_REQUIRED);
  assert.equal(observed.action, 'approve-exact-pending-device');
  assert.equal(observed.pairing.requestId, 'request-sdk');
});

test('authentication state machine ignores unrelated pending devices', () => {
  const machine = createAuthenticationStateMachine(expectedDevice);
  machine.observeSdkError({ code: 'PAIRING_REQUIRED', requestId: 'request-sdk' });
  const observed = machine.observeDeviceListing({ pending: [{ deviceId: 'unrelated', requestId: 'request-unrelated' }] });
  assert.equal(observed.status, AUTH_STATUS.PAIRING_REQUIRED);
  assert.equal(observed.action, 'wait-for-exact-pending-device');
  assert.equal(observed.pairing.requestId, 'request-sdk');
});

test('silent pairing observation never substitutes for the SDK hello', () => {
  const machine = createAuthenticationStateMachine(expectedDevice);
  const observed = machine.observeDeviceListing({ paired: [{ ...expectedDevice, approvedVia: 'silent' }] });
  assert.equal(observed.status, AUTH_STATUS.SILENT_PAIRED_OBSERVED);
  assert.equal(observed.action, 'wait-for-sdk-hello');
  assert.equal(observed.sdkHelloObserved, false);
  assert.equal(observed.readinessObserved, false);
});

test('unrelated paired device is not treated as the SDK identity', () => {
  const machine = createAuthenticationStateMachine(expectedDevice);
  const observed = machine.observeDeviceListing({ paired: [{ ...expectedDevice, deviceId: 'unrelated' }] });
  assert.equal(observed.status, AUTH_STATUS.CONNECTING);
  assert.equal(observed.action, 'wait-for-sdk-signal');
  assert.equal(observed.pairing, null);
});

test('authentication rejection is terminal and cannot approve a device', () => {
  const machine = createAuthenticationStateMachine(expectedDevice);
  const observed = machine.observeSdkError({ code: 'AUTH_TOKEN_MISMATCH' });
  assert.equal(observed.status, AUTH_STATUS.AUTH_REJECTED);
  assert.equal(observed.action, 'stop');
  assert.equal(observed.pairing, null);
});

test('deadline expiration is distinct from authentication success', () => {
  const machine = createAuthenticationStateMachine(expectedDevice);
  const observed = machine.observeDeadline();
  assert.equal(observed.status, AUTH_STATUS.TIMEOUT);
  assert.equal(observed.action, 'stop');
  assert.equal(observed.sdkHelloObserved, false);
});

test('only protocol-v4 SDK hello followed by readiness becomes ready', () => {
  const machine = createAuthenticationStateMachine(expectedDevice);
  const hello = machine.observeSdkHello({
    type: 'hello-ok',
    protocol: 4,
    server: { connId: 'generation-sdk' },
    auth: { role: 'operator', scopes: ['operator.read', 'operator.write'] },
  });
  assert.equal(hello.status, AUTH_STATUS.AUTHENTICATED);
  assert.equal(hello.action, 'await-readiness');
  const ready = machine.observeReadiness(healthFixture(), { generation: 'generation-sdk' });
  assert.equal(ready.status, AUTH_STATUS.READY);
  assert.equal(ready.action, 'proceed');
});

test('health contract distinguishes ready, valid not-ready, malformed and failed responses', () => {
  assert.equal(classifyHealthResponse(healthFixture()), 'ready');
  assert.equal(classifyHealthResponse(healthFixture(false)), 'not-ready');
  assert.equal(classifyHealthResponse({ ok: true, coreReady: true }), 'malformed');
  assert.equal(classifyHealthResponse({ ok: false, coreReady: false }), 'failed');

  const machine = createAuthenticationStateMachine(expectedDevice);
  machine.observeSdkHello({
    type: 'hello-ok',
    protocol: 4,
    server: { connId: 'generation-poll' },
    auth: { role: 'operator', scopes: ['operator.read', 'operator.write'] },
  });
  const waiting = machine.observeReadinessPoll(healthFixture(false), { generation: 'generation-poll' });
  assert.equal(waiting.status, AUTH_STATUS.AUTHENTICATED);
  assert.equal(waiting.action, 'poll-readiness');
  const ready = machine.observeReadinessPoll(healthFixture(), { generation: 'generation-poll' });
  assert.equal(ready.status, AUTH_STATUS.READY);
});

test('challenge signing evidence is bound to the exact SDK attempt and device', () => {
  const valid = [{
    attemptId: 'sdk-attempt-1',
    deviceId: expectedDevice.deviceId,
    payloadType: 'string',
    payloadNonEmpty: true,
  }];
  assert.equal(hasBoundChallengeSigningEvidence(valid, { attemptId: 'sdk-attempt-1', deviceId: expectedDevice.deviceId }), true);
  assert.equal(hasBoundChallengeSigningEvidence(valid, { attemptId: 'sdk-attempt-2', deviceId: expectedDevice.deviceId }), false);
  assert.equal(hasBoundChallengeSigningEvidence(valid, { attemptId: 'sdk-attempt-1', deviceId: 'other-device' }), false);
  assert.equal(hasBoundChallengeSigningEvidence([{ ...valid[0], payloadNonEmpty: false }], { attemptId: 'sdk-attempt-1', deviceId: expectedDevice.deviceId }), false);
});

test('terminal authentication rejection is sticky against late hello and listings', () => {
  const machine = createAuthenticationStateMachine(expectedDevice);
  const rejected = machine.observeSdkError({ code: 'AUTH_TOKEN_MISMATCH' });
  assert.equal(rejected.status, AUTH_STATUS.AUTH_REJECTED);
  const lateHello = machine.observeSdkHello({
    type: 'hello-ok',
    protocol: 4,
    server: { connId: 'late-generation' },
    auth: { role: 'operator', scopes: ['operator.read', 'operator.write'] },
  });
  assert.equal(lateHello.status, AUTH_STATUS.AUTH_REJECTED);
  assert.equal(lateHello.lastEventIgnored, true);
  const lateListing = machine.observeDeviceListing({ paired: [{ ...expectedDevice, approvedVia: 'silent' }] });
  assert.equal(lateListing.status, AUTH_STATUS.AUTH_REJECTED);
  assert.equal(lateListing.lastEventIgnored, true);
});

test('pairing approval requires the originating SDK request id and rejects conflicting records', () => {
  const machine = createAuthenticationStateMachine(expectedDevice);
  machine.observeSdkError({
    code: 'PAIRING_REQUIRED',
    requestId: 'request-sdk',
    deviceId: expectedDevice.deviceId,
    requestedRole: expectedDevice.role,
    requestedScopes: expectedDevice.scopes,
  });
  const wrongRequest = machine.observeDeviceListing({ pending: [{ ...expectedDevice, requestId: 'request-other' }] });
  assert.equal(wrongRequest.status, AUTH_STATUS.AMBIGUOUS);
  assert.equal(machine.selectExactPendingRequest({ pending: [{ ...expectedDevice, requestId: 'request-other' }] }), null);
});

test('unexpected privilege elevation fails exact effective authorization policy', () => {
  const machine = createAuthenticationStateMachine(expectedDevice);
  const elevated = machine.observeSdkHello({
    type: 'hello-ok',
    protocol: 4,
    server: { connId: 'generation-elevated' },
    auth: { role: 'operator', scopes: ['operator.admin', 'operator.read', 'operator.write'] },
  });
  assert.equal(elevated.status, AUTH_STATUS.SCOPE_MISMATCH);
  assert.equal(elevated.action, 'stop');
});

test('duplicate and malformed scopes are rejected safely', () => {
  assert.equal(normalizeScopeList(['operator.read', 'operator.read']), null);
  assert.equal(normalizeScopeList(['operator.read', 4]), null);
  assert.equal(isHealthReadyResponse({ ok: true }), false);
  assert.equal(isHealthReadyResponse({ ok: true, coreReady: true, ts: 'now' }), false);
  assert.equal(isHealthReadyResponse({ ...healthFixture(), coreReady: true, durationMs: -1 }), false);
});

test('readiness must use the authenticated connection generation and typed health contract', () => {
  const machine = createAuthenticationStateMachine(expectedDevice);
  machine.observeSdkHello({
    type: 'hello-ok',
    protocol: 4,
    server: { connId: 'generation-one' },
    auth: { role: 'operator', scopes: ['operator.read', 'operator.write'] },
  });
  const wrongGeneration = machine.observeReadiness({ ok: true, coreReady: true, ts: 1 }, { generation: 'generation-two' });
  assert.equal(wrongGeneration.status, AUTH_STATUS.AMBIGUOUS);
  const lateListing = machine.observeDeviceListing({ paired: [{ ...expectedDevice, approvedVia: 'silent' }] });
  assert.equal(lateListing.status, AUTH_STATUS.AMBIGUOUS);
  assert.equal(lateListing.lastEventIgnored, true);
});

test('connection closure invalidates authenticated readiness for that generation', () => {
  const machine = createAuthenticationStateMachine(expectedDevice);
  machine.observeSdkHello({
    type: 'hello-ok',
    protocol: 4,
    server: { connId: 'server-generation' },
    auth: { role: 'operator', scopes: ['operator.read', 'operator.write'] },
  }, { generation: 1 });
  const closed = machine.observeConnectionClosed({ generation: 1, reason: 'replacement' });
  assert.equal(closed.status, AUTH_STATUS.AMBIGUOUS);
  assert.equal(closed.action, 'stop');
  const lateReady = machine.observeReadiness({ ok: true, coreReady: true, ts: 1 }, { generation: 1 });
  assert.equal(lateReady.status, AUTH_STATUS.AMBIGUOUS);
  assert.equal(lateReady.lastEventIgnored, true);
});

test('connection closure with an unknown generation fails closed', () => {
  const machine = createAuthenticationStateMachine(expectedDevice);
  machine.observeSdkHello({
    type: 'hello-ok',
    protocol: 4,
    server: { connId: 'server-generation' },
    auth: { role: 'operator', scopes: ['operator.read', 'operator.write'] },
  }, { generation: 1 });
  assert.equal(machine.observeConnectionClosed({ generation: 2 }).status, AUTH_STATUS.AMBIGUOUS);
});
