import { promises as fs } from 'node:fs';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBoundedCapture } from './bounded-output.mjs';
import { createStructuredEvidenceTransport } from './evidence-transport.mjs';
import { isCompleteDockerIsolationProof } from '../../experiments/exp-01/isolation-contracts.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const proofPath = path.join(repoRoot, '.poc-local', 'docker-exp01b', 'current-isolation-proof.json');
const outputLimit = 48 * 1024;

function resultError(error) {
  return { result: 'error', message: String(error?.message ?? error).slice(0, 240) };
}

function parseLastJsonLine(value) {
  for (const line of String(value ?? '').trim().split('\n').reverse()) {
    try { return JSON.parse(line); } catch { /* inspect the preceding bounded line */ }
  }
  return null;
}

async function runChild(command, args, env = {}, { forwardStdout = false, forwardStderr = false } = {}) {
  return new Promise((resolve) => {
    const stdout = createBoundedCapture(outputLimit);
    const stderr = createBoundedCapture(outputLimit);
    const child = spawn(command, args, {
      cwd: repoRoot,
      env: { ...process.env, ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let diagnosticWrites = Promise.resolve();
    let settled = false;
    const forward = (chunk, stream) => {
      diagnosticWrites = diagnosticWrites.then(() => new Promise((writeResolve) => {
        if (stream.write(chunk)) writeResolve();
        else stream.once('drain', writeResolve);
      }));
    };
    child.stdout.on('data', (chunk) => {
      stdout.append(chunk);
      if (forwardStdout) forward(chunk, process.stdout);
    });
    child.stderr.on('data', (chunk) => {
      stderr.append(chunk);
      if (forwardStderr) forward(chunk, process.stderr);
    });
    const result = (exitCode, signal, error) => {
      const out = stdout.snapshot();
      const err = stderr.snapshot();
      return {
        exitCode,
        signal,
        stdout: out.value,
        stderr: err.value,
        outputBytes: out.totalBytes + err.totalBytes,
        outputTruncated: out.truncated || err.truncated,
        ...(error ? { error: resultError(error) } : {}),
      };
    };
    const finish = async (exitCode, signal, error = null) => {
      if (settled) return;
      settled = true;
      await diagnosticWrites;
      resolve(result(exitCode, signal, error));
    };
    child.once('error', (error) => finish(null, null, error));
    // Wait for both output streams to close before reading the structured
    // result written by the child.
    child.once('close', (code, signal) => finish(code, signal));
  });
}

async function writeTransportRecords(records) {
  for (const record of records) {
    if (!process.stdout.write(`${record}\n`)) await once(process.stdout, 'drain');
  }
}

function parseHostPolicy() {
  try { return JSON.parse(process.env.EXP01B_HOST_POLICY_JSON ?? ''); } catch { return null; }
}

async function run() {
  const mode = process.env.EXP01B_OPERATION_CASE ?? 'x01-04';
  const attemptId = process.env.EXP01B_ATTEMPT_ID ?? null;
  const profileDigest = process.env.EXP01B_PROFILE_DIGEST ?? null;
  const profileTemplate = process.env.EXP01B_PROFILE_TEMPLATE ?? null;
  const hostPolicy = parseHostPolicy();
  const probeExecution = await runChild(process.execPath, ['docker/exp-01b/isolation-probe.mjs'], {
    EXP01B_DOCKER_ATTEMPT_ID: attemptId ?? '',
    EXP01B_DOCKER_PROFILE_DIGEST: profileDigest ?? '',
  });
  const probe = parseLastJsonLine(probeExecution.stdout);
  if (probe && hostPolicy) probe.hostPolicy = hostPolicy;
  const probePassed = probeExecution.exitCode === 0;
  const proofValid = Boolean(probePassed && probe && isCompleteDockerIsolationProof(probe, {
    attemptId,
    profileDigest,
    profileTemplate,
  }));
  let runtimeExecution = null;
  let runtimeEvidenceTransport = null;
  let runtimeEvidenceError = null;
  let status = 'BLOCKED';
  let error = null;
  if (proofValid) {
    await fs.mkdir(path.dirname(proofPath), { recursive: true, mode: 0o700 });
    await fs.writeFile(proofPath, `${JSON.stringify(probe, null, 2)}\n`, { mode: 0o600 });
    const runtimeCommand = process.env.EXP01B_EVIDENCE_FIXTURE
      ? ['docker/exp-01b/evidence-writer-fixture.mjs']
      : ['experiments/exp-01/checkpoint-b-runtime.mjs'];
    runtimeExecution = await runChild(process.execPath, runtimeCommand, {
      EXP01B_AUTHORIZED: '1',
      EXP01B_RUNTIME_MODE: 'docker-linux',
      EXP01B_LAUNCHER_CONTEXT: 'verified-docker-v1',
      EXP01B_ISOLATION_PROOF: proofPath,
      EXP01B_PROFILE_DIGEST: profileDigest ?? '',
      EXP01B_PROFILE_TEMPLATE: profileTemplate ?? '',
      EXP01B_ATTEMPT_ID: attemptId ?? '',
      // The host launcher supplies the repository-relative evidence run. Keep
      // that value identical for the child so the result file and transport
      // reader are bound to one attempt without an implicit path rewrite.
      EXP01B_EVIDENCE_RUN: process.env.EXP01B_EVIDENCE_RUN ?? 'docker/x01-04',
    }, { forwardStdout: Boolean(process.env.EXP01B_EVIDENCE_FIXTURE), forwardStderr: true });
    const evidencePath = path.join(
      repoRoot,
      'evidence',
      'EXP-01',
      process.env.EXP01B_EVIDENCE_RUN ?? 'docker/x01-04',
      'runtime-result.json',
    );
    try {
      const rawEvidence = await fs.readFile(evidencePath);
      runtimeEvidenceTransport = createStructuredEvidenceTransport(rawEvidence, {
        expectedAttemptId: attemptId,
        expectedOperationCase: mode,
        expectedExitCode: runtimeExecution.exitCode,
      });
      await writeTransportRecords(runtimeEvidenceTransport.records);
    } catch (error) {
      runtimeEvidenceError = resultError(error);
    }
    status = runtimeEvidenceTransport !== null
      && runtimeExecution.exitCode === runtimeEvidenceTransport.metadata.exitCode
      && (runtimeExecution.exitCode === 0 || runtimeExecution.exitCode === 78)
      ? (runtimeExecution.exitCode === 0 ? 'PASS' : 'BLOCKED')
      : 'BLOCKED';
  } else {
    error = 'fresh in-container Docker isolation proof was incomplete or mismatched';
  }
  const evidence = {
    schemaVersion: 1,
    mode,
    status,
    attemptId,
    profileDigest,
    profileTemplate,
    proofValid,
    isolationProof: probe,
    probeExecution: {
      exitCode: probeExecution.exitCode,
      signal: probeExecution.signal,
      passed: probePassed,
      stderr: probeExecution.stderr,
      outputBytes: probeExecution.outputBytes,
      outputTruncated: probeExecution.outputTruncated,
    },
    runtimeExecution: runtimeExecution ? {
      exitCode: runtimeExecution.exitCode,
      signal: runtimeExecution.signal,
      // Keep the envelope small; the full diagnostic stream is independently
      // bounded and drained through the parent stderr collector.
      stderr: runtimeExecution.stderr.slice(-4 * 1024),
      stderrCapturedBytes: Buffer.byteLength(runtimeExecution.stderr, 'utf8'),
      outputBytes: runtimeExecution.outputBytes,
      outputTruncated: runtimeExecution.outputTruncated,
    } : null,
    runtimeEvidence: null,
    runtimeEvidenceTransport: runtimeEvidenceTransport?.metadata ?? null,
    runtimeResultGenerated: runtimeEvidenceTransport !== null,
    runtimeEvidenceError,
    error,
  };
  process.stdout.write(`EXP01B_CONTAINER_EVIDENCE ${JSON.stringify(evidence)}\n`);
  process.exitCode = status === 'PASS' ? 0 : 78;
}

await run().catch((error) => {
  process.stdout.write(`EXP01B_CONTAINER_EVIDENCE ${JSON.stringify({
    schemaVersion: 1,
    mode: process.env.EXP01B_OPERATION_CASE ?? 'x01-04',
    status: 'BLOCKED',
    attemptId: process.env.EXP01B_ATTEMPT_ID ?? null,
    proofValid: false,
    error: String(error?.message ?? error).slice(0, 240),
  })}\n`);
  process.exitCode = 78;
});
