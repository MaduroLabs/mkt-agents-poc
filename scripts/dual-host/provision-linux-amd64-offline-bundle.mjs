import { execFile as execFileCallback } from 'node:child_process';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { assertVerifiedManifest, sha256File } from './artifact-index.mjs';

const execFile = promisify(execFileCallback);
const PINNED_NODE = 'v24.22.3';
const PINNED_PNPM = '12.16.1';
const STORE_VERSION = 'v11';
const PUBLIC_IMPORT_CHECK = `
import * as gatewayClient from '@openclaw/gateway-client';
import * as gatewayClientReadiness from '@openclaw/gateway-client/readiness';
import * as gatewayProtocol from '@openclaw/gateway-protocol';
import * as gatewayProtocolSchema from '@openclaw/gateway-protocol/schema';
import * as pluginCore from 'openclaw/plugin-sdk/core';
import * as pluginRuntime from 'openclaw/plugin-sdk/runtime';
import * as pluginGatewayMethodRuntime from 'openclaw/plugin-sdk/gateway-method-runtime';
if (typeof gatewayClient.GatewayClient !== 'function' || typeof gatewayClientReadiness.startGatewayClientWithReadinessWait !== 'function') throw new Error('public gateway client imports are incomplete');
if (gatewayProtocol.PROTOCOL_VERSION !== 4 || typeof gatewayProtocol.GatewayFrameSchema !== 'object' || typeof gatewayProtocolSchema.GatewayFrameSchema !== 'object') throw new Error('public gateway protocol imports are incomplete');
if (typeof pluginCore.definePluginEntry !== 'function' || typeof pluginRuntime.createLoggerBackedRuntime !== 'function' || typeof pluginGatewayMethodRuntime.dispatchGatewayMethod !== 'function') throw new Error('public plugin SDK imports are incomplete');
console.log(JSON.stringify({ status: 'PASS', imports: 7 }));
`;

function option(argv, name) {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : null;
}

function requiredOption(argv, name) {
  const value = option(argv, name);
  if (!value) throw new Error(`${name} is required`);
  return value;
}

async function command(bin, args, cwd, env = process.env) {
  try {
    const result = await execFile(bin, args, { cwd, env, encoding: 'utf8', maxBuffer: 1024 * 1024 });
    return { ok: true, exitCode: 0, stdout: result.stdout.trim(), stderr: result.stderr.trim() };
  } catch (error) {
    return { ok: false, exitCode: Number.isInteger(error?.status) ? error.status : null, stdout: String(error?.stdout ?? '').trim(), stderr: String(error?.stderr ?? '').trim() };
  }
}

async function requireCommand(bin, args, cwd, label, env = process.env) {
  const result = await command(bin, args, cwd, env);
  if (!result.ok) throw new Error(`${label} failed with exit ${result.exitCode ?? 'unknown'}: ${result.stderr || result.stdout}`);
  return result.stdout;
}

