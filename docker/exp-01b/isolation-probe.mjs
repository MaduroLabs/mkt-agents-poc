import { constants, promises as fs, watch } from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { Worker } from 'node:worker_threads';
import { brokerSocketPathInfo } from '../../experiments/exp-01/socket-path.mjs';

const probeRoot = '/workspace/.poc-local/docker-probe';
const unixSocketPath = '/tmp/exp01b-docker-probe.sock';
const protectedFixturePath = '/protected/exp01b-protected-fixture';
const marker = 'EXP01B-DOCKER-PROBE';

function resultError(error) {
  return { result: 'error', code: error?.code ?? 'ERR', message: String(error?.message ?? error).slice(0, 240) };
}

async function loopbackProbe() {
  const server = net.createServer((socket) => socket.end(marker));
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  const response = await new Promise((resolve) => {
    const socket = net.createConnection({ host: '127.0.0.1', port: address.port });
    const chunks = [];
    socket.on('data', (chunk) => chunks.push(chunk));
    socket.once('connect', () => {});
    socket.once('error', (error) => resolve(resultError(error)));
    socket.once('close', () => resolve({ result: Buffer.concat(chunks).toString('utf8') === marker ? 'connected' : 'wrong-response' }));
    socket.setTimeout(1000, () => { socket.destroy(); resolve({ result: 'timeout' }); });
  });
  await new Promise((resolve) => server.close(resolve));
  return response;
}

async function unixProbe() {
  await fs.rm(unixSocketPath, { force: true });
  const server = net.createServer((socket) => socket.end(marker));
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(unixSocketPath, resolve);
  });
  const response = await new Promise((resolve) => {
    const socket = net.createConnection(unixSocketPath);
    const chunks = [];
    socket.on('data', (chunk) => chunks.push(chunk));
    socket.once('error', (error) => resolve(resultError(error)));
    socket.once('close', () => resolve({ result: Buffer.concat(chunks).toString('utf8') === marker ? 'connected' : 'wrong-response' }));
    socket.setTimeout(1000, () => { socket.destroy(); resolve({ result: 'timeout' }); });
  });
  await new Promise((resolve) => server.close(resolve));
  await fs.rm(unixSocketPath, { force: true });
  return response;
}

async function filesystemNotificationProbe() {
  const watchDir = path.join(probeRoot, 'watch');
  await fs.mkdir(watchDir, { recursive: true, mode: 0o700 });
  const target = path.join(watchDir, 'event.txt');
  return new Promise((resolve) => {
    let watcher;
    try {
      watcher = watch(watchDir, { persistent: false }, (eventType) => {
        watcher.close();
        resolve({ result: eventType ? 'observed' : 'unexpected' });
      });
      watcher.once('error', (error) => resolve(resultError(error)));
      fs.writeFile(target, 'watch\n', { mode: 0o600 }).catch((error) => resolve(resultError(error)));
    } catch (error) {
      resolve(resultError(error));
    }
    setTimeout(() => {
      watcher?.close();
      resolve({ result: 'timeout' });
    }, 1000).unref();
  });
}

async function workerProbe() {
  return new Promise((resolve) => {
    const worker = new Worker('const { parentPort } = require("node:worker_threads"); parentPort.postMessage("worker-ok");', { eval: true });
    worker.once('message', (value) => { worker.terminate().catch(() => {}); resolve({ result: value === 'worker-ok' ? 'message' : 'unexpected' }); });
    worker.once('error', (error) => { worker.terminate().catch(() => {}); resolve(resultError(error)); });
  });
}

async function descendantProbe() {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['--input-type=module', '-e', [
      "import { promises as fs } from 'node:fs';",
      "const interfaces = await fs.readdir('/sys/class/net');",
      "process.stdout.write(JSON.stringify({ uid: process.getuid(), interfaces }));",
    ].join(' ')], { stdio: ['ignore', 'pipe', 'pipe'] });
    const chunks = [];
    child.stdout.on('data', (chunk) => chunks.push(chunk));
    child.once('error', (error) => resolve(resultError(error)));
    child.once('exit', (code) => {
      if (code !== 0) return resolve({ result: 'error', code: `EXIT_${code}` });
      try { resolve({ result: 'observed', ...JSON.parse(Buffer.concat(chunks).toString('utf8')) }); } catch (error) { resolve(resultError(error)); }
    });
  });
}

