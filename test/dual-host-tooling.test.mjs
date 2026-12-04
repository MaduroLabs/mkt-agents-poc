import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { evaluate as evaluateReadiness, verifiedDimension } from '../scripts/dual-host/check-readiness.mjs';

const root = path.resolve(import.meta.dirname, '..');
const tools = path.join(root, 'scripts/dual-host');
const node = process.execPath;

function digest(value) { return createHash('sha256').update(value).digest('hex'); }
function run(file, args = []) {
  return spawnSync(file, args, { cwd: root, encoding: 'utf8' });
}
function hostRole() {
  if (process.platform === 'darwin' && process.arch === 'arm64') return 'mac-arm64';
  if (process.platform === 'linux' && process.arch === 'x64') return 'ubuntu-x64';
  return null;
}

function writeBundle(bundle, role, mutate = () => {}) {
  mkdirSync(path.join(bundle, 'payload'), { recursive: true });
  const target = role === 'mac-arm64' ? { hostRole: role, os: 'darwin', cpu: 'arm64', libc: null } : { hostRole: role, os: 'linux', cpu: 'x64', libc: 'glibc' };
  const packages = Array.from({ length: 454 }, (_, index) => ({ locator: `synthetic-${index}@1.0.0`, resolution: { integrity: 'sha512-synthetic' }, platform: { matchesTarget: true, constrained: false } }));
  const payloadEntries = packages.map((entry, index) => {
    const payload = Buffer.from(`synthetic package bytes ${index}\n`);
    const relative = `store-file-${index}`;
    writeFileSync(path.join(bundle, 'payload', relative), payload);
    return { path: relative, bytes: payload.length, sha256: digest(payload) };
  });
  const requiredLocators = packages.map((entry) => entry.locator);
  const manifest = {
    schemaVersion: 2,
    recordType: 'EXP-01B-offline-dependency-bundle-preparation',
    status: 'STAGED_OFFLINE_CACHE',
    sourceCommit: '1'.repeat(40),
    branch: 'poc/exp-01',
    parser: { name: 'PyYAML', version: '5.4.1', api: 'yaml.safe_load_all' },
    toolchainAssumptions: { node: '24.22.3', pnpm: '12.16.1' },
    sourceFiles: { packageJson: { sha256: '2'.repeat(64) }, lockfile: { sha256: '3'.repeat(64) } },
    sourceRevision: { repositoryCommit: '1'.repeat(40), tooling: { path: 'scripts/dual-host/generate-offline-dependency-manifest.py', sha256: '4'.repeat(64) } },
    platformSelection: { target, packageIntegrity: { status: 'PASS' } },
    provenance: { credentialsIncluded: false, artifactProvenance: 'VERIFIED' },
    platformSelection: { target, packageIntegrity: { status: 'PASS' }, targetArtifactInventory: { status: 'LOCKFILE_DERIVED', requiredLocators, requiredCount: requiredLocators.length, optionalLocators: [], optionalCount: 0, platformSpecificLocators: [], platformSpecificCount: 0, excludedLocators: [], excludedCount: 0 } },
    lockfile: { documentCount: 2, packageCount: 454, snapshotCount: 454, importerCount: 2, packages, snapshots: packages.map((entry) => ({ locator: entry.locator })), importers: [{}, {}] },
    bundle: { created: true, payloadEntries },
  };
  mutate(manifest);
  const artifact = { schemaVersion: 1, status: 'VERIFIED', entries: packages.map((entry, index) => ({ locator: entry.locator, path: payloadEntries[index].path, bytes: payloadEntries[index].bytes, sha256: payloadEntries[index].sha256, integrity: 'sha512-synthetic' })) };
  writeFileSync(path.join(bundle, 'bundle-manifest.json'), `${JSON.stringify(manifest)}\n`);
  writeFileSync(path.join(bundle, 'payload-index.json'), `${JSON.stringify({ schemaVersion: 1, files: manifest.bundle.payloadEntries })}\n`);
  writeFileSync(path.join(bundle, 'provenance.json'), `${JSON.stringify({ credentialsIncluded: false, artifactProvenance: 'VERIFIED' })}\n`);
  writeFileSync(path.join(bundle, 'artifact-index.json'), `${JSON.stringify(artifact)}\n`);
  const names = ['bundle-manifest.json', 'payload-index.json', 'provenance.json', 'artifact-index.json'];
  writeFileSync(path.join(bundle, 'SHA256SUMS'), `${names.map((name) => `${digest(readFileSync(path.join(bundle, name)))}  ${name}`).join('\n')}\n`);
}

