import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const forbiddenNames = new Set(['.npmrc', '.yarnrc', '.yarnrc.yml', '.pnpmrc', 'npmrc', 'credentials.json', 'auth.json']);

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

async function sha256File(filePath) {
  return sha256(await fs.readFile(filePath));
}

function safeRelativePath(relativePath) {
  if (!relativePath || path.isAbsolute(relativePath) || relativePath.includes('\\')) throw new Error(`unsafe relative path: ${relativePath}`);
  const normalized = path.posix.normalize(relativePath.replaceAll(path.sep, '/'));
  if (normalized === '..' || normalized.startsWith('../') || normalized.includes('/../')) throw new Error(`path traversal: ${relativePath}`);
  if (normalized.startsWith('./')) return normalized.slice(2);
  return normalized;
}

function assertNoCredentialPath(relativePath) {
  const names = relativePath.split('/');
  if (names.some((name) => forbiddenNames.has(name))) throw new Error(`credential/config file is not permitted in bundle: ${relativePath}`);
}

async function listRegularFiles(root, relative = '') {
  const entries = [];
  const directory = path.join(root, relative);
  for (const item of await fs.readdir(directory, { withFileTypes: true })) {
    const childRelative = safeRelativePath(relative ? `${relative}/${item.name}` : item.name);
    assertNoCredentialPath(childRelative);
    const childPath = path.join(root, childRelative);
    if (item.isSymbolicLink()) throw new Error(`symlink is not permitted: ${childRelative}`);
    if (item.isDirectory()) entries.push(...await listRegularFiles(root, childRelative));
    else if (item.isFile()) entries.push({ path: childRelative, bytes: (await fs.stat(childPath)).size, sha256: await sha256File(childPath) });
    else throw new Error(`unsupported filesystem entry: ${childRelative}`);
  }
  return entries;
}

async function verifyPayload(payloadRoot, expectedEntries) {
  const actual = await listRegularFiles(payloadRoot);
  const expected = [...expectedEntries].sort((a, b) => a.path.localeCompare(b.path));
  const observed = [...actual].sort((a, b) => a.path.localeCompare(b.path));
  if (JSON.stringify(expected) !== JSON.stringify(observed)) throw new Error('payload file list, sizes or SHA-256 values do not match manifest');
  return { files: observed.length, bytes: observed.reduce((sum, entry) => sum + entry.bytes, 0) };
}

async function verifyChecksums(bundleRoot) {
  const sumsPath = path.join(bundleRoot, 'SHA256SUMS');
  const sums = (await fs.readFile(sumsPath, 'utf8')).trim().split('\n').filter(Boolean);
  const manifest = JSON.parse(await fs.readFile(path.join(bundleRoot, 'bundle-manifest.json'), 'utf8'));
  const expectedNames = new Set(['bundle-manifest.json', 'payload-index.json', 'provenance.json']);
  if (manifest.provenance?.artifactProvenance !== 'VERIFIED') throw new Error('staged bundle lacks verified artifact provenance');
  expectedNames.add('artifact-index.json');
  const observedNames = new Set();
  for (const line of sums) {
    const match = line.match(/^([0-9a-f]{64})  (.+)$/u);
    if (!match) throw new Error(`invalid checksum line: ${line}`);
    const [, digest, relative] = match;
    const safe = safeRelativePath(relative);
    if (!expectedNames.has(safe) || observedNames.has(safe)) throw new Error(`unexpected or duplicate checksum path: ${safe}`);
    observedNames.add(safe);
    if (digest !== await sha256File(path.join(bundleRoot, safe))) throw new Error(`checksum mismatch: ${safe}`);
  }
  if (observedNames.size !== expectedNames.size) throw new Error('checksum list is incomplete');
  const provenance = JSON.parse(await fs.readFile(path.join(bundleRoot, 'provenance.json'), 'utf8'));
  if (provenance.credentialsIncluded !== false) throw new Error('provenance does not prove credential exclusion');
  if (provenance.artifactProvenance !== 'VERIFIED') throw new Error('provenance does not prove artifact verification');
  return { checksumFiles: observedNames.size };
}

function assertTargetPlatform(manifest, expectedHostRole) {
  const target = manifest.platformSelection?.target;
  if (!target || !['mac-arm64', 'ubuntu-x64'].includes(target.hostRole)) throw new Error('manifest target platform is missing or unsupported');
  if (expectedHostRole && target.hostRole !== expectedHostRole) throw new Error(`manifest target ${target.hostRole} is incompatible with host ${expectedHostRole}`);
  const expected = target.hostRole === 'mac-arm64'
    ? { os: 'darwin', cpu: 'arm64' }
    : { os: 'linux', cpu: 'x64', libc: 'glibc' };
  if (target.os !== expected.os || target.cpu !== expected.cpu || (expected.libc && target.libc !== expected.libc)) throw new Error('manifest target platform does not match its host role');
}

