import { promises as fs } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const address = args[args.indexOf('--address') + 1];
const readyPath = args[args.indexOf('--ready') + 1];

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  if (!address || !readyPath) throw new Error('fixture server requires --address and --ready');
  if (!address.startsWith('127.') && address !== '::1' && address !== '[::1]') {
    throw new Error('refusing controlled fixture bind on a non-loopback interface; dedicated isolated execution environment is required');
  }
  const server = net.createServer((socket) => {
    socket.end('fixture\n');
  });
  const cleanup = async () => {
    await new Promise((resolve) => server.close(() => resolve()));
    await fs.rm(readyPath, { force: true });
  };
  process.once('SIGTERM', () => { cleanup().finally(() => process.exit(0)); });
  process.once('SIGINT', () => { cleanup().finally(() => process.exit(0)); });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, address, resolve);
  });
  const bound = server.address();
  const positiveControl = await new Promise((resolve) => {
    const socket = net.createConnection({ host: address, port: bound.port });
    const finish = (value) => { socket.destroy(); resolve(value); };
    socket.once('connect', () => finish(true));
    socket.once('error', () => finish(false));
    socket.setTimeout(1000, () => finish(false));
  });
  if (!positiveControl) throw new Error('controlled loopback fixture positive control failed');
  await fs.writeFile(readyPath, `${JSON.stringify({ address, port: bound.port, positiveControl })}\n`, { mode: 0o600 });
}
