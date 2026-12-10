# Asset, Visual Direction & Typography Intelligence

Poor visual assets and lazy font defaults ruin strong frontend engineering faster than missing animations. Make deliberate asset and typographic decisions aligned to the project's subject before writing styles.

---

## 1. Asset Source Provenance & Permission Boundaries (`2026-12-10` Audit)

Never imply an asset collection is unrestricted commercial freeware without checking per-file, trademark, and account requirements. Prioritize **genuine user/client assets first** before external sourcing.

| Asset Type | Vetted Sources | Quality & Typical Coverage | Licence, Attribution & Commercial Terms | Account / Limits & Watchouts |
| :--- | :--- | :--- | :--- | :--- |
| **Photography & Stock Imagery** | **Client-supplied photos first**; **Unsplash** (`unsplash.com`), **Pexels** (`pexels.com`) | Editorial & product photography across wide domains. | **Web downloads free for commercial site embeds.** **Restrictions:** No standalone raw image resale, no competing stock services, and licences cover photographer copyright ONLY—visible logos/trademarks or identifiable faces in commercial ads still require separate clearances. | **API vs Web:** Unsplash **API** integration mandates visible clickable photographer + Unsplash UTM attribution; Pexels prohibits automated AI/ML training scraping. Verify resolution & matching lighting across images. |
| **Product Screenshots / Mockups** | Real app captures + CSS device framing (avoid fake dashboard UI illustrations) | Authentic interface fidelity. | Client-owned product UI or open-source repo captures. | Never fabricate fake SaaS metrics or unverified user avatars inside product imagery. |
| **Illustrations & Patterns** | **unDraw** (`undraw.co`), **Open Peeps** (`openpeeps.com`), **Hero Patterns** (`heropatterns.com`) | Customizable clean spot illustrations & subtle tileable SVG textures. | **unDraw:** Custom permissive licence (commercial OK, no competing illustration generator); **Open Peeps:** `CC0` public domain; **Hero Patterns:** `CC BY 4.0` *(attribution required!)*. | Strip mismatched default accent fills; avoid generic floating blob characters on serious B2B or craftsman brands. |
| **Icons** | **Lucide** (`lucide.dev`, `ISC`), **Heroicons** (`heroicons.com`, `MIT`), **Phosphor** (`phosphoricons.com`, `MIT`), **Tabler Icons** (`MIT`) | Consistent stroke/fill UI icon sets. | Permissive (`ISC` / `MIT`) for commercial apps & sites. Brand logo marks (`Simple Icons`, `CC0`) remain subject to trademark rules. | Use **one** icon family per project with uniform stroke weight (`1.5px` or `2px`); do not embed icons on every heading/card mechanically. |
| **SVG Shapes & Dividers** | Inline hand-authored semantic SVG / CSS `clip-path` | Crisp vector geometry at any DPR (`0` network fetch). | Own project code (`0` licence dependency). | Optimize paths (`viewBox` explicit), mark decorative SVGs `aria-hidden="true"`, limit animated SVG filter/blur complexity. |
| **Textures & 3D PBR Materials** | **Poly Haven** (`polyhaven.com`), **ambientCG** (`ambientcg.com`), **The Book of Shaders** (`MIT` learning) | Physically calibrated HDRIs, wood/stone/fabric textures, procedural grain. | **Poly Haven & ambientCG:** `CC0` (public domain, free commercial use, no attribution required). **`Shadertoy`:** **EXCLUDED** unless explicit `MIT`/`BSD` header verified (defaults to `CC BY-NC-SA 3.0`!). | Compress WebGL textures (KTX2/WebP resize); never push `4K/8K` textures straight to mobile pages. |
| **3D Models** | **Poly Haven** (`CC0`), **Kenney.nl** (`CC0` low-poly props) | Lightweight `.glb`/`.gltf` meshes (compress with Draco/Meshopt). | `CC0` commercial-safe without attribution. | Gate heavy `.glb` scenes behind coarse-pointer / reduced-motion checks and lazy loading. |
| **Web Fonts** | **Google Fonts** (`fonts.google.com`), **Fontshare** (`fontshare.com`), **Fontsource** (`@fontsource/*` npm self-hosted) | Self-hosted `woff2` webfonts across Latin & global scripts. | **Google Fonts / Fontsource:** `SIL OFL 1.1` / `Apache-2.0` (`MIT` packaging). **Fontshare:** Mixes `OFL` fonts and **ITF Free Font License (`FFL`)** *(free commercial/web use for original ITF families like Satoshi/Switzer/Clash, **no font file resale**)*. | Always read the bundled `LICENSE.txt` inside downloaded archives—foundry trial fonts from commercial sites are often desktop-only or unpaid. |
| **Video & Sound** | Client-authored footage/audio; **Mixkit** (`mixkit.co`), **Kenney Audio** (`kenney.nl`, `CC0`) | Ambient loops, UI feedback chimes. | **Kenney:** `CC0`; **Mixkit:** Free custom licence (commercial video/audio OK, no stock redistribution); **Freesound:** Mixed `CC0`/`CC BY`/`CC BY-NC` (audit individual clip!). | Auto-playing ambient video must be `muted playsinline loop`, poster-backed, compressed (MP4/WebM), and paused under `prefers-reduced-motion: reduce`; audio must default OFF unless user-initiated (`WCAG 1.4.2`). |

---

## 2. Art Direction Rules *(Avoid Generic Stock & Decorative Filler)*

1. **Coherence Between Images:** Every photo across a site should share intentional temperature, natural lighting mood, and photographic realism—never mix studio 3D renders, flat cartoon clip-art, and high-contrast flash photography on one page.
2. **Deliberate Cropping & Explicit Ratios:** Set explicit `aspect-ratio` containers (`4/3`, `16/10`, `3/4` portrait) and `object-fit: cover` / deliberate `object-position` so portraits never slice foreheads and cards never shift on load (`CLS = 0`).
3. **Earn Every Decorative Layer:** Do **not** inject ambient background gradients, floating purple blurs, decorative mesh blobs, or synthetic AI portraits as filler when crisp photography, real UI screenshots, or disciplined typographic whitespace communicates better.
4. **Honesty Check:** Never present AI-generated imagery or unrelated stock photographs as authentic photography of a real restaurant, studio, team, or physical product.

---

## 3. Typography Intelligence

- **Match Role & Voice:** Editorial hospitality/culture leans toward high-craft serif/humanist display paired with crisp readable sans body; operational SaaS and technical docs require ultra-legible tabular numerals (`font-variant-numeric: tabular-nums`), unambiguous `I`/`l`/`1` glyphs, and steady `400`/`500`/`600` weights rather than display theatrics.
- **Avoid Overused AI Defaults:** Do not reach mechanically for `Inter + Space Grotesk` or `Playfair Display + Lora` when another typeface fits the brand mood, regional script, or content density better.
- **Technical Hygiene:**
  - Verify target language/script coverage (accents, currency glyphs, CJK/Arabic/Devanagari fallbacks if multilingual).
  - Self-host critical `.woff2` subsets (or `<link rel="preconnect">`), restrict loaded weights strictly to weights actually rendered (`<= 3–4` faces), set `font-display: swap` (or `optional` for strict LCP priority), and provide metric-aligned system fallbacks (`Arial`, `Georgia`, `system-ui`) to minimize layout shift.
  - Keep prose line length comfortable (`~55–72ch` on reading columns; avoid narrow cramped columns or full-viewport 140ch walls of text).
