import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, randomUUID, sign } from 'node:crypto';
import { promises as fs } from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import path from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';

import { GatewayClient } from '@openclaw/gateway-client';
import {
  ConnectErrorDetailCodes,
  classifyGatewayConnectFailure,
  readConnectErrorDetailCode,
  readPairingConnectErrorDetails,
} from '@openclaw/gateway-protocol/connect-error-details';
import {
  classifyHealthResponse,
  createAuthenticationStateMachine,
  hasBoundChallengeSigningEvidence,
  isHealthReadyResponse,
  normalizeScopeList,
} from './auth-state-machine.mjs';
import { isCompleteDockerIsolationProof, isCompleteIsolationProof } from './isolation-contracts.mjs';
import { brokerSocketPathInfo } from './socket-path.mjs';
import { remainingBudgetMs } from './runtime-deadline.mjs';
import { createBoundedCapture } from '../../docker/exp-01b/bounded-output.mjs';
import {
  createPublicOperationAdapter,
  runX0105AuthenticationCases,
  runX0106LeastPrivilege,
  runX0107SessionAndChat,
  runX0108StatusAndCancellation,
  runX0109ReconnectAndRecovery,
  validateStandaloneOperationSelector,
  summarizeCheckpointBResults,
} from './checkpoint-b-operations.mjs';
import { finalizeCheckpointBResult } from './runtime-finalization.mjs';

const execFileAsync = promisify(execFile);
const nodePath = process.execPath;
const repoRoot = process.cwd();
const runtimeMode = process.env.EXP01B_RUNTIME_MODE ?? 'macos-sandbox';
const runtimeRoot = path.join(repoRoot, '.poc-local', 'retry-x01-b');
const stateDir = path.join(runtimeRoot, 'state');
const configDir = path.join(runtimeRoot, 'config');
const homeDir = path.join(runtimeRoot, 'home');
const workspaceDir = path.join(runtimeRoot, 'workspace');
const evidenceDir = path.join(repoRoot, 'evidence', 'EXP-01', process.env.EXP01B_EVIDENCE_RUN ?? 'retry-x01-d');
const openclawEntrypoint = path.join(repoRoot, 'node_modules', 'openclaw', 'openclaw.mjs');
const sandboxProfile = runtimeMode === 'docker-linux'
  ? path.join(repoRoot, 'docker', 'exp-01b', 'runtime-boundary.json')
  : process.env.EXP01B_SANDBOX_PROFILE ?? path.join(runtimeRoot, 'loopback-only.sb');
const gatewayToken = `exp01-b-gateway-${createHash('sha256').update(String(process.pid)).digest('hex').slice(0, 20)}`;
const marker = `EXP01-B-MOCK-${createHash('sha256').update(`${Date.now()}:${process.pid}`).digest('hex').slice(0, 12)}`;
const maxRequests = 10;
const timeouts = {
  startupMs: 120_000,
  rpcMs: 15_000,
  runMs: 60_000,
  shutdownMs: 10_000,
};

export const X0107_MOCK_MODEL_CONFIG = Object.freeze({
  contextWindow: 4096,
  contextTokens: 4096,
  maxTokens: 256,
});

const OPENCLAW_CONTEXT_WINDOW_HARD_MIN_TOKENS = 4000;

export function validateX0107MockModelConfiguration(model = X0107_MOCK_MODEL_CONFIG) {
  const contextWindow = Number.isSafeInteger(model?.contextWindow) ? model.contextWindow : 0;
  const contextTokens = Number.isSafeInteger(model?.contextTokens) ? model.contextTokens : 0;
  const maxTokens = Number.isSafeInteger(model?.maxTokens) ? model.maxTokens : 0;
  const errors = [];
  if (contextWindow < OPENCLAW_CONTEXT_WINDOW_HARD_MIN_TOKENS) errors.push(`contextWindow must be at least ${OPENCLAW_CONTEXT_WINDOW_HARD_MIN_TOKENS}`);
  if (contextTokens < OPENCLAW_CONTEXT_WINDOW_HARD_MIN_TOKENS) errors.push(`contextTokens must be at least ${OPENCLAW_CONTEXT_WINDOW_HARD_MIN_TOKENS}`);
  if (contextTokens > contextWindow) errors.push('contextTokens must not exceed contextWindow');
  if (maxTokens < 1) errors.push('maxTokens must be positive');
  if (errors.length > 0) throw new Error(`X01-07 mock model preflight failed: ${errors.join('; ')}`);
  return {
    valid: true,
    contextWindow,
    contextTokens,
    maxTokens,
    hardMinimumTokens: OPENCLAW_CONTEXT_WINDOW_HARD_MIN_TOKENS,
  };
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function assistantMarkerForCorrelation(correlationToken) {
  return `EXP01-B-ASSISTANT-${createHash('sha256').update(String(correlationToken ?? '')).digest('hex').slice(0, 16)}`;
}

export function extractMockProviderMessageText(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return null;
  const parts = content.map((part) => {
    if (typeof part === 'string') return part;
    if (!part || typeof part !== 'object' || Array.isArray(part)) return null;
    if ((part.type === 'text' || part.type === 'input_text') && typeof part.text === 'string') return part.text;
    if (typeof part.input_text === 'string') return part.input_text;
    return null;
  });
  if (parts.some((part) => part === null)) return null;
  return parts.join('\n');
}

function createEventCollector() {
  const events = [];
  const waiters = new Set();
  let overflow = false;
  return {
    events,
    record(event) {
      if (events.length >= 256) {
        overflow = true;
        for (const waiter of [...waiters]) {
          waiters.delete(waiter);
          clearTimeout(waiter.timer);
          waiter.reject(new Error('public Gateway event evidence cap exceeded'));
        }
        return;
      }
      const recorded = { ...event, eventCursor: events.length + 1 };
      events.push(recorded);
      for (const waiter of [...waiters]) {
        let matched = false;
        try { matched = waiter.predicate(recorded); } catch { /* predicate failure is not a match */ }
        if (!matched) continue;
        waiters.delete(waiter);
        clearTimeout(waiter.timer);
        waiter.resolve(recorded);
      }
    },
    waitFor(predicate, timeoutMs, { signal } = {}) {
      if (overflow) return Promise.reject(new Error('public Gateway event evidence cap exceeded'));
      const existing = events.find((event) => {
        try { return predicate(event); } catch { return false; }
      });
      if (existing) return Promise.resolve(existing);
      return new Promise((resolve, reject) => {
        const waiter = { predicate, resolve, reject, timer: null };
        const abort = () => {
          waiters.delete(waiter);
          clearTimeout(waiter.timer);
          reject(signal.reason ?? new Error('event wait aborted'));
        };
        waiter.timer = setTimeout(() => {
          waiters.delete(waiter);
          signal?.removeEventListener('abort', abort);
          reject(new Error(`public Gateway event barrier exceeded ${timeoutMs}ms`));
        }, timeoutMs);
        if (signal?.aborted) return abort();
        signal?.addEventListener('abort', abort, { once: true });
        waiters.add(waiter);
      });
    },
    snapshot() {
      return { count: events.length, cursor: events.length, overflow };
    },
    cursor() {
      return events.length;
    },
    readEvents() {
      return events.slice();
    },
  };
}

async function ensureDirs() {
  await Promise.all([
    fs.mkdir(configDir, { recursive: true, mode: 0o700 }),
    fs.mkdir(stateDir, { recursive: true, mode: 0o700 }),
    fs.mkdir(homeDir, { recursive: true, mode: 0o700 }),
    fs.mkdir(workspaceDir, { recursive: true, mode: 0o700 }),
    fs.mkdir(evidenceDir, { recursive: true, mode: 0o700 }),
  ]);
}

async function freePort(host = '127.0.0.1') {
  const server = net.createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, host, resolve);
  });
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  await new Promise((resolve) => server.close(resolve));
  if (!port) throw new Error('free port allocation returned no port');
  return port;
}

function withDeadline(promise, ms, label) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} exceeded ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function withRemainingDeadline(promise, startedAt, budgetMs, label) {
  const remainingMs = remainingBudgetMs(startedAt, budgetMs);
  if (remainingMs <= 0) return Promise.reject(new Error(`${label} exceeded remaining budget`));
  return withDeadline(promise, remainingMs, label);
}

function runWithRemainingDeadline(operation, startedAt, budgetMs, label) {
  const remainingMs = remainingBudgetMs(startedAt, budgetMs);
  if (remainingMs <= 0) return Promise.reject(new Error(`${label} exceeded remaining budget`));
  return withDeadline(operation(), remainingMs, label);
}

function requestWithRemainingDeadline(request, startedAt, budgetMs, label) {
  const remainingMs = remainingBudgetMs(startedAt, budgetMs);
  if (remainingMs <= 0) return Promise.reject(new Error(`${label} exceeded remaining budget`));
  const controller = new AbortController();
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      controller.abort(new Error(`${label} exceeded remaining budget`));
      reject(new Error(`${label} exceeded remaining budget`));
    }, remainingMs);
  });
  return Promise.race([request(controller.signal), timeout]).finally(() => clearTimeout(timer));
}

