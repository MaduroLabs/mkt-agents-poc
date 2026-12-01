import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import { execFile } from 'node:child_process';
import path from 'node:path';
import { promisify } from 'node:util';
import { test } from 'node:test';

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
});
