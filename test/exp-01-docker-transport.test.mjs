import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const repoRoot = path.resolve(import.meta.dirname, '..');

test('Docker evidence transport smoke covers writer, entrypoint, collector and parser', { skip: process.env.EXP01B_RUN_DOCKER_TRANSPORT_E2E !== '1' }, async () => {
  const child = spawn(process.execPath, ['scripts/run-exp-01b-docker.mjs', '--transport-smoke'], {
    cwd: repoRoot,
    env: { ...process.env, EXP01B_AUTHORIZED: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stdout = '';
  let stderr = '';
  child.stdout.on('data', (chunk) => { stdout += chunk.toString(); });
  child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
  const [exitCode] = await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('close', (code, signal) => resolve([code, signal]));
  });
  assert.equal(exitCode, 0, stderr || stdout);
  const summary = JSON.parse(stdout);
  assert.equal(summary.status, 'PASS');
  assert.ok(summary.evidencePath);
  const evidence = JSON.parse(await fs.readFile(summary.evidencePath, 'utf8'));
  assert.equal(evidence.gatewayExecuted, false);
  assert.equal(evidence.inferenceExecuted, false);
  for (const fixture of [evidence.fixtures.success, evidence.fixtures.failure]) {
    assert.equal(fixture.status, 'PASS');
    assert.equal(fixture.execution.outputDrainComplete, true);
    assert.equal(fixture.execution.diagnosticOutputTruncated, true);
    assert.equal(fixture.execution.diagnosticStdoutRemainderTruncated, true);
    assert.equal(fixture.execution.structuredEvidenceTransportTruncated, false);
    assert.equal(fixture.structuredTransport.valid, true);
    assert.equal(fixture.containerEvidence.runtimeResultGenerated, true);
    assert.equal(fixture.cleanup.complete, true);
    assert.equal(fixture.structuredEvidence.fixture.gatewayStarted, false);
  }
});
