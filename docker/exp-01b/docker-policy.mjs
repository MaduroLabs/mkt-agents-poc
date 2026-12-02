export const DOCKER_PROJECT_LABELS = Object.freeze({
  'com.madurolabs.project': 'mkt-agents-poc',
  'com.madurolabs.experiment': 'EXP-01B',
  'com.madurolabs.lifecycle': 'temporary-poc',
});

export const DOCKER_LIMITS = Object.freeze({
  memory: '2g',
  memoryBytes: 2 * 1024 ** 3,
  memorySwap: '3g',
  memorySwapBytes: 3 * 1024 ** 3,
  cpus: '2',
  nanoCpus: 2 * 10 ** 9,
  pidsLimit: 256,
  logDriver: 'json-file',
  logOptions: Object.freeze({ 'max-size': '5m', 'max-file': '2' }),
  restart: 'no',
  tmpfs: Object.freeze({
    '/tmp': 'rw,noexec,nosuid,nodev,size=768m,uid=10001,gid=10001,mode=700',
    '/run': 'rw,noexec,nosuid,nodev,size=16m,uid=10001,gid=10001,mode=700',
    '/workspace/.poc-local': 'rw,noexec,nosuid,nodev,size=256m,uid=10001,gid=10001,mode=700',
    '/workspace/evidence/EXP-01': 'rw,noexec,nosuid,nodev,size=256m,uid=10001,gid=10001,mode=700',
  }),
});

export const DOCKER_IMAGE = Object.freeze({
  repository: 'mkt-agents-exp01b',
  tag: 'node-24.22.3-pnpm-12.16.1',
  // Qualified project image identity from the reviewed Docker preparation.
  // This is intentionally distinct from the base image digest below.
  projectImageId: 'sha256:825afa748ca5e90e8a676116c4ab53bef929bdf5cdf8a451f47bc112856f33db',
  baseReference: 'node:24.22.3-bookworm-slim',
  baseDigest: 'sha256:873f586f3794f52281bd039bf02c048a0be08fde619338f9941bad1eb6b34530',
});

export const DOCKER_RUNTIME_USER = '10001:10001';
export const DOCKER_NETWORK_MODE = 'none';
export const DOCKER_PROOF_VERSION = 1;
export const DOCKER_PROFILE_TEMPLATE = 'docker/exp-01b/runtime-boundary.json';

export function dockerImageReference() {
  return `${DOCKER_IMAGE.repository}:${DOCKER_IMAGE.tag}`;
}

export function dockerImageDigestReference() {
  return `${DOCKER_IMAGE.baseReference}@${DOCKER_IMAGE.baseDigest}`;
}

export function ownedLabels(extra = {}) {
  return { ...DOCKER_PROJECT_LABELS, ...extra };
}

export function dockerResourceArgs({ name, image, command = [], env = {} } = {}) {
  if (!name || !image) throw new TypeError('Docker resource name and image are required');
  const args = [
    'create',
    '--name', name,
    '--init',
    '--pull', 'never',
    '--network', DOCKER_NETWORK_MODE,
    '--memory', DOCKER_LIMITS.memory,
    '--memory-swap', DOCKER_LIMITS.memorySwap,
    '--cpus', DOCKER_LIMITS.cpus,
    '--pids-limit', String(DOCKER_LIMITS.pidsLimit),
    '--log-driver', DOCKER_LIMITS.logDriver,
    '--log-opt', `max-size=${DOCKER_LIMITS.logOptions['max-size']}`,
    '--log-opt', `max-file=${DOCKER_LIMITS.logOptions['max-file']}`,
    '--restart', DOCKER_LIMITS.restart,
    '--stop-signal', 'SIGTERM',
    '--stop-timeout', '15',
    '--user', DOCKER_RUNTIME_USER,
    '--cap-drop', 'ALL',
    '--security-opt', 'no-new-privileges:true',
    '--read-only',
    '-e', 'HOME=/home/poc',
    '-e', 'TMPDIR=/tmp',
    '-e', 'NODE_NO_WARNINGS=1',
  ];
  for (const [target, options] of Object.entries(DOCKER_LIMITS.tmpfs)) args.push('--tmpfs', `${target}:${options}`);
  for (const [key, value] of Object.entries(env)) args.push('-e', `${key}=${value}`);
  for (const [key, value] of Object.entries(ownedLabels())) args.push('--label', `${key}=${value}`);
  args.push(image, ...command);
  return args;
}