test('all promoted tools pass dependency-free self-tests', () => {
  const cases = [
    ['python3', [path.join(tools, 'generate-offline-dependency-manifest.py'), '--self-test']],
    [node, [path.join(tools, 'create-offline-dependency-bundle.mjs'), '--self-test']],
    [node, [path.join(tools, 'verify-import-offline-dependency-bundle.mjs'), '--self-test']],
    ['bash', [path.join(tools, 'hydrate-offline-dependencies-gated.sh'), '--self-test']],
    [node, [path.join(tools, 'check-readiness.mjs'), '--self-test']],
  ];
  for (const [file, args] of cases) {
    const result = run(file, args);
    assert.equal(result.status, 0, `${file}\n${result.stdout}\n${result.stderr}`);
  }
});

test('bundle verifier accepts a bound synthetic payload', () => {
  const role = hostRole();
  assert.ok(role, 'test host must be native macOS ARM64 or Ubuntu x86-64');
  const temp = mkdtempSync(path.join(os.tmpdir(), 'mkt-dual-host-tooling-'));
  try {
    const bundle = path.join(temp, 'bundle');
    mkdirSync(bundle);
    writeBundle(bundle, role);
    const result = run(node, [path.join(tools, 'verify-import-offline-dependency-bundle.mjs'), '--manifest', path.join(bundle, 'bundle-manifest.json'), '--payload', path.join(bundle, 'payload'), '--host-role', role]);
    assert.equal(result.status, 0, result.error?.message || result.stderr || result.signal || 'child verifier failed');
  } finally { rmSync(temp, { recursive: true, force: true }); }
});

test('missing artifacts, corrupted checksums and incompatible platforms fail closed', () => {
  const role = hostRole();
  assert.ok(role);
  const temp = mkdtempSync(path.join(os.tmpdir(), 'mkt-dual-host-negative-'));
  try {
    const missing = path.join(temp, 'missing'); mkdirSync(missing); writeBundle(missing, role); rmSync(path.join(missing, 'artifact-index.json'));
    const missingResult = run(node, [path.join(tools, 'verify-import-offline-dependency-bundle.mjs'), '--manifest', path.join(missing, 'bundle-manifest.json'), '--payload', path.join(missing, 'payload'), '--host-role', role]);
    assert.notEqual(missingResult.status, 0);

    const corrupt = path.join(temp, 'corrupt'); mkdirSync(corrupt); writeBundle(corrupt, role); writeFileSync(path.join(corrupt, 'payload/store-file-0'), 'corrupted');
    const corruptResult = run(node, [path.join(tools, 'verify-import-offline-dependency-bundle.mjs'), '--manifest', path.join(corrupt, 'bundle-manifest.json'), '--payload', path.join(corrupt, 'payload'), '--host-role', role]);
    assert.notEqual(corruptResult.status, 0);

    const incompatible = path.join(temp, 'incompatible'); mkdirSync(incompatible); writeBundle(incompatible, role, (manifest) => { manifest.platformSelection.target = role === 'mac-arm64' ? { hostRole: 'ubuntu-x64', os: 'linux', cpu: 'x64', libc: 'glibc' } : { hostRole: 'mac-arm64', os: 'darwin', cpu: 'arm64', libc: null }; });
    const incompatibleResult = run(node, [path.join(tools, 'verify-import-offline-dependency-bundle.mjs'), '--manifest', path.join(incompatible, 'bundle-manifest.json'), '--payload', path.join(incompatible, 'payload'), '--host-role', role]);
    assert.notEqual(incompatibleResult.status, 0);
  } finally { rmSync(temp, { recursive: true, force: true }); }
});

test('partial artifact index fails closed even when every indexed artifact is valid', () => {
  const role = hostRole();
  assert.ok(role);
  const temp = mkdtempSync(path.join(os.tmpdir(), 'mkt-dual-host-coverage-'));
  try {
    const bundle = path.join(temp, 'partial'); mkdirSync(bundle); writeBundle(bundle, role);
    const artifact = JSON.parse(readFileSync(path.join(bundle, 'artifact-index.json'), 'utf8'));
    artifact.entries.pop();
    writeFileSync(path.join(bundle, 'artifact-index.json'), `${JSON.stringify(artifact)}\n`);
    const names = ['bundle-manifest.json', 'payload-index.json', 'provenance.json', 'artifact-index.json'];
    writeFileSync(path.join(bundle, 'SHA256SUMS'), `${names.map((name) => `${digest(readFileSync(path.join(bundle, name)))}  ${name}`).join('\n')}\n`);
    const result = run(node, [path.join(tools, 'verify-import-offline-dependency-bundle.mjs'), '--manifest', path.join(bundle, 'bundle-manifest.json'), '--payload', path.join(bundle, 'payload'), '--host-role', role]);
    assert.notEqual(result.status, 0);
    assert.match(`${result.stdout}${result.stderr}`, /target graph|every target-required/u);
  } finally { rmSync(temp, { recursive: true, force: true }); }
});

