---
name: animation-resource-library
description: >-
  Animation engineering playbook and licence-verified implementation catalogue covering decision
  reasoning, 12 multi-framework CSS/WAAPI/JS recipes, and curated libraries across React, Next.js,
  Vite, Astro, Vue, Svelte, and Vanilla HTML/CSS/JS. Works standalone or subordinate to Ultimate
  Design Intelligence (UDI). Use when designing motion behavior or filling verified library gaps.
---

# Animation & Resource Library

Offline-first animation engineering skill across React, Next.js, Vite, Astro, Vue, Svelte, and Vanilla HTML/CSS/JS. Works with zero MCP servers, zero API keys, and zero paid subscriptions.

## 1. Operating Modes

- **UDI-Integrated Mode *(when UDI / `DESIGN.md` is present)*:** UDI remains sole Design Director owning `DESIGN.md`, Animation Level (`0–4`), palette, typography, and layout. Never run a competing interview or Decision Register.
- **Standalone Mode *(when UDI is not installed)*:** Operate independently without assuming UDI or `DESIGN.md` exists. Infer framework, existing packages, and functional need from prompt + workspace; derive restrained motion without inventing an aesthetic.
- **Shared Core Rules:** Check native CSS/WAAPI and local recipes first, return `0` external dependencies whenever native APIs suffice, strip upstream demo glow/palettes, and preserve licences + reduced-motion behaviour.

## 2. Three-Stage Decision, Recipe & Lookup Workflow
Load only what the active task needs:

1. **Stage 1 — Animation Decision Intelligence & Recipe Match *(Required First)*:**
   - Apply [references/decision-framework.md](references/decision-framework.md) (what moves, trigger, purpose, finite vs continuous, CSS/WAAPI vs engine, mobile coarse-pointer safety, reduced motion, no-JS SSR safety).
   - Consult [recipes/INDEX.md](recipes/INDEX.md) and read **only** the matching recipe (`recipes/*.md`) for your target stack before considering any library.
2. **Stage 2 — Contextual Catalogue Lookup *(Only When a Gap Remains)*:**
   - Run `node <skill-dir>/scripts/lookup.mjs --framework <fw> --interaction <type> --perf <budget> --commercial-use <mode> --deps <installed>` (resolve `<skill-dir>` from where this `SKILL.md` lives).
   - **No-Node Fallback:** Filter [catalogue/index.json](catalogue/index.json) directly (`licence_class` excluding `EXCLUDED`, `UNVERIFIED`, `PAID_FEATURE_REQUIRED`, and `discovery-only`), respect `commercial_constraints`, and read **only** the single matching `catalogue/*.md` sheet (max `3` candidates).
3. **Stage 3 — Source Audit & Verification:**
   - Inspect upstream code and exact `licence_url` before copying; keep to one primary JS engine; test keyboard focus, touch behavior (`pointer: coarse`), and `prefers-reduced-motion`.

## 3. Selective Reference Directory

| File | Load When Needed |
| :--- | :--- |
| [references/decision-framework.md](references/decision-framework.md) | Choosing what moves, timing/easing derivation, runtime selection & bug prevention |
| [recipes/INDEX.md](recipes/INDEX.md) | Routing to the single matching cross-framework recipe (`recipes/*.md`) |
| [catalogue/index.json](catalogue/index.json) / [scripts/lookup.mjs](scripts/lookup.mjs) | Ranked, constraint-aware external lookup (never blind file order) |
| [catalogue/animation-engines.md](catalogue/animation-engines.md) | Selecting a JS motion/scroll/vector engine beyond CSS/WAAPI |
| [catalogue/animated-components.md](catalogue/animated-components.md) | Framework-isolated component collections (React, Vue, Svelte) |
| [catalogue/interaction-patterns.md](catalogue/interaction-patterns.md) | Optional sibling-skill integration & pattern routing |
| [catalogue/templates.md](catalogue/templates.md) | Structural application/docs/marketing starters (never aesthetic presets) |
| [references/framework-compatibility.md](references/framework-compatibility.md) | React, Next.js, Vite, Astro, Vue, Svelte, Vanilla routing guardrails |
| [references/licensing-and-compliance.md](references/licensing-and-compliance.md) | Six licence states, scoped licence separation & audit dates |
| [references/accessibility-and-performance.md](references/accessibility-and-performance.md) | Compositor limits, GPU/touch hygiene, keyboard & reduced-motion rules |
| [references/future-expansion-backlog.md](references/future-expansion-backlog.md) | Deferred non-v1 areas (icons, audio, shaders, charting) |
