# Site Experience Architecture & Route-Aware Navigation

Not every site should be a single HTML page, and not every multi-page experience needs a client-side router or SPA framework. Select the lightest rendering and routing architecture that fits the project's content structure, URL requirements, and transition needs.

---

## 1. Architecture Selection Matrix (Restraint Before Complexity)

Consider **native MPA cross-document `@view-transition`** before introducing any PJAX or SPA router. Reserve PJAX, SPAs, and hybrid persistent shells for experiences where shared runtime continuity genuinely justifies the engineering lifecycle cost.

| Dimension | 1. Single-Page Document | 2. Traditional MPA (+ `@view-transition`) | 3. Client SPA (Router + App Shell) | 4. PJAX / Progressive Swap *(e.g. Astro + Barba/Swup pattern)* | 5. Hybrid Persistent Shell + Multi-Route |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **JS Payload** | Minimal (`0` router JS) | Minimal (`0` router JS; islands only if needed) | Largest initial bundle (router + views/chunks) | Small (`fetch` + DOM swap + lifecycle hooks) | Moderate–Heavy (shell runtime + route scene bundles) |
| **DOM Retention** | Full single page stays in DOM | Clean fresh DOM per navigation | Retained app shell; views mount/unmount | Persistent wrapper stays mounted; swap container replaced | Persistent UI/audio/canvas shell + route stage mounts |
| **JS Heap** | Fixed small footprint | Resets cleanly on every page load | Accumulates if closures/stores leak across routes | Accumulates across visits unless route teardown runs | Highest leak risk if WebGL/listeners outlive route |
| **GPU Memory** | Bounded to visible sections | Released cleanly when page unloads | Persists across routes unless explicitly disposed | Persists across swaps; textures/layers must dispose on leave | Persistent WebGL contexts consume constant VRAM ceiling |
| **Initial Load** | Fast (1 HTML fetch) | Fast HTML-first; strong LCP | Slower TTFI/LCP before JS hydrates views | Fast SSR/SSG HTML first paint; enhancer hydrates after | SSR HTML for SEO + deferred heavy scene hydration |
| **Nav Latency** | Instant in-page anchor jump | Fast HTTP cache / Speculation Rules + `@view-transition` | Fast after JS chunks load; spinner if lazy fetch stalls | Fast partial swap; instant perception via outgoing transition | Near-instant shell continuity with preloaded scene assets |
| **HTTP Caching** | Single-document cache | Standard HTTP/CDN edge HTML caching | App-shell cache + API data caching needed | Full CDN HTML caching works per URL (`Vary` safe) | Edge-cached route documents + cached asset manifests |
| **SEO & Metadata** | Single canonical topic URL | Ideal: server HTML + `<title>`/`meta` per URL | Requires SSR/SSG pre-rendering for clean crawlers | Full SSR/SSG per URL; sync client `<title>` on swap | Full SSR/SSG per URL; client shell hydrates cleanly |
| **History & Deep Links** | Anchor hashes (`#section`) | Native browser URL, Back/Forward & refresh | Requires History API + server SPA fallback (`try_files`) | Real static/SSR URLs + `pushState`/`popstate` syncing | Real independent URLs + history state tracking |
| **Accessibility** | Standard landmarks & headings | Native browser focus reset & announcements | Requires manual `<main>` focus + `aria-live` announcer | Must sync focus, `<title>`, and live route announcer manually | High focus/region discipline across shell & swapped view |
| **Engineering Complexity** | Very low | Low | Medium–High | Medium (strict `AbortController` + teardown discipline) | High (custom memory, preloading & WebGL disposal needed) |
| **Mobile Performance** | Strong unless media bloated | Most resilient on low-RAM phones | Risk of main-thread hydration blocking on weak CPUs | Very strong when paired with reduced-motion hard fallback | High GPU/battery risk—degrade heavy scenes gracefully |
| **Lifecycle Cleanup** | Usually page lifetime only | **Automatic on navigation unload** | Strict `useEffect` / `onUnmounted` cleanup mandatory | **Explicit leave-hook disposal mandatory** | Dual shell + route disposal graphs mandatory |

