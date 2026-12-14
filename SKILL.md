---
name: animation-resource-library
version: "2.4.0"
description: >-
  A free, cross-platform website design architecture and animation engineering skill for AI
  coding agents across Vanilla HTML/CSS/JS, Astro, React, Next.js, Vite, Vue, and Svelte, with
  optional UDI integration. Covers routing lifecycle, reference analysis, asset direction, 12
  verified motion recipes, and licence-audited resource selection.
---

# Animation & Resource Library

Offline-first website architecture & animation engineering skill across React, Next.js, Vite, Astro, Vue, Svelte, and Vanilla HTML/CSS/JS. Zero paid services, API keys, or MCPs required.

## 1. Operating Modes

- **Standalone Mode *(Default when UDI is absent)*:** Operates independently without `DESIGN.md` or companion skills. Derives UX, route structure, asset direction, and restrained motion from the project; strictly excludes local UDI companion vaults (`--mode standalone`).
- **UDI-Integrated Mode *(Only when UDI is installed)*:** UDI remains sole Design Director owning `DESIGN.md`, Animation Level (`0–4`), palette, typography, and approvals. Never create/modify `DESIGN.md`, never run a competing design interview, and halt with `ARL_UDI_DECISION_CONFLICT:` if any required decision is missing or contradictory (see [udi-boundary.md](references/udi-boundary.md)).
- **Core Discipline:** Build the simplest coherent site the task deserves (from single-document pages to PJAX/hybrid routes), check native CSS/WAAPI and local recipes first (`0` extra deps when native suffices), preserve third-party licences, and test real browser behaviour.

## 2. Three-Stage Workflow *(Load Only What Active Work Needs)*

1. **End-to-End Design & Architecture *(Load Relevant Guides Only)*:**
   - **Whole site / multi-page experience:** Follow the 12-stage workflow (`Brief → Content Inventory → IA → Page Types → Experience Architecture → Visual Direction → Composition & Typography → Asset Planning → Motion → Build → Screenshot Critique → Refine`) in [whole-site-quality-assessment.md](references/whole-site-quality-assessment.md), [site-experience-architecture.md](references/site-experience-architecture.md), and [asset-direction.md](references/asset-direction.md); inspect [design-reference-sources.md](references/design-reference-sources.md) + [reference-analysis-framework.md](references/reference-analysis-framework.md) only when reference study helps.
   - **Motion & UI interaction:** Apply [decision-framework.md](references/decision-framework.md), then load **only** the matching recipe via [recipes/INDEX.md](recipes/INDEX.md).
2. **Strict Catalogue Lookup *(Only When Native APIs & Recipes Leave a Gap)*:**
   - Run `node <skill-dir>/scripts/lookup.mjs --framework <react|nextjs|vite|astro|vue|svelte|vanilla> --interaction <type> [--category <cat>] [--resource-kind <kind>] --perf <zero-runtime|lightweight|moderate|heavy-webgl-risk> --commercial-use <standard|saas-resell-ui|no-code-builder> --mode <auto|standalone|udi> [--deps <pkgs>] [--a11y-strict] [--permissive-only]` (run `--help` for full CLI enums/examples; invalid arguments exit `1`).
   - **No-Node Fallback:** Filter [catalogue/index.json](catalogue/index.json) directly (`standalone_eligible !== false` outside UDI mode; exclude `EXCLUDED`, `UNVERIFIED`, `PAID_FEATURE_REQUIRED`, and `discovery-only`), verify `resource_kind` + `commercial_constraints`, and load only the single matching `catalogue/*.md` sheet (max `3` candidates).
3. **Audit & Verification:** Inspect upstream code/licence, clean up route observers/timers/WebGL, test keyboard focus, touch (`pointer: coarse`), and `prefers-reduced-motion`; optionally run `node <skill-dir>/scripts/inspect-site.mjs --url <url> --out <dir>` for desktop/mobile screenshots and rule checks (`TYP-01`/`TYP-02`/`LAY-01`/`MOT-01`).

## 3. Selective Reference Map *(Progressive Disclosure)*

| File | Load Only When Needed |
| :--- | :--- |
| [references/site-experience-architecture.md](references/site-experience-architecture.md) | Routing architecture, direct URLs, PJAX vs MPA transitions, teardown & memory |
| [references/udi-boundary.md](references/udi-boundary.md) | UDI-integrated input/output contract, write boundaries & `ARL_UDI_DECISION_CONFLICT:` |
| [references/design-reference-sources.md](references/design-reference-sources.md) | Curated galleries, product UX & typography research sources + access limits |
| [references/reference-analysis-framework.md](references/reference-analysis-framework.md) | 10-lens study & anti-cloning adaptation methodology |
| [references/asset-direction.md](references/asset-direction.md) | Photography, illustration, icon, 3D, audio & font provenance + art direction |
| [references/whole-site-quality-assessment.md](references/whole-site-quality-assessment.md) | Composition (when not to use cards), narrative copy, UX & whole-site QA |
| [references/decision-framework.md](references/decision-framework.md) | Motion mechanics, starting timing defaults vs heuristics, LLM bug prevention |
| [recipes/INDEX.md](recipes/INDEX.md) | Routing to the single matching cross-framework recipe (`recipes/*.md`) |
| [catalogue/index.json](catalogue/index.json) / [scripts/lookup.mjs](scripts/lookup.mjs) | Constraint-validated, taxonomy-accurate lookup (`animation-engines.md`, `animated-components.md`, `interaction-patterns.md`, `templates.md`) |
| [references/framework-compatibility.md](references/framework-compatibility.md) | React, Next.js, Vite, Astro, Vue, Svelte & Vanilla stack guardrails |
| [references/licensing-and-compliance.md](references/licensing-and-compliance.md) | Six licence states, scoped licence boundaries & audit notes |
| [references/accessibility-and-performance.md](references/accessibility-and-performance.md) | Compositor boundaries, GPU/touch hygiene, keyboard & reduced motion |
| [references/future-expansion-backlog.md](references/future-expansion-backlog.md) | Out-of-scope domains (e.g., charting engines) |
