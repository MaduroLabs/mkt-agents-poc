import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import {
  assertSafePayloadPath,
  assertVerifiedManifest,
  dependencyCompatibility,
  integrityForFile,
  listRegularFiles,
  safeRelativePath,
  sha256File,
  targetArtifactInventory,
} from './artifact-index.mjs';

function sha256(value) {
  return createHash('sha256').update(value).digest('hex');
}

async function writeJson(filePath, value) {
  await fs.writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
}

async function verifyArtifactIndex(indexPath, source, manifest) {
  const index = JSON.parse(await fs.readFile(indexPath, 'utf8'));
  if (index.schemaVersion !== 1 || index.status !== 'VERIFIED' || index.recordType !== 'EXP-01B-artifact-index' || index.artifactSourceKind !== 'package-archives' || !Array.isArray(index.entries) || index.entries.length === 0) {
    throw new Error('artifact index must be a generated, non-empty VERIFIED index');
  }
  const packages = new Map((manifest.lockfile?.packages ?? []).map((entry) => [entry.locator, entry]));
  const required = targetArtifactInventory(manifest).required;
  const compatibility = dependencyCompatibility(manifest);
  if (index.targetHostRole !== manifest.platformSelection?.target?.hostRole || index.compatibility?.lockfileSha256 !== compatibility.lockfileSha256) {
    throw new Error('artifact index compatibility binding does not match the staged manifest');
  }
  const indexed = new Set();
  const indexedPaths = new Set();
  if (index.entries.length !== required.size) throw new Error(`artifact index covers ${index.entries.length} locators; ${required.size} are required for the target graph`);
  for (const entry of index.entries) {
    const relative = safeRelativePath(entry.path);
    assertSafePayloadPath(relative);
    const sourcePath = path.join(source, relative);
    const stat = await fs.lstat(sourcePath);
    if (!stat.isFile() || stat.isSymbolicLink()) throw new Error(`artifact index path is not a regular file: ${relative}`);
    if (indexed.has(entry.locator) || indexedPaths.has(relative)) throw new Error(`artifact index contains a duplicate locator or payload path: ${entry.locator ?? relative}`);
    if (entry.bytes !== stat.size || entry.sha256 !== await sha256File(sourcePath) || entry.integrity !== await integrityForFile(sourcePath, entry.integrity)) throw new Error(`artifact index digest mismatch: ${relative}`);
    const packageRecord = packages.get(entry.locator);
    if (indexed.has(entry.locator) || !required.has(entry.locator) || !packageRecord || packageRecord.resolution?.integrity !== entry.integrity) throw new Error(`artifact index does not cover a unique target-required lockfile artifact: ${entry.locator}`);
    indexed.add(entry.locator);
    indexedPaths.add(relative);
  }
  if (indexed.size !== required.size || [...required].some((locator) => !indexed.has(locator))) throw new Error('artifact index does not cover every target-required lockfile locator');
  const sourceEntries = await listRegularFiles(source);
  if (sourceEntries.length !== indexedPaths.size || sourceEntries.some((entry) => !indexedPaths.has(entry.path))) throw new Error('source contains an unindexed payload or artifact index references an absent payload');
  return index;
}

