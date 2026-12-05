import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';

const SRI_PATTERN = /^sha(256|384|512)-([A-Za-z0-9+/]+={0,2})$/u;
const forbiddenNames = new Set([
  '.env', '.npmrc', '.pnpmrc', '.yarnrc', '.yarnrc.yml', 'npmrc',
  'credentials.json', 'auth.json', 'token.json',
]);

export function safeRelativePath(relativePath) {
  if (!relativePath || path.isAbsolute(relativePath) || relativePath.includes('\\')) {
    throw new Error(`unsafe relative path: ${relativePath}`);
  }
  const normalized = path.posix.normalize(relativePath.replaceAll(path.sep, '/'));
  if (normalized === '..' || normalized.startsWith('../') || normalized.includes('/../')) {
    throw new Error(`path traversal: ${relativePath}`);
  }
  return normalized.startsWith('./') ? normalized.slice(2) : normalized;
}

export function assertSafePayloadPath(relativePath) {
  if (safeRelativePath(relativePath).split('/').some((name) => (
    forbiddenNames.has(name) || /(?:credential|secret|token|auth)/iu.test(name)
  ))) {
    throw new Error(`credential-like path is not permitted in bundle: ${relativePath}`);
  }
}

export function parseIntegrity(integrity) {
  const match = typeof integrity === 'string' ? integrity.match(SRI_PATTERN) : null;
  if (!match) throw new Error(`missing or malformed package integrity: ${integrity ?? 'unknown'}`);
  return { algorithm: `sha${match[1]}`, digest: match[2] };
}

export async function integrityForFile(filePath, integrity) {
  const { algorithm } = parseIntegrity(integrity);
  const hash = createHash(algorithm);
  hash.update(await fs.readFile(filePath));
  return `${algorithm}-${hash.digest('base64')}`;
}

export async function sha256File(filePath) {
  const hash = createHash('sha256');
  hash.update(await fs.readFile(filePath));
  return hash.digest('hex');
}

export async function listRegularFiles(root, relative = '') {
  const entries = [];
  const directory = path.join(root, relative);
  const items = (await fs.readdir(directory, { withFileTypes: true }))
    .sort((a, b) => a.name.localeCompare(b.name));
  for (const item of items) {
    const childRelative = safeRelativePath(relative ? `${relative}/${item.name}` : item.name);
    assertSafePayloadPath(childRelative);
    const childPath = path.join(root, childRelative);
    if (item.isSymbolicLink()) throw new Error(`symlink is not permitted: ${childRelative}`);
    if (item.isDirectory()) entries.push(...await listRegularFiles(root, childRelative));
    else if (item.isFile()) {
      const stat = await fs.stat(childPath);
      entries.push({
        path: childRelative,
        bytes: stat.size,
        sha256: await sha256File(childPath),
      });
    } else throw new Error(`unsupported filesystem entry: ${childRelative}`);
  }
  return entries;
}

export function targetArtifactInventory(manifest) {
  const packages = manifest.lockfile?.packages;
  const snapshots = manifest.lockfile?.snapshots;
  if (!Array.isArray(packages) || !Array.isArray(snapshots)) {
    throw new Error('manifest lockfile package and snapshot records are required');
  }
  const packageLocators = new Set();
  for (const entry of packages) {
    if (!entry?.locator || packageLocators.has(entry.locator)) {
      throw new Error(`duplicate lockfile package locator: ${entry?.locator ?? 'unknown'}`);
    }
    packageLocators.add(entry.locator);
    if (typeof entry.platform?.matchesTarget !== 'boolean') {
      throw new Error(`package target compatibility is missing: ${entry.locator}`);
    }
    parseIntegrity(entry.resolution?.integrity);
  }
  const snapshotLocators = new Set(snapshots.map((entry) => entry?.locator));
  if (snapshotLocators.size !== snapshots.length || snapshots.some((entry) => !packageLocators.has(entry.packageLocator ?? entry.locator))) {
    throw new Error('snapshot inventory is not bound to the package graph');
  }
  const expected = {
    required: new Set(packages.filter((entry) => entry.platform.matchesTarget).map((entry) => entry.locator)),
    optional: new Set(snapshots.filter((entry) => entry.optional === true).map((entry) => entry.locator)),
    platformSpecific: new Set(packages.filter((entry) => entry.platform.constrained === true).map((entry) => entry.locator)),
    excluded: new Set(packages.filter((entry) => entry.platform.matchesTarget === false).map((entry) => entry.locator)),
  };
  const declared = manifest.platformSelection?.targetArtifactInventory;
  if (!declared || declared.status !== 'LOCKFILE_DERIVED') {
    throw new Error('target artifact inventory is missing or not lockfile-derived');
  }
  for (const name of Object.keys(expected)) {
    const values = declared[`${name}Locators`];
    if (!Array.isArray(values) || new Set(values).size !== values.length) {
      throw new Error(`${name}Locators must be a unique locator array`);
    }
    const actual = new Set(values);
    if (actual.size !== expected[name].size || [...expected[name]].some((locator) => !actual.has(locator))) {
      throw new Error(`target artifact inventory ${name} set does not match the pinned graph`);
    }
    if (declared[`${name}Count`] !== expected[name].size) {
      throw new Error(`target artifact inventory ${name} count does not match the pinned graph`);
    }
  }
  return expected;
}