export function isOwnedResource(resource = {}) {
  const labels = resource.Labels ?? resource.labels ?? resource.Config?.Labels ?? {};
  return Object.entries(DOCKER_PROJECT_LABELS).every(([key, value]) => labels[key] === value);
}

function arrayIncludes(values, expected) {
  return Array.isArray(values) && values.includes(expected);
}

export function inspectMatchesPolicy(inspect) {
  const record = Array.isArray(inspect) ? inspect[0] : inspect;
  const host = record?.HostConfig;
  const config = record?.Config;
  const log = host?.LogConfig;
  const mounts = record?.Mounts ?? [];
  const configuredTmpfs = host?.Tmpfs ?? {};
  const mountTargets = mounts.length > 0
    ? mounts.map((mount) => mount.Destination ?? mount.Target)
    : Object.keys(configuredTmpfs);
  const allowedTmpfsTargets = Object.keys(DOCKER_LIMITS.tmpfs);
  const exactTmpfsTargets = mountTargets.length === allowedTmpfsTargets.length
    && allowedTmpfsTargets.every((target) => mountTargets.includes(target));
  const exactTmpfsOptions = Object.keys(configuredTmpfs).length === allowedTmpfsTargets.length
    && Object.entries(DOCKER_LIMITS.tmpfs).every(([target, options]) => configuredTmpfs[target] === options);
  const noHostMounts = mounts.length > 0
    ? mounts.every((mount) => mount.Type === 'tmpfs')
    : Object.keys(configuredTmpfs).length > 0;
  const noPublishedPorts = !host?.PortBindings || Object.keys(host.PortBindings).length === 0;
  const labelsMatch = isOwnedResource(record);
  return {
    labelsMatch,
    networkNone: host?.NetworkMode === DOCKER_NETWORK_MODE,
    noPublishedPorts,
    privileged: host?.Privileged === false,
    nonRoot: config?.User === DOCKER_RUNTIME_USER,
    readOnlyRoot: host?.ReadonlyRootfs === true,
    capDropAll: arrayIncludes(host?.CapDrop, 'ALL'),
    noNewPrivileges: arrayIncludes(host?.SecurityOpt, 'no-new-privileges:true'),
    memory: host?.Memory === DOCKER_LIMITS.memoryBytes,
    memorySwap: host?.MemorySwap === DOCKER_LIMITS.memorySwapBytes,
    cpus: host?.NanoCpus === DOCKER_LIMITS.nanoCpus,
    pidsLimit: host?.PidsLimit === DOCKER_LIMITS.pidsLimit,
    logPolicy: log?.Type === DOCKER_LIMITS.logDriver
      && log?.Config?.['max-size'] === DOCKER_LIMITS.logOptions['max-size']
      && log?.Config?.['max-file'] === DOCKER_LIMITS.logOptions['max-file'],
    noRestart: host?.RestartPolicy?.Name === '' || host?.RestartPolicy?.Name === DOCKER_LIMITS.restart,
    noHostMounts,
    allowedTmpfsTargets: exactTmpfsTargets,
    tmpfsOptions: exactTmpfsOptions,
  };
}

export function policyPasses(inspect) {
  return Object.values(inspectMatchesPolicy(inspect)).every(Boolean);
}

// This is only the policy claim passed into the in-container proof verifier.
// The host launcher independently validates the inspected Docker object before
// accepting any proof, so this value is never used as a substitute for policy
// inspection.
export function expectedHostPolicy() {
  return Object.fromEntries(Object.keys(inspectMatchesPolicy({})).map((key) => [key, true]));
}
