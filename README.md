# Animation Resource Library

**A free, cross-platform website design architecture and animation engineering skill for AI coding agents, with optional UDI integration.** No subscription, API key, paid MCP service, or mandatory external account is required to use the approved core library.

`animation-resource-library` is an offline-first **website design architecture, animation engineering playbook, and licence-audited implementation catalogue** built for **Google Antigravity**, **Claude Code**, and **OpenAI Codex**. It works **standalone out of the box** as a complete design-architecture and motion-engineering skill, and seamlessly subordinates itself whenever **Ultimate Design Intelligence (UDI)** is present. It helps AI agents decide when a simple single-page document is right, when multi-URL routing with strict head/hash sync and resource disposal is justified, how to adapt design references without cloning, and when restraint outperforms animation.

---

## Operating Modes

| Mode | When Used | Behaviour |
| :--- | :--- | :--- |
| **Standalone Mode** *(default when UDI absent)* | When UDI is **not** installed or `--mode standalone` is passed | Operates independently with zero `DESIGN.md` or sibling dependencies. Derives layout, asset direction, route structure, and restrained motion from the project while strictly excluding local UDI companion vaults. |
| **UDI-Integrated Mode** | When `ultimate-design-intelligence/SKILL.md` is installed (or `--mode udi`) | UDI remains sole Design Director owning `DESIGN.md`, Animation Level (`0–4`), palette, typography, and approvals. Never runs a competing design interview or Decision Register. |

- **Native-First Floor:** Returning `0` new external npm dependencies is always valid whenever native CSS/WAAPI (`@starting-style`, `<dialog>`, `popover="auto"`, `<details>::details-content`, `view-timeline`, MPA `@view-transition`) or framework built-ins solve the task cleanly.

---

## Core Engineering & Design Intelligence Modules

1. **Site Experience Architecture & Route Lifecycle** ([references/site-experience-architecture.md](references/site-experience-architecture.md))
   - Evaluates Single-Page Document, Traditional MPA (`@view-transition`), Client SPA, PJAX (`Barba`/`Swup`/fetch swap), and Hybrid Persistent-Shell models across 13 trade-offs (payload, DOM retention, JS heap, GPU VRAM, SEO, accessibility, cleanup).
   - Enforces direct nested URLs, refresh/404 survival, document head synchronization (`document.title`, `meta[name="description"]`, `link[rel="canonical"]`, `og:*`/`twitter:*`/`robots`, `lang`), screen-reader `aria-live` route announcements, cross-route `#hash` navigation (`/projects` -> `/projects/item#details`), `popstate` scroll restoration (`activeKey` + `scrollRestoration = 'manual'`), focus transfer, `AbortController` race cancellation, and explicit route-leave disposal of observers, `rAF` loops, timers, media, and WebGL geometries/materials/textures.
2. **Design Reference & Art Direction Layer** *(Separated cleanly from `catalogue/index.json`)*
   - [references/design-reference-sources.md](references/design-reference-sources.md): Audited overview & access/paywall caveats for Awwwards, CSS Design Awards, The FWA, SiteInspire, Recent (formerly Godly), One Page Love, Mobbin, Refero, and Typewolf.
   - [references/reference-analysis-framework.md](references/reference-analysis-framework.md): 10-lens structural & craft analysis + anti-cloning adaptation rules.
   - [references/asset-direction.md](references/asset-direction.md): Provenance, attribution, trademark, and account limits across Unsplash, Pexels, Fontshare, Google Fonts, unDraw, Open Peeps, Hero Patterns, Poly Haven, Lucide/Heroicons, Mixkit, and Kenney Audio, plus photography & typography direction.
   - [references/whole-site-quality-assessment.md](references/whole-site-quality-assessment.md): Layout composition (explicit rules on when **not** to use cards), narrative content hygiene, UX journeys, and evidence-based whole-site QA.
3. **Animation Decision Intelligence & 12 Recipes** ([references/decision-framework.md](references/decision-framework.md), [recipes/INDEX.md](recipes/INDEX.md))
   - Distinguishes **browser mechanics**, **starting defaults** (`~20–30%` faster overlay exit heuristics matched on backdrops), and **engineering heuristics** across Vanilla HTML/CSS/JS, Astro, Vue 3/Nuxt, Svelte 5 (`{@render children}`), and React/Next.js (`LazyMotion` + `LayoutGroup` + `AnimatePresence` + `mountPjaxRouter`).
