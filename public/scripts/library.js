(() => {
  const SAVED_KEY = 'gbh:saved:v1';
  const CHECK_KEY = 'gbh:checklist:v1';
  const readJson = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key) ?? '') ?? fallback; } catch { return fallback; }
  };
  const readSaved = () => {
    const value = readJson(SAVED_KEY, []);
    return Array.isArray(value) ? value.filter((item) => item && typeof item.id === 'string' && typeof item.title === 'string' && typeof item.href === 'string' && item.href.startsWith('/')) : [];
  };
  const writeSaved = (items) => localStorage.setItem(SAVED_KEY, JSON.stringify(items));

  const refreshButtons = () => {
    const ids = new Set(readSaved().map((item) => item.id));
    document.querySelectorAll('[data-save-item]').forEach((button) => {
      const saved = ids.has(button.dataset.saveId);
      button.setAttribute('aria-pressed', String(saved));
      button.textContent = saved ? 'সেভ করা' : 'পরে পড়ব';
    });
  };

  document.querySelectorAll('[data-save-item]').forEach((button) => {
    button.addEventListener('click', () => {
      const item = { id: button.dataset.saveId, title: button.dataset.saveTitle, href: button.dataset.saveHref, type: button.dataset.saveType };
      let items = readSaved();
      items = items.some((entry) => entry.id === item.id) ? items.filter((entry) => entry.id !== item.id) : [item, ...items].slice(0, 24);
      writeSaved(items);
      refreshButtons();
      renderSaved();
    });
  });

  const list = document.querySelector('[data-saved-list]');
  const empty = document.querySelector('[data-saved-empty]');
  const count = document.querySelector('[data-saved-count]');
  function renderSaved() {
    if (!list || !empty || !count) return;
    const items = readSaved();
    list.replaceChildren();
    count.textContent = String(items.length);
    empty.hidden = items.length > 0;
    items.forEach((item) => {
      const article = document.createElement('article');
      article.className = 'saved-item';
      const copy = document.createElement('div');
      const type = document.createElement('span');
      type.textContent = item.type || 'সেভ করা';
      const link = document.createElement('a');
      link.href = item.href;
      link.textContent = item.title;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `${item.title} তালিকা থেকে মুছুন`);
      remove.addEventListener('click', () => { writeSaved(readSaved().filter((entry) => entry.id !== item.id)); renderSaved(); refreshButtons(); });
      copy.append(type, link);
      article.append(copy, remove);
      list.append(article);
    });
  }

  const checks = [...document.querySelectorAll('[data-check-id]')];
  const progress = document.querySelector('[data-hub-progress]');
  const progressBar = document.querySelector('[data-hub-progress-bar]');
  const refreshChecks = () => {
    const completed = new Set(readJson(CHECK_KEY, []));
    checks.forEach((input) => { input.checked = completed.has(input.dataset.checkId); });
    const done = checks.filter((input) => input.checked).length;
    if (progress) progress.textContent = `${done} / ${checks.length}`;
    if (progressBar) progressBar.style.width = `${checks.length ? (done / checks.length) * 100 : 0}%`;
  };
  checks.forEach((input) => input.addEventListener('change', () => {
    localStorage.setItem(CHECK_KEY, JSON.stringify(checks.filter((item) => item.checked).map((item) => item.dataset.checkId)));
    refreshChecks();
  }));
  document.querySelector('[data-clear-hub]')?.addEventListener('click', () => {
    if (!window.confirm('এই ডিভাইস থেকে সেভ করা লেখা ও চেকলিস্ট মুছবেন?')) return;
    localStorage.removeItem(SAVED_KEY);
    localStorage.removeItem(CHECK_KEY);
    refreshButtons();
    refreshChecks();
    renderSaved();
  });
  refreshButtons();
  refreshChecks();
  renderSaved();
})();
