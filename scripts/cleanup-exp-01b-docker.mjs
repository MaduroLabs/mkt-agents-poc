import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { DOCKER_PROJECT_LABELS, isOwnedResource } from '../docker/exp-01b/docker-policy.mjs';

const execFileAsync = promisify(execFile);
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function directExecution() {
  return process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
}

function parseArgs(argv) {
  return { execute: argv.includes('--execute'), removeImage: argv.includes('--remove-image') };
}

async function docker(args) {
  return execFileAsync('docker', args, { cwd: repoRoot, timeout: 30_000, maxBuffer: 2 * 1024 * 1024, encoding: 'utf8' });
}

async function list(kind) {
  const filters = Object.entries(DOCKER_PROJECT_LABELS).flatMap(([key, value]) => ['--filter', `label=${key}=${value}`]);
  const format = kind === 'volume' ? '{{json .}}' : '{{json .}}';
  const args = kind === 'container' ? ['ps', '--all', ...filters, '--format', format]
    : kind === 'image' ? ['image', 'ls', '--no-trunc', ...filters, '--format', format]
      : ['volume', 'ls', ...filters, '--format', format];
  const { stdout } = await docker(args);
  return stdout.trim().split('\n').filter(Boolean).map((line) => JSON.parse(line));
}

async function main() {
  if (process.env.EXP01B_CLEANUP_AUTHORIZED !== '1') throw new Error('set EXP01B_CLEANUP_AUTHORIZED=1 for owned-resource cleanup');
  const options = parseArgs(process.argv.slice(2));
  const resources = {
    containers: await list('container'),
    volumes: await list('volume'),
    images: await list('image'),
  };
  const plan = {
    containers: resources.containers.map((item) => item.ID ?? item.Id).filter(Boolean),
    volumes: resources.volumes.map((item) => item.Name ?? item.name).filter(Boolean),
    images: options.removeImage ? resources.images.map((item) => item.ID ?? item.Id).filter(Boolean) : [],
  };
  if (!options.execute) {
    console.log(JSON.stringify({ mode: 'dry-run', plan, retainedImages: resources.images }, null, 2));
    return;
  }
  const removed = { containers: [], volumes: [], images: [] };
  for (const id of plan.containers) {
    const inspected = JSON.parse((await docker(['inspect', id])).stdout)[0];
    if (!isOwnedResource(inspected)) throw new Error(`refusing to remove unowned container ${id}`);
    await docker(['rm', '--force', id]);
    removed.containers.push(id);
  }
  for (const name of plan.volumes) {
    const inspected = JSON.parse((await docker(['volume', 'inspect', name])).stdout)[0];
    if (!isOwnedResource(inspected)) throw new Error(`refusing to remove unowned volume ${name}`);
    await docker(['volume', 'rm', name]);
    removed.volumes.push(name);
  }
  for (const id of plan.images) {
    const inspected = JSON.parse((await docker(['image', 'inspect', id])).stdout)[0];
    if (!isOwnedResource(inspected)) throw new Error(`refusing to remove unowned image ${id}`);
    await docker(['image', 'rm', id]);
    removed.images.push(id);
  }
  console.log(JSON.stringify({ mode: 'execute', removed, buildCache: 'retained; ownership is not established and no prune was run' }, null, 2));
}

if (directExecution()) {
  main().catch((error) => {
    console.error(`Docker cleanup refused or failed: ${error.message}`);
    process.exitCode = 78;
  });
}
