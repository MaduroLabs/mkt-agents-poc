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
  operationSelected = false,
  operationEvidencePresent = false,
} = {}) {
  const safetyComplete = startupAcceptance === true
    && finalCleanup === true
    && eventEvidence?.overflow === false
    && providerCapNotExceeded === true;
  const operationEvidenceComplete = operationSelected !== true
    || (operationEvidencePresent === true && ['PASS', 'FAIL', 'BLOCKED'].includes(operationStatus));
  const status = safetyComplete && operationEvidenceComplete
    ? (operationStatus ?? 'PASS')
    : 'BLOCKED';
  return {
    status,
    exitCode: status === 'PASS' ? 0 : 78,
    safetyComplete,
    operationEvidenceComplete,
    finalizationComplete: true,
    eventEvidenceBounded: eventEvidence?.overflow === false,
    providerCapNotExceeded: providerCapNotExceeded === true,
  };
}
