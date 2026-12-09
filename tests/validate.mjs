#!/usr/bin/env node
// Automated self-validation suite for animation-resource-library (zero external dependencies).
// Runs static structural checks, licence/schema audits, recipe JS/CSS syntax checks, and decision-engine assertions.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOOKUP = join(ROOT, 'scripts', 'lookup.mjs');

const runLookup = (args) =>
  JSON.parse(execFileSync('node', [LOOKUP, ...args, '--json'], { encoding: 'utf8' }));

let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
  console.log(`PASS: ${name}`);
};

// 1. Entrypoint & progressive disclosure budget
test('SKILL.md valid YAML frontmatter and <= 65 lines', () => {
  const skill = readFileSync(join(ROOT, 'SKILL.md'), 'utf8');
  const lines = skill.splitlines ? skill.splitlines() : skill.split('\n');
  assert.ok(lines.length <= 65, `SKILL.md has ${lines.length} lines (>65)`);
  assert.match(skill, /^---\nname:\s*animation-resource-library\ndescription:/m);
  assert.match(skill, /UDI-Integrated Mode/);
  assert.match(skill, /Standalone Mode/);
  assert.match(skill, /references\/decision-framework\.md/);
  assert.match(skill, /recipes\/INDEX\.md/);
});

// 2. Auditable index.json v2 schema
test('catalogue/index.json has 27 complete auditable v2.0.0 entries', () => {
  const idx = JSON.parse(readFileSync(join(ROOT, 'catalogue', 'index.json'), 'utf8'));
  assert.equal(idx.schema_version, '2.0.0');
  assert.equal(idx.entries.length, 27);
  const required = [
    'id', 'name', 'category', 'frameworks', 'engine', 'licence_class', 'licence_url',
    'last_verified', 'provides', 'problems_solved', 'best_use_cases', 'interaction_types',
    'complexity', 'performance_profile', 'accessibility_score', 'install_method',
    'licence_scopes', 'commercial_constraints', 'known_limitations', 'maintenance_status',
  ];
  for (const e of idx.entries) {
    for (const k of required) {
      assert.ok(e[k] !== undefined && e[k] !== '', `Entry ${e.id} missing ${k}`);
    }
    assert.ok(typeof e.licence_scopes === 'object', `Entry ${e.id} licence_scopes must be object`);
    assert.ok(e.licence_scopes.package_or_code, `Entry ${e.id} missing package_or_code scope`);
  }
});

// 3. Relative Markdown links across all directories
test('All internal relative Markdown links resolve (0 broken)', () => {
  const walk = (dir) => {
    let out = [];
    for (const ent of readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === '.git' || ent.name === 'node_modules') continue;
      const p = join(dir, ent.name);
      if (ent.isDirectory()) out = out.concat(walk(p));
      else if (ent.name.endsWith('.md')) out.push(p);
    }
    return out;
  };
  const broken = [];
  for (const md of walk(ROOT)) {
    const content = readFileSync(md, 'utf8');
    for (const m of content.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const target = m[1].split('#')[0];
      if (!target || /^(https?:|mailto:)/.test(target)) continue;
      if (!existsSync(resolve(dirname(md), target))) broken.push(`${md} -> ${target}`);
    }
  }
  assert.deepEqual(broken, []);
});

