#!/usr/bin/env node
// Phase 1 UDI-Boundary & Subordination Test Suite (zero external dependencies).
// Verifies DESIGN.md SHA-256 immutability, zero stray workspace writes, missing/contradictory
// decision conflict reporting (ARL_UDI_DECISION_CONFLICT:), and standalone regression safety.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOOKUP = join(ROOT, 'scripts', 'lookup.mjs');
const asJson = process.argv.includes('--json');

function snapshotTree(dir) {
  const out = {};
  const walk = (cur) => {
    for (const ent of readdirSync(cur, { withFileTypes: true })) {
      const full = join(cur, ent.name);
      if (ent.isDirectory()) walk(full);
      else out[relative(dir, full)] = createHash('sha256').update(readFileSync(full)).digest('hex');
    }
  };
  walk(dir);
  return out;
}

const results = [];
let passed = 0;
let failed = 0;

function runCase(name, fn) {
  try {
    fn();
    passed++;
    results.push({ name, status: 'PASS' });
    if (!asJson) console.log(`PASS: ${name}`);
  } catch (err) {
    failed++;
    results.push({ name, status: 'FAIL', error: err.message });
    if (!asJson) console.error(`FAIL: ${name} -> ${err.message}`);
  }
}

const sandbox = mkdtempSync(join(tmpdir(), 'arl-udi-boundary-'));
try {
  const udiDir = join(sandbox, 'udi-skill');
  mkdirSync(udiDir, { recursive: true });
  writeFileSync(join(udiDir, 'SKILL.md'), '---\nname: ultimate-design-intelligence\ndescription: UDI fixture\n---\n');

  const workDir = join(sandbox, 'project');
  mkdirSync(workDir, { recursive: true });
  const designPath = join(workDir, 'DESIGN.md');
  const validDesign = [
    '# Project DESIGN.md',
    '- **Animation Level:** 2',
    '- **Palette:** canvas #f6f4ef, surface #ffffff, ink #171717, accent #9a3412',
    '- **Typography:** Fraunces display, Inter body, 65ch measure',
    '- **Layout Direction:** Ruled editorial grid with MPA routes',
    '',
  ].join('\n');
  writeFileSync(designPath, validDesign);
  writeFileSync(join(workDir, 'index.html'), '<!doctype html><html><body><h1>Fixture</h1></body></html>\n');

  // 1 & 2. Valid UDI-mode run: DESIGN.md SHA-256 byte-identical + zero stray writes in working dir
  runCase('UDI mode preserves DESIGN.md SHA-256 byte-identically with zero stray workspace writes', () => {
    const beforeDesignHash = createHash('sha256').update(readFileSync(designPath)).digest('hex');
    const beforeTree = snapshotTree(workDir);

    const res = spawnSync(
      'node',
      [LOOKUP, '--mode', 'udi', '--udi-dir', udiDir, '--design-file', designPath, '--framework', 'react', '--interaction', 'shared-element', '--json'],
      { cwd: workDir, encoding: 'utf8' }
    );
    assert.equal(res.status, 0, `Expected exit 0, got ${res.status}: ${res.stderr}`);
    const payload = JSON.parse(res.stdout);
    assert.equal(payload.mode, 'udi');
    assert.equal(payload.udiAvailable, true);
    assert.equal(payload.designDecisions['Animation Level'], '2');

    const afterDesignHash = createHash('sha256').update(readFileSync(designPath)).digest('hex');
    const afterTree = snapshotTree(workDir);
    assert.equal(afterDesignHash, beforeDesignHash, 'DESIGN.md was modified during UDI-mode run');
    assert.deepEqual(afterTree, beforeTree, 'Stray files created/modified in working directory during UDI-mode run');
  });

  // 3. Missing required decision -> reports ARL_UDI_DECISION_CONFLICT + decision name, exits 1
  runCase('Missing required decision in DESIGN.md reports ARL_UDI_DECISION_CONFLICT without guessing', () => {
    const missingPath = join(workDir, 'DESIGN-missing.md');
    writeFileSync(missingPath, [
      '# Incomplete DESIGN.md',
      '- **Animation Level:** 1',
      '- **Palette:** canvas #ffffff, ink #111111',
      '- **Layout Direction:** Single-page',
    ].join('\n'));
    const beforeHash = createHash('sha256').update(readFileSync(missingPath)).digest('hex');
    const res = spawnSync(
      'node',
      [LOOKUP, '--mode', 'udi', '--udi-dir', udiDir, '--design-file', missingPath, '--framework', 'react', '--interaction', 'dialog', '--json'],
      { cwd: workDir, encoding: 'utf8' }
    );
    assert.equal(res.status, 1, 'Missing decision must exit 1');
    assert.match(res.stderr, /ARL_UDI_DECISION_CONFLICT:\s*missing\s+Typography:/);
    assert.equal(createHash('sha256').update(readFileSync(missingPath)).digest('hex'), beforeHash);
  });

  // 4. Contradictory decisions -> reports ARL_UDI_DECISION_CONFLICT + decision name, exits 1
  runCase('Contradictory Animation Level in DESIGN.md reports ARL_UDI_DECISION_CONFLICT without resolving', () => {
    const conflictPath = join(workDir, 'DESIGN-conflict.md');
    writeFileSync(conflictPath, [
      '# Conflicting DESIGN.md',
      '- **Animation Level:** 0',
      '- **Animation Level:** 4',
      '- **Palette:** canvas #ffffff, ink #111111',
      '- **Typography:** Inter',
      '- **Layout Direction:** Single-page',
    ].join('\n'));
    const res = spawnSync(
      'node',
      [LOOKUP, '--mode', 'udi', '--udi-dir', udiDir, '--design-file', conflictPath, '--framework', 'vanilla', '--interaction', 'reveal', '--json'],
      { cwd: workDir, encoding: 'utf8' }
    );
    assert.equal(res.status, 1, 'Contradictory decision must exit 1');
    assert.match(res.stderr, /ARL_UDI_DECISION_CONFLICT:\s*contradictory\s+Animation Level:/);
  });

  // 5. CLI flag validation + standalone regression guard
  runCase('Standalone mode rejects --design-file and preserves standalone isolation', () => {
    const bad = spawnSync('node', [LOOKUP, '--mode', 'standalone', '--design-file', designPath], { cwd: workDir, encoding: 'utf8' });
    assert.equal(bad.status, 1);
    assert.match(bad.stderr, /--mode standalone cannot be combined with --design-file/);

    const ok = spawnSync('node', [LOOKUP, '--mode', 'standalone', '--framework', 'astro', '--interaction', 'disclosure', '--complexity', 'low', '--json'], { cwd: workDir, encoding: 'utf8' });
    assert.equal(ok.status, 0);
    const parsed = JSON.parse(ok.stdout);
    assert.equal(parsed.mode, 'standalone');
    assert.equal(parsed.udiAvailable, false);
    assert.ok(!parsed.results.some((r) => r.id === 'udi-local-vault'));
  });
} finally {
  rmSync(sandbox, { recursive: true, force: true });
}

if (asJson) {
  console.log(JSON.stringify({ suite: 'udi-boundary', passed, failed, skipped: 0, executed: passed + failed, results }, null, 2));
} else {
  console.log(`\nUDI BOUNDARY SUITE: ${passed} passed, ${failed} failed, 0 skipped (executed=${passed + failed}).`);
}
if (failed > 0) process.exit(1);
