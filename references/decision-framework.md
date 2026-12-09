# Animation Decision Intelligence

Never select an animation library or preset before answering these nine engineering questions for the specific interaction. Timing, easing, displacement, and runtime choice must be derived from the UI surface, interaction trigger, and device constraints—never copied blindly from defaults.

---

## 1. Pre-Implementation Decision Checklist

| Question | Decision Criterion | Concrete Rule |
| :--- | :--- | :--- |
| **1. What should move?** | Paint/layout cost vs visual signal | Animate only `transform`, `opacity`, and isolated `clip-path` unless layout reflow is unavoidable on one isolated disclosure. Animate the inner surface or pseudoelement (`clip-path`/`transform`) rather than recalculating flex/grid widths or height on dense lists. Do **not** leave `will-change` permanently applied to idle lists (> ~8 elements drains GPU tile memory). |
| **2. What triggers the movement?** | User intent vs scroll vs mount vs state | Match trigger semantics: immediate tactile feedback (`pointerdown` / `:active`), hover reveal **only under fine pointers**, `IntersectionObserver` or `view-timeline` for viewport entry, `startViewTransition` or state keys for structural change. Avoid auto-playing continuous motion above fold unless explicitly narrative/editorial. |
| **3. What purpose does it serve?** | Orientation, confirmation, or distraction | Must confirm an action, preserve spatial continuity across layout change, or pace editorial hierarchy. On `Read` (docs) and high-frequency `Operate` (CRUD/analytics) surfaces, decorative hero staggers and ambient floats hurt scan speed—omit them. |
| **4. Finite or continuous?** | Settling vs scrubbing vs ambient | **Finite** transitions settle (`150–450ms`) cleanly with zero resting CPU cost. **Scroll-scrubbed** motion tracks scroll position (`view-timeline` / `ScrollTrigger`). **Ambient** loops (canvas/particles/shimmer) must pause when off-screen (`IntersectionObserver`) and on `document.hidden`. |
| **5. CSS, WAAPI, or Dedicated Engine?** | Match runtime to technical need | **Zero-JS CSS:** states, `<dialog>`/`[popover]` (`@starting-style` + `allow-discrete`), `<details>::details-content`, `scroll-snap`, single-axis `view-timeline`. **WAAPI:** finite imperative timelines, reversible sequences, dynamic FLIP calculations. **Engine (`Motion`, `AutoAnimate`, `GSAP`, `Anime.js`):** interruptible spring physics during unmount (`AnimatePresence`), multi-element coordinated FLIP, or pinned multi-beat timeline scrubbing. |
| **6. Is a 3P dependency justified?** | Check framework & existing deps first | Vue `<TransitionGroup>` and Svelte `svelte/transition` + `svelte/animate/flip` handle most list/state transitions natively (`0` new packages). Only add an external dependency when native platform + existing project packages leave a verifiable gap, keeping to **at most one primary JS animation engine**. |
| **7. Mobile & touch behaviour?** | Coarse pointer & scroll-safety | Wrap cursor followers, magnetic pulls, and hover-tilt parallax inside `@media (hover: hover) and (pointer: fine)`. Never attach passive-blocking `touchmove` handlers; use `touch-action: pan-y` on horizontal drag rails so vertical page scrolling stays responsive. |
| **8. Reduced motion behaviour?** | `prefers-reduced-motion: reduce` | Flatten translation/scale/rotation/parallax into instant switches or short (`<= 140ms`) opacity fades (`translate3d` removed so vestibular triggers drop to zero). Wrap React Motion trees in `<MotionConfig reducedMotion="user">` and GSAP timelines in `gsap.matchMedia()`. |
| **9. What if animation fails or JS is unavailable?** | Progressive enhancement floor | Above-the-fold SSR HTML must render visible (`opacity: 1`) without waiting for JS hydration. Gate initial hide-before-reveal classes behind `@media (scripting: enabled)` or progressive JS attribute flags with an explicit reveal fallback so failed observers or blocked scripts never strand invisible content. |

---

## 2. Context-Derived Timing & Easing Matrix *(No Arbitrary Global Presets)*

Derive duration and curve from **travel distance**, **element mass**, and **visitor mode**:

| Interaction Class | Timing Derivation | Curve Selection | Why |
| :--- | :--- | :--- | :--- |
| **Micro-feedback** *(buttons, switches, checkboxes, hover tint)* | `120–180ms` | `cubic-bezier(0.2, 0, 0, 1)` (fast exit, zero overshoot) | Must feel synchronous with finger/cursor click; bounce feels sluggish in frequent SaaS flows. |
| **Overlays & Panels** *(`<dialog>`, drawers, popovers, accordions)* | Open `220–320ms` · Close `160–220ms` | Open `cubic-bezier(0.16, 1, 0.3, 1)` · Close `cubic-bezier(0.4, 0, 1, 1)` | Exits are ~25% faster than entrances so dismissing UI gets out of the user's way immediately. |
| **Layout & Shared-Element FLIP** *(card -> modal, filter reorder)* | `260–420ms` (or spring `stiffness: 360–440, damping: 32–38`) | Critically damped spring (`0` wobble) or `cubic-bezier(0.22, 1, 0.36, 1)` | Too slow (`>500ms`) blocks click follow-up; high bounce obscures reading labels inside morphing cards. |
| **Editorial / Narrative Reveals** *(viewport headlines, image masks)* | `420–680ms` + max viewport batch stagger `<= 280ms` total | `cubic-bezier(0.19, 1, 0.22, 1)` | Larger viewport travel (`>= 24px` or `clip-path` full-frame) justifies slightly longer deceleration; cap cumulative stagger delay so bottom items never wait `> 300ms`. |
| **Scroll-Scrubbed Parallax / Timeline** | Tied directly to scroll distance (`animation-timeline`) | `linear` curve inside scroll timeline | Eased scroll timelines fight the user's wheel inertia and feel laggy; easing belongs on time-based `gsap.to` smoothing (`scrub: 0.6`) only if explicitly approved. |

---

## 3. Common LLM Implementation Bugs to Explicitly Prevent

1. **Global index stagger runaway:** Multiplying `index * 70ms` across 40 grid cards makes card #30 wait `2.1s`. **Fix:** reset `--stagger` modulo the visible IntersectionObserver batch (`batchIndex`).
2. **Instant `<dialog>` snap without `allow-discrete`:** Animating `display: none <-> block` fails unless `transition-behavior: allow-discrete` and `@starting-style` are both declared alongside `[open]` state.
3. **Scroll-driven `view-timeline` trap:** Attaching `view-timeline` to an outer container with `overflow: hidden` (instead of `overflow: clip`) kills `position: sticky` and breaks nearest scroll-root tracking.
4. **Screen-reader word fragmentation:** Splitting headings into `<span>word</span>` without `aria-label` on the parent and `aria-hidden="true"` on visual fragments makes VoiceOver/NVDA spell or pause awkwardly on every span.
5. **View Transitions `InvalidStateError`:** Assigning identical static `view-transition-name: card` across every list item crashes `document.startViewTransition`. Assign unique IDs (`card-${id}`) or apply/remove the active card's `view-transition-name` dynamically only across the transition promise.
