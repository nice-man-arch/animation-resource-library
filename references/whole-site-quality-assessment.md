# End-to-End Website Design Workflow & Quality Assessment

Strong components still make a weak website if pages share no structural rhythm, wrap every sentence in identical bordered cards, or break real user flows. In **Standalone Mode**, follow this 12-stage procedure from brief to rendered refinement. In **UDI-Integrated Mode**, follow UDI's approved `DESIGN.md` for Steps 1–8 and apply Steps 9–12 for implementation and rendered QA.

---

## 1. The 12-Stage Actionable Workflow

1. **Brief Extraction:** Separate explicit requirements (audience, primary tasks, stack, constraints) from **unresolved facts**. Never invent business hours, prices, addresses, team bios, or metrics—omit missing facts, ask the user, or use clearly neutral structural copy.
2. **Content Inventory:** List every real piece of content (headline, proof/specs, catalog items, forms, legal/hours) before choosing layout containers. Remove generic filler slogans (*"seamless, next-gen, built for tomorrow"*).
3. **Information Architecture (IA):** Group inventory by user task priority (what must appear in the first viewport vs secondary sections or nested pages). Keep primary navigation shallow (`3–6` top-level items).
4. **Page Types & URL Map:** Map distinct entities (work case study, menu, docs page, item detail) to clean canonical URLs (`/works`, `/menu`, `/works/pavilion`) and design true `404` and empty/error states upfront.
5. **Experience Architecture:** Apply [site-experience-architecture.md](site-experience-architecture.md) to pick the lightest model: single HTML document (`0` router JS), traditional MPA + `@view-transition`, SSR/client app shell, or PJAX only when shared stage continuity earns its lifecycle cost.
6. **Visual Direction & Visitor Mode (Zero Presets):** Classify the primary **visitor mode** before picking colours or motion:
   - **`Persuade`** *(launches, commercial services, portfolios)*: Clear above-the-fold value proposition, scannable proof, restrained contrast-led CTAs.
   - **`Operate`** *(SaaS consoles, admin tables, builders)*: High information density, tight toolbar chrome, `>= 5` data rows visible above the fold, `120–160ms` state shifts only (`0` decorative hero/curtains).
   - **`Read`** *(docs, essays, changelogs)*: Optimal reading measure (`60–70ch`), calm surface contrast, anchored TOC, zero distracting parallax or scroll-jacking.
   - **`Experience`** *(film/spatial/editorial showcases)*: Intentional visual anchor and paced choreography where complexity earns its hardware budget.
   - **Palette & Surface Derivation:** Derive surface polarity (light/dark/tinted) from the domain and reading duration, then define **4 functional roles** before styling: `canvas` (background), `surface` (raised panel/nav), `ink` / `muted` (text hierarchy meeting `CLR-01`), and **1 primary `accent`** (+ semantic status tones only if `Operate`).
7. **Composition, Typography & Non-Card Rhythm:**
   - **Type Scale & Spacing Base:** Pick one clear scale ratio (`>= 1.25` for `Operate`/`Read`; `>= 2.0x` display-to-body on `Persuade`/`Experience`), lock body prose to `55–75ch`, set `font-variant-numeric: tabular-nums` on prices/tables/metrics, and use a consistent `4px`/`8px` spacing progression (`16px`–`24px` inner, `48px`–`96px` section bands).
   - **Layout Archetypes:** **Editorial** (asymmetric typographic lead, `~60ch` measure, image plates with captions) · **Open / Banded Marketing** (alternating bands, `border-top` hairline rules, spec rows) · **Technical Grid** (aligned columns, `<dl>`/`<table>` specs, anchored TOC) · **Workspace** (compact toolbar, zero decorative hero).
   - **When NOT to Use Cards:** Never wrap every feature, stat, FAQ, or step in identical bordered/shadowed boxes. Prefer borderless `<dl>` lists, ruled index rows, or split typographic columns unless items need independent click targets or multi-attribute comparison.
   - **First-Paint Headline Rule:** Keep critical above-the-fold `<h1>` text immediately visible at first paint (never clip/hide behind `opacity: 0` or staggered `translateY(110%)` waiting for JS/rAF).
8. **Asset Planning & Composition:** Apply [asset-direction.md](asset-direction.md) and [reference-analysis-framework.md](reference-analysis-framework.md) (study structure, never clone palettes/copy). Size/crop photography to match container aspect ratios; keep bespoke inline SVGs legible with collision-free labels and `<title>`/`aria-hidden`.
9. **Interactions & Motion Selection:** Consult [decision-framework.md](decision-framework.md). Returning **`0` animations** (or simple `140ms` CSS state hover/focus shifts) is often optimal for dense dashboards and docs. When motion adds spatial continuity or clarity, load only the matching recipe via [recipes/INDEX.md](../recipes/INDEX.md).
10. **Implementation:** Build with semantic landmarks (`<header>`, `<nav>`, `<main>`), native `<dialog>` / `<details>` / `<button>`, `AbortController` cleanup, `prefers-reduced-motion` parity, and root-relative asset paths in `404.html`.
11. **Rendered Screenshot & Telemetry Critique:** Run `node scripts/inspect-site.mjs --url <url> --out <dir>` (when Playwright is available) to capture desktop (`1280×800`) and mobile (`375×812`) PNGs plus computed rule checks. Visually inspect actual PNGs *before* trusting DOM telemetry: check first-paint headline unclipped visibility, SVG/label overlaps, horizontal overflow, card overuse, and mobile above-the-fold priority.
12. **Refinement:** Fix every concrete visual, UX, or lifecycle defect observed in Step 11 and re-capture screenshots until desktop, mobile, keyboard, and reduced-motion views all pass cleanly.

