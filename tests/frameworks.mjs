#!/usr/bin/env node
// Optional real compiler & SSR execution suite for React TSX, Vue 3 SFC, and Svelte 5 Runes fixtures.
// Keeps core skill zero-dependency: skips gracefully if compilers are absent unless --require-compilers is passed.
// When present (locally via FW_NODE_MODULES or tests/framework-fixtures/node_modules, or in CI),
// runs TypeScript type-checking/transpilation, @vue/compiler-sfc, svelte/compiler, and real SSR renders.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURES = join(ROOT, 'tests', 'framework-fixtures');
const requireCompilers = process.argv.includes('--require-compilers');
const asJson = process.argv.includes('--json');

const moduleRoots = [
  process.env.FW_NODE_MODULES ? resolve(process.env.FW_NODE_MODULES) : null,
  join(FIXTURES, 'node_modules'),
  join(ROOT, 'node_modules'),
].filter(Boolean);

const resolvedModulesDir = moduleRoots.find((d) => existsSync(join(d, 'typescript')) && existsSync(join(d, '@vue', 'compiler-sfc')) && existsSync(join(d, 'svelte')));

if (!resolvedModulesDir) {
  const msg = 'SKIPPED: Optional framework compilers (typescript, vue, @vue/compiler-sfc, svelte) not installed. Core skill remains 100% usable without them.';
  if (requireCompilers) {
    if (asJson) console.log(JSON.stringify({ suite: 'frameworks', passed: 0, failed: 1, skipped: 0, executed: 0, skippedReasons: [], error: msg }, null, 2));
    else console.error(`ERROR: ${msg}`);
    process.exit(1);
  }
  if (asJson) console.log(JSON.stringify({ suite: 'frameworks', passed: 0, failed: 0, skipped: 1, executed: 0, skippedReasons: [msg] }, null, 2));
  else console.log(msg);
  process.exit(0);
}

const req = createRequire(join(resolvedModulesDir, '_resolver.cjs'));
const importPkg = async (subpath) => {
  const resolved = req.resolve(subpath);
  const mod = await import(pathToFileURL(resolved).href);
  return mod;
};

const ts = (await importPkg('typescript')).default || (await importPkg('typescript'));
const React = (await importPkg('react')).default || (await importPkg('react'));
const ReactDOMServer = await importPkg('react-dom/server');
const vueCompilerSfc = await importPkg('@vue/compiler-sfc');
const vue = await importPkg('vue');
const vueServerRenderer = await importPkg('@vue/server-renderer');
const svelteCompiler = req('svelte/compiler');
const svelteServer = await import(pathToFileURL(join(resolvedModulesDir, 'svelte', 'src', 'server', 'index.js')).href)
  .catch(() => importPkg('svelte/server'));

let passed = 0;
let vueBrowserSrc = '';
const tmp = mkdtempSync(join(tmpdir(), 'arl-fw-compile-'));

