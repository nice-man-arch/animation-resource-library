# Future-Expansion Backlog *(Deferred Outside Release v1)*

These categories were surveyed during Project 3 research and **intentionally kept out of Release v1** to maintain a lean, implementation-focused core. Do not add them unless explicitly requested by a future scope expansion.

| Category | Surveyed Candidates | Licence & Operational Notes Recorded for Future Integration |
| :--- | :--- | :--- |
| **Icons** *(Note: basic icon tooling already exists in `design-taste-frontend` / framework starter packages)* | `lucide-icons/lucide` (`ISC`), `phosphor-icons/core` (`MIT`), `tabler/tabler-icons` (`MIT`), `tailwindlabs/heroicons` (`MIT`), `simple-icons` (`CC0-1.0`), `gilbarbara/logos` (`CC0-1.0`) | Clean commercial rights (keep nominal trademark rule for brand marks; keep `theSVG` Microsoft packs excluded). |
| **SVG Illustrations & Patterns** | `Open Peeps` (`CC0`), `unDraw` (Open permissive, no service clone), `Haikei` (Commercial output OK), `Hero Patterns` (`CC BY 4.0` attribution), `Storyset` (`ATTRIBUTION_REQUIRED` on free tier) | Separate attribution-free (`CC0`/`unDraw`) from attribution-required (`Hero Patterns`/`Storyset`). |
| **Shaders & 3D PBR Materials** | `Poly Haven` (`CC0`), `ambientCG` (`CC0`), `The Book of Shaders` (`MIT`), vs **`Shadertoy` (`EXCLUDED` — default `CC BY-NC-SA 3.0`)** | Strictly block default `Shadertoy` snippets lacking explicit MIT/BSD headers. |
| **Sound Effects** | `Kenney.nl` (`CC0`), `Freesound` (mixed `CC0`/`CC BY`/`CC BY-NC`) | Must filter out `CC BY-NC`, verify user-initiated muted defaults (WCAG 1.4.2). |
| **Data Visualization Engines** | `uPlot` (`MIT`), `Chart.js` (`MIT`), `Observable Plot` / `D3` (`ISC`), `Apache ECharts` (`Apache-2.0`), existing `design-taste-frontend/assets/charts.js` | Select Canvas (`uPlot`/`ECharts`) vs SVG (`Observable Plot`) based on dataset density and update frequency (or UDI `specialists/performance.md` when UDI is installed). |
