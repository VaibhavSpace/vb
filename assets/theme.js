(() => {
  const root = document.documentElement;
  const toggle = document.querySelector('#theme');
  function updateThemeLabel() {
    const light = root.dataset.theme === 'light';
    toggle.title = light ? 'Switch to dark theme' : 'Switch to light theme';
    toggle.setAttribute('aria-label', 'Switch to ' + (light ? 'dark' : 'light') + ' theme');
    document.querySelector('meta[name="theme-color"]').content = light ? '#e9f4fa' : '#171820';
  }
  toggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
    updateThemeLabel();
  });
  updateThemeLabel();
  // Browser history can restore a page from before the theme changed.
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    try {
      root.dataset.theme = localStorage.getItem('theme') === 'light' ? 'light' : 'dark';
    } catch {}
    updateThemeLabel();
  });
})();
