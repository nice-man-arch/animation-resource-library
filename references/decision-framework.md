# Animation Decision Intelligence

Never select an animation library or preset before answering these nine engineering questions for the specific interaction. Timing, easing, displacement, and runtime choice must match the UI surface, interaction trigger, and device constraints—rather than copying arbitrary defaults.

> **Epistemic Rule (Heuristics vs Platform Facts):** Rules in this guide fall into three distinct categories:
> - **Browser mechanics:** Verifiable platform behaviour (e.g., animating `width`/`height` triggers layout reflow; `overflow: hidden` breaks `position: sticky`; duplicate `view-transition-name` throws `InvalidStateError`).
> - **Starting defaults:** Concrete durations and easing curves in Section 2 are tunable starting points for UI controls—adjust to match actual layout distance and review in a browser.
> - **Engineering heuristics:** Practical rules of thumb (marked **Heuristic**) derived from common layout/compositor trade-offs on mid-tier hardware, not universal browser constants.

---

## 1. Pre-Implementation Decision Checklist

| Question | Decision Criterion | Rule & Reasoning |
| :--- | :--- | :--- |
| **1. What should move?** | Paint/layout cost vs visual signal | Prefer `transform`, `opacity`, and isolated `clip-path` so document layout stays untouched. Animate inner media or pseudoelements (`clip-path`/`transform`) rather than recalculating flex/grid dimensions across multiple elements. **Heuristic (`will-change`):** Only add `will-change: transform` on an actively animating layer (remove after completion if applied via JS), because every promoted element allocates compositor backing memory proportional to its rasterized layer area (`width * height * dpr^2`)—especially expensive on large cards and constrained mobile GPUs. |
| **2. What triggers the movement?** | User intent vs scroll vs mount vs state | Match trigger semantics: immediate tactile feedback (`pointerdown` / `:active`), hover reveal **only under fine pointers**, `IntersectionObserver` or `view-timeline` for viewport entry, `startViewTransition` or state keys for layout change. Avoid auto-playing continuous motion above the fold unless the showcase genuinely needs it. |
| **3. What purpose does it serve?** | Orientation, confirmation, or distraction | Animation should confirm an action, preserve spatial continuity during layout shifts, or pace editorial hierarchy. In `Read` (docs/longform) and `Operate` (dense tables/dashboards) visitor modes—see [whole-site-quality-assessment.md](whole-site-quality-assessment.md)—omit decorative hero staggers and ambient floats that slow visual scanning. |
| **4. Finite or continuous?** | Settling vs scrubbing vs ambient | **Finite** transitions settle cleanly with zero idle CPU cost. **Scroll-scrubbed** motion tracks scroll position (`view-timeline` / `ScrollTrigger`). **Ambient** loops (canvas/particles/shimmer) must pause off-screen (`IntersectionObserver`) and on `document.hidden`. |
| **5. CSS, WAAPI, or Dedicated Engine?** | Match runtime to technical need | **Zero-JS CSS:** state shifts, `<dialog>`/`[popover]` (`@starting-style` + `allow-discrete`), `<details>::details-content`, `scroll-snap`, single-axis `view-timeline`. **WAAPI:** finite imperative timelines, reversible sequences, dynamic FLIP calculations. **Engine (`Motion`, `AutoAnimate`, `GSAP`, `Anime.js`):** interruptible spring physics during unmount (`AnimatePresence`), multi-element coordinated FLIP, or pinned multi-beat timeline scrubbing. |
| **6. Is a 3P dependency justified?** | Check framework & existing deps first | Vue `<TransitionGroup>` and Svelte `svelte/transition` + `svelte/animate/flip` handle most list/state transitions built-in (`0` extra packages). Add an external library only when browser APIs + existing packages leave a clear gap, keeping to **at most one primary JS animation engine**. |
| **7. Mobile & touch behaviour?** | Coarse pointer & scroll-safety | Wrap cursor followers, magnetic pulls, and hover-tilt parallax inside `@media (hover: hover) and (pointer: fine)`. Never attach passive-blocking `touchmove` handlers; use `touch-action: pan-y pinch-zoom` on horizontal drag rails so vertical page scrolling stays responsive. |
| **8. Reduced motion behaviour?** | `prefers-reduced-motion: reduce` | Remove large translation/scale/rotation/parallax motion or replace with instant swaps / short (`<= 140ms` starting default) opacity crossfades. Wrap React Motion trees in `<MotionConfig reducedMotion="user">` and GSAP timelines in `gsap.matchMedia()`. |
| **9. What if animation fails or JS is unavailable?** | Progressive enhancement fallback | Above-the-fold SSR HTML must render visible (`opacity: 1`) before JS hydrates. Gate pre-hide reveal CSS behind `@media (scripting: enabled)` plus an explicit DOM readiness hook (`reveal-ready`) so failed observers or blocked scripts never strand invisible content. |

