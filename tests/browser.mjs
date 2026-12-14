#!/usr/bin/env node
// Layer 3 & Layer 4 Real DOM + Browser Execution Tests (Optional dev-only Playwright).
// Extracts the actual HTML, CSS, and ESM JS blocks from recipes/*.md and verifies real DOM state,
// focus management, reduced motion, cleanup, rapid interruptions, pointer/touch safety, and View Transitions.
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

const VALID_BROWSERS = new Set(['chromium', 'firefox', 'webkit']);
let targetBrowser = (process.env.ARL_BROWSER || 'chromium').toLowerCase();
const browserFlagIdx = process.argv.indexOf('--browser');
if (browserFlagIdx !== -1) {
  const val = (process.argv[browserFlagIdx + 1] || '').toLowerCase();
  if (!VALID_BROWSERS.has(val)) {
    console.error(`Error: Invalid --browser "${process.argv[browserFlagIdx + 1] || ''}". Valid values: chromium, firefox, webkit.`);
    process.exit(1);
  }
  targetBrowser = val;
}
if (!VALID_BROWSERS.has(targetBrowser)) {
  console.error(`Error: Invalid ARL_BROWSER "${targetBrowser}". Valid values: chromium, firefox, webkit.`);
  process.exit(1);
}

// Locate optional playwright / playwright-core without forcing runtime deps on skill users
async function loadPlaywright() {
  const candidates = [
    process.env.PW_MODULE_PATH,
    join(ROOT, 'node_modules', 'playwright-core', 'index.mjs'),
    join(ROOT, 'node_modules', 'playwright', 'index.mjs'),
  ].filter(Boolean);

  for (const c of candidates) {
    if (existsSync(c)) {
      return import(pathToFileURL(c).href);
    }
  }
  const req = createRequire(import.meta.url);
  for (const pkg of ['playwright-core', 'playwright']) {
    try {
      return await import(pkg);
    } catch {
      try {
        return req(pkg);
      } catch {
        // continue
      }
    }
  }
  return null;
}

const pw = await loadPlaywright();
if (!pw) {
  const msg = 'SKIPPED: Optional devDependency playwright/playwright-core not installed. Core skill remains 100% usable without it.';
  if (requireBrowser) {
    if (asJson) console.log(JSON.stringify({ suite: 'browser', browser: targetBrowser, passed: 0, failed: 1, skipped: 0, executed: 0, skippedReasons: [], error: msg }, null, 2));
    else console.error(`ERROR: ${msg}`);
    process.exit(1);
  }
  if (asJson) console.log(JSON.stringify({ suite: 'browser', browser: targetBrowser, passed: 0, failed: 0, skipped: 1, executed: 0, skippedReasons: [msg] }, null, 2));
  else console.log(msg);
  process.exit(0);
}

function extractRecipe(filename) {
  const md = readFileSync(join(ROOT, 'recipes', filename), 'utf8');
  const pull = (lang) =>
    [...md.matchAll(new RegExp('```' + lang + '\\r?\\n([\\s\\S]*?)```', 'g'))].map((m) => m[1]);
  return {
    html: pull('html').join('\n'),
    css: pull('css').join('\n'),
    js: pull('js').join('\n'),
  };
}

