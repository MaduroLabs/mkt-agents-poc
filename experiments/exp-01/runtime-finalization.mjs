/**
 * Dependency-free finalization policy shared by the runtime and its
 * deterministic control-flow regression tests.
 */
export function finalizeCheckpointBResult({
  startupAcceptance = false,
  finalCleanup = false,
  eventEvidence = { count: 0, overflow: false },
  providerCapNotExceeded = false,
  operationStatus = null,
} = {}) {
  const safetyComplete = startupAcceptance === true
    && finalCleanup === true
    && eventEvidence?.overflow === false
    && providerCapNotExceeded === true;
  const status = safetyComplete ? (operationStatus ?? 'PASS') : 'BLOCKED';
  return {
    status,
    exitCode: status === 'PASS' ? 0 : 78,
    safetyComplete,
    finalizationComplete: true,
    eventEvidenceBounded: eventEvidence?.overflow === false,
    providerCapNotExceeded: providerCapNotExceeded === true,
  };
}
