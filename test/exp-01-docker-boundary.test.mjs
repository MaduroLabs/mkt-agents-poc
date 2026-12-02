import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import {
  DOCKER_LIMITS,
  DOCKER_NETWORK_MODE,
  DOCKER_PROJECT_LABELS,
  DOCKER_RUNTIME_USER,
  dockerResourceArgs,
  inspectMatchesPolicy,
  isOwnedResource,
  policyPasses,
} from '../docker/exp-01b/docker-policy.mjs';
import {
  hasCompleteDockerProbeResults,
  isCompleteDockerIsolationProof,
  MANDATORY_DOCKER_PROBES,
} from '../experiments/exp-01/isolation-contracts.mjs';
import { createBoundedCapture } from '../docker/exp-01b/bounded-output.mjs';
import {
  createStructuredEvidenceTransport,
  parseStructuredEvidenceTransport,
  STRUCTURED_TRANSPORT_MAX_BYTES,
} from '../docker/exp-01b/evidence-transport.mjs';
import { probeOnlyResultExitCode, validateCheckpointBContainerEvidence } from '../scripts/run-exp-01b-docker.mjs';

const repoRoot = path.resolve(import.meta.dirname, '..');
const runnerSource = readFileSync(path.join(repoRoot, 'scripts', 'run-exp-01b-docker.mjs'), 'utf8');
const cleanupSource = readFileSync(path.join(repoRoot, 'scripts', 'cleanup-exp-01b-docker.mjs'), 'utf8');

function inspectedFixture(overrides = {}) {
  return [{
    Config: { User: DOCKER_RUNTIME_USER, Labels: { ...DOCKER_PROJECT_LABELS } },
    HostConfig: {
      NetworkMode: DOCKER_NETWORK_MODE,
      PortBindings: {},
      Privileged: false,
      ReadonlyRootfs: true,
      CapDrop: ['ALL'],
      SecurityOpt: ['no-new-privileges:true'],
      Memory: DOCKER_LIMITS.memoryBytes,
      MemorySwap: DOCKER_LIMITS.memorySwapBytes,
      NanoCpus: DOCKER_LIMITS.nanoCpus,
      PidsLimit: DOCKER_LIMITS.pidsLimit,
      LogConfig: { Type: 'json-file', Config: { ...DOCKER_LIMITS.logOptions } },
      RestartPolicy: { Name: 'no' },
      Tmpfs: { ...DOCKER_LIMITS.tmpfs },
    },
    Mounts: [
      { Type: 'tmpfs', Destination: '/tmp' },
      { Type: 'tmpfs', Destination: '/run' },
      { Type: 'tmpfs', Destination: '/workspace/.poc-local' },
      { Type: 'tmpfs', Destination: '/workspace/evidence/EXP-01' },
    ],
    ...overrides,
  }];
}

test('Docker launch policy enforces bounded non-root network-none containers', () => {
  const args = dockerResourceArgs({ name: 'owned', image: 'image:tag', command: ['node', '--version'] });
  assert.deepEqual(args.slice(0, 4), ['create', '--name', 'owned', '--init']);
  assert.ok(args.includes('--network'));
  assert.ok(args.includes('none'));
  assert.ok(args.includes('--memory'));
  assert.ok(args.includes('2g'));
  assert.ok(args.includes('--memory-swap'));
  assert.ok(args.includes('3g'));
  assert.ok(args.includes('--pids-limit'));
  assert.ok(args.includes('256'));
  assert.ok(args.includes('--restart'));
  assert.ok(args.includes('no'));
  assert.ok(args.includes('--pull'));
  assert.ok(args.includes('never'));
  assert.equal(args.includes('--privileged'), false);
  assert.equal(args.includes('-p'), false);
  assert.equal(args.includes('--network=host'), false);
  assert.match(args.join(' '), /--cap-drop ALL/iu);
  assert.match(args.join(' '), /--security-opt no-new-privileges:true/iu);
});

