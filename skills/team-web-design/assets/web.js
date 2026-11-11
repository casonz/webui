/* Appearance preference is shared by the documentation and offline examples. */
(() => {
  const media = matchMedia('(prefers-color-scheme: dark)');
  const valid = ['light', 'dark', 'system'];
  let preference = 'system';
  try { const saved = localStorage.getItem('team-web-appearance'); if (valid.includes(saved)) preference = saved; } catch {}
  function apply() {
    document.documentElement.dataset.theme = preference === 'system' ? (media.matches ? 'dark' : 'light') : preference;
    document.querySelectorAll('[data-appearance-value]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.appearanceValue === preference)));
    document.dispatchEvent(new Event('team-theme-change'));
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-appearance-value]');
    if (!button || !valid.includes(button.dataset.appearanceValue)) return;
    preference = button.dataset.appearanceValue;
    try { localStorage.setItem('team-web-appearance', preference); } catch {}
    apply();
  });
  media.addEventListener('change', () => { if (preference === 'system') apply(); });
  addEventListener('storage', event => { if (event.key === 'team-web-appearance') { preference = valid.includes(event.newValue) ? event.newValue : 'system'; apply(); } });
  apply();
})();
/* Native HTML only. Native dialog handles focus trapping and Escape. */
(() => {
  const openers = new WeakMap();
  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-dialog-open]');
    if (trigger) {
      const dialog = document.getElementById(trigger.dataset.dialogOpen);
      if (dialog instanceof HTMLDialogElement && !dialog.open) {
        openers.set(dialog, trigger);
        dialog.showModal();
      }
    }
    const closer = event.target.closest('[data-dialog-close]');
    if (closer) closer.closest('dialog')?.close();
  });
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.addEventListener('close', () => openers.get(dialog)?.focus());
  });
})();
