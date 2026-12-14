# Recipe 05 — Cross-Document & SPA Page Transitions

Covers: **Page transitions** across multi-page static sites (MPA), client routers (SPA), and PJAX route swaps.

*(Decision guidance: evaluate [references/site-experience-architecture.md](../references/site-experience-architecture.md) first—never add an SPA/PJAX router when native cross-document `@view-transition` suffices.)*

1. **Purpose & Intended Experience:** Soften abrupt full-screen flashes between routes while keeping navigation snappy and bookmarkable.
2. **When to Use:** Editorial storytelling sites, portfolios, documentation chapter jumps (fast subtle crossfade `<= 160ms`).
3. **When NOT to Use:** High-frequency operational dashboards where clicking sidebar views 30 times/hour makes any fullscreen crossfade feel like input latency.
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

export async function navigateWithTransition(commitUpdateFn) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduced) {
    commitUpdateFn();
    return;
  }
  activeRouteTransition?.skipTransition?.();
  let callbackError = null;
  const vt = document.startViewTransition(() => {
    try {
      commitUpdateFn();
    } catch (err) {
      // Capture without re-throwing into startViewTransition (avoids uncaught pageerror in Firefox)
      callbackError = err;
    }
  });
  vt.ready?.catch(() => {});
  vt.updateCallbackDone?.catch(() => {});
  vt.finished?.catch(() => {});
  activeRouteTransition = vt;
  try {
    await vt.updateCallbackDone;
    if (callbackError) {
      vt.skipTransition?.();
      throw callbackError;
    }
    await vt.finished;
  } catch (err) {
    // Re-throw DOM update callback errors so callers (e.g. PJAX) fall back natively instead of stranding!
    if (callbackError) throw callbackError;
    if (err?.name !== 'AbortError') throw err;
  } finally {
    if (activeRouteTransition === vt) activeRouteTransition = null;
  }
}
```
*(In **React**, wrap `commitUpdateFn` inside `flushSync(() => setState(...))` so DOM reflects the new route synchronously inside the `startViewTransition` callback; in **Astro**, drop `<ClientRouter />` in the `<head>` layout.)*

**Progressive PJAX Route-Lifecycle Controller (`0` Framework Lock-In — Abortable Fetch + Full Metadata/Hash Sync + Cleanup + Focus/Scroll Restore + Hard Fallback):**
```js
// Use only when independent static/SSR HTML URLs need persistent shell continuity or custom swap choreography.
function syncDocumentMetadata(nextDoc) {
  document.title = nextDoc.title;
  if (nextDoc.documentElement.lang) {
    document.documentElement.lang = nextDoc.documentElement.lang;
  }

  const syncTag = (selector, createTag, attr) => {
    const incoming = nextDoc.head?.querySelector(selector);
    const existing = document.head.querySelector(selector);
    if (incoming) {
      const target = existing || document.head.appendChild(createTag());
      target.setAttribute(attr, incoming.getAttribute(attr) || '');
    } else if (existing) {
      existing.remove();
    }
  };

  syncTag('meta[name="description"]', () => {
    const m = document.createElement('meta');
    m.setAttribute('name', 'description');
    return m;
  }, 'content');

  syncTag('link[rel="canonical"]', () => {
    const l = document.createElement('link');
    l.setAttribute('rel', 'canonical');
    return l;
  }, 'href');

  // Replace route-level Open Graph / Twitter / Robots tags cleanly from incoming <head>
  const routeMetaSelector = 'meta[property^="og:"], meta[name^="twitter:"], meta[name="robots"]';
  document.head.querySelectorAll(routeMetaSelector).forEach((el) => el.remove());
  nextDoc.head?.querySelectorAll(routeMetaSelector).forEach((el) => {
    document.head.appendChild(document.importNode(el, true));
  });
}

