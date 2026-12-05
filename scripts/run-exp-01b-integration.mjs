import { createHash, randomUUID } from 'node:crypto';
import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import os, { networkInterfaces } from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isCompleteIsolationProof } from '../experiments/exp-01/isolation-contracts.mjs';
import { brokerSocketPathInfo } from '../experiments/exp-01/socket-path.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nodePath = process.execPath;
const expectedRepoRoot = path.join(os.homedir(), 'Developer', 'mkt-agents-poc');
const expectedNodePath = path.join(os.homedir(), '.nvm', 'versions', 'node', 'v24.22.3', 'bin', 'node');
const sandboxExec = '/usr/bin/sandbox-exec';
const probePath = path.join(repoRoot, 'experiments', 'exp-01', 'isolation-probe.mjs');
const fixtureServerPath = path.join(repoRoot, 'experiments', 'exp-01', 'isolation-fixture-server.mjs');
const runtimePath = path.join(repoRoot, 'experiments', 'exp-01', 'checkpoint-b-runtime.mjs');
const profileTemplatePath = path.join(repoRoot, 'experiments', 'exp-01', 'loopback-local-ipc.sb.template');
const runtimeRoot = path.join(repoRoot, '.poc-local', 'retry-x01-b');
const defaultProof = path.join(runtimeRoot, 'isolation-proof.json');
const privateTempParent = '/private/tmp';
const profileTemplateRelative = path.relative(repoRoot, profileTemplatePath);
const profileDigest = createHash('sha256').update(readFileSync(profileTemplatePath)).digest('hex');

function parseArgs(argv) {
  const options = { profile: profileTemplatePath, proof: defaultProof };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--profile') options.profile = path.resolve(argv[++index]);
    else if (arg === '--proof') options.proof = path.resolve(argv[++index]);
    else if (arg === '--probe-only') options.probeOnly = true;
    else if (arg === '--help') {
      console.log('Usage: EXP01B_AUTHORIZED=1 node scripts/run-exp-01b-integration.mjs [--probe-only] [--profile reviewed-template] [--proof path]');
      options.help = true;
    } else throw new Error(`unknown argument: ${arg}`);
  }
  return options;
}

function directExecution() {
  return process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
}

function sanitizedEnv(extra = {}) {
  const options = extra.options;
  const overrides = { ...extra };
  delete overrides.options;
  return {
    PATH: `${path.dirname(nodePath)}:/usr/bin:/bin`,
    HOME: path.join(runtimeRoot, 'home'),
    TMPDIR: options.ipcRoot,
    NODE_NO_WARNINGS: '1',
    OPENCLAW_STATE_DIR: path.join(runtimeRoot, 'state'),
    OPENCLAW_CONFIG_PATH: path.join(runtimeRoot, 'config', 'openclaw.json'),
    OPENCLAW_WORKSPACE_DIR: path.join(runtimeRoot, 'workspace'),
    OPENCLAW_SKIP_CHANNELS: '1',
    ...overrides,
  };
}

function findNonLoopbackIPv4() {
  for (const entries of Object.values(networkInterfaces())) {
    for (const entry of entries ?? []) {
      if (entry.family === 'IPv4' && !entry.internal && entry.address !== '127.0.0.1') return entry.address;
    }
  }
  return null;
}