### Case Study Reference (Architecture Only — Never Aesthetic Copying)
- **Observed Study (`https://a24.raviklaassens.com/`):** Verified as an **Astro static multi-route build paired with `Barba.js` PJAX**, where every destination resolves as an independent static URL (`/`, `/television`, `/production/the-brutalist`) returning HTTP `200` on direct load/refresh and real HTTP `404` on unknown routes. Clicking a film swaps only the inner PJAX container and animates spatial continuity while preserving shareable URLs.
- **Takeaway:** You only need this PJAX/hybrid pattern when a project's core idea depends on preserving an uninterrupted visual stage or continuous audio/media across real multi-URL destinations. Do **not** force it onto standard marketing sites, small business sites, or documentation.

### Restraint Selection Rules
- **Single-page landing page:** One clean HTML document with section anchors (`0` router overhead).
- **Small business site *(About, Menu/Services, Contact)*:** Traditional MPA (`<a>` links + optional `@view-transition { navigation: auto; }` CSS).
- **Creative portfolio with case studies:** Traditional MPA with `@view-transition`, or PJAX/Astro `<ClientRouter />` only if shared media continuity adds clear spatial meaning.
- **Content-heavy docs/blog/catalog:** SSR/SSG MPA (`Starlight`, `Fumadocs`, semantic URLs, edge caching, instant scan).
- **Dashboard / multi-view SaaS workspace:** Client/SSR App Router (`shadcn-admin`, `Chronicle`) justified when persistent filter state, tables, or live sockets remain active across views.
- **Experimental interactive catalog / digital exhibit:** PJAX or hybrid persistent shell when justified by the creative brief, engineered with strict teardown below.

---

## 2. URL Architecture Standards

Whenever destinations represent distinct entities (projects, articles, products, film/case pages):

1. **Independently Addressable URLs:** Every real destination gets a clean canonical path (`/projects/atlas`, `/docs/tokens`), never an invisible `?modal=` hijack or unbookmarkable JS-only state switch. *(Conversely, do not invent separate URLs for transient filter pills, sort toggles, or tooltips unless search/shareability demands URL query state.)*
2. **Direct Entry & Refresh Survival:** Navigating straight to a nested URL (`/production/item-a`) or pressing browser Reload must return full HTTP `200` content without depending on visiting `/` first.
3. **Head & Metadata Sync on Soft Navigation:** Synchronize `document.title`, `meta[name="description"]`, `link[rel="canonical"]`, route-level Open Graph / Twitter / `robots` tags, and `<html lang>` on every route swap (remove outgoing tags absent on the incoming route rather than leaving stale metadata behind).
4. **Server Fallback & True 404s:** Pre-rendered MPAs/PJAX serve static `/404.html` with real HTTP `404`; SPAs must return real `404` responses or explicit Not Found views for unknown slugs rather than silently redirecting to `/`.
5. **Back/Forward & Cross-Route Hash Fidelity:** Handle `popstate` cleanly (avoid pushing duplicate history entries inside `popstate` handlers; track outgoing history state keys before `popstate` mutates `history.state`; avoid unnecessary DOM swaps when only `location.hash` changes on the same document). On cross-route hash links (`/projects` → `/projects/item#details`), resolve the `#details` fragment target inside the incoming container, scroll it into view, focus it cleanly (`tabindex="-1"` if needed), and update the route announcer.

---

## 3. Route-Aware Transitions & Graceful Degradation

Never let navigation hang if an animation stalls, throws, or is interrupted by a rapid follow-up click:

