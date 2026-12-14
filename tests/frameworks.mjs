#!/usr/bin/env node
// Optional real compiler & SSR execution suite for React TSX, Vue 3 SFC, and Svelte 5 Runes fixtures.
// Keeps core skill zero-dependency: skips gracefully if compilers are absent unless --require-compilers is passed.
// When present (locally via FW_NODE_MODULES or tests/framework-fixtures/node_modules, or in CI),
// runs TypeScript type-checking/transpilation, @vue/compiler-sfc, svelte/compiler, and real SSR renders.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURES = join(ROOT, 'tests', 'framework-fixtures');
const requireCompilers = process.argv.includes('--require-compilers');

const moduleRoots = [
  process.env.FW_NODE_MODULES ? resolve(process.env.FW_NODE_MODULES) : null,
  join(FIXTURES, 'node_modules'),
  join(ROOT, 'node_modules'),
].filter(Boolean);

const resolvedModulesDir = moduleRoots.find((d) => existsSync(join(d, 'typescript')) && existsSync(join(d, '@vue', 'compiler-sfc')) && existsSync(join(d, 'svelte')));

if (!resolvedModulesDir) {
  const msg = 'SKIPPED: Optional framework compilers (typescript, vue, @vue/compiler-sfc, svelte) not installed. Core skill remains 100% usable without them.';
  if (requireCompilers) {
    console.error(`ERROR: ${msg}`);
    process.exit(1);
  }
  console.log(msg);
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
    passed++;
    console.log(`PASS [TypeScript ${ts.version} + React ${React.version}]: Compiled & SSR-executed GalleryWithSharedDetail / RevealCard`);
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
    console.log(`PASS [Vue ${vue.version} @vue/compiler-sfc]: Compiled & SSR-executed VueFlipGrid.vue`);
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
    console.log(`PASS [Svelte ${svelteCompiler.VERSION} client+server]: Compiled & SSR-executed SvelteDisclosureAndFlip.svelte`);
  }

  console.log(`\nALL ${passed} FRAMEWORK COMPILATION & SSR FIXTURE SUITES PASSED.`);
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
