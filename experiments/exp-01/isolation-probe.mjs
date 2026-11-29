import assert from 'node:assert/strict';
import { promises as fs, watch } from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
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

async function childMain() {
  const port = Number(args[2]);
  const childSocketPath = args[3];
  const childOwnedPath = args[4];
  const childProtectedPath = args[5];
  const loopback = await connectTcp('127.0.0.1', port);
  const unix = await connectUnix(childSocketPath);
  const nonLoopback = await connectTcp('192.0.2.1', 80, 1000);
  const owned = await fs.readFile(childOwnedPath, 'utf8').then((value) => ({ result: 'read', value })).catch((error) => ({ result: 'denied', code: error.code ?? 'ERR' }));
  const protectedRead = await fs.readFile(childProtectedPath, 'utf8').then(() => ({ result: 'read' })).catch((error) => ({ result: 'denied', code: error.code ?? 'ERR' }));
  process.stdout.write(JSON.stringify({ loopback, unix, nonLoopback, owned, protectedRead }));
}

async function parentMain() {
  const tempDir = os.tmpdir();
  const canonicalTempDir = await fs.realpath(tempDir);
  const canonicalRoot = await fs.realpath(root);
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

  const watchPromise = new Promise((resolve, reject) => {
    const watcher = watch(watchDir, { persistent: false }, (eventType, filename) => {
      watcher.close();
      resolve({ eventType, filename: filename?.toString() ?? null });
    });
    watcher.once('error', reject);
  });
  await fs.writeFile(path.join(watchDir, 'event.txt'), 'watch\n', { mode: 0o600 });

  const child = spawn(nodePath, [scriptPath, '--child', root, String(port), socketPath, ownedPath, protectedPath], {
    cwd: root,
    env: { PATH: `${path.dirname(nodePath)}:/usr/bin:/bin`, HOME: path.join(root, 'home'), TMPDIR: root, NODE_NO_WARNINGS: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const stdout = [];
  const stderr = [];
  child.stdout.on('data', (chunk) => stdout.push(chunk));
  child.stderr.on('data', (chunk) => stderr.push(chunk));
  const childExit = await withTimeout(new Promise((resolve) => child.once('exit', (code, signal) => resolve({ code, signal }))), 5000, 'probe child');
  const fsEvent = await withTimeout(watchPromise, 5000, 'filesystem notification');
  const childResult = JSON.parse(Buffer.concat(stdout).toString('utf8'));
  const expectedDenied = ['EPERM', 'EACCES', 'ENETUNREACH', 'EHOSTUNREACH', 'ECONNREFUSED'];
  const nonLoopbackDenied = childResult.nonLoopback.result === 'error' && expectedDenied.includes(childResult.nonLoopback.code);
  const protectedDenied = childResult.protectedRead.result === 'denied' && ['EPERM', 'EACCES', 'ENOENT'].includes(childResult.protectedRead.code);
  const result = {
    status: childExit.code === 0 && childResult.loopback.result === 'connected' && childResult.unix.result === 'connected' && nonLoopbackDenied && childResult.owned.result === 'read' && protectedDenied && Boolean(fsEvent.eventType),
    testedLaunchContext: true,
    mechanism: '/usr/bin/sandbox-exec',
    profile: process.env.EXP01B_SANDBOX_PROFILE ?? '<profile supplied by launcher>',
    privateIpcSucceeded: childResult.unix.result === 'connected',
    filesystemNotificationsSucceeded: Boolean(fsEvent.eventType),
    workerDescendantSucceeded: childExit.code === 0,
    loopbackSucceeded: childResult.loopback.result === 'connected',
    nonLoopbackDenied,
    nonLoopbackObservation: childResult.nonLoopback,
    ownedPathsAccessible: childResult.owned.result === 'read',
    protectedFixtureDenied: protectedDenied,
    protectedFixtureObservation: childResult.protectedRead,
    childExit,
    filesystemObservation: fsEvent,
    suppliedTempDir: tempDir,
    canonicalTempDir,
    canonicalRoot,
    tempRootMatchesIsolatedRoot: canonicalTempDir === canonicalRoot,
    brokerSocketTemplate: brokerSocket.socketPath,
    socketPathBytes: brokerSocket.socketPathBytes,
    socketPathLimitBytes: brokerSocket.socketPathLimitBytes,
    socketPathMarginBytes: brokerSocket.socketPathMarginBytes,
    fallbackRequired: brokerSocket.fallbackRequired,
    safeSocketMargin: brokerSocket.safeMargin,
    stderr: Buffer.concat(stderr).toString('utf8').slice(-2000),
  };
  await fs.writeFile(proofPath, `${JSON.stringify({ ...result, status: result.status ? 'PASS' : 'FAIL' }, null, 2)}\n`, { mode: 0o600 });
  await new Promise((resolve) => httpServer.close(resolve));
  await new Promise((resolve) => unixServer.close(resolve));
  if (!result.status) process.exitCode = 1;
}

if (isChild) await childMain();
else await parentMain();
