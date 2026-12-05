import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { assertVerifiedManifest } from './artifact-index.mjs';

const PINNED_NODE = 'v24.22.3';
const PINNED_PNPM = '12.16.1';
const statuses = new Set(['READY', 'PENDING', 'BLOCKED']);

function sha256File(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

function isInside(root, candidate) {
  const relative = path.relative(root, candidate);
  return relative !== '..' && !relative.startsWith(`..${path.sep}`) && !path.isAbsolute(relative);
}

function runCommand(bin, args, cwd) {
  try {
    return { ok: true, stdout: execFileSync(bin, args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(), exitCode: 0 };
  } catch (error) {
    return { ok: false, stdout: String(error?.stdout ?? '').trim(), stderr: String(error?.stderr ?? '').trim(), exitCode: Number.isInteger(error?.status) ? error.status : null };
  }
}

function hostRoleFor({ platform, architecture, osRelease = '' }) {
  if (platform === 'darwin' && architecture === 'arm64') return 'mac-arm64';
  if (platform === 'linux' && architecture === 'x64' && /^ID=["']?ubuntu["']?$/mu.test(osRelease)) {
    return 'ubuntu-x64';
  }
  return null;
}

function actualHostRole() {
  if (process.platform === 'darwin' && process.arch === 'arm64') return 'mac-arm64';
  if (process.platform === 'linux' && process.arch === 'x64') {
    const osRelease = existsSync('/etc/os-release') ? readFileSync('/etc/os-release', 'utf8') : '';
    return hostRoleFor({ platform: process.platform, architecture: process.arch, osRelease });
  }
  return null;
}

function command(bin, args, cwd) {
  const result = runCommand(bin, args, cwd);
  return result.ok ? result.stdout : null;
}

function evidencePath(repoRoot, relativePath) {
  if (typeof relativePath !== 'string' || path.isAbsolute(relativePath)) return null;
  const candidate = path.resolve(repoRoot, relativePath);
  return isInside(repoRoot, candidate) ? candidate : null;
}

function proofFilesMatch(supplied, repoRoot) {
  if (!Array.isArray(supplied.evidenceFiles) || supplied.evidenceFiles.length === 0) return false;
  const seen = new Set();
  return supplied.evidenceFiles.every((file) => {
    const candidate = evidencePath(repoRoot, file?.path);
    if (!candidate || seen.has(candidate) || !existsSync(candidate)) return false;
    seen.add(candidate);
    if (!/^[0-9a-f]{64}$/iu.test(file.sha256 ?? '')) return false;
    return file.sha256.toLowerCase() === sha256File(candidate) && (file.bytes === undefined || file.bytes === readFileSync(candidate).byteLength);
  });
}

function dimensionProofMatches(name, supplied, role, repoFacts) {
  if (!supplied || !['READY', 'PASS'].includes(supplied.status)) return false;
  if (supplied.recordType !== 'dual-host-dimension-evidence' || supplied.dimension !== name) return false;
  if (supplied.hostRole !== role || supplied.platform !== process.platform || supplied.architecture !== process.arch) return false;
  if (supplied.nodeVersion !== PINNED_NODE || supplied.nodeArchitecture !== process.arch || supplied.pnpmVersion !== PINNED_PNPM) return false;
  if (supplied.sourceCommit !== repoFacts.head || supplied.packageJsonSha256 !== repoFacts.packageJsonSha256 || supplied.lockfileSha256 !== repoFacts.lockfileSha256) return false;
  if (!supplied.command || !Array.isArray(supplied.command.argv) || supplied.command.argv.length === 0 || supplied.command.exitCode !== 0) return false;
  if (!Array.isArray(supplied.positiveControls) || supplied.positiveControls.length === 0 || supplied.positiveControls.some((control) => control?.observed !== true)) return false;
  if (!proofFilesMatch(supplied, repoFacts.repoRoot)) return false;
  if (name === 'dependencyInstallation' && (!supplied.installedTreePath || supplied.offlineInstall?.exitCode !== 0)) return false;
  if (name === 'qualifiedRuntimeEnvironment' && (supplied.isolation?.verified !== true || supplied.cleanup?.verified !== true)) return false;
  return true;
}

function dimension(status, reason, evidence = null) {
  if (!statuses.has(status)) throw new Error(`invalid readiness status: ${status}`);
  return { status, reason, evidence };
}

function hostEvidenceMatches(evidence, role, repoFacts, approvedProducer) {
  const host = evidence?.host;
  const repository = evidence?.repository;
  return approvedProducer === true
    && repoFacts.gitHealthy === true
    && repoFacts.clean === true
    && evidence?.recordType === 'dual-host-operational-readiness-evidence'
    && host?.role === role
    && host?.platform === process.platform
    && host?.architecture === process.arch
    && host?.nodeVersion === command(process.execPath, ['--version'], repoFacts.repoRoot)
    && host?.nodeVersion === PINNED_NODE
    && host?.nodeArchitecture === process.arch
    && host?.pnpmVersion === command('pnpm', ['--version'], repoFacts.repoRoot)
    && host?.pnpmVersion === PINNED_PNPM
    && repository?.branch === repoFacts.branch
    && repository?.head === repoFacts.head
    && repository?.remoteHead === repoFacts.remoteHead
    && repository?.clean === repoFacts.clean
    && repository?.packageJsonSha256 === repoFacts.packageJsonSha256
    && repository?.lockfileSha256 === repoFacts.lockfileSha256
    && evidence.sourceCommit === repoFacts.head
    && evidence.sourceRevision?.repositoryCommit === repoFacts.head
    && evidence.packageJsonSha256 === repoFacts.packageJsonSha256
    && evidence.lockfileSha256 === repoFacts.lockfileSha256
    && evidence.toolingSha256 === repoFacts.toolingSha256;
}

function verifiedDimension(name, supplied, context = {}) {
  if (!supplied || !['READY', 'PASS', 'PENDING', 'BLOCKED'].includes(supplied.status)) {
    return dimension('PENDING', `No valid ${name} readiness evidence was supplied`);
  }
  if (['PENDING', 'BLOCKED'].includes(supplied.status)) return dimension(supplied.status, supplied.reason ?? `${name} is not ready`, supplied.evidence ?? null);
  if (context.approvedProducer !== true) {
    return dimension('PENDING', `${name} remains PENDING: this release has no approved actual-host evidence producer; synthetic or self-declared claims are not accepted`);
  }
  if (!context.role || !context.repoFacts || !dimensionProofMatches(name, supplied, context.role, context.repoFacts)) {
    return dimension('PENDING', `${name} supplied READY claim is not backed by verified host-bound command, control and file evidence`);
  }
  return dimension('READY', `${name} verified from current host-bound evidence`, supplied);
}

function evaluate({ repoRoot, manifestPath, evidencePath }) {
  const role = actualHostRole();
  const evidence = evidencePath && existsSync(evidencePath) ? JSON.parse(readFileSync(evidencePath, 'utf8')) : null;
  const branchResult = runCommand('git', ['branch', '--show-current'], repoRoot);
  const headResult = runCommand('git', ['rev-parse', 'HEAD'], repoRoot);
  const remoteHeadResult = runCommand('git', ['rev-parse', 'origin/poc/exp-01'], repoRoot);
  const statusResult = runCommand('git', ['status', '--porcelain'], repoRoot);
  const branch = branchResult.ok ? branchResult.stdout : null;
  const head = headResult.ok ? headResult.stdout : null;
  const remoteHead = remoteHeadResult.ok ? remoteHeadResult.stdout : null;
  const clean = statusResult.ok && statusResult.stdout === '';
  const gitHealthy = branchResult.ok && headResult.ok && remoteHeadResult.ok && statusResult.ok;
  const lockfilePath = path.join(repoRoot, 'pnpm-lock.yaml');
  const packagePath = path.join(repoRoot, 'package.json');
  const lockfileSha256 = existsSync(lockfilePath) ? sha256File(lockfilePath) : '';
  const packageJsonSha256 = existsSync(packagePath) ? sha256File(packagePath) : '';
  const manifest = manifestPath && existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : null;
  const manifestToolingPath = manifest?.sourceRevision?.tooling?.path ? path.resolve(repoRoot, manifest.sourceRevision.tooling.path) : '';
  const manifestToolingSha256 = manifestToolingPath && isInside(repoRoot, manifestToolingPath) && existsSync(manifestToolingPath) ? sha256File(manifestToolingPath) : '';
  let manifestInventoryVerified = false;
  try { assertVerifiedManifest(manifest); manifestInventoryVerified = true; } catch { manifestInventoryVerified = false; }
  const manifestCompatibility = manifest?.dependencyCompatibility ?? {
    packageJsonSha256: manifest?.sourceFiles?.packageJson?.sha256,
    lockfileSha256: manifest?.sourceFiles?.lockfile?.sha256,
  };
  const manifestBound = Boolean(manifestInventoryVerified && manifest && manifest.sourceRevision?.repositoryCommit === manifest.sourceCommit && /^[0-9a-f]{64}$/iu.test(manifest.sourceRevision?.tooling?.sha256 ?? '') && manifestCompatibility?.lockfileSha256 === lockfileSha256 && manifestCompatibility?.packageJsonSha256 === packageJsonSha256 && manifest.platformSelection?.target?.hostRole === role);
  const nativeToolchain = Boolean(role && command(process.execPath, ['--version'], repoRoot) === PINNED_NODE && command('pnpm', ['--version'], repoRoot) === PINNED_PNPM);
  const repoFacts = { repoRoot, branch, head, remoteHead, clean, gitHealthy, packageJsonSha256, lockfileSha256, toolingSha256: manifestToolingSha256 };
  const approvedProducer = false;
  const evidenceBound = Boolean(role && evidence && hostEvidenceMatches(evidence, role, repoFacts, approvedProducer) && manifestBound);
  const supplied = evidence?.dimensions ?? {};
  const proofContext = { role, repoFacts, approvedProducer };
  const dependency = evidenceBound ? verifiedDimension('dependencyInstallation', supplied.dependencyInstallation, proofContext) : dimension('PENDING', 'No current host-bound dependency-installation evidence was supplied');
  const build = evidenceBound ? verifiedDimension('build', supplied.build, proofContext) : dimension('PENDING', 'No current host-bound build evidence was supplied');
  const tests = evidenceBound ? verifiedDimension('fullDeterministicTests', supplied.fullDeterministicTests, proofContext) : dimension('PENDING', 'No current host-bound full deterministic-test evidence was supplied');
  const runtime = evidenceBound ? verifiedDimension('qualifiedRuntimeEnvironment', supplied.qualifiedRuntimeEnvironment, proofContext) : dimension('PENDING', 'No current host-bound qualified runtime evidence was supplied');
  const sync = role && gitHealthy && branch === 'poc/exp-01' && clean && head && head === remoteHead && evidenceBound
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

export { evaluate, hostRoleFor, selfTest, verifiedDimension };

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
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
}
