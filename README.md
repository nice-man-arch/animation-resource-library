# Animation Resource Library

**Free and open source. No subscription, API key, paid MCP service or mandatory external account required to use the approved core library.**

`animation-resource-library` is an offline-first **animation engineering playbook, decision framework, and licence-audited implementation catalogue** designed for **Google Antigravity**, **Claude Code**, and **OpenAI Codex**. It works either **standalone** or as a subordinate resource pillar for **Ultimate Design Intelligence (UDI)**.

Rather than merely indexing third-party showcase kits, it starts with interactive **Decision Intelligence**, prioritizes **12 original cross-framework recipes** across Vanilla HTML/CSS/JS, Astro, Vue 3/Nuxt, Svelte 5/SvelteKit, and React/Next.js, and falls back to external libraries only when native browser APIs and existing packages leave a verified gap.

---

## Operating Modes

| Mode | When Used | Behaviour |
| :--- | :--- | :--- |
| **UDI-Integrated Mode** | When `ultimate-design-intelligence` (UDI) / project `DESIGN.md` is active | UDI remains sole Design Director owning philosophy, `DESIGN.md`, Animation Level (`0–4`), colours, and typography. Never runs a competing interview or Decision Register. |
| **Standalone Mode** | When UDI is **not** installed | Operates independently. Infers framework, packages, and task requirements from the prompt + workspace, applies restrained motion without inventing an aesthetic, and never assumes `DESIGN.md` exists. |

- **Native-First Floor:** Returning `0` new external npm dependencies is always encouraged whenever native CSS/WAAPI (`@starting-style`, `<dialog>`, `<details>::details-content`, `view-timeline`, View Transitions) or framework built-ins (`Vue <TransitionGroup>`, `Svelte flip/transition`) solve the task.
- **No Preset Leakage:** External components strip upstream dark-glow/gradient defaults and adapt to the project's tokens.

---

## Architecture & Original Engineering Content

1. **Animation Decision Intelligence** ([references/decision-framework.md](references/decision-framework.md))
   - Structured pre-implementation reasoning across 9 core questions (what moves cleanly on compositor layers, trigger semantics, finite vs continuous/scrubbed vs ambient pause loops, CSS vs WAAPI vs JS engine selection, existing dependency reuse, coarse-pointer mobile safety, `prefers-reduced-motion`, and SSR/no-JS visibility resilience).
   - Context-derived timing and easing table plus explicit prevention of common bugs (global index stagger starvation, missing `allow-discrete`, `overflow: hidden` breaking `sticky`/`view-timeline`, fragmented screen-reader word splits, duplicate `view-transition-name` crashes).
2. **Original Animation Recipe Library** ([recipes/INDEX.md](recipes/INDEX.md))
   - **12 modular, progressive-disclosure recipes** covering all core interaction families:
     - [01 — Viewport-Batched Staggered Scroll Reveals](recipes/staggered-scroll-reveals.md) (`IntersectionObserver`, `@media (scripting: enabled)`, React `LazyMotion`)
     - [02 — Top-Layer Modal, Dialog & Popover Transitions](recipes/modal-dialog-popover-transitions.md) (`<dialog>`, `@starting-style`, `allow-discrete`, `overscroll-behavior`)
     - [03 — Smooth Expand / Collapse & Accordion Disclosures](recipes/expand-collapse-disclosure.md) (`<details>::details-content`, CSS Grid `0fr -> 1fr`, Svelte `slide`)
     - [04 — Interruptible FLIP List & Grid Reordering](recipes/layout-list-reordering.md) (Vue `<TransitionGroup>`, Svelte `flip`, Vanilla WAAPI FLIP)
     - [05 — Cross-Document & SPA Page Transitions](recipes/page-transitions.md) (`@view-transition`, Astro `<ClientRouter />`, `startViewTransition`)
     - [06 — Collision-Safe Shared-Element Transitions](recipes/shared-element-transitions.md) (one-shot `view-transition-name` lifecycle + React `LayoutGroup`)
     - [07 — CSS-First Scroll Progress & Parallax / Storytelling](recipes/scroll-parallax-storytelling.md) (`scroll()`, `view-timeline`, `overflow: clip`, `GSAP matchMedia()`)
     - [08 — Sliding Navigation Pills, Sticky Morph Headers & Drawers](recipes/navigation-active-indicators.md) (`anchor-name`, `IntersectionObserver` sentinel, `<dialog>` drawer, `layoutId`)
     - [09 — Accessible Text & Split-Line Typography Reveals](recipes/text-typography-choreography.md) (`aria-label` + `aria-hidden` word masks, `0.12em` descender safety)
     - [10 — Tactile Card Lift, Image Mask Reveals & Fine-Pointer Highlight](recipes/card-image-interactions.md) (`@media (hover: hover) and (pointer: fine)`, `rAF` `--mx`/`--my`, `:has(:focus-visible)`)
     - [11 — Touch-Safe Pointer Drag Rails & Restrained Cursor Cues](recipes/pointer-drag-gestures.md) (`scroll-snap-type`, `touch-action: pan-y`, mouse-only `setPointerCapture`)
     - [12 — Stateful Micro-Interactions, Press Detent & Honest Progress Feedback](recipes/microinteractions-loading-feedback.md) (`grid-template-areas` width-locked async buttons, `aria-busy`, `<progress>`)
