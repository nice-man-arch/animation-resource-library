# Recipe 01 — Viewport-Batched Staggered Scroll Reveals

Covers: **Staggered entrance animations** and **Scroll-triggered reveals**.

1. **Purpose & Intended Experience:** Introduce grouped cards, editorial sections, or feature lists smoothly as they enter the viewport without making later items wait on earlier off-screen delays.
2. **When to Use:** Card grids, multi-column feature breakdowns, or portfolio indices on marketing and showcase pages.
3. **When NOT to Use:** Above-the-fold hero content (never delay LCP behind an observer), dense documentation, or live operational tables where delayed row painting slows scanning.
4. **Trigger:** `IntersectionObserver` (`threshold: 0.01`, rootMargin `-2% 0px`) with synchronous in-viewport reveal, dynamic-node `refresh()`, and fail-open fallback for elements that never intersect.
5. **Timing & Easing (With Reasoning):** `380ms` duration, `cubic-bezier(0.22, 1, 0.36, 1)` ease-out with `45ms` stagger per visible sibling **reset per batch (`Math.min(batchIndex, 5) * 45ms`)**. Capping batch stagger prevents card #36 at the bottom of a long page from waiting `1.6s+` after scrolling into view. Displacement stays short (`14px` translateY) so typography never swims across the screen.
6. **Framework Compatibility:** Vanilla HTML/CSS/JS, Astro, Vue 3/Nuxt, Svelte 5, React/Next.js.
7. **Working Minimal Implementation (Zero External Dependencies):**

```html
<!-- Keep above-the-fold hero outside data-reveal -->
<ul class="card-grid" data-reveal-group>
  <li data-reveal>Item A</li>
  <li data-reveal>Item B</li>
  <li data-reveal>Item C</li>
</ul>
```

```css
/* SSR/No-JS safety: only pre-hide when scripting is enabled AND hydrated script marks document */
@media (prefers-reduced-motion: no-preference) and (scripting: enabled) {
  html.reveal-ready [data-reveal] {
    opacity: 0;
    transform: translate3d(0, 14px, 0);
  }
  html.reveal-ready [data-reveal].is-visible {
    opacity: 1;
    transform: translate3d(0, 0, 0);
    transition:
      opacity 380ms cubic-bezier(0.22, 1, 0.36, 1) var(--reveal-delay, 0ms),
      transform 380ms cubic-bezier(0.22, 1, 0.36, 1) var(--reveal-delay, 0ms);
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-reveal] { opacity: 1 !important; transform: none !important; transition: none !important; }
}
```

```js
// Vanilla / Astro / Vue onMounted / React useEffect controller with dynamic refresh, fail-open, & teardown
export function mountBatchReveals(root = document, { failOpenMs = 2200 } = {}) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const revealAll = (targets) => targets.forEach((el) => el.classList.add('is-visible'));

  if (!('IntersectionObserver' in window) || reduced) {
    revealAll([...root.querySelectorAll('[data-reveal]')]);
    return () => {};
  }

  document.documentElement.classList.add('reveal-ready');
  const observed = new WeakSet();

  const io = new IntersectionObserver((entries) => {
    let batchIndex = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.style.setProperty('--reveal-delay', `${Math.min(batchIndex++, 5) * 45}ms`);
      entry.target.classList.add('is-visible');
      io.unobserve(entry.target);
    }
  }, { threshold: 0.01, rootMargin: '0px 0px -2% 0px' });

  const observeNew = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    let initialBatch = 0;
    for (const el of root.querySelectorAll('[data-reveal]')) {
      if (el.classList.contains('is-visible') || observed.has(el)) continue;
      const rect = el.getBoundingClientRect();
      // Reveal items already in or above the initial viewport synchronously
      if (rect.top < vh * 0.98) {
        el.style.setProperty('--reveal-delay', `${Math.min(initialBatch++, 5) * 45}ms`);
        el.classList.add('is-visible');
      } else {
        observed.add(el);
        io.observe(el);
      }
    }
  };

  observeNew();

  // Fail-open guard: never leave elements stuck invisible if observer callbacks stall or container scrolls unusually
  const failOpenTimer = setTimeout(() => {
    revealAll([...root.querySelectorAll('[data-reveal]:not(.is-visible)')]);
  }, failOpenMs);

  const cleanup = () => {
    clearTimeout(failOpenTimer);
    io.disconnect();
  };
  cleanup.refresh = observeNew;
  return cleanup;
}
```

**React (`Motion` `LazyMotion` `strict`) Variation (SSR-visible `initial={false}` until hydrated; below-the-fold only):**
```jsx
import { useEffect, useState } from 'react';
import { LazyMotion, MotionConfig, domAnimation, m } from 'motion/react';
// Wrap once at app root: <LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user">
export function RevealCard({ index = 0, children }) {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => { setHydrated(true); }, []);

  return (
    <m.div
      initial={hydrated ? { opacity: 0, y: 14 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1], delay: Math.min(index % 4, 3) * 0.045 }}
    >
      {children}
    </m.div>
  );
}
```

8. **Accessibility & Reduced-Motion Behaviour:** No-JS renders visible content via `scripting: enabled` + `.reveal-ready` opt-in; reduced-motion forces static full-opacity layout; DOM reading order and `Tab` order never change.
9. **Performance Considerations:** Uses one shared `IntersectionObserver` per root container and unobserves immediately on intersection (`0` idle scroll listeners); animates only `transform` + `opacity` without setting permanent `will-change`.
10. **Optional Library Enhancement:** Add `GSAP ScrollTrigger.batch()` only when synchronizing timeline staggers with pinned scrollytelling scenes (`gsap` licence requires no competing animation-builder usage).
