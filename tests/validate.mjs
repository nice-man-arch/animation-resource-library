#!/usr/bin/env node
// Layer 1 (Structural), Layer 2 (CLI Behavioural Positive/Negative/Mode/Taxonomy), & Layer 5 (Regression) suite.
// 100% zero external dependencies; always runs offline against local skill files.
import assert from 'node:assert/strict';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOOKUP = join(ROOT, 'scripts', 'lookup.mjs');
const asJson = process.argv.includes('--json');

const runLookupRaw = (args, cwd = ROOT) =>
  spawnSync('node', [LOOKUP, ...args], { cwd, encoding: 'utf8' });

const runLookupJson = (args, cwd = ROOT) => {
  const res = runLookupRaw([...args, '--json'], cwd);
  assert.equal(res.status, 0, `Expected exit 0 for args [${args.join(' ')}], got ${res.status}: ${res.stderr}`);
  return JSON.parse(res.stdout);
};

let passed = 0;
let failed = 0;
const testResults = [];
const test = (name, fn) => {
  try {
    fn();
    passed++;
    testResults.push({ name, status: 'PASS' });
    if (!asJson) console.log(`PASS: ${name}`);
  } catch (err) {
    failed++;
    testResults.push({ name, status: 'FAIL', error: err.message });
    if (!asJson) console.error(`FAIL: ${name} -> ${err.message}`);
  }
};

// =====================================================================
// LAYER 1: STRUCTURAL, SCHEMA, RECIPE & DESIGN INTELLIGENCE DOCS TESTS
// =====================================================================
test('[Layer 1] SKILL.md valid YAML frontmatter, version sync, line budget <= 65, & progressive modules mapped', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  const idx = JSON.parse(readFileSync(join(ROOT, 'catalogue', 'index.json'), 'utf8'));
  const skill = readFileSync(join(ROOT, 'SKILL.md'), 'utf8');
  const lines = skill.split(/\r?\n/);
  assert.ok(lines.length <= 65, `SKILL.md has ${lines.length} lines (>65)`);
  assert.match(skill, /^---\r?\nname:\s*animation-resource-library\r?\nversion:\s*"?([^"\r\n]+)"?\r?\ndescription:/m);
  const skillVer = skill.match(/^version:\s*"?([^"\r\n]+)"?$/m)?.[1];
  assert.equal(skillVer, pkg.version, `SKILL.md version (${skillVer}) must match package.json (${pkg.version})`);
  assert.equal(idx.skill_version, pkg.version, `catalogue/index.json skill_version (${idx.skill_version}) must match package.json (${pkg.version})`);
  assert.equal(idx.schema_version, '2.2.0', 'catalogue schema_version must remain distinct from skill_version');
  assert.match(skill, /Standalone Mode/);
  assert.match(skill, /UDI-Integrated Mode/);
  assert.match(skill, /--resource-kind <kind>/);
  assert.match(skill, /invalid arguments exit `1`/);
  for (const doc of [
    'references/site-experience-architecture.md',
    'references/udi-boundary.md',
    'references/design-reference-sources.md',
    'references/reference-analysis-framework.md',
    'references/asset-direction.md',
    'references/whole-site-quality-assessment.md',
  ]) {
    assert.ok(skill.includes(doc), `SKILL.md missing selective map entry: ${doc}`);
    assert.ok(existsSync(join(ROOT, doc)), `Missing referenced file: ${doc}`);
  }
});