function sanitize(value) {
  return String(value ?? '')
    .replaceAll(gatewayToken, '<synthetic-gateway-token>')
    .replaceAll(/exp01-b-gateway-[a-z0-9]+/giu, '<synthetic-gateway-token>')
    .replaceAll(/(authorization\s*[:=]\s*bearer\s+)[^\s,}]+/giu, '$1<redacted>')
    .replaceAll(/(token|password|deviceToken|signature|privateKeyPem)\s*([:=])\s*["']?[^,"'}\s]+/giu, '$1$2<redacted>');
}

function stableSerialize(value) {
  if (Array.isArray(value)) return `[${value.map((entry) => stableSerialize(entry)).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableSerialize(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
}

function publicKeyRawBase64UrlFromPem(publicKeyPem) {
  const der = createPublicKey(publicKeyPem).export({ type: 'spki', format: 'der' });
  return der.subarray(-32).toString('base64url');
}

function createDeviceIdentity() {
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  const privateKeyPem = privateKey.export({ type: 'pkcs8', format: 'pem' });
  const publicKeyPem = publicKey.export({ type: 'spki', format: 'pem' });
  const publicKeyRaw = publicKey.export({ type: 'spki', format: 'der' }).subarray(-32);
  return {
    deviceId: createHash('sha256').update(publicKeyRaw).digest('hex'),
    privateKeyPem,
    publicKeyPem,
  };
}

function createMockProvider() {
  let requestCount = 0;
  let firstRequest;
  let capExceeded = false;
  // A correlation token is an evidence label, not a unique promise slot. Keep
  // every owned delayed request in a set so a duplicate token cannot replace
  // another request's cleanup handler.
  const delayedReleases = new Map();
  const ownedDelayedRequests = new Set();
  const requestWaiters = new Set();
  const requests = [];
  const requestBarrier = new Promise((resolve) => { firstRequest = resolve; });
  const server = http.createServer(async (req, res) => {
    const bodyChunks = [];
    let bodyBytes = 0;
    let capturedBytes = 0;
    for await (const chunk of req) {
      bodyBytes += chunk.length;
      if (capturedBytes < 64 * 1024) {
        const take = Math.min(chunk.length, 64 * 1024 - capturedBytes);
        bodyChunks.push(chunk.subarray(0, take));
        capturedBytes += take;
      }
    }
    const bodyText = Buffer.concat(bodyChunks).toString('utf8');
    const bodyTruncated = bodyBytes > capturedBytes;
    let body = null;
    try { body = JSON.parse(bodyText); } catch { /* recorded as malformed fixture data */ }
    requestCount += 1;
    if (requestCount > maxRequests) capExceeded = true;
    const message = extractMockProviderMessageText(body?.messages?.at(-1)?.content);
    const isDelayed = typeof message === 'string' && (message.includes('EXP01-CANCEL') || message.includes('EXP01-RECOVERY-BARRIER'));
    const entry = {
      count: requestCount,
      method: req.method,
      url: req.url,
      bodySha256: createHash('sha256').update(bodyText).digest('hex'),
      bodyBytes,
      bodyTruncated,
      stream: body?.stream === true,
      messageMarker: typeof message === 'string' ? message.includes(marker) : false,
      correlationToken: typeof message === 'string' && message.length <= 240 ? message : null,
      expectedAssistantMarker: assistantMarkerForCorrelation(message),
      delayed: isDelayed,
      inFlight: isDelayed,
      owned: true,
      requestCompleted: req.complete === true,
      requestConnectionState: 'open',
      responseState: isDelayed ? 'pending' : 'not-started',
      responseCompleted: false,
      cleanupComplete: false,
      cleanupStatus: 'owned',
    };
    let resolveCompletion;
    const completion = new Promise((resolve) => { resolveCompletion = resolve; });
    entry.completion = completion;
    req.once('aborted', () => {
      entry.requestConnectionState = 'aborted';
      entry.responseState = 'unknown';
      entry.cleanupStatus = 'unknown';
    });
    req.once('close', () => {
      entry.requestCompleted = req.complete === true;
      if (!entry.responseCompleted && entry.requestConnectionState === 'open') {
        entry.requestConnectionState = req.aborted === true ? 'aborted' : req.complete === true ? 'request-complete' : 'closed';
      }
    });
    res.once('finish', () => {
      entry.responseCompleted = true;
      entry.responseState = 'completed';
      entry.cleanupStatus = 'completed';
      entry.cleanupComplete = true;
      resolveCompletion();
    });
    res.once('close', () => {
      if (!entry.responseCompleted) {
        entry.responseState = 'unknown';
        entry.cleanupStatus = 'unknown';
        entry.cleanupComplete = true;
        resolveCompletion();
      }
    });
    if (requests.length < maxRequests + 1) requests.push(entry);
    if (requestCount === 1) firstRequest(entry);
    for (const waiter of [...requestWaiters]) {
      let matched = false;
      try { matched = waiter.predicate(entry); } catch { /* not a match */ }
      if (!matched) continue;
      requestWaiters.delete(waiter);
      clearTimeout(waiter.timer);
      waiter.resolve(entry);
    }
    if (requestCount > maxRequests) {
      entry.responseState = 'rejected';
      entry.cleanupStatus = 'completed';
      entry.cleanupComplete = true;
      resolveCompletion();
      res.writeHead(429, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: { message: 'request cap exceeded' } }));
      return;
    }
    if (req.method === 'GET' && req.url?.endsWith('/models')) {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ object: 'list', data: [{ id: 'mock-model', object: 'model', owned_by: 'exp-01' }] }));
      return;
    }
    if (req.method !== 'POST' || !req.url?.endsWith('/chat/completions')) {
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: { message: 'not found' } }));
      return;
    }
    if (isDelayed) {
      const pending = { entry, resolve: null, settled: false };
      const tokenEntries = delayedReleases.get(entry.correlationToken) ?? new Set();
      tokenEntries.add(pending);
      delayedReleases.set(entry.correlationToken, tokenEntries);
      ownedDelayedRequests.add(pending);
      await new Promise((resolve) => {
        pending.resolve = () => {
          if (pending.settled) return;
          pending.settled = true;
          resolve();
        };
      });
      tokenEntries.delete(pending);
      if (tokenEntries.size === 0) delayedReleases.delete(entry.correlationToken);
      ownedDelayedRequests.delete(pending);
      entry.inFlight = false;
      entry.cleanupStatus = 'released';
    }
    if (res.destroyed) return;
    const now = Math.floor(Date.now() / 1000);
    const assistantMarker = assistantMarkerForCorrelation(message);
    const common = { id: `chatcmpl-${assistantMarker}`, object: 'chat.completion.chunk', created: now, model: 'mock-model' };
    res.writeHead(200, {
      'content-type': 'text/event-stream',
      'cache-control': 'no-cache',
      connection: 'keep-alive',
    });
    res.write(`data: ${JSON.stringify({ ...common, choices: [{ index: 0, delta: { role: 'assistant', content: `${assistantMarker}-PART-1` }, finish_reason: null }] })}\n\n`);
    res.write(`data: ${JSON.stringify({ ...common, choices: [{ index: 0, delta: { content: '-PART-2' }, finish_reason: null }] })}\n\n`);
    res.write(`data: ${JSON.stringify({ ...common, choices: [{ index: 0, delta: {}, finish_reason: 'stop' }] })}\n\n`);
    res.end('data: [DONE]\n\n');
  });
  return {
    server,
    requestBarrier,
    waitForRequest(predicate, timeoutMs, { signal } = {}) {
      const existing = requests.find((entry) => predicate(entry));
      if (existing) return Promise.resolve(existing);
      return new Promise((resolve, reject) => {
        const waiter = { predicate, resolve, reject, timer: null };
        const abort = () => {
          requestWaiters.delete(waiter);
          clearTimeout(waiter.timer);
          reject(signal.reason ?? new Error('provider wait aborted'));
        };
        waiter.timer = setTimeout(() => {
          requestWaiters.delete(waiter);
          signal?.removeEventListener('abort', abort);
          reject(new Error(`mock-provider request barrier exceeded ${timeoutMs}ms`));
        }, timeoutMs);
        if (signal?.aborted) return abort();
        signal?.addEventListener('abort', abort, { once: true });
        requestWaiters.add(waiter);
      });
    },
    releaseDelayed({ correlationToken } = {}) {
      const pending = correlationToken
        ? [...(delayedReleases.get(correlationToken) ?? [])]
        : [...ownedDelayedRequests];
      for (const owned of pending) owned.resolve?.();
      const waitForCompletion = async () => {
        const outcomes = await Promise.allSettled(pending.map((owned) => Promise.race([
          owned.entry.completion,
          new Promise((_, reject) => setTimeout(() => reject(new Error(`delayed mock response cleanup exceeded ${timeouts.runMs}ms`)), timeouts.runMs)),
        ])));
        const failure = outcomes.find((outcome) => outcome.status === 'rejected');
        if (failure) throw failure.reason;
        return { released: pending.length };
      };
      return waitForCompletion();
    },
    providerState() {
      return {
        activeCorrelationTokens: requests.filter((entry) => entry.inFlight === true).map((entry) => entry.correlationToken).filter(Boolean),
        ownedCorrelationTokens: requests.filter((entry) => entry.owned === true && entry.cleanupComplete !== true).map((entry) => entry.correlationToken).filter(Boolean),
        ownedDelayedRequestCount: ownedDelayedRequests.size,
        requestStates: requests.map((entry) => ({
          correlationToken: entry.correlationToken,
          inFlight: entry.inFlight === true,
          owned: entry.owned === true,
          requestCompleted: entry.requestCompleted === true,
          requestConnectionState: entry.requestConnectionState,
          responseState: entry.responseState,
          responseCompleted: entry.responseCompleted === true,
          cleanupComplete: entry.cleanupComplete === true,
          cleanupStatus: entry.cleanupStatus,
        })),
      };
    },
    requests,
    get requestCount() { return requestCount; },
    get capExceeded() { return capExceeded; },
    async listen() {
      const port = await freePort();
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(port, '127.0.0.1', resolve);
      });
      return port;
    },
    async close() {
      await new Promise((resolve) => server.close(() => resolve()));
      return server.listening === false;
    },
  };
}

function runtimeEnv(port, mockPort) {
  const runtimeTempDir = process.env.TMPDIR ?? path.join(runtimeRoot, 'tmp');
  return {
    PATH: `${path.dirname(nodePath)}:/usr/bin:/bin`,
    HOME: homeDir,
    TMPDIR: runtimeTempDir,
    OPENCLAW_STATE_DIR: stateDir,
    OPENCLAW_CONFIG_PATH: path.join(configDir, 'openclaw.json'),
    OPENCLAW_WORKSPACE_DIR: workspaceDir,
    OPENCLAW_SKIP_CHANNELS: '1',
    OPENCLAW_GATEWAY_PORT: String(port),
    OPENCLAW_GATEWAY_TOKEN: gatewayToken,
    OPENCLAW_LOG_LEVEL: 'warn',
    NODE_NO_WARNINGS: '1',
    EXP01_MOCK_PORT: String(mockPort),
  };
}

export function reconcileX0107ProviderRequests(operationEvidence, requests = []) {
  const results = Array.isArray(operationEvidence?.results) ? operationEvidence.results : [];
  const entry = results.find((candidate) => candidate?.caseId === 'X01-07');
  if (!entry) return null;
  const physicalChatRequests = (Array.isArray(requests) ? requests : []).filter((request) => request?.method === 'POST'
    && String(request?.url ?? '').endsWith('/chat/completions'));
  const correlationToken = typeof entry.providerCorrelationToken === 'string' && entry.providerCorrelationToken.length > 0
    ? entry.providerCorrelationToken
    : null;
  const correlatedRequests = correlationToken
    ? physicalChatRequests.filter((request) => request?.correlationToken === correlationToken)
    : [];
  const unexpectedRequests = physicalChatRequests.filter((request) => request?.correlationToken !== correlationToken);
  const status = physicalChatRequests.length === 1
    && correlatedRequests.length === 1
    && unexpectedRequests.length === 0
    ? 'PASS'
    : 'FAIL';
  return {
    status,
    expectedPhysicalChatRequests: 1,
    physicalChatRequestCount: physicalChatRequests.length,
    correlatedRequestCount: correlatedRequests.length,
    unexpectedRequestCount: unexpectedRequests.length,
    correlationTokenPresent: correlationToken !== null,
    throughOwnedResourceCleanup: true,
    reason: status === 'PASS'
      ? 'exactly one correlated physical mock-provider request remained after owned-resource cleanup'
      : 'final physical mock-provider reconciliation did not prove exactly one correlated request',
  };
}

async function writeConfig(port, mockPort, mockModelPreflight = validateX0107MockModelConfiguration()) {
  const config = {
    gateway: {
      mode: 'local',
      bind: 'loopback',
      port,
      auth: { mode: 'token', token: gatewayToken },
    },
    agents: {
      defaults: {
        workspace: workspaceDir,
        skipBootstrap: true,
        model: { primary: 'mock/mock-model', fallbacks: [] },
        timeoutSeconds: 60,
        maxConcurrent: 1,
      },
    },
    models: {
      mode: 'replace',
      providers: {
        mock: {
          baseUrl: `http://127.0.0.1:${mockPort}/v1`,
          api: 'openai-completions',
          auth: 'none',
          timeoutSeconds: 2,
          models: [{
            id: 'mock-model',
            name: 'EXP-01 loopback mock',
            reasoning: false,
            input: ['text'],
            cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
            contextWindow: mockModelPreflight.contextWindow,
            contextTokens: mockModelPreflight.contextTokens,
            maxTokens: mockModelPreflight.maxTokens,
            compat: { supportsTools: false, supportsTemperature: false },
          }],
        },
      },
    },
    channels: {},
  };
  await fs.writeFile(path.join(configDir, 'openclaw.json'), `${JSON.stringify(config, null, 2)}\n`, { mode: 0o600 });
}

function spawnGateway(port, mockPort) {
  const stdout = createBoundedCapture(12 * 1024);
  const stderr = createBoundedCapture(12 * 1024);
  const child = spawn(nodePath, [openclawEntrypoint, 'gateway', 'run', '--port', String(port), '--bind', 'loopback', '--auth', 'token', '--token', gatewayToken, '--verbose'], {
    cwd: repoRoot,
    env: runtimeEnv(port, mockPort),
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.on('data', (chunk) => stdout.append(chunk));
  child.stderr.on('data', (chunk) => stderr.append(chunk));
  return {
    child,
    stdout,
    stderr,
    profileKey: `${stateDir}|${configDir}|${homeDir}|${workspaceDir}`,
    snapshot() {
      const out = stdout.snapshot();
      const err = stderr.snapshot();
      return {
        stdout: sanitize(out.value).slice(-12000),
        stderr: sanitize(err.value).slice(-12000),
        outputBytes: out.totalBytes + err.totalBytes,
        outputTruncated: out.truncated || err.truncated,
      };
    },
  };
}

async function waitForTcp(port, ms = timeouts.startupMs) {
  const started = Date.now();
  while (Date.now() - started < ms) {
    try {
      await new Promise((resolve, reject) => {
        const socket = net.createConnection({ host: '127.0.0.1', port });
        socket.once('connect', () => { socket.destroy(); resolve(); });
        socket.once('error', reject);
        socket.setTimeout(500, () => { socket.destroy(); reject(new Error('tcp probe timeout')); });
      });
      return Date.now() - started;
    } catch {
      const remaining = ms - (Date.now() - started);
      if (remaining <= 0) break;
      await sleep(Math.min(100, remaining));
    }
  }
  throw new Error(`Gateway TCP port ${port} did not open within ${ms}ms`);
}

async function waitForTcpClosed(port, ms = 5000) {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    const observation = await new Promise((resolve) => {
      const socket = net.createConnection({ host: '127.0.0.1', port });
      const finish = (value) => { socket.destroy(); resolve(value); };
      socket.once('connect', () => finish('connected'));
      socket.once('error', (error) => finish(error.code ?? 'ERR'));
      socket.setTimeout(250, () => finish('TIMEOUT'));
    });
    if (observation === 'ECONNREFUSED') return true;
    if (observation === 'connected') return false;
    await sleep(50);
  }
  return false;
}

function runtimePlatform() {
  if (process.platform === 'darwin') return 'macos';
  if (process.platform === 'win32') return 'windows';
  return 'linux';
}

function decodeProcIpv4(hex) {
  const bytes = hex.match(/../gu)?.map((value) => Number.parseInt(value, 16)) ?? [];
  return bytes.length === 4 ? `${bytes[3]}.${bytes[2]}.${bytes[1]}.${bytes[0]}` : null;
}

function decodeProcIpv6(hex) {
  if (!/^[0-9a-f]{32}$/iu.test(hex)) return null;
  const normalized = hex.match(/../gu).reduce((value, byte, index, bytes) => {
    if (index % 4 === 0) return value + bytes.slice(index, index + 4).reverse().join('');
    return value;
  }, '');
  if (normalized === '0'.repeat(31) + '1') return '[::1]';
  const groups = [];
  for (let index = 0; index < 32; index += 4) groups.push(normalized.slice(index, index + 4));
  return `[${groups.join(':')}]`;
}

async function readProcListeners(port) {
  const files = [
    ['/proc/net/tcp', false],
    ['/proc/net/tcp6', true],
  ];
  const listeners = [];
  for (const [file, ipv6] of files) {
    let content;
    try { content = await fs.readFile(file, 'utf8'); } catch { continue; }
    for (const line of content.split('\n').slice(1)) {
      const fields = line.trim().split(/\s+/u);
      if (fields.length < 10 || fields[3] !== '0A') continue;
      const [addressHex, portHex] = fields[1].split(':');
      if (Number.parseInt(portHex, 16) !== port) continue;
      const address = ipv6 ? decodeProcIpv6(addressHex) : decodeProcIpv4(addressHex);
      const inode = fields[9];
      if (address && /^\d+$/u.test(inode)) listeners.push({ address, inode, ipv6 });
    }
  }
  return listeners;
}

async function processSocketInodes(pid) {
  const inodes = new Set();
  let entries;
  try { entries = await fs.readdir(`/proc/${pid}/fd`); } catch { return inodes; }
  for (const entry of entries) {
    try {
      const target = await fs.readlink(`/proc/${pid}/fd/${entry}`);
      const inode = target.match(/^socket:\[(\d+)\]$/u)?.[1];
      if (inode) inodes.add(inode);
    } catch { /* descriptors can close while inspecting */ }
  }
  return inodes;
}

async function inspectGatewayBoundAddress(pid, port) {
  if (process.platform !== 'linux') {
    return { inspection: 'unsupported-platform', verified: false, loopbackOnlyVerified: false, listenerCount: 0, addresses: [] };
  }
  const listeners = await readProcListeners(port);
  const ownedInodes = await processSocketInodes(pid);
  const ownedListeners = listeners.filter((listener) => ownedInodes.has(listener.inode));
  const loopbackOnly = ownedListeners.length > 0
    && ownedListeners.every((listener) => listener.address === '127.0.0.1' || listener.address === '[::1]');
  return {
    inspection: 'procfs',
    verified: ownedListeners.length > 0,
    loopbackOnlyVerified: loopbackOnly,
    listenerCount: ownedListeners.length,
    addresses: ownedListeners.map((listener) => listener.address === '127.0.0.1' || listener.address === '[::1]' ? '<loopback>' : '<non-loopback-or-unknown>'),
  };
}

async function captureProcessTree(rootPid) {
  if (process.platform !== 'linux') return { captured: false, pids: [], inspection: 'unsupported-platform' };
  try {
    const entries = await fs.readdir('/proc');
    const children = new Map();
    for (const entry of entries) {
      if (!/^\d+$/u.test(entry)) continue;
      let stat;
      try { stat = await fs.readFile(`/proc/${entry}/stat`, 'utf8'); } catch { continue; }
      const closingParen = stat.lastIndexOf(')');
      const fields = stat.slice(closingParen + 2).trim().split(/\s+/u);
      const parentPid = Number(fields[1]);
      if (!Number.isInteger(parentPid)) continue;
      const siblings = children.get(parentPid) ?? [];
      siblings.push(Number(entry));
      children.set(parentPid, siblings);
    }
    const pids = [Number(rootPid)];
    for (let index = 0; index < pids.length; index += 1) pids.push(...(children.get(pids[index]) ?? []));
    return { captured: Number.isInteger(Number(rootPid)) && pids.length > 0, pids, inspection: 'procfs' };
  } catch {
    return { captured: false, pids: [], inspection: 'procfs' };
  }
}

function processIsAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    if (error?.code === 'ESRCH') return false;
    return null;
  }
}

