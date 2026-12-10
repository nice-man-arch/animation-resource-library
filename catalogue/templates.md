# Category D — Full Website Templates, Page Starters & Section / Reference Indexes

**Rule:** Templates are **structural and architectural starting points only**—never universal visual presets. Strip template demo palettes/fonts/copy when applying project tokens (or UDI's `DESIGN.md`), verify `LICENSE` at the target directory level, and preserve `0` invented business facts.

## 1. Full Website Templates (`full-website-template`) & Page/Repo Starters (`page-template`)

| Source | Taxonomy & Stack | Licence & Condition | Best Structural Role |
| :--- | :--- | :--- | :--- |
| **Starlight** (`withastro/starlight`) | `full-website-template` · Astro + MDX | **`PERMISSIVE` (`MIT`)** · [LICENSE](https://github.com/withastro/starlight/blob/main/LICENSE) | Production Astro documentation architecture (multi-guide tree, TOC, Pagefind search, code tabs, calm reading column). |
| **Fumadocs** (`fuma-nama/fumadocs`) | `full-website-template` · Next.js App Router + React | **`PERMISSIVE` (`MIT`)** · [LICENSE](https://github.com/fuma-nama/fumadocs/blob/dev/LICENSE) | Developer docs & OpenAPI reference sites in Next.js (`60–75ch` reading-column discipline, clean navigation). |
| **`shadcn-admin`** (`satnaing/shadcn-admin`) | `full-website-template` · Vite + React + TanStack Router | **`PERMISSIVE` (`MIT`)** · [LICENSE](https://github.com/satnaing/shadcn-admin/blob/main/LICENSE) | Operational admin dashboard architecture (`⌘K` palette, collapsible sidebar, RTL support, tables, auth, settings). |
| **Chronicle** (`shadcnstore/shadcn-dashboard-landing-template`) | `full-website-template` · Next.js + Vite + Base UI | **`PERMISSIVE` (`MIT`)** · [LICENSE](https://github.com/shadcnstore/shadcn-dashboard-landing-template/blob/main/LICENSE) | Combined SaaS marketing landing page + multi-view Base UI admin workspace (`Overview`, `Analytics`, `Tasks`, `Chat`, `Calendar`). |
| **Vercel Templates** (`vercel/examples`) | `page-template` *(multi-starter repo)* · Next.js App Router | **`PERMISSIVE_WITH_CONDITIONS` (Per-Directory)** · [license.md](https://github.com/vercel/examples/blob/main/license.md) | Architectural patterns for `Next.js Commerce`, portfolios, and auth starters. Root uses lowercase `license.md` (`MIT`); inspect target subfolder `package.json`/`LICENSE` (e.g., `vercel/nextjs-portfolio-starter` lacks a root `LICENSE`) before copying. |
| **UDI Neutral Starters *(Optional Sibling)*** | Minimal HTML/CSS/ES2024 starters | **`PERMISSIVE` *(if `ultimate-design-intelligence` installed)*** | Zero-build `structure-first.html` and `editorial-immersive.html`. |

## 2. Section & Snippet Libraries (`section-library` — NOT Full Site Starters)

| Source | Taxonomy & Stack | Licence | Best Use |
| :--- | :--- | :--- | :--- |
| **HyperUI** (`markmead/hyperui`) | **`section-library`** · HTML + Tailwind v4 (+ optional Alpine.js) | **`PERMISSIVE` (`MIT`)** · [LICENSE](https://github.com/markmead/hyperui/blob/main/LICENSE) | Copy individual structural HTML/Tailwind sections (headers, pricing, footers, cart drawers, tables, forms) into HTML, Astro, Vue, Svelte, or React—does not install routing or app build scaffolding. |

## 3. Reference-Only Showcase Indexes & Excluded Templates *(Outside Approved Free Core)*

- **Astro Themes Directory (`astro-themes` — `reference-only`):** Directory index (`https://astro.build/themes/`), **not** a uniform MIT template pack. Some listed repos (such as `withastro/starlight`, `satnaing/astro-paper`, `onwidget/astrowind`) are MIT while others are GPL or paid commercial themes with third-party photo/font rights—audit every target repo individually.
- **Cruip Free Templates (`cruip/open-react-template`, `cruip/tailwind-dashboard-template`):** `EXCLUDED` (`404` `LICENSE` on GitHub while website FAQ cites GPL, alongside legacy `aos`).
- **`shadcn.io/template` & Paid Template Packs (`Magic UI Pro`, `React Bits Pro`, `Motion+`):** Outside the free core.