test('Docker host inspection requires every actual boundary and resource control', () => {
  const inspected = inspectedFixture();
  assert.equal(isOwnedResource(inspected[0]), true);
  assert.equal(policyPasses(inspected), true);
  assert.equal(inspectMatchesPolicy(inspected).noHostMounts, true);
  assert.equal(inspectMatchesPolicy(inspected).tmpfsOptions, true);

  const args = dockerResourceArgs({ name: 'owned', image: 'image:tag' });
  assert.ok(args.includes('/tmp:rw,noexec,nosuid,nodev,size=768m,uid=10001,gid=10001,mode=700'));
  assert.equal(args.includes('/tmp:rw,noexec,nosuid,nodev,size=64m,uid=10001,gid=10001,mode=700'), false);
  assert.equal(inspectMatchesPolicy(inspectedFixture({
    HostConfig: {
      ...inspected[0].HostConfig,
      Tmpfs: { ...DOCKER_LIMITS.tmpfs, '/tmp': DOCKER_LIMITS.tmpfs['/tmp'].replace('size=768m', 'size=64m') },
    },
  })).tmpfsOptions, false);
  assert.equal(inspectMatchesPolicy(inspectedFixture({
    HostConfig: {
      ...inspected[0].HostConfig,
      Tmpfs: { ...DOCKER_LIMITS.tmpfs, '/tmp': DOCKER_LIMITS.tmpfs['/tmp'].replace('noexec', 'exec') },
    },
  })).tmpfsOptions, false);

  assert.equal(policyPasses(inspectedFixture({ HostConfig: { ...inspected[0].HostConfig, NetworkMode: 'host' } })), false);
  assert.equal(policyPasses(inspectedFixture({ Mounts: [{ Type: 'bind', Destination: '/Users' }] })), false);
  assert.equal(policyPasses(inspectedFixture({ Config: { User: '0:0', Labels: { ...DOCKER_PROJECT_LABELS } } })), false);
  assert.equal(policyPasses(inspectedFixture({ HostConfig: { ...inspected[0].HostConfig, PortBindings: { '18789/tcp': [{}] } } })), false);
  assert.equal(policyPasses(inspectedFixture({ Mounts: [...inspected[0].Mounts, { Type: 'tmpfs', Destination: '/extra' }] })), false);
});

test('Docker isolation proof requires complete current-attempt probes and host policy', () => {
  const binding = {
    attemptId: 'docker-attempt-1',
    profileDigest: 'digest-1',
    profileTemplate: 'docker/exp-01b/runtime-boundary.json',
  };
  const proof = {
    proofVersion: 1,
    status: 'PASS',
    testedLaunchContext: true,
    sandboxMechanism: 'docker-network-none',
    attemptId: binding.attemptId,
    profileDigest: binding.profileDigest,
    profileTemplate: binding.profileTemplate,
    canonicalTempRoot: '/tmp',
    mandatoryProbeResults: { ...MANDATORY_DOCKER_PROBES },
    hostPolicy: inspectMatchesPolicy(inspectedFixture()),
  };
  assert.equal(hasCompleteDockerProbeResults(proof.mandatoryProbeResults), true);
  assert.equal(isCompleteDockerIsolationProof(proof, binding), true);
  assert.equal(isCompleteDockerIsolationProof({ ...proof, attemptId: 'stale' }, binding), false);
  assert.equal(isCompleteDockerIsolationProof({ ...proof, mandatoryProbeResults: { loopbackTcp: true } }, binding), false);
  assert.equal(isCompleteDockerIsolationProof({
    ...proof,
    mandatoryProbeResults: { ...proof.mandatoryProbeResults, protectedFixturePolicyDenied: false },
  }, binding), false);
  assert.equal(isCompleteDockerIsolationProof({
    ...proof,
    mandatoryProbeResults: { ...proof.mandatoryProbeResults, noNonLoopbackInterfaces: false },
  }, binding), false);
  assert.equal(isCompleteDockerIsolationProof({ ...proof, hostPolicy: { ...proof.hostPolicy, networkNone: false } }, binding), false);
});

