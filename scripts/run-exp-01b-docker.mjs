import { createHash, randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  DOCKER_IMAGE,
  DOCKER_PROFILE_TEMPLATE,
  DOCKER_RUNTIME_USER,
  dockerImageReference,
  dockerResourceArgs,
  expectedHostPolicy,
  inspectMatchesPolicy,
  isOwnedResource,
  policyPasses,
} from '../docker/exp-01b/docker-policy.mjs';
import { isCompleteDockerIsolationProof } from '../experiments/exp-01/isolation-contracts.mjs';
import { validateStandaloneOperationSelector } from '../experiments/exp-01/checkpoint-b-operations.mjs';
import { createBoundedCapture } from '../docker/exp-01b/bounded-output.mjs';
import {
  parseStructuredEvidenceTransport,
  STRUCTURED_EVIDENCE_BEGIN,
  STRUCTURED_EVIDENCE_CHUNK,
  STRUCTURED_EVIDENCE_END,
  STRUCTURED_TRANSPORT_MAX_BYTES,
} from '../docker/exp-01b/evidence-transport.mjs';

const execFileAsync = promisify(execFile);
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const boundaryTemplatePath = path.join(repoRoot, DOCKER_PROFILE_TEMPLATE);
const evidenceRoot = path.join(repoRoot, 'evidence', 'EXP-01', 'docker');
const lockRoot = path.join(repoRoot, '.poc-local', 'docker-exp01b');
const lockPath = path.join(lockRoot, 'execution.lock');
const image = dockerImageReference();
const outputLimit = 48 * 1024;
const logDrainTimeoutMs = 5_000;
const stdoutRemainderLimitBytes = 64 * 1024;
const containerEvidencePrefix = 'EXP01B_CONTAINER_EVIDENCE ';

function directExecution() {
  return process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
}

function parseArgs(argv) {
  const options = { mode: null };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--verify-only') options.mode = 'verify-only';
    else if (arg === '--probe-only') options.mode = 'probe-only';
    else if (arg === '--transport-smoke') options.mode = 'transport-smoke';
    else if (arg === '--x01-04') options.mode = 'x01-04';
    else if (/^--x01-(05|06|07|08|09|05-09)$/u.test(arg)) options.mode = arg.slice(2);
    else if (arg === '--lifecycle-smoke') options.mode = 'lifecycle-smoke';
    else if (arg === '--lifecycle-failure') options.mode = 'lifecycle-failure';
    else if (arg === '--help') options.help = true;
    else throw new Error(`unknown argument: ${arg}`);
  }
  return options;
}