function allocatePrivateTempRoot() {
  const parentSupplied = privateTempParent;
  const parentCanonical = realpathSync(parentSupplied);
  if (parentCanonical !== '/private/tmp') throw new Error(`unexpected private temp parent: ${parentCanonical}`);
  let supplied;
  try {
    supplied = mkdtempSync(path.join(parentCanonical, 'exp01b-'));
    const canonical = realpathSync(supplied);
    chmodSync(canonical, 0o700);
    const stat = lstatSync(canonical);
    if (!stat.isDirectory() || stat.uid !== process.getuid?.() || (stat.mode & 0o077) !== 0) {
      throw new Error('allocated runtime temp root is not a private user-owned directory');
    }
    if (readdirSync(canonical).length !== 0) throw new Error('allocated runtime temp root is not empty');
    const socket = brokerSocketPathInfo(canonical);
    if (socket.fallbackRequired || !socket.safeMargin) {
      throw new Error(`broker socket path is unsafe: ${socket.socketPathBytes} bytes, margin ${socket.socketPathMarginBytes}`);
    }
    return {
      supplied,
      canonical,
      parentSupplied,
      parentCanonical,
      ownershipUid: stat.uid,
      mode: stat.mode & 0o777,
      socket,
    };
  } catch (error) {
    if (supplied) rmSync(supplied, { recursive: true, force: true });
    throw error;
  }
}

function prepareProtectedFixture(options) {
  options.protectedRoot = path.join(options.ipcRoot, 'protected-fixture');
  options.protectedPath = path.join(options.protectedRoot, 'synthetic-secret.txt');
  mkdirSync(options.protectedRoot, { recursive: true, mode: 0o700 });
  writeFileSync(options.protectedPath, 'synthetic-protected-fixture\n', { mode: 0o600 });
  if (readFileSync(options.protectedPath, 'utf8') !== 'synthetic-protected-fixture\n') {
    throw new Error('protected fixture positive control could not be established');
  }
}

function cleanupPrivateTempRoot(info) {
  if (!info?.canonical) return;
  const current = realpathSync(info.canonical);
  if (current !== info.canonical) throw new Error('refusing to clean a changed runtime temp root');
  rmSync(info.canonical, { recursive: true, force: true });
}

function requireFile(filePath, label) {
  if (!existsSync(filePath)) throw new Error(`${label} does not exist: ${filePath}`);
}

function verifyOwnerToolchainAndWorkspace() {
  const actualRoot = realpathSync(repoRoot);
  const authorizedRoot = realpathSync(expectedRepoRoot);
  if (actualRoot !== authorizedRoot) throw new Error(`refusing integration launch: expected internal workspace ${authorizedRoot}, got ${actualRoot}`);
  requireFile(expectedNodePath, 'pinned Node v24.22.3 executable');
  if (realpathSync(nodePath) !== realpathSync(expectedNodePath) || process.version !== 'v24.22.3' || process.arch !== 'arm64') {
    throw new Error(`refusing integration launch: pinned Node v24.22.3 ARM64 is required; got ${nodePath} ${process.version} ${process.arch}`);
  }
}

function verifyReviewedProfile(profilePath) {
  const canonical = realpathSync(profilePath);
  if (canonical !== realpathSync(profileTemplatePath)) throw new Error('refusing integration launch: only the reviewed profile template is allowed');
  const profileSource = readFileSync(canonical, 'utf8');
  const boundaryReview = reviewProfileBoundary(profileSource);
  if (!boundaryReview.qualified) {
    throw new Error(`refusing integration launch: reviewed macOS profile is not a qualified fail-closed boundary (${boundaryReview.findings.join('; ')}); dedicated isolated execution environment required`);
  }
  const actualDigest = createHash('sha256').update(profileSource).digest('hex');
  if (actualDigest !== profileDigest) throw new Error('refusing integration launch: reviewed profile digest mismatch');
  return { canonical, digest: actualDigest };
}