async function inventory(root, relative = '') {
  const directory = path.join(root, relative);
  const entries = [];
  for (const item of (await fs.readdir(directory, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const child = relative ? `${relative}/${item.name}` : item.name;
    const childPath = path.join(root, child);
    if (!relative && item.name === 'projects') continue;
    if (item.isSymbolicLink()) throw new Error(`pnpm store contains a symlink: ${child}`);
    if (item.isDirectory()) entries.push(...await inventory(root, child));
    else if (item.isFile()) {
      if (/^(?:\.npmrc|\.pnpmrc|\.yarnrc(?:\.yml)?|credentials\.json|auth\.json|token\.json)$/iu.test(item.name)) throw new Error(`credential-like store file is not permitted: ${child}`);
      entries.push({ path: child, bytes: (await fs.stat(childPath)).size });
    } else throw new Error(`unsupported pnpm store entry: ${child}`);
  }
  return entries;
}

function parseLinuxRelease(text) {
  const values = Object.fromEntries(text.split('\n').map((line) => line.match(/^([A-Z_]+)=(.*)$/u)).filter(Boolean).map(([, key, value]) => [key, value.replace(/^"|"$/gu, '')]));
  return { id: values.ID ?? 'unknown', version: values.VERSION_ID ?? 'unknown' };
}

async function assertProducerEnvironment() {
  if (process.platform !== 'linux' || process.arch !== 'x64') throw new Error('Linux amd64 producer execution is required; Mac ARM64 cannot create this bundle directly');
  const release = await fs.readFile('/etc/os-release', 'utf8').catch(() => '');
  const distribution = parseLinuxRelease(release);
  const emulated = process.env.DUAL_HOST_EMULATED_LINUX_AMD64 === '1';
  if (distribution.id !== 'ubuntu' && !emulated) throw new Error('non-Ubuntu Linux requires explicit emulated Linux amd64 preparation authorization');
  if (process.version !== PINNED_NODE) throw new Error(`Node ${PINNED_NODE} is required; found ${process.version}`);
  const pnpmVersion = await requireCommand('pnpm', ['--version'], process.cwd(), 'pnpm version');
  if (pnpmVersion !== PINNED_PNPM) throw new Error(`pnpm ${PINNED_PNPM} is required; found ${pnpmVersion}`);
  return { platform: 'linux', architecture: 'x64', distribution, emulated };
}

async function cleanOfflineProof({ workspace, storeRoot, metadataRoot }) {
  const proofRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'mkt-linux-offline-proof-'));
  try {
    await fs.copyFile(path.join(workspace, 'package.json'), path.join(proofRoot, 'package.json'));
    await fs.copyFile(path.join(workspace, 'pnpm-lock.yaml'), path.join(proofRoot, 'pnpm-lock.yaml'));
    const installArgs = ['install', '--offline', '--frozen-lockfile', '--ignore-scripts', '--store-dir', storeRoot];
    const pnpmEnvironment = { ...process.env, XDG_CACHE_HOME: path.dirname(metadataRoot), npm_config_lifecycle: 'ignore' };
    const install = await command('pnpm', installArgs, proofRoot, pnpmEnvironment);
    if (!install.ok) throw new Error(`clean offline installation failed with exit ${install.exitCode ?? 'unknown'}: ${install.stderr || install.stdout}`);
    const imports = await command(process.execPath, ['--input-type=module', '-e', PUBLIC_IMPORT_CHECK], proofRoot);
    if (!imports.ok) throw new Error(`public SDK import proof failed with exit ${imports.exitCode ?? 'unknown'}: ${imports.stderr || imports.stdout}`);
    const storeStatus = await command('pnpm', ['store', 'status', '--store-dir', storeRoot], proofRoot, pnpmEnvironment);
    if (!storeStatus.ok) throw new Error(`pnpm store status failed with exit ${storeStatus.exitCode ?? 'unknown'}: ${storeStatus.stderr || storeStatus.stdout}`);
    return {
      recordType: 'EXP-01B-linux-amd64-offline-install-proof',
      status: 'PASS',
      offlineResolver: 'pnpm --offline --frozen-lockfile --ignore-scripts',
      networkIsolation: 'not observed by producer; target verifier must prove the enforced boundary',
      nodeVersion: process.version,
      pnpmVersion: PINNED_PNPM,
      command: { argv: ['pnpm', ...installArgs], exitCode: install.exitCode },
      offlineInstall: { exitCode: install.exitCode, lifecycleScripts: 'disabled', cleanWorkspace: true },
      publicSdkImports: { exitCode: imports.exitCode, status: 'PASS', importedSymbols: 7 },
      storeStatus: { exitCode: storeStatus.exitCode, status: 'PASS' },
    };
  } finally {
    await fs.rm(proofRoot, { recursive: true, force: true });
  }
}

async function writeJson(filePath, value) {
  await fs.writeFile(filePath, JSON.stringify(value, null, 2) + '\n', { mode: 0o600 });
}

