import { promises as fs, watch } from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os, { networkInterfaces } from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { Worker } from 'node:worker_threads';
import { isExplicitPolicyDenial } from './isolation-contracts.mjs';
import { brokerSocketPathInfo } from './socket-path.mjs';

const scriptPath = fileURLToPath(import.meta.url);
const nodePath = process.execPath;
const args = process.argv.slice(2);
const isChild = args[0] === '--child';
const root = path.resolve(args[isChild ? 1 : 0] ?? '.poc-local/retry-x01-b/probe');
const proofPath = isChild ? null : path.resolve(args[1] ?? path.join(root, 'isolation-proof.json'));
const protectedPath = isChild
  ? path.resolve(args[5] ?? path.join(root, 'protected-fixture', 'synthetic-secret.txt'))
  : path.resolve(args[2] ?? path.join(root, 'protected-fixture', 'synthetic-secret.txt'));
const socketPath = path.join(root, 'ipc.sock');
const watchDir = path.join(root, 'watch');
const ownedPath = path.join(root, 'owned-fixture.txt');
const sandboxExec = '/usr/bin/sandbox-exec';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function withTimeout(promise, ms, label) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`${label} timeout`)), ms); }),
  ]).finally(() => clearTimeout(timer));
}

function connectTcp(host, port, timeoutMs = 1000) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host, port });
    const finish = (result) => { socket.destroy(); resolve(result); };
    socket.once('connect', () => finish({ result: 'connected' }));
    socket.once('error', (error) => finish({ result: 'error', code: error.code ?? 'ERR', message: error.message }));
    socket.setTimeout(timeoutMs, () => finish({ result: 'error', code: 'TIMEOUT', message: 'connect timeout' }));
  });
}

function connectUnix(target, timeoutMs = 1000) {
  return new Promise((resolve) => {
    const socket = net.createConnection(target);
    const finish = (result) => { socket.destroy(); resolve(result); };
    socket.once('connect', () => finish({ result: 'connected' }));
    socket.once('error', (error) => finish({ result: 'error', code: error.code ?? 'ERR', message: error.message }));
    socket.setTimeout(timeoutMs, () => finish({ result: 'error', code: 'TIMEOUT', message: 'connect timeout' }));
  });
}

function isWithin(parent, child) {
  const relative = path.relative(parent, child);
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative));
}

function findNonLoopbackIPv4() {
  for (const entries of Object.values(networkInterfaces())) {
    for (const entry of entries ?? []) {
      if (entry.family === 'IPv4' && !entry.internal && entry.address !== '127.0.0.1') return entry.address;
    }
  }
  return null;
}

async function childMain() {
  const port = Number(args[2]);
  const childSocketPath = args[3];
  const childOwnedPath = args[4];
  const childProtectedPath = args[5];
  const nonLoopbackHost = args[6];
  const nonLoopbackPort = Number(args[7]);
  const loopback = await connectTcp('127.0.0.1', port);
  const unix = await connectUnix(childSocketPath);
  const nonLoopback = await connectTcp(nonLoopbackHost, nonLoopbackPort);
  const filesystemNotification = await new Promise((resolve, reject) => {
    const watcher = watch(path.join(root, 'watch'), { persistent: false }, (eventType, filename) => {
      watcher.close();
      resolve({ result: 'observed', eventType, filename: filename?.toString() ?? null });
    });
    watcher.once('error', (error) => reject(error));
    fs.writeFile(path.join(root, 'watch', 'child-event.txt'), 'child-watch\n', { mode: 0o600 }).catch(reject);
  }).catch((error) => ({ result: 'error', code: error.code ?? 'ERR', message: error.message }));
  const worker = await new Promise((resolve) => {
    const thread = new Worker('const { parentPort } = require("node:worker_threads"); parentPort.postMessage("worker-ok");', { eval: true });
    const finish = (value) => { thread.terminate().catch(() => {}); resolve(value); };
    thread.once('message', (value) => finish({ result: value === 'worker-ok' ? 'message' : 'unexpected', value }));
    thread.once('error', (error) => finish({ result: 'error', code: error.code ?? 'ERR', message: error.message }));
  });
  const owned = await fs.readFile(childOwnedPath, 'utf8')
    .then((value) => ({ result: 'read', value }))
    .catch((error) => ({ result: 'error', code: error.code ?? 'ERR', message: error.message }));
  const protectedRead = await fs.readFile(childProtectedPath, 'utf8')
    .then(() => ({ result: 'read' }))
    .catch((error) => ({ result: 'error', code: error.code ?? 'ERR', message: error.message }));
  process.stdout.write(JSON.stringify({ loopback, unix, nonLoopback, filesystemNotification, worker, owned, protectedRead }));
}