---

## 2. Worked Examples Across Four Website Types

| Brief Type | IA & Experience Architecture | Composition & Typography | Asset & Motion Decision |
| :--- | :--- | :--- | :--- |
| **Editorial Portfolio** *(Architecture / Studio)* | MPA (`/` + `/works/` + `/works/slug/`) with `@view-transition` | Ruled index rows on home, `tabular-nums` spec table, `60ch` case prose; no cards on home | Architectural SVG elevations + unclipped above-fold `<h1>`; FLIP filter on `/works/` (`0` hero stagger) |
| **Commercial Business** *(Neighbourhood Bakery / Clinic)* | MPA (`/` + `/menu/` + `/visit/`) with semantic `<a href>` links | Open typographic bake sheet with hairline dividers (`$9.50` right-aligned `tabular-nums`), unboxed hours ledger | Bespoke line-art plate + neighborhood map; native `<dialog>` mobile drawer, `0` heavy scroll parallax |
| **SaaS / Product UI** *(Clearing / Analytics Console)* | Single/multi-view App Shell with URL/state filters & `<dialog>` detail drawer | Ruled KPI strip (`cardCount: 0` if dense) keeping `>= 5` table rows above the fold on desktop & mobile | Monochrome inline status indicators; `120–160ms` state shifts only (`0` entrance reveals/curtains) |
| **Expressive / Experimental** *(Film / Spatial Archive)* | Multi-URL PJAX (`mountPjaxRouter`) preserving canvas/audio shell + real `404` | Asymmetric split hero putting live optical stage + program list above the fold on `1280×800` | DPR-scaled `<canvas>` pausing `rAF` on `document.hidden` + off-screen `IntersectionObserver`; instant `#hash` snap + head sync |

---

## 3. Falsifiable Design & Engineering Floor *(Rule IDs)*

Verify these measurable rules on the rendered build (automated where noted via `scripts/inspect-site.mjs`, visually confirmed in PNGs):

| Rule ID | Check | Threshold / Pass Condition | Applies To |
| :--- | :--- | :--- | :--- |
| **`TYP-01`** | Body prose line measure | `55ch–75ch` (`60ch–70ch` in `Read` mode) on main prose blocks | All modes |
| **`TYP-02`** | Type hierarchy ratio | `h1 / body >= 1.25` (`>= 2.0` for `Persuade`/`Experience`; `1.25–1.6` for `Operate`) | All modes |
| **`TYP-03`** | Numeric alignment | `font-variant-numeric: tabular-nums` on tables, prices, KPIs, counters | `Operate`, commerce, specs |
| **`CLR-01`** | Text & UI contrast | `>= 4.5:1` body text (`< 18px` bold / `< 24px`); `>= 3.0:1` large headings & controls | All modes |
| **`LAY-01`** | Responsive overflow | `document.documentElement.scrollWidth <= clientWidth` at `375px` & `1280px` | All modes |
| **`LAY-02`** | Touch target floor | Interactive controls `>= 44×44px` on mobile (`>= 24×24px` spaced in dense `Operate` toolbars) | All modes |
| **`MOT-01`** | First-paint `<h1>` | Above-the-fold `<h1>` renders `opacity: 1` without `rAF`/scroll gating | All modes |
| **`MOT-02`** | Scroll-reveal discipline | In-viewport items reveal cleanly; off-screen items stay hidden until scrolled near | `Persuade`, `Experience` |

---

## 4. Whole-Website Quality Critique Rubric *(Evidence-Based — No Arbitrary Numerical Scores)*

Evaluate the **rendered complete site** across four lenses. Every defect found must cite observed evidence and concrete remediation:

| Assessment Pillar | Concrete Inspection Checks | Failure Signal Requiring Revision |
| :--- | :--- | :--- |
| **1. Visual Design & Art Direction** | Is hierarchy readable at 3-second glance? Are palette, contrast (`>= 4.5:1` body text), typography scale, and image mood cohesive? Are repeated cards avoided where open layout works better? | Cookie-cutter 3-card icon grids on every band, clipped above-fold `<h1>`, overlapping SVG labels, low contrast, decorative blurs masking weak layout. |
| **2. User Experience & IA** | Are primary journeys intuitive on desktop (`1280px`) and mobile (`320px–390px`)? Do filters, forms, drawers, tabs, and back navigation work accurately? Are empty/loading/error states handled? | Dead controls, filter categories with 0 matching items, stacked mobile KPIs pushing core controls off-screen, confusing nav nesting. |
| **3. Technical & Lifecycle Quality** | Direct nested URLs survive hard reload? Valid `404`? `<title>`/`<meta>` sync? Keyboard `Tab` + `Escape` + focus restoration work? Reduced motion respected? Route leave cleans up observers/`rAF`/WebGL? | Console/runtime errors, horizontal mobile overflow (`scrollWidth > clientWidth`), invisible pre-JS SSR content, leaked `rAF`/listeners across route visits, uncaught ViewTransition aborts. |
| **4. Creative Coherence** | Does the website express one genuine idea rooted in the project's subject rather than generic template assembly? Do motion and layout serve that idea with restraint? | Arbitrary heavy scroll effects slapped onto a docs/CRUD workflow, visual disconnect between hero and subpages, generic AI marketing slogans. |
