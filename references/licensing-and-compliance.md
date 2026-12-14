# Licensing, Provenance & Commercial-Use Policy

**Verified date:** `2026-12-10` *(verified live upstream GitHub repositories, npm registry metadata, and `licence_url` HTTP statuses on `2026-12-10`)*  
**Engineering Disclaimer (Not Legal Advice):** This catalogue tracks software and asset provenance for technical engineering selection only. It does **not** constitute legal advice, and upstream repositories may re-licence future commits. Verify the pinned `licence_url` and embedded asset rights before commercial release.

**Repository Scope Clarification:** This repository's root `LICENSE` (MIT) covers **only the original `animation-resource-library` files, `SKILL.md`, `catalogue/index.json` metadata, recipes, tests, and `scripts/`**. All third-party engines, component collections, templates, and assets retain their own original copyrights and licences—never assume MIT applies automatically to third-party material.

Never equate "free" with commercial permission. Inspect every repository's actual `LICENSE`, package metadata, platform terms, and per-asset terms before integration. Where terms are missing or conflicting, keep the entry **`UNVERIFIED`** or **`EXCLUDED`** and exclude it from commercial defaults.

---

## 1. Canonical Licence Classifications (`index.json` `licence_class`)

| Class | Meaning | Operational Rule |
| :--- | :--- | :--- |
| **`PERMISSIVE`** | Pure MIT, ISC, Apache-2.0, or CC0-1.0 with no non-commercial/builder/attribution traps | Safe default for commercial websites, SaaS, and client handoffs (keep copyright/licence notices intact as required by MIT/Apache). |
| **`PERMISSIVE_WITH_CONDITIONS`** | Commercial websites and client applications allowed, subject to explicit platform or scope clauses | **Must surface exact clause in selection notes** before adoption (e.g., GSAP builder clause; Commons Clause UI-kit resale ban; Astro/Vercel per-repo checks). |
| **`ATTRIBUTION_REQUIRED`** | Commercial use permitted only when visible credit/link is preserved | Never adopt silently; confirm user approves credit line first (e.g., backlog assets like `Hero Patterns`, `Storyset` free tier, Rive `CC BY 4.0` Marketplace assets). |
| **`PAID_FEATURE_REQUIRED`** | Runtime/tooling usable free only with branding/caps, requiring paid plan for clean commercial output | Excluded from zero-cost defaults; surface pricing/splash dependency upfront (e.g., `Rive` free editor splash screen vs Cadet+ plan; `21st.dev` Builder tier). |
| **`UNVERIFIED`** | Missing repo `LICENSE`, mixed un-licensed companion files, or conflicting public claims | **Excluded** from approved commercial-use recommendations until resolved (`udi-local-vault` falls here for public OSS packaging because companion skills do not share one upstream OSS licence URL). |
| **`EXCLUDED`** | Non-commercial (`NC`), uncertain copyleft/ownership, or closed/redundant upstream terms | **Hard-blocked** from commercial site recommendations (e.g., `Shadertoy` default `CC BY-NC-SA 3.0`, `Cruip` missing repo `LICENSE` / GPL ambiguity, `Aceternity UI` custom non-OSS Pro terms). |

---

## 2. Verified Nuances & Edge Cases (`2026-12-10` Audit)

1. **GSAP (`gsap` — `PERMISSIVE_WITH_CONDITIONS`):**
   - Covered by Webflow's **Standard "No Charge" GSAP License** (`https://gsap.com/community/standard-license/`, verified HTTP `200`; npm `package.json` `license` field explicitly references `Standard 'no charge' license: https://gsap.com/standard-license.`, GitHub SPDX returns `None`).
   - Commercial websites, client builds, apps, and previously paid plugins (`ScrollTrigger`, `SplitText`, `MorphSVG`, `DrawSVG`) are usable at no charge.
   - **Mandatory condition preserved:** Does **not** permit using GSAP to build a competing visual no-code animation editor/tool/builder product without written consent.
