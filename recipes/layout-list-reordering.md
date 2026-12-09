# Recipe 04 — Interruptible FLIP List & Grid Reordering

Covers: **Layout and list reordering** during filtering, sorting, and live tag removal.

1. **Purpose & Intended Experience:** Keep the user's eye anchored on moving rows/cards when a filter, sort order, or tag toggle changes positions—instead of items teleporting abruptly.
2. **When to Use:** Multi-column card sorting, dashboard filter pills, Kanban priority changes (`Operate` & `Experience` views).
3. **When NOT to Use:** Massive `100+` row tables (FLIP reading `getBoundingClientRect` across >60 nodes in one frame triggers layout thrashing—swap cleanly or cap FLIP to visible `<= 24` cards).
4. **Trigger:** State filter / sort control interaction (never continuous scroll).
5. **Timing & Easing (With Reasoning):** `280ms cubic-bezier(0.22, 1, 0.36, 1)` (exponential ease-out). Reordered items glide briskly into place with zero spring oscillation so text stays legible right away.
6. **Framework Compatibility:** Built-in in **Vue `<TransitionGroup>`** and **Svelte `svelte/animate/flip`**, plus minimal Vanilla WAAPI FLIP helper.
7. **Working Minimal Implementations (Multi-Framework Native):**

**Vue 3 / Nuxt (`0` External Deps):**
```vue
<TransitionGroup name="flip-grid" tag="ul" class="grid">
  <li v-for="item in filteredItems" :key="item.id">{{ item.label }}</li>
</TransitionGroup>
<style>
.flip-grid-move { transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1); }
.flip-grid-leave-active { position: absolute; opacity: 0; transition: opacity 150ms ease; }
@media (prefers-reduced-motion: reduce) { .flip-grid-move, .flip-grid-leave-active { transition: none; } }
</style>
```

**Svelte 5 (`0` External Deps):**
```svelte
<script>
  import { flip } from 'svelte/animate';
  let { items } = $props();
</script>
{#each items as item (item.id)}
  <li animate:flip={{ duration: 260 }}>{item.label}</li>
{/each}
```

**Vanilla JS / Astro Islands WAAPI FLIP Helper (`0` External Deps):**
```js
export function reorderWithFlip(container, mutateDomFn) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = [...container.children];
  const firstRects = new Map(items.map((el) => [el, el.getBoundingClientRect()]));
  mutateDomFn(); // Reorder/insert/remove DOM children once in a single write phase
  if (reduced) return;
  for (const el of container.children) {
    const first = firstRects.get(el);
    if (!first) continue;
    const last = el.getBoundingClientRect();
    const dx = first.left - last.left;
    const dy = first.top - last.top;
    if (dx || dy) {
      el.animate(
        [{ transform: `translate3d(${dx}px, ${dy}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
        { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
      );
    }
  }
}
```

8. **Accessibility & Reduced-Motion Behaviour:** `matchMedia('(prefers-reduced-motion: reduce)')` skips transform offsets immediately; preserve semantic DOM order matching screen-reader reading sequence (never reorder solely with CSS `order`).
9. **Performance Considerations:** Batch ALL `first` `getBoundingClientRect()` reads BEFORE mutating the DOM, then batch ALL `last` reads after mutation—never interleave read/write inside a loop. Only animate `transform` via WAAPI compositor layers.
10. **Optional Library Enhancement:** Use **AutoAnimate** (`@formkit/auto-animate`, `MIT`) for drop-in React/Vanilla height + mount/unmount + reorder orchestration (`ref` one-liner), or React **`Motion`** `<m.li layout>` inside `<LazyMotion strict>`.
