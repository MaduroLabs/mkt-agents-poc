import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';
import { test } from 'node:test';
import {
  acquireExecutionLock,
  isValidLifecycleEvidence,
  parseJsonLines,
  parseStructuredEvidence,
} from '../scripts/run-exp-01b-docker.mjs';

const execFileAsync = promisify(execFile);
const repoRoot = path.resolve(import.meta.dirname, '..');

test('bounded Docker lifecycle smoke proves current-attempt evidence and cleanup', { skip: process.env.EXP01B_RUN_LIFECYCLE_SMOKE !== '1' }, async () => {
  const result = await execFileAsync(process.execPath, ['scripts/run-exp-01b-docker.mjs', '--lifecycle-smoke'], {
    cwd: repoRoot,
    env: { ...process.env, EXP01B_AUTHORIZED: '1' },
    timeout: 120_000,
    maxBuffer: 2 * 1024 * 1024,
  });
  const evidenceMatch = result.stdout.match(/"evidencePath":\s*"([^"]+)"/u);
  assert.ok(evidenceMatch, `launcher did not report evidence path:\n${result.stdout}`);
  const evidence = JSON.parse(await fs.readFile(evidenceMatch[1], 'utf8'));
  assert.equal(evidence.status, 'PASS');
  assert.equal(evidence.gatewayExecuted, false);
  assert.equal(evidence.inferenceExecuted, false);
  assert.equal(evidence.validEvidence, true);
  assert.equal(evidence.cleanup.complete, true);
  assert.equal(evidence.cleanup.inventory.containers.length, 0);
  assert.equal(evidence.cleanup.inventory.volumes.length, 0);

  let failure;
  try {
    await execFileAsync(process.execPath, ['scripts/run-exp-01b-docker.mjs', '--lifecycle-failure'], {
      cwd: repoRoot,
      env: { ...process.env, EXP01B_AUTHORIZED: '1' },
      timeout: 120_000,
      maxBuffer: 2 * 1024 * 1024,
    });
  } catch (error) {
    failure = error;
  }
  assert.equal(failure?.code, 78);
  const failureEvidenceMatch = failure?.stdout.match(/"evidencePath":\s*"([^"]+)"/u);
  assert.ok(failureEvidenceMatch, `failing launcher did not report evidence path:\n${failure?.stdout}`);
  const failureEvidence = JSON.parse(await fs.readFile(failureEvidenceMatch[1], 'utf8'));
  assert.equal(failureEvidence.status, 'BLOCKED');
  assert.equal(failureEvidence.execution.exitCode, 23);
  assert.equal(failureEvidence.cleanup.complete, true);
  assert.equal(failureEvidence.gatewayExecuted, false);
});

test('malformed, missing or truncated lifecycle evidence fails closed', () => {
  assert.equal(parseStructuredEvidence(''), null);
  assert.equal(parseStructuredEvidence('EXP01B_CONTAINER_EVIDENCE {not-json}'), null);
  assert.equal(parseJsonLines('{not-json}', 'containers').ok, false);
  assert.equal(isValidLifecycleEvidence(null, 'attempt'), false);
  assert.equal(isValidLifecycleEvidence({ schemaVersion: 1, mode: 'lifecycle-smoke', status: 'PASS' }, 'attempt'), false);
});

test('Docker execution lock is exclusive and releaseable', async () => {
  const release = await acquireExecutionLock(`unit-${Date.now()}`);
  try {
    await assert.rejects(acquireExecutionLock(`unit-contender-${Date.now()}`), /concurrent Docker execution/iu);
  } finally {
    await release();
  }
});
