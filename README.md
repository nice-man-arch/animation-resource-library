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

### What ARL Does Not Do
- **No Global Aesthetic Preset:** Does not force editorial minimalism, dark themes, or card grids across unrelated projects.
- **No Competing Design Authority:** When UDI is installed, ARL never overrides `DESIGN.md` or runs a competing design interview.
- **No Paid Gatekeeping:** Never requires subscriptions, API keys, or hosted MCP services for its core library.
- **No Legal Clearance:** Provenance metadata and automated checks support engineering triage only and never grant legal clearance.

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

**Honest Reporting Rule (`PASS` / `FAIL` / `SKIP`):** Every test script reports `passed`, `failed`, `skipped`, and `executed` (`passed + failed`) as distinct states via `--json`. Skipped checks are **never** counted in pass totals, and passing `--require-browser` or `--require-compilers` causes missing binaries/compilers to exit `1` rather than skip. Counts below were generated from an actual run on `Linux x86_64` (`Node v26.14.0`, commit `e28fc66`):

| Layer / Script | Command | Deps | Coverage |
| :--- | :--- | :--- | :--- |
| **Layer 1, 2 & 5** *(Structural, CLI & Regressions)* | `node tests/validate.mjs` | Zero (`Node >= 18`) | Frontmatter, `package.json`/`SKILL.md`/`index.json` version sync, `index.json` `schema_version` `2.2.0` taxonomy, Markdown links, 12-recipe rules, strict `lookup.mjs` & `verify-catalogue.mjs` CLI validation, `inspect-site.mjs` CLI, and `D1–D5` + `2.3` regression locks (**`15/15` executed**). |
| **UDI Boundary** *(Subordination & Conflict)* | `node tests/udi-boundary.mjs` | Zero (`Node >= 18`) | `DESIGN.md` SHA-256 immutability, zero stray workspace writes, missing/contradictory `ARL_UDI_DECISION_CONFLICT:` reporting, and standalone isolation (**`4/4` executed**). |
| **Layer 3 & 4** *(Extracted Recipe DOM & Browser E2E)* | `node tests/browser.mjs` | Optional dev `playwright-core` | Supports `--browser <chromium|firefox|webkit>`, `--json`, and `--artifact-dir` across all 12 recipes + PJAX metadata/hash/`popstate`/error fallbacks (**`13/13` executed** in Chromium; skips if browser binary absent unless `--require-browser`). |
| **Framework Compilers, SSR & Hydration** *(React, Vue 3, Svelte 5)* | `node tests/frameworks.mjs --require-compilers` | TypeScript, React 19, Vue 3, Svelte 5 | Compiles & SSR-executes representative fixtures (`tests/framework-fixtures/`), verifies React SSR first-paint visibility (`opacity !== 0`), and runs live Chromium DOM hydration for Vue 3 & Svelte 5 (**`4/4` executed**; skips gracefully unless `--require-compilers`). |
| **Layer 5 Whole-Site** *(Archetypes A–H)* | `node tests/whole-site.mjs` | Optional dev `playwright-core` | Renders & audits 8 whole-site archetypes at `1280px` & `320px` (**`9/9` executed** in Chromium). |
| **Site Render Inspector** *(Optional)* | `node scripts/inspect-site.mjs --url <url> --out <dir>` | Optional dev `playwright-core` | Captures `1280×800` & `375×812` PNGs and checks `MOT-01`, `LAY-01`, `scaleRatio`, broken images, and page errors. |
| **Catalogue Freshness** *(Maintainer)* | `node scripts/verify-catalogue.mjs --network --strict` | Zero (`Node >= 18`) | Enforces `--max-age-days`, optional `GITHUB_TOKEN`, strict `--allow-rate-limited` gating, npm `license` comparison, `catalogue/version-exceptions.json`, and `--allow-version-drift`. |

