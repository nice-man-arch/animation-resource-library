# Recipe 11 — Touch-Safe Pointer Drag Rails & Restrained Cursor Cues

Covers: **Drag and gesture interactions** and **Cursor interactions**.

1. **Purpose & Intended Experience:** Provide tactile horizontal swipe/drag scrolling on galleries or comparison rails that feels native on touchscreens, works via keyboard arrow buttons on desktop, and optionally renders a fine-pointer label/follower without trapping scroll or touching phones.
2. **When to Use:** Editorial horizontal image strips, before/after comparison sliders, desktop preview cursors (`Experience` mode).
3. **When NOT to Use:** Vertically scrolled card grids (`Operate`), navigation menus, or any interaction lacking plain button/keyboard alternatives.
4. **Trigger:** Native scroll/touch swipe (`scroll-snap-type`), pointer capture drag (`pointerdown`/`pointermove` with `touch-action: pan-y`), and Prev/Next `<button>` controls.
5. **Timing & Easing (With Reasoning):** Native inertial momentum (`scroll-behavior: smooth` on button clicks); cursor follower lerp `0.18` per frame (soft lag without feeling disconnected; stop `rAF` immediately when pointer rests `<= 0.5px` from target!).
6. **Framework Compatibility:** Zero-dependency CSS Scroll Snap + Pointer Events across Vanilla, Astro, Vue, Svelte, React.
7. **Working Minimal Implementations:**

```html
<section aria-roledescription="carousel" aria-label="Studio Frames">
  <button type="button" data-rail-prev aria-label="Previous slide">Prev</button>
  <button type="button" data-rail-next aria-label="Next slide">Next</button>
  <div class="snap-rail" tabindex="0">
    <figure class="snap-slide">Frame 1</figure>
    <figure class="snap-slide">Frame 2</figure>
    <figure class="snap-slide">Frame 3</figure>
  </div>
</section>
```

```css
.snap-rail {
  display: flex;
  gap: 1rem;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-behavior: smooth;
  overscroll-behavior-x: contain;
  /* Preserves vertical scroll on phones while handling horizontal swipes (pan-y fallback for WebKit)! */
  touch-action: pan-y;
  touch-action: pan-y pinch-zoom;
}
.snap-slide { flex: 0 0 min(82%, 28rem); scroll-snap-align: start; }
@media (prefers-reduced-motion: reduce) { .snap-rail { scroll-behavior: auto; } }
```

```js
// Desktop mouse drag + accessible Prev/Next buttons; touch uses native scrolling smoothly
export function mountDragRail(rail, prevBtn, nextBtn) {
  if (!rail) return () => {};
  const ac = new AbortController();
  const step = () => Math.max(rail.clientWidth * 0.8, 240);
  prevBtn?.addEventListener('click', () => rail.scrollBy({ left: -step() }), { signal: ac.signal });
  nextBtn?.addEventListener('click', () => rail.scrollBy({ left: step() }), { signal: ac.signal });

  let dragging = false, startX = 0, startScroll = 0, activePointerId = null;
  rail.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return; // Touch & pen stay native!
    dragging = true;
    activePointerId = e.pointerId;
    startX = e.clientX;
    startScroll = rail.scrollLeft;
    rail.setPointerCapture?.(e.pointerId);
  }, { signal: ac.signal });
  rail.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    rail.scrollLeft = startScroll - (e.clientX - startX);
  }, { signal: ac.signal });
  const end = () => {
    if (dragging && activePointerId !== null) rail.releasePointerCapture?.(activePointerId);
    dragging = false;
    activePointerId = null;
  };
  rail.addEventListener('pointerup', end, { signal: ac.signal });
  rail.addEventListener('pointercancel', end, { signal: ac.signal });
  return () => ac.abort();
}
```

8. **Accessibility & Reduced-Motion Behaviour:** `e.pointerType !== 'mouse'` skips custom mouse drag capture so mobile touch momentum never fights JS; `tabindex="0"` + Prev/Next `<button>` (`>= 44x44px` recommended touch target) guarantees full keyboard + screen-reader access. Never hide the native OS cursor completely (`cursor: none` hurts low-vision & trackpad users unless strictly inside an explicit full-screen canvas with Escape reset).
9. **Performance Considerations:** Zero continuous `requestAnimationFrame` idle loops when untouched; `touch-action: pan-y pinch-zoom` keeps mobile scroll threads completely responsive.
10. **Optional Library Enhancement:** Add **Motion Primitives** `cursor` (`MIT`) or **Magic UI** `pointer` (`MIT`) only if React spring custom cursor badges on fine desktop pointers are required (`never` on mobile).
