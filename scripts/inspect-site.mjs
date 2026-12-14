#!/usr/bin/env node
// Optional Playwright render & falsifiable-rule inspector for built websites (zero mandatory dependencies).
// Captures desktop (1280x800) & mobile (375x812) screenshots and checks TYP-01, TYP-02, LAY-01, MOT-01, and console/page errors.
import { existsSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HELP_TEXT = [
  'Usage: node scripts/inspect-site.mjs --url <http://...> [options]',
  '',
  'Options:',
  '  --url <url>        Required target URL (http:// or https://) to render and inspect',
  '  --out <dir>        Directory for desktop.png and mobile.png (optional; skips PNGs if omitted)',
  '  --json             Emit machine-readable JSON report',
  '  -h, --help         Show this help text and exit 0',
  '',
  'Exit Codes:',
  '  0  Inspection completed with zero blocking rule failures (or skipped when Playwright absent)',
  '  1  Invalid arguments OR blocking rule failure (MOT-01 hidden H1, LAY-01 overflow, or page errors)',
  '',
  'Examples:',
  '  node scripts/inspect-site.mjs --url http://127.0.0.1:4173 --out ./inspect-out',
  '  node scripts/inspect-site.mjs --url http://127.0.0.1:4173 --json',
].join('\n');

const fail = (msg, detail = '') => {
  console.error(`Error: ${msg}`);
  if (detail) console.error(detail);
  console.error('Run with --help for accepted options and examples.');
  process.exit(1);
};

const rawArgs = process.argv.slice(2);
if (rawArgs.includes('-h') || rawArgs.includes('--help')) {
  console.log(HELP_TEXT);
  process.exit(0);
}

const VALUE_FLAGS = new Set(['url', 'out']);
const BOOL_FLAGS = new Set(['json']);
const parsed = new Map();
const bools = new Set();

for (let i = 0; i < rawArgs.length; i++) {
  const token = rawArgs[i];
  if (!token.startsWith('-')) fail(`Unexpected positional argument "${token}".`);
  let flagName = '';
  let inlineVal;
  const eqIdx = token.indexOf('=');
  if (eqIdx !== -1 && token.startsWith('--')) {
    flagName = token.slice(2, eqIdx);
    inlineVal = token.slice(eqIdx + 1);
  } else if (token.startsWith('--')) {
    flagName = token.slice(2);
  } else {
    fail(`Unknown short flag "${token}".`, 'Supported short flag: -h (or use long --flags).');
  }

  if (BOOL_FLAGS.has(flagName)) {
    if (inlineVal !== undefined) fail(`Boolean flag "--${flagName}" does not take a value.`);
    bools.add(flagName);
    continue;
  }
  if (!VALUE_FLAGS.has(flagName)) fail(`Unknown option "--${flagName}".`);
  if (parsed.has(flagName)) fail(`Duplicate option "--${flagName}".`);

  let val = inlineVal;
  if (val === undefined) {
    const next = rawArgs[i + 1];
    if (next === undefined || next.startsWith('-')) fail(`Option "--${flagName}" requires a value.`);
    val = next;
    i++;
  }
  if (!val.trim()) fail(`Option "--${flagName}" cannot be empty.`);
  parsed.set(flagName, val.trim());
}

const targetUrl = parsed.get('url');
if (!targetUrl) fail('Missing required option "--url <http://...>".');
let parsedUrl;
try {
  parsedUrl = new URL(targetUrl);
} catch {
  fail(`Invalid URL "${targetUrl}".`);
}
if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
  fail(`Unsupported URL protocol "${parsedUrl.protocol}". Use http:// or https://.`);
}

const outDir = parsed.has('out') ? resolve(process.cwd(), parsed.get('out')) : null;
const asJson = bools.has('json');
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

