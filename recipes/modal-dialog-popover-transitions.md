# Recipe 02 — Top-Layer Modal, Dialog & Popover Transitions

Covers: **Modal and dialog transitions** and non-modal popovers.

1. **Purpose & Intended Experience:** Smoothly open and dismiss modals, drawers, and popovers in the browser's top layer (above arbitrary `z-index` stacking contexts) with genuine entry and exit motion.
2. **When to Use:** Confirmation modals, search/filter sheets, side drawers, image lightboxes, anchored tooltips/menus.
3. **When NOT to Use:** Toast status messages (`aria-live` region instead) or inline disclosure answers (use `<details>` in Recipe 03).
4. **Trigger:** User click / keyboard `Escape` / light-dismiss backdrop click (`closedby="any"` on modal `<dialog>` or native `popover="auto"`).
5. **Timing & Easing (With Reasoning):** Open `260ms cubic-bezier(0.16, 1, 0.3, 1)` (confident deceleration); close `180ms cubic-bezier(0.4, 0, 1, 1)` (~30% faster exit so dismissal feels immediate). Small `scale(0.97) translateY(8px)` entry emphasizes origin without zooming excessively.
6. **Framework Compatibility:** Pure HTML + CSS + minimal JS — works identically in Vanilla, Astro, Vue 3, Svelte 5, and React (or wrapped inside Radix/React Aria portals).
7. **Working Minimal Implementation (Zero External Dependencies):**

```html
<button type="button" id="open-sheet">Open details</button>
<dialog id="detail-dialog" class="panel-dialog" aria-labelledby="dialog-title">
  <h2 id="dialog-title">Specification</h2>
  <p>Rendered in browser top layer with smooth entry and exit.</p>
  <button type="button" id="close-sheet">Close</button>
</dialog>
```

```css
.panel-dialog {
  opacity: 0;
  transform: translate3d(0, 8px, 0) scale(0.97);
  overscroll-behavior: contain;
  transition:
    opacity 180ms cubic-bezier(0.4, 0, 1, 1),
    transform 180ms cubic-bezier(0.4, 0, 1, 1),
    display 180ms allow-discrete,
    overlay 180ms allow-discrete;
}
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
    background-color 220ms ease,
    display 220ms allow-discrete,
    overlay 220ms allow-discrete;
}
.panel-dialog[open]::backdrop { background: rgb(0 0 0 / 0.45); }
@starting-style { .panel-dialog[open]::backdrop { background: rgb(0 0 0 / 0); } }

@media (prefers-reduced-motion: reduce) {
  .panel-dialog, .panel-dialog::backdrop { transition-duration: 0.01ms !important; }
}
```

```js
const dialog = document.getElementById('detail-dialog');
document.getElementById('open-sheet')?.addEventListener('click', () => dialog?.showModal());
document.getElementById('close-sheet')?.addEventListener('click', () => dialog?.close());
dialog?.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
```

8. **Accessibility & Reduced-Motion Behaviour:** `showModal()` automatically manages focus trapping, `Escape` closing, `inert` background behavior, and focus restoration to the opener button on close. Under `@supports not (transition-behavior: allow-discrete)`, the dialog degrades gracefully to an instant accessible open/close without broken invisibility.
9. **Performance Considerations:** `overlay allow-discrete` keeps `<dialog>` in the top layer during its exit transition, then cleanly unmounts painting without background opacity filters or blur reflows.
10. **Optional Library Enhancement:** Use **Origin UI** (`MIT`) when complex React focus-scoped multi-step forms or dropdowns need Radix/React Aria primitives, or **Motion Primitives** `morphing-dialog` (`MIT`) when the dialog must physically morph out of a thumbnail card.
