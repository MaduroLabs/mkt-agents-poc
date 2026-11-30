import { createHash, randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  DOCKER_IMAGE,
  DOCKER_PROFILE_TEMPLATE,
  DOCKER_RUNTIME_USER,
  dockerImageReference,
  dockerResourceArgs,
  inspectMatchesPolicy,
  isOwnedResource,
  policyPasses,
} from '../docker/exp-01b/docker-policy.mjs';
import { isCompleteDockerIsolationProof } from '../experiments/exp-01/isolation-contracts.mjs';

const execFileAsync = promisify(execFile);
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const boundaryTemplatePath = path.join(repoRoot, DOCKER_PROFILE_TEMPLATE);
const localRoot = path.join(repoRoot, '.poc-local', 'docker-exp01b');
const runtimeProofPath = path.join(localRoot, 'current-isolation-proof.json');
const evidenceRoot = path.join(repoRoot, 'evidence', 'EXP-01', 'docker');
const image = dockerImageReference();

function directExecution() {
  return process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
}

function parseArgs(argv) {
  const options = { mode: null };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--verify-only') options.mode = 'verify-only';
    else if (arg === '--probe-only') options.mode = 'probe-only';
    else if (arg === '--x01-04') options.mode = 'x01-04';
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
  return snapshot;
}

async function createOwnedContainer({ name, command, env = {} }) {
  const args = dockerResourceArgs({ name, image, command, env });
  const { stdout } = await docker(args);
  const id = stdout.trim();
  const inspected = await dockerInspect(id);
  if (!isOwnedResource(inspected[0]) || !policyPasses(inspected)) {
    await ensureOwnedContainerRemoved(id);
    throw new Error(`refusing Docker container with unverified ownership or policy: ${name}`);
  }
  return { id, inspect: inspected[0], policy: inspectMatchesPolicy(inspected) };
}

async function runOwnedContainer(container) {
  await docker(['start', container.id], { timeout: 20_000 });
  let stats = null;
  try {
    const { stdout } = await docker(['stats', '--no-stream', '--format', '{{json .}}', container.id], { timeout: 10_000 });
    stats = JSON.parse(stdout.trim());
  } catch (error) {
    stats = { error: sanitizeDockerOutput(error?.stderr ?? error?.message) };
  }
  const { stdout: waitOutput } = await docker(['wait', container.id], { timeout: 180_000 });
  let logs = '';
  try { logs = (await docker(['logs', '--tail', '400', container.id], { timeout: 10_000 })).stdout; } catch (error) {
    logs = sanitizeDockerOutput(error?.stderr ?? error?.message);
  }
  return {
    exitCode: Number.parseInt(waitOutput.trim(), 10),
    stats,
    logs: sanitizeDockerOutput(logs).slice(-24_000),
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
    });
    const cleanup = await ensureOwnedContainerRemoved(container.id);
    const after = await dockerSnapshot();
    const evidence = {
      mode: 'probe-only',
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
    if (!proofValid) throw new Error('Docker isolation proof is incomplete or policy-boundary validation failed');
    return evidence;
  } finally {
    if (container) await ensureOwnedContainerRemoved(container.id);
  }
}

async function x0104(runId, before, profileDigest) {
  const attemptId = `docker-x01-04-${randomUUID()}`;
  const probe = await probeOnly(`${runId}-preflight`, before, profileDigest);
  await fs.mkdir(path.dirname(runtimeProofPath), { recursive: true, mode: 0o700 });
  await fs.writeFile(runtimeProofPath, `${JSON.stringify(probe.proof, null, 2)}\n`, { mode: 0o600 });
  const name = `mkt-agents-exp01b-runtime-${runId}`;
  let container;
  try {
    container = await createOwnedContainer({
      name,
      command: ['node', 'experiments/exp-01/checkpoint-b-runtime.mjs'],
      env: {
        EXP01B_AUTHORIZED: '1',
        EXP01B_RUNTIME_MODE: 'docker-linux',
        EXP01B_LAUNCHER_CONTEXT: 'verified-docker-v1',
        EXP01B_ISOLATION_PROOF: '/workspace/docker/exp-01b/current-isolation-proof.json',
        EXP01B_PROFILE_DIGEST: profileDigest,
        EXP01B_PROFILE_TEMPLATE: DOCKER_PROFILE_TEMPLATE,
        EXP01B_ATTEMPT_ID: attemptId,
        EXP01B_EVIDENCE_RUN: `docker/${runId}`,
      },
    });
    await docker(['cp', runtimeProofPath, `${container.id}:/workspace/docker/exp-01b/current-isolation-proof.json`]);
    const execution = await runOwnedContainer(container);
    const hostEvidenceDir = path.join(evidenceRoot, runId);
    await fs.mkdir(hostEvidenceDir, { recursive: true, mode: 0o700 });
    let runtimeEvidence = false;
    try {
      await docker(['cp', `${container.id}:/workspace/evidence/EXP-01/`, hostEvidenceDir]);
      runtimeEvidence = true;
    } catch {
      // A blocked runtime may fail before creating evidence; retain that fact.
    }
    const cleanup = await ensureOwnedContainerRemoved(container.id);
    const after = await dockerSnapshot();
    return {
      mode: 'x01-04',
      image,
      runtimeUser: DOCKER_RUNTIME_USER,
      execution: { exitCode: execution.exitCode, stats: execution.stats, logsCapturedBytes: Buffer.byteLength(execution.logs, 'utf8') },
      runtimeEvidence,
      before,
      after,
      cleanup,
    };
  } finally {
    if (container) await ensureOwnedContainerRemoved(container.id);
  }
}

async function main() {
  if (process.env.EXP01B_AUTHORIZED !== '1') throw new Error('refusing Docker preparation: EXP01B_AUTHORIZED=1 is required');
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log('Usage: EXP01B_AUTHORIZED=1 node scripts/run-exp-01b-docker.mjs --verify-only|--probe-only|--x01-04');
    return;
  }
  if (!options.mode) throw new Error('refusing Docker preparation: choose one explicit mode');
  const runId = `${options.mode}-${Date.now()}`;
  const before = await dockerSnapshot();
  const profileDigest = createHash('sha256').update(await fs.readFile(boundaryTemplatePath)).digest('hex');
  let result;
  if (options.mode === 'verify-only') result = await verifyOnly(runId, before);
  else if (options.mode === 'probe-only') result = await probeOnly(runId, before, profileDigest);
  else result = await x0104(runId, before, profileDigest);
  console.log(JSON.stringify({ status: result.tests ?? (result.proofValid ? 'PASS' : 'BLOCKED'), mode: options.mode, image, runId }, null, 2));
}

if (directExecution()) {
  main().catch((error) => {
    console.error(`Docker preparation refused or failed: ${sanitizeDockerOutput(error?.stack ?? error?.message ?? error)}`);
    process.exitCode = 78;
  });
}
