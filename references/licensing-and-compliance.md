# Licensing, Provenance & Commercial-Use Policy

**Verified date:** `2026-12-09` *(every core `licence_url` verified HTTP `200` on `2026-12-09`, noting root 404 cases such as `vercel/examples` and `cruip/*` explicitly below)*  
**Repository Scope Clarification:** This repository's root `LICENSE` (MIT) covers **only the original `animation-resource-library` skill structure, `SKILL.md`, `catalogue/index.json` metadata, documentation, and `scripts/lookup.mjs`**. All referenced third-party engines, component collections, templates, and assets retain their own original copyrights and licences—never assume MIT applies automatically to third-party material listed in this catalogue.

Never equate "free" with commercial permission. Inspect every repository's actual `LICENSE`, platform terms, and per-asset terms before integration. Where a licence cannot be verified directly, treat it as **`UNVERIFIED`** and exclude it from commercial recommendations until resolved.

---

## 1. Canonical Licence Classifications (`index.json` `licence_class`)

| Class | Meaning | Operational Rule |
| :--- | :--- | :--- |
| **`PERMISSIVE`** | Pure MIT, ISC, Apache-2.0, or CC0-1.0 with no non-commercial/builder/attribution traps | Safe default for commercial websites, SaaS, and client handoffs (keep copyright/licence notices intact as required by MIT/Apache). |
| **`PERMISSIVE_WITH_CONDITIONS`** | Commercial websites and client applications allowed, subject to explicit platform or scope clauses | **Must surface exact clause in selection notes** before adoption (e.g., GSAP builder clause; Commons Clause UI-kit resale ban; Astro per-theme repo check). |
| **`ATTRIBUTION_REQUIRED`** | Commercial use permitted only when visible credit/link is preserved | Never adopt silently; confirm client/user approves credit line first (future backlog assets like `Hero Patterns`, `Storyset` free tier, `Rive` CC-BY Marketplace assets). |
| **`PAID_FEATURE_REQUIRED`** | Runtime/tooling usable free only with branding/caps, requiring paid plan for clean commercial output | Surface pricing/splash dependency upfront (e.g., `Rive` free editor splash screen vs paid Cadet plan; `21st.dev` Builder tier). |
| **`UNVERIFIED`** | Missing repo `LICENSE`, broken notice, or conflicting public claims | **Excluded** from approved commercial-use recommendations until resolved. |
| **`EXCLUDED`** | Non-commercial (`NC`), uncertain copyleft/ownership, or closed/redundant upstream terms | **Hard-blocked** from commercial site recommendations (e.g., `Shadertoy` default `CC BY-NC-SA 3.0`, `Cruip` missing repo `LICENSE`/GPL uncertainty, `Aceternity UI` proprietary Pro/custom copy terms). |

---

## 2. Critical Nuances Preserved Verbatim

1. **GSAP (`gsap` — `PERMISSIVE_WITH_CONDITIONS`):**
   - Covered by Webflow's **Standard "No Charge" GSAP License** (`https://gsap.com/community/standard-license/`). Commercial websites, client builds, apps, and previously paid plugins (`ScrollTrigger`, `SplitText`, `MorphSVG`, `DrawSVG`) are usable at no charge.
   - **Mandatory condition preserved:** Does **not** permit using GSAP to build a competing no-code visual animation editor/tool/software product without explicit written consent from Webflow/GreenSock.
2. **React Bits & Animate UI (`PERMISSIVE_WITH_CONDITIONS` — MIT + Commons Clause):**
   - You may freely use individual components inside commercial websites, SaaS apps, and client projects.
   - **Mandatory condition preserved:** Both ship **MIT + Commons Clause** (`React Bits` v1.0, `Copyright (c) 2026 David Haz`; `Animate UI`, `Copyright (c) 2025 Elliot Sutton`), prohibiting selling, sublicensing, or redistributing the components themselves as a competing UI component library, builder, or template marketplace product.
3. **Rive (`@rive-app/*` vs Rive Editor & Marketplace Assets — `PAID_FEATURE_REQUIRED` / `PERMISSIVE_WITH_CONDITIONS`):**
   - **Runtimes vs. Assets:** Rive's open-source web runtimes (`@rive-app/canvas`, `@rive-app/webgl2`, `@rive-app/react-canvas`) are **MIT**. Individual community `.riv` files on Rive Marketplace are **CC BY 4.0** (attribution required unless otherwise licensed by author).
   - **Export Plan Distinction:** Exporting custom `.riv` files via the **Free** Rive Editor injects a visible **Rive splash screen/branding** on playback; clean unbranded production exports require a paid plan (e.g., **Cadet** or higher), OR the client must already hold clean commercial `.riv` exports.
4. **Lottie (`@lottiefiles/dotlottie-web` Runtime vs. LottieFiles Assets):**
   - **Runtime (`MIT`):** `@lottiefiles/dotlottie-web` and `@lottiefiles/dotlottie-react` are **MIT** open-source players.
   - **Assets (`Lottie Simple License` — separate):** Free community animations hosted on LottieFiles carry the **Lottie Simple License** (commercial site display allowed, attribution encouraged; derivative modifications stay under Lottie Simple; scraping/harvesting to build a competing service prohibited), whereas Pro/Marketplace animations carry separate paid commercial terms. Always separate **player licence** from **animation file licence**.
5. **Theme & Component Marketplaces (Astro Themes, Vercel Templates, 21st.dev):**
   - **Never classify an entire marketplace as MIT** just because its flagship starter or subset of listings are MIT.
   - For **Astro Themes** (`astro.build/themes`), **Vercel Templates** (`vercel.com/templates`), and **`21st.dev`** community snippets, inspect the individual repository's own `LICENSE` file and embedded third-party asset terms (photos, fonts, icons) before use.
6. **`21st.dev` Discovery Boundary:**
   - The archival `serafimcloud/21st` open-source repository carries an `MIT` license, whereas the live `21st.dev` / `21st.dev/api/mcp` service is a proprietary hosted SaaS platform (Free tier capped at 2 copies/day; Builder subscription required for unlimited CLI/MCP installs; individual community component terms vary). Keep marked `discovery_only` with no MCP/API connection.

---

## 3. Source & Copy Hygiene Guardrails

- Inspect raw source code directly before copying any component into a workspace.
- Do not execute unverified remote `curl | sh` installers or obscure CLI scripts blindly; prefer copying minimal reviewed component source files (`npm install` only vetted packages listed in `catalogue/index.json`).
- Keep third-party copyright headers when integrating MIT/ISC/Apache modules verbatim.
- Notice per-entry `licence_scopes` in `catalogue/index.json` separating `package_or_code`, `assets`, `templates_or_pro`, and `hosted_service` (e.g., `ibilick/motion-primitives` ships MIT in `LICENCE.md` with British spelling while `package.json` sets `"private": true`; `origin-space/originui` redirects cleanly to `cosscom/ui`; `vercel/examples` has no single root `/LICENSE` and must be checked per example directory).