async function stageBundle(options) {
  if (process.env.OFFLINE_BUNDLE_CREATE_AUTHORIZED !== '1') throw new Error('refusing bundle staging: OFFLINE_BUNDLE_CREATE_AUTHORIZED=1 is required');
  if (!options.source || !options.output || !options.manifest || !options.artifactIndex || !options.sourceCommit || !options.branch) {
    throw new Error('staging requires --source, --output, --manifest, --artifact-index, --source-commit and --branch');
  }
  const source = path.resolve(options.source);
  const output = path.resolve(options.output);
  const manifestPath = path.resolve(options.manifest);
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  assertVerifiedManifest(manifest);
  if (manifest.sourceCommit !== options.sourceCommit || manifest.branch !== options.branch) throw new Error('manifest source binding does not match staging arguments');
  if (manifest.provenance?.credentialsIncluded !== false) throw new Error('manifest does not prove credential exclusion');
  if (manifest.platformSelection?.packageIntegrity?.status !== 'PASS') throw new Error('manifest does not prove lockfile package integrity metadata');
  if (!manifest.sourceRevision?.tooling?.sha256) throw new Error('manifest does not bind the portable tooling revision');
  dependencyCompatibility(manifest);
  const sourceStat = await fs.lstat(source);
  if (!sourceStat.isDirectory() || sourceStat.isSymbolicLink()) throw new Error(`source is not a real directory: ${source}`);
  if (output === source || output.startsWith(`${source}${path.sep}`) || source.startsWith(`${output}${path.sep}`)) throw new Error('source and output must not contain one another');
  try {
    await fs.lstat(output);
    throw new Error(`refusing to overwrite existing output: ${output}`);
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
  const entries = await listRegularFiles(source);
  const artifactIndex = await verifyArtifactIndex(path.resolve(options.artifactIndex), source, manifest);
  await fs.mkdir(output, { recursive: false, mode: 0o700 });
  const payloadRoot = path.join(output, 'payload');
  await fs.mkdir(payloadRoot, { mode: 0o700 });
  for (const entry of entries) {
    const destination = path.join(payloadRoot, safeRelativePath(entry.path));
    await fs.mkdir(path.dirname(destination), { recursive: true, mode: 0o700 });
    await fs.copyFile(path.join(source, entry.path), destination);
    await fs.chmod(destination, 0o600);
  }
  const indexText = `${JSON.stringify({ schemaVersion: 1, files: entries }, null, 2)}\n`;
  await fs.writeFile(path.join(output, 'payload-index.json'), indexText, { mode: 0o600 });
  manifest.status = 'STAGED_OFFLINE_CACHE';
  manifest.bundle = {
    ...manifest.bundle,
    created: true,
    importer: 'not-run',
    payloadPath: 'payload',
    payloadSha256: sha256(indexText),
    payloadBytes: entries.reduce((sum, entry) => sum + entry.bytes, 0),
    payloadEntries: entries,
    payloadIndexSha256: sha256(indexText),
    sha256SumsPath: 'SHA256SUMS',
  };
  manifest.provenance = {
    ...manifest.provenance,
    artifactProvenance: 'VERIFIED_PACKAGE_ARCHIVES',
    artifactClass: 'PACKAGE_ARCHIVES',
    artifactIndexPath: 'artifact-index.json',
    artifactIndexEntries: artifactIndex.entries.length,
  };
  manifest.storeCompatibility = {
    status: 'NOT_VERIFIED',
    reason: 'Archive integrity does not prove pnpm content-addressable store compatibility or offline installation.',
  };
  manifest.bundleProvenance = {
    sourceCommit: manifest.sourceCommit,
    branch: manifest.branch,
    packageJsonSha256: dependencyCompatibility(manifest).packageJsonSha256,
    lockfileSha256: dependencyCompatibility(manifest).lockfileSha256,
  };
  const outputManifestPath = path.join(output, 'bundle-manifest.json');
  await writeJson(outputManifestPath, manifest);
  await writeJson(path.join(output, 'provenance.json'), {
    schemaVersion: 1,
    recordType: 'EXP-01B-offline-dependency-bundle-provenance',
    sourceCommit: manifest.sourceCommit,
    branch: manifest.branch,
    toolchainAssumptions: manifest.toolchainAssumptions,
    sourceStore: 'explicit Linux amd64 pnpm store supplied by the authorized caller',
    registryAccessPerformed: manifest.provenance.registryAccessPerformed,
    credentialsIncluded: false,
    lifecycleScripts: 'not executed by this staging tool',
    transferPath: 'requires explicit company-approved registry/cache and transfer path acknowledgment',
    artifactProvenance: 'VERIFIED_PACKAGE_ARCHIVES',
    artifactClass: 'PACKAGE_ARCHIVES',
    storeCompatibility: manifest.storeCompatibility,
    artifactIndexEntries: artifactIndex.entries.length,
    bundleSourceCommit: manifest.sourceCommit,
    dependencyCompatibility: manifest.dependencyCompatibility,
  });
  await writeJson(path.join(output, 'artifact-index.json'), artifactIndex);
  const sums = [
    `${await sha256File(outputManifestPath)}  bundle-manifest.json`,
    `${await sha256File(path.join(output, 'payload-index.json'))}  payload-index.json`,
    `${await sha256File(path.join(output, 'provenance.json'))}  provenance.json`,
    `${await sha256File(path.join(output, 'artifact-index.json'))}  artifact-index.json`,
  ].join('\n') + '\n';
  await fs.writeFile(path.join(output, 'SHA256SUMS'), sums, { mode: 0o600 });
  return { status: 'PASS', mode: 'stage', output, files: entries.length, payloadBytes: manifest.bundle.payloadBytes };
}

async function selfTest() {
  const root = await fs.mkdtemp('/tmp/mkt-agents-offline-bundle-create-selftest-');
  try {
    const source = path.join(root, 'source');
    const output = path.join(root, 'output');
    const manifestPath = path.join(root, 'manifest.json');
    await fs.mkdir(source, { mode: 0o700 });
    const payload = Buffer.from('synthetic package bytes\n');
    const integrity = `sha512-${createHash('sha512').update(payload).digest('base64')}`;
    const lockfileSha256 = '3'.repeat(64);
    const packages = Array.from({ length: 454 }, (_, index) => ({ locator: `synthetic-${index}@1.0.0`, resolution: { integrity }, platform: { matchesTarget: true, constrained: false } }));
    const payloadEntries = [];
    for (const [index] of packages.entries()) {
      const relative = `store-file-${index}`;
      await fs.writeFile(path.join(source, relative), payload, { mode: 0o600 });
      payloadEntries.push({ path: relative, bytes: payload.length, sha256: sha256(payload) });
    }
    await writeJson(manifestPath, {
      schemaVersion: 2,
      recordType: 'EXP-01B-offline-dependency-bundle-preparation',
      status: 'PREPARATION_ONLY',
      sourceCommit: '0000000000000000000000000000000000000000',
      branch: 'synthetic',
      parser: { name: 'PyYAML', version: '5.4.1', api: 'yaml.safe_load_all' },
      toolchainAssumptions: { node: '24.22.3', pnpm: '12.16.1' },
      sourceRevision: { repositoryCommit: '0000000000000000000000000000000000000000', tooling: { sha256: '4'.repeat(64) } },
      sourceFiles: { packageJson: { sha256: '2'.repeat(64) }, lockfile: { sha256: lockfileSha256 } },
      dependencyCompatibility: { packageJsonSha256: '2'.repeat(64), lockfileSha256, graphSha256: '5'.repeat(64) },
      provenance: { credentialsIncluded: false, registryAccessPerformed: false },
      platformSelection: { target: { hostRole: 'synthetic' }, packageIntegrity: { status: 'PASS' }, targetArtifactInventory: { status: 'LOCKFILE_DERIVED', requiredLocators: packages.map((entry) => entry.locator), requiredCount: packages.length, optionalLocators: [], optionalCount: 0, platformSpecificLocators: [], platformSpecificCount: 0, excludedLocators: [], excludedCount: 0 } },
      lockfile: { documentCount: 2, packageCount: 454, snapshotCount: 454, importerCount: 2, packages, snapshots: packages.map((entry) => ({ locator: entry.locator })), importers: [{}, {}] },
      bundle: { created: false },
    });
    const artifactIndex = path.join(root, 'artifact-index.json');
    await writeJson(artifactIndex, { schemaVersion: 1, recordType: 'EXP-01B-artifact-index', status: 'VERIFIED', artifactSourceKind: 'package-archives', targetHostRole: 'synthetic', compatibility: { lockfileSha256 }, entries: packages.map((entry, index) => ({ locator: entry.locator, ...payloadEntries[index], integrity })) });
    process.env.OFFLINE_BUNDLE_CREATE_AUTHORIZED = '1';
    const staged = await stageBundle({ source, output, manifest: manifestPath, artifactIndex, sourceCommit: '0000000000000000000000000000000000000000', branch: 'synthetic' });
    if (staged.files !== 454 || staged.payloadBytes !== payload.length * 454) throw new Error('synthetic stage self-test failed');
    let rejected = false;
    try { safeRelativePath('../escape'); } catch { rejected = true; }
    if (!rejected) throw new Error('path traversal self-test failed');
    console.log(JSON.stringify({ status: 'PASS', scope: 'synthetic stage, payload index, checksum and path safety only' }));
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
}

function option(argv, name) {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : null;
}

const argv = process.argv.slice(2);
if (argv.includes('--self-test')) {
  await selfTest();
} else if (argv.includes('--stage')) {
    console.log(JSON.stringify(await stageBundle({ source: option(argv, '--source'), output: option(argv, '--output'), manifest: option(argv, '--manifest'), artifactIndex: option(argv, '--artifact-index'), sourceCommit: option(argv, '--source-commit'), branch: option(argv, '--branch') }), null, 2));
} else {
  console.error('Manifest generation requires the pinned PyYAML generator: python3 scripts/dual-host/generate-offline-dependency-manifest.py --source-commit <sha> --branch <name>');
  console.error('Usage: node scripts/dual-host/create-offline-dependency-bundle.mjs --stage --source <pnpm-store> --output <new-bundle-dir> --manifest <verified-manifest> --artifact-index <verified-artifact-index.json> --source-commit <sha> --branch <name>');
  process.exitCode = 2;
}