3. **Auditable Resource Catalogue (`schema_version` `2.0.0`)** ([catalogue/index.json](catalogue/index.json))
   - Each of the 27 entries separates `licence_scopes` across `package_or_code`, `assets`, `templates_or_pro`, and `hosted_service`, links directly to upstream verified `licence_url` files (`HTTP 200` checked `2026-12-09`), and records `provides`, `problems_solved`, `best_use_cases`, `interaction_types`, `complexity`, `performance_profile`, `accessibility_score`, `commercial_constraints`, `known_limitations`, and `maintenance_status`.
   - Supporting sheets: [animation-engines.md](catalogue/animation-engines.md), [animated-components.md](catalogue/animated-components.md), [interaction-patterns.md](catalogue/interaction-patterns.md), [templates.md](catalogue/templates.md), and [future-expansion-backlog.md](references/future-expansion-backlog.md).

---

## Smart Decision Lookup (`scripts/lookup.mjs`) & Fallback

`scripts/lookup.mjs` is a zero-dependency Node CLI (`>= Node 18` ESM) that runs offline from any project working directory (`import.meta.url`-resolved) and ranks candidates using weighted scoring (never blind JSON file order):

```bash
# 1. Native-first check (recommends recipes + 0 external packages when native solves it)
node <skill-dir>/scripts/lookup.mjs --framework astro --interaction accordion --complexity low

# 2. Strict SaaS React lookup enforcing accessibility + lightweight budget
node <skill-dir>/scripts/lookup.mjs --framework react --category animated-component --perf lightweight --a11y-strict

# 3. Restrictive commercial SaaS visual builder (automatically blocks GSAP's builder clause)
node <skill-dir>/scripts/lookup.mjs --framework vanilla --category animation-engine --interaction scroll-scrub --complexity high --commercial-use no-code-builder

# 4. Commercial UI kit/template resale (automatically blocks Commons Clause kits)
node <skill-dir>/scripts/lookup.mjs --framework react --category animated-component --commercial-use saas-resell-ui

# 5. Reuse already-installed packages & penalize competing second animation engines
node <skill-dir>/scripts/lookup.mjs --framework nextjs --interaction scroll-scrub --complexity high --deps gsap
```

**No-Node / Read-Only Fallback:** When Node/shell execution is unavailable, inspect [catalogue/index.json](catalogue/index.json) directly, exclude `EXCLUDED`, `UNVERIFIED`, `PAID_FEATURE_REQUIRED`, and `discovery-only` entries (`21st-dev-discovery`), check `commercial_constraints`, and load **only** the single matching recipe/category Markdown sheet (max `3` candidates).

---

## Self-Validation Suite

Run the built-in zero-dependency validation checks on any cloned copy:

```bash
node tests/validate.mjs
```

Checks verified automatically (`5/5` suites):
1. `SKILL.md` YAML frontmatter & progressive-disclosure line budget (`<= 65` lines).
2. `catalogue/index.json` `v2.0.0` schema completeness & `licence_scopes` separation across all 27 entries.
3. Zero broken relative Markdown links across all directories.
4. All 12 recipes contain all 10 required sections, `prefers-reduced-motion` guidance, balanced CSS braces, and syntax-valid Vanilla JS ESM blocks (`node --check`).
5. `lookup.mjs` constraint gates (native-first docs/SaaS 0-dep, GSAP excluded on `no-code-builder`, Commons Clause excluded on `saas-resell-ui`, React isolated from Vue/Svelte, paid/excluded blocked by default).