function sanitizeDockerOutput(value) {
  return String(value ?? '')
    .replaceAll(/(authorization\s*[:=]\s*bearer\s+)[^\s,}]+/giu, '$1<redacted>')
    .replaceAll(/(token|password|deviceToken|privateKeyPem)\s*([:=])\s*["']?[^,"'}\s]+/giu, '$1$2<redacted>');
}

async function docker(args, options = {}) {
  return execFileAsync('docker', args, {
    cwd: repoRoot,
    timeout: options.timeout ?? 30_000,
    maxBuffer: options.maxBuffer ?? 4 * 1024 * 1024,
    encoding: 'utf8',
  });
}

async function dockerJson(args) {
  const { stdout } = await docker(args);
  return JSON.parse(stdout);
}

async function dockerInspect(id) {
  return dockerJson(['inspect', id]);
}

async function ensureOwnedContainerRemoved(id) {
  if (!id) return { removed: false, reason: 'no-container-id' };
  try {
    const inspected = await dockerInspect(id);
    if (!isOwnedResource(inspected[0])) return { removed: false, reason: 'ownership-not-proven' };
    await docker(['rm', '--force', id], { timeout: 10_000 });
    return { removed: true };
  } catch (error) {
    if (/no such container/iu.test(String(error?.stderr ?? error?.message))) return { removed: true, alreadyAbsent: true };
    return { removed: false, reason: sanitizeDockerOutput(error?.stderr ?? error?.message) };
  }
}

export function parseJsonLines(value, kind) {
  const lines = String(value ?? '').trim().split('\n').filter(Boolean);
  const records = [];
  for (const [index, line] of lines.entries()) {
    try { records.push(JSON.parse(line)); }
    catch (error) {
      return { ok: false, records: [], error: `${kind} inventory JSON line ${index + 1} is malformed` };
    }
  }
  return { ok: true, records };
}

async function ownedInventory() {
  const inventory = { ok: true, containers: [], images: [], volumes: [], errors: [] };
  const commands = {
    containers: ['ps', '--all', '--filter', 'label=com.madurolabs.project=mkt-agents-poc', '--filter', 'label=com.madurolabs.experiment=EXP-01B', '--format', '{{json .}}'],
    images: ['image', 'ls', '--no-trunc', '--filter', 'label=com.madurolabs.project=mkt-agents-poc', '--filter', 'label=com.madurolabs.experiment=EXP-01B', '--format', '{{json .}}'],
    volumes: ['volume', 'ls', '--filter', 'label=com.madurolabs.project=mkt-agents-poc', '--filter', 'label=com.madurolabs.experiment=EXP-01B', '--format', '{{json .}}'],
  };
  for (const [kind, args] of Object.entries(commands)) {
    try {
      const parsed = parseJsonLines((await docker(args, { timeout: 20_000 })).stdout, kind);
      if (!parsed.ok) {
        inventory.ok = false;
        inventory.errors.push(parsed.error);
      } else inventory[kind] = parsed.records;
    } catch (error) {
      inventory.ok = false;
      inventory.errors.push(`${kind} inventory query failed: ${sanitizeDockerOutput(error?.stderr ?? error?.message)}`);
    }
  }
  return inventory;
}

async function dockerSnapshot() {
  const snapshot = {};
  for (const [key, args] of Object.entries({
    disk: ['system', 'df', '--verbose'],
    containers: ['ps', '--all', '--filter', 'label=com.madurolabs.project=mkt-agents-poc', '--filter', 'label=com.madurolabs.experiment=EXP-01B', '--format', '{{json .}}'],
    images: ['image', 'ls', '--filter', 'label=com.madurolabs.project=mkt-agents-poc', '--filter', 'label=com.madurolabs.experiment=EXP-01B', '--format', '{{json .}}'],
    volumes: ['volume', 'ls', '--filter', 'label=com.madurolabs.project=mkt-agents-poc', '--filter', 'label=com.madurolabs.experiment=EXP-01B', '--format', '{{json .}}'],
    builder: ['builder', 'du', '--verbose'],
  })) {
    try {
      const { stdout } = await docker(args, { timeout: 20_000, maxBuffer: 2 * 1024 * 1024 });
      snapshot[key] = sanitizeDockerOutput(stdout).slice(-12_000);
    } catch (error) {
      snapshot[key] = { error: sanitizeDockerOutput(error?.stderr ?? error?.message) };
    }
  }
  snapshot.inventory = await ownedInventory();
  return snapshot;
}

async function assertNoOwnedContainers() {
  const inventory = await ownedInventory();
  if (!inventory.ok) throw new Error(`refusing to start with unverified Docker inventory: ${JSON.stringify(inventory.errors)}`);
  if (inventory.containers.length > 0) {
    throw new Error(`refusing to start with existing project-owned containers: ${JSON.stringify(inventory.containers)}`);
  }
  return inventory;
}

export async function acquireExecutionLock(owner) {
  await fs.mkdir(lockRoot, { recursive: true, mode: 0o700 });
  const token = `${owner}:${process.pid}:${randomUUID()}`;
  try {
    await fs.mkdir(lockPath, { mode: 0o700 });
    await fs.writeFile(path.join(lockPath, 'owner.json'), `${JSON.stringify({ token, owner, pid: process.pid })}\n`, { mode: 0o600 });
  } catch (error) {
    throw new Error(`refusing concurrent Docker execution: ${sanitizeDockerOutput(error?.message ?? error)}`);
  }
  return async () => {
    try {
      const ownerRecord = JSON.parse(await fs.readFile(path.join(lockPath, 'owner.json'), 'utf8'));
      if (ownerRecord.token !== token) return;
      await fs.rm(lockPath, { recursive: true, force: false });
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error;
    }
  };
}

async function resolveProjectImage() {
  const qualifiedImageId = DOCKER_IMAGE.projectImageId;
  const qualified = await dockerJson(['image', 'inspect', qualifiedImageId]);
  const record = qualified[0];
  const labels = record?.Config?.Labels ?? {};
  const exactTag = Array.isArray(record?.RepoTags) && record.RepoTags.includes(image);
  const tagged = await dockerJson(['image', 'inspect', image]);
  const tagResolvesToQualifiedId = tagged.length === 1 && tagged[0]?.Id === qualifiedImageId;
  const identity = {
    reference: image,
    id: qualifiedImageId,
    qualifiedImageId,
    repoDigests: Array.isArray(record?.RepoDigests) ? record.RepoDigests : [],
    architecture: record?.Architecture ?? null,
    os: record?.Os ?? null,
    projectBaseDigest: labels['org.opencontainers.image.base.digest'] ?? null,
  };
  if (!exactTag || !tagResolvesToQualifiedId || identity.architecture !== 'arm64' || identity.os !== 'linux'
    || !isOwnedResource(record) || identity.projectBaseDigest !== DOCKER_IMAGE.baseDigest) {
    throw new Error(`refusing unverified project image identity: ${JSON.stringify(identity)}`);
  }
  if (qualified.length !== 1 || qualified[0]?.Id !== identity.qualifiedImageId || !isOwnedResource(qualified[0])) {
    throw new Error(`refusing mutable or unqualified project image identity: ${JSON.stringify(identity)}`);
  }
  return identity;
}

async function createOwnedContainer({ name, command, env = {}, imageIdentity }) {
  const identity = imageIdentity ?? await resolveProjectImage();
  await assertNoOwnedContainers();
  const containerEnv = {
    EXP01B_HOST_POLICY_JSON: JSON.stringify(expectedHostPolicy()),
    ...env,
  };
  const args = dockerResourceArgs({ name, image: identity.id, command, env: containerEnv });
  let id = null;
  try {
    const { stdout } = await docker(args);
    id = stdout.trim();
    if (!id) throw new Error('Docker create returned no container ID');
    const inspected = await dockerInspect(id);
    if (!isOwnedResource(inspected[0]) || !policyPasses(inspected) || inspected[0]?.Image !== identity.id) {
      throw new Error(`refusing Docker container with unverified ownership or policy: ${name}`);
    }
    return { id, inspect: inspected[0], policy: inspectMatchesPolicy(inspected), imageIdentity: identity };
  } catch (error) {
    if (id) await ensureOwnedContainerRemoved(id);
    throw error;
  }
}

function startBoundedLogCollector(containerId) {
  const child = spawn('docker', ['logs', '--follow', '--tail', '400', containerId], {
    cwd: repoRoot,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  const diagnosticStdout = createBoundedCapture(outputLimit);
  const diagnosticStderr = createBoundedCapture(outputLimit);
  const structured = createBoundedCapture(STRUCTURED_TRANSPORT_MAX_BYTES);
  const containerEvidence = createBoundedCapture(stdoutRemainderLimitBytes);
  let structuredEvidenceTransportTruncated = false;
  let containerEvidenceTruncated = false;
  let stdoutRemainder = Buffer.alloc(0);
  let diagnosticStdoutRemainderTruncated = false;
  let discardingOversizedLine = false;
  const isStructuredLine = (line) => line.startsWith(STRUCTURED_EVIDENCE_BEGIN)
    || line.startsWith(STRUCTURED_EVIDENCE_CHUNK)
    || line.startsWith(STRUCTURED_EVIDENCE_END);
  const markOversizedLine = (prefixBuffer) => {
    const prefix = prefixBuffer.subarray(0, Math.min(256, prefixBuffer.byteLength)).toString('utf8');
    if (isStructuredLine(prefix)) structuredEvidenceTransportTruncated = true;
    else if (prefix.startsWith(containerEvidencePrefix)) containerEvidenceTruncated = true;
    else {
      diagnosticStdoutRemainderTruncated = true;
      diagnosticStdout.append(prefixBuffer.subarray(0, Math.min(256, prefixBuffer.byteLength)));
    }
  };
  const processLine = (lineBuffer) => {
    if (lineBuffer.byteLength > stdoutRemainderLimitBytes) {
      markOversizedLine(lineBuffer);
      return;
    }
    const line = lineBuffer.toString('utf8').replace(/\r$/u, '');
    const record = `${line}\n`;
    if (isStructuredLine(line)) structured.append(record);
    else if (line.startsWith(containerEvidencePrefix)) containerEvidence.append(record);
    else diagnosticStdout.append(record);
  };
  const appendStdoutLines = (chunk, flush = false) => {
    let incoming = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk ?? ''), 'utf8');
    while (incoming.byteLength > 0) {
      if (discardingOversizedLine) {
        const newline = incoming.indexOf(0x0a);
        if (newline < 0) {
          incoming = Buffer.alloc(0);
          continue;
        }
        discardingOversizedLine = false;
        incoming = incoming.subarray(newline + 1);
        continue;
      }
      const newline = incoming.indexOf(0x0a);
      if (newline < 0) {
        if (stdoutRemainder.byteLength + incoming.byteLength > stdoutRemainderLimitBytes) {
          const prefix = Buffer.concat([
            stdoutRemainder,
            incoming.subarray(0, Math.max(0, stdoutRemainderLimitBytes - stdoutRemainder.byteLength)),
          ]);
          markOversizedLine(prefix);
          discardingOversizedLine = true;
          stdoutRemainder = Buffer.alloc(0);
          continue;
        }
        stdoutRemainder = Buffer.concat([stdoutRemainder, incoming]);
        incoming = Buffer.alloc(0);
        continue;
      }
      if (stdoutRemainder.byteLength + newline > stdoutRemainderLimitBytes) {
        const prefix = Buffer.concat([
          stdoutRemainder,
          incoming.subarray(0, Math.max(0, stdoutRemainderLimitBytes - stdoutRemainder.byteLength)),
        ]);
        markOversizedLine(prefix);
        stdoutRemainder = Buffer.alloc(0);
        incoming = incoming.subarray(newline + 1);
        continue;
      }
      const line = Buffer.concat([stdoutRemainder, incoming.subarray(0, newline)]);
      processLine(line);
      stdoutRemainder = Buffer.alloc(0);
      incoming = incoming.subarray(newline + 1);
    }
    if (flush && stdoutRemainder.byteLength > 0) {
      if (stdoutRemainder.byteLength <= stdoutRemainderLimitBytes) processLine(stdoutRemainder);
      else {
        markOversizedLine(stdoutRemainder);
      }
      stdoutRemainder = Buffer.alloc(0);
    }
    if (flush && discardingOversizedLine) {
      diagnosticStdoutRemainderTruncated = true;
      discardingOversizedLine = false;
    }
  };
  child.stdout.on('data', (chunk) => appendStdoutLines(chunk));
  child.stderr.on('data', (chunk) => diagnosticStderr.append(chunk));
  const result = new Promise((resolve) => {
    const snapshot = (code, signal, error = null) => {
      appendStdoutLines('', true);
      const stdout = diagnosticStdout.snapshot();
      const stderr = diagnosticStderr.snapshot();
      const structuredEvidenceTransport = structured.snapshot();
      const containerEvidenceSnapshot = containerEvidence.snapshot();
      return {
        logs: stdout.value,
        stderr: stderr.value,
        totalBytes: stdout.totalBytes + stderr.totalBytes + structuredEvidenceTransport.totalBytes,
        truncated: stdout.truncated || stderr.truncated || structuredEvidenceTransport.truncated || structuredEvidenceTransportTruncated || diagnosticStdoutRemainderTruncated,
        diagnosticOutputBytes: stdout.totalBytes + stderr.totalBytes,
        diagnosticOutputTruncated: stdout.truncated || stderr.truncated || diagnosticStdoutRemainderTruncated,
        containerEvidence: containerEvidenceSnapshot.value,
        containerEvidenceBytes: containerEvidenceSnapshot.totalBytes,
        containerEvidenceTruncated: containerEvidenceSnapshot.truncated || containerEvidenceTruncated,
        diagnosticStdoutRemainderTruncated,
        structuredEvidenceTransport: structuredEvidenceTransport.value,
        structuredEvidenceTransportBytes: structuredEvidenceTransport.totalBytes,
        structuredEvidenceTransportTruncated: structuredEvidenceTransport.truncated || structuredEvidenceTransportTruncated,
        drainComplete: error === null && code === 0 && signal === null,
        code,
        signal,
        ...(error ? { error: sanitizeDockerOutput(error?.message ?? error) } : {}),
      };
    };
    child.once('error', (error) => resolve(snapshot(null, null, error)));
    child.once('close', (code, signal) => resolve(snapshot(code, signal)));
  });
  return { child, result };
}

async function awaitLogDrain(logCollector) {
  const outcome = await Promise.race([
    logCollector.result.then((value) => ({ value })),
    new Promise((resolve) => setTimeout(() => resolve({ timedOut: true }), logDrainTimeoutMs)),
  ]);
  if (!outcome.timedOut) return { ...outcome.value, drainTimedOut: false };

  if (!logCollector.child.killed && logCollector.child.exitCode === null) logCollector.child.kill('SIGTERM');
  const late = await Promise.race([
    logCollector.result,
    new Promise((resolve) => setTimeout(() => resolve(null), 1_000)),
  ]);
  return {
    ...(late ?? { logs: '', stderr: '', totalBytes: 0, truncated: true, drainComplete: false }),
    drainComplete: false,
    drainTimedOut: true,
    error: 'bounded Docker log drain deadline exceeded',
  };
}

async function runOwnedContainer(container, timeoutMs = 180_000) {
  await docker(['start', container.id], { timeout: 20_000 });
  const logCollector = startBoundedLogCollector(container.id);
  let stats = null;
  try {
    const { stdout } = await docker(['stats', '--no-stream', '--format', '{{json .}}', container.id], { timeout: 10_000 });
    stats = JSON.parse(stdout.trim());
  } catch (error) {
    stats = { error: sanitizeDockerOutput(error?.stderr ?? error?.message) };
  }
  let waitOutput = '';
  let timedOut = false;
  let waitError = null;
  try {
    waitOutput = (await docker(['wait', container.id], { timeout: timeoutMs })).stdout;
  } catch (error) {
    timedOut = error?.code === 'ETIMEDOUT' || error?.killed === true;
    waitError = sanitizeDockerOutput(error?.stderr ?? error?.message);
    try { await docker(['stop', '--time', '10', container.id], { timeout: 15_000 }); } catch { /* cleanup verifies the result */ }
  }
  const collectedLogs = await awaitLogDrain(logCollector);
  return {
    exitCode: waitOutput.trim() ? Number.parseInt(waitOutput.trim(), 10) : null,
    timedOut,
    waitError,
    stats,
    logs: sanitizeDockerOutput(collectedLogs.logs).slice(-outputLimit),
    logStderr: sanitizeDockerOutput(collectedLogs.stderr).slice(-outputLimit),
    outputBytes: collectedLogs.totalBytes,
    outputTruncated: collectedLogs.truncated === true,
    diagnosticOutputBytes: collectedLogs.diagnosticOutputBytes,
    diagnosticOutputTruncated: collectedLogs.diagnosticOutputTruncated,
    diagnosticStdoutRemainderTruncated: collectedLogs.diagnosticStdoutRemainderTruncated,
    structuredEvidenceTransport: collectedLogs.structuredEvidenceTransport,
    structuredEvidenceTransportBytes: collectedLogs.structuredEvidenceTransportBytes,
    structuredEvidenceTransportTruncated: collectedLogs.structuredEvidenceTransportTruncated,
    containerEvidence: collectedLogs.containerEvidence,
    containerEvidenceBytes: collectedLogs.containerEvidenceBytes,
    containerEvidenceTruncated: collectedLogs.containerEvidenceTruncated,
    outputDrainComplete: collectedLogs.drainComplete === true,
    outputDrainTimedOut: collectedLogs.drainTimedOut === true,
    outputDrainError: collectedLogs.error ?? null,
  };
}

export function parseStructuredEvidence(logs, prefix = 'EXP01B_CONTAINER_EVIDENCE ') {
  for (const line of String(logs ?? '').trim().split('\n').reverse()) {
    if (!line.startsWith(prefix)) continue;
    try { return JSON.parse(line.slice(prefix.length)); } catch { return null; }
  }
  return null;
}

export function isValidLifecycleEvidence(evidence, attemptId) {
  return evidence?.schemaVersion === 1
    && evidence.mode === 'lifecycle-smoke'
    && evidence.status === 'PASS'
    && evidence.attemptId === attemptId
    && evidence.proofAccepted === true
    && evidence.evidenceExportedBeforeExit === true
    && evidence.openclawCli?.exitCode === 0
    && evidence.openclawCli?.helpObserved === true
    && evidence.openclawCli?.outputTruncated === false
    && evidence.successFixture?.exitCode === 0
    && evidence.failureFixture?.expectedNonzero === true
    && evidence.linuxInspection?.platform === 'linux'
    && evidence.linuxInspection?.procAvailable === true;
}

async function cleanupAndInventory(container) {
  const cleanup = await ensureOwnedContainerRemoved(container?.id);
  const inventory = await ownedInventory();
  return {
    cleanup,
    inventory,
    complete: cleanup.removed === true
      && inventory.ok === true
      && inventory.containers.length === 0
      && inventory.volumes.length === 0,
  };
}

function parseLastJsonLine(logs) {
  for (const line of String(logs).trim().split('\n').reverse()) {
    try { return JSON.parse(line); } catch { /* inspect the preceding line */ }
  }
  return null;
}

async function writeEvidence(runId, value) {
  const runDir = path.join(evidenceRoot, runId);
  await fs.mkdir(runDir, { recursive: true, mode: 0o700 });
  const target = path.join(runDir, 'docker-preparation.json');
  await fs.writeFile(target, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
  return target;
}

async function verifyOnly(runId, before) {
  const name = `mkt-agents-exp01b-verify-${runId}`;
  let container;
  try {
    container = await createOwnedContainer({
      name,
      command: [
        'sh',
        '-c',
        'node --test test/knowledge-baseline.test.mjs test/exp-01-public-imports.test.mjs test/exp-01-harness-safety.test.mjs test/exp-01-docker-boundary.test.mjs && node scripts/check-knowledge.mjs',
      ],
      env: { EXP01B_DOCKER_MODE: 'verification-only' },
    });
    const execution = await runOwnedContainer(container);
    const cleanup = await ensureOwnedContainerRemoved(container.id);
    const after = await dockerSnapshot();
    const result = {
      mode: 'verify-only',
      image,
      baseDigest: DOCKER_IMAGE.baseDigest,
      limits: container.policy,
      execution: { exitCode: execution.exitCode, stats: execution.stats, logsCapturedBytes: Buffer.byteLength(execution.logs, 'utf8') },
      tests: execution.exitCode === 0 ? 'PASS' : 'FAIL',
      before,
      after,
      cleanup,
    };
    await writeEvidence(runId, result);
    return result;
  } finally {
    if (container) await ensureOwnedContainerRemoved(container.id);
  }
}

async function probeOnly(runId, before, profileDigest) {
  const attemptId = `docker-probe-${randomUUID()}`;
  const name = `mkt-agents-exp01b-probe-${runId}`;
  let container;
  try {
    container = await createOwnedContainer({
      name,
      command: ['node', 'docker/exp-01b/isolation-probe.mjs'],
      env: {
        EXP01B_DOCKER_ATTEMPT_ID: attemptId,
        EXP01B_DOCKER_PROFILE_DIGEST: profileDigest,
      },
    });
    const execution = await runOwnedContainer(container);
    const rawProof = parseLastJsonLine(execution.logs);
    if (!rawProof) throw new Error('Docker isolation probe did not emit a JSON proof');
    rawProof.hostPolicy = container.policy;
    rawProof.status = rawProof.status === 'PASS' && policyPasses(container.inspect) ? 'PASS' : 'BLOCKED';
    const proofValid = isCompleteDockerIsolationProof(rawProof, {
      attemptId,
      profileDigest,
      profileTemplate: DOCKER_PROFILE_TEMPLATE,
    }) && execution.exitCode === 0
      && execution.outputTruncated === false
      && execution.outputDrainComplete === true;
    const cleanup = await cleanupAndInventory(container);
    const probeAccepted = proofValid && cleanup.complete === true;
    const after = await dockerSnapshot();
    const evidence = {
      mode: 'probe-only',
      status: probeAccepted ? 'PASS' : 'BLOCKED',
      exitCode: probeOnlyResultExitCode(proofValid, cleanup.complete),
      image,
      baseDigest: DOCKER_IMAGE.baseDigest,
      proof: rawProof,
      proofValid,
      execution: { exitCode: execution.exitCode, stats: execution.stats, logsCapturedBytes: Buffer.byteLength(execution.logs, 'utf8') },
      before,
      after,
      cleanup,
    };
    await writeEvidence(runId, evidence);
    if (!probeAccepted) throw new Error('Docker isolation proof or owned-resource cleanup/inventory was incomplete');
    return evidence;
  } finally {
    if (container) await ensureOwnedContainerRemoved(container.id);
  }
}

export function probeOnlyResultExitCode(proofValid, cleanupComplete) {
  return proofValid === true && cleanupComplete === true ? 0 : 78;
}

export function validateCheckpointBContainerEvidence({ operationCase, expectedAttemptId = null, executionExitCode, structuredEvidence, cleanupComplete, outputTruncated, structuredEvidenceTransportValid = null }) {
  const runtimeEvidence = structuredEvidence?.runtimeEvidence;
  const runtimeStatus = runtimeEvidence?.status;
  const expectedRuntimeExit = runtimeStatus === 'PASS' ? 0 : 78;
  const runtimeExitMatches = Number.isInteger(runtimeEvidence?.exitCode)
    && runtimeEvidence.exitCode === expectedRuntimeExit
    && runtimeEvidence.exitCode === structuredEvidence?.runtimeExecution?.exitCode
    && executionExitCode === structuredEvidence?.runtimeExecution?.exitCode;
  const operationEvidenceComplete = operationCase === 'x01-04'
    ? runtimeEvidence?.observations?.x0104Acceptance?.complete === true
    : runtimeEvidence?.operationEvidence?.operationCase === operationCase
      && runtimeEvidence?.operationEvidence?.summary?.complete === true
      && runtimeEvidence?.observations?.runtimeSafety?.status === 'PASS'
      && runtimeEvidence?.observations?.finalCleanup?.complete === true;
  const evidenceTransportComplete = structuredEvidenceTransportValid === null
    ? outputTruncated === false
    : structuredEvidenceTransportValid === true;
  const validEvidence = evidenceTransportComplete
    && cleanupComplete === true
    && structuredEvidence?.schemaVersion === 1
    && structuredEvidence?.mode === operationCase
    && (expectedAttemptId === null || structuredEvidence?.attemptId === expectedAttemptId)
    && structuredEvidence?.proofValid === true
    && structuredEvidence?.probeExecution?.exitCode === 0
    && runtimeExitMatches
    && (operationCase === 'x01-04'
      ? runtimeStatus === 'PASS' && operationEvidenceComplete && runtimeEvidence?.mock?.requestCount === 0
      : operationEvidenceComplete && runtimeStatus === 'PASS');
  return { validEvidence, runtimeExitMatches, operationEvidenceComplete };
}

async function x0104(runId, before, profileDigest, operationCase = 'x01-04') {
  const attemptId = `docker-${operationCase}-${randomUUID()}`;
  const name = `mkt-agents-exp01b-runtime-${runId}`;
  let container;
  const imageIdentity = await resolveProjectImage();
  try {
    container = await createOwnedContainer({
      name,
      imageIdentity,
      command: ['node', 'docker/exp-01b/runtime-entrypoint.mjs'],
      env: {
        EXP01B_AUTHORIZED: '1',
        EXP01B_RUNTIME_MODE: 'docker-linux',
        EXP01B_LAUNCHER_CONTEXT: 'verified-docker-v1',
        EXP01B_PROFILE_DIGEST: profileDigest,
        EXP01B_PROFILE_TEMPLATE: DOCKER_PROFILE_TEMPLATE,
        EXP01B_ATTEMPT_ID: attemptId,
        EXP01B_EVIDENCE_RUN: `docker/${runId}`,
        ...(operationCase !== 'x01-04' ? { EXP01B_OPERATION_CASE: operationCase } : {}),
      },
    });
    const execution = await runOwnedContainer(container);
    const containerEvidence = execution.containerEvidenceTruncated === false
      ? parseStructuredEvidence(execution.containerEvidence)
      : null;
    const structuredTransport = parseStructuredEvidenceTransport(execution.structuredEvidenceTransport, {
      expectedAttemptId: attemptId,
      expectedOperationCase: operationCase,
      expectedExitCode: containerEvidence?.runtimeExecution?.exitCode ?? null,
    });
    const structuredEvidence = containerEvidence && structuredTransport.valid
      ? { ...containerEvidence, runtimeEvidence: structuredTransport.value, runtimeEvidenceTransport: structuredTransport.metadata }
      : containerEvidence;
    const cleanup = await cleanupAndInventory(container);
    const after = await dockerSnapshot();
    const evidenceValidation = validateCheckpointBContainerEvidence({
      operationCase,
      expectedAttemptId: attemptId,
      executionExitCode: execution.exitCode,
      structuredEvidence,
      cleanupComplete: cleanup.complete,
      outputTruncated: execution.outputTruncated,
      structuredEvidenceTransportValid: structuredTransport.valid,
    });
    const runtimeEvidence = structuredEvidence?.runtimeEvidence;
    const runtimeStatus = runtimeEvidence?.status;
    const { validEvidence, runtimeExitMatches, operationEvidenceComplete } = evidenceValidation;
    const accepted = execution.exitCode === 0
      && !execution.timedOut
      && execution.outputDrainComplete === true
      && validEvidence
      && cleanup.complete;
    const result = {
      mode: operationCase,
      status: accepted ? 'PASS' : runtimeStatus === 'FAIL' ? 'FAIL' : 'BLOCKED',
      exitCode: accepted ? 0 : 78,
      image,
      imageIdentity,
      runtimeUser: DOCKER_RUNTIME_USER,
      execution: {
        exitCode: execution.exitCode,
        timedOut: execution.timedOut,
        outputTruncated: execution.outputTruncated,
        diagnosticOutputTruncated: execution.diagnosticOutputTruncated,
        structuredEvidenceTransportTruncated: execution.structuredEvidenceTransportTruncated,
        outputBytes: execution.outputBytes,
        structuredEvidenceTransportBytes: execution.structuredEvidenceTransportBytes,
        stats: execution.stats,
        logsCapturedBytes: Buffer.byteLength(execution.logs, 'utf8'),
      },
      structuredEvidenceTransport: {
        valid: structuredTransport.valid,
        reason: structuredTransport.valid ? null : structuredTransport.reason,
        metadata: structuredTransport.valid ? structuredTransport.metadata : null,
        bytes: structuredTransport.valid ? structuredTransport.bytes : null,
        sha256: structuredTransport.valid ? structuredTransport.sha256 : null,
      },
      structuredEvidence,
      validEvidence,
      runtimeExitMatches,
      operationEvidenceComplete,
      before,
      after,
      cleanup,
      mockProviderRequestCount: structuredEvidence?.runtimeEvidence?.mock?.requestCount ?? null,
    };
    result.evidencePath = await writeEvidence(runId, result);
    return result;
  } finally {
    if (container) await ensureOwnedContainerRemoved(container.id);
  }
}

async function transportFixture(runId, before, profileDigest, fixtureMode) {
  const operationCase = 'x01-05';
  const attemptId = `docker-transport-${fixtureMode}-${randomUUID()}`;
  const name = `mkt-agents-exp01b-transport-${fixtureMode}-${runId}`;
  let container;
  try {
    container = await createOwnedContainer({
      name,
      command: ['node', 'docker/exp-01b/runtime-entrypoint.mjs'],
      env: {
        EXP01B_AUTHORIZED: '1',
        EXP01B_RUNTIME_MODE: 'docker-linux',
        EXP01B_LAUNCHER_CONTEXT: 'verified-docker-v1',
        EXP01B_PROFILE_DIGEST: profileDigest,
        EXP01B_PROFILE_TEMPLATE: DOCKER_PROFILE_TEMPLATE,
        EXP01B_ATTEMPT_ID: attemptId,
        EXP01B_OPERATION_CASE: operationCase,
        EXP01B_EVIDENCE_RUN: `docker/${runId}/${fixtureMode}`,
        EXP01B_EVIDENCE_FIXTURE: fixtureMode,
      },
    });
    const execution = await runOwnedContainer(container, 60_000);
    const containerEvidence = execution.containerEvidenceTruncated === false
      ? parseStructuredEvidence(execution.containerEvidence)
      : null;
    const expectedRuntimeExit = fixtureMode === 'success' ? 0 : 78;
    const transported = parseStructuredEvidenceTransport(execution.structuredEvidenceTransport, {
      expectedAttemptId: attemptId,
      expectedOperationCase: operationCase,
      expectedExitCode: expectedRuntimeExit,
    });
    const cleanup = await cleanupAndInventory(container);
    const after = await dockerSnapshot();
    const accepted = transported.valid
      && execution.exitCode === expectedRuntimeExit
      && execution.outputDrainComplete === true
      && execution.diagnosticOutputTruncated === true
      && cleanup.complete === true
      && containerEvidence?.proofValid === true
      && containerEvidence?.runtimeResultGenerated === true
      && transported.value?.fixture?.gatewayStarted === false
      && transported.value?.fixture?.providerRequests === 0;
    return {
      fixtureMode,
      status: accepted ? 'PASS' : 'BLOCKED',
      expectedContainerExit: expectedRuntimeExit,
      image,
      attemptId,
      containerEvidence: containerEvidence ? {
        mode: containerEvidence.mode,
        status: containerEvidence.status,
        proofValid: containerEvidence.proofValid,
        runtimeResultGenerated: containerEvidence.runtimeResultGenerated,
        runtimeEvidenceError: containerEvidence.runtimeEvidenceError,
      } : null,
      execution: {
        exitCode: execution.exitCode,
        timedOut: execution.timedOut,
        outputDrainComplete: execution.outputDrainComplete,
        outputDrainTimedOut: execution.outputDrainTimedOut,
        diagnosticOutputBytes: execution.diagnosticOutputBytes,
        diagnosticOutputTruncated: execution.diagnosticOutputTruncated,
        diagnosticStdoutRemainderTruncated: execution.diagnosticStdoutRemainderTruncated,
        structuredEvidenceTransportBytes: execution.structuredEvidenceTransportBytes,
        structuredEvidenceTransportTruncated: execution.structuredEvidenceTransportTruncated,
        stats: execution.stats,
      },
      structuredEvidence: transported.valid ? {
        status: transported.value.status,
        exitCode: transported.value.exitCode,
        attemptId: transported.value.attemptId,
        fixture: transported.value.fixture,
      } : null,
      structuredTransport: {
        valid: transported.valid,
        reason: transported.valid ? null : transported.reason,
        metadata: transported.valid ? transported.metadata : null,
        sha256: transported.valid ? transported.sha256 : null,
      },
      cleanup,
      before,
      after,
    };
  } finally {
    if (container) await ensureOwnedContainerRemoved(container.id);
  }
}

async function transportSmoke(runId, before, profileDigest) {
  const success = await transportFixture(runId, before, profileDigest, 'success');
  const failure = await transportFixture(runId, before, profileDigest, 'failure');
  const result = {
    mode: 'transport-smoke',
    status: success.status === 'PASS' && failure.status === 'PASS' ? 'PASS' : 'BLOCKED',
    exitCode: success.status === 'PASS' && failure.status === 'PASS' ? 0 : 78,
    gatewayExecuted: false,
    inferenceExecuted: false,
    image,
    fixtures: { success, failure },
  };
  result.evidencePath = await writeEvidence(runId, result);
  return result;
}

async function lifecycleSmoke(runId, before, profileDigest) {
  const attemptId = `docker-lifecycle-${randomUUID()}`;
  const name = `mkt-agents-exp01b-smoke-${runId}`;
  const imageIdentity = await resolveProjectImage();
  let container;
  try {
    container = await createOwnedContainer({
      name,
      imageIdentity,
      command: ['node', 'docker/exp-01b/lifecycle-smoke.mjs'],
      env: {
        EXP01B_ATTEMPT_ID: attemptId,
        EXP01B_DOCKER_PROFILE_DIGEST: profileDigest,
      },
    });
    const execution = await runOwnedContainer(container, 60_000);
    const structuredEvidence = execution.containerEvidenceTruncated === false
      ? parseStructuredEvidence(execution.containerEvidence)
      : null;
    const cleanup = await cleanupAndInventory(container);
    const after = await dockerSnapshot();
    const validEvidence = execution.outputTruncated === false && isValidLifecycleEvidence(structuredEvidence, attemptId);
    const accepted = execution.exitCode === 0
      && execution.timedOut === false
      && execution.outputDrainComplete === true
      && validEvidence
      && cleanup.complete;
    const result = {
      mode: 'lifecycle-smoke',
      status: accepted ? 'PASS' : 'BLOCKED',
      exitCode: accepted ? 0 : 78,
      gatewayExecuted: false,
      inferenceExecuted: false,
      image,
      imageIdentity,
      attemptId,
      limits: container.policy,
      execution: { exitCode: execution.exitCode, timedOut: execution.timedOut, outputTruncated: execution.outputTruncated, outputBytes: execution.outputBytes, stats: execution.stats, logsCapturedBytes: Buffer.byteLength(execution.logs, 'utf8') },
      structuredEvidence,
      validEvidence,
      before,
      after,
      cleanup,
    };
    result.evidencePath = await writeEvidence(runId, result);
    return result;
  } finally {
    if (container) await ensureOwnedContainerRemoved(container.id);
  }
}

async function lifecycleFailure(runId, before) {
  const name = `mkt-agents-exp01b-failure-${runId}`;
  const imageIdentity = await resolveProjectImage();
  let container;
  try {
    container = await createOwnedContainer({
      name,
      imageIdentity,
      command: ['node', '-e', 'process.exitCode = 23'],
    });
    const execution = await runOwnedContainer(container, 60_000);
    const cleanup = await cleanupAndInventory(container);
    const after = await dockerSnapshot();
    const result = {
      mode: 'lifecycle-failure',
      status: execution.exitCode === 23 && execution.timedOut === false && execution.outputDrainComplete === true && cleanup.complete ? 'BLOCKED' : 'FAIL',
      exitCode: 78,
      gatewayExecuted: false,
      inferenceExecuted: false,
      image,
      imageIdentity,
      execution: { exitCode: execution.exitCode, timedOut: execution.timedOut, outputTruncated: execution.outputTruncated, outputBytes: execution.outputBytes, logsCapturedBytes: Buffer.byteLength(execution.logs, 'utf8') },
      evidence: null,
      before,
      after,
      cleanup,
    };
    result.evidencePath = await writeEvidence(runId, result);
    return result;
  } finally {
    if (container) await ensureOwnedContainerRemoved(container.id);
  }
}

async function main() {
  if (process.env.EXP01B_AUTHORIZED !== '1') throw new Error('refusing Docker preparation: EXP01B_AUTHORIZED=1 is required');
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log('Usage: EXP01B_AUTHORIZED=1 node scripts/run-exp-01b-docker.mjs --verify-only|--probe-only|--transport-smoke|--lifecycle-smoke|--lifecycle-failure|--x01-04|--x01-05|--x01-06|--x01-07|--x01-08|--x01-09|--x01-05-09');
    return;
  }
  if (!options.mode) throw new Error('refusing Docker preparation: choose one explicit mode');
  if (options.mode !== 'transport-smoke') {
    const selector = validateStandaloneOperationSelector(options.mode);
    if (!selector.accepted) throw new Error(`refusing Docker preparation: ${selector.reason}`);
  }
  const runId = `${options.mode}-${Date.now()}`;
  const releaseLock = await acquireExecutionLock(runId);
  try {
    const before = await dockerSnapshot();
    const profileDigest = createHash('sha256').update(await fs.readFile(boundaryTemplatePath)).digest('hex');
    let result;
    if (options.mode === 'verify-only') result = await verifyOnly(runId, before);
    else if (options.mode === 'probe-only') result = await probeOnly(runId, before, profileDigest);
    else if (options.mode === 'lifecycle-smoke') result = await lifecycleSmoke(runId, before, profileDigest);
    else if (options.mode === 'transport-smoke') result = await transportSmoke(runId, before, profileDigest);
    else if (options.mode === 'lifecycle-failure') result = await lifecycleFailure(runId, before);
    else result = await x0104(runId, before, profileDigest, options.mode);
    console.log(JSON.stringify({ status: result.status ?? result.tests ?? (result.proofValid ? 'PASS' : 'BLOCKED'), exitCode: result.exitCode ?? null, mode: options.mode, image, runId, evidencePath: result.evidencePath ?? null }, null, 2));
    process.exitCode = result.exitCode ?? (result.status === 'PASS' || result.tests === 'PASS' ? 0 : 78);
  } finally {
    await releaseLock();
  }
}

if (directExecution()) {
  main().catch((error) => {
    console.error(`Docker preparation refused or failed: ${sanitizeDockerOutput(error?.stack ?? error?.message ?? error)}`);
    process.exitCode = 78;
  });
}
