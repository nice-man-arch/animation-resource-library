# Reference Analysis & Selection Framework

Study reference websites to extract structural and aesthetic **principles**, never to copy recognizable layouts, assets, branding, or code. Skip reference research completely when a task is straightforward (e.g., an isolated form control or a user who already supplied brand specs/screenshots).

---

## 1. Domain-Appropriate Selection Rules

Choose **2–4 genuinely relevant references**, never a giant dump of unrelated sites:
- **Neighbourhood café / local hospitality site:** Study hospitality, food/craft packaging, warm print menus, and accessible local-business pages (`SiteInspire`, `One Page Love`) — **not** 3D WebGL fashion campaigns or SaaS hero decks.
- **Dense SaaS workspace / admin dashboard:** Study product workflow UI (`Mobbin`, `Refero`, established productivity apps) — **not** experimental FWA portfolios with horizontal wheel-jacking.
- **Technical documentation / handbook:** Study calm editorial & docs systems (`Starlight`, `Fumadocs`, `Typewolf` legible serifs/sans/mono systems) — prioritize scannability over visual novelty.
- **Creative film/design portfolio:** Combine real multi-route architecture research (`SiteInspire`, `Awwwards`, `FWA`, observed PJAX patterns where justified) with the artist's actual medium and assets.
- **Mobile-first e-commerce:** Study fast image-ratio discipline, thumb-friendly filtering, and low-latency cart drawers (`Refero`, `Mobbin`, native web patterns).

Record **why** each selected reference belongs to the brief before analyzing it.

---

## 2. Ten-Lens Reference Analysis Method

Analyze each selected reference explicitly across these 10 dimensions, then translate principles to fit the current project's real content and constraints:

| Lens | Questions to Answer About the Reference | How to Translate Originally *(Without Copying)* |
| :--- | :--- | :--- |
| **1. Composition** | What grid system, alignment axis, focal scale, and whitespace ratio organize the viewport? How dense or airy is each band? | Adopt the structural rhythm (e.g., asymmetric 1:2 editorial column, full-bleed anchor band), **not** identical card counts or pixel boxes. |
| **2. Typography** | How do headline scale, body line length (`ch`), weight contrast, and micro-labels create hierarchy without boxed cards? | Derive a fitting typographic contrast strategy using licensed fonts suited to the client's script and tone—never clone the reference font stack blindly. |
| **3. Art Direction** | How are photographs lit, cropped, staged, and toned? Are visuals photographic, typographic, diagrammatic, or product-UI? | Establish matching photographic or product-shot consistency for the client's actual real-world assets. |
| **4. Colour** | Which hue acts as the quiet canvas, secondary ink, and scarce action accent? Where is contrast strongest? | Derive fresh project-authentic palette tokens anchored to the client brand (`DESIGN.md` in UDI mode), never importing the reference's signature colourway. |
| **5. Navigation & URLs** | Single page vs multi-page vs PJAX routes? How do primary links, nested URLs, back navigation, and mobile menus stay obvious? | Design the URL map and header around the actual content hierarchy ([site-experience-architecture.md](site-experience-architecture.md)). |
| **6. Interaction** | Which controls respond directly to user intent (filters, previews, drawers, search), and how are states signaled? | Implement native accessible interactions fulfilling real user tasks rather than empty hover gimmicks. |
| **7. Motion** | What actually moves, what triggers it, why does motion help comprehension, and what stays still? | Match motion restraint (`0–4` feel) and starting timing/easing defaults ([decision-framework.md](decision-framework.md)) to the user's domain. |
| **8. Responsive Adaptation** | Does mobile stack thoughtfully, preserve image aspect framing, and drop hover-only effects (`pointer: coarse`)? | Verify `320px–390px` viewport flow, tap target sizing (`>= 44px` comfort), and `touch-action` safety. |
| **9. Content & Narrative** | How are headlines paired with subheads, proof, specs, and CTAs? How tight is word count per section? | Draft genuine, domain-truthful copy structured around real user questions—never generic AI filler. |
| **10. Distinctive Idea** | What single deliberate decision makes this reference memorable rather than a generic template? | Formulate an original visual or interactive idea authentic to **this** project's subject rather than reproducing the reference's signature trick. |

---

## 3. Anti-Cloning Guardrails

- **Never** copy recognizable hero taglines, unique visual metaphors (e.g., copying another site's rotating disc widget onto an unrelated product), layout CSS verbatim, or third-party assets.
- If a reference feels unusable on mobile, fails keyboard navigation, or relies on fabricated placeholder content, explicitly discard those flaws rather than porting them.
