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

document.querySelectorAll('[data-copy-source]').forEach(button => button.addEventListener('click', () => copy(document.getElementById(button.dataset.copySource).textContent.trim())));
const promptText = document.getElementById('direct-prompt');
if (promptText) {
  const url = new URL('./', location.href);
  promptText.textContent = `本次任务请使用「${promptText.dataset.name}」设计规范（${url}）。先读取 ${url}ai-guide.md，再按说明获取规则和示例。保留我提供的内容，不安装 Skill。无法访问时请明确告知。`;
}

const query = document.getElementById('query');
if (query) {
  const legacy = ['foundations','gradients','typography','spacing','icons','components','examples','use'];
  if (legacy.includes(location.hash.slice(1))) {
    location.replace('./specs/aha-web-design/' + location.hash);
  }
  const filters = [...document.querySelectorAll('[data-type]')];
  const cards = [...document.querySelectorAll('[data-types]')];
  const params = new URLSearchParams(location.search);
  let type = filters.find(button => button.dataset.type === params.get('type'))?.dataset.type || '';
  query.value = params.get('q') || '';
  function update() {
    const search = query.value.trim().toLowerCase();
    let count = 0;
    for (const button of filters) button.setAttribute('aria-pressed', button.dataset.type === type);
    for (const card of cards) {
      card.hidden = (type && !card.dataset.types.split(' ').includes(type)) ||
        ![card.textContent,card.dataset.search].join(' ').toLowerCase().includes(search);
      if (!card.hidden) count++;
    }
    document.getElementById('count').textContent = `找到 ${count} 套规范`;
    document.getElementById('empty').hidden = count !== 0;
    const url = new URL(location.href);
    for (const [key,value] of [['type',type],['q',search]]) {
      if (value) url.searchParams.set(key,value);
      else url.searchParams.delete(key);
    }
    history.replaceState(null,'',url);
  }
  filters.forEach(button => button.onclick = () => { type = button.dataset.type; update(); });
  query.oninput = update;
  document.getElementById('reset').onclick = () => {
    type = query.value = '';
    update();
    query.focus();
  };
  update();
}