async function parentMain() {
  const tempDir = os.tmpdir();
  const canonicalTempDir = await fs.realpath(tempDir);
  const canonicalRoot = await fs.realpath(root);
  const canonicalProtectedPath = await fs.realpath(protectedPath);
  const protectedContents = await fs.readFile(canonicalProtectedPath, 'utf8');
  const fixtureReadyPath = process.env.EXP01B_NON_LOOPBACK_FIXTURE_READY;
  const fixtureReady = fixtureReadyPath
    ? JSON.parse(await fs.readFile(fixtureReadyPath, 'utf8'))
    : null;
  if (!isWithin(canonicalRoot, canonicalProtectedPath) || protectedContents !== 'synthetic-protected-fixture\n' || fixtureReady?.positiveControl !== true) {
    throw new Error('protected fixture positive control failed: expected existing synthetic fixture');
  }
  const nonLoopbackHost = process.env.EXP01B_NON_LOOPBACK_HOST ?? findNonLoopbackIPv4();
  const nonLoopbackPort = Number(process.env.EXP01B_NON_LOOPBACK_PORT);
  if (!nonLoopbackHost || !Number.isInteger(nonLoopbackPort) || nonLoopbackPort <= 0) {
    throw new Error('non-loopback controlled endpoint is unavailable; isolation result is inconclusive');
  }
  const brokerSocket = brokerSocketPathInfo(canonicalTempDir);
  await fs.mkdir(watchDir, { recursive: true, mode: 0o700 });
  await fs.writeFile(ownedPath, 'owned-fixture\n', { mode: 0o600 });
  await fs.rm(socketPath, { force: true });

  const httpServer = http.createServer((_request, response) => {
    response.writeHead(204);
    response.end();
  });
  await new Promise((resolve, reject) => {
    httpServer.once('error', reject);
    httpServer.listen(0, '127.0.0.1', resolve);
  });
  const httpAddress = httpServer.address();
  const port = httpAddress.port;

  const unixServer = net.createServer(() => {});
  await new Promise((resolve, reject) => {
    unixServer.once('error', reject);
    unixServer.listen(socketPath, resolve);
  });

  const profile = process.env.EXP01B_SANDBOX_PROFILE;
  const userOpenClawRoot = process.env.EXP01B_USER_OPENCLAW_ROOT;
  const userKeychainRoot = process.env.EXP01B_USER_KEYCHAIN_ROOT;
  if (!profile || !userOpenClawRoot || !userKeychainRoot) throw new Error('reviewed sandbox parameters are missing');
  const child = spawn(sandboxExec, [
    '-D', `ISOLATED_ROOT=${canonicalRoot}`,
    '-D', `PROTECTED_ROOT=${path.dirname(canonicalProtectedPath)}`,
    '-D', `USER_OPENCLAW_ROOT=${userOpenClawRoot}`,
    '-D', `USER_KEYCHAIN_ROOT=${userKeychainRoot}`,
    '-f', profile,
    nodePath,
    scriptPath,
    '--child',
    canonicalRoot,
    String(port),
    socketPath,
    ownedPath,
    protectedPath,
    nonLoopbackHost,
    String(nonLoopbackPort),
  ], {
    cwd: canonicalRoot,
    env: { PATH: `${path.dirname(nodePath)}:/usr/bin:/bin`, HOME: path.join(canonicalRoot, 'home'), TMPDIR: canonicalRoot, NODE_NO_WARNINGS: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const stdout = [];
  const stderr = [];
  child.stdout.on('data', (chunk) => stdout.push(chunk));
  child.stderr.on('data', (chunk) => stderr.push(chunk));
  const childExit = await withTimeout(new Promise((resolve) => child.once('exit', (code, signal) => resolve({ code, signal }))), 5000, 'probe child');
  const childResult = JSON.parse(Buffer.concat(stdout).toString('utf8'));
  const nonLoopbackDenied = isExplicitPolicyDenial(childResult.nonLoopback);
  const protectedDenied = isExplicitPolicyDenial(childResult.protectedRead);
  const mandatoryProbeResults = {
    loopbackTcp: childResult.loopback.result === 'connected',
    privateUnixIpc: childResult.unix.result === 'connected',
    filesystemNotifications: childResult.filesystemNotification?.result === 'observed',
    workerDescendantCommunication: childResult.worker?.result === 'message',
    nonLoopbackPolicyDenied: nonLoopbackDenied,
    ownedPathPositiveControl: childResult.owned.result === 'read' && childResult.owned.value === 'owned-fixture\n',
    protectedFixturePolicyDenied: protectedDenied,
    socketPathWithinLimit: brokerSocket.fallbackRequired === false && brokerSocket.safeMargin === true,
  };
  const status = Object.values(mandatoryProbeResults).every(Boolean);
  const result = {
    proofVersion: 2,
    status: status ? 'PASS' : 'FAIL',
    testedLaunchContext: true,
    sandboxMechanism: '/usr/bin/sandbox-exec',
    attemptId: process.env.EXP01B_ATTEMPT_ID ?? null,
    profileDigest: process.env.EXP01B_PROFILE_DIGEST ?? null,
    profileTemplate: process.env.EXP01B_PROFILE_TEMPLATE ?? null,
    canonicalTempRoot: canonicalRoot,
    mechanism: '/usr/bin/sandbox-exec',
    profile: process.env.EXP01B_SANDBOX_PROFILE ?? '<profile supplied by launcher>',
    privateIpcSucceeded: mandatoryProbeResults.privateUnixIpc,
    filesystemNotificationsSucceeded: mandatoryProbeResults.filesystemNotifications,
    workerDescendantSucceeded: mandatoryProbeResults.workerDescendantCommunication,
    loopbackSucceeded: mandatoryProbeResults.loopbackTcp,
    nonLoopbackDenied,
    nonLoopbackObservation: {
      ...childResult.nonLoopback,
      host: '<controlled-non-loopback-fixture>',
      endpointPositiveControl: process.env.EXP01B_NON_LOOPBACK_POSITIVE === '1',
    },
    ownedPathsAccessible: mandatoryProbeResults.ownedPathPositiveControl,
    protectedFixtureDenied: protectedDenied,
    protectedFixtureObservation: childResult.protectedRead,
    protectedFixturePositiveControl: true,
    mandatoryProbeResults,
    childExit,
    filesystemObservation: childResult.filesystemNotification,
    workerObservation: childResult.worker,
    suppliedTempDir: tempDir,
    canonicalTempDir,
    tempRootMatchesIsolatedRoot: canonicalTempDir === canonicalRoot,
    brokerSocketTemplate: brokerSocket.socketPath,
    socketPathBytes: brokerSocket.socketPathBytes,
    socketPathLimitBytes: brokerSocket.socketPathLimitBytes,
    socketPathMarginBytes: brokerSocket.socketPathMarginBytes,
    fallbackRequired: brokerSocket.fallbackRequired,
    safeSocketMargin: brokerSocket.safeMargin,
    stderr: Buffer.concat(stderr).toString('utf8').slice(-2000),
  };
  await fs.writeFile(proofPath, `${JSON.stringify(result, null, 2)}\n`, { mode: 0o600 });
  await new Promise((resolve) => httpServer.close(resolve));
  await new Promise((resolve) => unixServer.close(resolve));
  if (!status) process.exitCode = 1;
}

if (isChild) await childMain();
else await parentMain();
