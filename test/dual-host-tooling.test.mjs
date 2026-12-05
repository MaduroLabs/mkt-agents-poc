import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { evaluate as evaluateReadiness, hostRoleFor, verifiedDimension } from '../scripts/dual-host/check-readiness.mjs';
import { assertArchiveBinding, assertCleanTargetCheckout, safeArchivePath, validateTarVerboseListing } from '../scripts/dual-host/verify-linux-amd64-offline-bundle.mjs';

const root = path.resolve(import.meta.dirname, '..');
const tools = path.join(root, 'scripts/dual-host');
const node = process.execPath;

function digest(value) { return createHash('sha256').update(value).digest('hex'); }
function integrity(value) { return `sha512-${createHash('sha512').update(value).digest('base64')}`; }
function run(file, args = [], env = process.env) {
  return spawnSync(file, args, { cwd: root, encoding: 'utf8', env });
}
function hostRole() {
  if (process.platform === 'darwin' && process.arch === 'arm64') return 'mac-arm64';
  if (process.platform === 'linux' && process.arch === 'x64') return 'ubuntu-x64';
  return null;
}

function writeBundle(bundle, role, mutate = () => {}) {
  mkdirSync(path.join(bundle, 'payload'), { recursive: true });
  const target = role === 'mac-arm64' ? { hostRole: role, os: 'darwin', cpu: 'arm64', libc: null } : { hostRole: role, os: 'linux', cpu: 'x64', libc: 'glibc' };
  const packages = Array.from({ length: 454 }, (_, index) => {
    const payload = Buffer.from(`synthetic package bytes ${index}\n`);
    return { locator: `synthetic-${index}@1.0.0`, resolution: { integrity: integrity(payload) }, platform: { matchesTarget: true, constrained: false } };
  });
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
    provenance: { credentialsIncluded: false, artifactProvenance: 'VERIFIED_PACKAGE_ARCHIVES', artifactClass: 'PACKAGE_ARCHIVES' },
    storeCompatibility: { status: 'NOT_VERIFIED', reason: 'synthetic archive-only fixture' },
    platformSelection: { target, packageIntegrity: { status: 'PASS' }, targetArtifactInventory: { status: 'LOCKFILE_DERIVED', requiredLocators, requiredCount: requiredLocators.length, optionalLocators: [], optionalCount: 0, platformSpecificLocators: [], platformSpecificCount: 0, excludedLocators: [], excludedCount: 0 } },
    lockfile: { documentCount: 2, packageCount: 454, snapshotCount: 454, importerCount: 2, packages, snapshots: packages.map((entry) => ({ locator: entry.locator })), importers: [{}, {}] },
    bundle: { created: true, payloadEntries },
  };
  mutate(manifest);
  const artifact = { schemaVersion: 1, recordType: 'EXP-01B-artifact-index', status: 'VERIFIED', artifactSourceKind: 'package-archives', targetHostRole: role, compatibility: { lockfileSha256: '3'.repeat(64) }, entries: packages.map((entry, index) => ({ locator: entry.locator, path: payloadEntries[index].path, bytes: payloadEntries[index].bytes, sha256: payloadEntries[index].sha256, integrity: entry.resolution.integrity })) };
  writeFileSync(path.join(bundle, 'bundle-manifest.json'), `${JSON.stringify(manifest)}\n`);
  writeFileSync(path.join(bundle, 'payload-index.json'), `${JSON.stringify({ schemaVersion: 1, files: manifest.bundle.payloadEntries })}\n`);
  writeFileSync(path.join(bundle, 'provenance.json'), `${JSON.stringify({ credentialsIncluded: false, artifactProvenance: 'VERIFIED_PACKAGE_ARCHIVES', artifactClass: 'PACKAGE_ARCHIVES' })}\n`);
  writeFileSync(path.join(bundle, 'artifact-index.json'), `${JSON.stringify(artifact)}\n`);
  const names = ['bundle-manifest.json', 'payload-index.json', 'provenance.json', 'artifact-index.json'];
  writeFileSync(path.join(bundle, 'SHA256SUMS'), `${names.map((name) => `${digest(readFileSync(path.join(bundle, name)))}  ${name}`).join('\n')}\n`);
}