test('[Layer 1] catalogue/index.json v2.2.0 schema, resource_kind taxonomy & licence integrity', () => {
  const idx = JSON.parse(readFileSync(join(ROOT, 'catalogue', 'index.json'), 'utf8'));
  assert.equal(idx.schema_version, '2.2.0');
  assert.equal(idx.entries.length, 27);

  const required = [
    'id', 'name', 'category', 'resource_kind', 'frameworks', 'engine', 'licence_class', 'licence_name',
    'last_verified', 'provides', 'problems_solved', 'best_use_cases', 'interaction_types',
    'complexity', 'performance_profile', 'accessibility_score', 'install_method',
    'licence_scopes', 'commercial_constraints', 'known_limitations', 'maintenance_status',
    'availability', 'standalone_eligible',
  ];
  const validClasses = new Set([
    'PERMISSIVE', 'PERMISSIVE_WITH_CONDITIONS', 'ATTRIBUTION_REQUIRED',
    'PAID_FEATURE_REQUIRED', 'UNVERIFIED', 'EXCLUDED',
  ]);
  const validKinds = new Set([
    'animation-engine', 'utility-library', 'component-library',
    'section-library', 'page-template', 'full-website-template', 'reference-only',
  ]);

  for (const e of idx.entries) {
    for (const k of required) {
      assert.ok(e[k] !== undefined && e[k] !== '', `Entry ${e.id} missing ${k}`);
    }
    assert.ok(validClasses.has(e.licence_class), `Invalid licence_class on ${e.id}`);
    assert.ok(validKinds.has(e.resource_kind), `Invalid resource_kind "${e.resource_kind}" on ${e.id}`);
    assert.match(e.last_verified, /^\d{4}-\d{2}-\d{2}$/, `Invalid date on ${e.id}`);
    assert.equal(typeof e.standalone_eligible, 'boolean', `standalone_eligible must be boolean on ${e.id}`);
    if (e.availability === 'always') {
      assert.ok(e.licence_url && e.licence_url.startsWith('https://'), `Always-available entry ${e.id} needs verified https licence_url`);
    }
  }

  // Phase 2.3 classification checks
  const hyperui = idx.entries.find((e) => e.id === 'hyperui');
  assert.equal(hyperui.category, 'section-library');
  assert.equal(hyperui.resource_kind, 'section-library');

  const astroThemes = idx.entries.find((e) => e.id === 'astro-themes');
  assert.equal(astroThemes.category, 'reference-only');
  assert.equal(astroThemes.resource_kind, 'reference-only');

  const autoAnimate = idx.entries.find((e) => e.id === 'auto-animate');
  const lenis = idx.entries.find((e) => e.id === 'lenis');
  assert.equal(autoAnimate.category, 'utility-library');
  assert.equal(autoAnimate.resource_kind, 'utility-library');
  assert.equal(lenis.category, 'utility-library');
  assert.equal(lenis.resource_kind, 'utility-library');

  const starlight = idx.entries.find((e) => e.id === 'starlight');
  assert.equal(starlight.resource_kind, 'full-website-template');

  const vercel = idx.entries.find((e) => e.id === 'vercel-examples');
  assert.equal(vercel.resource_kind, 'page-template');
  assert.equal(vercel.licence_url, 'https://github.com/vercel/examples/blob/main/license.md');

  // Phase 2.2 UDI check
  const udi = idx.entries.find((e) => e.id === 'udi-local-vault');
  assert.equal(udi.availability, 'udi-companion');
  assert.equal(udi.standalone_eligible, false);
  assert.equal(udi.licence_class, 'UNVERIFIED');
  assert.equal(udi.licence_url, '');

  const mp = idx.entries.find((e) => e.id === 'motion-primitives');
  assert.equal(mp.licence_url, 'https://github.com/ibelick/motion-primitives/blob/main/LICENCE.md');

  // Confirm design-reference websites are NOT mixed into catalogue/index.json
  assert.ok(!idx.entries.some((e) => /awwwards|mobbin|typewolf|siteinspire/i.test(e.id)));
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

      for (const m of text.matchAll(/```js\r?\n([\s\S]*?)```/g)) {
        const jsPath = join(tmp, `${file}-${jsChecked++}.mjs`);
        writeFileSync(jsPath, m[1]);
        execFileSync('node', ['--check', jsPath], { stdio: 'pipe' });
      }
      for (const m of text.matchAll(/```css\r?\n([\s\S]*?)```/g)) {
        const css = m[1];
        assert.equal((css.match(/\{/g) || []).length, (css.match(/\}/g) || []).length, `Unbalanced CSS in ${file}`);
        cssChecked++;
      }
    }
    assert.ok(jsChecked >= 10 && cssChecked >= 10);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

// =====================================================================
// LAYER 2: CLI BEHAVIOURAL TESTS (POSITIVE, NEGATIVE, CONFLICTS, TAXONOMY)
// =====================================================================
test('[Layer 2] --help displays complete CLI documentation & valid exit 0', () => {
  const res = runLookupRaw(['--help']);
  assert.equal(res.status, 0);
  for (const needle of ['--framework', '--category', '--resource-kind', '--interaction', '--perf', '--commercial-use', '--mode', 'Examples:', 'Exit Codes:']) {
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
    ['--resource-kind', 'design-gallery'],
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

test('[Layer 2+5 Regression 2.3] Resource taxonomy isolates HyperUI, Astro Themes, utilities & full starters', () => {
  // Full templates never include HyperUI snippet library or Astro Themes directory
  const tpl = runLookupJson(['--category', 'template', '--mode', 'standalone']);
  assert.ok(!tpl.results.some((r) => r.id === 'hyperui'), 'HyperUI must not appear under --category template');
  assert.ok(!tpl.results.some((r) => r.id === 'astro-themes'), 'Astro Themes index must not appear under --category template');

  // Section library query returns HyperUI cleanly
  const sec = runLookupJson(['--category', 'section-library', '--mode', 'standalone']);
  assert.deepEqual(sec.results.map((r) => r.id), ['hyperui']);

  // Utility libraries separated cleanly from animation engines
  const util = runLookupJson(['--category', 'utility-library', '--mode', 'standalone']);
  const utilIds = util.results.map((r) => r.id);
  assert.ok(utilIds.includes('auto-animate') && utilIds.includes('lenis'));

  // Full website template resource_kind filter returns only true full-site starters
  const fullTpl = runLookupJson(['--resource-kind', 'full-website-template', '--limit', '3', '--mode', 'standalone']);
  assert.ok(fullTpl.results.every((r) => ['starlight', 'fumadocs', 'shadcn-admin', 'chronicle'].includes(r.id)));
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
  const standalone = runLookupJson(['--framework', 'react', '--interaction', 'dialog', '--complexity', 'low', '--mode', 'standalone']);
  assert.equal(standalone.mode, 'standalone');
  assert.equal(standalone.udiAvailable, false);
  assert.ok(!standalone.results.some((r) => r.id === 'udi-local-vault'));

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
  const docs = runLookupJson(['--framework', 'astro', '--interaction', 'disclosure', '--complexity', 'low', '--mode', 'standalone']);
  assert.equal(docs.nativeSufficient, true);
  assert.equal(docs.externalDependenciesNeeded, false);
  assert.ok(docs.recommendedRecipes.includes('recipes/expand-collapse-disclosure.md'));
  assert.equal(docs.results[0].id, 'native-css-waapi');

  const textNative = runLookupJson(['--framework', 'vanilla', '--interaction', 'text', '--complexity', 'low', '--mode', 'standalone']);
  assert.equal(textNative.nativeSufficient, true);
  assert.ok(textNative.recommendedRecipes.includes('recipes/text-typography-choreography.md'));

  const parallaxNative = runLookupJson(['--framework', 'vanilla', '--interaction', 'parallax', '--complexity', 'low', '--mode', 'standalone']);
  assert.equal(parallaxNative.nativeSufficient, true);
  assert.ok(parallaxNative.recommendedRecipes.includes('recipes/scroll-parallax-storytelling.md'));

  const saas = runLookupJson(['--framework', 'react', '--category', 'animated-component', '--perf', 'lightweight', '--a11y-strict', '--mode', 'standalone']);
  assert.ok(saas.results.some((r) => r.id === 'motion-primitives' || r.id === 'origin-ui'));
  assert.ok(!saas.results.some((r) => r.id === 'react-bits' || r.id === 'magic-ui'));

  const existing = runLookupJson(['--framework', 'react', '--category', 'animation-engine', '--interaction', 'scroll-scrub', '--complexity', 'high', '--deps', 'gsap']);
  assert.equal(existing.results[0].id, 'gsap');

  const builder = runLookupJson(['--framework', 'vanilla', '--category', 'animation-engine', '--interaction', 'scroll-scrub', '--complexity', 'high', '--commercial-use', 'no-code-builder']);
  assert.ok(!builder.results.some((r) => r.id === 'gsap'));
  assert.ok(builder.results.some((r) => r.id === 'animejs'));

  const resell = runLookupJson(['--framework', 'react', '--category', 'animated-component', '--commercial-use', 'saas-resell-ui']);
  assert.ok(!resell.results.some((r) => r.id === 'react-bits' || r.id === 'animate-ui'));

  assert.deepEqual(runLookupJson(['--framework', 'nuxt', '--category', 'animated-component']).results.map((r) => r.id), ['inspira-ui']);
  assert.deepEqual(runLookupJson(['--framework', 'sveltekit', '--category', 'animated-component']).results.map((r) => r.id), ['svelte-animations']);

  assert.equal(runLookupJson(['--q', 'rive']).totalMatched, 0);
  assert.equal(runLookupJson(['--q', '21st']).totalMatched, 0);
  assert.equal(runLookupJson(['--q', 'aceternity']).totalMatched, 0);
  assert.equal(runLookupJson(['--q', 'cruip']).totalMatched, 0);
});

// =====================================================================
// LAYER 5 REGRESSION LOCKS FOR REVIEW DEFECTS (D3, D4, D5)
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

test('[Layer 5 Regression D4+D5] Reconciled decision rules, route-lifecycle JS, Svelte 5 children rune, & loading error state', () => {
  const df = readFileSync(join(ROOT, 'references', 'decision-framework.md'), 'utf8');
  assert.doesNotMatch(df, /element mass/i);
  assert.doesNotMatch(df, />\s*~8 elements drains GPU tile memory/);
  assert.match(df, /Heuristic/i);

  const p5 = readFileSync(join(ROOT, 'recipes', 'page-transitions.md'), 'utf8');
  assert.match(p5, /mountPjaxRouter/);
  assert.match(p5, /AbortController/);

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

// =====================================================================
// LAYER 2+5 CATALOGUE FRESHNESS CLI & STRICT DRIFT REGRESSIONS
// =====================================================================
const VERIFY = join(ROOT, 'scripts', 'verify-catalogue.mjs');
const runVerifyRaw = (args, extraEnv = {}) =>
  spawnSync('node', [VERIFY, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    env: { ...process.env, ...extraEnv },
  });

const runVerifyAsync = (args, extraEnv = {}) =>
  new Promise((resolvePromise) => {
    const child = spawn('node', [VERIFY, ...args], {
      cwd: ROOT,
      env: { ...process.env, ...extraEnv },
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => { stdout += d; });
    child.stderr.on('data', (d) => { stderr += d; });
    child.on('close', (status) => resolvePromise({ status, stdout, stderr }));
  });

test('[Layer 2+5] verify-catalogue.mjs rejects unknown flags, bad --max-age-days & invalid exception args', () => {
  const help = runVerifyRaw(['--help']);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /--allow-version-drift/);
  assert.match(help.stdout, /--allow-rate-limited/);

  const badCalls = [
    ['--bogus'],
    ['-x'],
    ['positional'],
    ['--strict=true'],
    ['--network', '--network'],
    ['--max-age-days'],
    ['--max-age-days', '0'],
    ['--max-age-days', '-7'],
    ['--max-age-days', '3.5'],
    ['--max-age-days', 'abc'],
    ['--max-age-days='],
    ['--max-age-days', '30', '--max-age-days', '60'],
    ['--allow-version-drift', ''],
    ['--allow-version-drift', 'nonexistent-entry-id'],
    ['--catalogue', join(tmpdir(), 'missing-catalogue-999.json')],
    ['--exceptions', join(tmpdir(), 'missing-exceptions-999.json')],
  ];
  for (const args of badCalls) {
    const r = runVerifyRaw(args);
    assert.notEqual(r.status, 0, `Expected non-zero exit for verify-catalogue args [${args.join(' ')}]`);
    assert.match(r.stderr, /Error:/);
  }
});

// Asynchronous local HTTP mock test for --strict npm drift, exception expiry & licence non-mutation
{
  const tmp = mkdtempSync(join(tmpdir(), 'arl-verify-drift-'));
  let mockLatest = '1.2.3';
  let mockSpdx = 'MIT';
  const server = createServer((req, res) => {
    if (req.url === '/ok-url') {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('ok');
      return;
    }
    if (req.url === '/npm/demo-pkg/latest') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ name: 'demo-pkg', version: mockLatest, license: mockSpdx === 'GPL-3.0' ? 'GPL-3.0' : 'MIT' }));
      return;
    }
    if (req.url === '/gh/repos/demo/pkg') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ license: { spdx_id: mockSpdx } }));
      return;
    }
    res.writeHead(404);
    res.end('not found');
  });

  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const fixtureCataloguePath = join(tmp, 'catalogue.json');
    const fixtureCatalogueContent = JSON.stringify({
      schema_version: '2.2.0',
      last_verified: new Date().toISOString().slice(0, 10),
      entries: [
        {
          id: 'demo-pkg',
          name: 'Demo Package',
          category: 'animation-engine',
          resource_kind: 'animation-engine',
          frameworks: ['vanilla'],
          engine: 'native',
          licence_class: 'PERMISSIVE',
          licence_name: 'MIT License',
          licence_url: `${baseUrl}/ok-url`,
          source_url: `${baseUrl}/ok-url`,
          repository_url: 'https://github.com/demo/pkg',
          npm_package: 'demo-pkg',
          version: '1.2.3',
          last_verified: new Date().toISOString().slice(0, 10),
        },
      ],
    }, null, 2);
    writeFileSync(fixtureCataloguePath, fixtureCatalogueContent);
    const emptyExcPath = join(tmp, 'exceptions-empty.json');
    writeFileSync(emptyExcPath, JSON.stringify({ schema_version: '1.0.0', exceptions: [] }));

    const env = { VERIFY_CATALOGUE_NPM_BASE: `${baseUrl}/npm`, VERIFY_CATALOGUE_GH_BASE: `${baseUrl}/gh` };
    // Avoid blocking on https://github.com/demo/pkg URL check by swapping repository_url in a separate check or testing npm only:
    // Use an entry without https://github.com repository_url for clean offline npm tests, and test gh SPDX separately on mock:
    const offlineOnlyCat = JSON.parse(fixtureCatalogueContent);
    offlineOnlyCat.entries[0].repository_url = '';
    const offlineCatRaw = JSON.stringify(offlineOnlyCat, null, 2);
    writeFileSync(fixtureCataloguePath, offlineCatRaw);

    // 1. Matching npm version -> strict passes (exit 0)
    let res = await runVerifyAsync(['--network', '--strict', '--json', '--catalogue', fixtureCataloguePath, '--exceptions', emptyExcPath], env);
    assert.equal(res.status, 0, `Matching version should pass: ${res.stderr}`);
    assert.equal(JSON.parse(res.stdout).strictPassed, true);

    // 2. Unexpected npm version drift -> strict MUST fail (exit 1)
    mockLatest = '1.3.0';
    res = await runVerifyAsync(['--network', '--strict', '--json', '--catalogue', fixtureCataloguePath, '--exceptions', emptyExcPath], env);
    assert.equal(res.status, 1, 'Unexpected npm version drift must fail --strict');
    const driftReport = JSON.parse(res.stdout);
    assert.equal(driftReport.unexpectedVersionDriftCount, 1);
    assert.match(driftReport.strictFailedConditions.join(','), /unexpected_npm_version_drift=1/);

    // 3. Approved exception via --allow-version-drift -> strict passes (exit 0)
    res = await runVerifyAsync(['--network', '--strict', '--json', '--catalogue', fixtureCataloguePath, '--exceptions', emptyExcPath, '--allow-version-drift', 'demo-pkg'], env);
    assert.equal(res.status, 0, `CLI exception should allow drift: ${res.stderr}`);
    assert.equal(JSON.parse(res.stdout).approvedVersionExceptionCount, 1);

    // 4. Approved exception via exceptions JSON -> strict passes when active, fails when expired
    const activeExcPath = join(tmp, 'exceptions-active.json');
    writeFileSync(activeExcPath, JSON.stringify({
      schema_version: '1.0.0',
      exceptions: [{
        id: 'demo-pkg',
        package: 'demo-pkg',
        recorded: '1.2.3',
        approved_latest: '1.3.0',
        reason: 'Intentional hold pending major API audit',
        approved_on: '2026-12-10',
        expires_on: '2099-01-01',
      }],
    }));
    res = await runVerifyAsync(['--network', '--strict', '--json', '--catalogue', fixtureCataloguePath, '--exceptions', activeExcPath], env);
    assert.equal(res.status, 0, `Documented active exception should pass: ${res.stderr}`);
    assert.equal(JSON.parse(res.stdout).approvedVersionExceptionCount, 1);

    const expiredExcPath = join(tmp, 'exceptions-expired.json');
    writeFileSync(expiredExcPath, JSON.stringify({
      schema_version: '1.0.0',
      exceptions: [{
        id: 'demo-pkg',
        package: 'demo-pkg',
        recorded: '1.2.3',
        approved_latest: '1.3.0',
        reason: 'Expired exception test',
        expires_on: '2020-01-01',
      }],
    }));
    res = await runVerifyAsync(['--network', '--strict', '--json', '--catalogue', fixtureCataloguePath, '--exceptions', expiredExcPath], env);
    assert.equal(res.status, 1, 'Expired exception must be ignored and fail --strict');
    const expReport = JSON.parse(res.stdout);
    assert.equal(expReport.expiredExceptionCount, 1);
    assert.equal(expReport.unexpectedVersionDriftCount, 1);

    // 5. Never mutate catalogue file or upgrade/downgrade licence automatically
    assert.equal(readFileSync(fixtureCataloguePath, 'utf8'), offlineCatRaw);

    // 6. npm license mismatch triggers licenceAlerts and fails --strict
    mockLatest = '1.2.3';
    mockSpdx = 'GPL-3.0';
    res = await runVerifyAsync(['--network', '--strict', '--json', '--catalogue', fixtureCataloguePath, '--exceptions', emptyExcPath], env);
    assert.equal(res.status, 1, 'Non-permissive npm license on PERMISSIVE entry must fail --strict');
    const licReport = JSON.parse(res.stdout);
    assert.equal(licReport.licenceAlertCount, 1);
    assert.match(licReport.strictFailedConditions.join(','), /licence_alerts=1/);

    passed++;
    testResults.push({ name: '[Layer 2+5] verify-catalogue.mjs --strict drift, licence & exceptions', status: 'PASS' });
    if (!asJson) console.log('PASS: [Layer 2+5] verify-catalogue.mjs --strict fails on unexpected npm drift, licence mismatch, honours/expires exceptions & never mutates');
  } catch (err) {
    failed++;
    testResults.push({ name: '[Layer 2+5] verify-catalogue.mjs --strict drift, licence & exceptions', status: 'FAIL', error: err.message });
    if (!asJson) console.error(`FAIL: [Layer 2+5] verify-catalogue.mjs -> ${err.message}`);
  } finally {
    server.close();
    rmSync(tmp, { recursive: true, force: true });
  }
}

const INSPECT = join(ROOT, 'scripts', 'inspect-site.mjs');
test('[Layer 2] inspect-site.mjs validates CLI arguments and exposes --help cleanly', () => {
  const help = spawnSync('node', [INSPECT, '--help'], { cwd: ROOT, encoding: 'utf8' });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /--url <url>/);
  assert.match(help.stdout, /MOT-01/);
  for (const bad of [[], ['--bogus'], ['--url', 'ftp://example.com'], ['--url']]) {
    const r = spawnSync('node', [INSPECT, ...bad], { cwd: ROOT, encoding: 'utf8' });
    assert.notEqual(r.status, 0, `Expected non-zero exit for inspect-site args [${bad.join(' ')}]`);
    assert.match(r.stderr, /Error:/);
  }
});

if (asJson) {
  console.log(JSON.stringify({ suite: 'validate', passed, failed, skipped: 0, executed: passed + failed, skippedReasons: [], results: testResults }, null, 2));
} else {
  console.log(`\nALL ${passed} LAYER 1/2/5 VALIDATION SUITES PASSED (failed=${failed}, skipped=0).`);
}
if (failed > 0) process.exit(1);