CI runs automatically on push/PR via [.github/workflows/ci.yml](.github/workflows/ci.yml) using `scripts/check-test-manifest.mjs` (asserting `executed === expected` from [tests/manifest.json](tests/manifest.json) with `skipped === 0`) across `structural-and-cli` (`ubuntu-latest`, `macos-latest`, `windows-latest`), `framework-compile`, `browser-e2e-chromium`, `browser-e2e-firefox`, and `browser-e2e-webkit` (uploading failure screenshots/logs/summaries), with scheduled weekly upstream checks in [.github/workflows/catalogue-freshness.yml](.github/workflows/catalogue-freshness.yml).

---

## Tested-Host Matrix (`2026-12-15`)

| Host / Runtime | Host Version | OS | Node Version | Command | Executed Count | Date |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Google Antigravity** | Local workspace runtime | Linux `x86_64` | `v26.14.0` | `node scripts/check-test-manifest.mjs validate && udi-boundary && frameworks --require-compilers && browser --browser chromium --require-browser && whole-site --require-browser` | `15 + 4 + 4 + 13 + 9` (`45/45`) | `2026-12-15` |
| **Claude Code CLI** | `not run` *(binary absent)* | Linux `x86_64` | — | — | `not run` | `2026-12-15` |
| **OpenAI Codex CLI** | `not run` *(binary absent)* | Linux `x86_64` | — | — | `not run` | `2026-12-15` |
| **GitHub Actions CI (Chromium / Firefox / WebKit)** | GitHub-hosted `ubuntu-24.04` | Linux `x86_64` | `v22` | `scripts/check-test-manifest.mjs browser --browser <engine> --require-browser` | `13` per engine + `9` whole-site | `2026-12-14` |
| **GitHub Actions CI (Windows / macOS CLI)** | GitHub-hosted runners | Windows / macOS | `v22` | `node tests/validate.mjs` | `15` (`validate`) | `2026-12-14` |

### Cross-Platform Installation (Linux, macOS & Windows)

#### Linux & macOS (bash / zsh)
```bash
git clone https://github.com/nice-man-arch/animation-resource-library.git ~/.agents/skills/animation-resource-library

# Google Antigravity
mkdir -p ~/.gemini/config/skills && ln -s ~/.agents/skills/animation-resource-library ~/.gemini/config/skills/animation-resource-library

# Claude Code (personal; or copy/clone into .claude/skills/animation-resource-library per project)
mkdir -p ~/.claude/skills && ln -s ~/.agents/skills/animation-resource-library ~/.claude/skills/animation-resource-library

# OpenAI Codex (personal; or copy/clone into .agents/skills/animation-resource-library per project)
mkdir -p ~/.codex/skills && ln -s ~/.agents/skills/animation-resource-library ~/.codex/skills/animation-resource-library
```

#### Windows (PowerShell)
Windows symlinks require Developer Mode or an elevated shell; if symlinks are disabled, clone or `Copy-Item -Recurse` directly into the target skill path:
```powershell
git clone https://github.com/nice-man-arch/animation-resource-library.git "$env:USERPROFILE\.agents\skills\animation-resource-library"

# Google Antigravity / Claude Code / Codex (PowerShell with Developer Mode enabled)
New-Item -ItemType Directory -Force "$env:USERPROFILE\.gemini\config\skills", "$env:USERPROFILE\.claude\skills", "$env:USERPROFILE\.codex\skills" | Out-Null
New-Item -ItemType SymbolicLink -Path "$env:USERPROFILE\.gemini\config\skills\animation-resource-library" -Target "$env:USERPROFILE\.agents\skills\animation-resource-library"
New-Item -ItemType SymbolicLink -Path "$env:USERPROFILE\.claude\skills\animation-resource-library" -Target "$env:USERPROFILE\.agents\skills\animation-resource-library"
New-Item -ItemType SymbolicLink -Path "$env:USERPROFILE\.codex\skills\animation-resource-library" -Target "$env:USERPROFILE\.agents\skills\animation-resource-library"
```

## Licensing

- **Original Skill & Code ([LICENSE](LICENSE)):** MIT License (`Copyright (c) 2026 nice-man-arch`).
- **Third-Party Resources & Assets:** Retain their own original licences ([references/licensing-and-compliance.md](references/licensing-and-compliance.md), [references/asset-direction.md](references/asset-direction.md)).