export function dependencyCompatibility(manifest) {
  const compatibility = manifest.dependencyCompatibility;
  const packageJsonSha256 = compatibility?.packageJsonSha256 ?? manifest.sourceFiles?.packageJson?.sha256;
  const lockfileSha256 = compatibility?.lockfileSha256 ?? manifest.sourceFiles?.lockfile?.sha256;
  if (!/^[0-9a-f]{64}$/iu.test(packageJsonSha256 ?? '') || !/^[0-9a-f]{64}$/iu.test(lockfileSha256 ?? '')) {
    throw new Error('manifest does not bind package.json and pnpm-lock.yaml compatibility hashes');
  }
  return { packageJsonSha256, lockfileSha256, graphSha256: compatibility?.graphSha256 ?? null };
}

export function assertVerifiedManifest(manifest) {
  if (manifest?.schemaVersion !== 2 || manifest.recordType !== 'EXP-01B-offline-dependency-bundle-preparation') {
    throw new Error('manifest schema is not the pinned offline-bundle preparation record');
  }
  if (manifest.parser?.name !== 'PyYAML' || manifest.parser?.version !== '5.4.1' || manifest.parser?.api !== 'yaml.safe_load_all') {
    throw new Error('manifest does not prove the pinned YAML parser');
  }
  if (!/^[0-9a-f]{40}$/iu.test(manifest.sourceCommit ?? '') || manifest.sourceRevision?.repositoryCommit !== manifest.sourceCommit || !/^[0-9a-f]{64}$/iu.test(manifest.sourceRevision?.tooling?.sha256 ?? '')) {
    throw new Error('manifest source revision binding is incomplete');
  }
  const lockfile = manifest.lockfile;
  if (!lockfile || lockfile.documentCount !== 2 || lockfile.packageCount !== 454 || lockfile.snapshotCount !== 454 || lockfile.importerCount !== 2) {
    throw new Error('manifest lockfile inventory is not the pinned complete inventory');
  }
  if (!Array.isArray(lockfile.packages) || lockfile.packages.length !== lockfile.packageCount || !Array.isArray(lockfile.snapshots) || lockfile.snapshots.length !== lockfile.snapshotCount || !Array.isArray(lockfile.importers) || lockfile.importers.length !== lockfile.importerCount) {
    throw new Error('manifest lockfile records are incomplete');
  }
  for (const entry of lockfile.packages) {
    if (typeof entry?.locator !== 'string' || typeof entry.platform?.matchesTarget !== 'boolean') throw new Error(`manifest package compatibility is missing: ${entry?.locator ?? 'unknown'}`);
    parseIntegrity(entry.resolution?.integrity);
  }
  if (manifest.platformSelection?.packageIntegrity?.status !== 'PASS') throw new Error('manifest package-integrity status is not PASS');
  const inventory = targetArtifactInventory(manifest);
  const compatibility = dependencyCompatibility(manifest);
  return { inventory, compatibility };
}
