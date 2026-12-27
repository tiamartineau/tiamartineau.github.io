(() => {
  'use strict';
  const KEY = 'tia-site-theme';
  const body = document.body;
  const root = document.documentElement;
  const storage = {
    get() { try { return localStorage.getItem(KEY); } catch (_) { return null; } },
    set(value) { try { localStorage.setItem(KEY, value); } catch (_) {} }
  };
  let dark = body.classList.contains('theme-dark');
  const saved = storage.get();
  if (saved === 'dark' || saved === 'light') dark = saved === 'dark';
  else dark = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches;
  const nav = document.querySelector('.site-header .site-nav');
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'theme-toggle';
  function apply(enabled) {
    dark = enabled;
    root.classList.toggle('theme-dark', enabled);
    root.classList.remove('theme-preload-dark');
    body.classList.toggle('theme-dark', enabled);
    btn.textContent = enabled ? '☀' : '☾';
    btn.setAttribute('aria-label', enabled ? 'Switch to light mode' : 'Switch to dark mode');
    btn.setAttribute('title', enabled ? 'Light mode' : 'Dark mode');
    btn.setAttribute('aria-pressed', String(enabled));
  }
  btn.addEventListener('click', () => {
    apply(!dark);
    storage.set(dark ? 'dark' : 'light');
  });
  if (nav) nav.appendChild(btn);
  apply(dark);
})();
