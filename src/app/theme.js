import { app } from './state.js';
import { LS } from '../utils/storage.js';

export const THEMES = ['dark', 'light'];
export const THEME_LABELS = { dark: ['Dark', '深色'], light: ['Light', '浅色'] };

function reflect(button) {
  const dark = app.theme === 'dark';
  const label = button.lang === 'zh'
    ? (dark ? '切换到浅色模式' : '切换到深色模式')
    : (dark ? 'Switch to light mode' : 'Switch to dark mode');
  button.title = label;
  button.setAttribute('aria-label', label);
  button.querySelector('path').setAttribute('d', dark
    ? 'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2'
    : 'M21 15A9.5 9.5 0 0 1 9 3a9.5 9.5 0 0 0 12 12Z');
}

// Update in place so open research, the camera and dispatch inputs survive a switch.
export function applyTheme() {
  const root = document.documentElement;
  // The atlas is a night scene. Keep the saved reading theme for every other route.
  root.dataset.theme = root.hasAttribute('data-atlas') ? 'dark' : app.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', root.dataset.theme === 'dark' ? '#060c14' : '#f3f6f9');
  document.querySelectorAll('.appearance-switch').forEach(reflect);
}

export function cycleTheme() {
  app.theme = app.theme === 'dark' ? 'light' : 'dark';
  LS.set('hub_theme', app.theme);
  applyTheme();
}

export function themeButton(lang) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'appearance-switch';
  button.lang = lang;
  const ns = 'http://www.w3.org/2000/svg';
  const icon = document.createElementNS(ns, 'svg');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  icon.append(document.createElementNS(ns, 'path'));
  button.append(icon);
  button.addEventListener('click', cycleTheme);
  reflect(button);
  return button;
}

// Same-origin simulator windows and open tabs share the reader's preference.
globalThis.addEventListener?.('storage', event => {
  if (event.key !== 'hub_theme' && event.key !== null) return;
  app.theme = event.newValue === 'light' ? 'light' : 'dark';
  applyTheme();
});
