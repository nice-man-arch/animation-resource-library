# Recipe 09 — Accessible Text & Split-Line Typography Reveals

Covers: **Text and typography animations** (editorial hero headlines, masked reveals, kinetic emphasis).

1. **Purpose & Intended Experience:** Reveal display typography with masked upward editorial slide or word stagger while preserving selectable text and completely clean screen-reader speech.
2. **When to Use:** Hero display titles (`Persuade` / `Experience`), statement bands on portfolios or product launches.
3. **When NOT to Use:** Body copy paragraphs (never split multi-sentence prose into spans), legal text, or documentation headings (`Read`).
4. **Trigger:** Immediate above-the-fold mount (fast settle `<= 500ms`) or `IntersectionObserver` below fold.
5. **Timing & Easing (With Reasoning):** `480ms cubic-bezier(0.19, 1, 0.22, 1)` expo-out with short `28ms` word step (`cap total <= 220ms`). Fast deceleration feels intentional and architectural; long slow fades make headlines unreadable during initial LCP.
6. **Framework Compatibility:** Vanilla JS + CSS, React/Vue/Svelte component wrapper.
7. **Working Minimal Implementation (Screen-Reader-Safe Split Utility, `0` Deps):**

```html
<!-- Original readable text preserved in DOM/ARIA before hydration -->
<h1 class="hero-title" data-split-words>Crafted motion systems.</h1>
```

```css
.word-mask {
  display: inline-block;
  overflow: clip;
  vertical-align: bottom;
  /* Prevent descender clipping (g, y, p, q)! */
  padding-bottom: 0.12em;
  margin-bottom: -0.12em;
}
.word-inner { display: inline-block; }

@media (prefers-reduced-motion: no-preference) and (scripting: enabled) {
  html.split-ready .word-inner.is-entering { transform: translate3d(0, 110%, 0); }
  html.split-ready .word-inner.is-visible {
    transform: translate3d(0, 0, 0);
    transition: transform 480ms cubic-bezier(0.19, 1, 0.22, 1) var(--word-delay, 0ms);
  }
}
```

```js
export function splitWordsSafely(el) {
  if (!el || el.dataset.splitDone === 'true') return () => {};
  const rawText = el.dataset.originalText || el.textContent?.trim() || '';
  if (!rawText) return () => {};
  el.dataset.originalText = rawText;

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    el.textContent = rawText;
    return () => {};
  }

  document.documentElement.classList.add('split-ready');
  // Screen readers read aria-label as one natural sentence, ignoring decorative word spans!
  el.setAttribute('aria-label', rawText);
  el.textContent = '';
  const words = rawText.split(/\s+/);
  const inners = [];
  words.forEach((word, i) => {
    const mask = document.createElement('span');
    mask.className = 'word-mask';
    mask.setAttribute('aria-hidden', 'true');
    const inner = document.createElement('span');
    inner.className = 'word-inner is-entering';
    inner.style.setProperty('--word-delay', `${Math.min(i, 7) * 28}ms`);
    inner.textContent = word;
    mask.appendChild(inner);
    el.appendChild(mask);
    if (i < words.length - 1) el.append(' ');
    inners.push(inner);
  });
  el.dataset.splitDone = 'true';

  // Double-rAF guarantees initial translate3d(0, 110%, 0) paints before transitioning to is-visible
  let f2 = 0;
  const f1 = requestAnimationFrame(() => {
    f2 = requestAnimationFrame(() => {
      inners.forEach((inner) => inner.classList.replace('is-entering', 'is-visible'));
    });
  });

  return () => {
    cancelAnimationFrame(f1);
    cancelAnimationFrame(f2);
    delete el.dataset.splitDone;
    el.textContent = rawText;
    el.removeAttribute('aria-label');
  };
}
```

8. **Accessibility & Reduced-Motion Behaviour:** Setting `aria-label` on the heading and `aria-hidden="true"` on split wrappers stops VoiceOver/NVDA from reading every word as a fragmented stop-start element; `matchMedia('(prefers-reduced-motion: reduce)')` skips DOM splitting altogether. Never animate `opacity: 0` on above-the-fold `h1` hero text when CSS `transform` inside `.word-mask` hides only the vertical offset cleanly—or skip hiding completely before JS runs so SSR LCP stays immediate (`LCP` never penalized!).
9. **Performance Considerations:** `overflow: clip` + extra `0.12em` descender padding prevents clipped `g`/`y`/`p` letters cleanly without reflowing line height; animating `transform` only avoids paint churn.
10. **Optional Library Enhancement:** Use **GSAP `SplitText`** (`gsap`, builder exclusion applies) only when dynamic viewport-resize line re-wrapping (`lines` split) is required, or **Motion Primitives** `text-effect` (`MIT`) in React.
