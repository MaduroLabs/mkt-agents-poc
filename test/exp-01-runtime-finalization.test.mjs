import assert from 'node:assert/strict';
import { test } from 'node:test';
import { finalizeCheckpointBResult } from '../experiments/exp-01/runtime-finalization.mjs';

const safe = { startupAcceptance: true, finalCleanup: true, eventEvidence: { count: 2, overflow: false }, providerCapNotExceeded: true };

test('finalization preserves PASS after successful startup and cleanup', () => {
  assert.deepEqual(finalizeCheckpointBResult(safe), {
    status: 'PASS',
    exitCode: 0,
    safetyComplete: true,
    operationEvidenceComplete: true,
    finalizationComplete: true,
    eventEvidenceBounded: true,
    providerCapNotExceeded: true,
  });
});

test('finalization emits bounded evidence after early startup failure', () => {
  const result = finalizeCheckpointBResult({ ...safe, startupAcceptance: false });
  assert.equal(result.status, 'BLOCKED');
  assert.equal(result.exitCode, 78);
  assert.equal(result.finalizationComplete, true);
});

test('finalization cannot turn event timeout or overflow into PASS', () => {
  const result = finalizeCheckpointBResult({ ...safe, eventEvidence: { count: 256, overflow: true } });
  assert.equal(result.status, 'BLOCKED');
  assert.equal(result.exitCode, 78);
  assert.equal(result.eventEvidenceBounded, false);
});

test('finalization preserves operation failure after otherwise safe cleanup', () => {
  const result = finalizeCheckpointBResult({ ...safe, operationStatus: 'FAIL' });
  assert.equal(result.status, 'FAIL');
  assert.equal(result.exitCode, 78);
  assert.equal(result.safetyComplete, true);
});

test('selected operation without operation evidence cannot finalize as PASS', () => {
  const result = finalizeCheckpointBResult({
    ...safe,
    operationSelected: true,
    operationEvidencePresent: false,
  });
  assert.equal(result.status, 'BLOCKED');
  assert.equal(result.exitCode, 78);
  assert.equal(result.safetyComplete, true);
  assert.equal(result.operationEvidenceComplete, false);
});