function allProcessesExited(pids) {
  return pids.every((pid) => processIsAlive(pid) === false);
}

async function waitForProcessesExited(pids, ms = timeouts.shutdownMs) {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    if (allProcessesExited(pids)) return true;
    await sleep(Math.min(100, Math.max(1, deadline - Date.now())));
  }
  return allProcessesExited(pids);
}

function makeClient({ port, identity, token = gatewayToken, disableSharedToken = false, bootstrapToken, deviceToken, password, preferBootstrapToken = false, minProtocol = 4, maxProtocol = 4, scopes = ['operator.read', 'operator.write'], signerMode = 'valid', staleSignature = null, onHello, onDeviceSigning, onDeviceSignature, onDeviceTokenStored, connectionAttemptId, onClose, onConnectError, onRequestTiming, onEvent }) {
  let storedToken = null;
  let replayPayload = null;
  let replaySignature = null;
  return new GatewayClient({
    url: `ws://127.0.0.1:${port}`,
    token: disableSharedToken ? undefined : token,
    bootstrapToken,
    deviceToken,
    password,
    preferBootstrapToken,
    clientName: 'gateway-client',
    clientVersion: 'exp-01-checkpoint-b',
    platform: runtimePlatform(),
    deviceFamily: 'exp-01-synthetic',
    mode: 'cli',
    role: 'operator',
    scopes,
    minProtocol,
    maxProtocol,
    requestTimeoutMs: timeouts.rpcMs,
    preauthHandshakeTimeoutMs: 30_000,
    deviceIdentity: identity,
    hostDeps: {
      signDevicePayload(privateKeyPem, payload) {
        const payloadText = String(payload);
        const payloadDigest = createHash('sha256').update(payloadText).digest('hex');
        const nonceDigest = challengeNonceDigest(payloadText);
        const validSignature = sign(null, Buffer.from(payloadText), createPrivateKey(privateKeyPem)).toString('base64url');
        const replaySignatureUsed = signerMode === 'challenge-replay'
          && (staleSignature !== null || replaySignature !== null && payloadText !== replayPayload);
        onDeviceSigning?.({
          attemptId: connectionAttemptId?.() ?? null,
          deviceId: identity.deviceId,
          payloadType: typeof payload,
          payloadNonEmpty: typeof payload === 'string' && payload.length > 0,
          payloadDigest,
          nonceDigest,
          replaySignatureUsed,
        });
        onDeviceSignature?.(validSignature, { payloadDigest, nonceDigest });
        if (signerMode === 'invalid-signature') {
          return sign(null, Buffer.from(`${payloadText}:tampered`), createPrivateKey(privateKeyPem)).toString('base64url');
        }
        if (signerMode === 'challenge-replay') {
          if (staleSignature !== null) return staleSignature;
          if (replaySignature === null) {
            replayPayload = payloadText;
            replaySignature = validSignature;
            return validSignature;
          }
          if (replaySignatureUsed) return replaySignature;
        }
        return validSignature;
      },
      publicKeyRawBase64UrlFromPem,
      loadDeviceAuthToken() { return storedToken ? { token: storedToken.token, scopes: storedToken.scopes } : null; },
      storeDeviceAuthToken({ token: nextToken, scopes }) {
        storedToken = { token: nextToken, scopes };
        onDeviceTokenStored?.({ token: nextToken, scopes });
      },
      clearDeviceAuthToken() { storedToken = null; },
      logDebug() {},
      logError() {},
    },
    onHelloOk: onHello,
    onClose,
    onConnectError,
    onRequestTiming,
    onEvent,
  });
}

/**
 * The pinned public client signs the v3 pipe-delimited device-auth payload.
 * Field 9 (index 8) is the server challenge nonce. Keep only a digest in
 * evidence; the nonce and signature remain process-local.
 */
function challengeNonceDigest(payloadText) {
  if (typeof payloadText !== 'string') return null;
  const fields = payloadText.split('|');
  const version = fields[0];
  if (version !== 'v2' && version !== 'v3') return null;
  const nonce = fields[8];
  return typeof nonce === 'string' && nonce.length > 0
    ? createHash('sha256').update(nonce).digest('hex')
    : null;
}

function connectionGenerationFromHello(hello) {
  const generation = hello?.server?.connId ?? hello?.connId ?? null;
  return typeof generation === 'string' && generation.length > 0 ? generation : null;
}

function authorityFromHello(hello) {
  return {
    role: typeof hello?.auth?.role === 'string' ? hello.auth.role : null,
    scopes: Array.isArray(hello?.auth?.scopes) ? hello.auth.scopes.slice() : null,
  };
}

function exactAuthority(authority, expectedRole = 'operator', expectedScopes = ['operator.read', 'operator.write']) {
  const scopes = normalizeScopeList(authority?.scopes);
  return authority?.role === expectedRole
    && scopes !== null
    && scopes.length === expectedScopes.length
    && expectedScopes.every((scope) => scopes.includes(scope));
}

function digestIdentifier(value) {
  return typeof value === 'string' && value.length > 0
    ? createHash('sha256').update(value).digest('hex')
    : null;
}

export function classifyGatewayRequestTiming(timing) {
  const handshake = timing?.method === 'connect';
  const dispatch = timing?.errorCode === 'CLIENT_TIMEOUT' || timing?.errorCode === 'CLIENT_ABORTED'
    ? 'unknown'
    : 'confirmed-by-response';
  return {
    phase: handshake ? 'authentication-handshake' : 'application-rpc',
    handshake,
    method: typeof timing?.method === 'string' ? timing.method : '<malformed-method>',
    requestId: '<request-id>',
    dispatch,
    response: timing?.ok === true ? 'ok' : 'error',
    errorCode: typeof timing?.errorCode === 'string' ? timing.errorCode : null,
    durationMs: Number.isFinite(timing?.durationMs) ? timing.durationMs : null,
  };
}

async function cliJson(args, port, timeoutMs = timeouts.rpcMs) {
  const result = await execFileAsync(nodePath, [openclawEntrypoint, ...args, '--url', `ws://127.0.0.1:${port}`, '--token', gatewayToken, '--json'], {
    cwd: repoRoot,
    env: runtimeEnv(port, 0),
    timeout: timeoutMs,
    maxBuffer: 2 * 1024 * 1024,
  });
  return JSON.parse(result.stdout);
}

async function verifyInstalledRuntime() {
  const packageJson = JSON.parse(await fs.readFile(path.join(repoRoot, 'node_modules', 'openclaw', 'package.json'), 'utf8'));
  const clientPackage = JSON.parse(await fs.readFile(path.join(repoRoot, 'node_modules', '@openclaw', 'gateway-client', 'package.json'), 'utf8'));
  const protocolPackage = JSON.parse(await fs.readFile(path.join(repoRoot, 'node_modules', '@openclaw', 'gateway-protocol', 'package.json'), 'utf8'));
  const help = await execFileAsync(nodePath, [openclawEntrypoint, '--help'], {
    cwd: repoRoot,
    env: runtimeEnv(0, 0),
    timeout: timeouts.rpcMs,
    maxBuffer: 256 * 1024,
  });
  const versions = {
    openclaw: packageJson.version,
    gatewayClient: clientPackage.version,
    gatewayProtocol: protocolPackage.version,
  };
  const helpObserved = /gateway|openclaw/iu.test(help.stdout);
  if (Object.values(versions).some((version) => version !== '2026.11.10') || !helpObserved) {
    throw new Error(`installed runtime contract check failed: ${JSON.stringify({ versions, helpExitCode: help.code ?? 0 })}`);
  }
  return {
    versions,
    helpExitCode: help.code ?? 0,
    helpObserved,
    lifecycleScripts: 'completed by the supported OpenClaw CLI lifecycle coordinator in the writable Docker preparation stage',
  };
}

function connectErrorObservation(error) {
  const details = error?.details;
  const pairing = readPairingConnectErrorDetails(details);
  const classification = classifyGatewayConnectFailure({ details, message: error?.message });
  const code = readConnectErrorDetailCode(details) ?? (classification.kind === 'pairing-required' ? ConnectErrorDetailCodes.PAIRING_REQUIRED : null);
  return {
    code,
    kind: classification.kind,
    requestId: pairing?.requestId ?? null,
    reason: pairing?.reason ?? null,
    deviceId: pairing?.deviceId ?? null,
    requestedRole: pairing?.requestedRole ?? null,
    requestedScopes: Array.isArray(pairing?.requestedScopes) ? pairing.requestedScopes : [],
  };
}

export function evaluateX0104Acceptance({ observations = {}, gateway = {}, mock = {}, operationCase = null, startupMockRequestCount = null } = {}) {
  const hello = observations.hello;
  const clientIdentity = observations.clientIdentity;
  const scopes = normalizeScopeList(hello?.authScopes);
  const expectedScopes = ['operator.read', 'operator.write'];
  const exactAuthority = hello?.authRole === 'operator'
    && scopes !== null
    && scopes.length === expectedScopes.length
    && expectedScopes.every((scope) => scopes.includes(scope));
  const acceptance = {
    challengeEvidence: hello?.challengeObserved === true,
    authenticatedProtocolV4Hello: hello?.protocol === 4 && observations.authentication?.sdkHelloObserved === true,
    actualBoundAddressVerified: gateway.boundAddress?.loopbackOnlyVerified === true,
    exactAuthorizedIdentityRoleAndScopes: clientIdentity?.clientName === 'gateway-client'
      && clientIdentity?.mode === 'cli'
      && clientIdentity?.hasDeviceIdentity === true
      && exactAuthority,
    typedHealthReadiness: observations.readiness?.typedContract === true
      && observations.authentication?.readinessObserved === true,
    verifiedConnectionGeneration: observations.readiness?.sameConnection === true
      && observations.authentication?.readinessGeneration !== null,
    startupDeadlineCompliant: observations.startupWithinBudget === true,
    zeroMockProviderRequests: operationCase
      ? startupMockRequestCount === 0
      : mock.requestCount === 0,
    ownedProcessCleanup: (gateway.childExit?.exitCode !== null || gateway.childExit?.signal !== null)
      && gateway.ownedDescendantCleanup === true,
    listenerCleanup: gateway.listenerClosed === true,
    mockProviderCleanup: mock.closed === true,
    noObservedUnauthorizedEffects: observations.unauthorizedEffectsObserved === false,
  };
  acceptance.complete = Object.values(acceptance).every(Boolean);
  return acceptance;
}

function sanitizedAuthSnapshot(snapshot) {
  return {
    status: snapshot.status,
    action: snapshot.action,
    terminalFailure: snapshot.terminalFailure,
    lastEventIgnored: snapshot.lastEventIgnored,
    sdkHelloObserved: snapshot.sdkHelloObserved,
    readinessObserved: snapshot.readinessObserved,
    readinessClassification: snapshot.readinessClassification,
    connectionGeneration: snapshot.connectionGeneration ? '<connection-id>' : null,
    readinessGeneration: snapshot.readinessGeneration ? '<connection-generation>' : null,
    effectiveRole: snapshot.effectiveRole,
    effectiveScopes: snapshot.effectiveScopes,
    pairing: snapshot.pairing ? {
      requestId: snapshot.pairing.requestId ? '<synthetic-pairing-request>' : null,
      reason: snapshot.pairing.reason ?? null,
      approvedVia: snapshot.pairing.approvedVia ?? null,
      exactDevice: snapshot.pairing.exactDevice ?? false,
    } : null,
    transitions: snapshot.transitions,
  };
}

function requestTimingBindsToGeneration(timing, generation, connection) {
  return timing?.method === 'health'
    && timing.ok === true
    && timing.generation === generation
    && connection.activeGeneration === generation
    && connection.connectionClosed === false
    && connection.replaced === false
    && Number.isSafeInteger(timing.startedAtMs)
    && Number.isSafeInteger(timing.endedAtMs)
    && Number.isSafeInteger(connection.openedAtMs)
    && timing.startedAtMs >= connection.openedAtMs
    && (connection.closedAtMs === null || timing.endedAtMs <= connection.closedAtMs);
}

async function pollGatewayReadiness({ client, auth, generation, startedAt, requestTimings, connection }) {
  const attempts = [];
  while (true) {
    const timingStart = requestTimings.length;
    const health = await requestWithRemainingDeadline(
      (signal) => client.request('health', { probe: false }, { signal }),
      startedAt,
      timeouts.startupMs,
      'health/readiness RPC',
    );
    await Promise.resolve();
    const healthTiming = requestTimings.slice(timingStart).findLast((timing) => timing.method === 'health') ?? null;
    const sameConnection = requestTimingBindsToGeneration(healthTiming, generation, connection)
      && client.connected === true;
    const classification = classifyHealthResponse(health);
    attempts.push({
      classification,
      sameConnection,
      requestTiming: healthTiming ? {
        method: healthTiming.method,
        ok: healthTiming.ok,
        durationMs: healthTiming.durationMs,
      } : null,
    });
    if (!sameConnection) {
      throw new Error('health/readiness RPC was not proven to complete on the authenticated connection generation');
    }
    const snapshot = auth.observeReadinessPoll(health, { generation });
    if (snapshot.status === 'ready') {
      return { health, attempts, snapshot };
    }
    if (snapshot.terminalFailure) {
      throw new Error(`Gateway health readiness observation failed closed: ${snapshot.readinessClassification ?? classification}`);
    }
    const remainingMs = remainingBudgetMs(startedAt, timeouts.startupMs);
    if (remainingMs <= 0) {
      const timeoutSnapshot = auth.observeDeadline();
      throw new Error(`Gateway readiness polling exceeded the startup deadline: ${timeoutSnapshot.status}`);
    }
    // This is bounded readiness polling, not synchronization for transport
    // state. Every subsequent request is still governed by the same deadline.
    await withRemainingDeadline(sleep(Math.min(100, remainingMs)), startedAt, timeouts.startupMs, 'readiness polling interval');
  }
}

