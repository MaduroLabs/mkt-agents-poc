/**
 * Side-effect-free authentication state machine for the EXP-01 harness.
 * Device listings are observations only; an SDK protocol-v4 hello with the
 * expected effective authority, followed by a typed health response, is the
 * acceptance proof.
 */

export const AUTH_STATUS = Object.freeze({
  CONNECTING: 'connecting',
  PAIRING_REQUIRED: 'pairing-required',
  SILENT_PAIRED_OBSERVED: 'silent-paired-observed',
  AUTHENTICATED: 'authenticated',
  READY: 'ready',
  AUTH_REJECTED: 'auth-rejected',
  SCOPE_MISMATCH: 'scope-mismatch',
  PROTOCOL_MISMATCH: 'protocol-mismatch',
  TIMEOUT: 'timeout',
  AMBIGUOUS: 'ambiguous',
});

const TERMINAL_FAILURE_CODES = new Set([
  'AUTH_REQUIRED',
  'AUTH_UNAUTHORIZED',
  'AUTH_TOKEN_MISSING',
  'AUTH_TOKEN_MISMATCH',
  'AUTH_TOKEN_NOT_CONFIGURED',
  'AUTH_PASSWORD_MISSING',
  'AUTH_PASSWORD_MISMATCH',
  'AUTH_PASSWORD_NOT_CONFIGURED',
  'AUTH_BOOTSTRAP_TOKEN_INVALID',
  'AUTH_DEVICE_TOKEN_MISMATCH',
  'DEVICE_AUTH_INVALID',
  'DEVICE_AUTH_DEVICE_ID_MISMATCH',
  'DEVICE_AUTH_SIGNATURE_EXPIRED',
  'DEVICE_AUTH_NONCE_REQUIRED',
  'DEVICE_AUTH_NONCE_MISMATCH',
  'DEVICE_AUTH_SIGNATURE_INVALID',
  'DEVICE_AUTH_PUBLIC_KEY_INVALID',
  'PAIRING_REJECTED',
  'PAIRING_EXPIRED',
  'PROTOCOL_MISMATCH',
]);

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function nonEmptyString(value) {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

function validGeneration(value) {
  return (Number.isSafeInteger(value) && value > 0) || Boolean(nonEmptyString(value));
}

/** Scope arrays are untrusted protocol/listing data. Duplicates and blanks are malformed. */
export function normalizeScopeList(value) {
  if (!Array.isArray(value) || value.length === 0) return null;
  const scopes = value.map((scope) => typeof scope === 'string' ? scope : null);
  if (scopes.some((scope) => !scope || scope.trim() !== scope || scope.length === 0)) return null;
  if (new Set(scopes).size !== scopes.length) return null;
  return scopes;
}

function scopesEqual(actual, expected) {
  return actual.length === expected.length && actual.every((scope) => expected.includes(scope));
}

function validExpectedPolicy(expected) {
  return isRecord(expected)
    && nonEmptyString(expected.deviceId)
    && nonEmptyString(expected.publicKey)
    && nonEmptyString(expected.clientId)
    && nonEmptyString(expected.clientMode)
    && nonEmptyString(expected.role)
    && normalizeScopeList(expected.scopes);
}

function classifyDeviceRecord(item, expected) {
  if (!isRecord(item) || item.deviceId !== expected.deviceId) return { kind: 'unrelated' };

  const role = item.role ?? item.requestedRole;
  const scopes = item.scopes ?? item.requestedScopes;
  const roles = item.roles;
  const requiredIdentity = [item.publicKey, item.clientId, item.clientMode, role];
  if (requiredIdentity.some((value) => !nonEmptyString(value)) || !normalizeScopeList(scopes)) {
    return { kind: 'conflict', reason: 'same-device-record-is-incomplete-or-malformed' };
  }
  if (item.publicKey !== expected.publicKey || item.clientId !== expected.clientId || item.clientMode !== expected.clientMode || role !== expected.role) {
    return { kind: 'conflict', reason: 'same-device-record-identity-conflict' };
  }
  if (!scopesEqual(normalizeScopeList(scopes), expected.scopes)) {
    return { kind: 'conflict', reason: 'same-device-record-scope-conflict' };
  }
  if (roles !== undefined) {
    const normalizedRoles = normalizeScopeList(roles);
    if (!normalizedRoles || normalizedRoles.length !== 1 || normalizedRoles[0] !== expected.role) {
      return { kind: 'conflict', reason: 'same-device-record-role-elevation-or-malformation' };
    }
  }
  if (item.requestedRole !== undefined && item.requestedRole !== expected.role) {
    return { kind: 'conflict', reason: 'requested-role-conflict' };
  }
  if (item.requestedScopes !== undefined) {
    const requestedScopes = normalizeScopeList(item.requestedScopes);
    if (!requestedScopes || !scopesEqual(requestedScopes, expected.scopes)) {
      return { kind: 'conflict', reason: 'requested-scope-conflict' };
    }
  }
  return { kind: 'exact', item };
}

function listingArrays(listing) {
  if (!isRecord(listing)) return { pending: [], paired: [] };
  return {
    pending: Array.isArray(listing.pending) ? listing.pending : (Array.isArray(listing.pendingRequests) ? listing.pendingRequests : []),
    paired: Array.isArray(listing.paired) ? listing.paired : [],
  };
}

function analyzeListing(listing, expected) {
  const arrays = listingArrays(listing);
  const classify = (items) => items.map((item) => ({ item, ...classifyDeviceRecord(item, expected) }));
  const pending = classify(arrays.pending);
  const paired = classify(arrays.paired);
  return {
    pending,
    paired,
    exactPending: pending.filter((entry) => entry.kind === 'exact'),
    exactPaired: paired.filter((entry) => entry.kind === 'exact'),
    conflicts: [...pending, ...paired].filter((entry) => entry.kind === 'conflict'),
    unrelatedPendingCount: pending.filter((entry) => entry.kind === 'unrelated').length,
    unrelatedPairedCount: paired.filter((entry) => entry.kind === 'unrelated').length,
  };
}

/** The public health RPC returns a health object; truthiness alone is insufficient. */
function isStringRecord(value) {
  return isRecord(value) && Object.values(value).every((item) => typeof item === 'string');
}

function isHealthSummaryShape(response) {
  if (!isRecord(response)
    || response.ok !== true
    || typeof response.coreReady !== 'boolean'
    || !Number.isSafeInteger(response.ts)
    || response.ts < 0
    || !Number.isSafeInteger(response.durationMs)
    || response.durationMs < 0
    || !isRecord(response.channels)
    || !Array.isArray(response.channelOrder)
    || !response.channelOrder.every((item) => typeof item === 'string')
    || !isStringRecord(response.channelLabels)
    || !Number.isSafeInteger(response.heartbeatSeconds)
    || response.heartbeatSeconds < 0
    || !Array.isArray(response.agents)
    || !isRecord(response.sessions)
    || typeof response.sessions.path !== 'string'
    || !Number.isSafeInteger(response.sessions.count)
    || response.sessions.count < 0
    || !Array.isArray(response.sessions.recent)) {
    return false;
  }
  if (response.eventLoop !== undefined && !isRecord(response.eventLoop)) return false;
  return true;
}

/**
 * Classification follows the installed public HealthSummary contract and the
 * pinned Gateway health handler. A false coreReady is a valid transient state;
 * missing or malformed required fields are never treated as not-ready.
 */
export function classifyHealthResponse(response) {
  if (!isRecord(response)) return 'malformed';
  if (response.ok === false) return 'failed';
  if (!isHealthSummaryShape(response)) return 'malformed';
  return response.coreReady === true ? 'ready' : 'not-ready';
}

export function isHealthReadyResponse(response) {
  return classifyHealthResponse(response) === 'ready';
}

/** Challenge evidence must be tied to the exact SDK attempt and identity. */
export function hasBoundChallengeSigningEvidence(events, { attemptId = null, deviceId = null } = {}) {
  if (!nonEmptyString(attemptId) || !nonEmptyString(deviceId) || !Array.isArray(events)) return false;
  return events.some((event) => isRecord(event)
    && event.attemptId === attemptId
    && event.deviceId === deviceId
    && event.payloadType === 'string'
    && event.payloadNonEmpty === true);
}

function shortTransition(state, event, details = {}) {
  state.transitions.push({ event, status: state.status, ...details });
}

function terminalStatus(status) {
  return status === AUTH_STATUS.AUTH_REJECTED
    || status === AUTH_STATUS.SCOPE_MISMATCH
    || status === AUTH_STATUS.PROTOCOL_MISMATCH
    || status === AUTH_STATUS.TIMEOUT
    || status === AUTH_STATUS.AMBIGUOUS;
}

export function createAuthenticationStateMachine(expected) {
  const expectedScopes = normalizeScopeList(expected?.scopes);
  if (!validExpectedPolicy(expected) || !expectedScopes) throw new TypeError('invalid expected authentication policy');
  const policy = {
    deviceId: expected.deviceId,
    publicKey: expected.publicKey,
    clientId: expected.clientId,
    clientMode: expected.clientMode,
    role: expected.role,
    scopes: expectedScopes,
  };
  const state = {
    expected: policy,
    status: AUTH_STATUS.CONNECTING,
    action: 'wait-for-sdk-signal',
    terminalFailure: false,
    lastEventIgnored: false,
    sdkHelloObserved: false,
    readinessObserved: false,
    pairing: null,
    connectionGeneration: null,
    readinessGeneration: null,
    readinessClassification: null,
    effectiveRole: null,
    effectiveScopes: [],
    connectionClosed: false,
    transitions: [],
  };

  const thisSnapshot = () => structuredClone(state);
  const beginEvent = () => { state.lastEventIgnored = false; };
  const ignoreEvent = (event, details = {}) => {
    state.lastEventIgnored = true;
    shortTransition(state, event, { ignored: true, ...details });
    return thisSnapshot();
  };
  const setTerminal = (status, action = 'stop', details = {}) => {
    state.status = status;
    state.action = action;
    state.terminalFailure = terminalStatus(status);
    shortTransition(state, 'terminal', details);
  };

  const observeReadinessPoll = (response, { generation = null } = {}) => {
    beginEvent();
    if (state.terminalFailure) return ignoreEvent('readiness');
    if (state.status === AUTH_STATUS.READY) return ignoreEvent('readiness-duplicate');
    if (state.status !== AUTH_STATUS.AUTHENTICATED || !validGeneration(generation) || generation !== state.connectionGeneration || state.connectionClosed) {
      setTerminal(AUTH_STATUS.AMBIGUOUS, 'stop', { reason: 'readiness-not-bound-to-authenticated-generation' });
      return thisSnapshot();
    }
    const classification = classifyHealthResponse(response);
    state.readinessGeneration = generation;
    state.readinessClassification = classification;
    state.readinessObserved = classification === 'ready';
    if (classification === 'not-ready') {
      state.action = 'poll-readiness';
      shortTransition(state, 'readiness-poll', { accepted: false, classification, generation: '<connection-id>' });
      return thisSnapshot();
    }
    if (classification !== 'ready') {
      setTerminal(AUTH_STATUS.AMBIGUOUS, 'stop', {
        reason: classification === 'failed' ? 'health-response-readiness-failure' : 'health-response-malformed',
        classification,
      });
      return thisSnapshot();
    }
    state.status = AUTH_STATUS.READY;
    state.action = 'proceed';
    shortTransition(state, 'readiness', { accepted: true, classification, generation: '<connection-id>' });
    return thisSnapshot();
  };

  return {
    observeSdkHello(hello, { generation = null } = {}) {
      beginEvent();
      if (state.terminalFailure) return ignoreEvent('sdk-hello');
      const connectionGeneration = generation ?? hello?.server?.connId;
      if (!validGeneration(connectionGeneration) || (state.connectionGeneration && state.connectionGeneration !== connectionGeneration)) {
        setTerminal(AUTH_STATUS.AMBIGUOUS, 'stop', { reason: 'missing-or-conflicting-connection-generation' });
        return thisSnapshot();
      }
      if (state.status === AUTH_STATUS.AUTHENTICATED || state.status === AUTH_STATUS.READY) return ignoreEvent('sdk-hello-duplicate');
      const actualScopes = normalizeScopeList(hello?.auth?.scopes);
      state.sdkHelloObserved = true;
      state.connectionGeneration = connectionGeneration;
      state.connectionClosed = false;
      state.effectiveRole = hello?.auth?.role ?? null;
      state.effectiveScopes = actualScopes ?? [];
      if (hello?.type !== 'hello-ok' || hello?.protocol !== 4) {
        setTerminal(AUTH_STATUS.PROTOCOL_MISMATCH, 'stop', { protocol: hello?.protocol ?? null, type: hello?.type ?? null });
        return thisSnapshot();
      }
      if (state.effectiveRole !== policy.role || !actualScopes || !scopesEqual(actualScopes, policy.scopes)) {
        setTerminal(AUTH_STATUS.SCOPE_MISMATCH, 'stop', { role: state.effectiveRole, scopeCount: state.effectiveScopes.length });
        return thisSnapshot();
      }
      state.status = AUTH_STATUS.AUTHENTICATED;
      state.action = 'await-readiness';
      shortTransition(state, 'sdk-hello', { protocol: 4, role: state.effectiveRole, scopeCount: state.effectiveScopes.length, generation: '<connection-id>' });
      return thisSnapshot();
    },

    observeReadiness: observeReadinessPoll,

    observeReadinessPoll,

    observeConnectionClosed({ generation = null, reason = 'connection-closed' } = {}) {
      beginEvent();
      if (state.terminalFailure || state.status === AUTH_STATUS.READY) return ignoreEvent('connection-closed-late');
      if (!validGeneration(generation) || generation !== state.connectionGeneration) {
        setTerminal(AUTH_STATUS.AMBIGUOUS, 'stop', { reason: 'connection-closed-generation-unknown' });
        return thisSnapshot();
      }
      state.connectionClosed = true;
      setTerminal(AUTH_STATUS.AMBIGUOUS, 'stop', { reason, generation: '<connection-generation>' });
      return thisSnapshot();
    },

    observeSdkError({ code = null, requestId = null, reason = null, deviceId = null, requestedRole = null, requestedScopes = null, generation = null } = {}) {
      beginEvent();
      if (state.terminalFailure || state.status === AUTH_STATUS.READY) return ignoreEvent('sdk-connect-error-late', { code });
      if (generation && state.connectionGeneration && generation !== state.connectionGeneration) {
        setTerminal(AUTH_STATUS.AMBIGUOUS, 'stop', { reason: 'conflicting-error-generation' });
        return thisSnapshot();
      }
      if (code === 'PAIRING_REQUIRED') {
        const scopes = requestedScopes === null ? null : normalizeScopeList(requestedScopes);
        if ((deviceId && deviceId !== policy.deviceId)
          || (requestedRole && requestedRole !== policy.role)
          || (requestedScopes !== null && (!scopes || !scopesEqual(scopes, policy.scopes)))) {
          setTerminal(AUTH_STATUS.AMBIGUOUS, 'stop', { reason: 'pairing-error-policy-conflict' });
          return thisSnapshot();
        }
        if (requestId !== null && !nonEmptyString(requestId)) {
          setTerminal(AUTH_STATUS.AMBIGUOUS, 'stop', { reason: 'malformed-pairing-request-id' });
          return thisSnapshot();
        }
        state.status = AUTH_STATUS.PAIRING_REQUIRED;
        state.action = 'inspect-exact-pending-device';
        state.pairing = { requestId: requestId ?? null, reason: reason ?? null };
        shortTransition(state, 'sdk-connect-error', { code, requestId: requestId ? '<synthetic-request-id>' : null });
        return thisSnapshot();
      }
      if (code === 'AUTH_SCOPE_MISMATCH') {
        setTerminal(AUTH_STATUS.SCOPE_MISMATCH, 'stop', { code });
      } else if (code === 'PROTOCOL_MISMATCH') {
        setTerminal(AUTH_STATUS.PROTOCOL_MISMATCH, 'stop', { code });
      } else if (TERMINAL_FAILURE_CODES.has(code)) {
        setTerminal(AUTH_STATUS.AUTH_REJECTED, 'stop', { code });
      } else {
        setTerminal(AUTH_STATUS.AMBIGUOUS, 'stop', { reason: 'unknown-sdk-connect-error', code });
      }
      return thisSnapshot();
    },

    observeDeviceListing(listing = {}) {
      beginEvent();
      if (state.terminalFailure || state.status === AUTH_STATUS.AUTHENTICATED || state.status === AUTH_STATUS.READY) {
        return ignoreEvent('device-listing-late');
      }
      const analysis = analyzeListing(listing, policy);
      if (analysis.conflicts.length > 0 || analysis.exactPending.length > 1 || analysis.exactPaired.length > 1) {
        setTerminal(AUTH_STATUS.AMBIGUOUS, 'stop', { reason: 'conflicting-device-listing' });
        return thisSnapshot();
      }
      const exactPending = analysis.exactPending[0]?.item;
      const exactPaired = analysis.exactPaired[0]?.item;
      if (state.status === AUTH_STATUS.PAIRING_REQUIRED && exactPending) {
        if (!nonEmptyString(exactPending.requestId) || (state.pairing?.requestId && exactPending.requestId !== state.pairing.requestId)) {
          setTerminal(AUTH_STATUS.AMBIGUOUS, 'stop', { reason: 'pending-request-id-conflict' });
          return thisSnapshot();
        }
        state.pairing = { ...state.pairing, requestId: exactPending.requestId };
        state.action = 'approve-exact-pending-device';
      } else if (exactPaired) {
        state.status = AUTH_STATUS.SILENT_PAIRED_OBSERVED;
        state.action = 'wait-for-sdk-hello';
        state.pairing = {
          requestId: state.pairing?.requestId ?? null,
          approvedVia: exactPaired.approvedVia ?? null,
          exactDevice: true,
        };
      } else {
        state.action = state.status === AUTH_STATUS.PAIRING_REQUIRED ? 'wait-for-exact-pending-device' : 'wait-for-sdk-signal';
      }
      shortTransition(state, 'device-listing', {
        exactPending: Boolean(exactPending),
        exactPaired: Boolean(exactPaired),
        unrelatedPendingCount: analysis.unrelatedPendingCount,
        unrelatedPairedCount: analysis.unrelatedPairedCount,
      });
      return thisSnapshot();
    },

    selectExactPendingRequest(listing = {}) {
      if (state.terminalFailure || state.status !== AUTH_STATUS.PAIRING_REQUIRED) return null;
      const analysis = analyzeListing(listing, policy);
      if (analysis.conflicts.length > 0 || analysis.exactPending.length !== 1) return null;
      const item = analysis.exactPending[0].item;
      if (!nonEmptyString(item.requestId)) return null;
      if (state.pairing?.requestId && item.requestId !== state.pairing.requestId) return null;
      return item;
    },

    observeDeadline() {
      beginEvent();
      if (state.terminalFailure || state.status === AUTH_STATUS.READY) return ignoreEvent('deadline-late');
      setTerminal(AUTH_STATUS.TIMEOUT, 'stop', { reason: 'deadline-expired' });
      return thisSnapshot();
    },

    snapshot() {
      return thisSnapshot();
    },
  };
}
