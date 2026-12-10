# Recipe 10 — Tactile Card Lift, Image Mask Reveals & Fine-Pointer Highlight

Covers: **Card and image interactions** across desktop pointers and touch phones.

1. **Purpose & Intended Experience:** Reward pointer exploration on product/editorial cards with smooth inner image zoom and localized surface highlight—while staying strictly inert on mobile touch taps.
2. **When to Use:** Portfolio thumbnails, product cards, editorial galleries.
3. **When NOT to Use:** Static informational alert boxes, dense table cells, or touch screens (`hover: none`).
4. **Trigger:** Pointer hover (`hover: hover` + `pointer: fine`), `:focus-visible` keyboard focus, or delegated `pointermove` throttled via `requestAnimationFrame`.
5. **Timing & Easing (With Reasoning):** Media inner scale (`1 -> 1.04`) `360ms cubic-bezier(0.22, 1, 0.36, 1)` (unhurried editorial ease); card focus/press confirmation `160ms ease`. Keep scale delta subtle (`<= 1.05`) to avoid pixel softening on retina thumbnails.
6. **Framework Compatibility:** Pure CSS + tiny delegated JS listener (works everywhere: HTML, Astro, Vue, Svelte, React).
7. **Working Minimal Implementation (Zero External Dependencies):**

```css
.media-card {
  position: relative;
  border-radius: var(--radius-card, 12px);
  overflow: clip;
  transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
}
.media-card img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  transition: transform 360ms cubic-bezier(0.22, 1, 0.36, 1);
}
/* Keyboard parity even on non-hover focus */
.media-card:has(:focus-visible) {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}
/* CRITICAL MOBILE GUARD: Never apply hover/cursor spotlight on touch screens! */
@media (hover: hover) and (pointer: fine) {
  .media-card::after {
    content: "";
    position: absolute;
    inset: 0;
    pointer-events: none;
    opacity: 0;
    background: radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgb(255 255 255 / 0.14), transparent 70%);
    transition: opacity 220ms ease;
  }
  .media-card:hover::after { opacity: 1; }
  .media-card:hover img { transform: scale(1.04); }
}
@media (prefers-reduced-motion: reduce) {
  .media-card, .media-card img, .media-card::after { transition: none !important; transform: none !important; }
}
```

```js
// Single delegated rAF-throttled listener on parent grid (not per card!)
export function mountPointerHighlight(gridEl) {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return () => {};
  let frame = 0;
  const onMove = (e) => {
    const targetEl = e.target instanceof Element ? e.target : null;
    const card = targetEl?.closest('.media-card');
    if (!card || frame) return;
    frame = requestAnimationFrame(() => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
      frame = 0;
    });
  };
  gridEl.addEventListener('pointermove', onMove, { passive: true });
  return () => { gridEl.removeEventListener('pointermove', onMove); if (frame) cancelAnimationFrame(frame); };
}
```

8. **Accessibility & Reduced-Motion Behaviour:** Uses `:has(:focus-visible)` with explicit outline outside scaled `<img>` so keyboard users get clear visual feedback without scaling jitter; touch screens never get "sticky hover" overlays after tap.
9. **Performance Considerations:** Animates inner `<img>` (`transform: scale`) and radial overlay `opacity` only—no box-shadow elevation animations per frame (`box-shadow` repaints every frame; overlay opacity composites cleanly). Explicit `aspect-ratio` eliminates CLS.
10. **Optional Library Enhancement:** Use **Inspira UI** (`MIT`, Vue/Nuxt) or stripped **Magic UI** `magic-card` (`MIT`, React) only if complex interactive shaders/3D tilts are explicitly desired and tested on mid-tier hardware.