// Local in-memory HTTP server supporting custom status & delay for PJAX/nested-URL/404 browser tests
const routes = new Map();
const server = createServer((req, res) => {
  const url = (req.url || '/').split('?')[0];
  if (routes.has(url)) {
    const entry = routes.get(url);
    const delayMs = entry.delayMs || 0;
    const status = entry.status || 200;
    const send = () => {
      res.writeHead(status, { 'Content-Type': entry.type });
      res.end(entry.body);
    };
    if (delayMs > 0) setTimeout(send, delayMs);
    else send();
    return;
  }
  res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end('<!doctype html><html><head><title>404 Not Found</title></head><body><h1>404 Not Found</h1></body></html>');
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const { port } = server.address();
const baseUrl = `http://127.0.0.1:${port}`;

const servePage = (path, html, css, jsModule = '', { title = 'Test', headExtra = '', status = 200, delayMs = 0 } = {}) => {
  if (jsModule) routes.set(path + '.mjs', { type: 'text/javascript; charset=utf-8', body: jsModule });
  const doc = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${title}</title>
${headExtra}
<style>${css}</style>
</head>
<body>${html}</body>
</html>`;
  routes.set(path, { type: 'text/html; charset=utf-8', body: doc, status, delayMs });
  return `${baseUrl}${path}`;
};

const chromiumExec =
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
  (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);

const launchBrowser = async (engineName) => {
  try {
    if (engineName === 'chromium') {
      return await pw.chromium.launch({
        ...(chromiumExec ? { executablePath: chromiumExec } : {}),
        ...(process.env.CI ? { args: ['--no-sandbox'] } : {}),
        headless: true,
        timeout: 15000,
      });
    }
    const exe = pw[engineName]?.executablePath?.();
    if (!exe || !existsSync(exe)) {
      return { unavailable: true, reason: `Binary not installed (${exe || 'none'})` };
    }
    return await pw[engineName].launch({ headless: true, timeout: 8000 });
  } catch (err) {
    return { unavailable: true, reason: err.message.split('\n')[0] };
  }
};

const browserStatus = {};
let passed = 0;
let failed = 0;
const testResults = [];

try {
  const browser = await launchBrowser(targetBrowser);
  if (browser.unavailable) {
    if (requireBrowser) {
      const msg = `Requested browser "${targetBrowser}" unavailable: ${browser.reason}`;
      if (asJson) console.log(JSON.stringify({ suite: 'browser', browser: targetBrowser, passed: 0, failed: 1, skipped: 0, executed: 0, skippedReasons: [], error: msg }, null, 2));
      throw new Error(msg);
    }
    const skipMsg = `SKIPPED: Requested browser "${targetBrowser}" unavailable (${browser.reason}).`;
    if (asJson) console.log(JSON.stringify({ suite: 'browser', browser: targetBrowser, passed: 0, failed: 0, skipped: 1, executed: 0, skippedReasons: [skipMsg] }, null, 2));
    else console.log(skipMsg);
    server.close();
    process.exit(0);
  }
  browserStatus[targetBrowser] = browser.version();

  // Probe sibling engines explicitly so coverage is never overstated
  for (const alt of ['chromium', 'firefox', 'webkit']) {
    if (alt === targetBrowser) continue;
    const probe = await launchBrowser(alt);
    if (probe.unavailable) {
      browserStatus[alt] = `UNAVAILABLE (${probe.reason})`;
    } else {
      browserStatus[alt] = probe.version();
      await probe.close();
    }
  }

  const runTest = async (name, fn, contextOpts = {}) => {
    const ctx = await browser.newContext(contextOpts);
    const page = await ctx.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    const consoleErrors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
    try {
      await fn(page, ctx);
      assert.deepEqual(errors, [], `Uncaught page errors in "${name}": ${errors.join('; ')}`);
      passed++;
      testResults.push({ name, status: 'PASS' });
      if (!asJson) console.log(`PASS [${targetBrowser} ${browserStatus[targetBrowser]}]: ${name}`);
    } catch (err) {
      failed++;
      testResults.push({ name, status: 'FAIL', error: err.message, pageErrors: errors, consoleErrors });
      if (artifactDir) {
        const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48);
        await page.screenshot({ path: join(artifactDir, `fail-${slug}.png`) }).catch(() => {});
      }
      if (!asJson) console.error(`FAIL [${targetBrowser}]: ${name} -> ${err.message}`);
    } finally {
      await ctx.close();
    }
  };

  // Probe live Web Platform API support & document exact fallbacks in targetBrowser
  await runTest('Platform capability probe & graceful fallback verification', async (page) => {
    await page.setContent('<!doctype html><html><body><div id="p" popover="auto">Pop</div><dialog id="d"><p>Modal</p></dialog></body></html>');
    const caps = await page.evaluate(() => ({
      startViewTransition: typeof document.startViewTransition === 'function',
      popoverApi: typeof HTMLElement.prototype.showPopover === 'function',
      dialogModal: typeof HTMLDialogElement.prototype.showModal === 'function',
      anchorPositioning: CSS.supports('anchor-name', '--a'),
      interpolateSize: CSS.supports('interpolate-size', 'allow-keywords'),
      scrollTimeline: CSS.supports('animation-timeline', 'scroll()'),
      overflowClip: CSS.supports('overflow', 'clip'),
    }));
    assert.equal(caps.dialogModal, true, 'Expected <dialog>.showModal() support');
    assert.equal(caps.overflowClip, true, 'Expected overflow: clip support');
    browserStatus.capabilities = caps;
  });

  // T1: Recipe 01 Scroll Reveal + Batch Cap + Dynamic Refresh + Fail-Open + Reduced Motion
  const r1 = extractRecipe('staggered-scroll-reveals.md');
  const url1 = servePage(
    '/r1',
    `<div style="height:1400px">Top</div>
     <ul class="card-grid" data-reveal-group>${Array.from({ length: 8 }, (_, i) => `<li data-reveal>Item ${i}</li>`).join('')}</ul>
     <div style="height:800px">Bottom</div>`,
    `${r1.css}\n.card-grid{display:grid;gap:12px}`,
    r1.js
  );

  await runTest('Recipe 01: Scroll reveals cap stagger <=225ms, refresh() dynamic nodes, fail-open & cleanup', async (page) => {
    await page.goto(url1);
    const initialOp = await page.evaluate(async () => {
      const mod = await import('/r1.mjs');
      window.__cleanup = mod.mountBatchReveals(document, { failOpenMs: 600 });
      return getComputedStyle(document.querySelector('[data-reveal]')).opacity;
    });
    assert.equal(initialOp, '0');
    await page.evaluate(() => window.scrollTo(0, 1350));
    await page.waitForFunction(() => document.querySelectorAll('[data-reveal].is-visible').length === 8);
    const maxDelay = await page.evaluate(() => {
      const delays = [...document.querySelectorAll('[data-reveal]')].map((el) => parseInt(el.style.getPropertyValue('--reveal-delay') || '0', 10));
      return Math.max(...delays);
    });
    assert.ok(maxDelay <= 225, `Expected capped delay <=225ms, got ${maxDelay}`);

    // Dynamic node inserted far below fold must stay hidden past failOpenMs until scrolled near viewport
    await page.evaluate(() => {
      const li = document.createElement('li');
      li.id = 'dyn-reveal';
      li.setAttribute('data-reveal', '');
      li.textContent = 'Dynamic Item';
      li.style.marginTop = '3000px';
      document.querySelector('.card-grid').appendChild(li);
      window.__cleanup.refresh();
    });
    await page.waitForTimeout(750);
    const offscreenStillHidden = await page.evaluate(() => ({
      hasClass: document.getElementById('dyn-reveal')?.classList.contains('is-visible'),
      opacity: getComputedStyle(document.getElementById('dyn-reveal')).opacity,
    }));
    assert.equal(offscreenStillHidden.hasClass, false, 'Off-screen reveal must NOT prematurely fire via global timer');
    assert.equal(offscreenStillHidden.opacity, '0', 'Off-screen reveal must stay opacity 0 until scrolled');

    // Scrolling to dynamic node triggers reveal cleanly
    await page.evaluate(() => document.getElementById('dyn-reveal').scrollIntoView({ behavior: 'auto', block: 'center' }));
    await page.waitForFunction(() => document.getElementById('dyn-reveal')?.classList.contains('is-visible'), { timeout: 2000 });
    await page.evaluate(() => window.__cleanup());
  });

  await runTest('Recipe 01: prefers-reduced-motion keeps reveals immediately visible', async (page) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(url1);
    const op = await page.evaluate(async () => {
      const mod = await import('/r1.mjs');
      mod.mountBatchReveals(document);
      return getComputedStyle(document.querySelector('[data-reveal]')).opacity;
    });
    assert.equal(op, '1');
  });

  // T2: Recipe 02 Modal <dialog> + .dialog-surface safety + Escape focus restore + Popover + cleanup
  const r2 = extractRecipe('modal-dialog-popover-transitions.md');
  const url2 = servePage('/r2', r2.html, `${r2.css}\n.dialog-surface{min-width:260px;background:#fff}`, r2.js);

  await runTest('Recipe 02: <dialog> top layer, inner surface click safety, Escape focus restore & [popover]', async (page) => {
    await page.goto(url2);
    await page.evaluate(async () => {
      const { mountPanelDialog } = await import('/r2.mjs');
      window.__cleanupDialog = mountPanelDialog(
        document.getElementById('open-sheet'),
        document.getElementById('detail-dialog'),
        document.getElementById('close-sheet')
      );
    });

    await page.click('#open-sheet');
    assert.equal(await page.evaluate(() => document.getElementById('detail-dialog').matches('dialog[open]:modal')), true);

    // Regression: clicking .dialog-surface must NOT close modal
    await page.click('.dialog-surface', { position: { x: 10, y: 10 } });
    assert.equal(await page.evaluate(() => document.getElementById('detail-dialog').open), true);

    // Clicking backdrop coordinates (1, 1) outside centered dialog box closes modal
    await page.mouse.click(2, 2);
    await page.waitForFunction(() => !document.getElementById('detail-dialog').open);

    // Open again & Escape restores focus cleanly to #open-sheet
    await page.click('#open-sheet');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.getElementById('detail-dialog').open);
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'open-sheet');

    // Declarative popover
    await page.click('[popovertarget="quick-popover"]');
    assert.equal(await page.evaluate(() => document.getElementById('quick-popover').matches(':popover-open')), true);
    await page.mouse.click(2, 2);
    assert.equal(await page.evaluate(() => document.getElementById('quick-popover').matches(':popover-open')), false);

    // Cleanup removes click handler
    await page.evaluate(() => window.__cleanupDialog());
    await page.click('#open-sheet');
    assert.equal(await page.evaluate(() => document.getElementById('detail-dialog').open), false);
  });

  // T3: Recipe 03 Disclosure & Grid 0fr -> 1fr delayed visibility
  const r3 = extractRecipe('expand-collapse-disclosure.md');
  const url3 = servePage(
    '/r3',
    `${r3.html}
     <button id="grid-btn" type="button" aria-expanded="false">Toggle</button>
     <div id="grid-panel" class="grid-collapse" data-open="false"><div class="grid-collapse-inner"><p>Panel Body</p></div></div>`,
    r3.css
  );
  await runTest('Recipe 03: Native <details> keyboard toggle + Grid 0fr visibility behavior', async (page) => {
    await page.goto(url3);
    await page.focus('summary');
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.querySelector('details').open), true);

    const closedVis = await page.evaluate(() => getComputedStyle(document.querySelector('.grid-collapse-inner')).visibility);
    assert.equal(closedVis, 'hidden');

    await page.evaluate(() => {
      document.getElementById('grid-panel').dataset.open = 'true';
    });
    await page.waitForFunction(() => parseFloat(getComputedStyle(document.getElementById('grid-panel')).height) > 5);
    const openVis = await page.evaluate(() => getComputedStyle(document.querySelector('.grid-collapse-inner')).visibility);
    assert.equal(openVis, 'visible');
  });

  // T4: Recipe 04 FLIP rapid interruptible reorder + reduced-motion zero-WAAPI
  const r4 = extractRecipe('layout-list-reordering.md');
  const url4 = servePage(
    '/r4',
    `<ul id="list" style="display:flex;gap:8px;list-style:none;padding:0">
      <li id="a">A</li><li id="b">B</li><li id="c">C</li><li id="d">D</li>
    </ul>`,
    'li{padding:8px 12px;border:1px solid #333}',
    r4.js
  );
  await runTest('Recipe 04: FLIP reorder handles rapid back-to-back calls without stacked running anims', async (page) => {
    await page.goto(url4);
    const res = await page.evaluate(async () => {
      const { reorderWithFlip } = await import('/r4.mjs');
      const list = document.getElementById('list');
      const reverse = () => [...list.children].reverse().forEach((n) => list.appendChild(n));
      reorderWithFlip(list, reverse);
      const firstCount = document.getElementById('a').getAnimations().length;
      const firstAnim = document.getElementById('a').getAnimations()[0];
      // Advance ~40ms mid-flight, then sort to a distinct order so dx != 0
      await new Promise((r) => setTimeout(r, 40));
      const rotate = () => list.appendChild(list.firstElementChild);
      reorderWithFlip(list, rotate);
      const afterSecondCancelState = firstAnim ? firstAnim.playState : 'none';
      const activeCount = document.getElementById('a').getAnimations().length;
      return { firstCount, afterSecondCancelState, activeCount };
    });
    assert.ok(res.firstCount >= 1);
    assert.notEqual(res.afterSecondCancelState, 'running');
    assert.equal(res.activeCount, 1);
  });

  // T5 & T6: Recipe 05 & 06 View Transitions + rapid interrupt + fallback + cleanup
  const r5 = extractRecipe('page-transitions.md');
  const r6 = extractRecipe('shared-element-transitions.md');
  const url56 = servePage(
    '/r56',
    `<div id="route">Home</div>
     <div id="grid"><img id="thumb" width="80" height="60" style="display:block;background:#ccc"></div>
     <div id="detail" hidden><img id="hero" width="240" height="180" style="display:block;background:#ccc"></div>`,
    `${r5.css}\n${r6.css}`,
    `${r5.js}\n${r6.js}`
  );
  await runTest('Recipe 05 & 06: View Transition shared morph cleans up viewTransitionName on rapid clicks & fallback', async (page) => {
    await page.goto(url56);
    const res = await page.evaluate(async () => {
      const { navigateWithTransition, runSharedElementMorph } = await import('/r56.mjs');
      await navigateWithTransition(() => { document.getElementById('route').textContent = 'About'; });
      // Rapid back-to-back open & close calls
      const p1 = runSharedElementMorph(
        () => document.getElementById('thumb'),
        () => { document.getElementById('grid').hidden = true; document.getElementById('detail').hidden = false; return document.getElementById('hero'); }
      );
      const p2 = runSharedElementMorph(
        () => document.getElementById('hero'),
        () => { document.getElementById('detail').hidden = true; document.getElementById('grid').hidden = false; return document.getElementById('thumb'); }
      );
      await Promise.all([p1, p2]);
      const thumbVtn = document.getElementById('thumb').style.viewTransitionName;
      const heroVtn = document.getElementById('hero').style.viewTransitionName;
      // Verify fallback path when startViewTransition is absent
      delete document.startViewTransition;
      await navigateWithTransition(() => { document.getElementById('route').textContent = 'Fallback'; });
      return { thumbVtn, heroVtn, route: document.getElementById('route').textContent };
    });
    assert.equal(res.thumbVtn, '');
    assert.equal(res.heroVtn, '');
    assert.equal(res.route, 'Fallback');
  });

  // T7 & T8: Recipe 07 scroll/overflow:clip + Recipe 08 sticky sentinel, drawer & teardown
  const r7 = extractRecipe('scroll-parallax-storytelling.md');
  const r8 = extractRecipe('navigation-active-indicators.md');
  const url78 = servePage(
    '/r78',
    `${r8.html}
     <div class="tablist" role="tablist"><button role="tab" aria-selected="true">One</button><span class="tab-pill"></span></div>
     <div class="reading-progress"></div>
     <section class="story-band" style="height:1600px"><div style="position:sticky;top:20px" id="pin">Pin</div></section>`,
    `${r7.css}\n${r8.css}\n.site-header{position:sticky;top:0;height:48px;background:#fff}`,
    r8.js
  );
  await runTest('Recipe 07 & 08: overflow:clip sticky, IO sentinel header, drawer aria sync, & cleanup', async (page) => {
    await page.goto(url78);
    await page.evaluate(async () => {
      const { mountNavAndDrawer } = await import('/r78.mjs');
      window.__cleanNav = mountNavAndDrawer({
        sentinel: document.getElementById('top-sentinel'),
        header: document.getElementById('site-header'),
        drawer: document.getElementById('mobile-nav'),
        openBtn: document.getElementById('open-menu'),
        closeBtn: document.getElementById('close-menu'),
      });
    });

    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.tablist')).isolation), 'isolate');
    assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.story-band')).overflow), 'clip');

    await page.evaluate(() => window.scrollTo(0, 300));
    await page.waitForFunction(() => document.getElementById('site-header').classList.contains('is-stuck'));

    await page.click('#open-menu');
    assert.equal(await page.evaluate(() => document.getElementById('open-menu').getAttribute('aria-expanded')), 'true');
    await page.click('#close-menu');
    await page.waitForFunction(() => document.getElementById('open-menu').getAttribute('aria-expanded') === 'false');

    await page.evaluate(() => window.__cleanNav());
    await page.click('#open-menu');
    assert.equal(await page.evaluate(() => document.getElementById('mobile-nav').open), false);
  });

  // T9: Recipe 09 Typography word split ARIA, inline markup preservation, rAF fail-open & cleanup restore
  const r9 = extractRecipe('text-typography-choreography.md');
  const url9 = servePage('/r9', r9.html, r9.css, r9.js);
  await runTest('Recipe 09: splitWordsSafely preserves <em> markup, fails open if rAF stalls & restores HTML', async (page) => {
    await page.goto(url9);
    const res = await page.evaluate(async () => {
      const { splitWordsSafely } = await import('/r9.mjs');
      const h2 = document.querySelector('[data-split-words]');
      // Stub rAF to simulate paused background-tab rAF so fail-open timer must reveal words
      const origRaf = window.requestAnimationFrame;
      window.requestAnimationFrame = () => 0;
      const clean = splitWordsSafely(h2);
      splitWordsSafely(h2); // idempotent check
      await new Promise((r) => setTimeout(r, 200));
      const aria = h2.getAttribute('aria-label');
      const masks = h2.querySelectorAll('.word-mask').length;
      const hasEm = Boolean(h2.querySelector('em'));
      const hiddenAll = [...h2.querySelectorAll('.word-mask')].every((m) => m.getAttribute('aria-hidden') === 'true');
      const visibleCount = h2.querySelectorAll('.word-inner.is-visible').length;
      clean();
      window.requestAnimationFrame = origRaf;
      return { aria, masks, hasEm, hiddenAll, visibleCount, restoredHtml: h2.innerHTML };
    });
    assert.equal(res.aria, 'Crafted motion systems.');
    assert.equal(res.masks, 3);
    assert.equal(res.hasEm, true);
    assert.equal(res.hiddenAll, true);
    assert.equal(res.visibleCount, 3);
    assert.equal(res.restoredHtml, 'Crafted <em>motion</em> systems.');
  });

  // T10 & T11: Recipe 10 pointer spotlight + Recipe 11 drag rail + AbortController teardown
  const r10 = extractRecipe('card-image-interactions.md');
  const r11 = extractRecipe('pointer-drag-gestures.md');
  const url1011 = servePage(
    '/r1011',
    `<div id="grid"><article class="media-card" style="width:240px;height:180px">Card</article></div>
     ${r11.html}`,
    `${r10.css}\n${r11.css}\n.snap-rail{width:320px}`,
    `${r10.js}\n${r11.js}`
  );
  await runTest('Recipe 10 & 11: Fine pointer highlight, touch-safe drag rail, & AbortController teardown', async (page) => {
    await page.goto(url1011);
    const cardTarget = await page.evaluate(async () => {
      const { mountPointerHighlight } = await import('/r1011.mjs');
      window.__cleanCard = mountPointerHighlight(document.getElementById('grid'));
      return true;
    });
    assert.equal(cardTarget, true);
    await page.mouse.move(80, 70);
    await page.waitForFunction(() => document.querySelector('.media-card').style.getPropertyValue('--mx').endsWith('px'));

    const res = await page.evaluate(async () => {
      window.__cleanCard();
      const { mountDragRail } = await import('/r1011.mjs');
      const rail = document.querySelector('.snap-rail');
      const prev = document.querySelector('[data-rail-prev]');
      const next = document.querySelector('[data-rail-next]');
      const cleanRail = mountDragRail(rail, prev, next);

      const touchAction = getComputedStyle(rail).touchAction;
      rail.style.scrollBehavior = 'auto';
      next.click();
      const scrolledAfterClick = rail.scrollLeft;

      // Synthetic touch pointerdown must NOT set mouse drag capture
      let leakedTouchDrag = false;
      rail.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', clientX: 200 }));
      rail.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'touch', clientX: 50 }));
      if (rail.scrollLeft !== scrolledAfterClick) leakedTouchDrag = true;

      cleanRail();
      prev.click();
      const scrolledAfterCleanup = rail.scrollLeft;

      return { touchAction, scrolledAfterClick, leakedTouchDrag, scrolledAfterCleanup };
    });
    assert.ok(res.touchAction.includes('pan-y'), `Expected pan-y touchAction fallback, got ${res.touchAction}`);
    assert.ok(res.scrolledAfterClick > 0);
    assert.equal(res.leakedTouchDrag, false);
    assert.equal(res.scrolledAfterCleanup, res.scrolledAfterClick);
  });

  // T12: Recipe 12 Async button width lock, ARIA name safety & rejection recovery
  const r12 = extractRecipe('microinteractions-loading-feedback.md');
  const url12 = servePage('/r12', r12.html, r12.css, r12.js);
  await runTest('Recipe 12: Async button preserves width, ARIA visibility, & recovers from rejection', async (page) => {
    await page.goto(url12);
    const res = await page.evaluate(async () => {
      const { runAsyncAction } = await import('/r12.mjs');
      const btn = document.querySelector('.async-btn');
      const status = document.getElementById('save-status');
      const wIdle = btn.getBoundingClientRect().width;

      let resolveTask;
      const pending = runAsyncAction(btn, () => new Promise((r) => { resolveTask = r; }), status, 50);
      const loadingBusy = btn.getAttribute('aria-busy');
      const loadingState = btn.dataset.state;
      const wLoading = btn.getBoundingClientRect().width;
      const labelHiddenDuringLoad = btn.querySelector('.btn-label').getAttribute('aria-hidden');

      resolveTask();
      await pending;
      const doneState = btn.dataset.state;
      const doneHidden = btn.querySelector('.btn-done').getAttribute('aria-hidden');
      const wDone = btn.getBoundingClientRect().width;

      // Rejecting promise transitions to error (never frozen in loading!)
      let errCaught = false;
      try {
        await runAsyncAction(btn, () => Promise.reject(new Error('network')), status);
      } catch {
        errCaught = true;
      }
      return {
        wDiffLoad: Math.abs(wLoading - wIdle),
        wDiffDone: Math.abs(wDone - wIdle),
        loadingBusy,
        loadingState,
        labelHiddenDuringLoad,
        doneState,
        doneHidden,
        errCaught,
        errorState: btn.dataset.state,
        errorHidden: btn.querySelector('.btn-error').getAttribute('aria-hidden'),
        busyAfterError: btn.getAttribute('aria-busy'),
      };
    });
    assert.ok(res.wDiffLoad <= 0.5 && res.wDiffDone <= 0.5, 'Button shifted width across states');
    assert.equal(res.loadingBusy, 'true');
    assert.equal(res.loadingState, 'loading');
    assert.equal(res.labelHiddenDuringLoad, 'true');
    assert.equal(res.doneState, 'done');
    assert.equal(res.doneHidden, 'false');
    assert.equal(res.errCaught, true);
    assert.equal(res.errorState, 'error');
    assert.equal(res.errorHidden, 'false');
    assert.equal(res.busyAfterError, null);
  });

  // T13 & T14: Route-Aware PJAX Navigation, Full Head Metadata, Cross-Route #Hash, Back/Forward, Interruptions & Fallback
  const pjaxShellCss = `
    body { margin: 0; font-family: system-ui, sans-serif; }
    nav { position: sticky; top: 0; background: #fff; padding: 8px; z-index: 5; }
    .spacer { height: 1400px; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  `;
  const routeScript = `
    import { mountPjaxRouter } from '/r56.mjs';
    window.__teardownCount = 0;
    window.__activeRafLoops = 0;
    window.__cleanPjax = mountPjaxRouter({
      containerSelector: '#route-root',
      announcerEl: document.getElementById('route-announcer'),
      initRouteFn: (container) => {
        const ac = new AbortController();
        let running = true;
        window.__activeRafLoops++;
        const tick = () => { if (running) requestAnimationFrame(tick); };
        const rafId = requestAnimationFrame(tick);
        const btn = container?.querySelector('[data-route-ping]');
        btn?.addEventListener('click', () => { window.__pings = (window.__pings || 0) + 1; }, { signal: ac.signal });
        return () => {
          running = false;
          cancelAnimationFrame(rafId);
          window.__activeRafLoops--;
          window.__teardownCount++;
          ac.abort();
        };
      },
    });
  `;
  routes.set('/pjax-init.mjs', { type: 'text/javascript; charset=utf-8', body: routeScript });

  const makeSitePage = (path, title, heading, extraBody = '', opts = {}) =>
    servePage(
      path,
      `<nav aria-label="Site">
         <a href="/projects">Projects</a>
         <a href="/projects/item#details" id="go-item-details">Item Details</a>
         <a href="/site/films/lighthouse" id="go-lighthouse">Lighthouse</a>
         <a href="/site/slow" id="go-slow">Slow</a>
         <a href="/site/fast" id="go-fast">Fast</a>
         <a href="/site/broken" id="go-broken">Broken</a>
         <a href="/site/non-html" id="go-nonhtml">JSONDoc</a>
         <a href="/site/throw-init" id="go-throw">ThrowInit</a>
       </nav>
       <p id="route-announcer" class="sr-only" aria-live="polite"></p>
       <div id="route-root">
         <main><h1>${heading}</h1><button type="button" data-route-ping>Ping</button>${extraBody}</main>
       </div>
       <script type="module" src="/pjax-init.mjs"></script>`,
      pjaxShellCss,
      '',
      { title, ...opts }
    );

  const projectsUrl = makeSitePage(
    '/projects',
    'Projects — Index',
    'Projects Index',
    '<div class="spacer">Project Index Body</div>',
    {
      headExtra: [
        `<meta name="description" content="Complete project catalogue index" />`,
        `<link rel="canonical" href="${baseUrl}/projects" />`,
        `<meta property="og:title" content="Projects — Index" />`,
        `<meta name="robots" content="index,follow" />`,
      ].join('\n'),
    }
  );
  const projectItemUrl = makeSitePage(
    '/projects/item',
    'Project Item — Architecture',
    'Timber Courtyard',
    `<div class="spacer">Overview lead</div><section id="details"><h2>Technical Details</h2><p>Cross-laminated timber span specs.</p></section><a href="#top" id="same-hash">Top</a>`,
    {
      headExtra: [
        `<meta name="description" content="Timber Courtyard architectural monograph and specs" />`,
        `<link rel="canonical" href="${baseUrl}/projects/item" />`,
        `<meta property="og:title" content="Project Item — Architecture" />`,
      ].join('\n'),
    }
  );
  const siteNestedUrl = makeSitePage('/site/films/lighthouse', 'Lighthouse — Films', 'The Lighthouse', '', {
    headExtra: `<meta name="description" content="Lighthouse film entry" /><link rel="canonical" href="${baseUrl}/site/films/lighthouse" />`,
  });
  makeSitePage('/site/slow', 'Slow — Films', 'Slow Film', '', { delayMs: 350 });
  makeSitePage('/site/fast', 'Fast — Films', 'Fast Film', '', {
    delayMs: 10,
    headExtra: `<meta name="description" content="Fast route target" /><link rel="canonical" href="${baseUrl}/site/fast" />`,
  });
  makeSitePage('/site/broken', 'Server Error', 'Server Error', '', { status: 500 });
  routes.set('/site/non-html', { type: 'application/json; charset=utf-8', body: '{"ok":true}', status: 200 });
  makeSitePage('/site/throw-init', 'Recovered Native Route', 'Recovered Native', '', { status: 200 });

  // Inject initRouteFn throw only on first PJAX swap attempt to verify ViewTransition error fallback
  routes.set('/pjax-init.mjs', {
    type: 'text/javascript; charset=utf-8',
    body: routeScript.replace(
      'initRouteFn: (container) => {',
      'initRouteFn: (container) => {\n        if (location.pathname === "/site/throw-init" && !sessionStorage.getItem("nativeRecovered")) { sessionStorage.setItem("nativeRecovered", "1"); throw new Error("boom"); }'
    ),
  });

  await runTest('Route Lifecycle: Direct nested URL, hash load, reload, true 404 & focus restoration', async (page) => {
    await page.goto(siteNestedUrl);
    assert.equal(await page.title(), 'Lighthouse — Films');
    assert.equal(await page.textContent('h1'), 'The Lighthouse');
    await page.reload();
    assert.equal(await page.textContent('h1'), 'The Lighthouse');

    await page.goto(`${projectItemUrl}#details`);
    assert.equal(await page.title(), 'Project Item — Architecture');
    assert.ok((await page.evaluate(() => window.scrollY)) > 500, 'Direct load with #details should scroll down to fragment');

    const missing = await page.goto(`${baseUrl}/projects/does-not-exist`);
    assert.equal(missing.status(), 404);
  });

  await runTest('Route Lifecycle: PJAX metadata sync, cross-route #hash, Back/Forward, rAF disposal & interruption fallback', async (page) => {
    await page.goto(projectsUrl);
    await page.waitForFunction(() => window.__activeRafLoops === 1);
    await page.evaluate(() => window.scrollTo(0, 420));

    // Cross-route hash navigation: /projects -> /projects/item#details
    await page.click('#go-item-details');
    await page.waitForFunction(() => location.pathname === '/projects/item' && location.hash === '#details');
    assert.equal(await page.title(), 'Project Item — Architecture');
    assert.equal(await page.getAttribute('meta[name="description"]', 'content'), 'Timber Courtyard architectural monograph and specs');
    assert.equal(await page.getAttribute('link[rel="canonical"]', 'href'), `${baseUrl}/projects/item`);
    assert.equal(await page.getAttribute('meta[property="og:title"]', 'content'), 'Project Item — Architecture');
    assert.equal(await page.evaluate(() => document.querySelector('meta[name="robots"]')), null, 'Outgoing meta[name=robots] removed when absent on incoming route');
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'details');
    assert.ok((await page.evaluate(() => window.scrollY)) > 500, 'Cross-route #details should scroll down to #details section');
    assert.equal(await page.textContent('#route-announcer'), 'Navigated to Project Item — Architecture');

    // Old route rAF & listeners disposed cleanly (active loops stays 1, teardown incremented to 1)
    const afterSwap = await page.evaluate(() => ({
      activeRaf: window.__activeRafLoops,
      teardowns: window.__teardownCount,
    }));
    assert.equal(afterSwap.activeRaf, 1);
    assert.equal(afterSwap.teardowns, 1);

    // Back restores /projects URL, scrollY (~420), metadata, and disposes leaving route
    await page.goBack();
    await page.waitForFunction(() => location.pathname === '/projects' && window.__teardownCount === 2);
    await page.waitForFunction(() => Math.abs(window.scrollY - 420) <= 5);
    assert.equal(await page.title(), 'Projects — Index');
    assert.equal(await page.getAttribute('meta[name="description"]', 'content'), 'Complete project catalogue index');
    assert.equal(await page.getAttribute('link[rel="canonical"]', 'href'), `${baseUrl}/projects`);
    assert.equal(await page.getAttribute('meta[name="robots"]', 'content'), 'index,follow');
    assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'MAIN');
    assert.equal(await page.evaluate(() => window.__activeRafLoops), 1);

    // Forward restores /projects/item#details cleanly
    await page.goForward();
    await page.waitForFunction(() => location.pathname === '/projects/item' && location.hash === '#details' && window.__teardownCount === 3);
    assert.ok((await page.evaluate(() => window.scrollY)) > 500);

    // Non-hash forward swap to /site/films/lighthouse sets scrollY=0 & MAIN focus
    await page.click('#go-lighthouse');
    await page.waitForFunction(() => location.pathname === '/site/films/lighthouse' && window.__teardownCount === 4);
    assert.equal(await page.evaluate(() => window.scrollY), 0);
    assert.equal(await page.evaluate(() => document.activeElement?.tagName), 'MAIN');

    // Rapid click interruption: click /site/slow (350ms), immediately click /site/fast (10ms); slow fetch must abort
    await page.click('#go-slow');
    await page.waitForTimeout(30);
    await page.click('#go-fast');
    await page.waitForFunction(() => location.pathname === '/site/fast');
    await page.waitForTimeout(420); // wait longer than slow route's 350ms to verify aborted slow fetch never overwrites fast!
    assert.equal(await page.evaluate(() => location.pathname), '/site/fast');
    assert.equal(await page.textContent('h1'), 'Fast Film');
    assert.equal(await page.getAttribute('meta[name="description"]', 'content'), 'Fast route target');

    // Error fallback: HTTP 500 falls back to hard document navigation cleanly
    await page.click('#go-broken');
    await page.waitForFunction(() => location.pathname === '/site/broken');
    assert.equal(await page.textContent('h1'), 'Server Error');

    // Non-HTML document response & DOM callback throw inside startViewTransition must fall back natively (never strand!)
    await page.goto(projectsUrl);
    await page.click('#go-nonhtml');
    await page.waitForFunction(() => location.pathname === '/site/non-html');
    assert.match(await page.content(), /"ok":true/);

    await page.goto(projectsUrl);
    await page.evaluate(() => sessionStorage.removeItem('nativeRecovered'));
    await page.click('#go-throw');
    await page.waitForFunction(() => location.pathname === '/site/throw-init');
    assert.equal(await page.textContent('h1'), 'Recovered Native');
  });

  await browser.close();
  const summary = {
    suite: 'browser',
    browser: targetBrowser,
    version: browserStatus[targetBrowser],
    passed,
    failed,
    skipped: 0,
    executed: passed + failed,
    skippedReasons: [],
    capabilities: browserStatus.capabilities,
    results: testResults,
  };
  if (artifactDir) writeFileSync(join(artifactDir, 'summary.json'), JSON.stringify(summary, null, 2));
  if (asJson) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    console.log('\nBrowser Coverage:', JSON.stringify(browserStatus));
    console.log(`ALL ${passed} LAYER 3/4 BROWSER SUITES PASSED (failed=${failed}, skipped=0).`);
  }
  if (failed > 0) process.exit(1);
} finally {
  server.close();
}
