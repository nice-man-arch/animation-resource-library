# Category D — Templates & Full-Page Starters

**Rule:** Templates are **structural and architectural starting points only**—never universal visual presets. Strip template demo palettes/fonts/copy when UDI derives a bespoke `DESIGN.md`, verify `LICENSE` at the specific repository level, and preserve `0` invented business facts.

| Template / Source | Stack & Target Visitor Mode | Licence & Condition | Best Structural Role |
| :--- | :--- | :--- | :--- |
| **HyperUI** (`markmead/hyperui`) | HTML + Tailwind v4 (+ optional Alpine.js) · **Marketing / eCommerce / App UI** | **`PERMISSIVE` (`MIT`)** · [LICENSE](https://github.com/markmead/hyperui/blob/main/LICENSE) | Individual page sections (headers, pricing, footers, cart drawers, tables, forms) across Astro, Vue, Svelte, React, or plain HTML. |
| **Starlight** (`withastro/starlight`) | Astro + MDX · **`Read` (Docs / Knowledge Bases)** | **`PERMISSIVE` (`MIT`)** · [LICENSE](https://github.com/withastro/starlight/blob/main/LICENSE) | Production Astro documentation architecture (multi-guide tree, TOC, search, code tabs, calm reading column, WCAG contrast). |
| **Fumadocs** (`fuma-nama/fumadocs`) | Next.js App Router + React · **`Read` (Docs / API References)** | **`PERMISSIVE` (`MIT`)** · [LICENSE](https://github.com/fuma-nama/fumadocs/blob/dev/LICENSE) | Developer docs & OpenAPI reference sites in Next.js (`Read` mode framing + `60–75ch` column discipline). |
| **`shadcn-admin`** (`satnaing/shadcn-admin`) | Vite + React + TypeScript + TanStack Router + Radix/shadcn · **`Operate` (Admin / Analytics)** | **`PERMISSIVE` (`MIT`)** · [LICENSE](https://github.com/satnaing/shadcn-admin/blob/main/LICENSE) | Complete operational dashboard starter (`⌘K` palette, collapsible sidebar, `@radix-ui/react-direction` RTL support, tables, auth, settings). |
| **Chronicle** (`shadcnstore/shadcn-dashboard-landing-template`) | Next.js + Vite/React + Base UI + TanStack Table + Recharts · **`Operate` + `Persuade` Combo** | **`PERMISSIVE` (`MIT`)** · [LICENSE](https://github.com/shadcnstore/shadcn-dashboard-landing-template/blob/main/LICENSE) | Combined SaaS marketing landing page + multi-view Base UI admin workspace (`Overview`, `Analytics`, `Tasks`, `Chat`, `Calendar`). |
| **Vercel Templates** (`vercel.com/templates`, `vercel/examples`) | Next.js App Router · **Commerce / SaaS / Portfolios** | **`PERMISSIVE_WITH_CONDITIONS` (Per-Directory)** · [vercel/examples](https://github.com/vercel/examples) | Structural patterns for `Next.js Commerce`, portfolios, and auth/Stripe starters. Always verify the specific example directory's `LICENSE` & infra dependencies before adopting. |
| **Astro Themes Directory** (`astro.build/themes`) | Astro · **Portfolios / Blogs / Hospitality / Editorial** | **`PERMISSIVE_WITH_CONDITIONS` (Per-Theme Repo Verification Mandatory)** · [astro.build/themes](https://astro.build/themes/) | **Never treat the entire Astro Themes marketplace as MIT.** Inspect the exact GitHub repository `LICENSE` + third-party image/font licences of a chosen theme before copying any code; mark unverified themes `UNVERIFIED`. |
| **UDI Neutral Starters *(Optional Sibling Skill)*** | Pure Vanilla HTML/CSS/ES2024 | **`PERMISSIVE` (Optional Local Sibling)** · `ultimate-design-intelligence` → `templates/` *(when installed)* | Zero-build `structure-first.html` and `editorial-immersive.html` starters. |

---

## Excluded & Discovery-Only Template Sources *(Outside Approved Free Core)*
- **Cruip Free Templates (`cruip/open-react-template`, `cruip/tailwind-dashboard-template`):** Excluded (`EXCLUDED`) — both GitHub repositories returned `404` for `LICENSE` on `2026-12-09` (`spdx: None`) while Cruip's website notes GPL terms on free templates, alongside older `aos` dependencies.
- **`shadcn.io/template` & Paid Template Packs (`Magic UI Pro`, `React Bits Pro`, `Motion+`):** Outside the free core; trace only to individually verified upstream MIT repositories and never pull paid template bundles.