async function provision(argv) {
  if (process.env.OFFLINE_BUNDLE_CREATE_AUTHORIZED !== '1') throw new Error('OFFLINE_BUNDLE_CREATE_AUTHORIZED=1 is required');
  const environment = await assertProducerEnvironment();
  const workspace = path.resolve(requiredOption(argv, '--workspace'));
  const storeRoot = path.resolve(requiredOption(argv, '--store'));
  const metadataRoot = path.resolve(requiredOption(argv, '--metadata-cache'));
  const manifestPath = path.resolve(requiredOption(argv, '--manifest'));
  const output = path.resolve(requiredOption(argv, '--output'));
  const sourceCommit = requiredOption(argv, '--source-commit');
  const branch = requiredOption(argv, '--branch');
  const populationMode = requiredOption(argv, '--population-mode');
  if (!['authorized-registry', 'approved-cache'].includes(populationMode)) throw new Error('--population-mode must be authorized-registry or approved-cache');
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  assertVerifiedManifest(manifest);
  if (manifest.sourceCommit !== sourceCommit || manifest.branch !== branch) throw new Error('manifest source binding does not match provisioning arguments');
  const target = manifest.platformSelection?.target;
  if (target?.hostRole !== 'ubuntu-x64' || target.os !== 'linux' || target.cpu !== 'x64' || target.libc !== 'glibc') throw new Error('manifest target must be ubuntu-x64 glibc');
  if (manifest.provenance?.credentialsIncluded !== false || manifest.platformSelection?.packageIntegrity?.status !== 'PASS') throw new Error('manifest does not prove credential exclusion and package integrity');
  const compatibility = manifest.dependencyCompatibility;
  if (await sha256File(path.join(workspace, 'package.json')) !== compatibility.packageJsonSha256 || await sha256File(path.join(workspace, 'pnpm-lock.yaml')) !== compatibility.lockfileSha256) throw new Error('workspace dependency files do not match manifest compatibility hashes');
  try { await fs.lstat(output); throw new Error(`refusing to overwrite existing output: ${output}`); } catch (error) { if (error?.code !== 'ENOENT') throw error; }
  const storePath = await requireCommand('pnpm', ['store', 'path', '--store-dir', storeRoot], workspace, 'pnpm store path');
  const normalizedStorePath = path.resolve(storePath);
  if (path.basename(normalizedStorePath) !== STORE_VERSION || path.dirname(normalizedStorePath) !== storeRoot) throw new Error(`expected pnpm ${STORE_VERSION} store below --store-dir; found ${normalizedStorePath}`);
  let storeEntries = await inventory(normalizedStorePath);
  if (storeEntries.length === 0) throw new Error('pnpm content-addressable store is empty');
  let metadataEntries = await inventory(metadataRoot);
  if (!metadataEntries.some((entry) => entry.path.startsWith('v12/metadata/'))) throw new Error('pnpm metadata cache is empty or not from v12');
  const proof = await cleanOfflineProof({ workspace, storeRoot, metadataRoot });
  storeEntries = await inventory(normalizedStorePath);
  metadataEntries = await inventory(metadataRoot);
  await fs.mkdir(output, { recursive: false, mode: 0o700 });
  const archive = path.join(output, 'pnpm-store.tar');
  const tar = await command('tar', ['-cf', archive, '--exclude', `${STORE_VERSION}/projects`, '-C', storeRoot, STORE_VERSION], workspace);
  if (!tar.ok) throw new Error(`pnpm store archive creation failed: ${tar.stderr || tar.stdout}`);
  const archiveStat = await fs.stat(archive);
  const archiveSha256 = await sha256File(archive);
  const metadataArchive = path.join(output, 'pnpm-metadata-cache.tar');
  const metadataTar = await command('tar', ['-cf', metadataArchive, '-C', path.dirname(metadataRoot), path.basename(metadataRoot)], workspace);
  if (!metadataTar.ok) throw new Error(`pnpm metadata cache archive creation failed: ${metadataTar.stderr || metadataTar.stdout}`);
  const metadataArchiveStat = await fs.stat(metadataArchive);
  const metadataArchiveSha256 = await sha256File(metadataArchive);
  const contentBytes = storeEntries.reduce((sum, entry) => sum + entry.bytes, 0);
  const metadataBytes = metadataEntries.reduce((sum, entry) => sum + entry.bytes, 0);
  const instructions = `Offline Linux amd64 bundle transfer and verification

1. Transfer this entire bundle directory through the approved company transfer path. Do not transfer into the corporate environment until separately approved.
2. Verify: sha256sum -c SHA256SUMS
3. Use the exact pinned Node ${PINNED_NODE} and pnpm ${PINNED_PNPM}.
4. Run hydrate-offline-dependencies-gated.sh with OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED=1, an isolated clean checkout, a new store destination and a new pnpm cache destination outside the checkout.
5. Keep this Linux amd64 store and pnpm cache separate from Mac ARM64 stores; do not copy node_modules across architectures.
`;
  await fs.writeFile(path.join(output, 'TRANSFER-INSTRUCTIONS.txt'), instructions, { mode: 0o600 });
  manifest.status = 'STAGED_OFFLINE_STORE';
  manifest.bundle = { ...manifest.bundle, created: true, artifactClass: 'PNPM_CONTENT_ADDRESSABLE_STORE', storeArchivePath: 'pnpm-store.tar', storeArchiveSha256: archiveSha256, storeArchiveBytes: archiveStat.size, storeVersion: STORE_VERSION, storeEntryCount: storeEntries.length, storeContentBytes: contentBytes, metadataArchivePath: 'pnpm-metadata-cache.tar', metadataArchiveSha256, metadataArchiveBytes: metadataArchiveStat.size, metadataEntryCount: metadataEntries.length, metadataContentBytes: metadataBytes };
  manifest.provenance = { ...manifest.provenance, artifactProvenance: 'VERIFIED_PNPM_CONTENT_ADDRESSABLE_STORE', artifactClass: 'PNPM_CONTENT_ADDRESSABLE_STORE', registryAccessPerformed: populationMode === 'authorized-registry', lifecycleScripts: 'disabled with --ignore-scripts', producerEnvironment: environment, populationMode };
  manifest.storeCompatibility = { status: 'VERIFIED_OFFLINE_INSTALL', storeVersion: STORE_VERSION, proof, producerEnvironment: environment, metadataCache: { status: 'VERIFIED_PNPM_METADATA_CACHE', entryCount: metadataEntries.length, contentBytes: metadataBytes } };
  const outputManifest = path.join(output, 'bundle-manifest.json');
  await writeJson(outputManifest, manifest);
  await writeJson(path.join(output, 'provenance.json'), { schemaVersion: 1, recordType: 'EXP-01B-offline-dependency-bundle-provenance', sourceCommit, branch, dependencyCompatibility: compatibility, credentialsIncluded: false, artifactProvenance: 'VERIFIED_PNPM_CONTENT_ADDRESSABLE_STORE', artifactClass: 'PNPM_CONTENT_ADDRESSABLE_STORE', storeVersion: STORE_VERSION, storeArchive: { path: 'pnpm-store.tar', sha256: archiveSha256, bytes: archiveStat.size }, metadataCache: { path: 'pnpm-metadata-cache.tar', sha256: metadataArchiveSha256, bytes: metadataArchiveStat.size, entryCount: metadataEntries.length, contentBytes: metadataBytes }, producerEnvironment: environment, populationMode, registryAccessPerformed: populationMode === 'authorized-registry', lifecycleScripts: 'disabled with --ignore-scripts', offlineInstallProof: proof, transferPath: 'requires explicit company-approved transfer path acknowledgment' });
  await writeJson(path.join(output, 'store-index.json'), { schemaVersion: 1, recordType: 'EXP-01B-pnpm-store-inventory', storeVersion: STORE_VERSION, files: storeEntries, fileCount: storeEntries.length, contentBytes });
  await writeJson(path.join(output, 'metadata-index.json'), { schemaVersion: 1, recordType: 'EXP-01B-pnpm-metadata-cache-inventory', cacheVersion: 'v12', files: metadataEntries, fileCount: metadataEntries.length, contentBytes: metadataBytes });
  const checksums = [];
  for (const name of ['bundle-manifest.json', 'provenance.json', 'store-index.json', 'metadata-index.json', 'pnpm-store.tar', 'pnpm-metadata-cache.tar', 'TRANSFER-INSTRUCTIONS.txt']) checksums.push(`${await sha256File(path.join(output, name))}  ${name}`);
  await fs.writeFile(path.join(output, 'SHA256SUMS'), checksums.join('\n') + '\n', { mode: 0o600 });
  return { status: 'PASS', mode: 'linux-amd64-store-provisioning', output, targetHostRole: 'ubuntu-x64', emulated: environment.emulated, storeVersion: STORE_VERSION, storeEntryCount: storeEntries.length, storeContentBytes: contentBytes, archiveBytes: archiveStat.size, archiveSha256, metadataEntryCount: metadataEntries.length, metadataContentBytes: metadataBytes, metadataArchiveBytes: metadataArchiveStat.size, metadataArchiveSha256, offlineInstall: proof.offlineInstall, publicSdkImports: proof.publicSdkImports };
}

async function selfTest() {
  if (process.env.OFFLINE_BUNDLE_CREATE_AUTHORIZED !== '1') throw new Error('self-test requires OFFLINE_BUNDLE_CREATE_AUTHORIZED=1');
  console.log(JSON.stringify({ status: 'PASS', scope: 'authorization surface only; no synthetic store is accepted as a real bundle' }));
}

const argv = process.argv.slice(2);
if (argv.includes('--self-test')) await selfTest();
else console.log(JSON.stringify(await provision(argv), null, 2));