async function inspectAndApproveExactPairing({ port, identity, pairingDetails, startupStartedAt, auth, startSdkConnection }) {
  let last = { pendingCount: 0, pairedCount: 0, exactPending: false, exactPaired: false };
  while (remainingBudgetMs(startupStartedAt, timeouts.startupMs) > 0) {
    const remainingMs = remainingBudgetMs(startupStartedAt, timeouts.startupMs);
    try {
      const listing = await cliJson(['devices', 'list'], port, Math.min(timeouts.rpcMs, remainingMs));
      const observed = auth.observeDeviceListing(listing);
      const pending = Array.isArray(listing.pending) ? listing.pending : (Array.isArray(listing.pendingRequests) ? listing.pendingRequests : []);
      const paired = Array.isArray(listing.paired) ? listing.paired : [];
      const request = auth.selectExactPendingRequest(listing);
      last = {
        pendingCount: pending.length,
        pairedCount: paired.length,
        exactPending: observed.transitions.at(-1)?.exactPending === true,
        exactPaired: observed.transitions.at(-1)?.exactPaired === true,
      };
      if (request) {
        const approvalRemainingMs = remainingBudgetMs(startupStartedAt, timeouts.startupMs);
        if (approvalRemainingMs <= 0) break;
        const approved = await cliJson(['devices', 'approve', request.requestId], port, Math.min(timeouts.rpcMs, approvalRemainingMs));
        return {
          disposition: 'approved-exact-sdk-device',
          requestId: '<synthetic-pairing-request>',
          approved: Boolean(approved),
          cliProbeIdentityDistinct: true,
          last,
        };
      }
      if (last.exactPaired) {
        return {
          disposition: 'already-or-silently-paired-exact-sdk-device',
          requestId: '<synthetic-pairing-request>',
          approved: false,
          cliProbeIdentityDistinct: true,
          last,
        };
      }
    } catch {
      // The CLI is an administrative observation/approval path only. SDK hello remains the proof.
    }
    const afterProbeMs = remainingBudgetMs(startupStartedAt, timeouts.startupMs);
    if (afterProbeMs > 0) await sleep(Math.min(250, afterProbeMs));
  }
  throw new Error(`exact SDK pairing transition did not complete: ${JSON.stringify(last)}`);
}

async function stopChild(child) {
  if (!child || child.exitCode !== null) return { exitCode: child?.exitCode ?? null, signal: child?.signalCode ?? null };
  child.kill('SIGTERM');
  const exited = await Promise.race([
    new Promise((resolve) => child.once('exit', (code, signal) => resolve({ code, signal }))),
    sleep(timeouts.shutdownMs).then(() => null),
  ]);
  if (!exited) {
    child.kill('SIGKILL');
    return await withDeadline(new Promise((resolve) => child.once('exit', (code, signal) => resolve({ code, signal }))), 5000, 'owned-child termination');
  }
  return { exitCode: exited.code, signal: exited.signal };
}

async function runChallengeReplayProbe({ port, mock }) {
  const identity = createDeviceIdentity();
  const before = mock.requestCount;
  const staleSignature = { value: null, payloadDigest: null };
  const runAttempt = async ({ label, replaySignature = null, captureSignature = false }) => {
    let observedError = null;
    let authenticatedHello = null;
    let settled = false;
    let settleOutcome;
    const outcome = new Promise((resolve) => { settleOutcome = resolve; });
    const signingEvents = [];
    const applicationRpcAudit = [];
    const handshakeAudit = [];
    const client = makeClient({
      port,
      identity,
      token: gatewayToken,
      signerMode: 'challenge-replay',
      staleSignature: replaySignature,
      connectionAttemptId: () => `${label}-handshake`,
      onDeviceSigning: (event) => signingEvents.push({ ...event, phase: 'connect-handshake' }),
      onDeviceSignature: (signature, metadata) => {
        if (captureSignature && staleSignature.value === null) {
          staleSignature.value = signature;
          staleSignature.payloadDigest = metadata.payloadDigest;
        }
      },
      onHello: (hello) => {
        authenticatedHello = hello;
        if (!settled) {
          settled = true;
          settleOutcome({ outcome: 'authenticated-hello' });
        }
      },
      onConnectError: (error) => {
        observedError = connectErrorObservation(error);
        if (!settled) {
          settled = true;
          settleOutcome({ outcome: 'connect-error' });
        }
      },
      onClose: (_code, _reason, info) => {
        if (!observedError && info?.connectError) observedError = connectErrorObservation(info.connectError);
        if (!settled && info?.connectError) {
          settled = true;
          settleOutcome({ outcome: 'connect-error' });
        }
      },
      onRequestTiming: (timing) => {
        const record = classifyGatewayRequestTiming(timing);
        if (record.handshake) handshakeAudit.push(record);
        else applicationRpcAudit.push(record);
      },
    });
    try {
      client.start();
      const result = await Promise.race([
        outcome,
        sleep(timeouts.rpcMs).then(() => ({ outcome: 'timeout' })),
      ]);
      return {
        label,
        outcome: result.outcome,
        error: observedError,
        authenticatedHello: Boolean(authenticatedHello),
        authority: authenticatedHello ? { role: authenticatedHello.auth?.role ?? null, scopes: authenticatedHello.auth?.scopes ?? null } : null,
        signingEvents,
        handshakeAudit,
        applicationRpcAudit,
      };
    } finally {
      try { await client.stopAndWait({ timeoutMs: 2_000 }); } catch { client.stop(); }
    }
  };

  const first = await runAttempt({ label: 'challenge-replay-first', captureSignature: true });
  const second = staleSignature.value === null
    ? { label: 'challenge-replay-second', outcome: 'missing-stale-signature', error: null, authenticatedHello: false, authority: null, signingEvents: [], applicationRpcAudit: [] }
    : await runAttempt({ label: 'challenge-replay-second', replaySignature: staleSignature.value });
  const allSigningEvents = [...first.signingEvents, ...second.signingEvents];
  const distinctPayloads = new Set(allSigningEvents.map((event) => event.payloadDigest).filter(Boolean));
  const nonceDigests = allSigningEvents.map((event) => event.nonceDigest).filter(Boolean);
  const distinctNonces = new Set(nonceDigests);
  const distinctAttempts = new Set(allSigningEvents.map((event) => event.attemptId).filter(Boolean));
  const replayAttempted = second.signingEvents.some((event) => event.replaySignatureUsed === true);
  const sameSyntheticIdentity = allSigningEvents.length > 0
    && allSigningEvents.every((event) => event.deviceId === identity.deviceId);
  const handshakeAudit = [...first.handshakeAudit, ...second.handshakeAudit];
  const applicationRpcAudit = [...first.applicationRpcAudit, ...second.applicationRpcAudit];
  const unauthorizedRpcCount = applicationRpcAudit.filter((entry) => entry.dispatch === 'confirmed-by-response').length;
  const applicationRpcUnknownCount = applicationRpcAudit.filter((entry) => entry.dispatch === 'unknown').length;
  return {
    rejected: ['DEVICE_AUTH_NONCE_MISMATCH', 'DEVICE_AUTH_SIGNATURE_INVALID'].includes(second.error?.code),
    errorCode: second.error?.code ?? null,
    detail: second.error,
    transportFailure: second.outcome === 'timeout' || second.error?.kind === 'unreachable' || second.error?.kind === 'transport-failure',
    timeout: second.outcome === 'timeout',
    authenticatedHelloObserved: second.authenticatedHello,
    unexpectedAuthenticatedHello: second.authenticatedHello,
    effectiveAuthority: second.authority,
    challengeCount: allSigningEvents.length,
    distinctPayloadCount: distinctPayloads.size,
    distinctChallengeCount: distinctNonces.size,
    distinctNonceCount: distinctNonces.size,
    nonceEvidenceComplete: nonceDigests.length === allSigningEvents.length && nonceDigests.length >= 2,
    sameSyntheticIdentity,
    identityDigest: digestIdentifier(identity.deviceId),
    handshakeAttemptCount: allSigningEvents.length,
    distinctHandshakeAttemptCount: distinctAttempts.size,
    replayAttempted,
    firstHandshake: {
      outcome: first.outcome,
      authenticatedHello: first.authenticatedHello,
      challengePayloadDigest: first.signingEvents[0]?.payloadDigest ?? null,
      challengeNonceDigest: first.signingEvents[0]?.nonceDigest ?? null,
      signingObserved: first.signingEvents.length > 0,
    },
    secondHandshake: {
      outcome: second.outcome,
      authenticatedHello: second.authenticatedHello,
      challengePayloadDigest: second.signingEvents[0]?.payloadDigest ?? null,
      challengeNonceDigest: second.signingEvents[0]?.nonceDigest ?? null,
      signingObserved: second.signingEvents.length > 0,
    },
    handshakeRequestCount: handshakeAudit.length,
    handshakeAudit,
    applicationRpcCount: applicationRpcAudit.length,
    applicationRpcUnknownCount,
    applicationRpcAudit,
    unauthorizedRpcCount,
    providerRequestCount: mock.requestCount - before,
    sideEffects: {
      rpcDispatched: unauthorizedRpcCount > 0,
      rpcDispatchUncertain: applicationRpcUnknownCount > 0,
      providerDispatched: mock.requestCount !== before,
    },
  };
}

async function runRejectedAuthenticationProbe({ port, identity, token, disableSharedToken = false, bootstrapToken, deviceToken, password, preferBootstrapToken = false, minProtocol = 4, maxProtocol = 4, signerMode = 'valid', mock, label }) {
  const before = mock.requestCount;
  let observedError = null;
  let authenticatedHelloObserved = false;
  let effectiveAuthority = null;
  let activeHandshakeAttemptId = null;
  let handshakeAttemptCounter = 0;
  const signingEvents = [];
  const requestTimings = [];
  const handshakeAudit = [];
  const applicationRpcAudit = [];
  let probe;
  const rejection = new Promise((resolve) => {
    probe = makeClient({
      port,
      identity,
      token,
      disableSharedToken,
      bootstrapToken,
      deviceToken,
      password,
      preferBootstrapToken,
      minProtocol,
      maxProtocol,
      signerMode,
      connectionAttemptId: () => {
        activeHandshakeAttemptId ??= `${label}-handshake-${++handshakeAttemptCounter}`;
        return activeHandshakeAttemptId;
      },
      onDeviceSigning: (event) => signingEvents.push(event),
      onHello: (hello) => {
        authenticatedHelloObserved = true;
        effectiveAuthority = { role: hello?.auth?.role ?? null, scopes: hello?.auth?.scopes ?? null };
      },
      onRequestTiming: (timing) => {
        const record = classifyGatewayRequestTiming(timing);
        requestTimings.push(timing);
        if (record.handshake) handshakeAudit.push(record);
        else applicationRpcAudit.push(record);
      },
      onConnectError: (error) => {
        observedError = connectErrorObservation(error);
        activeHandshakeAttemptId = null;
        resolve(true);
      },
      onClose: (_code, _reason, info) => {
        activeHandshakeAttemptId = null;
        if (info?.connectError) {
          observedError = connectErrorObservation(info.connectError);
          resolve(true);
        }
      },
    });
    probe.start();
  });
  const rejected = await Promise.race([rejection, sleep(timeouts.rpcMs).then(() => false)]);
  try { await probe.stopAndWait({ timeoutMs: 2_000 }); } catch { probe.stop(); }
  const code = observedError?.code ?? null;
  const transportFailure = !observedError || ['unreachable', 'transport-failure'].includes(observedError.kind);
  const unauthorizedRpcCount = applicationRpcAudit.filter((entry) => entry.dispatch === 'confirmed-by-response').length;
  const applicationRpcUnknownCount = applicationRpcAudit.filter((entry) => entry.dispatch === 'unknown').length;
  return {
    rejected: rejected === true,
    errorCode: code,
    detail: observedError,
    transportFailure,
    timeout: rejected !== true,
    missingAdvertisement: observedError?.kind === 'missing-advertisement',
    authenticatedHelloObserved,
    unexpectedAuthenticatedHello: authenticatedHelloObserved,
    effectiveAuthority,
    unauthorizedRpcCount,
    handshakeRequestCount: handshakeAudit.length,
    handshakeAudit,
    applicationRpcCount: applicationRpcAudit.length,
    applicationRpcUnknownCount,
    applicationRpcAudit,
    providerRequestCount: mock.requestCount - before,
    sideEffects: {
      rpcDispatched: unauthorizedRpcCount > 0,
      rpcDispatchUncertain: applicationRpcUnknownCount > 0,
      providerDispatched: mock.requestCount !== before,
    },
    challengeCount: signingEvents.length,
    distinctChallengeCount: new Set(signingEvents.map((event) => event.payloadDigest).filter(Boolean)).size,
    handshakeAttemptCount: new Set(signingEvents.map((event) => event.attemptId).filter(Boolean)).size,
    distinctHandshakeAttemptCount: new Set(signingEvents.map((event) => event.attemptId).filter(Boolean)).size,
    replayAttempted: signingEvents.some((event) => event.replaySignatureUsed === true),
    label,
  };
}

