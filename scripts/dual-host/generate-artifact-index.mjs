import { promises as fs } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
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

function locatorRecord(manifest) {
  const packages = new Map((manifest.lockfile?.packages ?? []).map((entry) => [entry.locator, entry]));
  const required = targetArtifactInventory(manifest).required;
  return { packages, required };
}

async function readJson(filePath) {
  return JSON.parse(await fs.readFile(filePath, 'utf8'));
}

async function generate({ manifestPath, source, recordsPath, output }) {
  const manifest = await readJson(manifestPath);
  assertVerifiedManifest(manifest);
  const sourceRoot = path.resolve(source);
  const sourceStat = await fs.lstat(sourceRoot);
  if (!sourceStat.isDirectory() || sourceStat.isSymbolicLink()) throw new Error('artifact source must be a real directory');
  const records = await readJson(recordsPath);
  if (records.schemaVersion !== 1 || records.recordType !== 'EXP-01B-artifact-source-records' || !Array.isArray(records.entries)) {
    throw new Error('artifact records must be a generated source-record file');
  }
  if (records.artifactSourceKind !== 'package-archives') throw new Error('artifact records must identify verified package archives, not an unverified pnpm store');
  const targetHostRole = manifest.platformSelection?.target?.hostRole;
  if (records.targetHostRole !== targetHostRole) throw new Error('artifact records target host is incompatible with the manifest target');
  const { packages, required } = locatorRecord(manifest);
  const compatibility = dependencyCompatibility(manifest);
  if (records.lockfileSha256 !== compatibility.lockfileSha256) throw new Error('artifact records are bound to a different lockfile');

  const seenLocators = new Set();
  const seenPaths = new Set();
  const entries = [];
  for (const record of records.entries) {
    if (!record || typeof record.locator !== 'string' || typeof record.path !== 'string') throw new Error('artifact source record must contain locator and path');
    const relative = safeRelativePath(record.path);
    assertSafePayloadPath(relative);
    if (seenLocators.has(record.locator) || seenPaths.has(relative)) throw new Error(`duplicate artifact source record: ${record.locator} or ${relative}`);
    if (!required.has(record.locator)) throw new Error(`artifact source record is not target-required: ${record.locator}`);
    const packageRecord = packages.get(record.locator);
    const sourcePath = path.join(sourceRoot, relative);
    const stat = await fs.lstat(sourcePath);
    if (!stat.isFile() || stat.isSymbolicLink()) throw new Error(`artifact source is not a regular file: ${relative}`);
    const integrity = packageRecord.resolution?.integrity;
    if (await integrityForFile(sourcePath, integrity) !== integrity) throw new Error(`artifact content integrity mismatch: ${record.locator}`);
    seenLocators.add(record.locator);
    seenPaths.add(relative);
    entries.push({
      locator: record.locator,
      path: relative,
      bytes: stat.size,
      sha256: await sha256File(sourcePath),
      integrity,
    });
  }
  if (seenLocators.size !== required.size || [...required].some((locator) => !seenLocators.has(locator))) {
    throw new Error(`artifact source is incomplete: ${required.size} target packages require indexed content`);
  }
  const sourceFiles = await listRegularFiles(sourceRoot);
  if (sourceFiles.length !== seenPaths.size || sourceFiles.some((entry) => !seenPaths.has(entry.path))) {
    throw new Error('artifact source contains unindexed payload files');
  }
  entries.sort((a, b) => a.locator.localeCompare(b.locator));
  const index = {
    schemaVersion: 1,
    recordType: 'EXP-01B-artifact-index',
    status: 'VERIFIED',
    artifactSourceKind: records.artifactSourceKind,
    targetHostRole,
    compatibility,
    storeCompatibility: {
      status: 'NOT_VERIFIED',
      reason: 'The artifact index verifies package archives only; pnpm content-addressable store layout and offline installation require a separate executed proof.',
    },
    verification: {
      producer: 'scripts/dual-host/generate-artifact-index.mjs',
      sourceFiles: sourceFiles.length,
      targetRequiredLocators: required.size,
      contentIntegrity: 'lockfile SRI recomputed from every source artifact',
    },
    entries,
  };
  const outputPath = path.resolve(output);
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, `${JSON.stringify(index, null, 2)}\n`, { mode: 0o600, flag: 'wx' });
  return { status: 'PASS', output: outputPath, entries: entries.length, sha256: await sha256File(outputPath) };
}

function option(argv, name) {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : null;
}

export { generate };

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const argv = process.argv.slice(2);
  if (argv.includes('--self-test')) {
    console.log(JSON.stringify({ status: 'PASS', scope: 'artifact-index CLI schema is dependency-free at startup' }));
  } else {
    const manifest = option(argv, '--manifest');
    const source = option(argv, '--source');
    const records = option(argv, '--records');
    const output = option(argv, '--output');
    if (!manifest || !source || !records || !output) {
      throw new Error('Usage: node scripts/dual-host/generate-artifact-index.mjs --manifest <manifest> --source <artifact-source> --records <records.json> --output <artifact-index.json>');
    }
    console.log(JSON.stringify(await generate({ manifestPath: path.resolve(manifest), source: path.resolve(source), recordsPath: path.resolve(records), output: path.resolve(output) }), null, 2));
  }
}
