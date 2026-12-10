# Recipe 08 — Sliding Navigation Pills, Sticky Morph Headers & Drawers

Covers: **Navigation transitions** (active tab underline/pill, sticky header adaptation, mobile drawer).

1. **Purpose & Intended Experience:** Communicate active location continuously across horizontal tabs or shrink header height smoothly once scrolled, without shifting page flow underneath.
2. **When to Use:** Tab bars, segmented filter controls, marketing/docs headers, mobile drawer navigation.
3. **When NOT to Use:** Do not auto-hide sticky headers aggressively on scroll-up/down inside dense dashboards (`Operate`), where constant chrome jumping harms target accuracy.
4. **Trigger:** Tab selection click / Arrow key focus switch; `IntersectionObserver` sentinel crossing top `1px` line.
5. **Timing & Easing (With Reasoning):** Tab pill glide `220ms cubic-bezier(0.22, 1, 0.36, 1)` (fast enough to chase rapid ArrowLeft/ArrowRight switches without lagging); sticky header transition `200ms ease`.
6. **Framework Compatibility:** Zero-JS CSS Anchor Positioning / sentinel + `<dialog>` drawer (Vanilla, Astro, Vue, Svelte, React); optional React `Motion` `<m.span layoutId>` or Svelte `crossfade`.
7. **Working Minimal Implementations:**

**Sticky Sentinel (`0` Scroll Listeners) + Accessible `<dialog>` Mobile Drawer:**
```html
<div id="top-sentinel" aria-hidden="true"></div>
<header class="site-header" id="site-header">
  <nav aria-label="Primary">
    <a href="#work" class="nav-link" aria-current="page">Work</a>
    <a href="#specs" class="nav-link">Specs</a>
  </nav>
  <button type="button" id="open-menu" aria-controls="mobile-nav" aria-expanded="false">Menu</button>
</header>
<dialog id="mobile-nav" class="nav-drawer" aria-label="Mobile menu">
  <button type="button" id="close-menu">Close</button>
  <a href="#work">Work</a><a href="#specs">Specs</a>
</dialog>
```

```js
export function mountNavAndDrawer({ sentinel, header, drawer, openBtn, closeBtn }) {
  const ac = new AbortController();
  let io = null;
  if (sentinel && header && 'IntersectionObserver' in window) {
    io = new IntersectionObserver(([e]) => header.classList.toggle('is-stuck', !e.isIntersecting));
    io.observe(sentinel);
  }
  openBtn?.addEventListener('click', () => {
    if (!drawer || drawer.open) return;
    drawer.showModal();
    openBtn.setAttribute('aria-expanded', 'true');
  }, { signal: ac.signal });
  closeBtn?.addEventListener('click', () => drawer?.close(), { signal: ac.signal });
  drawer?.addEventListener('close', () => openBtn?.setAttribute('aria-expanded', 'false'), { signal: ac.signal });
  return () => {
    io?.disconnect();
    ac.abort();
  };
}
```

**Sliding Active Tab Pill — React (`Motion` `LazyMotion`) & Pure CSS Anchor Alternative:**
```css
/* Pure CSS sliding indicator in Anchor Positioning browsers, clean active border fallback elsewhere */
.tablist { position: relative; isolation: isolate; display: flex; gap: 0.25rem; }
.tab-btn[aria-selected="true"] { anchor-name: --active-tab; }
@supports (anchor-name: --a) {
  .tab-pill {
    position: absolute;
    inset: anchor(--active-tab top) anchor(--active-tab right) anchor(--active-tab bottom) anchor(--active-tab left);
    transition: inset 220ms cubic-bezier(0.22, 1, 0.36, 1);
    pointer-events: none;
    z-index: -1;
  }
}
```
```jsx
import { m } from 'motion/react';
// Inside LazyMotion strict: smooth shared underline across React tabs
{isActive && <m.span layoutId="nav-pill" className="tab-pill" transition={{ type: 'spring', stiffness: 440, damping: 36 }} />}
```

8. **Accessibility & Reduced-Motion Behaviour:** Keep `aria-current="page"`, `aria-selected`, and `aria-expanded` updated synchronously regardless of animation progress; wrap drawer sliding transforms in `@starting-style` + `allow-discrete` and disable movement under `prefers-reduced-motion`.
9. **Performance Considerations:** `IntersectionObserver` sentinel fires **once** on scroll crossing instead of running JS on every pixel scrolled. Never animate header `height` (animates layout downward across entire page)—change `padding-block` only slightly or transition a background/border layer opacity.
10. **Optional Library Enhancement:** Add **Motion Primitives** `animated-background` (`MIT`) in React when sliding hover/active highlight groups span dynamic children.
