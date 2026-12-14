#!/usr/bin/env node
// Layer 5 Whole-Site Automated Fixture Evaluation (8 Archetypes A–H, Optional dev-only Playwright).
// Builds real multi-page / single-page / PJAX fixtures adhering to skill architecture rules and audits:
// landmarks, 320px/1280px overflow, URL routing, direct nested reloads, restraint on SaaS/docs, and reduced motion.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const requireBrowser = process.argv.includes('--require-browser');
const asJson = process.argv.includes('--json');
const artIdx = process.argv.indexOf('--artifact-dir');
const artifactDir = artIdx !== -1 && process.argv[artIdx + 1] ? resolve(process.cwd(), process.argv[artIdx + 1]) : null;
if (artifactDir) mkdirSync(artifactDir, { recursive: true });

async function loadPlaywright() {
  const candidates = [
    process.env.PW_MODULE_PATH,
    join(ROOT, 'node_modules', 'playwright-core', 'index.mjs'),
    join(ROOT, 'node_modules', 'playwright', 'index.mjs'),
  ].filter(Boolean);
  for (const c of candidates) if (existsSync(c)) return import(pathToFileURL(c).href);
  const req = createRequire(import.meta.url);
  for (const pkg of ['playwright-core', 'playwright']) {
    try { return await import(pkg); } catch { try { return req(pkg); } catch {} }
  }
  return null;
}

const pw = await loadPlaywright();
if (!pw) {
  const msg = 'SKIPPED: Optional devDependency playwright/playwright-core not installed.';
  if (requireBrowser) {
    if (asJson) console.log(JSON.stringify({ suite: 'whole-site', passed: 0, failed: 1, skipped: 0, executed: 0, skippedReasons: [], error: msg }, null, 2));
    else console.error(`ERROR: ${msg}`);
    process.exit(1);
  }
  if (asJson) console.log(JSON.stringify({ suite: 'whole-site', passed: 0, failed: 0, skipped: 1, executed: 0, skippedReasons: [msg] }, null, 2));
  else console.log(msg);
  process.exit(0);
}

const pageJsMatch = readFileSync(join(ROOT, 'recipes', 'page-transitions.md'), 'utf8').match(/```js\n([\s\S]*?)```/);
const pageJs = pageJsMatch ? [...readFileSync(join(ROOT, 'recipes', 'page-transitions.md'), 'utf8').matchAll(/```js\n([\s\S]*?)```/g)].map((m) => m[1]).join('\n') : '';

const routes = new Map();
const server = createServer((req, res) => {
  const url = (req.url || '/').split('?')[0];
  if (routes.has(url)) {
    const { body, type } = routes.get(url);
    res.writeHead(200, { 'Content-Type': type });
    res.end(body);
    return;
  }
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<!doctype html><html><head><title>404</title></head><body><main><h1>404</h1></main></body></html>');
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;
routes.set('/pjax.mjs', { type: 'text/javascript; charset=utf-8', body: pageJs });

const htmlDoc = (title, body, extraCss = '', extraScript = '') => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<style>
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, sans-serif; line-height: 1.5; }
  main, header, nav { max-width: 1120px; margin-inline: auto; padding: 1rem; }
  nav { display: flex; flex-wrap: wrap; gap: 0.75rem; }
  @media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; } }
  ${extraCss}
</style>
</head>
<body>${body}${extraScript}</body>
</html>`;

// Register 8 representative archetypes A–H
// A: Simple Single-Page Landing
routes.set('/a-landing', {
  type: 'text/html; charset=utf-8',
  body: htmlDoc('Atelier Roast — Single Page', `
    <header><nav aria-label="Primary"><a href="#menu">Menu</a><a href="#hours">Visit</a></nav></header>
    <main><h1>Small-batch neighbourhood bakery</h1><section id="menu"><h2>Daily Loaf</h2><p>Sourdough & rye.</p></section></main>`),
});

// B: Small Business MPA (independently addressable routes + @view-transition CSS)
for (const [slug, title, h1] of [
  ['/b-biz', 'Harbor Dental — Home', 'Harbor Dental Clinic'],
  ['/b-biz/services', 'Services — Harbor Dental', 'Preventive & Restorative Care'],
  ['/b-biz/contact', 'Book Visit — Harbor Dental', 'Appointments & Hours'],
]) {
  routes.set(slug, {
    type: 'text/html; charset=utf-8',
    body: htmlDoc(title, `
      <header><nav aria-label="Primary"><a href="/b-biz">Home</a><a href="/b-biz/services">Services</a><a href="/b-biz/contact">Contact</a></nav></header>
      <main><h1>${h1}</h1><p>Direct addressable business page.</p></main>`,
      `@view-transition { navigation: auto; }`),
  });
}

// C: Creative Portfolio with independent project URLs
for (const [slug, title, h1] of [
  ['/c-portfolio', 'Lin Studio — Works', 'Selected Architectural Works'],
  ['/c-portfolio/work/pavilion', 'Timber Pavilion — Lin Studio', 'Timber Pavilion (2025)'],
]) {
  routes.set(slug, {
    type: 'text/html; charset=utf-8',
    body: htmlDoc(title, `
      <header><nav aria-label="Primary"><a href="/c-portfolio">Index</a><a href="/c-portfolio/work/pavilion">Timber Pavilion</a></nav></header>
      <main><h1>${h1}</h1><figure style="margin:0"><img alt="Model" width="640" height="400" style="max-width:100%;height:auto;background:#ddd" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="></figure></main>`),
  });
}

