import assert from 'node:assert/strict';
import test from 'node:test';
import { EXPECTED_BASELINE, validateBaseline } from '../scripts/check-knowledge.mjs';

test('approved P0 plan and eight knowledge inputs remain byte-for-byte unchanged', async () => {
  const result = await validateBaseline();

  assert.equal(result.ok, true, result.errors.join('\n'));
  assert.equal(Object.keys(result.actual).length, 9);
  assert.deepEqual(result.actual, EXPECTED_BASELINE);
});