function findHashTarget(hash, scopeEl) {
  if (!hash || hash === '#') return null;
  let id = '';
  try {
    id = decodeURIComponent(hash.slice(1));
  } catch {
    id = hash.slice(1);
  }
  if (!id) return null;
  const escaped = CSS.escape(id);
  return scopeEl?.querySelector(`#${escaped}, [name="${escaped}"]`) || document.getElementById(id);
}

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
  // Track outgoing route key & document base path explicitly because popstate mutates history.state before firing
  let activeKey = history.state?.arlKey || 'k0';
  let currentBasePath = `${location.pathname}${location.search}`;

  const runSwap = async (href, { isPop = false, targetIdx = navIndex + 1, targetKey = null } = {}) => {
    const parsedUrl = new URL(href, location.href);
    const nextBasePath = `${parsedUrl.pathname}${parsedUrl.search}`;

    // Same-document popstate hash change (do not re-fetch or destroy route DOM)
    if (isPop && nextBasePath === currentBasePath) {
      const container = document.querySelector(containerSelector);
      const hashEl = findHashTarget(parsedUrl.hash, container);
      if (hashEl) {
        hashEl.scrollIntoView({ behavior: 'auto', block: 'start' });
        if (!hashEl.hasAttribute('tabindex')) hashEl.setAttribute('tabindex', '-1');
        hashEl.focus({ preventScroll: true });
      } else if (targetKey && scrollByKey.has(targetKey)) {
        window.scrollTo(0, scrollByKey.get(targetKey));
      }
      if (targetKey) activeKey = targetKey;
      navIndex = targetIdx;
      return;
    }

    scrollByKey.set(activeKey, window.scrollY);
    navAbort?.abort();
    navAbort = new AbortController();

    const direction = isPop && targetIdx < navIndex ? 'back' : 'forward';
    document.documentElement.dataset.navDirection = direction;

    let fallbackHref = parsedUrl.href;
    try {
      const fetchHref = `${parsedUrl.origin}${parsedUrl.pathname}${parsedUrl.search}`;
      const res = await fetch(fetchHref, { signal: navAbort.signal, headers: { 'X-Requested-With': 'pjax' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      // Respect redirects and bail natively if redirected cross-origin or to non-HTML content (e.g. PDF/JSON)
      const resolvedUrl = new URL(res.url || fetchHref, location.href);
      if (parsedUrl.hash && !resolvedUrl.hash) resolvedUrl.hash = parsedUrl.hash;
      fallbackHref = resolvedUrl.href;
      if (resolvedUrl.origin !== location.origin) {
        location.assign(fallbackHref);
        return;
      }
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (!contentType.includes('text/html') && !contentType.includes('application/xhtml+xml')) {
        throw new Error(`Unsupported content-type: ${contentType || 'unknown'}`);
      }

      const html = await res.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const nextContainer = doc.querySelector(containerSelector);
      const currentContainer = document.querySelector(containerSelector);
      if (!nextContainer || !currentContainer) throw new Error('Missing container');

      const resolvedBasePath = `${resolvedUrl.pathname}${resolvedUrl.search}`;
      const applyDom = () => {
        // Dispose ALL old route observers, rAF loops, listeners & WebGL BEFORE replacing DOM!
        routeCleanup?.();
        currentContainer.replaceWith(nextContainer);
        syncDocumentMetadata(doc);
        currentBasePath = resolvedBasePath;

        if (!isPop) {
          const nextKey = `k${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          navIndex = targetIdx;
          activeKey = nextKey;
          history.pushState({ arlKey: nextKey, arlIdx: navIndex }, '', resolvedUrl.href);
        } else {
          navIndex = targetIdx;
          activeKey = targetKey || activeKey;
        }

        const hashTarget = findHashTarget(resolvedUrl.hash, nextContainer);
        if (isPop && scrollByKey.has(activeKey)) {
          window.scrollTo(0, scrollByKey.get(activeKey));
        } else if (hashTarget) {
          hashTarget.scrollIntoView({ behavior: 'auto', block: 'start' });
        } else {
          window.scrollTo(0, 0);
        }

        const nextMain = nextContainer.matches('main') ? nextContainer : nextContainer.querySelector('main');
        const focusTarget = hashTarget || nextMain;
        if (focusTarget) {
          if (!focusTarget.hasAttribute('tabindex')) focusTarget.setAttribute('tabindex', '-1');
          focusTarget.focus({ preventScroll: true });
        }
        if (announcerEl) announcerEl.textContent = doc.title ? `Navigated to ${doc.title}` : 'Page loaded';

        routeCleanup = initRouteFn(nextContainer) || (() => {});
      };

      await navigateWithTransition(applyDom);
    } catch (err) {
      if (err?.name === 'AbortError') return; // Superseded cleanly by newer click
      location.assign(fallbackHref); // Graceful native MPA fallback on HTTP/network/DOM-swap failure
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
