# Recipe 06 — Collision-Safe Shared-Element Transitions

Covers: **Shared-element transitions** (thumbnail -> lightbox, project card -> detail view).

1. **Purpose & Intended Experience:** Preserve spatial continuity by morphing the exact image, title, or container bounds from its resting list position into a detail view instead of abruptly replacing the screen.
2. **When to Use:** Portfolio case-study expansion, e-commerce quick-view zoom, audio/video player mini-to-expanded transition.
3. **When NOT to Use:** Text blocks whose font-weight, line-wrapping, or aspect ratio changes dramatically across views (morphed snapshots stretch distorted text textures awkwardly—morph the **image box** and crossfade the text cleanly).
4. **Trigger:** Card activation (click / `Enter`) or closing detail view.
5. **Timing & Easing (With Reasoning):** `320ms cubic-bezier(0.22, 1, 0.36, 1)` (or React `Motion` critically damped spring `{ type: 'spring', stiffness: 380, damping: 34 }`). Keeps geometry snappy while tracking aspect changes smoothly.
6. **Framework Compatibility:** Vanilla / Astro / Vue / Svelte via dynamic `document.startViewTransition`, plus React `Motion` `<LayoutGroup>` / `layoutId`.
7. **Working Minimal Implementations:**

**Dynamic One-Shot `view-transition-name` Helper (`0` Collisions, `0` Deps):**
```js
// CRITICAL BUG FIX: Assigning static `view-transition-name` across cards crashes if 2 exist on screen.
// Assign strictly on the active clicked element, snapshot, clear when finished.
export async function morphCardToDetail(sourceMediaEl, openDetailFn) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduced || !sourceMediaEl) {
    openDetailFn();
    return;
  }
  sourceMediaEl.style.viewTransitionName = 'active-hero-media';
  const vt = document.startViewTransition(() => {
    sourceMediaEl.style.viewTransitionName = '';
    const detailMediaEl = openDetailFn(); // returns mounted target <img>/<figure>
    if (detailMediaEl) detailMediaEl.style.viewTransitionName = 'active-hero-media';
  });
  try {
    await vt.finished;
  } finally {
    const active = document.querySelector('[style*="active-hero-media"]');
    if (active) active.style.viewTransitionName = '';
  }
}
```
```css
/* Pair crisp object-fit: cover sizing on the morphing snapshot group */
::view-transition-group(active-hero-media) {
  animation-duration: 320ms;
  animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
}
::view-transition-old(active-hero-media),
::view-transition-new(active-hero-media) {
  height: 100%;
  object-fit: cover;
}
```

**React (`Motion` `LazyMotion` `strict`) When Interruptible Mid-Flight Reversal Is Needed:**
```jsx
import { LayoutGroup, m } from 'motion/react';
// Morph only the container (`m.div`) + `layout="position"` on headings so text doesn't scale-distort!
export function MorphingCard({ id, isOpen, onToggle, title, children }) {
  return (
    <LayoutGroup>
      <m.article layoutId={`card-${id}`} transition={{ type: 'spring', stiffness: 380, damping: 34 }}>
        <m.h3 layout="position">{title}</m.h3>
        {isOpen && children}
      </m.article>
    </LayoutGroup>
  );
}
```

8. **Accessibility & Reduced-Motion Behaviour:** `prefers-reduced-motion` skips geometry interpolation; manage focus transfer explicitly into the opened detail heading/close button and return focus cleanly to the clicked card trigger on close.
9. **Performance Considerations:** Always clean up `view-transition-name` in `finally` so failed/cancelled transitions cannot poison subsequent clicks with `InvalidStateError: Duplicate view-transition-name`. In `Motion`, apply `layout="position"` on text inside `layoutId` boxes so headings translate smoothly instead of stretching horizontally.
10. **Optional Library Enhancement:** Use **Motion Primitives** `morphing-dialog` (`MIT`) when combining shared-element morphing with Radix/FocusLock dialog semantics in React.
