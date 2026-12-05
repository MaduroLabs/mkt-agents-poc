import path from 'node:path';

export const DARWIN_UNIX_SOCKET_PATH_LIMIT_BYTES = 103;
export const REQUIRED_SOCKET_PATH_MARGIN_BYTES = 16;

export function brokerSocketPathInfo(tempDir) {
  const brokerDirectory = path.join(tempDir, `oc-br-${'f'.repeat(32)}`);
  const socketPath = path.join(brokerDirectory, 'resource.sock');
  const socketPathBytes = Buffer.byteLength(socketPath, 'utf8');
  const socketPathMarginBytes = DARWIN_UNIX_SOCKET_PATH_LIMIT_BYTES - socketPathBytes;
  return {
    tempDir,
    brokerDirectory,
    socketPath,
    socketPathBytes,
    socketPathLimitBytes: DARWIN_UNIX_SOCKET_PATH_LIMIT_BYTES,
    socketPathMarginBytes,
    fallbackRequired: socketPathBytes > DARWIN_UNIX_SOCKET_PATH_LIMIT_BYTES,
    safeMargin: socketPathMarginBytes >= REQUIRED_SOCKET_PATH_MARGIN_BYTES,
  };
}