2. **React Bits & Animate UI (`PERMISSIVE_WITH_CONDITIONS` — MIT + Commons Clause):**
   - GitHub's automated SPDX detector returns `NOASSERTION` because MIT + Commons Clause is non-SPDX; verified directly against upstream `LICENSE.md` (`HTTP 200` on `2026-12-10`).
   - Individual components may be used freely inside commercial websites, SaaS apps, and client sites, but **selling, sublicensing, or redistributing the components as a competing UI library, builder, or template pack is prohibited**.
3. **Motion Primitives (`ibilick/motion-primitives` — `PERMISSIVE` MIT with Upstream Packaging Quirk):**
   - Verified `LICENCE.md` (British spelling) carries pure `MIT` and GitHub SPDX reports `MIT` (`HTTP 200` on `2026-12-10`).
   - **Verified upstream discrepancy:** Its upstream `README.md` links to broken `/LICENSE.md` (US spelling) and `package.json` sets `"private": true` without a `"license"` field. Always link directly to `LICENCE.md` rather than guessing `/LICENSE.md`.
4. **Rive (`@rive-app/*` vs Rive Editor & Marketplace Assets — `PAID_FEATURE_REQUIRED`):**
   - Open-source web runtimes (`@rive-app/canvas` `2.59.0`, `@rive-app/webgl2`) are `MIT`; Rive Marketplace `.riv` files default to `CC BY 4.0`; **Free Rive Editor exports inject a visible Rive splash screen**, requiring a paid Cadet+ plan for clean unbranded commercial exports.
5. **Lottie (`@lottiefiles/dotlottie-web` Runtime vs. LottieFiles Assets — `PERMISSIVE_WITH_CONDITIONS`):**
   - `@lottiefiles/dotlottie-web` (`0.83.2`) runtime is `MIT`, while free community animations hosted on LottieFiles carry the separate **Lottie Simple License** and Pro packs require paid licensing. Never treat an MIT player runtime as granting rights to third-party animation files.
6. **Vercel Examples & Astro Themes Directory (`PERMISSIVE_WITH_CONDITIONS`):**
   - `vercel/examples` carries a root **lowercase `license.md`** (`MIT`, `Copyright (c) 2023 Vercel, Inc.`, verified HTTP `200`), yet subdirectory starters differ: e.g., `solutions/microfrontends` and `storage/postgres-starter` declare `"license": "MIT"` only inside `package.json` without a subdirectory `LICENSE`, `python/hello-world` contains neither, and linked sibling `vercel/nextjs-portfolio-starter` carries no `LICENSE` (`spdx: None`), whereas `vercel/commerce` carries explicit `MIT`. Always inspect the exact subdirectory's `package.json`/`LICENSE` and third-party backend dependencies.
   - **`astro.build/themes/`** mixes MIT repos (e.g., `withastro/starlight`, `satnaing/astro-paper`, `onwidget/astrowind`) with GPL/paid themes and third-party bundled images/fonts—inspect the exact repository before adopting.
7. **Local UDI Companion Bundle (`udi-local-vault` — `UNVERIFIED` outside local host):**
   - Disabled completely in Standalone Mode and never eligible when UDI is absent on disk. In local UDI-integrated sessions, `cinematic-ui` carries `MIT`, while local user-installed `ultimate-design-intelligence` and `twenty-first-dev` directories carry no unified public OSS repository `LICENSE` URL.
8. **Maintainer Automation Rule & Asset Verification Limits:** Automated verification scripts (`scripts/verify-catalogue.mjs`) may check package versions, broken URLs, npm `license` strings, GitHub SPDX metadata, and staleness dates, but **must never auto-promote a licence classification solely because an HTTP URL returned `200` and never grant legal clearance**. Automated checks cannot inspect per-file third-party media (fonts, images, `.riv`/`.lottie` assets), subdirectory overrides, or custom non-SPDX legal clauses (such as Commons Clause); human review is always required.

---

## 3. Source & Copy Hygiene Guardrails

- Inspect raw source code directly before copying any component into a workspace.
- Do not execute unverified remote `curl | sh` installers or opaque CLI scripts; prefer inspecting minimal component source files or installing verified npm packages listed in `catalogue/index.json`.
- Keep original third-party copyright notices intact when integrating MIT/ISC/Apache modules.