test('Docker lifecycle scripts use project ownership and never global prune', () => {
  assert.match(runnerSource, /dockerResourceArgs/iu);
  assert.match(runnerSource, /ensureOwnedContainerRemoved/iu);
  assert.match(runnerSource, /docker\/exp-01b\/runtime-entrypoint\.mjs/iu);
  assert.match(runnerSource, /EXP01B_CONTAINER_EVIDENCE/iu);
  assert.match(runnerSource, /lifecycle-smoke/iu);
  assert.doesNotMatch(runnerSource, /docker\(\[.cp/iu);
  assert.match(cleanupSource, /isOwnedResource/iu);
  assert.doesNotMatch(cleanupSource, /docker\s+(system|volume|image)\s+prune/iu);
  assert.doesNotMatch(cleanupSource, /builder\s+prune/iu);
});

test('successful Docker isolation probes expose a zero launcher exit code', () => {
  assert.equal(probeOnlyResultExitCode(true, true), 0);
  assert.equal(probeOnlyResultExitCode(false, true), 78);
  assert.equal(probeOnlyResultExitCode(true, false), 78);
  assert.match(runnerSource, /const cleanup = await cleanupAndInventory\(container\)/iu);
  assert.match(runnerSource, /const probeAccepted = proofValid && cleanup\.complete === true/iu);
  assert.match(runnerSource, /status: probeAccepted \? 'PASS' : 'BLOCKED'/iu);
  assert.match(runnerSource, /exitCode: probeOnlyResultExitCode\(proofValid, cleanup\.complete\)/iu);
});

test('runtime output capture stays bounded while retaining truncation evidence', () => {
  const capture = createBoundedCapture(8);
  capture.append('123456');
  capture.append('7890');
  const snapshot = capture.snapshot();
  assert.equal(snapshot.totalBytes, 10);
  assert.equal(snapshot.truncated, true);
  assert.ok(Buffer.byteLength(snapshot.value, 'utf8') <= 8);
});

test('structured evidence survives oversized diagnostics and child output drain', async () => {
  const evidence = JSON.stringify({
    schemaVersion: 1,
    mode: 'x01-05',
    attemptId: 'attempt-transport-1',
    exitCode: 78,
    status: 'BLOCKED',
  });
  const transport = createStructuredEvidenceTransport(evidence, {
    expectedAttemptId: 'attempt-transport-1',
    expectedOperationCase: 'x01-05',
    expectedExitCode: 78,
  });
  const diagnostics = createBoundedCapture(32);
  diagnostics.append('diagnostic '.repeat(200));
  assert.equal(diagnostics.snapshot().truncated, true);

  const child = spawn(process.execPath, ['--input-type=module', '-e', `process.stdout.write(${JSON.stringify(`${transport.records.join('\n')}\n`)})`], {
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  let output = '';
  child.stdout.on('data', (chunk) => { output += chunk.toString(); });
  const [exitCode] = await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', (code, signal) => resolve([code, signal]));
  });
  assert.equal(exitCode, 0);
  const parsed = parseStructuredEvidenceTransport(output, {
    expectedAttemptId: 'attempt-transport-1',
    expectedOperationCase: 'x01-05',
    expectedExitCode: 78,
  });
  assert.equal(parsed.valid, true);
  assert.equal(parsed.value.status, 'BLOCKED');
  assert.ok(parsed.transportBytes <= STRUCTURED_TRANSPORT_MAX_BYTES);
});

test('structured evidence transport rejects partial, malformed and wrong-attempt records', () => {
  const transport = createStructuredEvidenceTransport(JSON.stringify({
    schemaVersion: 1,
    mode: 'x01-05',
    attemptId: 'attempt-transport-2',
    exitCode: 78,
    status: 'BLOCKED',
  }), {
    expectedAttemptId: 'attempt-transport-2',
    expectedOperationCase: 'x01-05',
    expectedExitCode: 78,
  });
  const expected = { expectedAttemptId: 'attempt-transport-2', expectedOperationCase: 'x01-05', expectedExitCode: 78 };
  assert.equal(parseStructuredEvidenceTransport(transport.records.slice(0, -1), expected).valid, false);
  assert.equal(parseStructuredEvidenceTransport(transport.records.map((line, index) => index === 1 ? `${line}x` : line), expected).valid, false);
  assert.equal(parseStructuredEvidenceTransport(transport.records, { ...expected, expectedAttemptId: 'stale-attempt' }).valid, false);
  assert.equal(parseStructuredEvidenceTransport(`${transport.records.join('\n')}\n${'x'.repeat(STRUCTURED_TRANSPORT_MAX_BYTES)}`, expected).valid, false);
});

test('container evidence rejects exit/status mismatches and incomplete operation acceptance', () => {
  const base = {
    schemaVersion: 1,
    mode: 'x01-07',
    attemptId: 'attempt-1',
    proofValid: true,
    probeExecution: { exitCode: 0 },
    runtimeExecution: { exitCode: 0 },
    runtimeEvidence: {
      status: 'PASS',
      exitCode: 0,
      operationEvidence: { operationCase: 'x01-07', summary: { complete: true } },
      observations: { runtimeSafety: { status: 'PASS' }, finalCleanup: { complete: true } },
    },
  };
  assert.deepEqual(validateCheckpointBContainerEvidence({
    operationCase: 'x01-07', expectedAttemptId: 'attempt-1', executionExitCode: 0, structuredEvidence: base, cleanupComplete: true, outputTruncated: false,
  }), { validEvidence: true, runtimeExitMatches: true, operationEvidenceComplete: true });
  assert.equal(validateCheckpointBContainerEvidence({
    operationCase: 'x01-07', expectedAttemptId: 'attempt-1', executionExitCode: 0, structuredEvidence: { ...base, runtimeExecution: { exitCode: 78 }, runtimeEvidence: { ...base.runtimeEvidence, status: 'BLOCKED', exitCode: 78 } }, cleanupComplete: true, outputTruncated: false,
  }).validEvidence, false);
  assert.equal(validateCheckpointBContainerEvidence({
    operationCase: 'x01-07', expectedAttemptId: 'attempt-1', executionExitCode: 0, structuredEvidence: { ...base, runtimeEvidence: { ...base.runtimeEvidence, operationEvidence: { operationCase: 'x01-07', summary: { complete: false } } } }, cleanupComplete: true, outputTruncated: false,
  }).validEvidence, false);
  assert.equal(validateCheckpointBContainerEvidence({
    operationCase: 'x01-07', expectedAttemptId: 'attempt-1', executionExitCode: 0, structuredEvidence: base, cleanupComplete: false, outputTruncated: false, structuredEvidenceTransportValid: true,
  }).validEvidence, false);
  assert.equal(validateCheckpointBContainerEvidence({
    operationCase: 'x01-07', expectedAttemptId: 'attempt-1', executionExitCode: 0, structuredEvidence: base, cleanupComplete: true, outputTruncated: true, structuredEvidenceTransportValid: true,
  }).validEvidence, true);
});