test('all promoted tools pass dependency-free self-tests', () => {
  const provisioningEnv = { ...process.env, OFFLINE_BUNDLE_CREATE_AUTHORIZED: '1' };
  const cases = [
    ['python3', [path.join(tools, 'generate-offline-dependency-manifest.py'), '--self-test']],
    [node, [path.join(tools, 'create-offline-dependency-bundle.mjs'), '--self-test']],
    [node, [path.join(tools, 'generate-artifact-index.mjs'), '--self-test']],
    [node, [path.join(tools, 'verify-import-offline-dependency-bundle.mjs'), '--self-test']],
    [node, [path.join(tools, 'provision-linux-amd64-offline-bundle.mjs'), '--self-test'], provisioningEnv],
    [node, [path.join(tools, 'verify-linux-amd64-offline-bundle.mjs'), '--self-test']],
    ['bash', [path.join(tools, 'hydrate-offline-dependencies-gated.sh'), '--self-test']],
    [node, [path.join(tools, 'check-readiness.mjs'), '--self-test']],
  ];
  for (const [file, args, env] of cases) {
    const result = run(file, args, env ?? process.env);
    if (file === 'python3' && result.status !== 0 && /PyYAML is unavailable/u.test(`${result.stdout}${result.stderr}`)) continue;
    assert.equal(result.status, 0, `${file}\n${result.stdout}\n${result.stderr}`);
  }
});