test('mismatched lockfile binding cannot produce readiness', () => {
  const temp = mkdtempSync(path.join(os.tmpdir(), 'mkt-dual-host-binding-'));
  try {
    const manifest = path.join(temp, 'manifest.json');
    writeFileSync(manifest, JSON.stringify({ sourceCommit: '0'.repeat(40), sourceFiles: { packageJson: { sha256: '0'.repeat(64) }, lockfile: { sha256: 'f'.repeat(64) } }, platformSelection: { target: { hostRole: hostRole() } } }));
    const output = path.join(temp, 'readiness.json');
    const result = run(node, [path.join(tools, 'check-readiness.mjs'), '--repo-root', root, '--manifest', manifest, '--output', output]);
    assert.equal(result.status, 2);
    assert.equal(JSON.parse(readFileSync(output, 'utf8')).manifest.bound, false);
  } finally { rmSync(temp, { recursive: true, force: true }); }
});

test('readiness does not promote supplied READY labels without positive proof', () => {
  const role = hostRole();
  assert.ok(role);
  const temp = mkdtempSync(path.join(os.tmpdir(), 'mkt-dual-host-forged-readiness-'));
  try {
    const headRef = readFileSync(path.join(root, '.git/HEAD'), 'utf8').trim();
    const head = readFileSync(path.join(root, '.git', headRef.slice('ref: '.length)), 'utf8').trim();
    const remoteHead = readFileSync(path.join(root, '.git/refs/remotes/origin/poc/exp-01'), 'utf8').trim();
    const packageJsonSha256 = digest(readFileSync(path.join(root, 'package.json')));
    const lockfileSha256 = digest(readFileSync(path.join(root, 'pnpm-lock.yaml')));
    const toolingSha256 = digest(readFileSync(path.join(root, 'scripts/dual-host/check-readiness.mjs')));
    const manifest = path.join(temp, 'manifest.json');
    writeFileSync(manifest, JSON.stringify({ sourceCommit: head, sourceRevision: { repositoryCommit: head, tooling: { path: 'scripts/dual-host/check-readiness.mjs', sha256: toolingSha256 } }, sourceFiles: { packageJson: { sha256: packageJsonSha256 }, lockfile: { sha256: lockfileSha256 } }, platformSelection: { target: { hostRole: role } } }));
    const evidence = path.join(temp, 'evidence.json');
    const ready = { status: 'READY', reason: 'user supplied label' };
    writeFileSync(evidence, JSON.stringify({
      recordType: 'dual-host-operational-readiness-evidence',
      host: { role, platform: process.platform, architecture: process.arch, nodeVersion: process.version, nodeArchitecture: process.arch, pnpmVersion: '12.16.1' },
      repository: { branch: 'poc/exp-01', head, remoteHead, clean: false, packageJsonSha256, lockfileSha256 },
      sourceCommit: head, packageJsonSha256, lockfileSha256, toolingSha256,
      dimensions: { dependencyInstallation: ready, build: ready, fullDeterministicTests: ready, qualifiedRuntimeEnvironment: ready },
    }));
    const observed = evaluateReadiness({ repoRoot: root, manifestPath: manifest, evidencePath: evidence });
    assert.equal(observed.dimensions.dependencyInstallation.status, 'PENDING');
    assert.equal(observed.dimensions.build.status, 'PENDING');
    assert.equal(observed.dimensions.fullDeterministicTests.status, 'PENDING');
    assert.equal(observed.dimensions.qualifiedRuntimeEnvironment.status, 'PENDING');
  } finally { rmSync(temp, { recursive: true, force: true }); }
});

test('populated generic dimension claims remain pending without an approved producer', () => {
  const genericProof = {
    status: 'PASS',
    hostRole: 'ubuntu-x64',
    sourceCommit: 'a'.repeat(40),
    packageJsonSha256: 'b'.repeat(64),
    lockfileSha256: 'c'.repeat(64),
    exitCode: 0,
    command: 'synthetic-check',
    positiveControls: ['synthetic-positive-control'],
    evidenceFiles: [{ path: 'package.json', sha256: 'd'.repeat(64) }],
    installedTreeVerified: true,
    offlineInstallVerified: true,
    installedTreePath: 'node_modules',
    isolationVerified: true,
    cleanupVerified: true,
  };
  for (const name of ['dependencyInstallation', 'build', 'fullDeterministicTests', 'qualifiedRuntimeEnvironment']) {
    const observed = verifiedDimension(name, { status: 'READY', reason: 'synthetic populated claim', evidence: genericProof });
    assert.equal(observed.status, 'PENDING');
    assert.match(observed.reason, /no approved producer and verifier/u);
  }
});