4. **Auditable Resource Catalogue (`schema_version` `2.2.0`)** ([catalogue/index.json](catalogue/index.json))
   - 27 entries categorized precisely via `category` + `resource_kind` (`animation-engine`, `utility-library`, `component-library`, `section-library`, `page-template`, `full-website-template`, `reference-only`), with separated `licence_scopes`, `availability` (`always` vs `udi-companion`), and `standalone_eligible`.
   - *Disclaimer (Not Legal Advice):* Provenance tracking supports engineering decisions only and does **not** constitute legal advice. Re-verify upstream terms before shipping commercial releases.

---

## Strict CLI Lookup (`scripts/lookup.mjs`)

`scripts/lookup.mjs` (`>= Node 18`, zero dependencies) strictly validates every argument and flag (exit `1` on unknown flags/values, missing values, or flag conflicts; exit `0` on valid queries including valid `0`-match searches):

```bash
node <skill-dir>/scripts/lookup.mjs --help
node <skill-dir>/scripts/lookup.mjs --framework astro --interaction accordion --complexity low --mode standalone
node <skill-dir>/scripts/lookup.mjs --resource-kind full-website-template --framework react
node <skill-dir>/scripts/lookup.mjs --category section-library --framework html
node <skill-dir>/scripts/lookup.mjs --framework vanilla --category animation-engine --interaction scroll-scrub --complexity high --commercial-use no-code-builder
```

**No-Node Fallback:** Read [catalogue/index.json](catalogue/index.json), require `standalone_eligible === true` outside UDI mode, exclude `EXCLUDED`, `UNVERIFIED`, `PAID_FEATURE_REQUIRED`, and `discovery-only`, check `resource_kind` + `commercial_constraints`, and load only the matching sheet (max `3` candidates).

---

## Five-Layer Verification & Maintenance

| Layer / Script | Command | Deps | Coverage |
| :--- | :--- | :--- | :--- |
| **Layer 1, 2 & 5** *(Structural, CLI & Regressions)* | `node tests/validate.mjs` | Zero (`Node >= 18`) | Frontmatter, `index.json` `v2.2.0` taxonomy (`HyperUI` `section-library`, utilities vs engines, `udi-local-vault` isolation), Markdown links, 12-recipe rules, strict `lookup.mjs` & `verify-catalogue.mjs` CLI/mock-npm drift validation, and `D1–D5` + `2.3` regression locks (`14/14`). |
| **Layer 3 & 4** *(Extracted Recipe DOM & Browser E2E)* | `node tests/browser.mjs` | Optional dev `playwright-core` | Supports `--browser <chromium|firefox|webkit>` and real browser execution across all 12 recipes plus PJAX direct nested URLs, head tag (`title`/`description`/`canonical`/`og:*`/`robots`/`lang`) + `aria-live` sync, cross-route `#hash` navigation (`/projects` -> `/projects/item#details`), reloads, `404`, `popstate` back/forward scroll & focus restoration, `AbortController` race cancellation, and `rAF`/listener teardown (`13/13`; skips if browser binary absent unless `--require-browser`). |
| **Framework Compilers & SSR** *(React, Vue 3, Svelte 5)* | `node tests/frameworks.mjs --require-compilers` | TypeScript, React 19, Vue 3, Svelte 5 | Compiles & SSR-executes representative framework fixtures (`tests/framework-fixtures/`: TSX typecheck + `renderToStaticMarkup`, `@vue/compiler-sfc` + `renderToString`, `svelte/compiler` + `svelte/server` `render()`) (`3/3` when compilers installed; skips gracefully otherwise unless `--require-compilers`). |
| **Layer 5 Whole-Site** *(Archetypes A–H)* | `node tests/whole-site.mjs` | Optional dev `playwright-core` | Renders & audits 8 whole-site archetypes (Simple landing, Business MPA, Creative portfolio routes, Restrained SaaS, A24-style PJAX site, Mobile commerce, Editorial, Standalone) at `1280px` & `320px` (`9/9`). |
| **Catalogue Freshness** *(Maintainer)* | `node scripts/verify-catalogue.mjs --network --strict` | Zero (`Node >= 18`) | Enforces positive-integer `--max-age-days` validation, rejects unknown/malformed flags, checks stale `last_verified`, broken URLs, GitHub SPDX alerts, and fails `--strict` on unexpected npm version drift unless exempted in `catalogue/version-exceptions.json` or `--allow-version-drift` (never auto-upgrades licences from HTTP `200`). |

