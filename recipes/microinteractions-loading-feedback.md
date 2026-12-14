# Recipe 12 — Stateful Micro-Interactions, Press Detent & Honest Progress Feedback

Covers: **Micro-interactions and state feedback** and **Loading and progress feedback**.

1. **Purpose & Intended Experience:** Deliver crisp confirmation on actions (save, copy, submit) without button width jumping when text switches to a loading indicator, plus honest determinate/indeterminate progress UI.
2. **When to Use:** Async form submit buttons, copy-to-clipboard toggles, numeric counters, indeterminate/determinate file uploads.
3. **When NOT to Use:** Decorative infinite shimmer placeholders left spinning >5s when actual error/timeout states should be shown, or rubbery bounce on utilitarian checkboxes in dense forms.
4. **Trigger:** Click / `submit` / async promise lifecycle.
5. **Timing & Easing (With Reasoning):** Tactile press detent `90ms ease` (`scale(0.98)`); state crossfade `160ms cubic-bezier(0.2, 0, 0, 1)`. Buttons must preserve their resting inline bounding box width while transitioning from `"Save"` to `"Saving..."` so adjacent controls never shift horizontally.
6. **Framework Compatibility:** Pure CSS + HTML `<progress>` + tiny WAAPI/vanilla JS — works everywhere (Vanilla, Astro, Vue, Svelte, React).
7. **Working Minimal Implementations (Zero External Dependencies):**

```html
<button type="button" class="async-btn" data-state="idle">
  <span class="btn-label" aria-hidden="false">Save changes</span>
  <span class="btn-spinner" aria-hidden="true"></span>
  <span class="btn-done" aria-hidden="true">Saved</span>
  <span class="btn-error" aria-hidden="true">Retry</span>
</button>
<span class="sr-only" id="save-status" aria-live="polite"></span>
<progress class="honest-meter" max="100" value="42">42%</progress>
```

```css
/* Stacked CSS Grid locks button dimensions across all 3 states = 0 layout shift! */
.async-btn {
  display: inline-grid;
  place-items: center;
  grid-template-areas: "slot";
  min-height: 44px;
  padding-inline: 1.1rem;
  transition: transform 90ms ease, background-color 160ms ease;
}
.async-btn:active:not(:disabled) { transform: scale(0.98); }
.async-btn > * {
  grid-area: slot;
  transition: opacity 160ms cubic-bezier(0.2, 0, 0, 1), transform 160ms cubic-bezier(0.2, 0, 0, 1);
}
.async-btn[data-state="idle"]    .btn-label   { opacity: 1; }
.async-btn[data-state="idle"]    .btn-spinner,
.async-btn[data-state="idle"]    .btn-done,
.async-btn[data-state="idle"]    .btn-error   { opacity: 0; pointer-events: none; }
.async-btn[data-state="loading"] .btn-label,
.async-btn[data-state="loading"] .btn-done,
.async-btn[data-state="loading"] .btn-error   { opacity: 0; }
.async-btn[data-state="loading"] .btn-spinner { opacity: 1; }
.async-btn[data-state="done"]    .btn-label,
.async-btn[data-state="done"]    .btn-spinner,
.async-btn[data-state="done"]    .btn-error   { opacity: 0; }
.async-btn[data-state="done"]    .btn-done    { opacity: 1; }
.async-btn[data-state="error"]   .btn-label,
.async-btn[data-state="error"]   .btn-spinner,
.async-btn[data-state="error"]   .btn-done    { opacity: 0; }
.async-btn[data-state="error"]   .btn-error   { opacity: 1; }

.sr-only {
  position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0;
}
.btn-spinner {
  width: 16px; height: 16px; border-radius: 50%;
  border: 2px solid currentColor; border-top-color: transparent;
  animation: spin 700ms linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .async-btn:active { transform: none; }
  .btn-spinner { animation-duration: 1.8s; } /* Slower gentle indicator rather than invisible load */
}
```

```js
const syncAria = (btn, state) => {
  btn.querySelector('.btn-label')?.setAttribute('aria-hidden', String(state !== 'idle'));
  btn.querySelector('.btn-done')?.setAttribute('aria-hidden', String(state !== 'done'));
  btn.querySelector('.btn-error')?.setAttribute('aria-hidden', String(state !== 'error'));
};

export async function runAsyncAction(btn, asyncTask, statusEl = null, resetDelayMs = 1600) {
  if (!btn || btn.getAttribute('aria-busy') === 'true') return;
  let timer = 0;
  btn.setAttribute('aria-busy', 'true');
  btn.dataset.state = 'loading';
  syncAria(btn, 'loading');
  if (statusEl) statusEl.textContent = 'Saving changes...';
  try {
    await asyncTask();
    btn.dataset.state = 'done';
    syncAria(btn, 'done');
    if (statusEl) statusEl.textContent = 'Saved.';
    timer = setTimeout(() => {
      btn.dataset.state = 'idle';
      syncAria(btn, 'idle');
    }, resetDelayMs);
  } catch (err) {
    btn.dataset.state = 'error';
    syncAria(btn, 'error');
    if (statusEl) statusEl.textContent = 'Save failed. Activate Retry to try again.';
    throw err;
  } finally {
    btn.removeAttribute('aria-busy');
  }
  return () => clearTimeout(timer);
}
```

8. **Accessibility & Reduced-Motion Behaviour:** Using `aria-busy="true"` during async pending avoids ripping keyboard focus away from the button (unlike immediate `disabled`); grid-area stacking guarantees `min-height: 44px` and zero layout jump. Under reduced motion, `spin` slows calmly rather than stopping invisibly so loading state remains perceptible. Avoid frequent `aria-live` announcements on high-frequency `<progress>` updates (`>= 1s` throttle if announced as status text).
9. **Performance Considerations:** Zero layout shift (`CLS = 0`) because width is reserved by the widest grid slot (`grid-area: slot`). Only `opacity` and `transform` animate.
10. **Optional Library Enhancement:** Use **Motion Primitives** `sliding-number` (`MIT`) or **AutoAnimate** (`MIT`) only for complex React spring metric transitions (`tabular-nums` CSS required on all animating digits!).
