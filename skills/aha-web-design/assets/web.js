/* Appearance preference is shared by the documentation and offline examples. */
(() => {
  const media = matchMedia('(prefers-color-scheme: dark)');
  const valid = ['light', 'dark', 'system'];
  let preference = 'system';
  try { const saved = localStorage.getItem('aha-web-appearance'); if (valid.includes(saved)) preference = saved; } catch {}
  function apply() {
    document.documentElement.dataset.theme = preference === 'system' ? (media.matches ? 'dark' : 'light') : preference;
    document.querySelectorAll('[data-appearance-value]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.appearanceValue === preference)));
    document.querySelectorAll('[data-appearance-toggle]').forEach(button => {
      const dark = document.documentElement.dataset.theme === 'dark';
      button.setAttribute('aria-checked', String(dark));
      button.title = dark ? '切换到浅色模式' : '切换到深色模式';
    });
    document.dispatchEvent(new Event('aha-theme-change'));
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-appearance-value], [data-appearance-toggle]');
    if (!button) return;
    const next = button.hasAttribute('data-appearance-toggle')
      ? (document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')
      : button.dataset.appearanceValue;
    if (!valid.includes(next)) return;
    preference = next;
    try { localStorage.setItem('aha-web-appearance', preference); } catch {}
    apply();
  });
  media.addEventListener('change', () => { if (preference === 'system') apply(); });
  addEventListener('storage', event => { if (event.key === 'aha-web-appearance') { preference = valid.includes(event.newValue) ? event.newValue : 'system'; apply(); } });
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

/* Self-contained demo behavior shared by previews and copied examples. */
(() => {
  document.querySelectorAll('[data-demo-form]').forEach(form => {
    const input = form.querySelector('input[required]');
    const error = form.querySelector('.field-error');
    const result = form.querySelector('[role="status"]');
    const clear = () => { error.hidden = true; input.removeAttribute('aria-invalid'); result.textContent = ''; };
    input.addEventListener('input', clear);
    form.addEventListener('reset', clear);
    form.addEventListener('submit', event => {
      event.preventDefault(); clear();
      if (!input.value.trim()) { error.hidden = false; input.setAttribute('aria-invalid', 'true'); input.focus(); }
      else result.textContent = '输入有效。此演示不会保存数据。';
    });
  });
  document.querySelectorAll('[data-demo-notice]').forEach(button => button.addEventListener('click', () => {
    const status = document.querySelector('[data-demo-action-status]');
    if (status) { status.textContent = button.dataset.demoNotice; status.hidden = false; }
  }));
})();