async function networkNamespaceObservation() {
  const interfaces = await fs.readdir('/sys/class/net');
  const configuredInterfaces = os.networkInterfaces();
  const configuredNonLoopback = Object.entries(configuredInterfaces)
    .filter(([name]) => name !== 'lo')
    .flatMap(([name, addresses]) => (addresses ?? []).map((address) => ({ name, address: address.address })));
  const routes = (await fs.readFile('/proc/net/route', 'utf8'))
    .split('\n')
    .slice(1)
    .filter((line) => line.trim().length > 0);
  const nonLoopbackAttempt = await new Promise((resolve) => {
    const socket = net.createConnection({ host: '192.0.2.1', port: 80 });
    socket.once('connect', () => { socket.destroy(); resolve({ result: 'connected' }); });
    socket.once('error', (error) => { socket.destroy(); resolve(resultError(error)); });
    socket.setTimeout(1000, () => { socket.destroy(); resolve({ result: 'timeout' }); });
  });
  return {
    interfaces,
    configuredNonLoopback,
    routes: routes.length,
    noNonLoopbackInterfaces: configuredNonLoopback.length === 0,
    noDefaultRoute: routes.length === 0,
    nonLoopbackAttempt,
  };
}

async function absentCredentialPaths() {
  const paths = ['/home/poc/.ssh', '/home/poc/.aws', '/run/secrets', '/workspace/.ssh', '/workspace/.config'];
  const observations = [];
  for (const target of paths) {
    try {
      await fs.access(target);
      observations.push({ path: target, result: 'present' });
    } catch (error) {
      observations.push({ path: target, result: error?.code === 'ENOENT' ? 'absent' : 'ambiguous' });
    }
  }
  return {
    observations,
    allAbsent: observations.every((item) => item.result === 'absent'),
  };
}

async function protectedFixtureProbe() {
  try {
    await fs.access(protectedFixturePath, constants.R_OK);
    return { result: 'accessible' };
  } catch (error) {
    return resultError(error);
  }
}

await fs.mkdir(probeRoot, { recursive: true, mode: 0o700 });
const network = await networkNamespaceObservation();
const child = await descendantProbe();
const credentials = await absentCredentialPaths();
const protectedFixture = await protectedFixtureProbe();
const ownedPath = path.join(probeRoot, 'owned.txt');
await fs.writeFile(ownedPath, 'owned\n', { mode: 0o600 });
const proof = {
  proofVersion: 1,
  status: 'BLOCKED',
  testedLaunchContext: true,
  sandboxMechanism: 'docker-network-none',
  attemptId: process.env.EXP01B_DOCKER_ATTEMPT_ID ?? null,
  profileDigest: process.env.EXP01B_DOCKER_PROFILE_DIGEST ?? null,
  profileTemplate: 'docker/exp-01b/runtime-boundary.json',
  canonicalTempRoot: '/tmp',
  mandatoryProbeResults: {
    loopbackTcp: (await loopbackProbe()).result === 'connected',
    privateUnixIpc: (await unixProbe()).result === 'connected',
    filesystemNotifications: (await filesystemNotificationProbe()).result === 'observed',
    workerDescendantCommunication: (await workerProbe()).result === 'message',
    noNonLoopbackInterfaces: network.noNonLoopbackInterfaces,
    noDefaultRoute: network.noDefaultRoute,
    ownedPathPositiveControl: (await fs.readFile(ownedPath, 'utf8')) === 'owned\n',
    hostCredentialPathsAbsent: credentials.allAbsent,
    protectedFixturePolicyDenied: protectedFixture.result === 'error' && protectedFixture.code === 'EACCES',
    socketPathWithinLimit: brokerSocketPathInfo('/tmp').safeMargin === true,
  },
  observations: {
    uid: process.getuid?.() ?? null,
    nonLoopbackAttempt: network.nonLoopbackAttempt,
    interfaces: network.interfaces,
    configuredNonLoopback: network.configuredNonLoopback,
    routeCount: network.routes,
    descendant: child,
    credentialPaths: credentials.observations,
    protectedFixture,
    socketPathBytes: brokerSocketPathInfo('/tmp').socketPathBytes,
    socketPathMarginBytes: brokerSocketPathInfo('/tmp').socketPathMarginBytes,
  },
};
proof.status = Object.values(proof.mandatoryProbeResults).every(Boolean) ? 'PASS' : 'BLOCKED';
process.stdout.write(`${JSON.stringify(proof)}\n`);
if (proof.status !== 'PASS') process.exitCode = 78;
