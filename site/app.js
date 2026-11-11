let toastTimer;
const toast = message => {
  const element = document.getElementById('toast');
  clearTimeout(toastTimer);
  element.textContent = message;
  element.hidden = false;
  toastTimer = setTimeout(() => { element.hidden = true; }, 2600);
};
const copy = async value => {
  try {
    await navigator.clipboard.writeText(value);
    toast('已复制');
  } catch {
    const dialog = document.getElementById('copy-dialog');
    const input = document.getElementById('copy-fallback');
    input.value = value;
    dialog.showModal();
    input.focus();
    input.select();
  }
};

let paletteMode = 'spectrum';
document.querySelectorAll('[data-palette-mode]').forEach(button => button.addEventListener('click', () => { paletteMode = button.dataset.paletteMode; document.querySelectorAll('[data-palette-mode]').forEach(item => item.setAttribute('aria-pressed', String(item === button))); renderPalette(); }));
function renderPalette() {
  const style = getComputedStyle(document.documentElement);
  const colors = paletteMode === 'spectrum' ? [['color-cyan-200','浅青 200'],['color-cyan-300','浅青 300'],['color-cyan-500','浅青 500 · 品牌色'],['color-cyan-700','浅青 700'],['color-cyan-800','浅青 800'],['color-cyan-900','浅青 900'],['color-grey-50','灰 50'],['color-grey-200','灰 200'],['color-grey-400','灰 400'],['color-grey-600','灰 600'],['color-grey-800','灰 800'],['color-grey-900','灰 900']] : [['canvas','画布'],['surface','内容面'],['surface-soft','弱色面'],['ink','正文'],['muted','次要文字'],['line','分隔线'],['tint','中性强调面'],['accent','品牌强调'],['strong','反色强调'],['info-soft','信息背景'],['success-soft','成功背景'],['warning-soft','警告背景'],['danger-soft','错误背景']];
  document.getElementById('palette-grid').replaceChildren(...colors.map(([token, label]) => {
    const button = document.createElement('button');
    button.className = 'palette-card'; button.type = 'button';
    const color = style.getPropertyValue(`--${token}`).trim();
    button.setAttribute('aria-label', `复制 ${label} 变量 --${token}`);
    const swatch = document.createElement('span'); swatch.className = 'palette-color'; swatch.style.background = `var(--${token})`;
    const meta = document.createElement('span'); meta.className = 'palette-meta';
    const name = document.createElement('span'); name.textContent = label;
    const code = document.createElement('code'); code.textContent = color.toUpperCase();
    const variable = document.createElement('span'); variable.className = 'palette-token'; variable.textContent = `--${token}`;
    meta.append(name,code); button.append(swatch,meta,variable);
    button.addEventListener('click', () => copy(`var(--${token})`));
    return button;
  }));
}
document.addEventListener('team-theme-change', renderPalette);
renderPalette();

const spacingStyle = getComputedStyle(document.documentElement);
for (const key of [5,10,15,20,25,40,60,80]) {
  const value = spacingStyle.getPropertyValue(`--space-${key}`).trim();
  const row = document.createElement('div'); row.className = 'spacing-item';
  const label = document.createElement('span'); label.textContent = parseInt(value,10);
  const bar = document.createElement('i'); bar.style.width = `calc(var(--space-${key}) * 2.5)`; bar.setAttribute('aria-hidden','true');
  row.append(label,bar); document.getElementById('spacing-scale').append(row);
}

const captions = {'button-panel':'主按钮、次按钮、轻量按钮与禁用状态。','form-panel':'标签、输入、校验与重置。','table-panel':'名称、分类与状态。'};
const selectTab = tab => {
  const group = document.querySelectorAll(`[data-tab-group="${tab.dataset.tabGroup}"]`);
  group.forEach(item => {
    const selected = item === tab;
    item.setAttribute('aria-selected',String(selected)); item.tabIndex = selected ? 0 : -1;
    document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
  });
  if (tab.dataset.tabGroup === 'components') document.getElementById('component-caption').textContent = captions[tab.getAttribute('aria-controls')];
};
document.querySelectorAll('[role="tablist"]').forEach(list => {
  list.addEventListener('click', event => { const tab = event.target.closest('[role="tab"]'); if (tab) selectTab(tab); });
  list.addEventListener('keydown', event => {
    const tab = event.target.closest('[role="tab"]'); if (!tab) return;
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const vertical = list.getAttribute('aria-orientation') === 'vertical';
    const next = vertical ? 'ArrowDown' : 'ArrowRight'; const prev = vertical ? 'ArrowUp' : 'ArrowLeft';
    if (![next,prev,'Home','End'].includes(event.key)) return;
    event.preventDefault();
    const index = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length-1 : (tabs.indexOf(tab)+(event.key===next?1:-1)+tabs.length)%tabs.length;
    selectTab(tabs[index]); tabs[index].focus();
  });
});

