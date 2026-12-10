#!/usr/bin/env node
// Layer 1 (Structural), Layer 2 (CLI Behavioural Positive/Negative/Mode), & Layer 5 (Regression) suite.
// 100% zero external dependencies; always runs offline against local skill files.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOOKUP = join(ROOT, 'scripts', 'lookup.mjs');

const runLookupRaw = (args, cwd = ROOT) =>
  spawnSync('node', [LOOKUP, ...args], { cwd, encoding: 'utf8' });

const runLookupJson = (args, cwd = ROOT) => {
  const res = runLookupRaw([...args, '--json'], cwd);
  assert.equal(res.status, 0, `Expected exit 0 for args [${args.join(' ')}], got ${res.status}: ${res.stderr}`);
  return JSON.parse(res.stdout);
};

let passed = 0;
const test = (name, fn) => {
  fn();
  passed++;
  console.log(`PASS: ${name}`);
};

// =====================================================================
// LAYER 1: STRUCTURAL, SCHEMA, RECIPE & LICENCE METADATA TESTS
// =====================================================================
test('[Layer 1] SKILL.md valid YAML frontmatter, line budget <= 65, & CLI syntax documented', () => {
  const skill = readFileSync(join(ROOT, 'SKILL.md'), 'utf8');
  const lines = skill.split(/\r?\n/);
  assert.ok(lines.length <= 65, `SKILL.md has ${lines.length} lines (>65)`);
  assert.match(skill, /^---\nname:\s*animation-resource-library\ndescription:/m);
  assert.match(skill, /Standalone Mode/);
  assert.match(skill, /UDI-Integrated Mode/);
  assert.match(skill, /--mode <auto\|standalone\|udi>/);
  assert.match(skill, /--commercial-use <standard\|saas-resell-ui\|no-code-builder>/);
  assert.match(skill, /invalid flags exit `1`/);
});

test('[Layer 1] catalogue/index.json v2.1.0 schema, availability & audited licence integrity', () => {
  const idx = JSON.parse(readFileSync(join(ROOT, 'catalogue', 'index.json'), 'utf8'));
  assert.equal(idx.schema_version, '2.1.0');
  assert.equal(idx.entries.length, 27);

  const required = [
    'id', 'name', 'category', 'frameworks', 'engine', 'licence_class', 'licence_name',
    'last_verified', 'provides', 'problems_solved', 'best_use_cases', 'interaction_types',
    'complexity', 'performance_profile', 'accessibility_score', 'install_method',
    'licence_scopes', 'commercial_constraints', 'known_limitations', 'maintenance_status',
    'availability', 'standalone_eligible',
  ];
  const validClasses = new Set([
    'PERMISSIVE', 'PERMISSIVE_WITH_CONDITIONS', 'ATTRIBUTION_REQUIRED',
    'PAID_FEATURE_REQUIRED', 'UNVERIFIED', 'EXCLUDED',
  ]);

  for (const e of idx.entries) {
    for (const k of required) {
      assert.ok(e[k] !== undefined && e[k] !== '', `Entry ${e.id} missing ${k}`);
    }
    assert.ok(validClasses.has(e.licence_class), `Invalid licence_class on ${e.id}`);
    assert.match(e.last_verified, /^\d{4}-\d{2}-\d{2}$/, `Invalid date on ${e.id}`);
    assert.equal(typeof e.standalone_eligible, 'boolean', `standalone_eligible must be boolean on ${e.id}`);
    if (e.availability === 'always') {
      assert.ok(e.licence_url && e.licence_url.startsWith('https://'), `Always-available entry ${e.id} needs verified https licence_url`);
    }
  }

  // Specific Phase 5 audit checks
  const udi = idx.entries.find((e) => e.id === 'udi-local-vault');
  assert.equal(udi.availability, 'udi-companion');
  assert.equal(udi.standalone_eligible, false);
  assert.equal(udi.licence_class, 'UNVERIFIED');
  assert.equal(udi.licence_url, '');

  const vercel = idx.entries.find((e) => e.id === 'vercel-examples');
  assert.equal(vercel.licence_url, 'https://github.com/vercel/examples/blob/main/license.md');

  const mp = idx.entries.find((e) => e.id === 'motion-primitives');
  assert.equal(mp.licence_url, 'https://github.com/ibelick/motion-primitives/blob/main/LICENCE.md');
});

