#!/usr/bin/env node
// Runs a test suite with --json and asserts executed count matches tests/manifest.json.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [suiteName, ...extraArgs] = process.argv.slice(2);
if (!suiteName) {
  console.error('Usage: node scripts/check-test-manifest.mjs <suite-name> [suite-args...]');
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(join(ROOT, 'tests', 'manifest.json'), 'utf8'));
const spec = manifest.suites[suiteName];
if (!spec) {
  console.error(`Unknown suite "${suiteName}". Available: ${Object.keys(manifest.suites).join(', ')}`);
  process.exit(1);
}

const res = spawnSync('node', [spec.script, '--json', ...extraArgs], { cwd: ROOT, encoding: 'utf8' });
if (res.status !== 0) {
  console.error(res.stderr || res.stdout);
  process.exit(res.status || 1);
}

const report = JSON.parse(res.stdout);
assert.equal(report.failed, 0, `Suite ${suiteName} had ${report.failed} failures`);
assert.equal(report.skipped, 0, `Suite ${suiteName} had ${report.skipped} skips`);
assert.equal(
  report.executed,
  spec.expected,
  `Suite ${suiteName} executed=${report.executed}, expected=${spec.expected} per tests/manifest.json`
);
console.log(`VERIFIED [${suiteName}]: passed=${report.passed}, failed=${report.failed}, skipped=${report.skipped}, executed=${report.executed} (matches tests/manifest.json)`);
