import { promises as fs } from 'node:fs';
import path from 'node:path';

const repoRoot = process.cwd();
const attemptId = process.env.EXP01B_ATTEMPT_ID ?? null;
const operationCase = process.env.EXP01B_OPERATION_CASE ?? 'x01-05';
const runPath = process.env.EXP01B_EVIDENCE_RUN ?? 'docker/transport-smoke';
const fixtureMode = process.env.EXP01B_EVIDENCE_FIXTURE ?? 'success';
const failed = fixtureMode === 'failure';
const exitCode = failed ? 78 : 0;
const result = {
  schemaVersion: 1,
  mode: operationCase,
  attemptId,
  exitCode,
  status: failed ? 'BLOCKED' : 'PASS',
  fixture: {
    mode: fixtureMode,
    gatewayStarted: false,
    providerRequests: 0,
  },
};
const target = path.join(repoRoot, 'evidence', 'EXP-01', runPath, 'runtime-result.json');
await fs.mkdir(path.dirname(target), { recursive: true, mode: 0o700 });
await fs.writeFile(target, `${JSON.stringify(result, null, 2)}\n`, { mode: 0o600 });

// This intentionally exceeds the ordinary diagnostic capture limit. It is
// diagnostic-only; the structured result is validated independently.
process.stdout.write('fixture-oversized-fragment-'.repeat(5_000));
process.stdout.write('EXP01B_RUNTIME_RESULT_BEGIN forged-diagnostic-fragment\n');
process.stderr.write(`fixture-${fixtureMode}-diagnostic\n`.repeat(8_000));
process.exitCode = exitCode;
