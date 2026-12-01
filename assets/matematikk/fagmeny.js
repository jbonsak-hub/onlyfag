(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector('[data-nav-theme]');
  const themeKey = 'onlyfag-math-theme';

  function applyTheme(value) {
    const dark = value === 'dark';
    root.dataset.theme = dark ? 'dark' : 'light';
    if (themeButton) {
      themeButton.textContent = dark ? '☀' : '◐';
      themeButton.title = dark ? 'Lys modus' : 'Mørk modus';
      themeButton.setAttribute('aria-pressed', String(dark));
    }
  }

  let savedTheme;
  try { savedTheme = localStorage.getItem(themeKey); } catch {}
  applyTheme(savedTheme);
  themeButton?.addEventListener('click', () => {
    applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    try { localStorage.setItem(themeKey, root.dataset.theme); } catch {}
  });
  window.addEventListener('storage', event => {
    if (event.key === themeKey || event.key === null) applyTheme(event.newValue);
  });

  const nav = document.querySelector('[data-subject-nav]');
  if (!nav) return;

  const menu = nav.querySelector('[data-menu-trigger]');
  const mobile = matchMedia('(max-width:860px)');
  function setMenu(open) {
    nav.classList.toggle('math-nav-open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('math-nav-open')));
  nav.addEventListener('click', event => {
    if (event.target.closest('a[href]')) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('math-nav-open')) {
      setMenu(false);
      menu.focus();
    }
  });
  document.addEventListener('pointerdown', event => {
    if (!nav.contains(event.target)) setMenu(false);
  });
  nav.addEventListener('focusout', event => {
    if (event.relatedTarget && !nav.contains(event.relatedTarget)) setMenu(false);
  });
  mobile.addEventListener('change', () => setMenu(false));
})();