try {
  // Link node_modules into tmp compile workspace so dynamic ESM imports resolve react, motion, vue, svelte cleanly
  symlinkSync(resolvedModulesDir, join(tmp, 'node_modules'));

  // 1. React 19 + Motion 15 Strict TypeScript Type-Check, Transpile & Real SSR Render
  {
    const tsxPath = join(FIXTURES, 'ReactSharedDetail.tsx');
    const source = readFileSync(tsxPath, 'utf8');
    const tsconfig = JSON.parse(readFileSync(join(FIXTURES, 'tsconfig.json'), 'utf8'));

    // Copy TSX alongside tmp/node_modules so TypeScript resolves @types/react and motion cleanly
    const tmpTsx = join(tmp, 'ReactSharedDetail.tsx');
    writeFileSync(tmpTsx, source);
    const parsedConfig = ts.parseJsonConfigFileContent(tsconfig, ts.sys, FIXTURES);
    const options = {
      ...parsedConfig.options,
      noEmit: false,
      outDir: join(tmp, 'react-out'),
      rootDir: tmp,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
    };

    const host = ts.createCompilerHost(options);
    const program = ts.createProgram([tmpTsx], options, host);
    const emitResult = program.emit();
    const diagnostics = ts.getPreEmitDiagnostics(program).concat(emitResult.diagnostics);
    const formatted = diagnostics.map((d) => ts.flattenDiagnosticMessageText(d.messageText, '\n'));
    assert.deepEqual(formatted, [], `React TypeScript diagnostics failed:\n${formatted.join('\n')}`);
    assert.equal(emitResult.emitSkipped, false);

    // Execute compiled JS via ReactDOMServer renderToStaticMarkup
    const compiledJsPath = join(tmp, 'react-out', 'ReactSharedDetail.js');
    assert.ok(existsSync(compiledJsPath), 'Expected emitted ReactSharedDetail.js');
    const mod = await import(pathToFileURL(compiledJsPath).href);
    const html = ReactDOMServer.renderToStaticMarkup(
      React.createElement(mod.GalleryWithSharedDetail, {
        items: [
          { id: '1', title: 'Timber Pavilion', image: '/pavilion.jpg', alt: 'Timber span', summary: 'Span detail' },
        ],
      })
    );
    assert.match(html, /class="card-grid"/);
    assert.match(html, /Timber Pavilion/);
    assert.doesNotMatch(html, /opacity:\s*0/, 'SSR HTML must remain visible at first paint (never opacity:0 before hydration)');
    passed++;
    if (!asJson) console.log(`PASS [TypeScript ${ts.version} + React ${React.version}]: Compiled, SSR-executed & verified first-paint visibility`);
  }

  // 2. Vue 3.5 SFC Compile (@vue/compiler-sfc) + Script Setup TypeScript Transpile + Real SSR Render
  {
    const vuePath = join(FIXTURES, 'VueFlipGrid.vue');
    const sfcSource = readFileSync(vuePath, 'utf8');
    const { descriptor, errors: parseErrors } = vueCompilerSfc.parse(sfcSource, { filename: 'VueFlipGrid.vue' });
    assert.deepEqual(parseErrors, [], `Vue SFC parse errors: ${parseErrors}`);

    const id = 'arl-vue-flip-grid';
    const compiledScript = vueCompilerSfc.compileScript(descriptor, {
      id,
      inlineTemplate: true,
      templateOptions: { id },
    });

    // Strip TypeScript syntax from compiled <script setup lang="ts"> using TypeScript API
    const jsTranspiled = ts.transpileModule(compiledScript.content, {
      compilerOptions: {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
      },
    });
    assert.ok(jsTranspiled.outputText.length > 0);
    vueBrowserSrc = jsTranspiled.outputText;
    const vueOut = join(tmp, 'VueFlipGrid.mjs');
    writeFileSync(vueOut, jsTranspiled.outputText);

    const mod = await import(pathToFileURL(vueOut).href);
    const app = vue.createSSRApp(mod.default, {
      items: [
        { id: 'a', label: 'Batch 01' },
        { id: 'b', label: 'Batch 02' },
      ],
    });
    const html = await vueServerRenderer.renderToString(app);
    assert.match(html, /class="grid"/);
    assert.match(html, /Batch 01/);
    assert.match(html, /Batch 02/);
    passed++;
    if (!asJson) console.log(`PASS [Vue ${vue.version} @vue/compiler-sfc]: Compiled & SSR-executed VueFlipGrid.vue`);
  }

  // 3. Svelte 5 Runes Compile (svelte/compiler client + server) + Real SSR Render
  {
    const sveltePath = join(FIXTURES, 'SvelteDisclosureAndFlip.svelte');
    const svelteSource = readFileSync(sveltePath, 'utf8');

    const clientOut = svelteCompiler.compile(svelteSource, {
      filename: 'SvelteDisclosureAndFlip.svelte',
      generate: 'client',
      css: 'injected',
    });
    assert.ok(clientOut.js.code.length > 0, 'Expected Svelte 5 client JS output');

    const serverOut = svelteCompiler.compile(svelteSource, {
      filename: 'SvelteDisclosureAndFlip.svelte',
      generate: 'server',
    });
    assert.ok(serverOut.js.code.length > 0, 'Expected Svelte 5 server JS output');

    const svelteOut = join(tmp, 'SvelteDisclosureAndFlip.mjs');
    writeFileSync(svelteOut, serverOut.js.code);
    const mod = await import(pathToFileURL(svelteOut).href);
    const rendered = svelteServer.render(mod.default, {
      props: {
        items: [{ id: 's1', label: 'Acoustic Louver' }],
      },
    });
    assert.match(rendered.body || rendered.html || '', /aria-expanded="false"/);
    assert.match(rendered.body || rendered.html || '', /Acoustic Louver/);
    passed++;
    if (!asJson) console.log(`PASS [Svelte ${svelteCompiler.VERSION} client+server]: Compiled & SSR-executed SvelteDisclosureAndFlip.svelte`);

    // 4. Optional Live Browser Client-Side Hydration & Lifecycle Check (Vue 3 & Svelte 5) when Playwright is available
    const pwCandidates = [
      process.env.PW_MODULE_PATH,
      join(ROOT, 'node_modules', 'playwright-core', 'index.mjs'),
      join(ROOT, 'node_modules', 'playwright', 'index.mjs'),
    ].filter(Boolean);
    const pwPath = pwCandidates.find((p) => existsSync(p));
    if (pwPath) {
      const pw = await import(pathToFileURL(pwPath).href);
      const chromiumExec =
        process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH ||
        (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined);
      const browser = await pw.chromium.launch({
        ...(chromiumExec ? { executablePath: chromiumExec } : {}),
        ...(process.env.CI ? { args: ['--no-sandbox'] } : {}),
        headless: true,
        timeout: 15000,
      });

      const svelteClientSrc = clientOut.js.code;
      const mimeMap = { '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.html': 'text/html; charset=utf-8' };

      const server = createServer((req, res) => {
        const urlPath = (req.url || '/').split('?')[0];
        if (urlPath === '/vue-comp.mjs') {
          res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
          res.end(vueBrowserSrc);
          return;
        }
        if (urlPath === '/svelte-comp.mjs') {
          res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
          res.end(svelteClientSrc);
          return;
        }
        if (urlPath === '/esm-env-browser.mjs') {
          res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8' });
          res.end('export const BROWSER = true; export const DEV = false;');
          return;
        }
        if (urlPath.startsWith('/nm/')) {
          const rel = urlPath.slice('/nm/'.length);
          let file = join(resolvedModulesDir, rel);
          if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.js');
          if (!existsSync(file) && existsSync(file + '.js')) file += '.js';
          if (existsSync(file)) {
            res.writeHead(200, { 'Content-Type': mimeMap[extname(file)] || 'text/javascript; charset=utf-8' });
            res.end(readFileSync(file));
            return;
          }
        }
        if (urlPath === '/') {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
          res.end(`<!doctype html><html><head>
            <script type="importmap">
            {
              "imports": {
                "vue": "/nm/vue/dist/vue.esm-browser.js",
                "svelte": "/nm/svelte/src/index-client.js",
                "svelte/": "/nm/svelte/src/",
                "svelte/internal/client": "/nm/svelte/src/internal/client/index.js",
                "svelte/internal/disclose-version": "/nm/svelte/src/internal/disclose-version.js",
                "svelte/animate": "/nm/svelte/src/animate/index.js",
                "svelte/transition": "/nm/svelte/src/transition/index.js",
                "#client/constants": "/nm/svelte/src/internal/client/constants.js",
                "clsx": "/nm/clsx/dist/clsx.mjs",
                "esm-env": "/esm-env-browser.mjs"
              }
            }
            </script>
          </head><body><div id="vue-root"></div><div id="svelte-root"></div></body></html>`);
          return;
        }
        res.writeHead(404);
        res.end('Not found');
      });

      await new Promise((r) => server.listen(0, '127.0.0.1', r));
      const { port } = server.address();
      try {
        const ctx = await browser.newContext();
        const page = await ctx.newPage();
        const errors = [];
        page.on('pageerror', (e) => errors.push(e.message));
        await page.goto(`http://127.0.0.1:${port}/`);

        // Mount & interact with Vue 3 SFC client component + reactive item reorder
        const vueRes = await page.evaluate(async () => {
          const { createApp, ref, h } = await import('vue');
          const VueFlipGrid = (await import('/vue-comp.mjs')).default;
          const items = ref([{ id: 'a', label: 'Alpha' }, { id: 'b', label: 'Beta' }]);
          const app = createApp({ render: () => h(VueFlipGrid, { items: items.value }) });
          app.mount('#vue-root');
          const before = [...document.querySelectorAll('#vue-root li')].map((n) => n.textContent);
          items.value = [{ id: 'b', label: 'Beta' }, { id: 'a', label: 'Alpha' }];
          await new Promise((r) => setTimeout(r, 40));
          const after = [...document.querySelectorAll('#vue-root li')].map((n) => n.textContent);
          app.unmount();
          return { before, after, afterUnmount: document.querySelectorAll('#vue-root li').length };
        });
        assert.deepEqual(vueRes.before, ['Alpha', 'Beta']);
        assert.deepEqual(vueRes.after, ['Beta', 'Alpha']);
        assert.equal(vueRes.afterUnmount, 0);

        // Mount & click-interact with Svelte 5 Runes client component
        const svelteRes = await page.evaluate(async () => {
          const { mount, unmount, createRawSnippet } = await import('svelte');
          const SvelteComp = (await import('/svelte-comp.mjs')).default;
          const children = createRawSnippet(() => ({ render: () => '<p id="sv-body">Disclosure Content</p>' }));
          const comp = mount(SvelteComp, {
            target: document.getElementById('svelte-root'),
            props: { items: [{ id: '1', label: 'Timber Frame' }], children },
          });
          const btn = document.querySelector('#svelte-root button');
          const initialExp = btn.getAttribute('aria-expanded');
          btn.click();
          await new Promise((r) => setTimeout(r, 40));
          const openExp = btn.getAttribute('aria-expanded');
          const bodyVisible = Boolean(document.getElementById('sv-body'));
          unmount(comp);
          return { initialExp, openExp, bodyVisible, afterUnmount: document.querySelectorAll('#svelte-root button').length };
        });
        assert.equal(svelteRes.initialExp, 'false');
        assert.equal(svelteRes.openExp, 'true');
        assert.equal(svelteRes.bodyVisible, true);
        assert.equal(svelteRes.afterUnmount, 0);
        assert.deepEqual(errors, [], `Client framework errors: ${errors.join('; ')}`);

        await ctx.close();
        passed++;
        if (!asJson) console.log('PASS [Client DOM Hydration]: Vue 3 reactive reorder & Svelte 5 Runes click/disclosure/unmount');
      } finally {
        await browser.close();
        server.close();
      }
    }
  }

  const skippedReasons = [];
  let skipped = 0;
  if (passed === 3) {
    skipped = 1;
    skippedReasons.push('Client DOM Hydration skipped: playwright-core not installed');
  }
  if (asJson) {
    console.log(JSON.stringify({ suite: 'frameworks', passed, failed: 0, skipped, executed: passed, skippedReasons }, null, 2));
  } else {
    console.log(`\nALL ${passed} FRAMEWORK COMPILATION & SSR FIXTURE SUITES PASSED (skipped=${skipped}).`);
  }
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
