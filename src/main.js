import './styles.css';
import { store } from './core/store.js';
import { audio } from './core/audio.js';
import { h, toast, modal } from './ui/dom.js';
import { createTitleScreen } from './ui/screens/title.js';
import { createSetupScreen } from './ui/screens/setup.js';
import { createChaptersScreen } from './ui/screens/chapters.js';
import { createCreditsScreen } from './ui/screens/credits.js';
import { createEndingScreen } from './ui/screens/ending.js';
import { GameScreen } from './ui/game.js';

const app = document.getElementById('app');
let current = null;
let currentName = '';

const factories = {
  title: (ctx) => createTitleScreen(ctx),
  setup: (ctx) => createSetupScreen(ctx),
  chapters: (ctx) => createChaptersScreen(ctx),
  credits: (ctx) => createCreditsScreen(ctx),
  ending: (ctx) => createEndingScreen(ctx),
  game: (ctx) => new GameScreen(ctx),
};

function navigate(name, params = {}) {
  if (name === 'game' && !store.state) name = 'setup';
  if (current && current.destroy) {
    try { current.destroy(); } catch (e) { console.error(e); }
  }
  current = null;
  app.textContent = '';
  const factory = factories[name] || factories.title;
  const screen = factory({ store, navigate, params });
  app.appendChild(screen.el);
  if (screen.mount) screen.mount(app);
  current = screen;
  currentName = name;
  document.title = name === 'game'
    ? 'UNKNOWN — Apartment 4B'
    : 'UNKNOWN — Chapter 01: Somebody Is Still Here';
}

window.__UNKNOWN__ = { store, audio, navigate, get screen() { return currentName; } };

/* ---------------- boot ---------------- */
function setProgress(p, text) {
  const bar = document.getElementById('bootbar');
  const hint = document.getElementById('boothint');
  if (bar) bar.style.width = p + '%';
  if (hint && text) hint.textContent = text;
}

async function boot() {
  setProgress(12, 'Opening the room');
  await store.init();
  store.applySettings();
  audio.setVolumes({
    master: store.settings.master, music: store.settings.music,
    sfx: store.settings.sfx, ambience: store.settings.ambience,
  });
  setProgress(48, 'Warming the lamp');
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  setProgress(76, 'Checking the chairs');
  await new Promise((r) => setTimeout(r, 120));
  setProgress(100, 'Ready');
  navigate('title');
  const bootEl = document.getElementById('boot');
  if (bootEl) {
    setTimeout(() => {
      bootEl.classList.add('gone');
      setTimeout(() => bootEl.remove(), 700);
    }, 260);
  }
  setupAudioUnlock();
  setupPWA();
  setupConnectivity();
  setupKeyboard();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) store.flush();
  });
  window.addEventListener('pagehide', () => store.flush());
}

/* ---------------- audio unlock ---------------- */
function setupAudioUnlock() {
  const unlock = async () => {
    const ok = await audio.unlock();
    if (ok) {
      audio.setVolumes({
        master: store.settings.master, music: store.settings.music,
        sfx: store.settings.sfx, ambience: store.settings.ambience,
      });
      if (currentName !== 'game') audio.startMusic();
      ['pointerdown', 'keydown', 'touchstart'].forEach((e) => window.removeEventListener(e, unlock));
    }
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach((e) => window.addEventListener(e, unlock, { passive: true }));
}

/* ---------------- PWA ---------------- */
function setupPWA() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    window.__installPrompt = e;
  });
  window.addEventListener('appinstalled', () => {
    toast('UNKNOWN installed. It works without a connection now.', 'amber', 4000);
    store.meta.installations = (store.meta.installations || 0) + 1;
    store.saveMeta();
  });
  if (!('serviceWorker' in navigator)) return;
  if (!import.meta.env.PROD) return;
  const register = async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });
      if (reg.waiting) offerUpdate(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(nw);
        });
      });
      // A first install claims the page without needing a reload; only an
      // update should refresh, so the player is never interrupted on arrival.
      const hadController = !!navigator.serviceWorker.controller;
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (refreshing || !hadController) return;
        refreshing = true;
        window.location.reload();
      });
    } catch (err) {
      console.warn('Service worker registration failed', err);
    }
  };
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}

function offerUpdate(worker) {
  if (window.__updateOffered) return;
  window.__updateOffered = true;
  const m = modal({
    title: 'A new version is ready', kicker: 'Safe update',
    body: h('div', { class: 'serif-body' },
      h('p', {}, 'The room has been redecorated. Your save will be kept. Reload when you are ready — not in the middle of a puzzle.'),
      h('p', { class: 'tiny muted' }, 'Your progress is stored on this device and is not affected by updates.')
    ),
    actions: [
      { label: 'Later', kind: 'ghost', onClick: () => { window.__updateOffered = false; } },
      { label: 'Reload now', kind: 'primary', onClick: () => { worker.postMessage({ type: 'SKIP_WAITING' }); } },
    ],
    dismissable: false,
  });
  return m;
}

/* ---------------- connectivity ---------------- */
function setupConnectivity() {
  window.addEventListener('offline', () => toast('Offline. The room is still open.', '', 3200));
  window.addEventListener('online', () => toast('Back online. Not that the game needs it.', '', 2600));
}

/* ---------------- keyboard ---------------- */
function setupKeyboard() {
  document.addEventListener('keydown', (e) => {
    if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (document.querySelector('.overlay')) return;
    const k = e.key.toLowerCase();
    if (k === 'escape') {
      const close = document.querySelector('.closeup .closeup-bar .btn.icon');
      if (close) { e.preventDefault(); close.click(); }
      return;
    }
    if (currentName !== 'game') return;
    const dock = document.querySelector('.hud-dock');
    if (!dock) return;
    const map = { j: 0, b: 1, i: 2, h: 3, p: 4, m: 4 };
    if (k in map) {
      const btn = dock.querySelectorAll('.dock-btn')[map[k]];
      if (btn) { e.preventDefault(); btn.click(); }
    }
  });
}

boot();