---

## Cross-Platform Compatibility & Testing Status

One canonical `SKILL.md` installation works without platform forks or custom MCPs:

| Platform | Personal Scope | Project Scope | Invocation | Verification Status (`2026-12-09`) |
| :--- | :--- | :--- | :--- | :--- |
| **Google Antigravity** | `~/.agents/skills/animation-resource-library/` + `~/.gemini/config/skills/` | `.agents/skills/animation-resource-library/` | Automatic matching or prompt reference | **Verified live** in UDI-integrated & standalone simulation sessions (`A–F`) + filesystem symlinks |
| **Claude Code** | `~/.claude/skills/animation-resource-library/` | `.claude/skills/animation-resource-library/` | Automatic matching or `/animation-resource-library` | **Structure verified** (`SKILL.md` frontmatter, personal symlink, project `.claude/skills/` lookup); **live CLI runtime not tested** (`claude` binary not installed on test host) |
| **OpenAI Codex** | `~/.codex/skills/animation-resource-library/` or `~/.agents/skills/` | `.agents/skills/animation-resource-library/` | Implicit matching or `$animation-resource-library` | **Structure verified** (`SKILL.md` frontmatter, personal symlink, project `.agents/skills/` lookup); **live CLI runtime not tested** (`codex` binary not installed on test host) |

---

## Platform-Specific Installation

Clone once and symlink into each client so updates stay in sync:

```bash
git clone https://github.com/nice-man-arch/animation-resource-library.git ~/.agents/skills/animation-resource-library

# Google Antigravity
mkdir -p ~/.gemini/config/skills
ln -s ~/.agents/skills/animation-resource-library ~/.gemini/config/skills/animation-resource-library

# Claude Code (personal; for repo-local use .claude/skills/animation-resource-library)
mkdir -p ~/.claude/skills
ln -s ~/.agents/skills/animation-resource-library ~/.claude/skills/animation-resource-library

# OpenAI Codex (personal; Codex also reads ~/.agents/skills/ and repo .agents/skills/ natively)
mkdir -p ~/.codex/skills
ln -s ~/.agents/skills/animation-resource-library ~/.codex/skills/animation-resource-library
```

Optional sibling skills (`ultimate-design-intelligence`, `modern-web-guidance`, `cinematic-ui`, `design-taste-frontend`, `react-animation-studio`, `twenty-first-dev`) activate only when installed alongside this skill.

---

## Honest Capabilities & Limitations

- **What this skill guarantees:** Strict native-first engineering decisions, reusable framework-appropriate recipes free of common SSR/a11y/touch/View-Transition bugs, weighted constraint-aware package selection, and auditable licence scope separation (`MIT` vs `MIT + Commons Clause` vs GSAP builder exclusion vs paid tiers).
- **Explicit limitations:**
  - `tests/validate.mjs` validates **Vanilla JS ESM syntax, CSS brace symmetry, schema completeness, link integrity, and lookup logic** statically—it does **not** run a React/Vue/Svelte TypeScript compiler (`tsc`/`vite build`) or headless browser frame-timing benchmarks against JSX/Vue/Svelte recipe excerpts inside this repository.
  - Upstream npm/GitHub licences were verified via live HTTP `200` checks on `2026-12-09`, but upstream maintainers can re-license future commits—always re-check the pinned `licence_url` before shipping new commercial builds.
  - Paid/discovery tiers (`Rive` unbranded exports, `Motion+`, `Magic UI Pro`, `React Bits Pro`, `21st.dev`, `Aceternity UI`, ambiguous `Cruip`) remain excluded by default and are not verified for paid workflows.

---

## Licensing & Contributing

- **This Repository ([LICENSE](LICENSE)):** MIT License (`Copyright (c) 2026 nice-man-arch`) covers the skill structure, `SKILL.md`, `catalogue/index.json` schema/metadata, recipes, tests, and `scripts/lookup.mjs`.
- **Third-Party Resources:** Every referenced engine, UI library, and template retains its own copyright and licence ([references/licensing-and-compliance.md](references/licensing-and-compliance.md)).
- Pull requests and issues updating `last_verified`, broken `licence_url` paths, or framework-native recipes are welcome.