async function runSyntheticPairingProbe({ port, mock, onDeviceTokenStored, includeCredentials = false }) {
  const identity = createDeviceIdentity();
  const expected = {
    deviceId: identity.deviceId,
    publicKey: publicKeyRawBase64UrlFromPem(identity.publicKeyPem),
    clientId: 'gateway-client',
    clientMode: 'cli',
    role: 'operator',
    scopes: ['operator.read', 'operator.write'],
  };
  const auth = createAuthenticationStateMachine(expected);
  const before = mock.requestCount;
  let client;
  let issuedDeviceToken = null;
  let pairing = null;
  let pendingPairing = null;
  let initialHello = null;
  let initialError = null;
  let initialClosed = false;
  let initialCloseInfo = null;
  const initialHandshakeAudit = [];
  const initialApplicationRpcAudit = [];
  let start;
  let resolveHello;
  let rejectHello;
  const helloPromise = new Promise((resolve, reject) => {
    resolveHello = resolve;
    rejectHello = reject;
  });
  const handleError = (error) => {
    const observed = connectErrorObservation(error);
    auth.observeSdkError(observed);
    if (initialHello) return;
    if (observed.code !== ConnectErrorDetailCodes.PAIRING_REQUIRED || pendingPairing) {
      if (observed.code !== ConnectErrorDetailCodes.PAIRING_REQUIRED) {
        initialError = observed;
        rejectHello(new Error(`synthetic pairing rejected: ${observed.code ?? observed.kind}`));
      }
      return;
    }
    pendingPairing = inspectAndApproveExactPairing({
      port,
      identity,
      pairingDetails: observed,
      startupStartedAt: Date.now(),
      auth,
      startSdkConnection: () => start(),
    }).then((approved) => {
      pairing = approved;
      const authority = auth.snapshot();
      if (!approved.approved && approved.disposition !== 'already-or-silently-paired-exact-sdk-device') throw new Error('synthetic pairing approval was not exact and successful');
      if (authority.terminalFailure) throw new Error('synthetic pairing entered a terminal authentication state');
      start();
    }).catch(rejectHello);
  };
  client = makeClient({
    port,
    identity,
    token: gatewayToken,
    disableSharedToken: false,
    onDeviceTokenStored: (record) => {
      issuedDeviceToken = record?.token ?? null;
      onDeviceTokenStored?.(record);
    },
    onHello: (hello) => {
      initialHello = hello;
      resolveHello(hello);
    },
    onConnectError: handleError,
    onRequestTiming: (timing) => {
      const record = classifyGatewayRequestTiming(timing);
      if (record.handshake) initialHandshakeAudit.push(record);
      else initialApplicationRpcAudit.push(record);
    },
    onClose: (code, reason, info) => {
      initialClosed = true;
      initialCloseInfo = { code: Number.isSafeInteger(code) ? code : null, reason: typeof reason === 'string' ? reason : null, connectError: Boolean(info?.connectError) };
      if (info?.connectError) handleError(info.connectError);
    },
  });
  start = () => client.start();
  start();
  let hello;
  try {
    hello = await withDeadline(helloPromise, timeouts.rpcMs, 'synthetic pairing initial authentication');
  } catch (error) {
    initialError ??= { kind: 'harness-error', code: null, message: String(error?.message ?? error).slice(0, 240) };
  }
  finally {
    try { await client.stopAndWait({ timeoutMs: 2_000 }); } catch { client.stop(); }
  }

  const baseResult = {
    supported: true,
    initialHelloObserved: Boolean(hello),
    initialConnectionClosed: initialClosed,
    initialCloseInfo,
    initialConnectionGeneration: digestIdentifier(connectionGenerationFromHello(hello)),
    initialEffectiveAuthority: authorityFromHello(hello),
    initialHandshakeRequestCount: initialHandshakeAudit.length,
    initialApplicationRpcCount: initialApplicationRpcAudit.length,
    initialApplicationRpcUnknownCount: initialApplicationRpcAudit.filter((entry) => entry.dispatch === 'unknown').length,
    initialApplicationRpcAudit,
    issuedDeviceTokenCaptured: typeof issuedDeviceToken === 'string' && issuedDeviceToken.length > 0,
    pairingObserved: Boolean(pairing),
    pairingApproval: pairing ? {
      disposition: pairing.disposition,
      approved: pairing.approved === true,
      requestId: pairing.requestId ?? null,
    } : null,
  };
  if (!hello || initialError || !initialClosed || !issuedDeviceToken) {
    const result = {
      ...baseResult,
      status: 'BLOCKED',
      reason: !hello
        ? `shared-credential authentication did not complete: ${initialError?.code ?? initialError?.kind ?? 'unknown'}`
        : !initialClosed
          ? 'initial SDK connection closure was not observed through the public onClose callback'
          : 'the public SDK did not issue a device token through hostDeps.storeDeviceAuthToken',
      paired: false,
      reconnected: false,
      helloObserved: Boolean(hello),
      tokenOnlyAuthenticated: false,
      pairedIdentityVerified: false,
      connectionGenerationDistinct: false,
      identityDistinct: false,
      effectiveAuthority: authorityFromHello(hello),
      applicationRpcCount: initialApplicationRpcAudit.length,
      applicationRpcUnknownCount: initialApplicationRpcAudit.filter((entry) => entry.dispatch === 'unknown').length,
      applicationRpcAudit: initialApplicationRpcAudit,
      unauthorizedRpcCount: initialApplicationRpcAudit.filter((entry) => entry.dispatch === 'confirmed-by-response').length,
      providerRequestCount: mock.requestCount - before,
      sideEffects: {
        rpcDispatched: initialApplicationRpcAudit.some((entry) => entry.dispatch === 'confirmed-by-response'),
        rpcDispatchUncertain: initialApplicationRpcAudit.some((entry) => entry.dispatch === 'unknown'),
        providerDispatched: mock.requestCount !== before,
      },
    };
    if (includeCredentials) {
      Object.defineProperties(result, {
        identity: { value: identity, enumerable: false },
        deviceToken: { value: issuedDeviceToken, enumerable: false },
      });
    }
    return result;
  }

  let listing;
  let listingSnapshot;
  try {
    listing = await cliJson(['devices', 'list'], port, timeouts.rpcMs);
    const listingVerifier = createAuthenticationStateMachine(expected);
    listingSnapshot = listingVerifier.observeDeviceListing(listing);
  } catch (error) {
    const result = {
      ...baseResult,
      status: 'BLOCKED',
      reason: `independent paired-device listing verification failed: ${String(error?.message ?? error).slice(0, 240)}`,
      paired: false,
      reconnected: false,
      helloObserved: Boolean(hello),
      tokenOnlyAuthenticated: false,
      pairedIdentityVerified: false,
      connectionGenerationDistinct: false,
      identityDistinct: false,
      effectiveAuthority: authorityFromHello(hello),
      applicationRpcCount: initialApplicationRpcAudit.length,
      applicationRpcUnknownCount: initialApplicationRpcAudit.filter((entry) => entry.dispatch === 'unknown').length,
      applicationRpcAudit: initialApplicationRpcAudit,
      unauthorizedRpcCount: initialApplicationRpcAudit.filter((entry) => entry.dispatch === 'confirmed-by-response').length,
      providerRequestCount: mock.requestCount - before,
      sideEffects: {
        rpcDispatched: initialApplicationRpcAudit.some((entry) => entry.dispatch === 'confirmed-by-response'),
        rpcDispatchUncertain: initialApplicationRpcAudit.some((entry) => entry.dispatch === 'unknown'),
        providerDispatched: mock.requestCount !== before,
      },
    };
    if (includeCredentials) {
      Object.defineProperties(result, {
        identity: { value: identity, enumerable: false },
        deviceToken: { value: issuedDeviceToken, enumerable: false },
      });
    }
    return result;
  }
  const pairedIdentityVerified = listingSnapshot?.status === 'silent-paired-observed'
    && listingSnapshot?.pairing?.exactDevice === true;
  const pairingTransition = pairedIdentityVerified
    ? {
      disposition: pairing?.approved === true ? 'explicit native pairing approval observed' : 'native silent pairing observed',
      approved: pairing?.approved === true,
      exact: true,
      evidence: 'fresh public devices.list observation matched the intended synthetic identity, client and authority',
      deviceIdentityDigest: digestIdentifier(identity.deviceId),
    }
    : null;

  let tokenOnlyHello = null;
  let tokenOnlyError = null;
  let tokenOnlyClosed = false;
  let tokenOnlyCloseInfo = null;
  const tokenOnlyHandshakeAudit = [];
  const tokenOnlyApplicationRpcAudit = [];
  let tokenClient;
  const tokenHelloPromise = new Promise((resolve, reject) => {
    tokenClient = makeClient({
      port,
      identity,
      token: undefined,
      disableSharedToken: true,
      deviceToken: issuedDeviceToken,
      onHello: (nextHello) => {
        tokenOnlyHello = nextHello;
        resolve(nextHello);
      },
      onConnectError: (error) => {
        tokenOnlyError = connectErrorObservation(error);
        reject(error);
      },
      onRequestTiming: (timing) => {
        const record = classifyGatewayRequestTiming(timing);
        if (record.handshake) tokenOnlyHandshakeAudit.push(record);
        else tokenOnlyApplicationRpcAudit.push(record);
      },
      onClose: (code, reason, info) => {
        tokenOnlyClosed = true;
        tokenOnlyCloseInfo = { code: Number.isSafeInteger(code) ? code : null, reason: typeof reason === 'string' ? reason : null, connectError: Boolean(info?.connectError) };
        if (info?.connectError && !tokenOnlyError) {
          tokenOnlyError = connectErrorObservation(info.connectError);
          reject(info.connectError);
        }
      },
    });
    tokenClient.start();
  });
  try {
    await withDeadline(tokenHelloPromise, timeouts.rpcMs, 'token-only paired-device reconnect');
  } catch (error) {
    tokenOnlyError ??= connectErrorObservation(error);
  } finally {
    try { await tokenClient.stopAndWait({ timeoutMs: 2_000 }); } catch { tokenClient.stop(); }
  }
  const tokenOnlyAuthority = authorityFromHello(tokenOnlyHello);
  const initialGeneration = connectionGenerationFromHello(hello);
  const tokenOnlyGeneration = connectionGenerationFromHello(tokenOnlyHello);
  const connectionGenerationDistinct = Boolean(initialGeneration && tokenOnlyGeneration && initialGeneration !== tokenOnlyGeneration);
  const tokenOnlyAuthenticated = Boolean(tokenOnlyHello)
    && exactAuthority(tokenOnlyAuthority)
    && connectionGenerationDistinct
    && tokenOnlyClosed;
  const allApplicationRpcAudit = [...initialApplicationRpcAudit, ...tokenOnlyApplicationRpcAudit];
  const unauthorizedRpcCount = allApplicationRpcAudit.filter((entry) => entry.dispatch === 'confirmed-by-response').length;
  const applicationRpcUnknownCount = allApplicationRpcAudit.filter((entry) => entry.dispatch === 'unknown').length;
  const result = {
    paired: pairedIdentityVerified && tokenOnlyAuthenticated,
    reconnected: tokenOnlyAuthenticated,
    helloObserved: Boolean(tokenOnlyHello),
    initialHelloObserved: Boolean(hello),
    tokenOnlyAuthenticated,
    initialConnectionClosed: initialClosed,
    tokenOnlyConnectionClosed: tokenOnlyClosed,
    connectionGenerationDistinct,
    pairedIdentityVerified,
    issuedDeviceTokenCaptured: true,
    sharedCredentialFallbackDisabled: true,
    effectiveAuthority: tokenOnlyAuthority,
    initialEffectiveAuthority: authorityFromHello(hello),
    tokenOnlyError: tokenOnlyError ? { code: tokenOnlyError.code, kind: tokenOnlyError.kind } : null,
    pairingTransition,
    deviceIdentity: '<synthetic-device-identity>',
    identityDigest: digestIdentifier(identity.deviceId),
    identityDistinct: pairedIdentityVerified && connectionGenerationDistinct,
    applicationRpcCount: allApplicationRpcAudit.length,
    applicationRpcUnknownCount,
    applicationRpcAudit: allApplicationRpcAudit,
    unauthorizedRpcCount,
    providerRequestCount: mock.requestCount - before,
    sideEffects: {
      rpcDispatched: unauthorizedRpcCount > 0,
      rpcDispatchUncertain: applicationRpcUnknownCount > 0,
      providerDispatched: mock.requestCount !== before,
    },
  };
  if (includeCredentials) {
    Object.defineProperties(result, {
      identity: { value: identity, enumerable: false },
      deviceToken: { value: issuedDeviceToken, enumerable: false },
    });
  }
  return result;
}

async function runRevokedDeviceProbe({ port, mock, adminClient, adminAuthorityVerified = false, adminRequestAudit = [] }) {
  if (!adminClient) {
    return {
      supported: false,
      status: 'BLOCKED',
      reason: 'separate authenticated operator.admin SDK client was not available for public device.token.revoke',
    };
  }
  if (adminAuthorityVerified !== true) {
    return {
      supported: false,
      status: 'BLOCKED',
      reason: 'the separate admin SDK client did not expose the expected effective operator.admin authority',
      adminAuthorityVerified: false,
    };
  }
  const pairing = await runSyntheticPairingProbe({ port, mock, includeCredentials: true });
  if (pairing.status === 'BLOCKED') {
    return {
      supported: false,
      status: 'BLOCKED',
      reason: pairing.reason ?? 'paired-device lifecycle did not complete',
      paired: pairing.paired === true,
      reconnected: pairing.reconnected === true,
      tokenOnlyPositiveControl: pairing.tokenOnlyAuthenticated === true,
      pairingIdentityVerified: pairing.pairedIdentityVerified === true,
      adminAuthorityVerified: true,
    };
  }
  if (!pairing.identity?.deviceId || !pairing.deviceToken || pairing.tokenOnlyAuthenticated !== true || pairing.pairedIdentityVerified !== true) {
    return {
      supported: false,
      status: 'BLOCKED',
      reason: 'the token-only positive control and independently verified paired identity were not established before revocation',
      paired: pairing.paired,
      reconnected: pairing.reconnected,
      tokenOnlyPositiveControl: pairing.tokenOnlyAuthenticated === true,
      pairingIdentityVerified: pairing.pairedIdentityVerified === true,
    };
  }
  const revoked = await adminClient.request('device.token.revoke', {
    deviceId: pairing.identity.deviceId,
    role: 'operator',
  });
  const revocationAccepted = revoked?.deviceId === pairing.identity.deviceId
    && revoked?.role === 'operator'
    && Number.isSafeInteger(revoked?.revokedAtMs);
  if (!revocationAccepted) {
    return {
      supported: true,
      revocationAccepted: false,
      revokedResponse: revoked === undefined ? null : '<response-present>',
      revokedDeviceTokenCaptured: true,
      tokenOnlyPositiveControl: true,
      adminAuthorityVerified: true,
      revokedTokenReconnectAttempted: false,
      reconnectedWithRevokedToken: false,
      authorizedAdminRpcAudit: adminRequestAudit,
    };
  }
  const rejected = await runRejectedAuthenticationProbe({
    port,
    identity: pairing.identity,
    disableSharedToken: true,
    deviceToken: pairing.deviceToken,
    mock,
    label: 'revoked-device',
  });
  return {
    ...rejected,
    authorizedAdminRpcAudit: adminRequestAudit,
    revocationAccepted: true,
    revokedDeviceTokenCaptured: true,
    tokenOnlyPositiveControl: true,
    adminAuthorityVerified: true,
    revokedTokenReconnectAttempted: true,
    revokedTokenAuthenticated: rejected.authenticatedHelloObserved === true,
    reconnectedWithRevokedToken: rejected.rejected === true && rejected.authenticatedHelloObserved !== true,
    revokedResponse: '<accepted-public-rpc-response>',
  };
}

