/* One shared preference for the whole website. Light is the default.
   Also clears legacy classes left by the earlier homepage-only theme code. */
(() => {
  'use strict';
  const KEY = 'tia-site-theme';
  const root = document.documentElement;
  const body = document.body;
  const nav = document.querySelector('.site-header .site-nav');
  if (!nav) return;

  const readSaved = () => {
    try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; }
    catch (_) { return 'light'; }
  };

  // Legacy homepage code may have added these before this script runs.
  // Clear them whenever a theme is applied, otherwise CSS can keep the page dark.
  function applyTheme(theme) {
    root.classList.remove('theme-dark', 'theme-preload-dark');
    body.classList.remove('theme-dark');
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
  }

  // Prevent duplicate toggles if an older copy of the script was loaded.
  const old = nav.querySelectorAll('.site-theme-toggle, .theme-toggle');
  old.forEach(element => element.remove());

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'site-theme-toggle';
  const sun = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>';
  const moon = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 14.4A9 9 0 0 1 9.6 3.2 9 9 0 1 0 20.8 14.4Z"/></svg>';

  function syncButton() {
    const dark = root.dataset.theme === 'dark';
    button.innerHTML = dark ? sun : moon;
    button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    button.title = dark ? 'Light mode' : 'Dark mode';
    button.setAttribute('aria-pressed', String(dark));
  }

  button.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem(KEY, next); } catch (_) {}
    syncButton();
    window.dispatchEvent(new CustomEvent('tia-theme-change', {detail:{theme:next}}));
  });
  nav.appendChild(button);
  applyTheme(readSaved());
  syncButton();

  // Re-sync if the browser restores a page from its back/forward cache.
  window.addEventListener('pageshow', () => {
    applyTheme(readSaved());
    syncButton();
  });
})();