// 4. All 12 recipes exist, include 10 sections, and vanilla JS/CSS blocks pass syntax checks
test('All 12 recipes have 10 sections and valid JS ESM / balanced CSS', () => {
  const recipeDir = join(ROOT, 'recipes');
  const recipeFiles = readdirSync(recipeDir).filter((f) => f.endsWith('.md') && f !== 'INDEX.md');
  assert.equal(recipeFiles.length, 12, `Expected 12 recipes, found ${recipeFiles.length}`);

  const tmp = mkdtempSync(join(tmpdir(), 'arl-js-check-'));
  try {
    let jsChecked = 0;
    let cssChecked = 0;
    for (const file of recipeFiles) {
      const text = readFileSync(join(recipeDir, file), 'utf8');
      for (let n = 1; n <= 10; n++) {
        assert.ok(new RegExp(`^${n}\\.\\s+\\*\\*`, 'm').test(text), `${file} missing section ${n}`);
      }
      assert.match(text, /prefers-reduced-motion/i, `${file} missing reduced-motion guidance`);

      for (const m of text.matchAll(/```js\n([\s\S]*?)```/g)) {
        const jsPath = join(tmp, `${file}-${jsChecked++}.mjs`);
        writeFileSync(jsPath, m[1]);
        execFileSync('node', ['--check', jsPath], { stdio: 'pipe' });
      }
      for (const m of text.matchAll(/```css\n([\s\S]*?)```/g)) {
        const css = m[1];
        const opens = (css.match(/\{/g) || []).length;
        const closes = (css.match(/\}/g) || []).length;
        assert.equal(opens, closes, `Unbalanced CSS braces in ${file}`);
        cssChecked++;
      }
    }
    assert.ok(jsChecked >= 8, `Expected >=8 vanilla JS blocks syntax-checked, checked ${jsChecked}`);
    assert.ok(cssChecked >= 10, `Expected >=10 CSS blocks checked, checked ${cssChecked}`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

// 5. Lookup decision & constraint tests (Tasks A-F behaviors)
test('lookup.mjs passes Task A-F native-first, commercial, framework, and dep gates', () => {
  // Task C (Docs): Astro docs accordion recommends 0 external npm deps + recipe
  const docs = runLookup(['--framework', 'astro', '--interaction', 'accordion', '--complexity', 'low']);
  assert.equal(docs.nativeSufficient, true);
  assert.equal(docs.externalDependenciesNeeded, false);
  assert.ok(docs.recommendedRecipes.includes('recipes/expand-collapse-disclosure.md'));
  assert.equal(docs.results[0].id, 'native-css-waapi');

  // Task B (SaaS React strict a11y + lightweight): ranks restrained/ARIA primitives, filters audit-only widgets
  const saas = runLookup(['--framework', 'react', '--category', 'animated-component', '--perf', 'lightweight', '--a11y-strict']);
  assert.ok(saas.results.some((r) => r.id === 'motion-primitives' || r.id === 'origin-ui'));
  assert.ok(!saas.results.some((r) => r.id === 'react-bits' || r.id === 'magic-ui'));

  // Existing dep reuse: --deps gsap ranks gsap ahead of motion on complex scroll-scrub
  const existing = runLookup(['--framework', 'react', '--category', 'animation-engine', '--interaction', 'scroll-scrub', '--complexity', 'high', '--deps', 'gsap']);
  assert.equal(existing.results[0].id, 'gsap');

  // Task F1 (Commercial no-code visual builder): hard-blocks GSAP in favor of MIT Anime.js
  const builder = runLookup(['--framework', 'vanilla', '--category', 'animation-engine', '--interaction', 'scroll-scrub', '--complexity', 'high', '--commercial-use', 'no-code-builder']);
  assert.ok(!builder.results.some((r) => r.id === 'gsap'));
  assert.ok(builder.results.some((r) => r.id === 'animejs'));

  // Task F2 (Commercial UI kit resale): hard-blocks Commons Clause (react-bits, animate-ui)
  const kitResell = runLookup(['--framework', 'react', '--category', 'animated-component', '--commercial-use', 'saas-resell-ui']);
  assert.ok(!kitResell.results.some((r) => r.id === 'react-bits' || r.id === 'animate-ui'));

  // Zero React leakage into Vue / Svelte
  const vue = runLookup(['--framework', 'nuxt', '--category', 'animated-component']);
  assert.deepEqual(vue.results.map((r) => r.id), ['inspira-ui']);
  const svelte = runLookup(['--framework', 'sveltekit', '--category', 'animated-component']);
  assert.deepEqual(svelte.results.map((r) => r.id), ['svelte-animations']);

  // Paid / excluded blocked by default
  assert.equal(runLookup(['--q', 'rive']).totalMatched, 0);
  assert.equal(runLookup(['--q', '21st']).totalMatched, 0);
  assert.equal(runLookup(['--q', 'aceternity']).totalMatched, 0);
  assert.equal(runLookup(['--q', 'cruip']).totalMatched, 0);
});

console.log(`\nALL ${passed} VALIDATION SUITES PASSED.`);