async function createAdminOperationClient({ port, startupStartedAt, clients }) {
  const identity = createDeviceIdentity();
  const auth = createAuthenticationStateMachine({
    deviceId: identity.deviceId,
    publicKey: publicKeyRawBase64UrlFromPem(identity.publicKeyPem),
    clientId: 'gateway-client',
    clientMode: 'cli',
    role: 'operator',
    scopes: ['operator.read', 'operator.write', 'operator.admin'],
  });
  let client;
  let start;
  let pairingPromise = null;
  const requestAudit = [];
  let resolveHello;
  let rejectHello;
  const helloPromise = new Promise((resolve, reject) => {
    resolveHello = resolve;
    rejectHello = reject;
  });
  const handleError = (error) => {
    const observed = connectErrorObservation(error);
    const snapshot = auth.observeSdkError(observed);
    if (snapshot.terminalFailure || observed.code !== ConnectErrorDetailCodes.PAIRING_REQUIRED) {
      rejectHello(new Error(`admin SDK authentication rejected: ${observed.code ?? observed.kind}`));
      return;
    }
    if (!pairingPromise) {
      pairingPromise = inspectAndApproveExactPairing({
        port,
        identity,
        pairingDetails: observed,
        startupStartedAt,
        auth,
        startSdkConnection: () => start(),
      }).catch(rejectHello);
    }
  };
  client = makeClient({
    port,
    identity,
    token: gatewayToken,
    scopes: ['operator.read', 'operator.write', 'operator.admin'],
    onHello: (hello) => {
      auth.observeSdkHello(hello, { generation: hello?.server?.connId ?? null });
      resolveHello(hello);
    },
    onRequestTiming: (timing) => requestAudit.push({
      ...classifyGatewayRequestTiming(timing),
      phase: classifyGatewayRequestTiming(timing).handshake ? 'authentication-handshake' : 'authorized-admin-application-rpc',
    }),
    onConnectError: handleError,
    onClose: (_code, _reason, info) => { if (info?.connectError) handleError(info.connectError); },
  });
  start = () => client.start();
  clients.push(client);
  start();
  const hello = await withDeadline(helloPromise, timeouts.rpcMs, 'admin SDK authenticated hello');
  return {
    client,
    hello,
    identity,
    requestAudit,
    effectiveAuthority: authorityFromHello(hello),
    authorityVerified: hello?.type === 'hello-ok'
      && hello?.protocol === 4
      && hello?.auth?.role === 'operator'
      && normalizeScopeList(hello?.auth?.scopes)?.includes('operator.admin') === true,
  };
}

async function runConfiguredOperationCases({ operationCase, client, hello, events, mock, mockPort, gatewayPort, identity, connection, startSdkConnection, gateway, clients, startupStartedAt, requestTimings, updateOwnedProcessPids }) {
  const activeClient = () => connection.currentClient ?? client;
  const adapter = createPublicOperationAdapter({
    request: (method, params, options) => activeClient().request(method, params, options),
    advertisedMethods: hello?.features?.methods ?? [],
    waitForEvent: (predicate, timeoutMs, options) => events.waitFor(predicate, timeoutMs, options),
    readEvents: () => events.readEvents(),
    waitForProviderRequest: (predicate, timeoutMs, options) => mock.waitForRequest(predicate, timeoutMs, options),
    releaseDelayedProvider: (options) => mock.releaseDelayed(options),
    providerSnapshot: async () => ({ requestCount: mock.requestCount, capExceeded: mock.capExceeded }),
    providerStateSnapshot: async () => mock.providerState(),
    mutationStateSnapshot: async () => {
      const config = await activeClient().request('config.get', {});
      const serialized = stableSerialize(config);
      if (Buffer.byteLength(serialized, 'utf8') > 128 * 1024) throw new Error('config.get mutation-state evidence exceeded the approved evidence cap');
      const configRecord = config && typeof config === 'object' && !Array.isArray(config) ? config : null;
      const configValue = configRecord?.config && typeof configRecord.config === 'object' && !Array.isArray(configRecord.config)
        ? configRecord.config
        : null;
      const gatewayConfig = configValue?.gateway && typeof configValue.gateway === 'object' && !Array.isArray(configValue.gateway)
        ? configValue.gateway
        : null;
      const controlUiConfig = gatewayConfig?.controlUi && typeof gatewayConfig.controlUi === 'object' && !Array.isArray(gatewayConfig.controlUi)
        ? gatewayConfig.controlUi
        : null;
      return {
        complete: true,
        source: 'config.get',
        digest: createHash('sha256').update(serialized).digest('hex'),
        baseHash: typeof configRecord?.hash === 'string' && configRecord.hash.length > 0 ? configRecord.hash : null,
        configPathPresent: configValue !== null,
        configPathValue: typeof controlUiConfig?.communityInvite === 'boolean' ? controlUiConfig.communityInvite : null,
      };
    },
    authority: hello?.auth,
    authorityIdentity: { deviceId: identity.deviceId, clientName: 'gateway-client' },
    providerAssistantMarker: marker,
    rpcAuditSnapshot: async () => {
      const last = requestTimings.at(-1);
      return { count: requestTimings.length, last: last ? { method: last.method ?? null, ok: last.ok === true } : null };
    },
    // The least-privileged connection is intentionally never reused as an
    // admin/bootstrap client. Until a supported public admin helper is
    // supplied, X01-06 records BLOCKED rather than inferring authority.
    adminRequest: null,
    adminAuthority: null,
    adminIdentity: null,
    ownedSessionProof: null,
    concurrencyLimit: 1,
    requiresLifecycleReconciliation: true,
    connectionStateSnapshot: async () => {
      const generation = connection.activeGeneration;
      const authGeneration = generation ? connection.authGenerations.get(generation) : null;
      return {
        generation,
        authenticated: authGeneration?.authenticated === true && connection.connectionClosed === false,
        authority: { role: authGeneration?.role ?? null, scopes: authGeneration?.scopes ?? null },
      };
    },
    disconnect: async () => {
      const generationBefore = connection.activeGeneration;
      const disconnectingClient = activeClient();
      await disconnectingClient.stopAndWait({ timeoutMs: 2_000 });
      const closed = connection.closedGenerations?.has(generationBefore) === true && disconnectingClient.connected === false;
      return { closed, transportClosed: disconnectingClient.connected === false, closeGeneration: connection.closedGenerations?.has(generationBefore) ? generationBefore : null, generationBefore, staleEventsIgnored: connection.staleEventsIgnored === true };
    },
    reconnect: async () => {
      const generationBefore = connection.activeGeneration;
      const eventCursorBefore = events.cursor();
      const connectionAttempt = startSdkConnection({ fresh: true });
      const helloEvent = await events.waitFor((event) => event?.event === 'connection'
        && event?.eventCursor > eventCursorBefore
        && event?.connectionAttemptId === connectionAttempt.connectionAttemptId
        && event?.payload?.generation
        && event.payload.generation !== generationBefore, timeouts.rpcMs);
      const authGeneration = connection.authGenerations.get(helloEvent.payload.generation);
      return { authenticated: helloEvent.payload.authenticated === true, generationBefore, generationAfter: helloEvent.payload.generation, eventGeneration: helloEvent.payload.generation, connectionAttemptId: helloEvent.connectionAttemptId, eventCursorBefore, eventCursor: helloEvent.eventCursor, authority: { role: authGeneration?.role ?? null, scopes: authGeneration?.scopes ?? null }, staleEventsIgnored: connection.staleEventsIgnored === true, authLifecycle: { generationBefore, generationAfter: helloEvent.payload.generation, distinct: generationBefore !== helloEvent.payload.generation, authenticated: helloEvent.payload.authenticated === true, status: helloEvent.payload.authStatus ?? null } };
    },
    restartGateway: async () => {
      const generationBefore = connection.activeGeneration;
      const oldPid = gateway.child.pid;
      const oldProfileKey = gateway.profileKey;
      const oldTree = await captureProcessTree(oldPid);
      const restartingClient = activeClient();
      await restartingClient.stopAndWait({ timeoutMs: 2_000 });
      const transportClosed = restartingClient.connected === false && connection.closedGenerations?.has(generationBefore) === true;
      const oldExit = await stopChild(gateway.child);
      const oldDescendantsExited = oldTree.captured && await waitForProcessesExited(oldTree.pids, timeouts.shutdownMs);
      const oldListenerClosed = oldDescendantsExited && await waitForTcpClosed(gatewayPort, timeouts.shutdownMs);
      if (!(oldExit.exitCode !== null || oldExit.signal !== null) || !oldTree.captured || !oldDescendantsExited || !oldListenerClosed) {
        throw new Error('refusing owned Gateway replacement before old process, descendants and listener are proven stopped');
      }
      const replacement = spawnGateway(gatewayPort, mockPort);
      gateway.child = replacement.child;
      gateway.stdout = replacement.stdout;
      gateway.stderr = replacement.stderr;
      gateway.snapshot = replacement.snapshot;
      gateway.profileKey = replacement.profileKey;
      await withDeadline(waitForTcp(gatewayPort, timeouts.rpcMs), timeouts.rpcMs, 'owned Gateway restart readiness');
      const restartedTree = await captureProcessTree(gateway.child.pid);
      if (!restartedTree.captured) throw new Error('owned Gateway restart process tree could not be captured');
      updateOwnedProcessPids?.(restartedTree.pids);
      const replacementBoundAddress = await inspectGatewayBoundAddress(gateway.child.pid, gatewayPort);
      const eventCursorBefore = events.cursor();
      const connectionAttempt = startSdkConnection({ fresh: true });
      const helloEvent = await events.waitFor((event) => event?.event === 'connection'
        && event?.eventCursor > eventCursorBefore
        && event?.connectionAttemptId === connectionAttempt.connectionAttemptId
        && event?.payload?.generation
        && event.payload.generation !== generationBefore, timeouts.rpcMs);
      const replacementClient = activeClient();
      const readiness = await withDeadline(replacementClient.request('health', { probe: false }), timeouts.rpcMs, 'owned Gateway restart readiness RPC');
      const authGeneration = connection.authGenerations.get(helloEvent.payload.generation);
      return {
        owned: true,
        sameProfile: oldProfileKey === gateway.profileKey,
        oldExited: oldExit.exitCode !== null || oldExit.signal !== null,
        oldProcessTreeCaptured: oldTree.captured,
        oldDescendantsExited,
        oldListenerClosed,
        oldPid,
        newPid: gateway.child.pid,
        newProcessTreeCaptured: restartedTree.captured,
        boundAddressVerified: replacementBoundAddress.loopbackOnlyVerified === true,
        readinessVerified: isHealthReadyResponse(readiness),
        transportClosed,
        connectionAttemptId: helloEvent.connectionAttemptId,
        eventCursorBefore,
        eventCursor: helloEvent.eventCursor,
        eventGeneration: helloEvent.payload.generation,
        staleEventsIgnored: connection.staleEventsIgnored === true,
        authority: { role: authGeneration?.role ?? null, scopes: authGeneration?.scopes ?? null },
        authLifecycle: { generationBefore, generationAfter: helloEvent.payload.generation, distinct: generationBefore !== helloEvent.payload.generation, authenticated: helloEvent.payload.authenticated === true, status: helloEvent.payload.authStatus ?? null },
        authenticated: helloEvent.payload.authenticated === true,
        generationBefore,
        generationAfter: helloEvent.payload.generation,
      };
    },
  });
  const selected = operationCase === 'x01-05-09'
    ? ['X01-05', 'X01-06', 'X01-07', 'X01-08', 'X01-09']
    : [{ 'x01-05': 'X01-05', 'x01-06': 'X01-06', 'x01-07': 'X01-07', 'x01-08': 'X01-08', 'x01-09': 'X01-09' }[operationCase]];
  const results = [];
  let adminClient = null;
  let adminRequestAudit = [];
  let adminAuthorityVerified = false;
  if (selected.includes('X01-05') || selected.includes('X01-06')) {
    try {
      const admin = await createAdminOperationClient({ port: gatewayPort, startupStartedAt, clients });
      adminClient = admin.client;
      adminRequestAudit = admin.requestAudit;
      adminAuthorityVerified = admin.authorityVerified === true;
      adapter.adminRequest = (method, params, options) => admin.client.request(method, params, options);
      adapter.adminAuthority = {
        role: admin.hello?.auth?.role ?? null,
        scopes: admin.hello?.auth?.scopes ?? null,
      };
      adapter.adminIdentity = { deviceId: admin.identity.deviceId, clientName: 'gateway-client' };
      adapter.identityDistinct = admin.identity.deviceId !== identity.deviceId;
    } catch (error) {
      adapter.adminSetupError = String(error?.message ?? error).slice(0, 240);
    }
  }
  const runCase = async (caseId) => {
    if (caseId === 'X01-05') return runX0105AuthenticationCases({
      cases: {
        'invalid-bootstrap': () => runRejectedAuthenticationProbe({
          port: gatewayPort,
          identity: createDeviceIdentity(),
          disableSharedToken: true,
          bootstrapToken: 'exp01-invalid-bootstrap',
          preferBootstrapToken: true,
          mock,
          label: 'invalid-bootstrap',
        }),
        'incompatible-protocol': () => runRejectedAuthenticationProbe({
          port: gatewayPort,
          identity: createDeviceIdentity(),
          token: gatewayToken,
          minProtocol: 3,
          maxProtocol: 3,
          mock,
          label: 'incompatible-protocol',
        }),
        'invalid-signature': () => runRejectedAuthenticationProbe({
          port: gatewayPort,
          identity: createDeviceIdentity(),
          token: gatewayToken,
          signerMode: 'invalid-signature',
          mock,
          label: 'invalid-signature',
        }),
        'challenge-replay': () => runChallengeReplayProbe({ port: gatewayPort, mock }),
        'unpaired-device': async () => {
          const observation = await runRejectedAuthenticationProbe({
          port: gatewayPort,
          identity: createDeviceIdentity(),
          token: undefined,
          disableSharedToken: true,
          mock,
          label: 'unpaired-device',
          });
          return observation.errorCode === ConnectErrorDetailCodes.AUTH_TOKEN_MISSING
            ? {
              ...observation,
              status: 'BLOCKED',
              reason: 'the approved Gateway profile requires shared authentication before it emits a native pairing request; an unauthenticated unpaired-device negative control was not established',
            }
            : observation;
        },
        'revoked-device': () => runRevokedDeviceProbe({ port: gatewayPort, mock, adminClient, adminAuthorityVerified, adminRequestAudit }),
        'synthetic-pairing': async () => ({
          supported: true,
          ...(await runSyntheticPairingProbe({ port: gatewayPort, mock })),
        }),
      },
    });
    if (caseId === 'X01-06') return runX0106LeastPrivilege(adapter);
    if (caseId === 'X01-07') return runX0107SessionAndChat(adapter, { marker: `${marker}-X01-07-${randomUUID()}` });
    if (caseId === 'X01-08') return runX0108StatusAndCancellation(adapter, { sessionKey: adapter.ownedSessionProof?.sessionKey, marker: `${marker} EXP01-CANCEL` });
    if (caseId === 'X01-09') return runX0109ReconnectAndRecovery(adapter, { sessionKey: adapter.ownedSessionProof?.sessionKey, marker: `${marker} EXP01-X0109 EXP01-RECOVERY-BARRIER` });
    throw new Error(`unknown Checkpoint B operation case: ${caseId}`);
  };
  let stopReason = null;
  for (const caseId of selected) {
    const entry = await runCase(caseId);
    results.push(entry);
    if (entry.status === 'FAIL' || entry.status === 'BLOCKED') {
      stopReason = `stopped-after-${caseId}-${entry.status}`;
      break;
    }
    if (caseId === 'X01-07' && entry.status === 'PASS') adapter.ownedSessionProof = { sessionKey: entry.sessionKey, sessionId: entry.sessionId, runId: entry.runId, sourceCase: 'X01-07' };
  }
  return {
    operationCase,
    results,
    summary: summarizeCheckpointBResults(results, { selectedCaseIds: selected, stopReason }),
    publicMethods: [...adapter.methods].sort(),
    selectedCaseIds: selected,
    gatewayRestartCallbackConfigured: typeof adapter.restartGateway === 'function',
    eventEvidence: events.snapshot(),
    note: 'Combined execution stops at the first FAIL or BLOCKED case; later selected cases remain explicitly NOT_RUN.',
  };
}

