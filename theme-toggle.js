/* Shared across all pages. No framework, no external libraries. */
(() => {
  'use strict';
  const KEY = 'tia-site-theme';
  const root = document.documentElement;
  const nav = document.querySelector('.site-header .site-nav');
  if (!nav) return;
  const getDark = () => root.dataset.theme === 'dark';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'site-theme-toggle';
  const sun = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>';
  const moon = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 14.4A9 9 0 0 1 9.6 3.2 9 9 0 1 0 20.8 14.4Z"/></svg>';
  function update() {
    const dark = getDark();
    button.innerHTML = dark ? sun : moon;
    button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    button.title = dark ? 'Light mode' : 'Dark mode';
    button.setAttribute('aria-pressed', String(dark));
    root.style.colorScheme = dark ? 'dark' : 'light';
  }
  button.addEventListener('click', () => {
    const next = getDark() ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem(KEY, next); } catch (_) { /* private browsing */ }
    update();
    window.dispatchEvent(new CustomEvent('tia-theme-change', {detail:{theme:next}}));
  });
  nav.appendChild(button);
  update();
})();