test('archive-only or self-declared store status cannot enable hydration', () => {
  const result = run('bash', [path.join(tools, 'hydrate-offline-dependencies-gated.sh'), '--self-test']);
  assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`);
  assert.match(result.stdout, /archive-only or self-declared store status remains blocked/u);
});

test('direct Linux verifier requires authorization and an independent manifest digest', () => {
  const verifier = path.join(tools, 'verify-linux-amd64-offline-bundle.mjs');
  const unauthorizedEnv = { ...process.env };
  delete unauthorizedEnv.OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED;
  const unauthorized = run(node, [verifier], unauthorizedEnv);
  assert.notEqual(unauthorized.status, 0);
  assert.match(`${unauthorized.stdout}${unauthorized.stderr}`, /OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED=1 is required at the direct verifier entrypoint/u);
  const missingDigest = run(node, [verifier, '--network-mode', 'none'], { ...process.env, OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED: '1' });
  assert.notEqual(missingDigest.status, 0);
  assert.match(`${missingDigest.stdout}${missingDigest.stderr}`, /--expected-manifest-sha256 is required/u);
  const temp = mkdtempSync(path.join(os.tmpdir(), 'mkt-dual-host-verifier-git-gate-'));
  try {
    const workspace = path.join(temp, 'workspace');
    const bundle = path.join(temp, 'bundle');
    mkdirSync(workspace);
    mkdirSync(bundle);
    writeFileSync(path.join(workspace, '.poc-offline-hydration-isolated'), '');
    const missingGit = run(node, [verifier, '--expected-manifest-sha256', '0'.repeat(64), '--bundle', bundle, '--workspace', workspace, '--store', path.join(temp, 'store'), '--cache-dir', path.join(temp, 'cache'), '--network-mode', 'none', '--source-commit', '1'.repeat(40)], { ...process.env, OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED: '1' });
    assert.notEqual(missingGit.status, 0);
    assert.match(`${missingGit.stdout}${missingGit.stderr}`, /target workspace Git root/u);
  } finally { rmSync(temp, { recursive: true, force: true }); }
});

test('clean target checkout gate rejects Git failures and tracked or untracked source changes', async () => {
  const temp = mkdtempSync(path.join(os.tmpdir(), 'mkt-dual-host-clean-checkout-'));
  try {
    const workspace = path.join(temp, 'workspace');
    mkdirSync(workspace);
    writeFileSync(path.join(workspace, 'package.json'), '{}\n');
    writeFileSync(path.join(workspace, 'pnpm-lock.yaml'), 'lockfileVersion: 9\n');
    writeFileSync(path.join(workspace, '.poc-offline-hydration-isolated'), '');
    await assert.rejects(() => assertCleanTargetCheckout(workspace, '1'.repeat(40)), /Git root/u);
    execFileSync('git', ['init', '--initial-branch=poc/dual-host-offline-provisioning', workspace], { stdio: 'ignore' });
    execFileSync('git', ['-C', workspace, 'config', 'user.email', 'synthetic@example.invalid'], { stdio: 'ignore' });
    execFileSync('git', ['-C', workspace, 'config', 'user.name', 'Synthetic Evidence'], { stdio: 'ignore' });
    execFileSync('git', ['-C', workspace, 'add', 'package.json', 'pnpm-lock.yaml'], { stdio: 'ignore' });
    execFileSync('git', ['-C', workspace, 'commit', '-m', 'clean target baseline'], { stdio: 'ignore' });
    const head = execFileSync('git', ['-C', workspace, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    assert.equal(await assertCleanTargetCheckout(workspace, head), head);
    writeFileSync(path.join(workspace, 'package.json'), '{"dirty":true}\n');
    await assert.rejects(() => assertCleanTargetCheckout(workspace, head), /uncommitted tracked or untracked source files/u);
    writeFileSync(path.join(workspace, 'package.json'), '{}\n');
    writeFileSync(path.join(workspace, 'untracked-source.mjs'), 'export const dirty = true;\n');
    await assert.rejects(() => assertCleanTargetCheckout(workspace, head), /uncommitted tracked or untracked source files/u);
    rmSync(path.join(workspace, 'untracked-source.mjs'));
    assert.equal(await assertCleanTargetCheckout(workspace, head), head);
  } finally { rmSync(temp, { recursive: true, force: true }); }
});

test('archive validation rejects unsafe types, traversal and duplicate entries before extraction', () => {
  const regular = '-rw-r--r-- 0 10001 10001 1 Dec 5 15:24 v11/file';
  const directory = 'drwxr-xr-x 0 10001 10001 0 Dec 5 15:24 v11/';
  assert.deepEqual(validateTarVerboseListing(`${directory}\n${regular}`, safeArchivePath, 'store'), ['v11', 'v11/file']);
  assert.throws(() => validateTarVerboseListing('lrwxrwxrwx 0 10001 10001 0 Dec 5 15:24 v11/link -> /tmp', safeArchivePath, 'store'), /unsafe tar entry type/u);
  assert.throws(() => validateTarVerboseListing('-rw-r--r-- 0 10001 10001 1 Dec 5 15:24 v11/..\/escape', safeArchivePath, 'store'), /traversal|unexpected root/u);
  assert.throws(() => validateTarVerboseListing(`${regular}\n${regular}`, safeArchivePath, 'store'), /duplicate tar entry/u);
});

test('archive hash and size binding rejects manifest drift', async () => {
  const temp = mkdtempSync(path.join(os.tmpdir(), 'mkt-dual-host-archive-binding-'));
  try {
    const archive = path.join(temp, 'archive.tar');
    const bytes = Buffer.from('archive-bytes\n');
    writeFileSync(archive, bytes);
    await assertArchiveBinding(archive, digest(bytes), bytes.length, 'archive');
    await assert.rejects(() => assertArchiveBinding(archive, digest(Buffer.from('different\n')), bytes.length, 'archive'), /SHA-256/u);
    await assert.rejects(() => assertArchiveBinding(archive, digest(bytes), bytes.length + 1, 'archive'), /size/u);
  } finally { rmSync(temp, { recursive: true, force: true }); }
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

test('public CLI stages, verifies and imports a generated artifact index', () => {
  const role = hostRole();
  assert.ok(role);
  const temp = mkdtempSync(path.join(os.tmpdir(), 'mkt-dual-host-cli-workflow-'));
  try {
    const sourceBundle = path.join(temp, 'source-bundle');
    mkdirSync(sourceBundle);
    writeBundle(sourceBundle, role);
    const manifestPath = path.join(sourceBundle, 'bundle-manifest.json');
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
    const recordsPath = path.join(temp, 'artifact-records.json');
    writeFileSync(recordsPath, JSON.stringify({
      schemaVersion: 1,
      recordType: 'EXP-01B-artifact-source-records',
      artifactSourceKind: 'package-archives',
      targetHostRole: role,
      lockfileSha256: '3'.repeat(64),
      entries: manifest.lockfile.packages.map((entry, index) => ({ locator: entry.locator, path: manifest.bundle.payloadEntries[index].path })),
    }));
    const artifactIndex = path.join(temp, 'artifact-index.json');
    const generated = run(node, [path.join(tools, 'generate-artifact-index.mjs'), '--manifest', manifestPath, '--source', path.join(sourceBundle, 'payload'), '--records', recordsPath, '--output', artifactIndex]);
    assert.equal(generated.status, 0, `${generated.stdout}\n${generated.stderr}`);
    const staged = path.join(temp, 'staged-bundle');
    const authorized = { ...process.env, OFFLINE_BUNDLE_CREATE_AUTHORIZED: '1' };
    const stagedResult = run(node, [path.join(tools, 'create-offline-dependency-bundle.mjs'), '--stage', '--source', path.join(sourceBundle, 'payload'), '--output', staged, '--manifest', manifestPath, '--artifact-index', artifactIndex, '--source-commit', '1'.repeat(40), '--branch', 'poc/exp-01'], authorized);
    assert.equal(stagedResult.status, 0, `${stagedResult.stdout}\n${stagedResult.stderr}`);
    const stagedManifest = JSON.parse(readFileSync(path.join(staged, 'bundle-manifest.json'), 'utf8'));
    assert.equal(stagedManifest.provenance.artifactClass, 'PACKAGE_ARCHIVES');
    assert.equal(stagedManifest.storeCompatibility.status, 'NOT_VERIFIED');
    const imported = path.join(temp, 'imported');
    const importedResult = run(node, [path.join(tools, 'verify-import-offline-dependency-bundle.mjs'), '--manifest', path.join(staged, 'bundle-manifest.json'), '--payload', path.join(staged, 'payload'), '--host-role', role, '--import-to', imported], { ...process.env, OFFLINE_BUNDLE_IMPORT_AUTHORIZED: '1' });
    assert.equal(importedResult.status, 0, `${importedResult.stdout}\n${importedResult.stderr}`);
    assert.match(importedResult.stdout, /"mode": "manifest-and-payload-archive-verification"/u);
    assert.equal(readFileSync(path.join(imported, 'store-file-0'), 'utf8'), 'synthetic package bytes 0\n');
  } finally { rmSync(temp, { recursive: true, force: true }); }
});

test('platform contract is explicit for both native target roles', () => {
  assert.equal(hostRoleFor({ platform: 'darwin', architecture: 'arm64' }), 'mac-arm64');
  assert.equal(hostRoleFor({ platform: 'linux', architecture: 'x64', osRelease: 'ID=ubuntu\n' }), 'ubuntu-x64');
  assert.equal(hostRoleFor({ platform: 'linux', architecture: 'x64', osRelease: 'ID=debian\n' }), null);
  const temp = mkdtempSync(path.join(os.tmpdir(), 'mkt-dual-host-platform-contract-'));
  try {
    for (const role of ['mac-arm64', 'ubuntu-x64']) {
      const bundle = path.join(temp, role);
      mkdirSync(bundle);
      writeBundle(bundle, role);
      const result = run(node, [path.join(tools, 'verify-import-offline-dependency-bundle.mjs'), '--manifest', path.join(bundle, 'bundle-manifest.json'), '--payload', path.join(bundle, 'payload'), '--host-role', role]);
      assert.equal(result.status, 0, `${role}\n${result.stdout}\n${result.stderr}`);
    }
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
    assert.match(`${result.stdout}${result.stderr}`, /target graph|every target-required|generated and VERIFIED/u);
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

test('compatibility hashes without a complete lockfile inventory cannot produce readiness', () => {
  const role = hostRole();
  assert.ok(role);
  const temp = mkdtempSync(path.join(os.tmpdir(), 'mkt-dual-host-inventory-binding-'));
  try {
    const packageJsonSha256 = digest(readFileSync(path.join(root, 'package.json')));
    const lockfileSha256 = digest(readFileSync(path.join(root, 'pnpm-lock.yaml')));
    const manifest = path.join(temp, 'manifest.json');
    writeFileSync(manifest, JSON.stringify({
      schemaVersion: 2,
      recordType: 'EXP-01B-offline-dependency-bundle-preparation',
      parser: { name: 'PyYAML', version: '5.4.1', api: 'yaml.safe_load_all' },
      sourceCommit: 'a'.repeat(40),
      sourceRevision: { repositoryCommit: 'a'.repeat(40), tooling: { sha256: 'b'.repeat(64) } },
      sourceFiles: { packageJson: { sha256: packageJsonSha256 }, lockfile: { sha256: lockfileSha256 } },
      dependencyCompatibility: { packageJsonSha256, lockfileSha256 },
      platformSelection: { target: { hostRole: role }, packageIntegrity: { status: 'PASS' } },
    }));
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
    assert.match(observed.reason, /no approved actual-host evidence producer/u);
  }
});

test('a complete synthetic current-host evidence record remains PENDING without an approved producer', () => {
  const role = hostRoleFor({ platform: process.platform, architecture: process.arch, osRelease: process.platform === 'linux' ? 'ID=ubuntu\n' : '' });
  assert.ok(role, 'test host must be native macOS ARM64 or Ubuntu x86-64');
  const temp = mkdtempSync(path.join(os.tmpdir(), 'mkt-dual-host-positive-readiness-'));
  const previousPath = process.env.PATH;
  try {
    mkdirSync(path.join(temp, '.poc-local'), { recursive: true });
    mkdirSync(path.join(temp, '.poc-local', 'bin'), { recursive: true });
    writeFileSync(path.join(temp, '.poc-local', 'bin', 'pnpm'), '#!/bin/sh\nprintf "12.16.1\\n"\n');
    chmodSync(path.join(temp, '.poc-local', 'bin', 'pnpm'), 0o700);
    process.env.PATH = `${path.join(temp, '.poc-local', 'bin')}${path.delimiter}${previousPath ?? ''}`;
    writeFileSync(path.join(temp, '.gitignore'), '.poc-local/\n');
    writeFileSync(path.join(temp, 'package.json'), '{"packageManager":"pnpm@12.16.1"}\n');
    writeFileSync(path.join(temp, 'pnpm-lock.yaml'), 'lockfileVersion: 9\n');
    writeFileSync(path.join(temp, 'tooling.mjs'), 'export const tooling = true;\n');
    execFileSync('git', ['init', '--initial-branch=poc/exp-01', temp], { stdio: 'ignore' });
    execFileSync('git', ['-C', temp, 'config', 'user.email', 'synthetic@example.invalid'], { stdio: 'ignore' });
    execFileSync('git', ['-C', temp, 'config', 'user.name', 'Synthetic Evidence'], { stdio: 'ignore' });
    execFileSync('git', ['-C', temp, 'add', '.gitignore', 'package.json', 'pnpm-lock.yaml', 'tooling.mjs'], { stdio: 'ignore' });
    execFileSync('git', ['-C', temp, 'commit', '-m', 'synthetic readiness baseline'], { stdio: 'ignore' });
    const head = execFileSync('git', ['-C', temp, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
    execFileSync('git', ['-C', temp, 'update-ref', 'refs/remotes/origin/poc/exp-01', head], { stdio: 'ignore' });
    const packageJsonSha256 = digest(readFileSync(path.join(temp, 'package.json')));
    const lockfileSha256 = digest(readFileSync(path.join(temp, 'pnpm-lock.yaml')));
    const toolingSha256 = digest(readFileSync(path.join(temp, 'tooling.mjs')));
    const manifest = path.join(temp, '.poc-local', 'manifest.json');
    writeFileSync(manifest, JSON.stringify({
      schemaVersion: 2,
      sourceCommit: head,
      sourceRevision: { repositoryCommit: head, tooling: { path: 'tooling.mjs', sha256: toolingSha256 } },
      sourceFiles: { packageJson: { sha256: packageJsonSha256 }, lockfile: { sha256: lockfileSha256 } },
      dependencyCompatibility: { packageJsonSha256, lockfileSha256 },
      platformSelection: { target: { hostRole: role } },
    }));
    const dimensions = {};
    for (const name of ['dependencyInstallation', 'build', 'fullDeterministicTests', 'qualifiedRuntimeEnvironment']) {
      const proofPath = `.poc-local/proofs/${name}.json`;
      mkdirSync(path.dirname(path.join(temp, proofPath)), { recursive: true });
      writeFileSync(path.join(temp, proofPath), JSON.stringify({ name, observed: true }));
      const proof = {
        status: 'READY',
        recordType: 'dual-host-dimension-evidence',
        dimension: name,
        hostRole: role,
        platform: process.platform,
        architecture: process.arch,
        nodeVersion: process.version,
        nodeArchitecture: process.arch,
        pnpmVersion: '12.16.1',
        sourceCommit: head,
        packageJsonSha256,
        lockfileSha256,
        command: { argv: ['synthetic-qualified-producer', name], exitCode: 0 },
        positiveControls: [{ name: 'synthetic-positive-control', observed: true }],
        evidenceFiles: [{ path: proofPath, sha256: digest(readFileSync(path.join(temp, proofPath))), bytes: readFileSync(path.join(temp, proofPath)).byteLength }],
      };
      if (name === 'dependencyInstallation') Object.assign(proof, { installedTreePath: 'node_modules', offlineInstall: { exitCode: 0 } });
      if (name === 'qualifiedRuntimeEnvironment') Object.assign(proof, { isolation: { verified: true }, cleanup: { verified: true } });
      dimensions[name] = proof;
    }
    const evidence = path.join(temp, '.poc-local', 'evidence.json');
    writeFileSync(evidence, JSON.stringify({
      recordType: 'dual-host-operational-readiness-evidence',
      host: { role, platform: process.platform, architecture: process.arch, nodeVersion: process.version, nodeArchitecture: process.arch, pnpmVersion: '12.16.1' },
      repository: { branch: 'poc/exp-01', head, remoteHead: head, clean: true, packageJsonSha256, lockfileSha256 },
      sourceCommit: head,
      sourceRevision: { repositoryCommit: head },
      packageJsonSha256,
      lockfileSha256,
      toolingSha256,
      dimensions,
    }));
    const observed = evaluateReadiness({ repoRoot: temp, manifestPath: manifest, evidencePath: evidence });
    assert.notEqual(observed.status, 'READY', JSON.stringify(observed, null, 2));
    assert.equal(observed.dimensions.dependencyInstallation.status, 'PENDING');
    assert.equal(observed.dimensions.sourceEvidenceSynchronization.status, 'BLOCKED');
  } finally { process.env.PATH = previousPath; rmSync(temp, { recursive: true, force: true }); }
});

test('failed Git observation and forged dimension proof cannot produce READY', () => {
  const role = hostRoleFor({ platform: process.platform, architecture: process.arch, osRelease: process.platform === 'linux' ? 'ID=ubuntu\n' : '' });
  assert.ok(role);
  const temp = mkdtempSync(path.join(os.tmpdir(), 'mkt-dual-host-adversarial-readiness-'));
  try {
    const manifest = path.join(temp, 'manifest.json');
    writeFileSync(manifest, JSON.stringify({ sourceCommit: 'a'.repeat(40), sourceRevision: { repositoryCommit: 'a'.repeat(40), tooling: { path: 'missing.mjs', sha256: 'b'.repeat(64) } }, sourceFiles: { packageJson: { sha256: 'c'.repeat(64) }, lockfile: { sha256: 'd'.repeat(64) } }, platformSelection: { target: { hostRole: role } } }));
    const evidence = path.join(temp, 'evidence.json');
    writeFileSync(evidence, JSON.stringify({ recordType: 'dual-host-operational-readiness-evidence', host: { role, platform: process.platform, architecture: process.arch, nodeVersion: process.version, nodeArchitecture: process.arch, pnpmVersion: '12.16.1' }, repository: { branch: 'poc/exp-01', head: 'a'.repeat(40), remoteHead: 'a'.repeat(40), clean: true, packageJsonSha256: 'c'.repeat(64), lockfileSha256: 'd'.repeat(64) }, sourceCommit: 'a'.repeat(40), sourceRevision: { repositoryCommit: 'a'.repeat(40) }, packageJsonSha256: 'c'.repeat(64), lockfileSha256: 'd'.repeat(64), toolingSha256: 'b'.repeat(64), dimensions: { dependencyInstallation: { status: 'READY', recordType: 'dual-host-dimension-evidence' } } }));
    const observed = evaluateReadiness({ repoRoot: temp, manifestPath: manifest, evidencePath: evidence });
    assert.notEqual(observed.status, 'READY');
    assert.equal(observed.dimensions.sourceEvidenceSynchronization.status, 'BLOCKED');
    assert.equal(observed.dimensions.dependencyInstallation.status, 'PENDING');
  } finally { rmSync(temp, { recursive: true, force: true }); }
});
