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

// Each preview uses an explicit foreground/background pair, including in dark mode.
const colorGroups = [
  ['中性色', [['canvas','ink','画布'],['surface','ink','内容面'],['surface-soft','ink','控件底色'],['surface','muted','次要文字'],['surface','faint','说明文字'],['strong','on-strong','反色强调'],['disabled-bg','disabled-ink','禁用']]],
  ['主色与交互', [['action','on-action','品牌与主操作 · 100%'],['action-hover','on-action','悬停 · 85%'],['action-pressed','on-action','按下 · 70%'],['brand-soft','on-brand-soft','选中与浅底 · 12%'],['surface','link','链接'],['surface','link-hover','链接悬停'],['focus','on-focus','非编辑控件焦点 / 输入标签焦点']]],
  ['状态色', [['info-soft','info','信息'],['success-soft','success','成功'],['warning-soft','warning','警告'],['danger-soft','danger','错误'],['danger','on-danger','危险操作']]],
  ['延展色', [['highlight-soft','on-highlight-soft','浅紫 · 按需使用']]]
];
function colorContrast(background, foreground, canvas) {
  const parse = color => color.startsWith('#')
    ? [...color.slice(1).match(/../g).map(v => parseInt(v,16)), 1]
    : color.match(/[\d.]+/g).map(Number);
  const composite = (fg,bg) => fg.slice(0,3).map((v,i) => v * fg[3] + bg[i] * (1-fg[3]));
  const luminance = rgb => {
    const channels = rgb.map(v => v / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
  };
  const bg = composite(parse(background), parse(canvas));
  const values = [luminance(bg), luminance(composite(parse(foreground),bg))].sort((x,y) => x-y);
  return (values[1] + .05) / (values[0] + .05);
}
function renderPalette() {
  const style = getComputedStyle(document.documentElement);
  const value = token => style.getPropertyValue(`--${token}`).trim();
  document.getElementById('palette-grid').replaceChildren(...colorGroups.map(([title, pairs]) => {
    const section = document.createElement('section'); section.className = 'palette-group';
    const heading = document.createElement('h3'); heading.textContent = title;
    const grid = document.createElement('div'); grid.className = 'palette-grid';
    grid.append(...pairs.map(([background, foreground, label]) => {
      const button = document.createElement('button'); button.className = 'palette-card'; button.type = 'button';
      button.setAttribute('aria-label', `复制 ${label} 背景与文字配色`);
      const swatch = document.createElement('span'); swatch.className = 'palette-color';
      swatch.style.background = `var(--${background})`; swatch.style.color = `var(--${foreground})`;
      swatch.textContent = label;
      const meta = document.createElement('span'); meta.className = 'palette-meta';
      const code = document.createElement('code'); code.textContent = `${value(background).toUpperCase()} / ${value(foreground).toUpperCase()}`;
      const ratio = document.createElement('span'); ratio.textContent = `文字对比度 ${colorContrast(value(background),value(foreground),value('canvas')).toFixed(2)}:1`;
      const variable = document.createElement('span'); variable.className = 'palette-token'; variable.textContent = `--${background} / --${foreground}`;
      meta.append(code,ratio); button.append(swatch,meta,variable);
      button.addEventListener('click', () => copy(`background: var(--${background});\ncolor: var(--${foreground});`));
      return button;
    }));
    section.append(heading,grid); return section;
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

// Capture canonical markup before users change validation or dialog state.
const snippets = Object.fromEntries([...document.querySelectorAll('.component-panel')].map(panel => [panel.id, panel.innerHTML.trim()]));
document.getElementById('copy-component').addEventListener('click', () => {
  const selected = document.querySelector('[data-tab-group="components"][aria-selected="true"]');
  copy('<!-- 加载 tokens.css、web.css 与 web.js；重复使用时同步修改 ID 及其引用。 -->\n'+snippets[selected.getAttribute('aria-controls')]);
});
document.querySelectorAll('[data-copy-source]').forEach(button => button.addEventListener('click', () => copy(document.getElementById(button.dataset.copySource).textContent.trim())));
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
