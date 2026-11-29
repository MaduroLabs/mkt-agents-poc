import { chmodSync, existsSync, lstatSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { brokerSocketPathInfo } from '../experiments/exp-01/socket-path.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nodePath = process.execPath;
const expectedRepoRoot = path.join(os.homedir(), 'Developer', 'mkt-agents-poc');
const expectedNodePath = path.join(os.homedir(), '.nvm', 'versions', 'node', 'v24.22.3', 'bin', 'node');
const sandboxExec = '/usr/bin/sandbox-exec';
const probePath = path.join(repoRoot, 'experiments', 'exp-01', 'isolation-probe.mjs');
const runtimePath = path.join(repoRoot, 'experiments', 'exp-01', 'checkpoint-b-runtime.mjs');
const runtimeRoot = path.join(repoRoot, '.poc-local', 'retry-x01-b');
const defaultProfile = path.join(runtimeRoot, 'loopback-local-ipc.sb');
const defaultProof = path.join(runtimeRoot, 'isolation-proof.json');
const privateTempParent = '/private/tmp';

function parseArgs(argv) {
  const options = { profile: defaultProfile, proof: defaultProof, root: runtimeRoot };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--profile') options.profile = path.resolve(argv[++index]);
    else if (arg === '--proof') options.proof = path.resolve(argv[++index]);
    else if (arg === '--root') options.root = path.resolve(argv[++index]);
    else if (arg === '--probe-only') options.probeOnly = true;
    else if (arg === '--help') {
      console.log('Usage: EXP01B_AUTHORIZED=1 node scripts/run-exp-01b-integration.mjs [--probe-only] [--profile path] [--proof path] [--root path]');
      process.exit(0);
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

function runProbe(options) {
  const protectedPath = path.join(options.root, 'protected-fixture', 'synthetic-secret.txt');
  const probeEnv = sanitizedEnv({ options, EXP01B_SANDBOX_PROFILE: options.profile });
  const result = spawnSync(sandboxExec, [
    '-D', `ISOLATED_ROOT=${options.ipcRoot}`,
    '-f', options.profile,
    nodePath,
    probePath,
    options.ipcRoot,
    options.proof,
    protectedPath,
  ], { cwd: repoRoot, env: probeEnv, encoding: 'utf8', timeout: 15_000 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`isolation probe failed with exit ${result.status}: ${result.stderr.trim()}`);
  const proof = JSON.parse(readFileSync(options.proof, 'utf8'));
  if (proof.status !== 'PASS' || proof.testedLaunchContext !== true || proof.nonLoopbackDenied !== true || proof.privateIpcSucceeded !== true || proof.filesystemNotificationsSucceeded !== true || proof.tempRootMatchesIsolatedRoot !== true || proof.fallbackRequired !== false || proof.socketPathMarginBytes < 16) {
    throw new Error('isolation probe did not produce a complete passing proof');
  }
  return proof;
}

function runRuntime(options) {
  const runtimeEnv = sanitizedEnv({ options,
    EXP01B_AUTHORIZED: '1',
    EXP01B_LAUNCHER_CONTEXT: 'verified-probes-v1',
    EXP01B_ISOLATION_PROOF: options.proof,
    EXP01B_SANDBOX_PROFILE: options.profile,
    EXP01B_EVIDENCE_RUN: 'owner-x01-04',
  });
  return spawnSync(sandboxExec, [
    '-D', `ISOLATED_ROOT=${options.ipcRoot}`,
    '-f', options.profile,
    nodePath,
    runtimePath,
  ], { cwd: repoRoot, env: runtimeEnv, stdio: 'inherit', timeout: 180_000, killSignal: 'SIGTERM' });
}

if (directExecution()) {
  let tempInfo;
  try {
    if (process.env.EXP01B_AUTHORIZED !== '1') throw new Error('refusing integration launch: EXP01B_AUTHORIZED=1 is required');
    verifyOwnerToolchainAndWorkspace();
    const options = parseArgs(process.argv.slice(2));
    tempInfo = allocatePrivateTempRoot();
    options.ipcRoot = tempInfo.canonical;
    options.tempInfo = tempInfo;
    requireFile(options.profile, 'sandbox profile');
    requireFile(probePath, 'isolation probe');
    requireFile(runtimePath, 'runtime executable');
    const proof = runProbe(options);
    console.log(`Isolation proof PASS: loopback=${proof.loopbackSucceeded} privateIpc=${proof.privateIpcSucceeded} fsWatch=${proof.filesystemNotificationsSucceeded} nonLoopbackDenied=${proof.nonLoopbackDenied}`);
    if (options.probeOnly) {
      console.log(JSON.stringify({
        status: 'PASS',
        tempRoot: options.tempInfo,
        proof,
        gatewayStarted: false,
      }, null, 2));
      process.exitCode = 0;
    } else {
      const result = runRuntime(options);
      process.exitCode = result.status ?? 1;
    }
  } catch (error) {
    console.error(`Checkpoint B integration launch refused: ${error.message}`);
    process.exitCode = 78;
  } finally {
    try { cleanupPrivateTempRoot(tempInfo); } catch (error) {
      console.error(`Checkpoint B temp-root cleanup failed: ${error.message}`);
      process.exitCode = 78;
    }
  }
}
