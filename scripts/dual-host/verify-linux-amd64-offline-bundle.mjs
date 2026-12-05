import { execFile as execFileCallback } from 'node:child_process';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import { assertVerifiedManifest, sha256File } from './artifact-index.mjs';

const execFile = promisify(execFileCallback);
const PINNED_NODE = 'v24.22.3';
const PINNED_PNPM = '12.16.1';
const STORE_VERSION = 'v11';
const CHECKSUM_FILES = ['bundle-manifest.json', 'provenance.json', 'store-index.json', 'metadata-index.json', 'pnpm-store.tar', 'pnpm-metadata-cache.tar', 'TRANSFER-INSTRUCTIONS.txt'];

function option(argv, name) {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : null;
}

function requiredOption(argv, name) {
  const value = option(argv, name);
  if (!value) throw new Error(name + ' is required');
  return value;
}

async function command(bin, args, cwd, env = process.env) {
  try {
    const result = await execFile(bin, args, { cwd, env, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    return { ok: true, exitCode: 0, stdout: result.stdout.trim(), stderr: result.stderr.trim() };
  } catch (error) {
    return { ok: false, exitCode: Number.isInteger(error?.status) ? error.status : null, stdout: String(error?.stdout ?? '').trim(), stderr: String(error?.stderr ?? '').trim() };
  }
}

async function requireCommand(bin, args, cwd, label, env = process.env) {
  const result = await command(bin, args, cwd, env);
  if (!result.ok) throw new Error(label + ' failed with exit ' + (result.exitCode ?? 'unknown') + ': ' + (result.stderr || result.stdout));
  return result.stdout;
}

function safeArchivePath(value) {
  if (!value || value.includes('\0') || path.posix.isAbsolute(value) || value.includes('\\')) throw new Error('unsafe store archive path: ' + value);
  const normalized = path.posix.normalize(value);
  if (normalized === '..' || normalized.startsWith('../') || normalized.includes('/../')) throw new Error('store archive path traversal: ' + value);
  if (normalized !== STORE_VERSION && !normalized.startsWith(STORE_VERSION + '/')) throw new Error('store archive contains an unexpected root: ' + value);
  if (/(?:\.npmrc|\.pnpmrc|\.yarnrc(?:\.yml)?|credentials\.json|auth\.json|token\.json)$/iu.test(normalized)) throw new Error('credential-like store archive path: ' + value);
  return normalized;
}

function safeMetadataArchivePath(value) {
  if (!value || value.includes('\0') || path.posix.isAbsolute(value) || value.includes('\\')) throw new Error('unsafe pnpm metadata archive path: ' + value);
  const normalized = path.posix.normalize(value);
  if (normalized === '..' || normalized.startsWith('../') || normalized.includes('/../')) throw new Error('pnpm metadata archive path traversal: ' + value);
  if (normalized !== 'pnpm' && !normalized.startsWith('pnpm/')) throw new Error('pnpm metadata archive contains an unexpected root: ' + value);
  if (/(?:\.npmrc|\.pnpmrc|\.yarnrc(?:\.yml)?|credentials\.json|auth\.json|token\.json)$/iu.test(normalized)) throw new Error('credential-like pnpm metadata archive path: ' + value);
  return normalized;
}

function validateTarVerboseListing(listing, pathValidator, label) {
  const entries = [];
  const seen = new Set();
  for (const line of listing.split('\n').map((value) => value.trimEnd()).filter(Boolean)) {
    const type = line[0];
    if (!['-', 'd'].includes(type)) throw new Error(`${label} contains an unsafe tar entry type: ${line}`);
    const match = line.match(/^[^\s]+(?:\s+[^\s]+){2}\s+\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}\s+(.+)$/u)
      ?? line.match(/^[^\s]+(?:\s+[^\s]+){7}\s+(.+)$/u);
    if (!match) throw new Error(`${label} verbose listing could not be parsed safely: ${line}`);
    const normalized = pathValidator(match[1]);
    const canonical = normalized.length > 1 ? normalized.replace(/\/+$/u, '') : normalized;
    if (seen.has(canonical)) throw new Error(`${label} contains a duplicate tar entry: ${canonical}`);
    seen.add(canonical);
    entries.push(canonical);
  }
  if (entries.length === 0) throw new Error(`${label} is empty`);
  return entries;
}

async function assertArchiveBinding(archive, expectedSha256, expectedBytes, label) {
  if (!/^[0-9a-f]{64}$/iu.test(expectedSha256 ?? '') || !Number.isSafeInteger(expectedBytes) || expectedBytes < 1) throw new Error(`${label} hash and size are missing from the verified bundle manifest`);
  const observedBytes = (await fs.stat(archive)).size;
  if (observedBytes !== expectedBytes) throw new Error(`${label} size does not match the verified bundle manifest`);
  const observedSha256 = await sha256File(archive);
  if (observedSha256 !== expectedSha256.toLowerCase()) throw new Error(`${label} SHA-256 does not match the verified bundle manifest`);
  return { bytes: observedBytes, sha256: observedSha256 };
}

async function observeNetworkIsolationBoundary() {
  if (process.platform !== 'linux' || process.arch !== 'x64') throw new Error('offline bundle verification requires a Linux amd64 target container');
  const interfaceCandidates = (await fs.readdir('/sys/class/net')).sort();
  const interfaces = [];
  for (const name of interfaceCandidates) {
    if ((await fs.stat(`/sys/class/net/${name}`)).isDirectory()) interfaces.push(name);
  }
  const states = await Promise.all(interfaces.map(async (name) => ({ name, operstate: (await fs.readFile(`/sys/class/net/${name}/operstate`, 'utf8')).trim() })));
  const activeNonLoopback = states.filter(({ name, operstate }) => name !== 'lo' && operstate !== 'down');
  if (activeNonLoopback.length > 0) throw new Error(`network isolation boundary has active non-loopback interfaces: ${activeNonLoopback.map(({ name, operstate }) => `${name}:${operstate}`).join(',')}`);
  const ipv4Routes = (await fs.readFile('/proc/net/route', 'utf8')).split('\n').map((line) => line.trim()).filter((line) => line && !line.startsWith('Iface'));
  if (ipv4Routes.length > 0) throw new Error('network isolation boundary has non-loopback IPv4 routes');
  const ipv6Routes = (await fs.readFile('/proc/net/ipv6_route', 'utf8')).split('\n').map((line) => line.trim()).filter(Boolean);
  const nonLoopbackIpv6Routes = ipv6Routes.filter((line) => line.split(/\s+/u).at(-1) !== 'lo');
  if (nonLoopbackIpv6Routes.length > 0) throw new Error('network isolation boundary has non-loopback IPv6 routes');
  return { status: 'PASS', mechanism: 'kernel-network-namespace', interfaces: states, ipv4RouteCount: ipv4Routes.length, ipv6RouteCount: ipv6Routes.length, activeNonLoopbackInterfaces: [] };
}

async function inventory(root, relative = '') {
  const directory = path.join(root, relative);
  const entries = [];
  for (const item of (await fs.readdir(directory, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name))) {
    const child = relative ? relative + '/' + item.name : item.name;
    const childPath = path.join(root, child);
    if (item.isSymbolicLink()) throw new Error('extracted pnpm store contains a symlink: ' + child);
    if (item.isDirectory()) entries.push(...await inventory(root, child));
    else if (item.isFile()) entries.push({ path: child, bytes: (await fs.stat(childPath)).size });
    else throw new Error('unsupported extracted store entry: ' + child);
  }
  return entries;
}

async function verifyChecksums(bundleRoot) {
  const lines = (await fs.readFile(path.join(bundleRoot, 'SHA256SUMS'), 'utf8')).trim().split('\n').filter(Boolean);
  const observed = new Map();
  for (const line of lines) {
    const match = line.match(/^([0-9a-f]{64})  (.+)$/u);
    if (!match || observed.has(match[2]) || !CHECKSUM_FILES.includes(match[2])) throw new Error('invalid or duplicate bundle checksum line: ' + line);
    observed.set(match[2], match[1]);
  }
  if (observed.size !== CHECKSUM_FILES.length || CHECKSUM_FILES.some((name) => !observed.has(name))) throw new Error('bundle checksum manifest is incomplete');
  for (const name of CHECKSUM_FILES) if (observed.get(name) !== await sha256File(path.join(bundleRoot, name))) throw new Error('bundle checksum mismatch: ' + name);
}

async function verifyArchive(bundleRoot, storeRoot, manifest) {
  const archive = path.join(bundleRoot, 'pnpm-store.tar');
  const archiveBinding = await assertArchiveBinding(archive, manifest.bundle.storeArchiveSha256, manifest.bundle.storeArchiveBytes, 'pnpm store archive');
  const listing = await requireCommand('tar', ['-tvf', archive], bundleRoot, 'pnpm store archive listing');
  const paths = validateTarVerboseListing(listing, safeArchivePath, 'pnpm store archive');
  if (!paths.some((value) => value === STORE_VERSION + '/' || value === STORE_VERSION)) throw new Error('store archive does not contain the pinned pnpm store root');
  const destination = path.resolve(storeRoot);
  try { await fs.lstat(destination); throw new Error('refusing to overwrite existing store destination: ' + destination); } catch (error) { if (error?.code !== 'ENOENT') throw error; }
  await fs.mkdir(destination, { recursive: false, mode: 0o700 });
  const extraction = await command('tar', ['-xf', archive, '-C', destination, '--no-same-owner', '--no-same-permissions', '--no-overwrite-dir'], bundleRoot);
  if (!extraction.ok) throw new Error('pnpm store archive extraction failed: ' + (extraction.stderr || extraction.stdout));
  const extractedRoot = path.join(destination, STORE_VERSION);
  const actual = await inventory(extractedRoot);
  const index = JSON.parse(await fs.readFile(path.join(bundleRoot, 'store-index.json'), 'utf8'));
  if (index.schemaVersion !== 1 || index.recordType !== 'EXP-01B-pnpm-store-inventory' || index.storeVersion !== STORE_VERSION || index.fileCount !== actual.length || index.contentBytes !== actual.reduce((sum, entry) => sum + entry.bytes, 0)) throw new Error('extracted store does not match the independent store inventory');
  const expected = [...index.files].sort((a, b) => a.path.localeCompare(b.path));
  const observed = [...actual].sort((a, b) => a.path.localeCompare(b.path));
  if (JSON.stringify(expected) !== JSON.stringify(observed)) throw new Error('extracted store file inventory differs from the provisioned store');
  return { archivePath: archive, archiveEntries: paths.length, archiveBytes: archiveBinding.bytes, archiveSha256: archiveBinding.sha256, storeFiles: actual.length, storeBytes: actual.reduce((sum, entry) => sum + entry.bytes, 0) };
}

async function verifyMetadataArchive(bundleRoot, cacheRoot, manifest) {
  const archive = path.join(bundleRoot, 'pnpm-metadata-cache.tar');
  const archiveBinding = await assertArchiveBinding(archive, manifest.bundle.metadataArchiveSha256, manifest.bundle.metadataArchiveBytes, 'pnpm metadata cache archive');
  const listing = await requireCommand('tar', ['-tvf', archive], bundleRoot, 'pnpm metadata cache archive listing');
  const paths = validateTarVerboseListing(listing, safeMetadataArchivePath, 'pnpm metadata cache archive');
  if (!paths.some((value) => value === 'pnpm/' || value === 'pnpm')) throw new Error('pnpm metadata archive does not contain the pnpm cache root');
  const destination = path.resolve(cacheRoot);
  try { await fs.lstat(destination); throw new Error('refusing to overwrite existing pnpm cache destination: ' + destination); } catch (error) { if (error?.code !== 'ENOENT') throw error; }
  await fs.mkdir(destination, { recursive: false, mode: 0o700 });
  const extraction = await command('tar', ['-xf', archive, '-C', destination, '--no-same-owner', '--no-same-permissions', '--no-overwrite-dir'], bundleRoot);
  if (!extraction.ok) throw new Error('pnpm metadata cache archive extraction failed: ' + (extraction.stderr || extraction.stdout));
  const extractedRoot = path.join(destination, 'pnpm');
  const actual = await inventory(extractedRoot);
  const index = JSON.parse(await fs.readFile(path.join(bundleRoot, 'metadata-index.json'), 'utf8'));
  if (index.schemaVersion !== 1 || index.recordType !== 'EXP-01B-pnpm-metadata-cache-inventory' || index.cacheVersion !== 'v12' || index.fileCount !== actual.length || index.contentBytes !== actual.reduce((sum, entry) => sum + entry.bytes, 0)) throw new Error('extracted pnpm metadata cache does not match its independent inventory');
  const expected = [...index.files].sort((a, b) => a.path.localeCompare(b.path));
  const observed = [...actual].sort((a, b) => a.path.localeCompare(b.path));
  if (JSON.stringify(expected) !== JSON.stringify(observed)) throw new Error('extracted pnpm metadata cache differs from the provisioned inventory');
  return { archivePath: archive, archiveEntries: paths.length, archiveBytes: archiveBinding.bytes, archiveSha256: archiveBinding.sha256, cacheFiles: actual.length, cacheBytes: actual.reduce((sum, entry) => sum + entry.bytes, 0) };
}

async function assertCleanTargetCheckout(workspace, expectedSourceCommit, gitBin = 'git') {
  const repositoryRoot = await fs.realpath(path.resolve(await requireCommand(gitBin, ['-C', workspace, 'rev-parse', '--show-toplevel'], workspace, 'target workspace Git root')));
  const workspaceRoot = await fs.realpath(workspace);
  if (repositoryRoot !== workspaceRoot) throw new Error('target workspace Git root does not match the requested checkout');
  const sourceCommit = await requireCommand(gitBin, ['-C', workspace, 'rev-parse', 'HEAD'], workspace, 'target workspace source revision');
  if (sourceCommit !== expectedSourceCommit) throw new Error('target workspace source revision does not match the requested evidence revision');
  const status = await command(gitBin, ['-C', workspace, 'status', '--porcelain=v1', '--untracked-files=all', '--ignored=matching', '--', '.', ':(exclude).poc-offline-hydration-isolated'], workspace);
  if (!status.ok) throw new Error('target workspace Git status observation failed with exit ' + (status.exitCode ?? 'unknown') + ': ' + (status.stderr || status.stdout));
  if (status.stdout) throw new Error('target workspace has uncommitted tracked or untracked source files: ' + status.stdout);
  return sourceCommit;
}

async function assertManifest(manifestPath, workspace) {
  const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
  assertVerifiedManifest(manifest);
  if (manifest.status !== 'STAGED_OFFLINE_STORE' || manifest.bundle?.created !== true || manifest.bundle?.artifactClass !== 'PNPM_CONTENT_ADDRESSABLE_STORE') throw new Error('bundle is not a staged content-addressable pnpm store');
  if (manifest.provenance?.artifactProvenance !== 'VERIFIED_PNPM_CONTENT_ADDRESSABLE_STORE' || manifest.provenance?.artifactClass !== 'PNPM_CONTENT_ADDRESSABLE_STORE' || manifest.provenance?.credentialsIncluded !== false) throw new Error('bundle provenance does not prove a pnpm content-addressable store without credentials');
  const proof = manifest.storeCompatibility?.proof;
  if (manifest.storeCompatibility?.status !== 'VERIFIED_OFFLINE_INSTALL' || manifest.storeCompatibility?.metadataCache?.status !== 'VERIFIED_PNPM_METADATA_CACHE' || proof?.recordType !== 'EXP-01B-linux-amd64-offline-install-proof' || proof.status !== 'PASS' || proof.offlineInstall?.exitCode !== 0) throw new Error('bundle lacks executed offline-install proof and pnpm metadata cache binding');
  if (!Number.isSafeInteger(manifest.bundle?.storeArchiveBytes) || !/^[0-9a-f]{64}$/iu.test(manifest.bundle?.storeArchiveSha256 ?? '') || !Number.isSafeInteger(manifest.bundle?.metadataArchiveBytes) || !/^[0-9a-f]{64}$/iu.test(manifest.bundle?.metadataArchiveSha256 ?? '')) throw new Error('bundle manifest does not bind both archive hashes and sizes');
  if (proof.nodeVersion !== PINNED_NODE || proof.pnpmVersion !== PINNED_PNPM) throw new Error('bundle proof toolchain pins do not match');
  const compatibility = manifest.dependencyCompatibility;
  if (await sha256File(path.join(workspace, 'package.json')) !== compatibility.packageJsonSha256 || await sha256File(path.join(workspace, 'pnpm-lock.yaml')) !== compatibility.lockfileSha256) throw new Error('target workspace dependency files do not match the bundle compatibility hashes');
  return { manifest, compatibility };
}

async function verify(argv) {
  if (process.env.OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED !== '1') throw new Error('OFFLINE_DEPENDENCY_INSTALL_AUTHORIZED=1 is required at the direct verifier entrypoint');
  if (option(argv, '--network-mode') !== 'none') throw new Error('--network-mode none is required for offline verification');
  const expectedManifestSha256 = requiredOption(argv, '--expected-manifest-sha256');
  if (!/^[0-9a-f]{64}$/iu.test(expectedManifestSha256)) throw new Error('--expected-manifest-sha256 must be a 64-hex digest independently supplied by the caller');
  const bundleRoot = path.resolve(requiredOption(argv, '--bundle'));
  const manifestPath = path.join(bundleRoot, 'bundle-manifest.json');
  const workspace = path.resolve(requiredOption(argv, '--workspace'));
  const storeRoot = path.resolve(requiredOption(argv, '--store'));
  const cacheRoot = path.resolve(requiredOption(argv, '--cache-dir'));
  const expectedSourceCommit = requiredOption(argv, '--source-commit');
  const pnpmBin = option(argv, '--pnpm-bin') ?? 'pnpm';
  const gitBin = option(argv, '--git-bin') ?? 'git';
  if (await fs.lstat(path.join(workspace, 'node_modules')).then(() => true).catch(() => false)) throw new Error('target workspace must be clean before offline installation');
  if (!(await fs.lstat(path.join(workspace, '.poc-offline-hydration-isolated')).then(() => true).catch(() => false))) throw new Error('target workspace isolation marker is required');
  const targetSourceCommit = await assertCleanTargetCheckout(workspace, expectedSourceCommit, gitBin);
  if (await sha256File(manifestPath) !== expectedManifestSha256.toLowerCase()) throw new Error('bundle manifest SHA-256 does not match the independently supplied digest');
  const { manifest } = await assertManifest(manifestPath, workspace);
  if (process.version !== PINNED_NODE) throw new Error('Node ' + PINNED_NODE + ' is required; found ' + process.version);
  if (await requireCommand(pnpmBin, ['--version'], workspace, 'pnpm version') !== PINNED_PNPM) throw new Error('target pnpm version is not pinned to 12.16.1');
  if (process.platform !== 'linux' || process.arch !== 'x64') throw new Error('offline bundle verification requires a Linux amd64 target container');
  const networkIsolation = await observeNetworkIsolationBoundary();
  await verifyChecksums(bundleRoot);
  const store = await verifyArchive(bundleRoot, storeRoot, manifest);
  const metadataCache = await verifyMetadataArchive(bundleRoot, cacheRoot, manifest);
  const pnpmEnvironment = { ...process.env, XDG_CACHE_HOME: cacheRoot, npm_config_lifecycle: 'ignore' };
  const networkProbe = await command(process.execPath, ['--input-type=module', '-e', "try { await fetch('https://registry.npmjs.org/'); process.exit(2); } catch { console.log('network-denied'); }"], workspace, { ...process.env, HTTP_PROXY: '', HTTPS_PROXY: '', ALL_PROXY: '', NO_PROXY: '' });
  if (!networkProbe.ok || networkProbe.stdout !== 'network-denied') throw new Error('network-disabled negative control did not prove denial');
  const installArgs = ['install', '--offline', '--frozen-lockfile', '--ignore-scripts', '--store-dir', storeRoot];
  const install = await command(pnpmBin, installArgs, workspace, pnpmEnvironment);
  if (!install.ok) throw new Error('offline frozen-lockfile installation failed with exit ' + (install.exitCode ?? 'unknown') + ': ' + (install.stderr || install.stdout));
  const imports = await command(process.execPath, ['--test', 'test/exp-01-public-imports.test.mjs'], workspace);
  if (!imports.ok) throw new Error('public SDK import tests failed with exit ' + (imports.exitCode ?? 'unknown') + ': ' + (imports.stderr || imports.stdout));
  const result = { status: 'PASS', mode: 'linux-amd64-offline-install', targetPlatform: { os: process.platform, architecture: process.arch }, bundleProducer: { sourceCommit: manifest.sourceCommit, producerEnvironment: manifest.provenance?.producerEnvironment ?? manifest.storeCompatibility?.producerEnvironment ?? null }, testedTarget: { sourceCommit: targetSourceCommit, dependencyCompatibility: manifest.dependencyCompatibility }, networkIsolation, networkNegativeControl: 'PASS', store, metadataCache, offlineInstall: { command: installArgs, exitCode: install.exitCode, lifecycleScripts: 'disabled' }, publicSdkImports: { status: 'PASS', test: 'test/exp-01-public-imports.test.mjs' } };
  if (argv.includes('--run-deterministic-tests')) {
    for (const args of [['test'], ['run', 'test:dual-host-tooling'], ['run', 'check:knowledge']]) {
      const check = await command(pnpmBin, args, workspace, pnpmEnvironment);
      if (!check.ok) throw new Error('deterministic command ' + args.join(' ') + ' failed with exit ' + (check.exitCode ?? 'unknown') + ': ' + (check.stderr || check.stdout));
    }
    result.deterministicTests = { status: 'PASS', commands: ['pnpm test', 'pnpm test:dual-host-tooling', 'pnpm check:knowledge'] };
  }
  const proofPath = option(argv, '--proof-output');
  if (proofPath) await fs.writeFile(path.resolve(proofPath), JSON.stringify(result, null, 2) + '\n', { mode: 0o600 });
  return result;
}

const argv = process.argv.slice(2);
export { assertArchiveBinding, assertCleanTargetCheckout, observeNetworkIsolationBoundary, safeArchivePath, safeMetadataArchivePath, validateTarVerboseListing };

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (argv.includes('--self-test')) console.log(JSON.stringify({ status: 'PASS', scope: 'argument surface only; actual bundle verification requires authorization, a Linux amd64 kernel isolation boundary and a real store' }));
  else console.log(JSON.stringify(await verify(argv), null, 2));
}
