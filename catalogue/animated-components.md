# Category B — Animated Component Collections

**Usage Rules:**
1. Only consult this sheet after verifying native CSS and existing local recipes cannot fulfill the gap cleanly.
2. **Copy single component sources** and inspect code directly—never `npm install` an entire showcase kit or adopt its default neon/glow/dark aesthetic over project design tokens (or `DESIGN.md`).
3. Never suggest React-only components for **Vue**, **Svelte**, or **Vanilla HTML/Astro-static** sites.

---

## 1. React / Next.js / Vite Collections

| Collection | Best Structural Role | Animation Engine & Deps | Licence & Condition | Adaptation Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Motion Primitives** (`ibelick/motion-primitives`) | Restrained micro-interactions & transitions: `morphing-dialog`, `morphing-popover`, `accordion`, `disclosure`, `in-view`, `scroll-progress`, `sliding-number`, `text-effect`, `progressive-blur`, `image-comparison`, `cursor`. | `motion` + Tailwind (+ `@radix-ui` on dialog/dropdown/tabs) | **`PERMISSIVE` (`MIT`)** · [LICENCE.md](https://github.com/ibelick/motion-primitives/blob/main/LICENCE.md) *(verified `2026-12-10`; British spelling)* | Highest typographic/interaction discipline; 33 clean core primitives without shader/card clutter. Ideal default for refined React motion. *(Note: upstream `README.md` still links broken `/LICENSE.md`.)* |
| **Origin UI** (`cosscom/ui`, formerly `origin-space/originui`) | Accessible, low-motion SaaS & admin UI primitives: complex inputs, datepickers, select filters, tables, badges, dialogs, nav bars. | Tailwind + `@radix-ui` / `react-aria` (CSS/native motion) | **`PERMISSIVE` (`MIT`)** · [LICENSE](https://github.com/cosscom/ui/blob/main/LICENSE) *(verified `2026-12-10`)* | Use when UI polish & accessibility matter far more than flashy animation (dashboards, forms, onboarding). |
| **Magic UI** (`magicuidesign/magicui`) | Marketing & landing-page effects: `animated-beam`, `orbiting-circles`, `magic-card`, `text-animate`, `morphing-text`, `bento-grid`, `animated-list`, `lens`, `pointer`, device frames. | `motion` + Tailwind v4 (+ item-specific deps like `cobe` for globe) | **`PERMISSIVE` (`MIT`)** · [magicui.design](https://magicui.design/) (`LICENSE.md`, 258 registry items) | Strip AI dark-glow/gradient clichés & marquee clutter unless approved by the project tokens (or UDI `DESIGN.md`). Note Magic UI Pro templates are separate paid offerings. |
| **React Bits** (`DavidHDev/react-bits`) | Split text, kinetic backgrounds, cursor trails, WebGL/3D cards, fluid docks in **4 explicit stacks: `JS-CSS`, `JS-TW`, `TS-CSS`, `TS-TW`**. | Mixes `motion`, `gsap`, `@react-three/fiber`, or **pure CSS** (`*-CSS`) | **`PERMISSIVE_WITH_CONDITIONS` (`MIT + Commons Clause v1.0`)** · [reactbits.dev](https://reactbits.dev/) (`LICENSE.md`) | Uniquely supports React **without Tailwind** (`JS-CSS`/`TS-CSS`). **Condition:** OK for commercial client apps/sites; **forbidden** from reselling components in competing UI kits/templates. Audit WebGL/Three chunks strictly; match project's single primary engine. |
| **Animate UI** (`imskyleen/animate-ui`) | Pre-animated Radix UI, Base UI, and React Aria interactive primitives (tabs, dialogs, drawers, dropdowns, toggles). | `motion` + Tailwind + Radix / Base UI / React Aria | **`PERMISSIVE_WITH_CONDITIONS` (`MIT + Commons Clause`)** · [animate-ui.com](https://animate-ui.com/) (`LICENSE.md`) | Strong keyboard/ARIA compliance; confirm Commons Clause acceptability before copying. Prefer `Origin UI` + `Motion Primitives` if pure MIT without Commons Clause is required. |
| **Animata** (`codse/animata`) | Supplemental hover cards, loading skeletons, pricing/FAQ/bento variants across 22 dirs. | `motion` / CSS + Tailwind | **`PERMISSIVE` (`MIT`)** · [animata.design](https://animata.design/) (`LICENSE.md`) | Secondary fallback only; audit contrast, ARIA semantics, and `prefers-reduced-motion` per file before integrating. |

*See Section 3 below for excluded and paid-tier offerings kept strictly outside the free core.*

---

## 2. Vue 3 / Nuxt, Svelte 5 & Tailwind-HTML Collections

| Collection | Target Framework | Engine & Deps | Licence | Focus & Selection Rule |
| :--- | :--- | :--- | :--- | :--- |
| **Inspira UI** (`unovue/inspira-ui`) | **Vue 3 / Nuxt** | `motion-v` / Tailwind / selective `three` | **`PERMISSIVE` (`MIT`)** · [inspira-ui.com](https://inspira-ui.com/) (`LICENSE`) | Primary animated card, text, beam, and background primitives built natively for Vue/Nuxt (replaces React libraries completely). |
| **Svelte 5 Animations** (`SikandarJODD/svelte-animations`) | **Svelte 5 / SvelteKit** | Svelte 5 Runes (`$state` / native `svelte/motion`) + Tailwind | **`PERMISSIVE` (`MIT`)** · [SikandarJODD/svelte-animations](https://github.com/SikandarJODD/svelte-animations/blob/master/LICENSE) | Copy-paste Svelte 5 snippets. Check Svelte's built-in `svelte/transition` (`fly`, `slide`, `fade`) and `svelte/animate` (`flip`) first! |
| **HyperUI** (`markmead/hyperui`) | **Plain HTML / Astro / Any framework using Tailwind v4** | Pure CSS / optional Alpine.js | **`PERMISSIVE` (`MIT`)** · [hyperui.dev](https://www.hyperui.dev/) (`LICENSE`) | Clean HTML/Tailwind sections & UI controls with zero JS framework lock-in; adapt into `.astro`, `.vue`, `.svelte`, or raw `.html`. |

---

## 3. Excluded / Optional-Paid Offerings *(Outside Approved Free Core)*

- **`Aceternity UI` (`EXCLUDED`):** Non-OSS website licence and Pro paywall (`$169–$1,590`); fully superseded by MIT `Motion Primitives` and `Magic UI`.
- **Paid Companion Tiers (`Magic UI Pro`, `React Bits Pro`, `Motion+`):** Never recommend paid templates, paid pro sections, or subscription blocks from otherwise open-source projects. Only free MIT / conditionally permissive source components listed in Sections 1–2 enter the core catalogue.
