# Design Reference Sources *(Optional Research Layer)*

**Verified date:** `2026-12-10`  
**Separation Rule:** These external websites are **optional design-research sources only**—never mix them into the technical software/licence catalogue ([catalogue/index.json](../catalogue/index.json)), never require them on simple tasks where project goals are already clear, and never bypass paywalls, login gates, or anti-bot checks to inspect them.

> **Award Bias Warning:** Award recognition (`SOTD`, `FWA`, `UI/UX` badges) is a discovery signal for craft, **not** proof that a design pattern fits the user's domain, conversion goal, accessibility needs, or hardware budget. Never encourage an agent or user to imitate an "award look" by default.

---

## 1. Website & Creative-Direction Galleries

| Source | URL | Purpose & Strengths | Verified Access & Limitations (`2026-12-10`) | Best Used For |
| :--- | :--- | :--- | :--- | :--- |
| **Awwwards** | https://www.awwwards.com/ | Ambitious digital campaigns, experimental creative direction, bespoke WebGL/motion storytelling (`SOTD` / `Developer Award`). | Browseable publicly in a standard web browser; raw headless/CLI HTTP fetches receive `403 Forbidden` (bot protection—do not bypass). Pro membership/submissions paid. Many showcased sites trade scannability and mobile data budgets for theatrical hero statements. | Challenging creative portfolios, interactive brand showcases, bespoke motion case studies. |
| **CSS Design Awards** | https://www.cssdesignawards.com/ | Judges sites explicitly across UI, UX, and Innovation scores alongside clean CSS/frontend showcases. | Public showcase pages accessible (`HTTP 200` on `2026-12-10`); paid submission fees for entrants. Less focused on dense B2B product UIs. | Balancing visual polish with structured responsive UI/UX quality on brand sites. |
| **The FWA** | https://thefwa.com/ | Cutting-edge interactive installations, real-time 3D/WebGL, audio-visual art direction, and avant-garde digital craft. | Public showcase accessible (`HTTP 200` on `2026-12-10`). Heavily experimental—frequently weak on conventional reading ergonomics, form UX, or low-end phone budgets. | Genuine digital art pieces, experimental exhibits, interactive spatial storytelling. |
| **SiteInspire** | https://www.siteinspire.com/ | Broad, curated gallery emphasizing restrained typography, editorial grids, architecture, studio, and publication design. | Standard browser access works; automated rapid HTTP requests rate-limited (`429 Too Many Requests` observed `2026-12-10`). Less focused on SaaS app flows. | Clean editorial sites, independent studios, cultural institutions, typographic portfolios. |
| **Recent *(formerly Godly)*** | https://recent.design/ | Contemporary web direction showcasing crisp typography, tactile micro-interactions, and fresh layout composition (`Recent — Design Inspiration`). | Public showcase accessible (`HTTP 200` on `2026-12-10`); formerly hosted as Godly. Gallery curation leans toward modern software, design-forward SaaS launches, and studios. | SaaS marketing launches, modern developer tools, tactile UI craft. |
| **One Page Love** | https://onepagelove.com/ | Focused specifically on single-page website structures, section rhythm, landing-page storytelling, and concise CTAs. | Free inspiration browsing (`HTTP 200` on `2026-12-10`); hosted templates/packs include paid listings. Strictly scoped to one-pagers, not multi-view apps. | Focused product launches, events, indie tool landing pages, single-page hospitality/service sites. |

---

## 2. Product & Interface UX References *(Freemium — Verify Access Limits)*

| Source | URL | Purpose & Strengths | Verified Access & Limitations (`2026-12-10`) | Best Used For |
| :--- | :--- | :--- | :--- | :--- |
| **Mobbin** | https://mobbin.com/ | Real shipped product UI library covering multi-screen user flows (onboarding, paywalls, search, settings, billing, edge states) across web and mobile apps. | **Freemium (heavily gated free tier):** Free tier restricts app/site previews to a tiny subset, locks step-by-step user flows, screen animations, and deep search filters behind paid Pro (`$10–$15/mo`) or Team plans (and optional optional MCP integration if user holds a paid account). Never claim Mobbin is fully free. | SaaS dashboards, complex filtering/search patterns, checkout, account settings, real product journeys. |
| **Refero** | https://refero.design/ | Categorized real-world website & iOS pages, page-type taxonomies, UI elements (empty states, nav bars, dialogs, pricing), and user flows. | **Freemium (severely capped free tier):** Free account shows only ~3% of library with limited basic search; full search, multi-screen user flows, image search, Figma plugin, and Refero MCP require Pro (`$10/mo` annual) or Team/Lifetime plans (`HTTP 200` on `2026-12-10`). | Cross-checking specific page types (404s, pricing tables, docs hubs, settings forms) across shipped web products. |

---

## 3. Typography & Pairing Research

| Source | URL | Purpose & Strengths | Verified Access & Limitations (`2026-12-10`) | Best Used For |
| :--- | :--- | :--- | :--- | :--- |
| **Typewolf** | https://www.typewolf.com/ | Independent typography curation tracking real in-the-wild font pairings across shipped websites, popularity lists (`Google Fonts`, `Adobe Fonts`), and historical alternatives. | **Freemium:** Daily Sites of the Day showcase, popularity lists, font specimens, and web typography cheat sheets are free (`HTTP 200` on `2026-12-10`); deep PDF guides (`$39` lookbooks/free-font guides) and interactive checklist (`$399`) are paid info-products; showcases frequently highlight paid commercial foundries requiring separate webfont licences. | Choosing purposeful, context-matched display + body pairings without falling back to worn AI defaults. |
