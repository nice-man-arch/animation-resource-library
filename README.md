# Animation Resource Library

**Free and open source. No subscription, API key, paid MCP service or mandatory external account required to use the approved core library.**

`animation-resource-library` is a compact, offline-first implementation catalogue designed for **Google Antigravity**, **Claude Code**, and **OpenAI Codex**. It works either **standalone** or as a subordinate resource companion for **Ultimate Design Intelligence (UDI)**—helping an agent select, compare, licence-check, and adapt verified animation engines, animated components, interaction patterns, and structural templates without taking over your project's design identity.

---

## Operating Modes

| Mode | When Used | Behaviour |
| :--- | :--- | :--- |
| **UDI-Integrated Mode** | When `ultimate-design-intelligence` (UDI) / project `DESIGN.md` is active | UDI remains the sole Design Director owning philosophy, `DESIGN.md`, Animation Level (`0–4`), colours, and typography. `animation-resource-library` receives framework & motion constraints from UDI and never runs a competing interview or Decision Register. |
| **Standalone Mode** | When UDI is **not** installed | Operates independently. Extracts the target framework, existing packages, and functional need from the user's prompt and workspace, derives restrained task-appropriate motion without inventing an unrequested aesthetic, and never pretends UDI or `DESIGN.md` exists. |

- **Implementation Companion, Not a Design System:** Provides vetted technical options (at most 3 candidates per lookup) only when native CSS/DOM primitives cannot solve the requirement cleanly.
- **Zero-Dependency Default Allowed:** Returning zero external JS/UI dependencies is always valid (e.g., documentation pages or CSS `<dialog>` / `@starting-style` disclosures).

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

## How the Lookup Script & JSON Fallback Work

`scripts/lookup.mjs` is a zero-dependency Node CLI (`>= Node 18` ESM) that resolves `catalogue/index.json` relative to the skill directory (`import.meta.url`), runs offline regardless of the project working directory, and enforces a strict cap of at most 3 results per query:

```bash
# Invoke from any project workspace by pointing to the installed skill path
node <skill-dir>/scripts/lookup.mjs --framework react --category animated-component
node <skill-dir>/scripts/lookup.mjs --framework vue --category animated-component      # supports nuxt, next, sveltekit, html aliases
node <skill-dir>/scripts/lookup.mjs --framework svelte --category animated-component

# Restrict strictly to unconditional PERMISSIVE (MIT/ISC/Apache/CC0) resources
node <skill-dir>/scripts/lookup.mjs --framework react --permissive-only --category animated-component

# Query structural templates or native/JS engines
node <skill-dir>/scripts/lookup.mjs --framework astro --category template
node <skill-dir>/scripts/lookup.mjs --framework nextjs --category animation-engine

# JSON output for programmatic inspection
node <skill-dir>/scripts/lookup.mjs --framework vanilla --json
```

**No-Node / Read-Only Fallback:** If the host agent cannot execute shell scripts or Node.js (`>= 18`) is unavailable, inspect [catalogue/index.json](catalogue/index.json) directly, filter out `EXCLUDED`, `UNVERIFIED`, `PAID_FEATURE_REQUIRED`, and `discovery-only` entries (`21st-dev-discovery`), read **only** the single matching `catalogue/*.md` sheet, and return at most 3 matching candidates.

Standard lookups automatically exclude `EXCLUDED`, `UNVERIFIED`, `PAID_FEATURE_REQUIRED`, and `discovery-only` (`21st.dev`) entries so free core queries never recommend paid subscriptions or blocked licences. Opt-in flags (`--include-paid`, `--include-discovery`, `--include-excluded`) exist strictly for explicit auditing.

---

## Cross-Platform Compatibility

This repository maintains **one canonical `SKILL.md` implementation** following the open Agent Skills standard (standard YAML `name` + `description` frontmatter, progressive disclosure, zero vendor-specific tool/MCP dependencies):

| Platform | Personal / Global Scope | Project / Repo Scope | Activation & Invocation | Adapter Needed |
| :--- | :--- | :--- | :--- | :--- |
| **Google Antigravity** | `~/.agents/skills/animation-resource-library/` & `~/.gemini/config/skills/animation-resource-library` | `.agents/skills/animation-resource-library/` | Automatic frontmatter matching or naming the skill in prompt | None |
| **Claude Code** | `~/.claude/skills/animation-resource-library/` | `.claude/skills/animation-resource-library/` | Automatic matching via `description` or explicit `/animation-resource-library` | None (symlinks supported) |
| **OpenAI Codex** | `~/.codex/skills/animation-resource-library/` or `~/.agents/skills/animation-resource-library/` | `.agents/skills/animation-resource-library/` | Implicit matching via `description` or explicit `$animation-resource-library` | None (`agents/openai.yaml` optional, not required) |

---

## Platform-Specific Installation

Clone the repository once and symlink (recommended to avoid diverging copies), or clone directly into the platform path of your choice.

### 1. Google Antigravity

```bash
git clone https://github.com/nice-man-arch/animation-resource-library.git ~/.agents/skills/animation-resource-library
mkdir -p ~/.gemini/config/skills
ln -s ~/.agents/skills/animation-resource-library ~/.gemini/config/skills/animation-resource-library
```

- **With UDI:** Keep `ultimate-design-intelligence` as the primary Design Director for discovery interviews, `DESIGN.md`, Animation Level, and QA.
- **Without UDI:** Ask Antigravity directly to select an engine, animated snippet, or structural starter matching your stack.

### 2. Claude Code

**Personal installation (all projects):**

```bash
# Either symlink from a shared ~/.agents/skills clone:
mkdir -p ~/.claude/skills
ln -s ~/.agents/skills/animation-resource-library ~/.claude/skills/animation-resource-library

# Or clone directly:
git clone https://github.com/nice-man-arch/animation-resource-library.git ~/.claude/skills/animation-resource-library
```

**Project-level installation (checked into a repository):**

```bash
git clone https://github.com/nice-man-arch/animation-resource-library.git .claude/skills/animation-resource-library
```

Invoke automatically on matching frontend tasks or explicitly with `/animation-resource-library`. Supports both standalone projects and UDI-enabled projects.

### 3. OpenAI Codex

**Personal installation (all projects):**

```bash
# Symlink into ~/.codex/skills/ (or keep directly in ~/.agents/skills/animation-resource-library):
mkdir -p ~/.codex/skills
ln -s ~/.agents/skills/animation-resource-library ~/.codex/skills/animation-resource-library

# Or clone directly into ~/.codex/skills/:
git clone https://github.com/nice-man-arch/animation-resource-library.git ~/.codex/skills/animation-resource-library
```

**Project-level installation (checked into a repository):**

```bash
git clone https://github.com/nice-man-arch/animation-resource-library.git .agents/skills/animation-resource-library
```

Codex discovers `~/.agents/skills/`, `~/.codex/skills/`, and repository `.agents/skills/` folders automatically and supports explicit `$animation-resource-library` invocation.

### Optional Companion Skills

References to `modern-web-guidance`, `ultimate-design-intelligence`, `cinematic-ui`, `design-taste-frontend`, `react-animation-studio`, or `twenty-first-dev` are strictly optional and apply only when those sibling skills are also installed on your system.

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
