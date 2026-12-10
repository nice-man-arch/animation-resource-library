# Category A — Animation Engines *(Beyond CSS & WAAPI)*

**Rule:** Always check native CSS (`@starting-style`, `view-timeline`, View Transitions API, `scroll-behavior`) and WAAPI (`element.animate()`), plus existing local skills (`cinematic-ui/kit/`, `design-taste-frontend/assets/scenes/`, `react-animation-studio`), **before** adding a JS engine. Prefer **one primary JS animation engine per project**; returning `0` engines is often optimal (e.g., docs, crisp SaaS CRUD).

## 1. Native CSS & Web Animations API (WAAPI) *(Check First)*
- **Use for:** Hover/press feedback, `<dialog>`/`[popover]` transitions (`@starting-style`), single-axis CSS Scroll-Driven Animations (`view-timeline` with `@supports` fallback), MPA/SPA route transitions (`startViewTransition`), WAAPI keyframes.
- **References:** Native browser CSS/WAAPI specifications and optional sibling skill `modern-web-guidance` *(when installed: `guides/ui-behaviors/` for `animate-element-entry-exit`, `same-document-transitions`, `physics-based-easing`, `line-drawing-animation`)*.
- **Truth Check:** Not all CSS properties run off-main-thread—`width`, `height`, `interpolate-size` (`block-size: auto`), `box-shadow`, and color shifts trigger layout/paint; `transform` and `opacity` avoid layout reflow.

## 2. Primary General-Purpose Engines & Narrow-Scope Utilities

*(In `catalogue/index.json`, `AutoAnimate` and `Lenis` carry `category: "utility-library"` rather than `animation-engine` so full-engine lookups stay cleanly separated.)*

| Engine | Best Fit | Licence & Provenance | Implementation Guardrails |
| :--- | :--- | :--- | :--- |
| **Motion** (`motion` `15.0.2` / Vue `motion-v`) | Interactive component states, spring physics, shared-element `layoutId`, `AnimatePresence` unmounts across React, Vue, Vanilla JS (`animate` mini), Svelte (`motion` core). | **`PERMISSIVE` (`MIT`)** · [motiondivision/motion](https://github.com/motiondivision/motion) (`LICENSE.md`) | Wrap React roots in `<LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user">`. Note measured package size varies by entry point & tree-shaking (v15 docs report ~3.3 KB for WAAPI mini `useAnimate`, ~5 KB initial shell for `LazyMotion` `domAnimation` vs full `<motion>` runtime; verified `2026-12-09`). |
| **GSAP** (`gsap` `3.15.1` + `@gsap/react`) | Complex multi-stage timelines, pinned **scrollytelling**, synchronized SVG/DOM staging, `SplitText`, `MorphSVG`, `Flip`. | **`PERMISSIVE_WITH_CONDITIONS`** · [Standard "No Charge" License](https://gsap.com/community/standard-license/) *(verified `2026-12-09`; commercial sites/apps & plugins free; **cannot** build competing visual no-code animation builders)* | Local `cinematic-ui/kit/reel.js` already provides a GSAP playhead architecture. Always wrap React setup in `useGSAP(..., { scope })` and guard animations with `gsap.matchMedia()` for `(prefers-reduced-motion: no-preference)`. |
| **AutoAnimate** (`@formkit/auto-animate` `0.11.0`) | Drop-in **SaaS list/filter/sort** reordering, accordion height/item mount/unmount across React, Vue, Svelte, Vanilla (`0` runtime deps). | **`PERMISSIVE` (`MIT`)** · [formkit/auto-animate](https://github.com/formkit/auto-animate) (`LICENSE`) | Redundant if `Motion` (`layout`) is already active on that project; honors `prefers-reduced-motion` natively. |
| **Anime.js** (`animejs` `5.0.1`) | Pure-MIT programmatic **SVG, canvas, and DOM timelines/staggers** for Vanilla/Astro/Vue/Svelte or commercial animation-editor builders where GSAP's builder clause prohibits GSAP. | **`PERMISSIVE` (`MIT`)** · [juliangarnier/anime](https://github.com/juliangarnier/anime) (`LICENSE.md`) | Duplicates GSAP timeline functionality—never bundle alongside GSAP. |

## 3. Optional Specialist Runtimes *(Distinct Roles Only — Free & Permissive Core)*

| Engine | Only Justified When | Licence & Provenance | Constraints |
| :--- | :--- | :--- | :--- |
| **Lenis** (`lenis` `1.3.30`) | Level 3–4 or showcase editorial sites where smooth wheel inertia paired with scrubbed scenes is explicitly approved. | **`PERMISSIVE` (`MIT`)** · [darkroomengineering/lenis](https://github.com/darkroomengineering/lenis) (`LICENSE`) | **Do not** use on docs (`Read`), SaaS (`Operate`), or coarse/touch devices; disable automatically under `prefers-reduced-motion`. |
| **dotLottie** (`@lottiefiles/dotlottie-web` `0.83.2`) | Displaying client-supplied or free Lottie Simple License `.lottie`/`.json` vector illustrations. | **`PERMISSIVE_WITH_CONDITIONS` (`MIT` player / separate asset licence)** · [LottieFiles/dotlottie-web](https://github.com/LottieFiles/dotlottie-web) (`LICENSE`) | Prefer over legacy `lottie-web` (`5.13.0`, larger unpacked JS payload). Self-host `.wasm` (ThorVG) & lazy-load below fold. Separate **MIT runtime** from **asset licence** (`Lottie Simple License` for free assets; **do not** recommend paid/premium Lottie assets). |

## 4. Excluded / Optional-Paid Engines & Tiers *(Outside Approved Free Core)*

Excluded from standard `lookup.mjs` recommendations unless explicitly opted in with `--include-paid`:

- **Rive Paid Editor Exports (`rive` — `PAID_FEATURE_REQUIRED`):** While `@rive-app/canvas` (`2.59.0`) and `@rive-app/webgl2` runtimes are `MIT`, authoring unbranded production `.riv` exports without Rive's visible splash screen requires a paid Rive subscription (Cadet+ plan), and Marketplace `.riv` files default to `CC BY 4.0`. Never select Rive unless the client already owns clean unbranded `.riv` files.
- **Motion+ *(Paid)*:** Motion's open-source MIT engine (`motion`) is core; **Motion+** paid templates and commercial UI blocks are excluded.
