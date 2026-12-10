# Original Animation Recipe Library

Read **only** the recipe file matching the active interaction. Check [references/decision-framework.md](../references/decision-framework.md) before applying any recipe, and never introduce a JS animation library where the zero-dependency recipe below already solves the requirement cleanly.

| Recipe | Patterns Covered | Native / Framework First | External Enhancement Only If Justified |
| :--- | :--- | :--- | :--- |
| [staggered-scroll-reveals.md](staggered-scroll-reveals.md) | Staggered entrances & scroll-triggered reveals | Vanilla `IntersectionObserver` + `@media (scripting: enabled)` | `Motion` (`LazyMotion`) / `GSAP` |
| [modal-dialog-popover-transitions.md](modal-dialog-popover-transitions.md) | Modal, dialog & popover top-layer transitions | Native `<dialog>` / `[popover]` + `@starting-style` + `allow-discrete` | `Motion Primitives` `morphing-dialog` |
| [expand-collapse-disclosure.md](expand-collapse-disclosure.md) | Smooth accordion & disclosure expand/collapse | Native `<details>::details-content` + `interpolate-size` / CSS Grid `0fr->1fr` | `AutoAnimate` / Svelte `slide` |
| [layout-list-reordering.md](layout-list-reordering.md) | Filter, sort & layout list reordering (FLIP) | Vue `<TransitionGroup>`, Svelte `flip`, Vanilla WAAPI FLIP | `AutoAnimate` / React `m.li layout` |
| [page-transitions.md](page-transitions.md) | MPA & SPA route transitions | `@view-transition`, Astro `<ClientRouter />`, `startViewTransition` | Usually none |
| [shared-element-transitions.md](shared-element-transitions.md) | Card-to-detail & shared-element continuity | Dynamic one-shot `view-transition-name` (`runSharedElementMorph`) + React `<LayoutGroup>` / `<AnimatePresence>` | `Motion` (`LazyMotion`) when interruptible |
| [scroll-parallax-storytelling.md](scroll-parallax-storytelling.md) | Progress bars, parallax & scrollytelling beats | CSS `scroll()` / `view-timeline` `@supports` (`overflow: clip`) | `GSAP ScrollTrigger` (`matchMedia`) |
| [navigation-active-indicators.md](navigation-active-indicators.md) | Tab indicators, sticky headers & mobile drawers | CSS Anchor Positioning + `scroll-state` / sentinel + `<dialog>` drawer | `Motion` `layoutId` / Svelte `crossfade` |
| [text-typography-choreography.md](text-typography-choreography.md) | Masked line/word typography reveals | `aria-label` + `aria-hidden` spans + CSS `clip-path` / `transform` | `GSAP SplitText` / `Motion Primitives` |
| [card-image-interactions.md](card-image-interactions.md) | Card lift, image zoom & fine-pointer light hover | CSS `overflow: clip`, `scale()`, `rAF` `--mx`/`--my` under `(hover: hover)` | `Inspira UI` / `Magic UI` (stripped tokens) |
| [pointer-drag-gestures.md](pointer-drag-gestures.md) | Swipe rails, drag scrub & restrained cursor cues | CSS `scroll-snap` + `setPointerCapture` (`touch-action: pan-y`) | Usually none |
| [microinteractions-loading-feedback.md](microinteractions-loading-feedback.md) | Tactile press, non-shifting async buttons & meters | Stacked CSS Grid button slot, `<progress>`, WAAPI counter | `Motion` springs for complex state |