async function main() {
  const operationCase = process.env.EXP01B_OPERATION_CASE ?? null;
  const selector = validateStandaloneOperationSelector(operationCase);
  if (!selector.accepted) throw new Error(`refusing runtime launch: ${selector.reason}`);
  const mockModelPreflight = validateX0107MockModelConfiguration();
  await ensureDirs();
  const installedContracts = await verifyInstalledRuntime();
  const mock = createMockProvider();
  const mockPort = await mock.listen();
  const gatewayPort = await freePort();
  await writeConfig(gatewayPort, mockPort, mockModelPreflight);
  const gateway = spawnGateway(gatewayPort, mockPort);
  const startedAt = Date.now();
  const evidenceMode = operationCase ?? 'x01-04';
  const attemptId = process.env.EXP01B_ATTEMPT_ID ?? null;
  const result = {
    schemaVersion: 1,
    status: 'FAIL',
    mode: evidenceMode,
    attemptId,
    mechanism: runtimeMode === 'docker-linux' ? 'docker-network-none' : '/usr/bin/sandbox-exec',
    profile: sandboxProfile,
    node: { executable: nodePath, version: process.version, platform: process.platform, architecture: process.arch },
    runtime: {
      platform: runtimePlatform(),
      architecture: process.arch,
      tempDir: process.env.TMPDIR ?? null,
      brokerSocket: process.env.TMPDIR ? brokerSocketPathInfo(process.env.TMPDIR) : null,
      installedContracts,
    },
    gateway: { port: gatewayPort, mockPort, pid: gateway.child.pid, executable: nodePath },
    operationCase,
    observations: { mockModelPreflight },
    errors: [],
  };
  let clients = [];
  let cleanupStartedAt = null;
  let ownedProcessPids = [];
  let ownedProcessTreeCaptured = false;
  const events = createEventCollector();
  try {
    result.observations.startupBudgetMs = timeouts.startupMs;
    result.observations.tcpReadyMs = await waitForTcp(gatewayPort, remainingBudgetMs(startedAt, timeouts.startupMs));
    result.gateway.boundAddress = await inspectGatewayBoundAddress(gateway.child.pid, gatewayPort);
    const processTree = await captureProcessTree(gateway.child.pid);
    ownedProcessPids = processTree.pids;
    ownedProcessTreeCaptured = processTree.captured;
    result.gateway.ownedProcessTree = {
      captured: ownedProcessTreeCaptured,
      processCount: ownedProcessPids.length,
    };
    if (!ownedProcessTreeCaptured) throw new Error('owned Gateway process tree could not be captured');
    const identity = createDeviceIdentity();
    const auth = createAuthenticationStateMachine({
      deviceId: identity.deviceId,
      publicKey: publicKeyRawBase64UrlFromPem(identity.publicKeyPem),
      clientId: 'gateway-client',
      clientMode: 'cli',
      role: 'operator',
      scopes: ['operator.read', 'operator.write'],
    });
    const signingEvents = [];
    let resolveAuth;
    let rejectAuth;
    let authSettled = false;
    let pairingPromise = null;
    let connectionAttemptSequence = 0;
    let activeConnectionAttemptId = null;
    let startSdkConnection;
    const connection = {
      activeGeneration: null,
      currentClient: null,
      authGenerations: new Map(),
      authLifecycles: new Map(),
      closedGenerations: new Set(),
      connectionClosed: false,
      replaced: false,
      staleEventsIgnored: true,
      openedAtMs: null,
      closedAtMs: null,
    };
    const requestTimings = [];
    const authPromise = new Promise((resolve, reject) => {
      resolveAuth = (value) => { if (!authSettled) { authSettled = true; resolve(value); } };
      rejectAuth = (error) => { if (!authSettled) { authSettled = true; reject(error); } };
    });
    const handleConnectError = (error) => {
      const observed = connectErrorObservation(error);
      result.observations.connectErrors ??= [];
      result.observations.connectErrors.push({
        code: observed.code,
        kind: observed.kind,
        requestId: observed.requestId ? '<synthetic-pairing-request>' : null,
        reason: observed.reason,
      });
      const snapshot = auth.observeSdkError(observed);
      result.observations.authentication = sanitizedAuthSnapshot(snapshot);
      if (snapshot.lastEventIgnored) return;
      if (snapshot.terminalFailure) {
        rejectAuth(new Error(`SDK authentication state rejected: ${snapshot.status}`));
        return;
      }
      if (observed.code === ConnectErrorDetailCodes.PAIRING_REQUIRED && !pairingPromise) {
        pairingPromise = inspectAndApproveExactPairing({
          port: gatewayPort,
          identity,
          pairingDetails: observed,
          startupStartedAt: startedAt,
          auth,
          startSdkConnection,
        }).then((pairing) => {
          result.observations.pairing = pairing;
          const current = auth.snapshot();
          if (authSettled || cleanupStartedAt !== null || current.terminalFailure || remainingBudgetMs(startedAt, timeouts.startupMs) <= 0) {
            throw new Error('refusing SDK reconnect after terminal authentication state, deadline or cleanup');
          }
          // Pairing rejection pauses the public client's reconnect loop. Start
          // the same SDK client again only while the current attempt remains live.
          startSdkConnection();
          return pairing;
        }).catch((pairingError) => {
          rejectAuth(pairingError);
        });
      } else if (observed.code !== ConnectErrorDetailCodes.PAIRING_REQUIRED) {
        rejectAuth(new Error(`SDK authentication rejected: ${observed.code ?? observed.kind}`));
      }
    };
    let client = null;
    const createSdkClient = () => {
      let sdkClient;
      sdkClient = makeClient({
        port: gatewayPort,
        identity,
        connectionAttemptId: () => activeConnectionAttemptId,
        onDeviceSigning: (event) => signingEvents.push(event),
        onHello: (hello) => {
        const helloGeneration = hello?.server?.connId ?? null;
        if (connection.currentClient !== sdkClient) {
          // A retired client may still deliver a close/event callback after a
          // replacement has authenticated. Never attribute it to the current
          // generation or let it revive subscriptions.
          connection.staleEventsIgnored = true;
          return;
        }
        if (!helloGeneration || connection.authGenerations.has(helloGeneration)) {
          connection.staleEventsIgnored = false;
          rejectAuth(new Error('SDK authenticated hello reused or omitted a connection generation'));
          return;
        }
        if (connection.activeGeneration !== null && helloGeneration !== connection.activeGeneration && result.observations.readyForAcceptance !== true) {
          connection.replaced = true;
          connection.connectionClosed = true;
          const replacedSnapshot = auth.observeConnectionClosed({
            generation: connection.activeGeneration,
            reason: 'sdk-connection-replaced-before-readiness',
          });
          result.observations.authentication = sanitizedAuthSnapshot(replacedSnapshot);
          rejectAuth(new Error('SDK connection generation changed during the authenticated attempt'));
          return;
        }
        connection.activeGeneration = helloGeneration;
        let generationAuth = connection.authLifecycles.get(helloGeneration);
        if (!generationAuth) {
          generationAuth = createAuthenticationStateMachine({
            deviceId: identity.deviceId,
            publicKey: publicKeyRawBase64UrlFromPem(identity.publicKeyPem),
            clientId: 'gateway-client',
            clientMode: 'cli',
            role: 'operator',
            scopes: ['operator.read', 'operator.write'],
          });
          connection.authLifecycles.set(helloGeneration, generationAuth);
        }
        const generationSnapshot = generationAuth.observeSdkHello(hello, { generation: helloGeneration });
        connection.authGenerations.set(helloGeneration, {
          generation: helloGeneration,
          authenticated: generationSnapshot.status === 'authenticated' || generationSnapshot.status === 'ready',
          role: hello?.auth?.role ?? null,
          scopes: Array.isArray(hello?.auth?.scopes) ? [...hello.auth.scopes] : [],
          status: generationSnapshot.status,
        });
        connection.connectionClosed = false;
        connection.closedAtMs = null;
        connection.openedAtMs = Date.now();
        events.record({ event: 'connection', connectionGeneration: helloGeneration, connectionAttemptId: activeConnectionAttemptId, payload: { generation: helloGeneration, authenticated: connection.authGenerations.get(helloGeneration)?.authenticated === true, authStatus: generationSnapshot.status } });
        const snapshot = authSettled ? auth.snapshot() : auth.observeSdkHello(hello, { generation: connection.activeGeneration });
        result.observations.authentication = sanitizedAuthSnapshot(snapshot);
        if (authSettled) return;
        if (snapshot.lastEventIgnored) return;
        if (snapshot.status === 'authenticated') resolveAuth(hello);
        else rejectAuth(new Error(`SDK hello did not satisfy protocol/auth scope requirements: ${snapshot.status}`));
        },
        onRequestTiming: (timing) => {
        if (connection.currentClient !== sdkClient) return;
        requestTimings.push({
          ...timing,
          generation: connection.activeGeneration,
          connectionClosed: connection.connectionClosed,
          closedAtMs: connection.closedAtMs,
        });
        },
        onEvent: (event) => {
        if (connection.currentClient !== sdkClient) {
          connection.staleEventsIgnored = true;
          return;
        }
        events.record({ ...event, connectionGeneration: connection.activeGeneration, connectionAttemptId: activeConnectionAttemptId });
        },
        onClose: (_code, _reason, info) => {
        if (connection.currentClient !== sdkClient) {
          connection.staleEventsIgnored = true;
          return;
        }
        if (info?.phase === 'post-hello' && connection.activeGeneration !== null) {
          connection.connectionClosed = true;
          connection.closedAtMs = Date.now();
          connection.closedGenerations.add(connection.activeGeneration);
          const snapshot = auth.observeConnectionClosed({ generation: connection.activeGeneration, reason: 'sdk-connection-closed' });
          result.observations.authentication = sanitizedAuthSnapshot(snapshot);
          if (snapshot.terminalFailure) rejectAuth(new Error(`SDK connection closed during authenticated attempt: ${snapshot.status}`));
        }
        if (info?.connectError) handleConnectError(info.connectError);
        else if (!authSettled && !pairingPromise) rejectAuth(new Error('SDK connection closed before authenticated hello'));
        },
        onConnectError: handleConnectError,
      });
      return sdkClient;
    };
    startSdkConnection = ({ fresh = false } = {}) => {
      if (cleanupStartedAt !== null) throw new Error('refusing SDK connection after cleanup');
      activeConnectionAttemptId = `sdk-attempt-${++connectionAttemptSequence}`;
      if (fresh || !connection.currentClient) {
        client = createSdkClient();
        connection.currentClient = client;
        clients.push(client);
      }
      connection.currentClient.start();
      return { client: connection.currentClient, connectionAttemptId: activeConnectionAttemptId };
    };
    startSdkConnection();
    const hello = await withRemainingDeadline(authPromise, startedAt, timeouts.startupMs, 'authenticated Gateway hello');
    result.observations.authenticationElapsedMs = Date.now() - startedAt - result.observations.tcpReadyMs;
    result.observations.hello = {
      protocol: hello.protocol,
      serverVersion: hello.server?.version,
      connId: '<server-connection-id>',
      connectionGeneration: '<connection-generation>',
      authRole: hello.auth?.role,
      authScopes: hello.auth?.scopes,
      methods: hello.features?.methods ?? [],
      events: hello.features?.events ?? [],
      challengeObserved: hasBoundChallengeSigningEvidence(signingEvents, {
        attemptId: activeConnectionAttemptId,
        deviceId: identity.deviceId,
      }),
      challengeEvidence: {
        source: 'public-hostDeps.signDevicePayload',
        boundToConnectionAttempt: hasBoundChallengeSigningEvidence(signingEvents, {
          attemptId: activeConnectionAttemptId,
          deviceId: identity.deviceId,
        }),
        signingInvocationCount: signingEvents.filter((event) => event.attemptId === activeConnectionAttemptId).length,
        deviceId: '<synthetic-device-id>',
        connectionAttemptId: '<connection-attempt-id>',
        payloadRecorded: false,
      },
      policy: hello.policy ? { maxPayload: hello.policy.maxPayload, tickIntervalMs: hello.policy.tickIntervalMs } : null,
    };
    const clientMetadata = client.getConnectionMetadata();
    result.observations.clientMetadata = clientMetadata;
    result.observations.clientIdentity = {
      clientName: clientMetadata.clientName,
      mode: clientMetadata.mode,
      hasDeviceIdentity: clientMetadata.hasDeviceIdentity,
      deviceId: '<synthetic-device-id>',
    };

    const readiness = await pollGatewayReadiness({
      client,
      auth,
      generation: connection.activeGeneration,
      startedAt,
      requestTimings,
      connection,
    });
    result.observations.readiness = {
      contract: 'OpenClaw HealthSummary with coreReady=true',
      typedContract: isHealthReadyResponse(readiness.health),
      connectionGeneration: '<connection-generation>',
      sameConnection: readiness.attempts.every((attempt) => attempt.sameConnection),
      attempts: readiness.attempts,
    };
    result.observations.authentication = sanitizedAuthSnapshot(readiness.snapshot);
    result.observations.readinessElapsedMs = Date.now() - startedAt;
    result.observations.startupElapsedMs = result.observations.readinessElapsedMs;
    result.observations.startupWithinBudget = result.observations.startupElapsedMs <= timeouts.startupMs;
    result.observations.readyForAcceptance = true;
    result.observations.startupMockRequestCount = mock.requestCount;
    if (operationCase) {
      result.operationEvidence = await runConfiguredOperationCases({
        operationCase,
        client,
        hello,
        events,
        mock,
        mockPort,
        gatewayPort,
        identity,
        connection,
        startSdkConnection,
        gateway,
        clients,
        startupStartedAt: startedAt,
        requestTimings,
        updateOwnedProcessPids: (pids) => { ownedProcessPids = pids; ownedProcessTreeCaptured = true; },
      });
    }
  } catch (error) {
    result.observations.startupElapsedMs ??= Date.now() - startedAt;
    result.observations.startupWithinBudget = result.observations.startupElapsedMs <= timeouts.startupMs;
    result.errors.push(sanitize(error?.stack ?? error?.message ?? error));
  } finally {
    cleanupStartedAt = Date.now();
    try { await mock.releaseDelayed(); } catch (error) {
      result.errors.push(sanitize(`delayed mock cleanup: ${error?.message ?? error}`));
    }
    for (const client of clients) {
      try { await client.stopAndWait({ timeoutMs: 2000 }); } catch (error) {
        result.errors.push(sanitize(`client cleanup: ${error?.message ?? error}`));
        client.stop();
      }
    }
    result.gateway.childExit = await stopChild(gateway.child);
    result.gateway.listenerClosed = await waitForTcpClosed(gatewayPort);
    const descendantPids = ownedProcessPids.filter((pid) => pid !== gateway.child.pid);
    result.gateway.ownedDescendantCleanup = ownedProcessTreeCaptured && allProcessesExited(descendantPids);
    result.observations.cleanupElapsedMs = Date.now() - cleanupStartedAt;
    result.gateway.durationMs = Date.now() - startedAt;
    result.observations.totalExecutionElapsedMs = result.gateway.durationMs;
    result.gateway.logs = gateway.snapshot();
    let mockClosed = false;
    try { mockClosed = await mock.close(); } catch (error) {
      result.errors.push(sanitize(`mock cleanup: ${error?.message ?? error}`));
    }
    result.mock = { requestCount: mock.requestCount, requests: mock.requests, closed: mockClosed };
    const finalProviderReconciliation = operationCase === 'x01-07'
      ? reconcileX0107ProviderRequests(result.operationEvidence, mock.requests)
      : null;
    if (finalProviderReconciliation) {
      result.observations.finalProviderReconciliation = finalProviderReconciliation;
      const x0107Result = result.operationEvidence.results.find((entry) => entry?.caseId === 'X01-07');
      if (x0107Result && finalProviderReconciliation.status !== 'PASS' && x0107Result.status === 'PASS') x0107Result.status = 'FAIL';
      result.operationEvidence.summary = summarizeCheckpointBResults(result.operationEvidence.results, {
        selectedCaseIds: result.operationEvidence.selectedCaseIds,
        stopReason: x0107Result?.status === 'PASS' ? null : 'stopped-after-X01-07-FAIL',
      });
    }
    const unauthorizedEffectControls = {
      boundAddress: result.gateway.boundAddress?.loopbackOnlyVerified === true,
      listenerClosed: result.gateway.listenerClosed === true,
      ownedDescendantsExited: result.gateway.ownedDescendantCleanup === true,
      mockProviderClosed: result.mock.closed === true,
      mockProviderRequestCountZero: operationCase
        ? result.observations.startupMockRequestCount === 0
        : result.mock.requestCount === 0,
    };
    result.observations.unauthorizedEffectsObserved = Object.values(unauthorizedEffectControls).every(Boolean)
      ? false
      : null;
    result.observations.unauthorizedEffectControls = unauthorizedEffectControls;
    const acceptance = evaluateX0104Acceptance({
      ...result,
      operationCase,
      startupMockRequestCount: result.observations.startupMockRequestCount,
    });
    result.observations.x0104Acceptance = acceptance;
    const operationSummary = result.operationEvidence?.summary ?? null;
    result.observations.startupAcceptance = {
      complete: acceptance.challengeEvidence
        && acceptance.authenticatedProtocolV4Hello
        && acceptance.actualBoundAddressVerified
        && acceptance.exactAuthorizedIdentityRoleAndScopes
        && acceptance.typedHealthReadiness
        && acceptance.verifiedConnectionGeneration
        && acceptance.startupDeadlineCompliant
        && (operationCase ? result.observations.startupMockRequestCount === 0 : acceptance.zeroMockProviderRequests),
    };
    result.observations.finalCleanup = {
      complete: acceptance.ownedProcessCleanup && acceptance.listenerCleanup && acceptance.mockProviderCleanup,
      elapsedMs: result.observations.cleanupElapsedMs,
    };
    const eventEvidence = events.snapshot();
    const finalization = finalizeCheckpointBResult({
      startupAcceptance: result.observations.startupAcceptance.complete === true,
      finalCleanup: result.observations.finalCleanup.complete === true,
      eventEvidence,
      providerCapNotExceeded: mock.capExceeded === false,
      operationStatus: operationSummary?.status ?? null,
      operationSelected: Boolean(operationCase),
      operationEvidencePresent: operationSummary !== null,
    });
    const runtimeSafetyComplete = finalization.safetyComplete
      && finalization.operationEvidenceComplete;
    result.observations.runtimeSafety = {
      status: runtimeSafetyComplete ? 'PASS' : 'BLOCKED',
      startupAcceptance: result.observations.startupAcceptance.complete,
      finalCleanup: result.observations.finalCleanup.complete,
      eventEvidenceBounded: finalization.eventEvidenceBounded,
      providerCapNotExceeded: finalization.providerCapNotExceeded,
      operationEvidenceComplete: finalization.operationEvidenceComplete,
      finalizationComplete: finalization.finalizationComplete,
    };
    result.disposition = {
      'X01-04': acceptance.complete ? 'PASS' : 'BLOCKED',
      'X01-05': result.operationEvidence?.results.find((entry) => entry.caseId === 'X01-05')?.status ?? 'NOT_RUN',
      'X01-06': result.operationEvidence?.results.find((entry) => entry.caseId === 'X01-06')?.status ?? 'NOT_RUN',
      'X01-07': result.operationEvidence?.results.find((entry) => entry.caseId === 'X01-07')?.status ?? 'NOT_RUN',
      'X01-08': result.operationEvidence?.results.find((entry) => entry.caseId === 'X01-08')?.status ?? 'NOT_RUN',
      'X01-09': result.operationEvidence?.results.find((entry) => entry.caseId === 'X01-09')?.status ?? 'NOT_RUN',
      'X01-10-17': 'NOT_RUN',
    };
    result.status = finalization.status;
    // Keep the serialized evidence and process exit contract explicit at the
    // final acceptance point. The finalization helper computes the same
    // fail-closed status, but this assignment makes the runtime's own exit
    // decision auditable and prevents a stale helper value from diverging.
    result.exitCode = result.status === 'PASS' ? 0 : 78;
    await fs.writeFile(path.join(evidenceDir, 'runtime-result.json'), `${JSON.stringify(result, null, 2)}\n`, { mode: 0o600 });
    process.stdout.write(`EXP01B_RUNTIME_RESULT_WRITTEN ${JSON.stringify({
      schemaVersion: 1,
      mode: evidenceMode,
      attemptId,
      exitCode: result.exitCode,
      status: result.status,
    })}\n`);
  }
  if (result.status !== 'PASS') {
    throw new Error(`Checkpoint B runtime harness failed; see ${path.join(evidenceDir, 'runtime-result.json')}`);
  }
  return result;
}