export function reviewProfileBoundary(profileSource) {
  const findings = [];
  const hasAllowDefault = /\(allow\s+default\)/u.test(profileSource);
  const hasDefaultInboundDeny = /\(deny\s+network-inbound\)/u.test(profileSource);
  const hasDefaultBindDeny = /\(deny\s+network-bind\)/u.test(profileSource);
  const hasDefaultFilesystemDeny = /\(deny\s+file-(?:read|write)\*/u.test(profileSource);
  if (hasAllowDefault) findings.push('allow-default grants unspecified resources');
  if (!hasDefaultInboundDeny) findings.push('no default network-inbound denial');
  if (!hasDefaultBindDeny) findings.push('no default network-bind denial');
  if (!hasDefaultFilesystemDeny || hasAllowDefault) findings.push('filesystem access is not fail-closed');
  return {
    qualified: findings.length === 0,
    findings,
    loopbackRulesPresent: /\(allow\s+network-(?:outbound|inbound|bind)[\s\S]*?localhost/u.test(profileSource),
    privateIpcRulesPresent: /\(allow\s+network-(?:bind|outbound)[\s\S]*?unix-socket/u.test(profileSource),
  };
}

function sandboxArguments(options, command) {
  return [
    '-D', `ISOLATED_ROOT=${options.ipcRoot}`,
    '-D', `PROTECTED_ROOT=${options.protectedRoot}`,
    '-D', `USER_OPENCLAW_ROOT=${path.join(os.homedir(), '.openclaw')}`,
    '-D', `USER_KEYCHAIN_ROOT=${path.join(os.homedir(), 'Library', 'Keychains')}`,
    '-f', options.profile,
    ...command,
  ];
}

async function waitForFixtureReady(child, readyPath) {
  const deadline = Date.now() + 5000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error(`controlled fixture server exited with ${child.exitCode}`);
    if (existsSync(readyPath)) {
      const fixture = JSON.parse(readFileSync(readyPath, 'utf8'));
      if (fixture.positiveControl !== true || !fixture.address || !Number.isInteger(fixture.port)) {
        throw new Error('controlled non-loopback fixture did not provide a positive control');
      }
      return fixture;
    }
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  throw new Error('controlled non-loopback fixture did not become ready');
}

async function stopFixture(child) {
  if (!child || child.exitCode !== null) return;
  child.kill('SIGTERM');
  await Promise.race([
    new Promise((resolve) => child.once('exit', resolve)),
    new Promise((resolve) => setTimeout(resolve, 5000)),
  ]);
  if (child.exitCode === null) {
    child.kill('SIGKILL');
    await Promise.race([
      new Promise((resolve) => child.once('exit', resolve)),
      new Promise((resolve) => setTimeout(resolve, 5000)),
    ]);
  }
}

async function startFixture(options) {
  const host = findNonLoopbackIPv4();
  if (!host) throw new Error('no non-loopback IPv4 interface is available for the controlled positive endpoint');
  throw new Error('refusing to create a non-loopback fixture on a host interface; dedicated isolated execution environment is required');
  const readyPath = path.join(options.ipcRoot, 'non-loopback-fixture.json');
  const child = spawn(nodePath, [fixtureServerPath, '--address', host, '--ready', readyPath], {
    cwd: repoRoot,
    env: sanitizedEnv({ options }),
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  try {
    const fixture = await waitForFixtureReady(child, readyPath);
    options.nonLoopbackFixture = fixture;
    return child;
  } catch (error) {
    await stopFixture(child);
    throw error;
  }
}

function completeMandatoryProof(proof, options) {
  return isCompleteIsolationProof(proof, {
    attemptId: options.attemptId,
    profileDigest: options.profileDigest,
    profileTemplate: profileTemplateRelative,
    canonicalTempRoot: options.ipcRoot,
  });
}

function runProbe(options) {
  const probeEnv = sanitizedEnv({
    options,
    EXP01B_ATTEMPT_ID: options.attemptId,
    EXP01B_PROFILE_DIGEST: options.profileDigest,
    EXP01B_PROFILE_TEMPLATE: profileTemplateRelative,
    EXP01B_ISOLATED_ROOT: options.ipcRoot,
    EXP01B_SANDBOX_PROFILE: options.profile,
    EXP01B_USER_OPENCLAW_ROOT: path.join(os.homedir(), '.openclaw'),
    EXP01B_USER_KEYCHAIN_ROOT: path.join(os.homedir(), 'Library', 'Keychains'),
    EXP01B_NON_LOOPBACK_FIXTURE_READY: path.join(options.ipcRoot, 'non-loopback-fixture.json'),
    EXP01B_NON_LOOPBACK_HOST: options.nonLoopbackFixture.address,
    EXP01B_NON_LOOPBACK_PORT: String(options.nonLoopbackFixture.port),
    EXP01B_NON_LOOPBACK_POSITIVE: '1',
  });
  const result = spawnSync(nodePath, [
    probePath,
    options.ipcRoot,
    options.proof,
    options.protectedPath,
  ], { cwd: repoRoot, env: probeEnv, encoding: 'utf8', timeout: 15_000 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`isolation probe failed with exit ${result.status}: ${result.stderr.trim()}`);
  const proof = JSON.parse(readFileSync(options.proof, 'utf8'));
  if (!completeMandatoryProof(proof, options)) throw new Error('isolation probe did not produce a complete current-attempt proof');
  return proof;
}

function runRuntime(options) {
  const runtimeEnv = sanitizedEnv({
    options,
    EXP01B_AUTHORIZED: '1',
    EXP01B_LAUNCHER_CONTEXT: 'verified-probes-v2',
    EXP01B_ISOLATION_PROOF: options.proof,
    EXP01B_SANDBOX_PROFILE: options.profile,
    EXP01B_PROFILE_DIGEST: options.profileDigest,
    EXP01B_PROFILE_TEMPLATE: profileTemplateRelative,
    EXP01B_ATTEMPT_ID: options.attemptId,
    EXP01B_ISOLATED_ROOT: options.ipcRoot,
    EXP01B_PROTECTED_ROOT: options.protectedRoot,
    EXP01B_EVIDENCE_RUN: 'owner-x01-04',
  });
  return spawnSync(sandboxExec, sandboxArguments(options, [nodePath, runtimePath]), {
    cwd: repoRoot,
    env: runtimeEnv,
    stdio: 'inherit',
    timeout: 180_000,
    killSignal: 'SIGTERM',
  });
}

async function main() {
  if (process.env.EXP01B_AUTHORIZED !== '1') throw new Error('refusing integration launch: EXP01B_AUTHORIZED=1 is required');
  verifyOwnerToolchainAndWorkspace();
  const options = parseArgs(process.argv.slice(2));
  if (options.help) return;
  const reviewedProfile = verifyReviewedProfile(options.profile);
  options.profile = reviewedProfile.canonical;
  options.profileDigest = reviewedProfile.digest;
  options.attemptId = `owner-x01-04-${randomUUID()}`;

  let tempInfo;
  let fixture;
  try {
    tempInfo = allocatePrivateTempRoot();
    options.ipcRoot = tempInfo.canonical;
    prepareProtectedFixture(options);
    requireFile(probePath, 'isolation probe');
    requireFile(fixtureServerPath, 'controlled fixture server');
    requireFile(runtimePath, 'runtime executable');
    fixture = await startFixture(options);
    const proof = runProbe(options);
    console.log(`Isolation proof PASS: loopback=${proof.loopbackSucceeded} privateIpc=${proof.privateIpcSucceeded} fsWatch=${proof.filesystemNotificationsSucceeded} nonLoopbackDenied=${proof.nonLoopbackDenied}`);
    if (options.probeOnly) {
      console.log(JSON.stringify({ status: 'PASS', attemptId: options.attemptId, profileDigest: options.profileDigest, proof, gatewayStarted: false }, null, 2));
      return;
    }
    const result = runRuntime(options);
    if (result.error) throw result.error;
    process.exitCode = result.status ?? 1;
  } finally {
    await stopFixture(fixture);
    try { cleanupPrivateTempRoot(tempInfo); } catch (error) {
      console.error(`Checkpoint B temp-root cleanup failed: ${error.message}`);
      process.exitCode = 78;
    }
  }
}

if (directExecution()) {
  main().catch((error) => {
    console.error(`Checkpoint B integration launch refused: ${error.message}`);
    process.exitCode = 78;
  });
}
