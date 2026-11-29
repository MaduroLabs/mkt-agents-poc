import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { remainingBudgetMs } from '../experiments/exp-01/runtime-deadline.mjs';
import { brokerSocketPathInfo } from '../experiments/exp-01/socket-path.mjs';
import {
  AUTH_STATUS,
  createAuthenticationStateMachine,
  isHealthReadyResponse,
  normalizeScopeList,
} from '../experiments/exp-01/auth-state-machine.mjs';

const repoRoot = path.resolve(import.meta.dirname, '..');
const runtimePath = path.join(repoRoot, 'experiments', 'exp-01', 'checkpoint-b-runtime.mjs');
const launcherPath = path.join(repoRoot, 'scripts', 'run-exp-01b-integration.mjs');
const packageJson = JSON.parse(readFileSync(path.join(repoRoot, 'package.json'), 'utf8'));
const safeEnv = {
  PATH: process.env.PATH ?? '/usr/bin:/bin',
  HOME: '/private/tmp/exp-01b-no-home',
  NODE_NO_WARNINGS: '1',
};

test('default pnpm test enumerates only deterministic unit tests', () => {
  assert.equal(
    packageJson.scripts.test,
    'node --test test/knowledge-baseline.test.mjs test/exp-01-public-imports.test.mjs test/exp-01-harness-safety.test.mjs',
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

const expectedDevice = {
  deviceId: 'device-sdk',
  publicKey: 'public-sdk',
  clientId: 'gateway-client',
  clientMode: 'cli',
  role: 'operator',
  scopes: ['operator.read', 'operator.write'],
};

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
  const ready = machine.observeReadiness({ ok: true, coreReady: true, ts: 1 }, { generation: 'generation-sdk' });
  assert.equal(ready.status, AUTH_STATUS.READY);
  assert.equal(ready.action, 'proceed');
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
