# Recipe 06 — Collision-Safe Shared-Element Transitions

Covers: **Shared-element transitions** (thumbnail -> lightbox, project card -> detail view).

1. **Purpose & Intended Experience:** Preserve spatial continuity when expanding a grid card into a detail view by smoothly morphing the card container and media from the grid representation into a separately mounted detail view, then reversing on dismiss.
2. **When to Use:** Portfolio case-study expansion, product quick-view modal, media mini-to-expanded player.
3. **When NOT to Use:** Text blocks whose font weight, wrapping width, or line count changes sharply between views (morphing raster snapshots stretches text—crossfade detail body copy while morphing the card surface and media frame). Also unsuitable if server-driven navigation already reloads full documents (use Recipe 05 `@view-transition`).
4. **Trigger:** Card trigger click / `Enter`, backdrop/close click, or `Escape`.
5. **Timing & Easing (With Reasoning):** Starting default `320ms cubic-bezier(0.22, 1, 0.36, 1)` (or critically damped React Motion spring `{ type: 'spring', stiffness: 380, damping: 34 }`). Keeps geometry crisp across grid-to-modal distances without bounce obscuring image details.
6. **Framework Compatibility:** Vanilla / Astro / Vue / Svelte via single-shot `document.startViewTransition` helper; React / Next.js via `Motion` `<LayoutGroup>` + `<AnimatePresence>` *(React variation marked static-reviewed unless bundled in host React app)*.
7. **Working Minimal Implementations:**

**Vanilla Zero-Dep Dynamic `view-transition-name` Controller (`0` Collisions + Bidirectional Morph + Rapid Cancel):**
```js
let activeTransition = null;

// Safely morphs from a source element leaving view state to a destination element entering view state.
// Works identically for open (card -> detail) and close (detail -> card) with rapid-click abort handling.
export async function runSharedElementMorph(getFromEl, commitDomAndGetToEl) {
  const fromEl = getFromEl?.();
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    commitDomAndGetToEl();
    return;
  }
  activeTransition?.skipTransition?.();

  let toEl = null;
  if (fromEl) fromEl.style.viewTransitionName = 'active-hero-media';

  const vt = document.startViewTransition(() => {
    if (fromEl) fromEl.style.viewTransitionName = '';
    toEl = commitDomAndGetToEl() || null;
    if (toEl) toEl.style.viewTransitionName = 'active-hero-media';
  });
  vt.ready?.catch(() => {});
  vt.updateCallbackDone?.catch(() => {});
  activeTransition = vt;

  try {
    await vt.finished;
  } catch {
    // skipTransition() on rapid clicks rejects vt.finished cleanly without breaking subsequent clicks
  } finally {
    if (activeTransition === vt) activeTransition = null;
    if (fromEl) fromEl.style.viewTransitionName = '';
    if (toEl) toEl.style.viewTransitionName = '';
  }
}
```
```css
/* Keep aspect framing clean during browser snapshot morphing */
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

**React (`Motion` `LazyMotion` `strict`) Genuine Card-to-Detail Shared-Element Transition:**
```jsx
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, LazyMotion, MotionConfig, domAnimation, m } from 'motion/react';

const SPRING = { type: 'spring', stiffness: 380, damping: 34 };

export function GalleryWithSharedDetail({ items }) {
  const [selectedId, setSelectedId] = useState(null);
  const lastOpenedIdRef = useRef(null);
  const triggerRefs = useRef(new Map());
  const closeBtnRef = useRef(null);

  const selected = items.find((item) => item.id === selectedId) ?? null;

  const openItem = (id) => {
    lastOpenedIdRef.current = id;
    setSelectedId(id);
  };

  const closeDetail = () => {
    const restoreId = lastOpenedIdRef.current;
    setSelectedId(null);
    requestAnimationFrame(() => triggerRefs.current.get(restoreId)?.focus());
  };

  useEffect(() => {
    if (!selected) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e) => { if (e.key === 'Escape') closeDetail(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <LayoutGroup>
          <ul className="card-grid">
            {items.map((item) => {
              const isSelected = selectedId === item.id;
              return (
                <li key={item.id} className="card-slot">
                  {isSelected ? (
                    <div className="card-placeholder" aria-hidden="true" />
                  ) : (
                    <m.article layoutId={`card-${item.id}`} transition={SPRING} className="grid-card">
                      <button
                        type="button"
                        ref={(el) => (el ? triggerRefs.current.set(item.id, el) : triggerRefs.current.delete(item.id))}
                        onClick={() => openItem(item.id)}
                      >
                        <m.img layoutId={`media-${item.id}`} src={item.image} alt={item.alt} transition={SPRING} />
                        <m.span layout="position">{item.title}</m.span>
                      </button>
                    </m.article>
                  )}
                </li>
              );
            })}
          </ul>

          <AnimatePresence>
            {selected && (
              <div className="detail-backdrop" onClick={closeDetail}>
                <m.section
                  key={selected.id}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby={`detail-title-${selected.id}`}
                  layoutId={`card-${selected.id}`}
                  transition={SPRING}
                  className="detail-panel"
                  onClick={(e) => e.stopPropagation()}
                >
                  <m.img layoutId={`media-${selected.id}`} src={selected.image} alt={selected.alt} transition={SPRING} />
                  <m.h2 layout="position" id={`detail-title-${selected.id}`}>{selected.title}</m.h2>
                  <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
                    <p>{selected.summary}</p>
                    <button ref={closeBtnRef} type="button" onClick={closeDetail}>Close</button>
                  </m.div>
                </m.section>
              </div>
            )}
          </AnimatePresence>
        </LayoutGroup>
      </MotionConfig>
    </LazyMotion>
  );
}
```
*Lifecycle explanation:* When `openItem(id)` runs, `<m.article layoutId="card-id">` unmounts from its `<li className="card-slot">` (whose `.card-placeholder` keeps grid geometry stable), while `<m.section layoutId="card-id">` mounts inside `<AnimatePresence>`. Because both share `LayoutGroup` and matching `layoutId`s (`card-${id}` and `media-${id}`), Motion measures the unmounting source rect and animates the newly mounted detail surface smoothly between them—reversing on `closeDetail()`.

8. **Accessibility & Reduced-Motion Behaviour:** `<MotionConfig reducedMotion="user">` and `prefers-reduced-motion` skip spatial projection automatically. Detail dialog transfers initial focus to the close button, supports `Escape` and backdrop dismissal, and restores focus cleanly to the originating card `<button>`.
9. **Performance Considerations:** Always clear `viewTransitionName` inside `try/finally` and invoke `skipTransition()` on rapid consecutive clicks so View Transitions never collide with `InvalidStateError`. In React, avoid sharing `layoutId` on multi-line detail prose; fade detail body text in separately (`opacity` `160ms`).
10. **Optional Library Enhancement:** Use **Motion Primitives** `morphing-dialog` (`MIT`) if you prefer pre-wired focus trapping and scroll lock on top of Motion's `layoutId`.
