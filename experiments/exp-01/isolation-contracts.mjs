const explicitPolicyDenialCodes = new Set(['EPERM', 'EACCES']);

export const MANDATORY_ISOLATION_PROBES = Object.freeze({
  loopbackTcp: true,
  privateUnixIpc: true,
  filesystemNotifications: true,
  workerDescendantCommunication: true,
  nonLoopbackPolicyDenied: true,
  ownedPathPositiveControl: true,
  protectedFixturePolicyDenied: true,
  socketPathWithinLimit: true,
});

export const MANDATORY_DOCKER_PROBES = Object.freeze({
  loopbackTcp: true,
  privateUnixIpc: true,
  filesystemNotifications: true,
  workerDescendantCommunication: true,
  noNonLoopbackInterfaces: true,
  noDefaultRoute: true,
  ownedPathPositiveControl: true,
  hostCredentialPathsAbsent: true,
  protectedFixturePolicyDenied: true,
  socketPathWithinLimit: true,
});

export function isExplicitPolicyDenial(observation) {
  return observation?.result === 'error' && explicitPolicyDenialCodes.has(observation.code);
}

export function hasCompleteMandatoryProbeResults(actual) {
  if (!actual || Object.keys(actual).sort().join(',') !== Object.keys(MANDATORY_ISOLATION_PROBES).sort().join(',')) return false;
  return Object.entries(MANDATORY_ISOLATION_PROBES).every(([key, value]) => actual[key] === value);
}

export function isCompleteIsolationProof(proof, binding) {
  return proof?.proofVersion === 2
    && proof.status === 'PASS'
    && proof.testedLaunchContext === true
    && proof.sandboxMechanism === '/usr/bin/sandbox-exec'
    && proof.attemptId === binding.attemptId
    && proof.profileDigest === binding.profileDigest
    && proof.profileTemplate === binding.profileTemplate
    && proof.canonicalTempRoot === binding.canonicalTempRoot
    && proof.nonLoopbackObservation?.endpointPositiveControl === true
    && proof.protectedFixturePositiveControl === true
    && hasCompleteMandatoryProbeResults(proof.mandatoryProbeResults)
    && proof.tempRootMatchesIsolatedRoot === true
    && proof.fallbackRequired === false
    && proof.socketPathMarginBytes >= 16;
}

export function hasCompleteDockerProbeResults(actual) {
  if (!actual || Object.keys(actual).sort().join(',') !== Object.keys(MANDATORY_DOCKER_PROBES).sort().join(',')) return false;
  return Object.entries(MANDATORY_DOCKER_PROBES).every(([key, value]) => actual[key] === value);
}

export function isCompleteDockerIsolationProof(proof, binding) {
  return proof?.proofVersion === 1
    && proof.status === 'PASS'
    && proof.testedLaunchContext === true
    && proof.sandboxMechanism === 'docker-network-none'
    && proof.attemptId === binding.attemptId
    && proof.profileDigest === binding.profileDigest
    && proof.profileTemplate === binding.profileTemplate
    && proof.canonicalTempRoot === '/tmp'
    && hasCompleteDockerProbeResults(proof.mandatoryProbeResults)
    && proof.hostPolicy?.networkNone === true
    && proof.hostPolicy?.noPublishedPorts === true
    && proof.hostPolicy?.privileged === true
    && proof.hostPolicy?.nonRoot === true
    && proof.hostPolicy?.readOnlyRoot === true
    && proof.hostPolicy?.capDropAll === true
    && proof.hostPolicy?.noNewPrivileges === true
    && proof.hostPolicy?.memory === true
    && proof.hostPolicy?.memorySwap === true
    && proof.hostPolicy?.cpus === true
    && proof.hostPolicy?.pidsLimit === true
    && proof.hostPolicy?.logPolicy === true
    && proof.hostPolicy?.noRestart === true
    && proof.hostPolicy?.noHostMounts === true
    && proof.hostPolicy?.allowedTmpfsTargets === true;
}
