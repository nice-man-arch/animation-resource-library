# Animation Resource Library

**Free and open source. No subscription, API key, paid MCP service or mandatory external account required to use the approved core library.**

`animation-resource-library` is an offline-first **animation engineering playbook, decision framework, and licence-audited implementation catalogue** designed for **Google Antigravity**, **Claude Code**, and **OpenAI Codex**. It operates either **standalone** (default when UDI is not installed) or subordinate to **Ultimate Design Intelligence (UDI)**.

---

## Operating Modes

| Mode | When Used | Behaviour |
| :--- | :--- | :--- |
| **Standalone Mode** *(default when UDI absent)* | When UDI is **not** installed or `--mode standalone` is passed | Operates independently with zero `DESIGN.md` or sibling dependencies. Infers framework, packages, and task requirements from the prompt + workspace, applies restrained defaults without inventing an aesthetic, and strictly **excludes** UDI local companion entries. |
| **UDI-Integrated Mode** | When `ultimate-design-intelligence/SKILL.md` is installed (or `--mode udi`) | UDI remains sole Design Director owning `DESIGN.md`, Animation Level (`0–4`), colours, and typography. Never runs a competing interview or Decision Register. |

- **Native-First Floor:** Returning `0` new external npm dependencies is always valid whenever native CSS/WAAPI (`@starting-style`, `<dialog>`, `popover="auto"`, `<details>::details-content`, `view-timeline`, View Transitions) or framework built-ins (`Vue <TransitionGroup>`, `Svelte flip/transition`) solve the task cleanly.

---

## Core Engineering Components

1. **Animation Decision Intelligence** ([references/decision-framework.md](references/decision-framework.md))
   - Nine pre-implementation questions covering compositor vs layout cost, triggers, interaction purpose, finite vs scroll-scrubbed vs ambient pause loops, CSS vs WAAPI vs JS engine routing, existing dependency reuse, coarse-pointer mobile safety, `prefers-reduced-motion`, and SSR/no-JS visibility.
   - Explicitly separates **browser mechanics**, **tunable starting defaults** (`~20–30%` faster exit heuristics matched on backdrops), and **engineering heuristics** (layer area GPU tile impact of `will-change`, batch stagger reset, when distance-based timing helps vs hurts) without pseudophysical claims.
2. **Original Animation Recipe Library** ([recipes/INDEX.md](recipes/INDEX.md))
   - **12 modular recipes** across Vanilla HTML/CSS/JS, Astro, Vue 3/Nuxt, Svelte 5 (`{@render children}`), and React/Next.js (`LazyMotion` + `LayoutGroup` + `AnimatePresence`):
     - [01 — Viewport-Batched Staggered Scroll Reveals](recipes/staggered-scroll-reveals.md)
     - [02 — Top-Layer Modal, Dialog & Popover Transitions](recipes/modal-dialog-popover-transitions.md)
     - [03 — Smooth Expand / Collapse & Accordion Disclosures](recipes/expand-collapse-disclosure.md)
     - [04 — Interruptible FLIP List & Grid Reordering](recipes/layout-list-reordering.md)
     - [05 — Cross-Document & SPA Page Transitions](recipes/page-transitions.md)
     - [06 — Collision-Safe Shared-Element Transitions](recipes/shared-element-transitions.md)
     - [07 — CSS-First Scroll Progress & Restrained Parallax / Storytelling](recipes/scroll-parallax-storytelling.md)
     - [08 — Sliding Navigation Pills, Sticky Morph Headers & Drawers](recipes/navigation-active-indicators.md)
     - [09 — Accessible Text & Split-Line Typography Reveals](recipes/text-typography-choreography.md)
     - [10 — Tactile Card Lift, Image Mask Reveals & Fine-Pointer Highlight](recipes/card-image-interactions.md)
     - [11 — Touch-Safe Pointer Drag Rails & Restrained Cursor Cues](recipes/pointer-drag-gestures.md)
     - [12 — Stateful Micro-Interactions, Press Detent & Honest Progress Feedback](recipes/microinteractions-loading-feedback.md)
3. **Auditable Resource Catalogue (`schema_version` `2.1.0`)** ([catalogue/index.json](catalogue/index.json))
   - 27 entries separating `licence_scopes` (`package_or_code`, `assets`, `templates_or_pro`, `hosted_service`), verified upstream `licence_url` targets, `availability` (`always` vs `udi-companion`), `standalone_eligible`, `npm_package`, `commercial_constraints`, and known packaging quirks (such as `vercel/examples` lowercase root `license.md` and `ibelick/motion-primitives` British `LICENCE.md`).
   - *Disclaimer (Not Legal Advice):* Provenance tracking supports engineering decisions only and does **not** constitute legal advice. Re-verify upstream terms before shipping commercial releases.

---

## Strict CLI Lookup (`scripts/lookup.mjs`)

`scripts/lookup.mjs` is a zero-dependency Node ESM CLI (`>= Node 18`) that validates every flag and argument strictly (exiting `1` on invalid flags, unknown values, missing values, or flag conflicts; exiting `0` only on valid queries including valid `0`-match searches):

