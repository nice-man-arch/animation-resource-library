---
name: animation-resource-library
description: >-
  Curated, licence-verified implementation catalogue of animation engines, animated UI components,
  interaction patterns, and structural templates for React, Next.js, Vite, Astro, Vue, Svelte, and
  Vanilla HTML/CSS/JS. Works standalone or subordinate to Ultimate Design Intelligence (UDI). Use
  only when native CSS/DOM or existing project dependencies leave an implementation gap.
---

# Animation & Resource Library

Offline-first implementation catalogue across React, Next.js, Vite, Astro, Vue, Svelte, and Vanilla HTML/CSS/JS. Works with zero MCP servers, zero API keys, and zero paid subscriptions.

## 1. Operating Modes

- **UDI-Integrated Mode *(when UDI / `DESIGN.md` is present)*:**
  - `ultimate-design-intelligence` (UDI) remains the sole Design Director owning philosophy, `DESIGN.md`, Animation Level (`0–4`), palette, typography, and layout.
  - Receive framework, target motion level, and requirements from UDI. Never run a competing design interview or maintain a competing Decision Register.
- **Standalone Mode *(when UDI is not installed)*:**
  - Operate independently as an implementation resource skill—do **not** assume or claim UDI or `DESIGN.md` is present.
  - Determine the target framework, styling setup, existing packages, and interaction need from the user's request and workspace files.
  - Apply restrained, task-derived motion without inventing an unrequested visual theme, neon glow aesthetic, or design system.
- **Shared Core Rules *(Both Modes)*:** Return implementation options only (never aesthetic presets), strip upstream demo glow/palettes, adapt to the project's own tokens/CSS, and return **0 external dependencies** whenever native browser APIs suffice.

## 2. Three-Stage Retrieval & Source Inspection Workflow
Load only what the current requirement needs:

1. **Stage 1 — Native & Installed Check *(Required First)*:**
   - Check browser CSS/WAAPI/DOM primitives first (`@starting-style`, `view-timeline`, View Transitions, `<dialog>`, `popover`, CSS scroll-snap) and built-in framework transitions (`svelte/transition`, Vue `<Transition>`).
   - Check optional sibling skills (`modern-web-guidance`, `ultimate-design-intelligence`, `cinematic-ui`, `design-taste-frontend`, `react-animation-studio`, `twenty-first-dev`) **only if installed**—never treat them as required.
2. **Stage 2 — Catalogue Lookup *(Only When a Gap Exists)*:**
   - Run `node <skill-dir>/scripts/lookup.mjs --framework <fw> --category <cat>` (resolving `<skill-dir>` from where this `SKILL.md` resides since working directory is the project repo).
   - **No-Node / No-Shell Fallback:** Directly read [catalogue/index.json](catalogue/index.json), exclude `EXCLUDED`, `UNVERIFIED`, `PAID_FEATURE_REQUIRED`, and `discovery-only` entries unless explicitly audited, then open **only** the single matching category sheet below—returning **at most 3 candidates**.
3. **Stage 3 — Source Inspection, Adaptation & Verification:**
   - Inspect individual upstream component files directly before copying; never bulk-install showcase kits or execute unreviewed remote install scripts.
   - Verify licence terms ([references/licensing-and-compliance.md](references/licensing-and-compliance.md)), keep at most one primary JS animation engine unless distinct roles justify an approved runtime, adapt styling to project tokens, and verify keyboard focus + `prefers-reduced-motion`.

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
