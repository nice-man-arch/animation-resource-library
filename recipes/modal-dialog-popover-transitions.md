# Recipe 02 — Top-Layer Modal, Dialog & Popover Transitions

Covers: **Modal and dialog transitions** and non-modal popovers.

1. **Purpose & Intended Experience:** Smoothly open and dismiss modals, drawers, and popovers in the browser's top layer (above arbitrary `z-index` stacking contexts) with genuine entry and exit motion.
2. **When to Use:** Confirmation modals, search/filter sheets, side drawers, image lightboxes, anchored tooltips/menus.
3. **When NOT to Use:** Toast status messages (`aria-live` region instead) or inline disclosure answers (use `<details>` in Recipe 03).
4. **Trigger:** User click / keyboard `Escape` / light-dismiss backdrop click (`closedby="any"` on modal `<dialog>` or native `popover="auto"`).
5. **Timing & Easing (With Reasoning):** Starting defaults: open `260ms cubic-bezier(0.16, 1, 0.3, 1)`; close `180ms cubic-bezier(0.4, 0, 1, 1)` (~30% faster exit so dismissal feels immediate). Match `::backdrop` exit duration (`180ms`) to the dialog exit so dim backdrop fading never lingers behind a closed panel.
6. **Framework Compatibility:** Pure HTML + CSS + minimal JS — works identically in Vanilla, Astro, Vue 3, Svelte 5, and React (or wrapped inside Radix/React Aria portals).
7. **Working Minimal Implementation (Zero External Dependencies):**

```html
<button type="button" id="open-sheet">Open details</button>
<dialog id="detail-dialog" class="panel-dialog" aria-labelledby="dialog-title">
  <div class="dialog-surface">
    <h2 id="dialog-title">Specification</h2>
    <p>Rendered in browser top layer with smooth entry and exit.</p>
    <button type="button" id="close-sheet">Close</button>
  </div>
</dialog>

<!-- Declarative Popover variation (zero JS required for toggle + light dismiss) -->
<button type="button" popovertarget="quick-popover">Info</button>
<div id="quick-popover" popover="auto" class="panel-popover">Lightweight status popover</div>
```

```css
.panel-dialog {
  padding: 0; /* Keep backdrop click detection strict by moving padding to .dialog-surface! */
  opacity: 0;
  transform: translate3d(0, 8px, 0) scale(0.97);
  overscroll-behavior: contain;
  transition:
    opacity 180ms cubic-bezier(0.4, 0, 1, 1),
    transform 180ms cubic-bezier(0.4, 0, 1, 1),
    display 180ms allow-discrete,
    overlay 180ms allow-discrete;
}
.dialog-surface { padding: 1.5rem; }
.panel-dialog[open] {
  opacity: 1;
  transform: translate3d(0, 0, 0) scale(1);
  transition-duration: 260ms;
  transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
}
@starting-style {
  .panel-dialog[open] {
    opacity: 0;
    transform: translate3d(0, 8px, 0) scale(0.97);
  }
}
.panel-dialog::backdrop {
  background: rgb(0 0 0 / 0);
  transition:
    background-color 180ms cubic-bezier(0.4, 0, 1, 1),
    display 180ms allow-discrete,
    overlay 180ms allow-discrete;
}
.panel-dialog[open]::backdrop {
  background: rgb(0 0 0 / 0.45);
  transition-duration: 260ms;
  transition-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
}
@starting-style { .panel-dialog[open]::backdrop { background: rgb(0 0 0 / 0); } }

.panel-popover {
  opacity: 0;
  transform: translate3d(0, 6px, 0);
  transition: opacity 160ms ease, transform 160ms ease, display 160ms allow-discrete, overlay 160ms allow-discrete;
}
.panel-popover:popover-open {
  opacity: 1;
  transform: translate3d(0, 0, 0);
  transition-duration: 220ms;
}
@starting-style {
  .panel-popover:popover-open { opacity: 0; transform: translate3d(0, 6px, 0); }
}

@media (prefers-reduced-motion: reduce) {
  .panel-dialog, .panel-dialog::backdrop, .panel-popover { transition-duration: 0.01ms !important; }
}
```

```js
export function mountPanelDialog(openBtn, dialog, closeBtn) {
  if (!dialog) return () => {};
  const ac = new AbortController();
  openBtn?.addEventListener('click', () => { if (!dialog.open) dialog.showModal(); }, { signal: ac.signal });
  closeBtn?.addEventListener('click', () => { if (dialog.open) dialog.close(); }, { signal: ac.signal });
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog && dialog.open) dialog.close();
  }, { signal: ac.signal });
  return () => ac.abort();
}
```

8. **Accessibility & Reduced-Motion Behaviour:** `showModal()` automatically manages focus trapping, `Escape` closing, `inert` background behavior, and focus restoration to the opener button on close. Under `@supports not (transition-behavior: allow-discrete)`, the dialog degrades gracefully to an instant accessible open/close without broken invisibility.
9. **Performance Considerations:** `overlay allow-discrete` keeps `<dialog>` in the top layer during its exit transition, then cleanly unmounts painting without background opacity filters or blur reflows.
10. **Optional Library Enhancement:** Use **Origin UI** (`MIT`) when complex React focus-scoped multi-step forms or dropdowns need Radix/React Aria primitives, or **Motion Primitives** `morphing-dialog` (`MIT`) when the dialog must physically morph out of a thumbnail card.