1. **Always Commit the Navigation First on Failure/Timeout:** Wrap outgoing transitions in a `Promise.race` timeout fallback or catch blocks so network/animation errors fall back cleanly to native `window.location.assign(href)`.
2. **Abort Superseded Requests (`AbortController`):** If a user clicks Link B while Link A is still fetching HTML/data, call `activeNavController.abort()` immediately so Link A never resolves out-of-order and overwrites Route B!
3. **Direction-Aware Transitions:** Track sequential history indices (`history.state.idx`) or Navigation API `navigation.activation` to distinguish `forward`, `back`, and `contextual` transitions (tag root `data-nav-direction="forward|back"` only while the transition executes, then clean up).
4. **Scroll Restoration:** Save `{ scrollY }` keyed by history state ID before leaving; restore exact `scrollY` on `popstate` (unless a URL `#hash` anchor targets a section), and reset to `scrollTo(0, 0)` on fresh forward navigation.
5. **Focus Restoration & Live Route Announcer:** On client/PJAX swaps, move keyboard focus cleanly to the new `<main>` (`tabindex="-1"`, outlined only on keyboard focus where appropriate) or target `<h1>`, and write the new page title into an always-mounted `<p class="sr-only" aria-live="polite" id="route-announcer">` so screen readers announce page changes just like native document navigation.

---

## 4. Resource Lifecycle & Memory Disposal *(First-Class Requirement)*

**Critical Correction:** Changing the URL in an SPA, PJAX wrapper, or hybrid shell does **NOT** automatically free JS heap closures, active `requestAnimationFrame` callbacks, or GPU WebGL textures. Memory leaks compound across every subsequent visit unless explicitly disposed.

### Distinguish Memory Pools Accurately
- **JS Heap:** Event closures, uncancelled timers, module caches, observer callbacks holding references to detached nodes.
- **DOM Memory:** Removed subtrees kept alive in variables/Maps (`WeakMap` prevents strong leaks on element keys) or duplicated third-party portals left on `document.body`.
- **Browser HTTP / `bfcache`:** Cached response payloads (`fetch` / images) managed by HTTP headers—note unload handlers or open locks break instant Back/Forward cache (`bfcache`) on MPAs!
- **GPU Texture / Shader Memory:** Uploaded `<canvas>` WebGL buffers, Three.js geometries, materials, textures, and long-lived promoted CSS `will-change` raster tiles.

### Mandatory Route-Departure Checklist *(Run Before Destroying/Swapping Old Route DOM)*
- [ ] Abort route-scoped `AbortController` (removes all window, document, resize, and pointer listeners + cancels in-flight route `fetch()` requests).
- [ ] Kill animation runtimes: `gsapCtx.revert()` / `ScrollTrigger.getAll().forEach(...)` scoped to leaving container, cancel active WAAPI `Element.getAnimations()`, pause/destroy Lenis instance if route-local.
- [ ] `.disconnect()` all `IntersectionObserver`, `ResizeObserver`, and `MutationObserver` instances created by the leaving route.
- [ ] `cancelAnimationFrame(rafId)` on all continuous loops and `clearTimeout` / `clearInterval` on all pending timers.
- [ ] Pause and unload active route media (`video.pause(); video.removeAttribute('src'); video.load();`).
- [ ] Dispose Three.js / WebGL scenes if leaving the canvas route: traverse scene meshes calling `geometry.dispose()`, `material.dispose()`, `texture.dispose()`, `renderer.dispose()`, plus `gl.getExtension('WEBGL_lose_context')?.loseContext()` when releasing an entire GPU context.
- [ ] Clear strong object/array caches pointing at old DOM elements so the leaving subtree is garbage-collectable.

### Mandatory Route-Entry Checklist
- [ ] Initialize **only** modules required by the entering route (`[data-route-module]` or code-split chunk).
- [ ] Guard setup idempotently so Back/Forward swaps or strict double-mounts never stack duplicate event listeners or double `rAF` loops.
- [ ] Lazy-load heavy below-the-fold media, WebGL, and WASM assets after primary text/navigation becomes interactive.
- [ ] Share persistent audio players, navigation chrome, or WebGL backdrops **only deliberately**, never accidentally retaining stale route DOM inside global closures.
