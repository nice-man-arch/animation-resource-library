# Recipe 05 — Cross-Document & SPA Page Transitions

Covers: **Page transitions** across multi-page static sites (MPA), client routers (SPA), and PJAX route swaps.

*(Decision guidance: evaluate [references/site-experience-architecture.md](../references/site-experience-architecture.md) first—never add an SPA/PJAX router when native cross-document `@view-transition` suffices.)*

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

**Progressive PJAX Route-Lifecycle Controller (`0` Framework Lock-In — Abortable Fetch + Cleanup + Focus/Scroll Restore + Hard Fallback):**
```js
// Use only when independent static/SSR HTML URLs need persistent shell continuity or custom swap choreography.
export function mountPjaxRouter({
  containerSelector = '#route-root',
  announcerEl = null,
  initRouteFn = () => () => {},
} = {}) {
  const ac = new AbortController();
  const scrollByKey = new Map();
  let navAbort = null;
  let routeCleanup = initRouteFn(document.querySelector(containerSelector)) || (() => {});
  let navIndex = history.state?.arlIdx ?? 0;

  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  if (!history.state?.arlKey) {
    history.replaceState({ ...history.state, arlKey: 'k0', arlIdx: 0 }, '', location.href);
  }
  // Track the outgoing route key explicitly because popstate has already mutated history.state before firing!
  let activeKey = history.state?.arlKey || 'k0';

  const runSwap = async (href, { isPop = false, targetIdx = navIndex + 1, targetKey = null } = {}) => {
    scrollByKey.set(activeKey, window.scrollY);
    navAbort?.abort();
    navAbort = new AbortController();

    const direction = isPop && targetIdx < navIndex ? 'back' : 'forward';
    document.documentElement.dataset.navDirection = direction;

    try {
      const res = await fetch(href, { signal: navAbort.signal, headers: { 'X-Requested-With': 'pjax' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const nextContainer = doc.querySelector(containerSelector);
      const currentContainer = document.querySelector(containerSelector);
      if (!nextContainer || !currentContainer) throw new Error('Missing container');

      const applyDom = () => {
        // Dispose ALL old route observers, rAF loops, listeners & WebGL BEFORE replacing DOM!
        routeCleanup?.();
        currentContainer.replaceWith(nextContainer);
        document.title = doc.title;

        const nextMain = nextContainer.matches('main') ? nextContainer : nextContainer.querySelector('main');
        if (nextMain) {
          nextMain.setAttribute('tabindex', '-1');
          nextMain.focus({ preventScroll: true });
        }
        if (announcerEl) announcerEl.textContent = doc.title ? `Navigated to ${doc.title}` : 'Page loaded';

        if (!isPop) {
          const nextKey = `k${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          navIndex = targetIdx;
          activeKey = nextKey;
          history.pushState({ arlKey: nextKey, arlIdx: navIndex }, '', href);
          window.scrollTo(0, 0);
        } else {
          navIndex = targetIdx;
          activeKey = targetKey;
          window.scrollTo(0, scrollByKey.get(targetKey) ?? 0);
        }
        routeCleanup = initRouteFn(nextContainer) || (() => {});
      };

      await navigateWithTransition(applyDom);
    } catch (err) {
      if (err?.name === 'AbortError') return; // Superseded cleanly by newer click
      location.assign(href); // Graceful native MPA fallback on HTTP/network failure
    } finally {
      delete document.documentElement.dataset.navDirection;
    }
  };

  document.addEventListener('click', (e) => {
    const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self') return;
    if (a.hasAttribute('download') || a.dataset.noPjax !== undefined) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search && url.hash)) return;
    e.preventDefault();
    runSwap(url.href, { isPop: false, targetIdx: navIndex + 1 });
  }, { signal: ac.signal });

  window.addEventListener('popstate', (e) => {
    runSwap(location.href, {
      isPop: true,
      targetIdx: e.state?.arlIdx ?? 0,
      targetKey: e.state?.arlKey ?? 'k0',
    });
  }, { signal: ac.signal });

  return () => {
    navAbort?.abort();
    routeCleanup?.();
    delete document.documentElement.dataset.navDirection;
    ac.abort();
  };
}
```

8. **Accessibility & Reduced-Motion Behaviour:** Keep animations zeroed under `prefers-reduced-motion: reduce`. Preserve focus management on client SPA route changes (move focus or reset scroll position cleanly; native MPA handles focus/history automatically).
9. **Performance Considerations:** View Transition pseudo-elements snapshot `::view-transition-old(root)` / `new(root)` as GPU textures—avoid simultaneous giant `backdrop-filter: blur()` layers across full viewports during snapshot transitions.
10. **Optional Library Enhancement:** Usually none (`0` dependencies). Only add `Motion` `AnimatePresence` when routes require interruptible interactive physics tied directly to drag gestures.
