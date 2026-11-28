import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repoRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));

export const EXPECTED_BASELINE = Object.freeze({
  'docs/poc/P0_POC_EXECUTION_PLAN.md': '6c77065a32ccf4b5ecf86219d02d22d4ebb9c9eca478a3a82aace9aba0666238',
  'docs/knowledge/00_PROJECT_KNOWLEDGE.md': '72c58d6dd8e0f5227361bc9be293774a58dcd4f9767bfbf1de8336e83408bddc',
  'docs/knowledge/01_R1_CORE_ARCHITECTURE.md': 'f444d8684700ad823701cbce9b4cc028027234fa2862723d8a3c298e51f74905',
  'docs/knowledge/02_R2_EXTENSIBILITY.md': 'a88130959f9edf887079136ce680f8fee85b63b7bdaf57dde52dfd5932331ab1',
  'docs/knowledge/03_R3_AI_MULTIMODAL.md': 'edde5b59574d96f92fd4c8c58af8329207e804c729a64c6bcb50310b40dde591',
  'docs/knowledge/04_R4_WORKFLOW_DURABILITY.md': '4150494e3d4f6e79c315dfa96ebeffc441c2ab534fa1348e9c79ecedde2cc943',
  'docs/knowledge/05_R5_DESKTOP_INTEGRATION.md': 'ddc5452126b22950696af3900f19db521b9d16720fa925b472856312895bf0b0',
  'docs/knowledge/06_R6_PRODUCTION_READINESS.md': 'ad5fcedcb0224e5b90680f90dd651bfa209eb955b8aa49fd45c980567e269d8f',
  'docs/knowledge/07_CAPABILITY_GAP_ANALYSIS.md': '044aeb727b665e13e430e2a768c43d058adc7b26a4f1493d8b412cffa52a1c1f',
});

async function sha256(filePath) {
  const bytes = await readFile(filePath);
  return createHash('sha256').update(bytes).digest('hex');
}

export async function validateBaseline(root = repoRoot) {
  const actual = {};
  const errors = [];

  for (const [relativePath, expectedHash] of Object.entries(EXPECTED_BASELINE)) {
    const absolutePath = resolve(root, relativePath);
    try {
      actual[relativePath] = await sha256(absolutePath);
    } catch (error) {
      actual[relativePath] = null;
      errors.push(`${relativePath}: missing or unreadable (${error.code ?? error.name})`);
      continue;
    }
    if (actual[relativePath] !== expectedHash) {
      errors.push(`${relativePath}: expected ${expectedHash}, observed ${actual[relativePath]}`);
    }
  }

  return {
    ok: errors.length === 0,
    expected: EXPECTED_BASELINE,
    actual,
    errors,
  };
}

export async function main() {
  const result = await validateBaseline();
  for (const [relativePath, expectedHash] of Object.entries(result.expected)) {
    const observed = result.actual[relativePath] ?? 'MISSING';
    console.log(`${result.actual[relativePath] === expectedHash ? 'OK' : 'MISMATCH'} ${relativePath} ${observed}`);
  }
  if (!result.ok) {
    for (const error of result.errors) console.error(`ERROR ${error}`);
    process.exitCode = 1;
  }
}

const invokedPath = process.argv[1] ? pathToFileURL(resolve(process.argv[1])).href : null;
if (invokedPath === import.meta.url) await main();