function assertPackageIntegrity(manifest) {
  const packages = manifest.lockfile?.packages;
  if (!Array.isArray(packages) || packages.length !== manifest.lockfile.packageCount) throw new Error('package integrity records are incomplete');
  for (const entry of packages) {
    if (!entry.locator || !/^sha(?:512|384|256)-[A-Za-z0-9+/]+={0,2}$/u.test(entry.resolution?.integrity ?? '')) throw new Error(`missing or malformed package integrity: ${entry.locator ?? 'unknown'}`);
    if (typeof entry.platform?.matchesTarget !== 'boolean') throw new Error(`package platform compatibility is missing: ${entry.locator}`);
  }
  if (manifest.platformSelection?.packageIntegrity?.status !== 'PASS') throw new Error('manifest does not record a passing package-integrity check');
}

async function verifyArtifactIndex(bundleRoot, payloadRoot, manifest) {
  const index = JSON.parse(await fs.readFile(path.join(bundleRoot, 'artifact-index.json'), 'utf8'));
  if (index.schemaVersion !== 1 || index.status !== 'VERIFIED' || !Array.isArray(index.entries) || index.entries.length === 0) throw new Error('artifact index is missing or not VERIFIED');
  const packages = new Map(manifest.lockfile.packages.map((entry) => [entry.locator, entry]));
  const payloadEntries = new Map((manifest.bundle?.payloadEntries ?? []).map((entry) => [entry.path, entry]));
  for (const entry of index.entries) {
    const relative = safeRelativePath(entry.path);
    const packageRecord = packages.get(entry.locator);
    const payloadEntry = payloadEntries.get(relative);
    if (!packageRecord || packageRecord.platform?.matchesTarget !== true || packageRecord.resolution?.integrity !== entry.integrity || !payloadEntry || payloadEntry.bytes !== entry.bytes || payloadEntry.sha256 !== entry.sha256) throw new Error(`artifact provenance is not bound to a compatible lockfile package and payload: ${entry.locator ?? relative}`);
    const payloadPath = path.join(payloadRoot, relative);
    if (await sha256File(payloadPath) !== entry.sha256) throw new Error(`artifact payload checksum mismatch: ${relative}`);
  }
  return { artifactIndexEntries: index.entries.length };
}