const snippets = {
  'button-panel': '<div class="cluster">\n  <button class="btn" type="submit">保存修改</button>\n  <button class="btn secondary" type="button">取消</button>\n</div>',
  'form-panel': '<div class="field">\n  <label for="project-name">项目名称</label>\n  <input class="input" id="project-name" name="name" required aria-describedby="project-hint">\n  <span id="project-hint" class="muted small">使用便于团队识别的名称。</span>\n</div>',
  'table-panel': '<div class="table-wrap">\n<table>\n  <caption class="sr-only">项目列表</caption>\n  <thead><tr><th scope="col">名称</th><th scope="col">状态</th></tr></thead>\n  <tbody><tr><td>示例项目</td><td><span class="badge success">已完成</span></td></tr></tbody>\n</table>\n</div>'
};
document.getElementById('copy-component').addEventListener('click', () => {
  const selected = document.querySelector('[data-tab-group="components"][aria-selected="true"]');
  copy('<!-- 需要加载小组规范的 tokens.css 与 web.css -->\n'+snippets[selected.getAttribute('aria-controls')]);
});
document.getElementById('copy-prompt').addEventListener('click', () => copy(document.getElementById('install-prompt').textContent));
document.querySelectorAll('[data-notice]').forEach(button => button.addEventListener('click',()=>toast(button.dataset.notice)));
const form = document.getElementById('sample-form');
const input = document.getElementById('sample-name');
const error = document.getElementById('name-error');
const result = document.getElementById('form-result');
const clearFeedback = () => { error.hidden = true; input.removeAttribute('aria-invalid'); result.textContent = ''; };
input.addEventListener('input',clearFeedback);
form.addEventListener('reset',clearFeedback);
form.addEventListener('submit', event => {
  event.preventDefault(); clearFeedback();
  if (!input.value.trim()) { error.hidden = false; input.setAttribute('aria-invalid','true'); input.focus(); }
  else result.textContent = '输入有效。此演示不会保存数据。';
});
const sections = [...document.querySelectorAll('.docs-content>section[id]')];
const sectionLinks = [...document.querySelectorAll('.section-nav a')];
let scrollFrame = 0;
function updateActiveSection() {
  const threshold = innerWidth <= 760 ? 160 : 140;
  let active = sections[0];
  for (const section of sections) if (section.getBoundingClientRect().top <= threshold) active = section;
  sectionLinks.forEach(link => {
    if (link.hash === '#'+active.id) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
  scrollFrame = 0;
}
function scheduleSectionUpdate() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateActiveSection);
}
addEventListener('scroll',scheduleSectionUpdate,{passive:true});
addEventListener('resize',scheduleSectionUpdate);
updateActiveSection();

let iconSize = '20';
const iconSearch = document.getElementById('icon-search');
function filterIcons() {
  const query = iconSearch.value.trim().toLowerCase();
  let count = 0;
  document.querySelectorAll('.icon-sample').forEach(item => { const visible = item.dataset.iconSize === iconSize && item.dataset.iconName.includes(query); item.hidden = !visible; if (visible) count++; });
  document.getElementById('icon-empty').hidden = count > 0;
}
iconSearch.addEventListener('input', filterIcons);
document.querySelectorAll('[data-icon-size-value]').forEach(button => button.addEventListener('click', () => { iconSize = button.dataset.iconSizeValue; document.querySelectorAll('[data-icon-size-value]').forEach(item => item.setAttribute('aria-pressed', String(item === button))); filterIcons(); }));
document.querySelectorAll('.icon-sample').forEach(button => button.addEventListener('click', () => { const svg = button.querySelector('svg').cloneNode(true); svg.removeAttribute('class'); svg.removeAttribute('aria-hidden'); svg.removeAttribute('focusable'); copy(svg.outerHTML); }));