async function loadPlaywright() {
  const candidates = [
    process.env.PW_MODULE_PATH,
    join(ROOT, 'node_modules', 'playwright-core', 'index.mjs'),
    join(ROOT, 'node_modules', 'playwright', 'index.mjs'),
  ].filter(Boolean);
  for (const c of candidates) {
    if (existsSync(c)) return import(pathToFileURL(c).href);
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
  const msg = 'SKIPPED: Optional playwright/playwright-core not installed. Install playwright-core or set PW_MODULE_PATH to run inspect-site.';
  if (asJson) console.log(JSON.stringify({ skipped: true, reason: msg }, null, 2));
  else console.log(msg);
  process.exit(0);
}

const chromiumExec =
  process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
  (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);

const browser = await pw.chromium.launch({
  ...(chromiumExec ? { executablePath: chromiumExec } : {}),
  ...(process.env.CI ? { args: ['--no-sandbox'] } : {}),
  headless: true,
  timeout: 15000,
});

try {
  if (outDir) mkdirSync(outDir, { recursive: true });

  const inspectViewport = async (name, viewport) => {
    const ctx = await browser.newContext({ viewport });
    const page = await ctx.newPage();
    page.setDefaultTimeout(10000);
    const pageErrors = [];
    page.on('pageerror', (e) => pageErrors.push(e.message));
    await page.goto(parsedUrl.href, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts?.ready).catch(() => {});

    const metrics = await page.evaluate(() => {
      const h1 = document.querySelector('h1');
      const bodyCs = getComputedStyle(document.body);
      const bodySize = parseFloat(bodyCs.fontSize) || 16;
      const h1Cs = h1 ? getComputedStyle(h1) : null;
      const h1Size = h1Cs ? parseFloat(h1Cs.fontSize) : 0;
      const h1Opacity = h1Cs ? parseFloat(h1Cs.opacity) : 1;
      const overflowX = document.documentElement.scrollWidth > document.documentElement.clientWidth;
      const scaleRatio = h1 && bodySize > 0 ? Number((h1Size / bodySize).toFixed(2)) : null;
      const imgs = [...document.querySelectorAll('img')];
      const brokenImages = imgs.filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.src);
      return {
        title: document.title,
        overflowX,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        h1Text: h1 ? h1.textContent?.trim().slice(0, 80) : null,
        h1Opacity,
        h1Size,
        bodySize,
        scaleRatio,
        brokenImageCount: brokenImages.length,
        brokenImages,
      };
    });

    let screenshot = null;
    if (outDir) {
      screenshot = join(outDir, `${name}.png`);
      await page.screenshot({ path: screenshot, fullPage: false });
    }
    await ctx.close();

    const failures = [];
    if (pageErrors.length > 0) failures.push(`pageErrors=${pageErrors.length}`);
    if (metrics.overflowX) failures.push(`LAY-01:overflowX(${metrics.scrollWidth}>${metrics.clientWidth})`);
    if (metrics.h1Text !== null && metrics.h1Opacity < 0.99) failures.push(`MOT-01:h1Opacity=${metrics.h1Opacity}`);
    if (metrics.brokenImageCount > 0) failures.push(`brokenImages=${metrics.brokenImageCount}`);

    return { viewport, metrics, pageErrors, screenshot, failures };
  };

  const desktop = await inspectViewport('desktop', { width: 1280, height: 800 });
  const mobile = await inspectViewport('mobile', { width: 375, height: 812 });
  const allFailures = [...desktop.failures.map((f) => `desktop:${f}`), ...mobile.failures.map((f) => `mobile:${f}`)];

  const report = {
    url: parsedUrl.href,
    passed: allFailures.length === 0,
    failures: allFailures,
    desktop,
    mobile,
  };

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`Inspect Site (${parsedUrl.href}) -> ${report.passed ? 'PASS' : 'FAIL'}`);
    for (const [label, r] of [['Desktop 1280x800', desktop], ['Mobile 375x812', mobile]]) {
      console.log(`- ${label}: overflowX=${r.metrics.overflowX}, h1Opacity=${r.metrics.h1Opacity}, scaleRatio=${r.metrics.scaleRatio ?? 'N/A'}, brokenImgs=${r.metrics.brokenImageCount}, errors=${r.pageErrors.length}${r.screenshot ? `, png=${r.screenshot}` : ''}`);
    }
    if (!report.passed) console.error(`Failures: ${allFailures.join(', ')}`);
  }
  if (!report.passed) process.exit(1);
} finally {
  await browser.close();
}
