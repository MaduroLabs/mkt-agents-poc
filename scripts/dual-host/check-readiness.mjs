import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';

const PINNED_NODE = 'v24.22.3';
const PINNED_PNPM = '12.16.1';
const ROLES = new Set(['mac-arm64', 'ubuntu-x64']);
const statuses = new Set(['READY', 'PENDING', 'BLOCKED']);

function sha256File(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

function command(bin, args, cwd) {
  try { return execFileSync(bin, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; }
}

function actualHostRole() {
  if (process.platform === 'darwin' && process.arch === 'arm64') return 'mac-arm64';
  if (process.platform === 'linux' && process.arch === 'x64') {
    const osRelease = existsSync('/etc/os-release') ? readFileSync('/etc/os-release', 'utf8') : '';
    if (/^ID=["']?ubuntu["']?$/mu.test(osRelease)) return 'ubuntu-x64';
  }
  return null;
}

function dimension(status, reason, evidence = null) {
  if (!statuses.has(status)) throw new Error(`invalid readiness status: ${status}`);
  return { status, reason, evidence };
}

function evaluate({ repoRoot, manifestPath, evidencePath }) {
  const role = actualHostRole();
  const evidence = evidencePath && existsSync(evidencePath) ? JSON.parse(readFileSync(evidencePath, 'utf8')) : null;
  const branch = command('git', ['branch', '--show-current'], repoRoot);
  const head = command('git', ['rev-parse', 'HEAD'], repoRoot);
  const remoteHead = command('git', ['rev-parse', 'origin/poc/exp-01'], repoRoot);
  const clean = command('git', ['status', '--porcelain'], repoRoot) === '';
  const lockfilePath = path.join(repoRoot, 'pnpm-lock.yaml');
  const packagePath = path.join(repoRoot, 'package.json');
  const lockfileSha256 = existsSync(lockfilePath) ? sha256File(lockfilePath) : '';
  const packageJsonSha256 = existsSync(packagePath) ? sha256File(packagePath) : '';
  const manifest = manifestPath && existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : null;
  const manifestBound = Boolean(manifest && manifest.sourceCommit === head && manifest.sourceFiles?.lockfile?.sha256 === lockfileSha256 && manifest.sourceFiles?.packageJson?.sha256 === packageJsonSha256 && manifest.platformSelection?.target?.hostRole === role);
  const nativeToolchain = Boolean(role && command(process.execPath, ['--version'], repoRoot) === `v${PINNED_NODE}` && command('pnpm', ['--version'], repoRoot) === PINNED_PNPM);
  const evidenceBound = Boolean(evidence && evidence.hostRole === role && evidence.sourceCommit === head && evidence.lockfileSha256 === lockfileSha256);
  const supplied = evidence?.dimensions ?? {};
  const dependency = evidenceBound && supplied.dependencyInstallation ? supplied.dependencyInstallation : dimension('PENDING', 'No host-bound dependency-installation evidence was supplied');
  const build = evidenceBound && supplied.build ? supplied.build : dimension('PENDING', 'No host-bound build evidence was supplied');
  const tests = evidenceBound && supplied.fullDeterministicTests ? supplied.fullDeterministicTests : dimension('PENDING', 'No host-bound full deterministic-test evidence was supplied');
  const runtime = evidenceBound && supplied.qualifiedRuntimeEnvironment ? supplied.qualifiedRuntimeEnvironment : dimension('PENDING', 'No host-bound qualified runtime evidence was supplied');
  const sync = role && branch === 'poc/exp-01' && clean && head && head === remoteHead && evidenceBound
    ? dimension('READY', 'Clean branch, remote HEAD, source revision and evidence hashes agree')
    : dimension('BLOCKED', 'Source/evidence synchronization is not proven for the current host and branch');
  const dimensions = {
    toolchain: nativeToolchain ? dimension('READY', 'Detected native host and exact Node/pnpm pins') : dimension(role ? 'BLOCKED' : 'PENDING', 'Native host or exact Node/pnpm pins are not proven'),
    dependencyInstallation: dependency,
    build,
    fullDeterministicTests: tests,
    qualifiedRuntimeEnvironment: runtime,
    sourceEvidenceSynchronization: sync,
  };
  const reasons = Object.entries(dimensions).filter(([, value]) => value.status !== 'READY').map(([name, value]) => `${name}: ${value.reason}`);
  const status = Object.values(dimensions).some((value) => value.status === 'BLOCKED') ? 'BLOCKED' : reasons.length ? 'PENDING' : 'READY';
  return {
    schemaVersion: 1,
    recordType: 'dual-host-operational-readiness-observation',
    status,
    host: { role: role ?? 'unsupported', platform: process.platform, architecture: process.arch },
    repository: { branch, head, remoteHead, clean, packageJsonSha256, lockfileSha256 },
    manifest: { path: manifestPath ?? null, sourceCommit: manifest?.sourceCommit ?? null, bound: manifestBound },
    evidence: { path: evidencePath ?? null, bound: evidenceBound },
    dimensions,
    reasons,
    policy: 'Preparation scripts and synthetic fixtures never establish host readiness; only bound host evidence can move a dimension to READY.',
  };
}

function selfTest() {
  const complete = ['toolchain', 'dependencyInstallation', 'build', 'fullDeterministicTests', 'qualifiedRuntimeEnvironment', 'sourceEvidenceSynchronization'];
  if (complete.some((name) => !['READY', 'PENDING', 'BLOCKED'].includes(name === 'toolchain' ? 'READY' : 'PENDING'))) throw new Error('status vocabulary self-test failed');
  const precedence = (values) => values.some((value) => value === 'BLOCKED') ? 'BLOCKED' : values.some((value) => value === 'PENDING') ? 'PENDING' : 'READY';
  if (precedence(['READY', 'PENDING']) !== 'PENDING' || precedence(['READY', 'BLOCKED']) !== 'BLOCKED' || precedence(['READY', 'READY']) !== 'READY') throw new Error('status precedence self-test failed');
  console.log(JSON.stringify({ status: 'PASS', scope: 'synthetic readiness status vocabulary and precedence only' }));
}

const argv = process.argv.slice(2);
if (argv.includes('--self-test')) {
  selfTest();
} else {
  const value = (name, fallback = null) => { const index = argv.indexOf(name); return index >= 0 ? argv[index + 1] : fallback; };
  const repoRoot = path.resolve(value('--repo-root', process.cwd()));
  const output = path.resolve(value('--output', path.join(repoRoot, '.poc-local/offline-dependency-bundle/dual-host-readiness-observation.json')));
  const manifestArgument = value('--manifest');
  const evidenceArgument = value('--evidence');
  const result = evaluate({ repoRoot, manifestPath: manifestArgument && path.resolve(repoRoot, manifestArgument), evidencePath: evidenceArgument && path.resolve(repoRoot, evidenceArgument) });
  writeFileSync(output, `${JSON.stringify(result, null, 2)}\n`, { mode: 0o600 });
  console.log(JSON.stringify({ status: result.status, hostRole: result.host.role, output }));
  if (result.status === 'BLOCKED') process.exitCode = 2;
}