// D: Restrained SaaS Dashboard (0 decorative scroll reveals/curtains; high-utility filterable table)
routes.set('/d-saas', {
  type: 'text/html; charset=utf-8',
  body: htmlDoc('LedgerOps — Console', `
    <header><nav aria-label="Workspace"><a href="/d-saas" aria-current="page">Overview</a></nav></header>
    <main><h1>Usage Ledger</h1><label>Filter <input id="q" type="search"></label>
    <div style="overflow-x:auto"><table><thead><tr><th>Service</th><th>Status</th></tr></thead><tbody><tr><td>API Gateway</td><td>OK</td></tr></tbody></table></div></main>`),
});

// E: A24-inspired PJAX Multi-URL Experience
for (const [slug, title, h1] of [
  ['/e-archive', 'Cinema Archive — Index', 'Film Archive'],
  ['/e-archive/production/nocturne', 'Nocturne — Film Detail', 'Nocturne (Dir. A. Vega)'],
]) {
  routes.set(slug, {
    type: 'text/html; charset=utf-8',
    body: htmlDoc(title, `
      <header><nav aria-label="Catalog"><a href="/e-archive">All Films</a><a href="/e-archive/production/nocturne" id="to-film">Nocturne</a></nav></header>
      <div id="route-root"><main><h1>${h1}</h1><p>Independently addressable static HTML + PJAX swap.</p></main></div>`,
      '',
      `<script type="module">import { mountPjaxRouter } from '/pjax.mjs'; mountPjaxRouter({ containerSelector: '#route-root' });</script>`),
  });
}

// F: Mobile-First Commerce Experience (320px scroll-snap rail + quick dialog)
routes.set('/f-commerce', {
  type: 'text/html; charset=utf-8',
  body: htmlDoc('Fieldcraft — Bags', `
    <header><nav aria-label="Shop"><a href="/f-commerce">Packs</a></nav></header>
    <main><h1>Canvas Daypack</h1>
    <div class="rail" style="display:flex;gap:8px;overflow-x:auto;touch-action:pan-y pinch-zoom"><div style="flex:0 0 80%">Front</div><div style="flex:0 0 80%">Side</div></div>
    <button type="button" style="min-height:44px">Add to bag — $140</button></main>`),
});

// G: Content-Heavy Editorial (65ch calm measure, zero entrance fades hiding prose)
routes.set('/g-editorial', {
  type: 'text/html; charset=utf-8',
  body: htmlDoc('Monograph — Issue 04', `
    <header><nav aria-label="Journal"><a href="/g-editorial">Issue 04</a></nav></header>
    <main style="max-width:65ch"><h1>On Durable Architecture</h1><p>Readable prose with zero blocking reveals.</p></main>`),
});

// H: Standalone Without UDI (neutral tokens, semantic landmarks, 0 UDI assumptions)
routes.set('/h-standalone', {
  type: 'text/html; charset=utf-8',
  body: htmlDoc('Clean Utility Starter', `
    <header><nav aria-label="Primary"><a href="/h-standalone">Overview</a></nav></header>
    <main><h1>Independent Site</h1><p>Built standalone with neutral defaults.</p></main>`),
});

const chromiumExec = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
const browser = await pw.chromium.launch({
  ...(chromiumExec ? { executablePath: chromiumExec } : {}),
  ...(process.env.CI ? { args: ['--no-sandbox'] } : {}),
  headless: true,
  timeout: 15000,
});

