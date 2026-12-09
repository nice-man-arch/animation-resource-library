# Animation Resource Library

**Free and open source. No subscription, API key, paid MCP service or mandatory external account required to use the approved core library.**

`animation-resource-library` is a compact, offline-first implementation catalogue designed as a subordinate resource companion for **Ultimate Design Intelligence (UDI)** and other modular AI coding workflows. It helps an agent select, compare, licence-check, and adapt verified animation engines, animated components, interaction patterns, and structural templates—without taking over your project's design identity.

---

## What This Skill Is (and Is Not)

- **Implementation Companion, Not a Design System:** Provides vetted technical implementation options (at most 3 candidates per lookup) when browser-native CSS/DOM primitives cannot solve a specific requirement cleanly.
- **Strictly Subordinate to UDI:** When used alongside UDI, UDI remains the sole Design Director owning design philosophy, project `DESIGN.md`, Animation Level (`0–4`), layout, colour tokens, and typography. External resources must strip upstream demo palettes/glows and rebind to the project's own tokens.
- **Zero-Dependency Default Allowed:** Returning zero external JS/UI dependencies is an explicitly valid and often optimal outcome (e.g., documentation sites or clean HTML/CSS disclosures).

---

## Supported Frameworks

Routes candidates strictly by target framework so React-only code never leaks into Vue, Svelte, Astro, or plain HTML builds:

- **React / Next.js / React + Vite**
- **Vue 3 / Nuxt**
- **Svelte 5 / SvelteKit**
- **Astro** *(keeps static pages zero-JS; interactive islands only)*
- **Plain HTML, CSS & Vanilla JavaScript**

See [references/framework-compatibility.md](references/framework-compatibility.md) for stack-specific baselines and cross-framework guardrails.

---

## Catalogue Overview

All machine-readable metadata lives in [catalogue/index.json](catalogue/index.json), paired with selective Markdown sheets loaded only when relevant:

1. **Animation Engines** ([catalogue/animation-engines.md](catalogue/animation-engines.md))
   - **Native First:** CSS `@starting-style`, CSS Scroll-Driven (`view-timeline`), View Transitions API, WAAPI.
   - **Approved Free Core Engines:** `Motion` (`motion` / `motion-v`), `GSAP` (`Standard "No Charge" License`), `AutoAnimate`, `Anime.js`, plus optional `Lenis` and `dotLottie` (client/free Lottie Simple License assets only).
2. **Animated Components** ([catalogue/animated-components.md](catalogue/animated-components.md))
   - **React / Next.js / Vite:** `Motion Primitives` (`MIT`), `Origin UI` (`MIT`), `Magic UI` (`MIT`), `Animata` (`MIT`), `React Bits` (`MIT + Commons Clause`), `Animate UI` (`MIT + Commons Clause`).
   - **Vue / Nuxt:** `Inspira UI` (`MIT`).
   - **Svelte 5:** `Svelte 5 Animations` (`MIT`).
   - **Tailwind HTML / Cross-Stack:** `HyperUI` (`MIT`).
3. **UI Components & Interaction Patterns** ([catalogue/interaction-patterns.md](catalogue/interaction-patterns.md))
   - Dialogs, drawers, popovers, navigation, tabs, accordions, carousels, and micro-interactions across native HTML/CSS (`<dialog>`, `popover`, Anchor Positioning, scroll-snap) and selective primitives.
   - Optional sibling-skill integration notes (`modern-web-guidance`, `ultimate-design-intelligence`, `cinematic-ui`, `design-taste-frontend`, `react-animation-studio`, `twenty-first-dev`) used strictly if installed alongside this skill.
4. **Templates & Structural Starters** ([catalogue/templates.md](catalogue/templates.md))
   - Architectural references only (never aesthetic presets): `HyperUI`, `Starlight`, `Fumadocs`, `shadcn-admin`, `Chronicle`, `Vercel Examples` (per-directory licence check), and individually vetted MIT `Astro Themes`.
5. **Future-Expansion Backlog** ([references/future-expansion-backlog.md](references/future-expansion-backlog.md))
   - Media, audio, SVG illustrations, shaders, and charting engines intentionally deferred outside v1.

---

## How the Lookup Script Works

`scripts/lookup.mjs` is a zero-dependency Node CLI (`>= Node 18` ESM) that queries `catalogue/index.json` completely offline and enforces a strict cap of at most 3 results per query:

