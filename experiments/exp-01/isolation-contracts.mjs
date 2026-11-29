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
