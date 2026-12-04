import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const forbiddenNames = new Set(['.env', '.npmrc', '.pnpmrc', '.yarnrc', '.yarnrc.yml', 'npmrc', 'credentials.json', 'auth.json', 'token.json']);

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
  return normalized.startsWith('./') ? normalized.slice(2) : normalized;
}

function assertSafePayloadPath(relativePath) {
  if (relativePath.split('/').some((name) => forbiddenNames.has(name) || /(?:credential|secret|token|auth)/iu.test(name))) {
    throw new Error(`credential-like path is not permitted in bundle: ${relativePath}`);
  }
}

async function listRegularFiles(root, relative = '') {
  const entries = [];
  const directory = path.join(root, relative);
  const items = (await fs.readdir(directory, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name));
  for (const item of items) {
    const childRelative = safeRelativePath(relative ? `${relative}/${item.name}` : item.name);
    assertSafePayloadPath(childRelative);
    const childPath = path.join(root, childRelative);
    if (item.isSymbolicLink()) throw new Error(`symlink is not permitted: ${childRelative}`);
    if (item.isDirectory()) entries.push(...await listRegularFiles(root, childRelative));
    else if (item.isFile()) entries.push({ path: childRelative, bytes: (await fs.stat(childPath)).size, sha256: await sha256File(childPath) });
    else throw new Error(`unsupported filesystem entry: ${childRelative}`);
  }
  return entries;
}

async function writeJson(filePath, value) {
  await fs.writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600 });
}

function targetRequiredLocators(manifest) {
  const packages = manifest.lockfile?.packages;
  const snapshots = manifest.lockfile?.snapshots;
  const inventory = manifest.platformSelection?.targetArtifactInventory;
  if (!Array.isArray(packages) || !Array.isArray(snapshots) || !inventory || inventory.status !== 'LOCKFILE_DERIVED') throw new Error('manifest lacks a lockfile-derived target artifact inventory');
  const required = packages.filter((entry) => entry.platform?.matchesTarget === true).map((entry) => entry.locator);
  const optional = snapshots.filter((entry) => entry.optional === true).map((entry) => entry.locator);
  const platformSpecific = packages.filter((entry) => entry.platform?.constrained === true).map((entry) => entry.locator);
  const excluded = packages.filter((entry) => entry.platform?.matchesTarget === false).map((entry) => entry.locator);
  for (const [name, expected] of Object.entries({ required, optional, platformSpecific, excluded })) {
    const declared = inventory[`${name}Locators`];
    const expectedSet = new Set(expected);
    const declaredSet = Array.isArray(declared) ? new Set(declared) : new Set();
    if (!Array.isArray(declared) || expectedSet.size !== expected.length || declaredSet.size !== declared.length || expectedSet.size !== declaredSet.size || [...expectedSet].some((locator) => !declaredSet.has(locator)) || inventory[`${name}Count`] !== expectedSet.size) {
      throw new Error(`manifest target artifact inventory ${name} set does not match the pinned target graph`);
    }
  }
  return new Set(required);
}

