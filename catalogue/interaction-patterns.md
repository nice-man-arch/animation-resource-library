# Category C — UI Components, Interaction Patterns & Discovery

**Precedence Order:** Check native HTML/CSS (`modern-web-guidance`) → Existing local ecosystem (`UDI` / `twenty-first-dev` / `cinematic-ui`) → External permissive sources (`HyperUI`, `Origin UI`, `Motion Primitives`, etc.).

---

## 1. Optional Sibling Skill Patterns *(Check Directly Only When Installed)*

These companion skills are **optional** and used only when installed alongside `animation-resource-library` (their files are never duplicated inside this repository):

| Need | Optional Companion Skill & Module | Contents / Use |
| :--- | :--- | :--- |
| **Dialogs, Popovers, Anchor Tooltips & Tab Underlines** | `modern-web-guidance` *(if installed)* → `guides/ui-behaviors/` & `ui-components/` | Top-layer `<dialog>.showModal()`, declarative `popover`/`commandfor`, CSS Anchor Positioning tab underlines, native carousel scroll-snap, responsive tables, media-player controls. |
| **Native `<dialog>` `⌘K` Palette, Spotlight Bento, React Code Switcher & Raw WebGL2 Aurora** | `ultimate-design-intelligence` *(if installed)* → `specialists/ux-and-interactions.md`, `frontend-architecture.md`, `visual-effects.md` | Zero-dependency production recipes already aligned with UDI's Accessibility & Engineering Floor. |
| **Mode B Pinned `view-timeline` Expanding Scene & Low-Memory CSS Patterns** | `twenty-first-dev` *(if installed)* → `references/component_vault.md` & `low_memory_and_motion.md` | Scroll-driven expanding viewport stage (`clip-path: inset(...)`) & CSS `@container scroll-state(stuck: top)` sticky header recipes *(by reference only)*. |
| **Bespoke Choreography, Type FX (44 moves), Pinned Stages, Grades** | `cinematic-ui` *(if installed)* → `kit/README.md` | MIT vanilla/GSAP/Three.js modules (`reel.js`, `type-fx.js`, `grade.js`, `sequence.js`, `plane.js`, `ease.js`) for expressive creative sites. |
| **Vanilla GSAP Pinned Stages & React AOT Motion Recipes** | `design-taste-frontend` (`assets/scenes/`) · `react-animation-studio` (`SKILL.md`) *(if installed)* | Multi-stage ScrollTrigger pinned stage (`stage.js`) and modular React GSAP/Framer Motion recipes. |

---

## 2. Interaction Pattern Routing (External Gaps Only)

| Interaction Need | Non-React (Vanilla / Astro / Vue / Svelte) | React / Next.js / Vite |
| :--- | :--- | :--- |
| **Dialogs, Modals, Drawers & Light Dismiss** | Native `<dialog>.showModal()` + `@starting-style` + `overscroll-behavior: contain` (`modern-web-guidance`); **HyperUI** Tailwind markup | Native `<dialog>` or **Origin UI** (MIT Radix/Aria dialog) or **Motion Primitives** `morphing-dialog` (MIT) / **Animate UI** *(Commons Clause)* |
| **Navigation, Dropdown Menus & Tabs** | CSS Anchor Positioning (`anchor-name` + `@supports`), **HyperUI** headers/navs/tabs (+ Alpine.js if multi-state) | **Origin UI** (MIT), **Motion Primitives** `animated-background` tab highlight (MIT) |
| **Accordions & Disclosures** | Native `<details>`/`<summary>` + progressive `interpolate-size: allow-keywords`, **HyperUI** accordions | Native `<details>` or **Motion Primitives** `accordion` / `disclosure` (MIT) or **AutoAnimate** (MIT) |
| **Carousels & Sliders** | CSS `scroll-snap-type: x mandatory` + prev/next `<button>` controls + `@media (prefers-reduced-motion)` (`modern-web-guidance/guides/ui-components/carousel/guide.md`) | CSS scroll-snap first, or **Motion Primitives** `carousel` / `infinite-slider` (MIT) — keep accessible controls & pause toggle on auto-advancing strips |
| **Micro-interactions & Feedback** | CSS `transform` / color state transitions (`150–220ms`), delegated `pointermove` `--mx`/`--my` vars | **Motion Primitives** (`sliding-number`, `border-trail`), **Magic UI** selective micro-buttons (`MIT`) |

---

## 3. Discovery-Only Platform: `21st.dev` *(Do NOT Install MCP or Connect API Keys)*

- **Role:** Optional external web-browsing **discovery reference only** (`https://21st.dev/`).
- **Operational Limits (`2026-12-09`):** Hosted `https://21st.dev/api/mcp` requires an account API key/OAuth, restricts free users to **2 copies/installs per day** (`Builder` $6–$8/mo), and mixes community authors with unstandardized per-snippet terms (whereas the older GitHub repo `serafimcloud/21st` carries MIT).
- **Rule:** Never wire `21st.dev/mcp` into UDI or this library. Keep this system 100% offline-functional using verified local & MIT/ISC catalogue entries.
