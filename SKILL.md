---
name: animation-resource-library
description: >-
  Subordinate implementation catalogue for Ultimate Design Intelligence (UDI). Provides curated,
  licence-verified animation engines, animated UI components, interaction patterns, and structural
  template references across React, Next.js, Vite, Astro, Vue, Svelte, and Vanilla HTML/CSS/JS—without
  prescribing aesthetics or installing monolithic kits. Load only when native CSS and local skills
  leave an implementation gap.
---

# Animation & Resource Library *(Subordinate to UDI)*

Curated, offline-first implementation vocabulary supporting UDI across React, Next.js, Vite, Astro, Vue, Svelte, and Vanilla HTML/CSS/JS. Works completely offline without MCP or API keys.

## 1. Strict UDI Subordination Rules
- **UDI is the sole Design Director:** UDI owns design philosophy, `DESIGN.md`, Decision Register, Animation Level (0–4), colour/typography, layout, and component intent.
- **Options only—no preset authority:** Return implementation options only; external components must **never** inject default palettes, fonts, layouts, glassmorphism, glow/sparkles, or brand identity.
- **No competing interview or memory:** Never run an independent design interview, create a second `DESIGN.md`/`PRODUCT.md`, or transfer selections across projects.
- **Zero external resources is valid:** Always prefer returning `0` new dependencies when native CSS/DOM or existing local skills already solve the task cleanly.

## 2. Three-Stage Retrieval & Source Inspection Workflow
Do not load every catalogue file. Inspect only what the active task needs:

1. **Receive Requirement & Stack:** Obtain the exact UI/motion need, target framework, Animation Level, and existing dependencies from UDI.
2. **Stage 1 — Native & Local Check *(Required First)*:**
   - Check browser-native CSS/WAAPI/DOM primitives first (and optional sibling skill `modern-web-guidance` if installed).
   - Check already-installed optional sibling skills before adding external dependencies: `ultimate-design-intelligence` (UDI `templates/`, `specialists/`), `cinematic-ui` (`kit/`), `design-taste-frontend`, `react-animation-studio`, and `twenty-first-dev` (recipes by reference only). These companion integrations are optional and apply only when installed alongside this skill.
3. **Stage 2 — Catalogue Lookup *(Only When a Gap Exists)*:**
   - Query `node scripts/lookup.mjs --framework <fw> --category <cat>` (or read `catalogue/index.json`), then read **only** the matching category sheet below—returning **at most 3 candidates**.
4. **Stage 3 — Source Inspection, Adaptation & Verification:**
   - Inspect the individual upstream source file directly; never install a monolithic library for one component and never run arbitrary unreviewed install scripts.
   - Verify licence state ([references/licensing-and-compliance.md](references/licensing-and-compliance.md)), keep to one primary JS animation engine unless distinct roles justify an approved runtime, strip upstream demo styling, rebind to `DESIGN.md` tokens, and test interactive + reduced-motion behaviour.

## 3. Catalogue & Policy Directory *(Load Selectively)*

| File | Load When Needed |
| :--- | :--- |
| [catalogue/index.json](catalogue/index.json) / [scripts/lookup.mjs](scripts/lookup.mjs) | Filtering curated resources by framework, category, engine, or licence class |
| [catalogue/animation-engines.md](catalogue/animation-engines.md) | Choosing a motion/scroll/vector engine beyond CSS & WAAPI |
| [catalogue/animated-components.md](catalogue/animated-components.md) | Finding framework-matched animated components (React, Vue, Svelte) |
| [catalogue/interaction-patterns.md](catalogue/interaction-patterns.md) | Dialogs, menus, tabs, drawers, accordions, carousels & micro-interactions |
| [catalogue/templates.md](catalogue/templates.md) | Structural application/docs/marketing starter references (never presets) |
| [references/framework-compatibility.md](references/framework-compatibility.md) | Routing by React, Next.js, Vite, Astro, Vue, Svelte, or Vanilla HTML |
| [references/licensing-and-compliance.md](references/licensing-and-compliance.md) | Licence states, attribution, Commons Clause, GSAP/Rive/Lottie rules |
| [references/accessibility-and-performance.md](references/accessibility-and-performance.md) | Reduced motion, keyboard/touch, GPU/CPU cost & compositing truth |
| [references/future-expansion-backlog.md](references/future-expansion-backlog.md) | Deferred categories excluded from v1 (media, audio, charts) |