CI runs automatically on push/PR via [.github/workflows/ci.yml](.github/workflows/ci.yml) across `structural-and-cli`, `framework-compile`, `browser-e2e-chromium`, `browser-e2e-firefox`, and `browser-e2e-webkit` jobs, with scheduled weekly upstream checks and `$GITHUB_STEP_SUMMARY` failure breakdowns in [.github/workflows/catalogue-freshness.yml](.github/workflows/catalogue-freshness.yml).

---

## Cross-Platform Compatibility & Honest Verification Matrix

| Target / Runtime | Scope Paths | Verification Status (`2026-12-14`) |
| :--- | :--- | :--- |
| **Google Antigravity** | `~/.agents/skills/animation-resource-library/` + `~/.gemini/config/skills/` | **Verified live** across UDI-integrated, standalone, and controlled A/B evaluation sessions + filesystem symlinks |
| **Claude Code** | `~/.claude/skills/animation-resource-library/` or `.claude/skills/` | **Structure verified** (`SKILL.md` frontmatter & symlink on disk); **live CLI runtime unverified** (`claude` binary absent on host) |
| **OpenAI Codex** | `~/.codex/skills/animation-resource-library/` or `.agents/skills/` | **Structure verified** (`SKILL.md` frontmatter & symlink on disk); **live CLI runtime unverified** (`codex` binary absent on host) |
| **Chromium Browser E2E** | Recipes `01–12`, PJAX & Whole-Site `A–H` | **Verified live in Chromium `159.0.8154.58`** (`13/13` browser E2E + `9/9` whole-site checks) |
| **Firefox & WebKit Engines** | `.github/workflows/ci.yml` (`browser-e2e-firefox`, `browser-e2e-webkit`) | **CI jobs configured; local execution unverified** (Firefox & WebKit binaries absent on host). Progressive API fallbacks documented in [references/accessibility-and-performance.md](references/accessibility-and-performance.md#4-cross-browser-progressive-apis--graceful-fallbacks). |
| **React 19 / Vue 3 / Svelte 5 Fixtures** | `tests/framework-fixtures/` (`ReactSharedDetail.tsx`, `VueFlipGrid.vue`, `SvelteDisclosureAndFlip.svelte`) | **Compiled & SSR-executed locally** via `tests/frameworks.mjs --require-compilers` (`tsc` TSX + `renderToStaticMarkup`, `@vue/compiler-sfc` + `renderToString`, `svelte/compiler` + `svelte/server` `render()`); **interactive client-side DOM click hydration in React/Vue/Svelte runtimes is not run directly by this harness**. |

### Quick Cross-Platform Installation

```bash
git clone https://github.com/nice-man-arch/animation-resource-library.git ~/.agents/skills/animation-resource-library
mkdir -p ~/.gemini/config/skills && ln -s ~/.agents/skills/animation-resource-library ~/.gemini/config/skills/animation-resource-library
mkdir -p ~/.claude/skills && ln -s ~/.agents/skills/animation-resource-library ~/.claude/skills/animation-resource-library
mkdir -p ~/.codex/skills && ln -s ~/.agents/skills/animation-resource-library ~/.codex/skills/animation-resource-library
```

## Licensing

- **Original Skill & Code ([LICENSE](LICENSE)):** MIT License (`Copyright (c) 2026 nice-man-arch`).
- **Third-Party Resources & Assets:** Retain their own original licences ([references/licensing-and-compliance.md](references/licensing-and-compliance.md), [references/asset-direction.md](references/asset-direction.md)).