```bash
# 1. Inspect full flag list, accepted enums, aliases & examples
node <skill-dir>/scripts/lookup.mjs --help

# 2. Standalone native-first check (strictly excludes udi-local-vault)
node <skill-dir>/scripts/lookup.mjs --framework astro --interaction accordion --complexity low --mode standalone

# 3. Strict SaaS React lookup enforcing accessibility + lightweight budget
node <skill-dir>/scripts/lookup.mjs --framework react --category animated-component --perf lightweight --a11y-strict

# 4. Commercial no-code visual builder (blocks GSAP builder clause, surfaces MIT Anime.js)
node <skill-dir>/scripts/lookup.mjs --framework vanilla --category animation-engine --interaction scroll-scrub --complexity high --commercial-use no-code-builder

# 5. Reuse already-installed packages & penalize competing engines
node <skill-dir>/scripts/lookup.mjs --framework nextjs --interaction shared-element --deps motion --mode standalone
```

**No-Node Fallback:** Read [catalogue/index.json](catalogue/index.json), require `standalone_eligible === true` outside UDI mode, filter out `EXCLUDED`, `UNVERIFIED`, `PAID_FEATURE_REQUIRED`, and `discovery-only`, check `commercial_constraints`, and read only the matching recipe or category sheet (max `3` candidates).

---

## Layered Testing & Catalogue Maintenance

| Test Layer | Command | Dependencies | What It Verifies |
| :--- | :--- | :--- | :--- |
| **Layer 1, 2 & 5** *(Structural, CLI & Regressions)* | `node tests/validate.mjs` | Zero (`Node >= 18`) | Frontmatter & CLI docs, `index.json` `v2.1.0` schema, relative Markdown links, 12-recipe section/syntax rules, CLI positive/negative/conflict/mode cases, regression locks (`D1`–`D5`). |
| **Layer 3 & 4** *(Extracted Recipe DOM & Browser E2E)* | `node tests/browser.mjs` | Optional dev-only `playwright-core` | Serves real HTML pages extracted directly from `recipes/*.md`, testing scroll reveals, `<dialog>` focus return, `[popover]`, Grid `0fr`, FLIP rapid cancel, `ViewTransition` `skipTransition()`, `overflow: clip` sticky, ARIA word splitting, `AbortController` teardown, `runAsyncAction` rejection recovery, and `prefers-reduced-motion`. Skips cleanly if Playwright is not installed (`--require-browser` fails on missing Playwright in CI). |
| **Catalogue Freshness** *(Maintainer)* | `node scripts/verify-catalogue.mjs --network` | Zero (`Node >= 18`) | Checks `last_verified` staleness, broken URLs, npm registry versions, and GitHub SPDX alerts for human review (never auto-upgrades licences from HTTP 200). |

CI runs automatically on push/PR via [.github/workflows/ci.yml](.github/workflows/ci.yml), with scheduled weekly upstream checks in [.github/workflows/catalogue-freshness.yml](.github/workflows/catalogue-freshness.yml).

---

## Cross-Platform Compatibility & Current Verification Matrix

One canonical `SKILL.md` installation works without platform forks or custom MCPs:

| Target / Runtime | Scope Paths | Verification Status (`2026-12-10`) |
| :--- | :--- | :--- |
| **Google Antigravity** | `~/.agents/skills/animation-resource-library/` + `~/.gemini/config/skills/` | **Verified live** across UDI-integrated & standalone evaluation sessions + filesystem symlinks |
| **Claude Code** | `~/.claude/skills/animation-resource-library/` or `.claude/skills/` | **Structure verified** (`SKILL.md` YAML frontmatter & personal symlink on disk); **live CLI runtime unverified** (`claude` binary not installed on host) |
| **OpenAI Codex** | `~/.codex/skills/animation-resource-library/` or `.agents/skills/` | **Structure verified** (`SKILL.md` YAML frontmatter & personal symlink on disk); **live CLI runtime unverified** (`codex` binary not installed on host) |
| **Vanilla HTML/CSS/JS Recipes** | Recipes `01–12` | **Verified live in headless Chromium `158.0.8127.107`** (`10/10` extracted E2E suites + `node --check`); **Firefox & WebKit unverified** (binaries absent on host) |
| **React / Vue 3 / Svelte 5 Snippets** | Framework excerpts in Recipes `01`, `03`, `04`, `06`, `08` | **Static audit only** — not compiled/executed inside external React/Vue/Svelte build toolchains in this repository |

### Quick Cross-Platform Installation

```bash
git clone https://github.com/nice-man-arch/animation-resource-library.git ~/.agents/skills/animation-resource-library

# Google Antigravity
mkdir -p ~/.gemini/config/skills && ln -s ~/.agents/skills/animation-resource-library ~/.gemini/config/skills/animation-resource-library

# Claude Code
mkdir -p ~/.claude/skills && ln -s ~/.agents/skills/animation-resource-library ~/.claude/skills/animation-resource-library

# OpenAI Codex
mkdir -p ~/.codex/skills && ln -s ~/.agents/skills/animation-resource-library ~/.codex/skills/animation-resource-library
```

Optional sibling skills (`ultimate-design-intelligence`, `modern-web-guidance`, `cinematic-ui`, `design-taste-frontend`, `react-animation-studio`, `twenty-first-dev`) remain external and activate only when installed alongside this skill.

---

## Licensing & Contributing

- **This Repository ([LICENSE](LICENSE)):** MIT License (`Copyright (c) 2026 nice-man-arch`).
- **Third-Party Resources:** Every referenced engine, UI library, and template retains its own copyright and licence ([references/licensing-and-compliance.md](references/licensing-and-compliance.md)).
