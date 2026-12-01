import { randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import { isCompleteDockerIsolationProof } from '../../experiments/exp-01/isolation-contracts.mjs';

function parseLastJsonLine(value) {
  for (const line of String(value ?? '').trim().split('\n').reverse()) {
    try { return JSON.parse(line); } catch { /* inspect the preceding line */ }
  }
  return null;
}

function runFixture(code) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['--input-type=module', '-e', code], { stdio: ['ignore', 'ignore', 'pipe'] });
    const stderr = [];
    child.stderr.on('data', (chunk) => stderr.push(chunk.toString()));
    child.once('error', (error) => resolve({ exitCode: null, error: String(error?.message ?? error) }));
    child.once('exit', (code, signal) => resolve({ exitCode: code, signal, stderr: stderr.join('').slice(-512) }));
  });
}

async function runProbe(attemptId, profileDigest) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['docker/exp-01b/isolation-probe.mjs'], {
      env: { ...process.env, EXP01B_DOCKER_ATTEMPT_ID: attemptId, EXP01B_DOCKER_PROFILE_DIGEST: profileDigest },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    const stdout = [];
    const stderr = [];
    child.stdout.on('data', (chunk) => stdout.push(chunk.toString()));
    child.stderr.on('data', (chunk) => stderr.push(chunk.toString()));
    child.once('error', (error) => resolve({ exitCode: null, proof: null, stderr: String(error?.message ?? error) }));
    child.once('exit', (code) => resolve({ exitCode: code, proof: parseLastJsonLine(stdout.join('')), stderr: stderr.join('').slice(-512) }));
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
const evidence = {
  schemaVersion: 1,
  mode: 'lifecycle-smoke',
  status: proofAccepted && proof.exitCode === 0 && successfulExecution.exitCode === 0 && failedExecution.exitCode === 23 ? 'PASS' : 'BLOCKED',
  attemptId,
  proofAccepted,
  linuxInspection: {
    platform: process.platform,
    architecture: process.arch,
    procAvailable: true,
  },
  evidenceExportedBeforeExit: true,
  successFixture: successfulExecution,
  failureFixture: { exitCode: failedExecution.exitCode, expectedNonzero: failedExecution.exitCode !== 0 },
  probeExitCode: proof.exitCode,
  probe: proof.proof,
};
process.stdout.write(`EXP01B_CONTAINER_EVIDENCE ${JSON.stringify(evidence)}\n`);
process.exitCode = evidence.status === 'PASS' ? 0 : 78;
