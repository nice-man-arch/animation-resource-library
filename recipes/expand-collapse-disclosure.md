# Recipe 03 — Smooth Expand / Collapse & Accordion Disclosures

Covers: **Expand/collapse transitions** for FAQs, filter panels, and nested docs callouts.

1. **Purpose & Intended Experience:** Reveal and collapse height smoothly without measuring `scrollHeight` in JavaScript or snapping layout abruptly.
2. **When to Use:** FAQs, technical specification drawers, filter facet groups, docs notes.
3. **When NOT to Use:** Very long tables or nested infinite sections (`0fr -> 1fr` repaints child box height per frame—as a practical heuristic, reserve animated disclosures for compact panels and switch tall multi-screen sections directly without height animation).
4. **Trigger:** Click / `Enter` / `Space` on `<summary>` or `<button aria-expanded>`.
5. **Timing & Easing (With Reasoning):** `240ms cubic-bezier(0.2, 0, 0, 1)`. Zero overshoot prevents distracting vertical jitter on stacked items below the accordion.
6. **Framework Compatibility:** Native HTML/CSS (Vanilla, Astro, React, Vue) + Svelte built-in `slide` transition variation.
7. **Working Minimal Implementation (CSS Grid `0fr -> 1fr` + Native `<details>` Progressive Upgrade):**

```html
<!-- Approach A: Native <details> (zero JS, progressive Chromium/Safari/Firefox support) -->
<details class="native-disclosure">
  <summary>Shipping & Licensing Details</summary>
  <div class="disclosure-body">
    <p>Includes full commercial attribution rules and zero runtime scripts.</p>
  </div>
</details>
```

```css
/* Progressive native <details>::details-content animation */
@supports (interpolate-size: allow-keywords) {
  .native-disclosure { interpolate-size: allow-keywords; }
  .native-disclosure::details-content {
    block-size: 0;
    opacity: 0;
    overflow: clip;
    transition:
      block-size 240ms cubic-bezier(0.2, 0, 0, 1),
      opacity 180ms ease,
      content-visibility 240ms allow-discrete;
  }
  .native-disclosure[open]::details-content {
    block-size: auto;
    opacity: 1;
  }
}
```

**Universal Cross-Browser Controlled Variation (CSS Grid `0fr -> 1fr` for React / Vue / All Browsers):**
```css
.grid-collapse {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 240ms cubic-bezier(0.2, 0, 0, 1);
}
.grid-collapse[data-open="true"] { grid-template-rows: 1fr; }
.grid-collapse-inner {
  overflow: hidden;
  min-height: 0;
  /* Delay visibility: hidden until close animation completes so exit motion stays visible! */
  visibility: hidden;
  transition: visibility 240ms allow-discrete;
}
.grid-collapse[data-open="true"] .grid-collapse-inner {
  visibility: visible;
  transition-delay: 0s;
}
```

**Svelte 5 Built-in Alternative (`0` External Deps):**
```svelte
<script>
  import { slide } from 'svelte/transition';
  let { children } = $props();
  let open = $state(false);
</script>
<button type="button" aria-expanded={open} onclick={() => open = !open}>Details</button>
{#if open}<div transition:slide={{ duration: 220 }}>{@render children?.()}</div>{/if}
```

8. **Accessibility & Reduced-Motion Behaviour:** Keep `aria-expanded` synced (or use native `<details>`); set `visibility: hidden` when collapsed in Grid pattern so keyboard focus never enters hidden links inside `0fr` tracks. Flatten durations under `@media (prefers-reduced-motion: reduce)`.
9. **Performance Considerations:** Animating height causes local document reflow below the panel. Keep collapsed regions lightweight (text/simple controls), not heavy `<iframe>` or `<img>` grids.
10. **Optional Library Enhancement:** Add **Motion Primitives** `accordion` (`MIT`) only when synchronized spring motion across nested React cards is already bundled with `motion`.
