# Recipe 05 — Cross-Document & SPA Page Transitions

Covers: **Page transitions** across multi-page static sites (MPA) and client-side routers (SPA).

1. **Purpose & Intended Experience:** Soften abrupt full-screen flashes between routes while keeping navigation snappy and bookmarkable.
2. **When to Use:** Editorial storytelling sites, portfolios, documentation chapter jumps (fast subtle crossfade `<= 160ms`).
3. **When NOT to Use:** High-frequency operational dashboards (`Operate`) where clicking sidebar views 30 times/hour makes any fullscreen crossfade feel like input latency.
4. **Trigger:** Same-origin link navigation (`@view-transition`) or client router state update (`document.startViewTransition`).
5. **Timing & Easing (With Reasoning):** `160–220ms` (`140ms` on docs/apps) linear opacity crossfade or subtle `8px` vertical exit/entry (`cubic-bezier(0.2, 0, 0, 1)`). Long `500ms+` route curtains actively delay user interaction while snapshot captures lock pointer events.
6. **Framework Compatibility:** Pure MPA HTML/CSS (`@view-transition`), Astro `<ClientRouter />`, Vanilla/React/Vue/Svelte `document.startViewTransition`.
7. **Working Minimal Implementations:**

**MPA Zero-JS (Vanilla HTML / Astro Static MPA / Server-Rendered Apps):**
```css
/* Works cross-document in Chromium/Safari without a client router */
@view-transition { navigation: auto; }
::view-transition-old(root) { animation: vt-out 160ms ease both; }
::view-transition-new(root) { animation: vt-in 200ms cubic-bezier(0.2, 0, 0, 1) both; }
@keyframes vt-out { to { opacity: 0; } }
@keyframes vt-in { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-old(root), ::view-transition-new(root) { animation: none !important; }
}
```

**SPA Feature-Detected Wrapper (React / Next / Vue / Svelte):**
```js
let activeRouteTransition = null;

export function navigateWithTransition(commitUpdateFn) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduced) {
    commitUpdateFn();
    return Promise.resolve();
  }
  activeRouteTransition?.skipTransition?.();
  const vt = document.startViewTransition(() => commitUpdateFn());
  vt.ready?.catch(() => {});
  vt.updateCallbackDone?.catch(() => {});
  activeRouteTransition = vt;
  return vt.finished.catch(() => {}).finally(() => {
    if (activeRouteTransition === vt) activeRouteTransition = null;
  });
}
```
*(In **React**, wrap `commitUpdateFn` inside `flushSync(() => setState(...))` so DOM reflects the new route synchronously inside the `startViewTransition` callback; in **Astro**, drop `<ClientRouter />` in the `<head>` layout.)*

8. **Accessibility & Reduced-Motion Behaviour:** Keep animations zeroed under `prefers-reduced-motion: reduce`. Preserve focus management on client SPA route changes (move focus or reset scroll position cleanly; native MPA handles focus/history automatically).
9. **Performance Considerations:** View Transition pseudo-elements snapshot `::view-transition-old(root)` / `new(root)` as GPU textures—avoid simultaneous giant `backdrop-filter: blur()` layers across full viewports during snapshot transitions.
10. **Optional Library Enhancement:** Usually none (`0` dependencies). Only add `Motion` `AnimatePresence` when routes require interruptible interactive physics tied directly to drag gestures.