```bash
# Filter animated components by framework (handles aliases like nuxt -> vue, sveltekit -> svelte, html -> vanilla)
node scripts/lookup.mjs --framework react --category animated-component
node scripts/lookup.mjs --framework vue --category animated-component
node scripts/lookup.mjs --framework svelte --category animated-component

# Restrict strictly to unconditional PERMISSIVE (MIT/ISC/Apache/CC0) resources
node scripts/lookup.mjs --framework react --permissive-only --category animated-component

# Query structural templates or native/JS engines
node scripts/lookup.mjs --framework astro --category template
node scripts/lookup.mjs --framework nextjs --category animation-engine

# JSON output for programmatic inspection
node scripts/lookup.mjs --framework vanilla --json
```

Standard lookups automatically exclude `EXCLUDED`, `UNVERIFIED`, `PAID_FEATURE_REQUIRED`, and `discovery-only` (`21st.dev`) entries so free core queries never recommend paid subscriptions or blocked licences. Opt-in flags (`--include-paid`, `--include-discovery`, `--include-excluded`) exist strictly for explicit auditing.

---

## Installation & Usage

### Install as a Skill (Antigravity / Compatible Agent Harnesses)

Clone directly into your skills directory:

```bash
git clone https://github.com/nice-man-arch/animation-resource-library.git ~/.agents/skills/animation-resource-library
```

If using Antigravity/Gemini discovery symlinks:

```bash
ln -s ~/.agents/skills/animation-resource-library ~/.gemini/config/skills/animation-resource-library
```

Or copy/clone the folder into a repository's `.agents/skills/animation-resource-library/` for project-local use.

### Using With Antigravity & UDI

1. **With UDI:** Keep UDI (`ultimate-design-intelligence`) as the primary Design Director for discovery interviews, `DESIGN.md`, Animation Level, and QA. UDI invokes `animation-resource-library` only when native CSS and installed sibling skills leave a concrete implementation gap.
2. **Standalone:** Ask Antigravity to follow `animation-resource-library`'s 3-stage workflow (`SKILL.md` → `scripts/lookup.mjs` → inspect individual upstream file source → adapt tokens and test reduced motion).
3. **Optional Sibling Skills:** Integrations referencing `modern-web-guidance`, `ultimate-design-intelligence`, `cinematic-ui`, `design-taste-frontend`, `react-animation-studio`, or `twenty-first-dev` are completely optional and activate only when those companion skills are installed on your machine.

---

## Licensing & Commercial-Use Policy

- **This Repository (`LICENSE`):** The skill architecture, `SKILL.md`, `catalogue/index.json` schema/entries, `scripts/lookup.mjs`, and original documentation are licensed under the **MIT License** (`Copyright (c) 2026 nice-man-arch`).
- **Third-Party Resources:** Every external engine, component library, template, and asset retains its own original copyright and licence. Inclusion in `catalogue/index.json` does **not** re-license third-party code under MIT.
- **Six-State Classification** ([references/licensing-and-compliance.md](references/licensing-and-compliance.md)):
  - `PERMISSIVE` — MIT, ISC, Apache-2.0, CC0.
  - `PERMISSIVE_WITH_CONDITIONS` — Commercial sites/apps permitted with specific conditions preserved verbatim (e.g., GSAP's restriction against competing visual no-code animation builders; React Bits & Animate UI's Commons Clause prohibition on reselling UI kits/templates; Astro Themes & Vercel Examples per-repo inspection).
  - `ATTRIBUTION_REQUIRED` — Commercial use requires visible credit.
  - `PAID_FEATURE_REQUIRED` — Excluded from default lookup (e.g., Rive clean unbranded editor exports; `21st.dev` subscription tiers).
  - `UNVERIFIED` / `EXCLUDED` — Blocked from commercial recommendations (e.g., `Cruip` missing repo `LICENSE` / GPL ambiguity; `Aceternity UI`; `Shadertoy` `CC BY-NC-SA` default).

---

## Contributing & Reporting Outdated Links or Licence Changes

Pull requests and issues are welcome for:
- Updating version pins or broken repository links in `catalogue/index.json`.
- Reporting upstream licence changes (e.g., if a `PERMISSIVE` project introduces Commons Clause, NC restrictions, or paid-only walls).
- Adding verified MIT/ISC/Apache multi-framework resources (especially Vue, Svelte, Astro, or vanilla Web Components).

When reporting an outdated link or licence shift, open a GitHub issue with the `catalogue/index.json` entry `id`, upstream repository URL, and a direct link to the updated `LICENSE` file.