async function verifyArtifactIndex(indexPath, source, manifest) {
  const index = JSON.parse(await fs.readFile(indexPath, 'utf8'));
  if (index.schemaVersion !== 1 || index.status !== 'VERIFIED' || !Array.isArray(index.entries) || index.entries.length === 0) {
    throw new Error('artifact index must be a non-empty VERIFIED index');
  }
  const packages = new Map((manifest.lockfile?.packages ?? []).map((entry) => [entry.locator, entry]));
  const required = targetRequiredLocators(manifest);
  const indexed = new Set();
  if (index.entries.length !== required.size) throw new Error(`artifact index covers ${index.entries.length} locators; ${required.size} are required for the target graph`);
  for (const entry of index.entries) {
    const relative = safeRelativePath(entry.path);
    assertSafePayloadPath(relative);
    const sourcePath = path.join(source, relative);
    const stat = await fs.lstat(sourcePath);
    if (!stat.isFile() || stat.isSymbolicLink()) throw new Error(`artifact index path is not a regular file: ${relative}`);
    if (entry.bytes !== stat.size || entry.sha256 !== await sha256File(sourcePath)) throw new Error(`artifact index digest mismatch: ${relative}`);
    const packageRecord = packages.get(entry.locator);
    if (indexed.has(entry.locator) || !required.has(entry.locator) || !packageRecord || packageRecord.resolution?.integrity !== entry.integrity) throw new Error(`artifact index does not cover a unique target-required lockfile artifact: ${entry.locator}`);
    indexed.add(entry.locator);
  }
  if (indexed.size !== required.size || [...required].some((locator) => !indexed.has(locator))) throw new Error('artifact index does not cover every target-required lockfile locator');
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
  if (manifest.schemaVersion !== 2 || manifest.recordType !== 'EXP-01B-offline-dependency-bundle-preparation') throw new Error('unsupported verified manifest');
  if (manifest.sourceCommit !== options.sourceCommit || manifest.branch !== options.branch) throw new Error('manifest source binding does not match staging arguments');
  if (manifest.provenance?.credentialsIncluded !== false) throw new Error('manifest does not prove credential exclusion');
  if (manifest.platformSelection?.packageIntegrity?.status !== 'PASS') throw new Error('manifest does not prove lockfile package integrity metadata');
  if (!manifest.sourceRevision?.tooling?.sha256) throw new Error('manifest does not bind the portable tooling revision');
  const sourceStat = await fs.lstat(source);
  if (!sourceStat.isDirectory() || sourceStat.isSymbolicLink()) throw new Error(`source is not a real directory: ${source}`);
  if (output === source || output.startsWith(`${source}${path.sep}`) || source.startsWith(`${output}${path.sep}`)) throw new Error('source and output must not contain one another');
  try {
    await fs.lstat(output);
    throw new Error(`refusing to overwrite existing output: ${output}`);
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
  await fs.mkdir(output, { recursive: false, mode: 0o700 });
  const payloadRoot = path.join(output, 'payload');
  await fs.mkdir(payloadRoot, { mode: 0o700 });
  const entries = await listRegularFiles(source);
  const artifactIndex = await verifyArtifactIndex(path.resolve(options.artifactIndex), source, manifest);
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
    artifactProvenance: 'VERIFIED',
    artifactIndexPath: 'artifact-index.json',
    artifactIndexEntries: artifactIndex.entries.length,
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
    artifactProvenance: 'VERIFIED',
    artifactIndexEntries: artifactIndex.entries.length,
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
    await fs.writeFile(path.join(source, 'store-file'), 'synthetic package bytes\n', { mode: 0o600 });
    await writeJson(manifestPath, {
      schemaVersion: 2,
      recordType: 'EXP-01B-offline-dependency-bundle-preparation',
      status: 'PREPARATION_ONLY',
      sourceCommit: '0000000000000000000000000000000000000000',
      branch: 'synthetic',
      parser: { name: 'PyYAML', version: '5.4.1', api: 'yaml.safe_load_all' },
      toolchainAssumptions: { node: '24.22.3', pnpm: '12.16.1' },
      sourceRevision: { tooling: { sha256: 'synthetic' } },
      provenance: { credentialsIncluded: false, registryAccessPerformed: false },
      platformSelection: { packageIntegrity: { status: 'PASS' }, targetArtifactInventory: { status: 'LOCKFILE_DERIVED', requiredLocators: ['synthetic@1.0.0'], requiredCount: 1, optionalLocators: [], optionalCount: 0, platformSpecificLocators: [], platformSpecificCount: 0, excludedLocators: [], excludedCount: 0 } },
      lockfile: { packages: [{ locator: 'synthetic@1.0.0', resolution: { integrity: 'sha512-synthetic' }, platform: { matchesTarget: true } }], snapshots: [{ locator: 'synthetic@1.0.0' }] },
      bundle: { created: false },
    });
    const artifactIndex = path.join(root, 'artifact-index.json');
    await writeJson(artifactIndex, { schemaVersion: 1, status: 'VERIFIED', entries: [{ locator: 'synthetic@1.0.0', path: 'store-file', bytes: 24, sha256: sha256(Buffer.from('synthetic package bytes\n')), integrity: 'sha512-synthetic' }] });
    process.env.OFFLINE_BUNDLE_CREATE_AUTHORIZED = '1';
    const staged = await stageBundle({ source, output, manifest: manifestPath, artifactIndex, sourceCommit: '0000000000000000000000000000000000000000', branch: 'synthetic' });
    if (staged.files !== 1 || staged.payloadBytes !== 24) throw new Error('synthetic stage self-test failed');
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
  console.log(JSON.stringify(await stageBundle({ source: option(argv, '--source'), output: option(argv, '--output'), manifest: option(argv, '--manifest'), sourceCommit: option(argv, '--source-commit'), branch: option(argv, '--branch') }), null, 2));
} else {
  console.error('Manifest generation requires the pinned PyYAML generator: python3 scripts/dual-host/generate-offline-dependency-manifest.py --source-commit <sha> --branch <name>');
  console.error('Usage: node scripts/dual-host/create-offline-dependency-bundle.mjs --stage --source <pnpm-store> --output <new-bundle-dir> --manifest <verified-manifest> --artifact-index <verified-artifact-index.json> --source-commit <sha> --branch <name>');
  process.exitCode = 2;
}