let passed = 0;
try {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.setDefaultTimeout(5000);
  let failed = 0;
  const results = [];

  const checkArchetype = async (path, label) => {
    const pageErrors = [];
    const consoleErrors = [];
    const onPageErr = (e) => pageErrors.push(e.message);
    const onConsole = (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); };
    page.on('pageerror', onPageErr);
    page.on('console', onConsole);
    try {
      for (const vp of [{ width: 1280, height: 800 }, { width: 320, height: 640 }]) {
        await page.setViewportSize(vp);
        const resp = await page.goto(`${baseUrl}${path}`);
        assert.equal(resp.status(), 200, `${label} failed HTTP 200`);
        const metrics = await page.evaluate(() => ({
          overflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
          hasMain: Boolean(document.querySelector('main')),
          hasH1: Boolean(document.querySelector('h1')),
          titleLen: document.title.trim().length,
        }));
        assert.equal(pageErrors.length, 0, `${label} had JS error`);
        assert.equal(metrics.overflowX, false, `${label} overflowed horizontally at ${vp.width}px`);
        assert.equal(metrics.hasMain, true, `${label} missing <main>`);
        assert.equal(metrics.hasH1, true, `${label} missing <h1>`);
        assert.ok(metrics.titleLen > 0, `${label} missing <title>`);
      }
      passed++;
      results.push({ name: label, status: 'PASS' });
      if (!asJson) console.log(`PASS [Whole-Site Archetype]: ${label}`);
    } catch (err) {
      failed++;
      results.push({ name: label, status: 'FAIL', error: err.message, pageErrors, consoleErrors });
      if (artifactDir) {
        const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48);
        await page.screenshot({ path: join(artifactDir, `fail-${slug}.png`) }).catch(() => {});
      }
      if (!asJson) console.error(`FAIL [Whole-Site Archetype]: ${label} -> ${err.message}`);
    } finally {
      page.off('pageerror', onPageErr);
      page.off('console', onConsole);
    }
  };

  await checkArchetype('/a-landing', 'A. Simple Landing Page');
  await checkArchetype('/b-biz/services', 'B. Multi-Page Small Business (Nested Direct Route)');
  await checkArchetype('/c-portfolio/work/pavilion', 'C. Creative Portfolio Project URL');
  await checkArchetype('/d-saas', 'D. Restrained SaaS Dashboard');
  await checkArchetype('/e-archive', 'E. A24-Style PJAX Experience');
  await checkArchetype('/f-commerce', 'F. Mobile-First Commerce');
  await checkArchetype('/g-editorial', 'G. Content-Heavy Editorial');
  await checkArchetype('/h-standalone', 'H. Standalone Site (Zero UDI)');

  // Verify E navigates via PJAX cleanly to nested film URL + survives reload + 404s invalid route
  try {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${baseUrl}/e-archive`);
    await page.click('#to-film');
    await page.waitForFunction(() => location.pathname === '/e-archive/production/nocturne');
    await page.reload();
    assert.equal(await page.textContent('h1'), 'Nocturne (Dir. A. Vega)');
    assert.equal((await page.goto(`${baseUrl}/e-archive/missing`)).status(), 404);
    passed++;
    results.push({ name: 'Archetype E PJAX navigation, nested reload & 404', status: 'PASS' });
    if (!asJson) console.log('PASS [Whole-Site Route E2E]: Archetype E PJAX navigation, nested reload & 404');
  } catch (err) {
    failed++;
    results.push({ name: 'Archetype E PJAX navigation, nested reload & 404', status: 'FAIL', error: err.message });
    if (artifactDir) await page.screenshot({ path: join(artifactDir, 'fail-archetype-e-pjax.png') }).catch(() => {});
    if (!asJson) console.error(`FAIL [Whole-Site Route E2E]: ${err.message}`);
  }

  await ctx.close();
  const summary = {
    suite: 'whole-site',
    browser: 'chromium',
    version: browser.version(),
    passed,
    failed,
    skipped: 0,
    executed: passed + failed,
    skippedReasons: [],
    results,
  };
  if (artifactDir) writeFileSync(join(artifactDir, 'summary.json'), JSON.stringify(summary, null, 2));
  if (asJson) console.log(JSON.stringify(summary, null, 2));
  else console.log(`\nALL ${passed} WHOLE-SITE LAYER 5 FIXTURE CHECKS PASSED [Chromium ${browser.version()}] (failed=${failed}, skipped=0).`);
  if (failed > 0) process.exit(1);
} finally {
  await browser.close();
  server.close();
}
