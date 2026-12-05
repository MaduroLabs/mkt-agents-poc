export const DEFAULT_OUTPUT_LIMIT = 48 * 1024;

export function createBoundedCapture(limit = DEFAULT_OUTPUT_LIMIT) {
  if (!Number.isInteger(limit) || limit <= 0) {
    throw new RangeError('bounded output limit must be a positive integer');
  }

  let value = '';
  let totalBytes = 0;
  let truncated = false;

  return {
    append(chunk) {
      const text = Buffer.isBuffer(chunk) ? chunk.toString('utf8') : String(chunk ?? '');
      const bytes = Buffer.from(text, 'utf8');
      totalBytes += bytes.byteLength;
      if (Buffer.byteLength(value, 'utf8') + bytes.byteLength <= limit) {
        value += text;
        return;
      }
      const combined = Buffer.concat([Buffer.from(value, 'utf8'), bytes]);
      value = combined.subarray(Math.max(0, combined.byteLength - limit)).toString('utf8');
      truncated = true;
    },
    snapshot() {
      return { value, totalBytes, truncated };
    },
  };
}
