# Whole-Website Design, UX & Quality Assessment

Strong components still make a weak website if pages share no structural rhythm, wrap every sentence in identical bordered cards, or break real user flows. Use this guide when building, reviewing, or refining complete websites or multi-page applications.

---

## 1. Composition & Layout Intelligence *(Especially When NOT to Use Cards)*

- **Select a Composition Strategy That Fits the Content:**
  - **Editorial / Longform:** Asymmetric typographic lead (`~60ch` body measure), generous outer margins, full-bleed or offset image plates paired cleanly with captions.
  - **Open / Banded Marketing:** Alternating full-bleed bands, crisp hairline rules (`border-top`), horizontal spec rows, and direct open-canvas typography rather than endless boxed grids.
  - **Structured Technical Grid:** Visible column alignment, scannable specification tables (`<dl>` / `<table>`), clear sticky TOC or anchored section jumps.
  - **Information-Dense Workspace (`Operate`):** Tight vertical hierarchy, tabular numerals, persistent filter/toolbar clarity, zero decorative hero fluff stealing above-the-fold space.
- **When NOT to Use Cards:**
  - **Do not** wrap every feature, step, testimonial, stat, FAQ, or text block inside a rounded rectangle (`border + background tint + shadow + top icon + title + 2-line blurb`)!
  - Prefer **borderless definition lists, ruled index rows, split typographic columns, or integrated image-plus-caption bands** whenever items don't require independent clickable surfaces or side-by-side multi-attribute comparison.
  - Let **negative space and scale contrast** establish section boundaries before reaching for background tint boxes.

---

## 2. Content, Narrative & UX Architecture

- **Eliminate Artificial AI Marketing Copy:** Replace cliché hero slogans (*"Reimagine everything. Built for tomorrow's builders."*), generic virtue adjectives (*"seamless, effortless, next-gen, pixel-perfect"*), and repetitive three-column contrast formulas with concrete domain facts, plain specifications, and verifiable outcomes.
- **Honest CTAs & Empty/Error States:** Every primary CTA should describe the exact outcome (*"Book a table"*, *"Read API guide"*, *"Export SVG"*). Forms, search inputs, and filtered lists must design real empty states (*"No invoices match 'paid' — clear filters"*), validation inline errors, and network failure recovery rather than silent hangs.
- **User Journeys & Discoverability:** Verify mobile navigation stays shallow and thumb-reachable, primary search/filtering works immediately without modal traps, and heading levels (`h1` -> `h2` -> `h3`) preserve clear scannable document hierarchy.

---

## 3. Whole-Website Quality Critique Rubric *(Evidence-Based — No Arbitrary Numerical Scores)*

Evaluate the **rendered complete site** across four lenses (do not assign fake percentages to creativity). Every defect found must cite observed evidence and concrete remediation:

| Assessment Pillar | Concrete Inspection Checks | Failure Signal Requiring Revision |
| :--- | :--- | :--- |
| **1. Visual Design & Art Direction** | Is hierarchy readable at 3-second glance? Are palette, contrast (`>= 4.5:1` body text), typography scale, and image mood cohesive across every band? Are repeated cards used unnecessarily where open layout works better? | Cookie-cutter 3-card icon grids on every band, inconsistent photo tones, clipped text, low contrast, decorative blurs masking weak layout. |
| **2. User Experience & IA** | Are primary journeys intuitive on desktop and mobile (`320px–390px`)? Do filters, forms, drawers, tabs, and back navigation respond accurately? Are empty/loading/error states handled? | Dead controls, unclear primary action, desktop hover hidden essentials unreadable on touch phones, confusing nav nesting. |
| **3. Technical & Lifecycle Quality** | Direct nested URLs work and survive hard reload? Valid `404` behavior? `<title>` updates cleanly? Keyboard `Tab` + `Escape` + focus restoration work? Reduced motion respected? Route leave cleans up observers/`rAF`/WebGL? | Console/runtime errors, horizontal mobile overflow (`scrollWidth > clientWidth`), invisible pre-JS SSR content, leaked `rAF`/listeners across route visits, uncaught ViewTransition aborts. |
| **4. Creative Coherence** | Does the website express one genuine idea rooted in the project's subject rather than generic template assembly? Do motion and layout serve that idea with restraint (including purposeful zero animation on docs/utilitarian apps)? | Arbitrary heavy scroll effects slapped onto a docs/CRUD workflow, visual disconnect between hero and subpages, generic copy divorced from visuals. |
