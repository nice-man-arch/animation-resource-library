# Recipe 07 — CSS-First Scroll Progress & Restrained Parallax / Storytelling

Covers: **Parallax and scroll storytelling** plus reading progress indicators.

1. **Purpose & Intended Experience:** Link scroll position deterministically to subtle vertical parallax depth, sticky stage progression, or a top reading progress bar with zero wheel-jacking.
2. **When to Use:** Editorial case studies, longform feature narratives, and long article reading indicators.
3. **When NOT to Use:** Dense operational forms, data tables, or mobile-heavy e-commerce feeds where pinned traps steal scroll gestures.
4. **Trigger:** Document or nearest ancestor scroll progress (`animation-timeline: scroll()` / `view-timeline`).
5. **Timing & Easing (With Reasoning):** Always `linear` timing function when scrubbed directly by `animation-timeline`. Scroll-linked easing compounds user scroll acceleration and makes pages feel rubbery. Keep parallax displacement modest (`-6%` to `+6%` on `scale(1.12)` cropped media—never expose blank gutters).
6. **Framework Compatibility:** Pure CSS `@supports (animation-timeline: scroll())` across all frameworks; React/Vanilla `GSAP ScrollTrigger` variation when pinned multi-beat storytelling is required.
7. **Working Minimal Implementations:**

**Zero-JS CSS Scroll Progress & Parallax (`overflow: clip` safe!):**
```css
/* CRITICAL RULE: Use overflow: clip on sticky/scroll ancestors, NEVER overflow: hidden! */
.story-band { position: relative; overflow: clip; }
.story-media-frame { overflow: clip; }

@supports (animation-timeline: scroll()) {
  @media (prefers-reduced-motion: no-preference) {
    .reading-progress {
      position: fixed;
      inset: 0 0 auto 0;
      height: 3px;
      transform-origin: 0 50%;
      transform: scaleX(0);
      animation: fill-bar linear both;
      animation-timeline: scroll(root);
    }
    .parallax-img {
      transform: scale(1.12);
      animation: drift-y linear both;
      animation-timeline: view();
      animation-range: entry 0% exit 100%;
    }
    @keyframes fill-bar { to { transform: scaleX(1); } }
    @keyframes drift-y {
      from { transform: scale(1.12) translate3d(0, -5%, 0); }
      to   { transform: scale(1.12) translate3d(0, 5%, 0); }
    }
  }
}
```

**Multi-Beat Pinned Storytelling (When CSS `view-timeline` Isn't Enough — GSAP `ScrollTrigger`, Keyboard/SR Accessible):**
```js
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

export function mountPinnedStory(stageEl, panelEls) {
  const mm = gsap.matchMedia();
  // Illustrative desktop viewport width >= 900px & reduced-motion guard; tune breakpoint per layout
  mm.add('(prefers-reduced-motion: no-preference) and (min-width: 900px)', () => {
    const syncInert = (activeIdx) => {
      panelEls.forEach((p, idx) => {
        const active = idx === activeIdx;
        p.inert = !active;
        p.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
    };
    syncInert(0);

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: stageEl,
        start: 'top top',
        end: '+=1600',
        pin: true,
        scrub: 0.6,
        onUpdate: (self) => {
          const idx = Math.min(panelEls.length - 1, Math.floor(self.progress * panelEls.length));
          syncInert(idx);
        },
      },
    });
    panelEls.forEach((panel, i) => {
      if (i > 0) tl.fromTo(panel, { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1 });
    });

    return () => {
      panelEls.forEach((p) => {
        p.inert = false;
        p.removeAttribute('aria-hidden');
      });
    };
  });
  return () => mm.revert();
}
```

8. **Accessibility & Reduced-Motion Behaviour:** On `@media (prefers-reduced-motion: reduce)` or small screens (`< 900px`), unpin sticky scenes into normal static vertical flow (`mm.add` automatically clears `inert`/`aria-hidden` and reverts GSAP inline styles) so screen magnifiers and mobile touch readers are never trapped. Also provide non-pinned anchor links or previous/next controls if a pinned sequence contains interactive elements.
9. **Performance Considerations:** CSS `scroll()`/`view-timeline` runs off the main thread cleanly for `transform` (`translate3d` / `scaleX`). Never attach `window.addEventListener('scroll', ...)` running DOM layout measurements per frame.
10. **Optional Library Enhancement:** Use **GSAP (`gsap`)** + `ScrollTrigger` (`PERMISSIVE_WITH_CONDITIONS` — not for competing visual animation editors) for coordinated multi-chapter pinning; add **Lenis** (`MIT`) only if desktop wheel inertia is explicitly approved (`never` on touch/docs/SaaS).