async function copyPayload(payloadRoot, targetRoot, entries) {
  const target = path.resolve(targetRoot);
  try {
    await fs.lstat(target);
    throw new Error(`refusing to import into an existing target: ${target}`);
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
  await fs.mkdir(target, { recursive: false, mode: 0o700 });
  for (const entry of entries) {
    const relative = safeRelativePath(entry.path);
    assertNoCredentialPath(relative);
    const destination = path.join(target, relative);
    const parent = path.dirname(destination);
    await fs.mkdir(parent, { recursive: true, mode: 0o700 });
    const sourceStat = await fs.lstat(path.join(payloadRoot, relative));
    if (!sourceStat.isFile() || sourceStat.isSymbolicLink()) throw new Error(`source changed or is unsafe: ${relative}`);
    await fs.copyFile(path.join(payloadRoot, relative), destination);
    await fs.chmod(destination, 0o600);
  }
  return target;
}

async function verifyManifest(manifestPath, payloadRoot = null, options = {}) {
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  if (manifest.schemaVersion !== 2 || manifest.recordType !== 'EXP-01B-offline-dependency-bundle-preparation') throw new Error('unsupported bundle manifest');
  if (manifest.parser?.name !== 'PyYAML' || manifest.parser?.version !== '5.4.1' || manifest.parser?.api !== 'yaml.safe_load_all') throw new Error('manifest does not prove the pinned YAML parser');
  if (manifest.provenance?.credentialsIncluded !== false) throw new Error('manifest does not prove credential exclusion');
  if (!/^[0-9a-f]{40}$/iu.test(manifest.sourceCommit ?? '')) throw new Error('manifest source commit is missing or malformed');
  if (!/^[0-9a-f]{64}$/iu.test(manifest.sourceFiles?.packageJson?.sha256 ?? '') || !/^[0-9a-f]{64}$/iu.test(manifest.sourceFiles?.lockfile?.sha256 ?? '')) throw new Error('manifest source hashes are missing or malformed');
  if (manifest.sourceRevision?.repositoryCommit !== manifest.sourceCommit || !/^[0-9a-f]{64}$/iu.test(manifest.sourceRevision?.tooling?.sha256 ?? '')) throw new Error('manifest does not bind relevant source revisions');
  assertTargetPlatform(manifest, options.hostRole);
  assertPackageIntegrity(manifest);
  if (options.repoRoot) {
    const packagePath = path.join(options.repoRoot, 'package.json');
    const lockfilePath = path.join(options.repoRoot, 'pnpm-lock.yaml');
    const toolingPath = path.join(options.repoRoot, manifest.sourceRevision.tooling.path);
    if (await sha256File(packagePath) !== manifest.sourceFiles.packageJson.sha256 || await sha256File(lockfilePath) !== manifest.sourceFiles.lockfile.sha256 || await sha256File(toolingPath) !== manifest.sourceRevision.tooling.sha256) throw new Error('manifest source or tooling hash does not match the verification checkout');
  }
  if (manifest.toolchainAssumptions?.node !== '24.22.3' || manifest.toolchainAssumptions?.pnpm !== '12.16.1') throw new Error('toolchain pin mismatch');
  if (manifest.lockfile?.documentCount !== 2 || manifest.lockfile?.packageCount !== 454 || manifest.lockfile?.snapshotCount !== 454 || manifest.lockfile?.importerCount !== 2) throw new Error('lockfile inventory is incomplete');
  if (manifest.lockfile.packages.length !== manifest.lockfile.packageCount || manifest.lockfile.snapshots.length !== manifest.lockfile.snapshotCount || manifest.lockfile.importers.length !== manifest.lockfile.importerCount) throw new Error('lockfile inventory counts do not match records');
  if (!payloadRoot) return { status: 'PASS', mode: 'manifest-only', packageCount: manifest.lockfile.packageCount, snapshotCount: manifest.lockfile.snapshotCount, targetHost: manifest.platformSelection.target.hostRole };
  if (manifest.status !== 'STAGED_OFFLINE_CACHE' || manifest.bundle?.created !== true || manifest.provenance?.artifactProvenance !== 'VERIFIED') throw new Error('payload verification requires a staged bundle with verified artifact provenance');
  const payloadResult = await verifyPayload(payloadRoot, manifest.bundle.payloadEntries ?? []);
  const integrityResult = await verifyChecksums(path.dirname(manifestPath));
  const artifactResult = await verifyArtifactIndex(path.dirname(manifestPath), payloadRoot, manifest);
  return { status: 'PASS', mode: 'manifest-and-payload', ...payloadResult, ...integrityResult, ...artifactResult, targetHost: manifest.platformSelection.target.hostRole };
}

async function selfTest() {
  const tempRoot = await fs.mkdtemp(path.join('/tmp', 'mkt-agents-offline-bundle-selftest-'));
  const payload = path.join(tempRoot, 'payload');
  await fs.mkdir(payload, { mode: 0o700 });
  await fs.writeFile(path.join(payload, 'store-file'), 'synthetic package bytes\n', { mode: 0o600 });
  const entries = await listRegularFiles(payload);
    const result = await verifyPayload(payload, entries);
  if (result.files !== 1) throw new Error('synthetic payload verification failed');
  const imported = path.join(tempRoot, 'imported');
  await copyPayload(payload, imported, entries);
  if ((await fs.readFile(path.join(imported, 'store-file'), 'utf8')) !== 'synthetic package bytes\n') throw new Error('synthetic import content mismatch');
  let rejected = false;
  try { safeRelativePath('../escape'); } catch { rejected = true; }
  if (!rejected) throw new Error('path traversal self-test failed');
  console.log(JSON.stringify({ status: 'PASS', scope: 'synthetic payload verification, import copy and path safety only' }));
}

const argv = process.argv.slice(2);
if (argv.includes('--self-test')) {
  await selfTest();
} else {
  const manifestIndex = argv.indexOf('--manifest');
  if (manifestIndex < 0 || !argv[manifestIndex + 1]) throw new Error('Usage: node verify-import-offline-dependency-bundle.mjs --manifest <path> [--payload <path>] [--import-to <new-path>]');
  const manifestPath = path.resolve(argv[manifestIndex + 1]);
  const payloadIndex = argv.indexOf('--payload');
  const payloadRoot = payloadIndex >= 0 ? path.resolve(argv[payloadIndex + 1]) : null;
  const hostRoleIndex = argv.indexOf('--host-role');
  const hostRole = hostRoleIndex >= 0 ? argv[hostRoleIndex + 1] : null;
  const repoRootIndex = argv.indexOf('--repo-root');
  const repoRoot = repoRootIndex >= 0 ? path.resolve(argv[repoRootIndex + 1]) : null;
  const result = await verifyManifest(manifestPath, payloadRoot, { hostRole, repoRoot });
  const importIndex = argv.indexOf('--import-to');
  if (importIndex >= 0) {
    if (process.env.OFFLINE_BUNDLE_IMPORT_AUTHORIZED !== '1') throw new Error('refusing import: OFFLINE_BUNDLE_IMPORT_AUTHORIZED=1 is required');
    if (!payloadRoot) throw new Error('refusing import without a payload root');
    const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
    result.importedTo = await copyPayload(payloadRoot, argv[importIndex + 1], manifest.bundle.payloadEntries ?? []);
  }
  console.log(JSON.stringify(result, null, 2));
}
