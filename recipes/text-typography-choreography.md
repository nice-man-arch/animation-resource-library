# Recipe 09 — Accessible Text & Split-Line Typography Reveals

Covers: **Text and typography animations** (editorial hero headlines, masked reveals, kinetic emphasis).

1. **Purpose & Intended Experience:** Reveal display typography with masked upward editorial slide or word stagger while preserving selectable text and completely clean screen-reader speech.
2. **When to Use:** Below-the-fold statement bands, editorial section headings, or secondary kinetic emphasis on marketing and showcase pages.
3. **When NOT to Use:** **Never** use masked `translateY(110%)` hides on critical above-the-fold hero `<h1>` headlines (first paint / LCP must remain immediately legible without waiting for JS or `rAF`). Also avoid on multi-sentence body copy or documentation headings.
4. **Trigger:** `IntersectionObserver` on below-the-fold headings (or immediate non-clipping micro-settlement on hydrated display text).
5. **Timing & Easing (With Reasoning):** `480ms cubic-bezier(0.19, 1, 0.22, 1)` expo-out with short `28ms` word step (`cap total <= 220ms`). Fast deceleration feels intentional and architectural; long slow fades make headlines unreadable during initial LCP.
6. **Framework Compatibility:** Vanilla JS + CSS, React/Vue/Svelte component wrapper.
7. **Working Minimal Implementation (Screen-Reader-Safe Split Utility, `0` Deps):**

```html
<!-- Keep critical above-the-fold LCP <h1> unclipped; use data-split-words on secondary display headings -->
<h2 class="section-title" data-split-words>Crafted <em>motion</em> systems.</h2>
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
  const originalHTML = el.dataset.originalHtml || el.innerHTML;
  el.dataset.originalText = rawText;
  el.dataset.originalHtml = originalHTML;

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return () => {};
  }

  document.documentElement.classList.add('split-ready');
  // Preserve natural sentence for screen readers while hiding split wrappers from AT
  el.setAttribute('aria-label', rawText);

  const inners = [];
  let wordIndex = 0;

  const wrapTextNodes = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = child.nodeValue.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        for (const part of parts) {
          if (!part) continue;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
          } else {
            const mask = document.createElement('span');
            mask.className = 'word-mask';
            mask.setAttribute('aria-hidden', 'true');
            const inner = document.createElement('span');
            inner.className = 'word-inner is-entering';
            inner.style.setProperty('--word-delay', `${Math.min(wordIndex++, 7) * 28}ms`);
            inner.textContent = part;
            mask.appendChild(inner);
            frag.appendChild(mask);
            inners.push(inner);
          }
        }
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        child.setAttribute('aria-hidden', 'true');
        wrapTextNodes(child);
      }
    }
  };

  wrapTextNodes(el);
  el.dataset.splitDone = 'true';

  const reveal = () => {
    for (const inner of inners) {
      inner.classList.replace('is-entering', 'is-visible');
    }
  };

  // Double-rAF guarantees initial transform paints; fail-open timer prevents stuck text if rAF pauses
  let f2 = 0;
  const f1 = requestAnimationFrame(() => {
    f2 = requestAnimationFrame(reveal);
  });
  const failOpenTimer = setTimeout(reveal, 150);

  return () => {
    clearTimeout(failOpenTimer);
    cancelAnimationFrame(f1);
    cancelAnimationFrame(f2);
    delete el.dataset.splitDone;
    el.innerHTML = originalHTML;
    el.removeAttribute('aria-label');
  };
}
```

8. **Accessibility & Reduced-Motion Behaviour:** Walking text nodes preserves inline semantic elements (`<em>`, `<strong>`, `<span>`, `<br>`) while `aria-label` on the heading keeps screen-reader speech natural. Never hide critical above-the-fold LCP `<h1>` headlines before hydration or tie primary headline visibility solely to `requestAnimationFrame`.
9. **Performance Considerations:** `overflow: clip` + extra `0.12em` descender padding prevents clipped `g`/`y`/`p` letters cleanly without reflowing line height; animating `transform` only avoids paint churn.
10. **Optional Library Enhancement:** Use **GSAP `SplitText`** (`gsap`, builder exclusion applies) only when dynamic viewport-resize line re-wrapping (`lines` split) is required, or **Motion Primitives** `text-effect` (`MIT`) in React.
