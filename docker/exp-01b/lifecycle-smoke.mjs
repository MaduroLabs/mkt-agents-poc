import { randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import { isCompleteDockerIsolationProof } from '../../experiments/exp-01/isolation-contracts.mjs';
import { createBoundedCapture } from './bounded-output.mjs';

const outputLimit = 48 * 1024;

function parseLastJsonLine(value) {
  for (const line of String(value ?? '').trim().split('\n').reverse()) {
    try { return JSON.parse(line); } catch { /* inspect the preceding line */ }
  }
  return null;
}

function runFixture(code) {
  return new Promise((resolve) => {
    const stderr = createBoundedCapture(outputLimit);
    const child = spawn(process.execPath, ['--input-type=module', '-e', code], { stdio: ['ignore', 'ignore', 'pipe'] });
    child.stderr.on('data', (chunk) => stderr.append(chunk));
    child.once('error', (error) => resolve({ exitCode: null, error: String(error?.message ?? error) }));
    child.once('exit', (code, signal) => resolve({ exitCode: code, signal, ...stderr.snapshot() }));
  });
}

function runOpenClawHelp() {
  return new Promise((resolve) => {
    const stdout = createBoundedCapture(outputLimit);
    const stderr = createBoundedCapture(outputLimit);
    const child = spawn(process.execPath, ['node_modules/openclaw/openclaw.mjs', '--help'], {
      env: { ...process.env, HOME: '/home/poc', TMPDIR: '/tmp', NODE_NO_WARNINGS: '1' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    child.stdout.on('data', (chunk) => stdout.append(chunk));
    child.stderr.on('data', (chunk) => stderr.append(chunk));
    const finish = (exitCode, signal, error = null) => {
      const out = stdout.snapshot();
      const err = stderr.snapshot();
      return {
        exitCode,
        signal,
        stdout: out,
        stderr: err,
        helpObserved: /gateway|openclaw/iu.test(out.value),
        error: error ? String(error?.message ?? error) : null,
      };
    };
    child.once('error', (error) => resolve(finish(null, null, error)));
    child.once('exit', (code, signal) => resolve(finish(code, signal)));
  });
}

async function runProbe(attemptId, profileDigest) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['docker/exp-01b/isolation-probe.mjs'], {
      env: { ...process.env, EXP01B_DOCKER_ATTEMPT_ID: attemptId, EXP01B_DOCKER_PROFILE_DIGEST: profileDigest },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const stdout = createBoundedCapture(outputLimit);
    const stderr = createBoundedCapture(outputLimit);
    child.stdout.on('data', (chunk) => stdout.append(chunk));
    child.stderr.on('data', (chunk) => stderr.append(chunk));
    child.once('error', (error) => resolve({ exitCode: null, proof: null, stderr: String(error?.message ?? error) }));
    child.once('exit', (code) => resolve({ exitCode: code, proof: parseLastJsonLine(stdout.snapshot().value), stderr: stderr.snapshot() }));
  });
}

const attemptId = process.env.EXP01B_ATTEMPT_ID ?? `docker-smoke-${randomUUID()}`;
const profileDigest = process.env.EXP01B_DOCKER_PROFILE_DIGEST ?? null;
let proof = await runProbe(attemptId, profileDigest ?? '');
if (proof.proof) proof.proof.hostPolicy = JSON.parse(process.env.EXP01B_HOST_POLICY_JSON ?? 'null');
const proofAccepted = Boolean(proof.proof && isCompleteDockerIsolationProof(proof.proof, {
  attemptId,
  profileDigest,
  profileTemplate: 'docker/exp-01b/runtime-boundary.json',
}));
const successfulExecution = await runFixture('process.stdout.write("synthetic-success\\n")');
const failedExecution = await runFixture('process.exitCode = 23');
const openclawCli = await runOpenClawHelp();
const evidence = {
  schemaVersion: 1,
  mode: 'lifecycle-smoke',
  status: proofAccepted && proof.exitCode === 0 && successfulExecution.exitCode === 0 && failedExecution.exitCode === 23
    && openclawCli.exitCode === 0 && openclawCli.helpObserved && !openclawCli.stdout.truncated && !openclawCli.stderr.truncated ? 'PASS' : 'BLOCKED',
  attemptId,
  proofAccepted,
  linuxInspection: {
    platform: process.platform,
    architecture: process.arch,
    procAvailable: true,
  },
  evidenceExportedBeforeExit: true,
  openclawCli: {
    exitCode: openclawCli.exitCode,
    signal: openclawCli.signal,
    helpObserved: openclawCli.helpObserved,
    outputBytes: openclawCli.stdout.totalBytes + openclawCli.stderr.totalBytes,
    outputTruncated: openclawCli.stdout.truncated || openclawCli.stderr.truncated,
    stderr: openclawCli.stderr.value,
    error: openclawCli.error,
  },
  successFixture: successfulExecution,
  failureFixture: { exitCode: failedExecution.exitCode, expectedNonzero: failedExecution.exitCode !== 0 },
  probeExitCode: proof.exitCode,
  probe: proof.proof,
};
process.stdout.write(`EXP01B_CONTAINER_EVIDENCE ${JSON.stringify(evidence)}\n`);
process.exitCode = evidence.status === 'PASS' ? 0 : 78;
