import { createHash } from 'node:crypto';

export const STRUCTURED_EVIDENCE_MAX_BYTES = 512 * 1024;
export const STRUCTURED_TRANSPORT_MAX_BYTES = 768 * 1024;
export const STRUCTURED_EVIDENCE_CHUNK_BYTES = 12 * 1024;
export const STRUCTURED_EVIDENCE_BEGIN = 'EXP01B_RUNTIME_RESULT_BEGIN ';
export const STRUCTURED_EVIDENCE_CHUNK = 'EXP01B_RUNTIME_RESULT_CHUNK ';
export const STRUCTURED_EVIDENCE_END = 'EXP01B_RUNTIME_RESULT_END ';

function digest(value) {
  return createHash('sha256').update(value).digest('hex');
}

function invalid(reason) {
  return { valid: false, reason };
}

function parseJson(text, label) {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`${label} is not valid JSON`);
  }
}

function assertRecord(value, label) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${label} is not an object`);
  }
}

export function createStructuredEvidenceTransport(rawText, {
  expectedAttemptId,
  expectedOperationCase,
  expectedExitCode,
} = {}) {
  const raw = Buffer.isBuffer(rawText) ? Buffer.from(rawText) : Buffer.from(String(rawText ?? ''), 'utf8');
  if (raw.byteLength === 0) throw new Error('structured evidence is empty');
  if (raw.byteLength > STRUCTURED_EVIDENCE_MAX_BYTES) throw new Error('structured evidence exceeds the size limit');

  const value = parseJson(raw.toString('utf8'), 'structured evidence');
  assertRecord(value, 'structured evidence');
  if (value.schemaVersion !== 1) throw new Error('structured evidence schema version is unsupported');
  if (value.attemptId !== expectedAttemptId) throw new Error('structured evidence attempt identity mismatch');
  if (value.mode !== expectedOperationCase) throw new Error('structured evidence operation identity mismatch');
  if (value.exitCode !== expectedExitCode) throw new Error('structured evidence exit status mismatch');

  const encoded = raw.toString('base64');
  const chunks = [];
  for (let offset = 0; offset < encoded.length; offset += STRUCTURED_EVIDENCE_CHUNK_BYTES) {
    chunks.push(encoded.slice(offset, offset + STRUCTURED_EVIDENCE_CHUNK_BYTES));
  }
  const metadata = {
    schemaVersion: 1,
    attemptId: expectedAttemptId,
    operationCase: expectedOperationCase,
    exitCode: expectedExitCode,
    bytes: raw.byteLength,
    sha256: digest(raw),
    chunkCount: chunks.length,
  };
  const records = [
    `${STRUCTURED_EVIDENCE_BEGIN}${JSON.stringify(metadata)}`,
    ...chunks.map((data, index) => `${STRUCTURED_EVIDENCE_CHUNK}${JSON.stringify({ index, data })}`),
    `${STRUCTURED_EVIDENCE_END}${JSON.stringify({ sha256: metadata.sha256, bytes: metadata.bytes, chunkCount: metadata.chunkCount })}`,
  ];
  const transportBytes = Buffer.byteLength(`${records.join('\n')}\n`, 'utf8');
  if (transportBytes > STRUCTURED_TRANSPORT_MAX_BYTES) throw new Error('structured evidence transport exceeds the size limit');
  return { records, metadata, transportBytes };
}

export function parseStructuredEvidenceTransport(input, {
  expectedAttemptId,
  expectedOperationCase,
  expectedExitCode,
} = {}) {
  const text = Array.isArray(input) ? `${input.join('\n')}\n` : String(input ?? '');
  const transportBytes = Buffer.byteLength(text, 'utf8');
  if (transportBytes === 0) return invalid('structured evidence transport is empty');
  if (transportBytes > STRUCTURED_TRANSPORT_MAX_BYTES) return invalid('structured evidence transport exceeds the size limit');

  const lines = text.split('\n').filter((line) => line.length > 0);
  const begin = lines.filter((line) => line.startsWith(STRUCTURED_EVIDENCE_BEGIN));
  const end = lines.filter((line) => line.startsWith(STRUCTURED_EVIDENCE_END));
  if (begin.length !== 1) return invalid('structured evidence transport has missing or duplicate begin record');
  if (end.length !== 1) return invalid('structured evidence transport has missing or duplicate end record');

  let metadata;
  let ending;
  try {
    metadata = JSON.parse(begin[0].slice(STRUCTURED_EVIDENCE_BEGIN.length));
    ending = JSON.parse(end[0].slice(STRUCTURED_EVIDENCE_END.length));
    assertRecord(metadata, 'transport metadata');
    assertRecord(ending, 'transport end record');
  } catch (error) {
    return invalid(error.message);
  }
  if (metadata.schemaVersion !== 1
    || metadata.attemptId !== expectedAttemptId
    || metadata.operationCase !== expectedOperationCase
    || metadata.exitCode !== expectedExitCode
    || !Number.isSafeInteger(metadata.bytes)
    || metadata.bytes <= 0
    || metadata.bytes > STRUCTURED_EVIDENCE_MAX_BYTES
    || !/^[0-9a-f]{64}$/u.test(metadata.sha256)
    || !Number.isSafeInteger(metadata.chunkCount)
    || metadata.chunkCount <= 0) {
    return invalid('structured evidence transport metadata is invalid or mismatched');
  }
  if (ending.sha256 !== metadata.sha256 || ending.bytes !== metadata.bytes || ending.chunkCount !== metadata.chunkCount) {
    return invalid('structured evidence transport end record does not match metadata');
  }

  const chunks = new Map();
  for (const line of lines) {
    if (!line.startsWith(STRUCTURED_EVIDENCE_CHUNK)) continue;
    let chunk;
    try {
      chunk = JSON.parse(line.slice(STRUCTURED_EVIDENCE_CHUNK.length));
      assertRecord(chunk, 'transport chunk');
    } catch (error) {
      return invalid(error.message);
    }
    if (!Number.isSafeInteger(chunk.index) || chunk.index < 0 || typeof chunk.data !== 'string' || chunks.has(chunk.index)) {
      return invalid('structured evidence transport chunk is malformed or duplicated');
    }
    if (!/^[A-Za-z0-9+/]*={0,2}$/u.test(chunk.data) || chunk.data.length % 4 !== 0) {
      return invalid('structured evidence transport chunk is not valid base64');
    }
    chunks.set(chunk.index, chunk.data);
  }
  if (chunks.size !== metadata.chunkCount || [...chunks.keys()].some((index) => !chunks.has(index))) {
    return invalid('structured evidence transport has missing chunks');
  }

  let raw;
  try {
    raw = Buffer.from([...Array(metadata.chunkCount).keys()].map((index) => chunks.get(index)).join(''), 'base64');
  } catch {
    return invalid('structured evidence transport could not be decoded');
  }
  if (raw.byteLength !== metadata.bytes || digest(raw) !== metadata.sha256) {
    return invalid('structured evidence transport integrity check failed');
  }
  let value;
  try {
    value = JSON.parse(raw.toString('utf8'));
    assertRecord(value, 'structured evidence');
  } catch (error) {
    return invalid(error.message);
  }
  if (value.schemaVersion !== 1 || value.attemptId !== expectedAttemptId || value.mode !== expectedOperationCase || value.exitCode !== expectedExitCode) {
    return invalid('structured evidence payload identity or exit status mismatch');
  }
  return { valid: true, value, metadata, bytes: raw.byteLength, sha256: metadata.sha256, transportBytes };
}