test('[Layer 1] All internal relative Markdown links resolve (0 broken)', () => {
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

test('[Layer 1+3 static] All 12 recipes have 10 sections, reduced-motion, valid JS ESM & clean CSS', () => {
  const recipeDir = join(ROOT, 'recipes');
  const recipeFiles = readdirSync(recipeDir).filter((f) => f.endsWith('.md') && f !== 'INDEX.md');
  assert.equal(recipeFiles.length, 12);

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
        assert.equal((css.match(/\{/g) || []).length, (css.match(/\}/g) || []).length, `Unbalanced CSS in ${file}`);
        cssChecked++;
      }
    }
    assert.ok(jsChecked >= 9 && cssChecked >= 10);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

// =====================================================================
// LAYER 2: CLI BEHAVIOURAL TESTS (POSITIVE, NEGATIVE, CONFLICTS, MODES)
// =====================================================================
test('[Layer 2] --help displays complete CLI documentation & valid exit 0', () => {
  const res = runLookupRaw(['--help']);
  assert.equal(res.status, 0);
  for (const needle of ['--framework', '--interaction', '--perf', '--commercial-use', '--mode', 'Examples:', 'Exit Codes:']) {
    assert.ok(res.stdout.includes(needle), `--help missing ${needle}`);
  }
});

test('[Layer 2+5 Regression D1] Invalid CLI flags, values, missing args, & conflicts exit non-zero loudly', () => {
  const badInvocations = [
    ['--perf', 'modal', '--json'],
    ['--bogus', 'x', '--json'],
    ['x'],
    ['--framework', 'ember', '--json'],
    ['--interaction', 'modal', '--json'],
    ['--category', 'magic-widgets'],
    ['--complexity', 'extreme'],
    ['--engine', 'threejs-unknown'],
    ['--licence', 'CUSTOM'],
    ['--commercial-use', 'enterprise'],
    ['--mode', 'hybrid'],
    ['--limit', '0'],
    ['--limit', '5'],
    ['--limit', 'abc'],
    ['--framework'],
    ['--framework', '--json'],
    ['--perf='],
    ['--deps', ''],
    ['--json=true'],
    ['--framework', 'react', '--framework', 'vue'],
    ['--permissive-only', '--include-excluded'],
    ['--permissive-only', '--include-paid'],
    ['--permissive-only', '--licence', 'PERMISSIVE_WITH_CONDITIONS'],
    ['--mode', 'standalone', '--udi-dir', ROOT],
    ['--category', 'excluded'],
    ['--category', 'discovery-only'],
    ['--mode', 'udi', '--udi-dir', tmpdir()],
  ];

  for (const args of badInvocations) {
    const res = runLookupRaw(args);
    assert.notEqual(res.status, 0, `Expected non-zero exit for invalid args [${args.join(' ')}]`);
    assert.match(res.stderr, /Error:/, `Expected clear error message for [${args.join(' ')}]`);
    assert.match(res.stderr, /--help/, `Expected --help pointer for [${args.join(' ')}]`);
  }
});

test('[Layer 2] Valid zero-result query returns exit 0 with 0 matches (distinct from invalid args)', () => {
  const res = runLookupJson([
    '--framework', 'svelte',
    '--category', 'animated-component',
    '--commercial-use', 'no-code-builder',
    '--q', 'nonexistent-search-xyz',
  ]);
  assert.equal(res.totalMatched, 0);
  assert.deepEqual(res.results, []);
});

test('[Layer 2+5 Regression B] Standalone vs UDI-Integrated udi-local-vault gating', () => {
  // 1. Explicit --mode standalone MUST never include udi-local-vault even when UDI sits beside repo
  const standalone = runLookupJson(['--framework', 'react', '--interaction', 'dialog', '--complexity', 'low', '--mode', 'standalone']);
  assert.equal(standalone.mode, 'standalone');
  assert.equal(standalone.udiAvailable, false);
  assert.ok(!standalone.results.some((r) => r.id === 'udi-local-vault'));

  const standaloneScroll = runLookupJson(['--framework', 'react', '--interaction', 'scroll-scrub', '--complexity', 'low', '--mode', 'standalone']);
  assert.ok(!standaloneScroll.results.some((r) => r.id === 'udi-local-vault'));

  // 2. Isolated copy without adjacent UDI directory defaults (--mode auto) to standalone & blocks udi-local-vault
  const sandbox = mkdtempSync(join(tmpdir(), 'arl-no-udi-'));
  try {
    mkdirSync(join(sandbox, 'arl', 'scripts'), { recursive: true });
    mkdirSync(join(sandbox, 'arl', 'catalogue'), { recursive: true });
    cpSync(LOOKUP, join(sandbox, 'arl', 'scripts', 'lookup.mjs'));
    cpSync(join(ROOT, 'catalogue', 'index.json'), join(sandbox, 'arl', 'catalogue', 'index.json'));

    const iso = JSON.parse(
      execFileSync('node', [join(sandbox, 'arl', 'scripts', 'lookup.mjs'), '--framework', 'react', '--interaction', 'dialog', '--complexity', 'low', '--json'], {
        cwd: sandbox,
        encoding: 'utf8',
      })
    );
    assert.equal(iso.mode, 'standalone');
    assert.equal(iso.udiAvailable, false);
    assert.ok(!iso.results.some((r) => r.id === 'udi-local-vault'));

    // 3. With legitimate UDI directory present & --mode udi, udi-local-vault becomes accessible
    mkdirSync(join(sandbox, 'fake-udi'), { recursive: true });
    writeFileSync(join(sandbox, 'fake-udi', 'SKILL.md'), '---\nname: ultimate-design-intelligence\ndescription: test\n---\n');
    const udiOn = JSON.parse(
      execFileSync('node', [join(sandbox, 'arl', 'scripts', 'lookup.mjs'), '--framework', 'react', '--interaction', 'dialog', '--complexity', 'low', '--mode', 'udi', '--udi-dir', join(sandbox, 'fake-udi'), '--json'], {
        cwd: sandbox,
        encoding: 'utf8',
      })
    );
    assert.equal(udiOn.mode, 'udi');
    assert.equal(udiOn.udiAvailable, true);
    assert.ok(udiOn.results.some((r) => r.id === 'udi-local-vault'));
  } finally {
    rmSync(sandbox, { recursive: true, force: true });
  }
});

test('[Layer 2] Framework aliases, Task A-F native-first, commercial & dep reuse gates', () => {
  // Astro docs accordion -> 0 new packages + disclosure recipe
  const docs = runLookupJson(['--framework', 'astro', '--interaction', 'disclosure', '--complexity', 'low', '--mode', 'standalone']);
  assert.equal(docs.nativeSufficient, true);
  assert.equal(docs.externalDependenciesNeeded, false);
  assert.ok(docs.recommendedRecipes.includes('recipes/expand-collapse-disclosure.md'));
  assert.equal(docs.results[0].id, 'native-css-waapi');

  // Strict SaaS React
  const saas = runLookupJson(['--framework', 'react', '--category', 'animated-component', '--perf', 'lightweight', '--a11y-strict', '--mode', 'standalone']);
  assert.ok(saas.results.some((r) => r.id === 'motion-primitives' || r.id === 'origin-ui'));
  assert.ok(!saas.results.some((r) => r.id === 'react-bits' || r.id === 'magic-ui'));

  // Dependency reuse (--deps gsap)
  const existing = runLookupJson(['--framework', 'react', '--category', 'animation-engine', '--interaction', 'scroll-scrub', '--complexity', 'high', '--deps', 'gsap']);
  assert.equal(existing.results[0].id, 'gsap');

  // Commercial no-code builder excludes GSAP
  const builder = runLookupJson(['--framework', 'vanilla', '--category', 'animation-engine', '--interaction', 'scroll-scrub', '--complexity', 'high', '--commercial-use', 'no-code-builder']);
  assert.ok(!builder.results.some((r) => r.id === 'gsap'));
  assert.ok(builder.results.some((r) => r.id === 'animejs'));

  // Commercial UI kit resale excludes Commons Clause
  const resell = runLookupJson(['--framework', 'react', '--category', 'animated-component', '--commercial-use', 'saas-resell-ui']);
  assert.ok(!resell.results.some((r) => r.id === 'react-bits' || r.id === 'animate-ui'));

  // Framework isolation (nuxt -> vue only, sveltekit -> svelte only)
  assert.deepEqual(runLookupJson(['--framework', 'nuxt', '--category', 'animated-component']).results.map((r) => r.id), ['inspira-ui']);
  assert.deepEqual(runLookupJson(['--framework', 'sveltekit', '--category', 'animated-component']).results.map((r) => r.id), ['svelte-animations']);

  // Unopted paid/excluded return 0
  assert.equal(runLookupJson(['--q', 'rive']).totalMatched, 0);
  assert.equal(runLookupJson(['--q', '21st']).totalMatched, 0);
  assert.equal(runLookupJson(['--q', 'aceternity']).totalMatched, 0);
  assert.equal(runLookupJson(['--q', 'cruip']).totalMatched, 0);
});

// =====================================================================
// LAYER 5: REGRESSION LOCKS FOR SPECIFIC REVIEW DEFECTS (D3, D4, D5)
// =====================================================================
test('[Layer 5 Regression D3] Recipe 06 React shared-element uses separate grid card + AnimatePresence dialog', () => {
  const r6 = readFileSync(join(ROOT, 'recipes', 'shared-element-transitions.md'), 'utf8');
  assert.match(r6, /AnimatePresence/);
  assert.match(r6, /<LayoutGroup>/);
  assert.match(r6, /MotionConfig reducedMotion="user"/);
  assert.match(r6, /m\.article layoutId=/);
  assert.match(r6, /m\.section[\s\S]*role="dialog"[\s\S]*layoutId=/);
  assert.match(r6, /Escape/);
  assert.match(r6, /card-placeholder/);
  assert.match(r6, /skipTransition/);
});

test('[Layer 5 Regression D4+D5] Reconciled decision rules, Svelte 5 children rune, & loading error state', () => {
  const df = readFileSync(join(ROOT, 'references', 'decision-framework.md'), 'utf8');
  assert.doesNotMatch(df, /element mass/i);
  assert.doesNotMatch(df, />\s*~8 elements drains GPU tile memory/);
  assert.match(df, /Heuristic/i);

  const r2 = readFileSync(join(ROOT, 'recipes', 'modal-dialog-popover-transitions.md'), 'utf8');
  assert.match(r2, /popover="auto"/);
  assert.match(r2, /backdrop[\s\S]*180ms/);

  const r3 = readFileSync(join(ROOT, 'recipes', 'expand-collapse-disclosure.md'), 'utf8');
  assert.doesNotMatch(r3, /<slot\s*\/>/);
  assert.match(r3, /@render children/);
  assert.match(r3, /visibility 240ms allow-discrete/);

  const r11 = readFileSync(join(ROOT, 'recipes', 'pointer-drag-gestures.md'), 'utf8');
  assert.match(r11, /AbortController/);

  const r12 = readFileSync(join(ROOT, 'recipes', 'microinteractions-loading-feedback.md'), 'utf8');
  assert.match(r12, /btn-error/);
  assert.match(r12, /aria-live="polite"/);
  assert.match(r12, /\.sr-only/);
  assert.match(r12, /catch\s*\(/);
});

console.log(`\nALL ${passed} LAYER 1/2/5 VALIDATION SUITES PASSED.`);
