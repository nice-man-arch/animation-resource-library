# Accessibility & Performance Engineering Standards

Every resource retrieved through `animation-resource-library` must satisfy strict accessibility and performance standards (compatible with UDI's Engineering & Integrity Floor when UDI is installed).

---

## 1. Reduced Motion (`prefers-reduced-motion`)
- **Mandatory non-negotiable support:**
  - **CSS:** Guard movement/scaling/pinning animations inside `@media (prefers-reduced-motion: no-preference)` or flatten them safely under `@media (prefers-reduced-motion: reduce)`.
  - **Motion:** Wrap React trees in `<MotionConfig reducedMotion="user">`.
  - **GSAP:** Guard timelines/ScrollTriggers with `gsap.matchMedia()` checking `(prefers-reduced-motion: no-preference)` and verify a clean static at-rest pose (`from` never leaves hero/sections stuck at `opacity: 0`).
  - **AutoAnimate:** Respects `prefers-reduced-motion` natively.
  - **Lenis / Scrollers:** Disable smooth wheel interpolation under reduced motion and coarse/touch pointers.
- Never let reduced motion freeze critical visibility (`opacity: 0`) or remove immediate state feedback (hover color change, focus rings, tab indicators).

---

## 2. Animation & Compositing Truth (No Overclaiming)
- **Not all CSS animations run on the compositor:**
  - `transform`, `opacity`, and promoted `clip-path` (depending on browser paint layers) avoid document reflow, whereas animating `width`, `height`, `top`, `left`, `margin`, `padding`, `interpolate-size` (`block-size: auto`), `box-shadow`, `background-color`, or `filter` triggers layout and/or main-thread repaint.
  - Prefer animating `transform` and `opacity` for high-frequency, multi-element, or low-end mobile motion; treat CSS layout transitions (`interpolate-size`) carefully on isolated small UI elements (e.g., single accordion disclosure), never across dense scrolled lists.
- **Pause Off-Screen & Manage GPU Layer Memory:**
  - Pause off-screen `requestAnimationFrame` loops, WebGL shaders, and heavy particle canvases using `IntersectionObserver`.
  - Apply `will-change` only when profiling reveals rasterization flicker and only across active animated targets (every promoted layer allocates GPU texture memory proportional to `width * height * dpr^2`, which can exhaust constrained mobile tile budgets if left permanently on long card grids).
  - Lazy-load optional WebGL, Three.js, `dotLottie` (`.wasm`), or `Rive` runtimes below the fold so initial LCP and main-thread hydration stay fast.
  - Explicitly tear down WebGL contexts (`WEBGL_lose_context`) on route/component unmount.

---

## 3. Keyboard, Focus & Touch Interaction Safeguards
- **Keyboard Operability:** Animated dialogs, menus, accordions, tabs, and carousels must preserve native semantic roles (`<dialog>`, `<button>`, `aria-expanded`, `aria-selected`), `Escape` dismissal, Arrow-key navigation, and unclipped `:focus-visible` outlines (apply outline outside `overflow: hidden` / `clip-path` containers).
- **Touch & Mobile Suitability:**
  - Disable hover-only cursor trails, magnetic attraction, and 3D mouse-tilt handlers under `@media (hover: none) and (pointer: coarse)`—never trap scroll or run 60fps pointer listeners on phones.
  - Keep `touch-action` explicit on custom drag sliders/carousels and preserve `>= 24x24 CSS px` WCAG 2.2 SC 2.5.8 target sizing (`44x44px` comfort goal on touch controls).
- **Contextual Cost Evaluation *(No Arbitrary Hard Numbers)*:**
  - Do not enforce rigid universal bundle-KB limits or minimum/maximum animation counts. Evaluate actual cost against the target project's motion scope, audience hardware (e.g., mobile commerce vs creative desktop WebGL portfolio), and verify real behaviour with browser testing (plus `udi-audit.mjs` if UDI is installed) on built output.