---

## 2. Context-Derived Starting Defaults *(No Rigid Global Presets)*

Use these starting points based on **travel distance**, **overlay persistence**, and **page context**:

- **When distance-based timing helps:** Elements travelling across a wide screen distance (such as a full-height mobile drawer or shared hero card spanning hundreds of pixels) need slightly longer durations (`~260–380ms`) so motion reads smoothly rather than flashing like a teleport.
- **When distance-based timing is inappropriate:** Never stretch repeated keyboard/pointer controls (tabs, menus, checkboxes, quick route switches, close actions) based purely on element size—making frequent UI feel slow feels like input lag even when mathematically proportional.
- **Heuristic exit rule:** Dismissals and exits (`~20–30%` shorter than their corresponding entrance, e.g., `260ms` open vs `180ms` close on a dialog) clear overlays promptly so users can interact with underlying content without waiting, while synchronized backdrops match the dialog exit duration rather than lagging behind.

| Interaction Class | Starting Duration Default | Starting Easing Default | Engineering Rationale |
| :--- | :--- | :--- | :--- |
| **Micro-feedback** *(buttons, switches, checkboxes, hover tint)* | `120–180ms` (press detent `~90ms`) | `cubic-bezier(0.2, 0, 0, 1)` *(snappy deceleration, zero overshoot)* | Keeps controls synchronous with finger/cursor clicks; overshoot feels sluggish in repeated app workflows. |
| **Overlays & Panels** *(`<dialog>`, drawers, popovers, accordions)* | Open `220–320ms` · Close `160–220ms` *(match `::backdrop` exit to dialog exit)* | Open `cubic-bezier(0.16, 1, 0.3, 1)` · Close `cubic-bezier(0.4, 0, 1, 1)` | Exits ~20–30% faster than openings let users return cleanly to underlying controls. |
| **Layout & Shared-Element FLIP** *(card -> detail, filter reorder)* | `260–380ms` (or spring `stiffness: 380, damping: 34`) | Critically damped spring (`0` bounce) or `cubic-bezier(0.22, 1, 0.36, 1)` | Balances spatial tracking across grid/overlay distances without delaying the next click. |
| **Editorial / Narrative Reveals** *(below-fold headlines, image masks)* | `380–520ms` + cap batch stagger delay `<= 280ms` | `cubic-bezier(0.19, 1, 0.22, 1)` | Subtle short offsets (`12–16px` or masked reveals) decelerate smoothly while capped batch stagger prevents bottom-of-viewport waits. |
| **Scroll-Scrubbed Parallax / Timeline** | Coupled directly to scroll range (`animation-timeline`) | `linear` inside CSS scroll timelines | Scroll-linked easing fights wheel inertia and feels rubbery; optional `GSAP` `scrub` smoothing belongs only on time-smoothed scrubbers if visually tested. |

---

## 3. Common Implementation Bugs Prevented by Design

1. **Unbounded global index stagger:** Multiplying `index * 70ms` across a long grid makes later cards stall for seconds after scrolling into view. **Fix:** compute stagger index **per viewport batch** (`Math.min(batchIndex, 5) * step`).
2. **Instant `<dialog>` snap without `allow-discrete`:** Animating `display: none <-> block` fails unless `transition-behavior: allow-discrete` and `@starting-style` are declared alongside `[open]`, with `overlay` transitioned across the same window.
3. **Scroll-driven `view-timeline` trap:** Setting `overflow: hidden` on a scroll or sticky ancestor breaks `position: sticky` and clips nearest scroll-root tracking. Use `overflow: clip` instead.
4. **Screen-reader word fragmentation:** Splitting headings into per-word `<span>` nodes without `aria-label` on the heading and `aria-hidden="true"` on visual word spans causes assistive tech to pause between spans.
5. **View Transitions `InvalidStateError`:** Giving multiple DOM elements the same static `view-transition-name` throws when `document.startViewTransition` captures snapshots. Assign the shared name dynamically only to the active source element, swap to the single mounted destination element, cancel stale transitions on rapid clicks, and always clear in `finally`.
6. **Stale async state & hidden-label pollution:** Leaving `<button>` in a loading state when an async call throws, or hiding sibling spans inside a `<button>` via `opacity: 0` alone, freezes spinners and concatenates hidden text into the button's accessible name. Handle errors in `try/catch/finally` and toggle `aria-hidden` alongside a separate `aria-live="polite"` status region.