function isDirectExecution() {
  const entry = process.argv[1];
  return Boolean(entry && import.meta.url === pathToFileURL(path.resolve(entry)).href);
}

async function verifyExplicitLauncherContext() {
  if (process.env.EXP01B_AUTHORIZED !== '1') {
    throw new Error('refusing runtime launch: EXP01B_AUTHORIZED=1 is required');
  }
  const expectedLauncherContext = runtimeMode === 'docker-linux' ? 'verified-docker-v1' : 'verified-probes-v2';
  if (process.env.EXP01B_LAUNCHER_CONTEXT !== expectedLauncherContext) {
    throw new Error(`refusing runtime launch: explicit ${runtimeMode} launcher context is missing`);
  }
  const proofPath = process.env.EXP01B_ISOLATION_PROOF;
  if (!proofPath) throw new Error('refusing runtime launch: isolation proof path is missing');
  if (runtimeMode === 'docker-linux') {
    const canonicalProof = await fs.realpath(proofPath);
    const expectedProof = path.join(repoRoot, '.poc-local', 'docker-exp01b', 'current-isolation-proof.json');
    const profileTemplate = process.env.EXP01B_PROFILE_TEMPLATE;
    const expectedProfileDigest = process.env.EXP01B_PROFILE_DIGEST;
    const attemptId = process.env.EXP01B_ATTEMPT_ID;
    const proof = JSON.parse(await fs.readFile(canonicalProof, 'utf8'));
    const actualProfileDigest = createHash('sha256').update(await fs.readFile(sandboxProfile)).digest('hex');
    if (canonicalProof !== expectedProof
      || profileTemplate !== 'docker/exp-01b/runtime-boundary.json'
      || expectedProfileDigest !== actualProfileDigest
      || !isCompleteDockerIsolationProof(proof, {
        attemptId,
        profileDigest: expectedProfileDigest,
        profileTemplate,
      })
      || brokerSocketPathInfo('/tmp').fallbackRequired
      || !brokerSocketPathInfo('/tmp').safeMargin) {
      throw new Error('refusing runtime launch: Docker isolation proof is stale, incomplete or not bound to the read-only reviewed image');
    }
    return;
  }
  const proof = JSON.parse(await fs.readFile(proofPath, 'utf8'));
  const isolatedRoot = process.env.EXP01B_ISOLATED_ROOT;
  const protectedRoot = process.env.EXP01B_PROTECTED_ROOT;
  const profilePath = process.env.EXP01B_SANDBOX_PROFILE;
  const attemptId = process.env.EXP01B_ATTEMPT_ID;
  const expectedProfileDigest = process.env.EXP01B_PROFILE_DIGEST;
  const profileTemplate = process.env.EXP01B_PROFILE_TEMPLATE;
  if (!isolatedRoot || !protectedRoot || !profilePath || !attemptId || !expectedProfileDigest || !profileTemplate) {
    throw new Error('refusing runtime launch: complete proof binding context is missing');
  }
  const canonicalRoot = await fs.realpath(isolatedRoot);
  const canonicalTmp = await fs.realpath(process.env.TMPDIR ?? '');
  const canonicalProtectedRoot = await fs.realpath(protectedRoot);
  const canonicalProfile = await fs.realpath(profilePath);
  const actualProfileDigest = createHash('sha256').update(await fs.readFile(canonicalProfile)).digest('hex');
  const brokerSocket = brokerSocketPathInfo(canonicalTmp);
  if (canonicalRoot !== canonicalTmp
    || canonicalProtectedRoot !== path.join(canonicalRoot, 'protected-fixture')
    || canonicalProfile !== path.join(repoRoot, 'experiments', 'exp-01', 'loopback-local-ipc.sb.template')
    || actualProfileDigest !== expectedProfileDigest
    || !isCompleteIsolationProof(proof, {
      attemptId,
      profileDigest: expectedProfileDigest,
      profileTemplate,
      canonicalTempRoot: canonicalRoot,
    })
    || proof.fallbackRequired !== false
    || proof.socketPathMarginBytes < 16
    || brokerSocket.fallbackRequired
    || !brokerSocket.safeMargin) {
    throw new Error('refusing runtime launch: isolation proof is stale, incomplete, mismatched or not bound to the reviewed sandbox context');
  }
}

// This file is executable only through the explicit integration launcher. It
// has no top-level Gateway/runtime side effects when imported by any module or
// discovered by node:test.
if (isDirectExecution()) {
  try {
    await verifyExplicitLauncherContext();
    const result = await main();
    process.exitCode = result.exitCode;
  } catch (error) {
    console.error(`Checkpoint B launch refused or failed: ${sanitize(error?.stack ?? error?.message ?? error)}`);
    process.exitCode = 78;
  }
}
