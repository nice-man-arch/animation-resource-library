---
name: animation-resource-library
description: >-
  Animation engineering playbook and licence-verified implementation catalogue covering decision
  reasoning, 12 multi-framework CSS/WAAPI/JS recipes, and curated libraries across React, Next.js,
  Vite, Astro, Vue, Svelte, and Vanilla HTML/CSS/JS. Works standalone or subordinate to Ultimate
  Design Intelligence (UDI). Use when designing motion behavior or filling verified library gaps.
---

# Animation & Resource Library

Offline-first animation engineering skill across React, Next.js, Vite, Astro, Vue, Svelte, and Vanilla HTML/CSS/JS. Requires zero MCP servers, API keys, or paid subscriptions.

## 1. Operating Modes

- **Standalone Mode *(Default when UDI is absent)*:** Operates independently without `DESIGN.md` or companion skills. Infers stack, dependencies, and interaction needs from the workspace; chooses restrained motion without forcing visual styling; never accesses local UDI companion vaults.
- **UDI-Integrated Mode *(Only when UDI is installed)*:** UDI stays sole Design Director owning `DESIGN.md`, Animation Level (`0–4`), colours, and typography. Pass `--mode udi` only when UDI is active; never run a competing design interview.
- **Shared Rules:** Prefer native CSS/WAAPI and local recipes first (`0` extra deps when native suffices), strip upstream demo glow/palettes, preserve exact third-party licences, and test reduced motion, keyboard focus, and touch safety.

## 2. Three-Stage Decision, Recipe & Lookup Workflow
Load only what the active task needs:

1. **Stage 1 — Decision & Recipe First:**
   - Apply [references/decision-framework.md](references/decision-framework.md) (what moves cleanly, trigger, purpose, finite vs continuous/scrubbed, native vs engine, coarse-pointer mobile safety, reduced motion, no-JS SSR visibility).
   - Consult [recipes/INDEX.md](recipes/INDEX.md) and read **only** the matching recipe (`recipes/*.md`) before considering external libraries.
2. **Stage 2 — Strict Catalogue Lookup *(Only When a Gap Remains)*:**
   - Run `node <skill-dir>/scripts/lookup.mjs --framework <react|nextjs|vite|astro|vue|svelte|vanilla> --interaction <type> --perf <zero-runtime|lightweight|moderate|heavy-webgl-risk> --commercial-use <standard|saas-resell-ui|no-code-builder> --mode <auto|standalone|udi> [--deps <pkgs>] [--a11y-strict] [--permissive-only]` (run `--help` for all options/enums; invalid flags exit `1`).
   - **No-Node Fallback:** Filter [catalogue/index.json](catalogue/index.json) manually: verify `standalone_eligible !== false` unless in UDI mode, exclude `EXCLUDED`, `UNVERIFIED`, `PAID_FEATURE_REQUIRED`, and `discovery-only`, check `commercial_constraints`, and load only the matching `catalogue/*.md` sheet (max `3` candidates).
3. **Stage 3 — Source Audit & Browser Check:**
   - Inspect upstream source and exact `licence_url` before copying; stick to one primary JS engine; test keyboard focus, touch scrolling, and `prefers-reduced-motion`.

## 3. Selective Reference Directory

| File | Load When Needed |
| :--- | :--- |
| [references/decision-framework.md](references/decision-framework.md) | Choosing what moves, starting defaults vs heuristics, runtime & bug checks |
| [recipes/INDEX.md](recipes/INDEX.md) | Routing to the single matching cross-framework recipe (`recipes/*.md`) |
| [catalogue/index.json](catalogue/index.json) / [scripts/lookup.mjs](scripts/lookup.mjs) | Constraint-validated, ranked external lookup (`--help` for full CLI spec) |
| [catalogue/animation-engines.md](catalogue/animation-engines.md) | Selecting a JS motion, scroll, or vector engine beyond CSS/WAAPI |
| [catalogue/animated-components.md](catalogue/animated-components.md) | Framework-isolated component collections (React, Vue, Svelte) |
| [catalogue/interaction-patterns.md](catalogue/interaction-patterns.md) | Optional sibling-skill integration & pattern routing |
| [catalogue/templates.md](catalogue/templates.md) | Structural starters for docs, dashboards, or marketing (never presets) |
| [references/framework-compatibility.md](references/framework-compatibility.md) | Stack guardrails across React, Next.js, Vite, Astro, Vue, Svelte, HTML |
| [references/licensing-and-compliance.md](references/licensing-and-compliance.md) | Six licence states, scoped licence boundaries & audit notes |
| [references/accessibility-and-performance.md](references/accessibility-and-performance.md) | Compositor boundaries, GPU/touch hygiene, keyboard & reduced-motion rules |
| [references/future-expansion-backlog.md](references/future-expansion-backlog.md) | Out-of-scope domains deferred past v1 (icons, audio, shaders, charts) |
