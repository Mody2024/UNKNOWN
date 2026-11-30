// Persistent game state. IndexedDB first, localStorage fallback.
const DB_NAME = 'unknown-game';
const DB_VERSION = 1;
const SAVE_KEY = 'slot-1';

const DEFAULT_SETTINGS = () => ({
  master: 0.8,
  music: 0.5,
  sfx: 0.85,
  ambience: 0.65,
  captions: true,
  textScale: 1,
  reducedMotion: false,
  highContrast: false,
  colorblind: false,
  streamMode: false,
  cleanUI: false,
  hints: 'normal', // normal | gentle | off
  glitches: true,
});

const DEFAULT_META = () => ({
  endings: [],
  chaptersDone: [],
  installations: 0,
  lastPlayed: 0,
  totalPlayMs: 0,
  introSeen: false,
  secrets: [],
});

export const defaultState = (config = {}) => ({
  version: 1,
  createdAt: Date.now(),
  updatedAt: Date.now(),
  mode: config.mode || 'coop',
  playerCount: config.playerCount || 1,
  characters: config.characters || ['adam'],
  stage: 'arrival',
  flags: {},
  found: [],
  facts: [],
  puzzles: {},
  journal: [],
  inventory: [],
  fourthWall: { glitches: 0, ghost: 0, phoneAddressed: false, tvMenu: false, chairSeen: false },
  stats: { startedAt: Date.now(), playMs: 0, hintsUsed: 0, wrong: 0, inspected: 0 },
  endings: [],
  markers: {},
  chapterStartedAt: 0,
  position: 'room',
  seed: Math.floor(Math.random() * 1e9),
});

function openDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('no-idb'));
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('saves')) db.createObjectStore('saves');
      if (!db.objectStoreNames.contains('meta')) db.createObjectStore('meta');
      if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings');
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('blocked'));
  });
}

class Store {
  constructor() {
    this.db = null;
    this.backend = 'idb';
    this.state = null;
    this.settings = DEFAULT_SETTINGS();
    this.meta = DEFAULT_META();
    this.listeners = new Set();
    this._saveTimer = null;
    this._pending = false;
    this.lastSaved = 0;
    this.offline = typeof navigator !== 'undefined' ? !navigator.onLine : false;
  }

  async init() {
    try {
      this.db = await openDB();
      this.backend = 'idb';
      const [state, settings, meta] = await Promise.all([
        this._idbGet('saves', SAVE_KEY),
        this._idbGet('settings', 'settings'),
        this._idbGet('meta', 'meta'),
      ]);
      this.state = state ? migrate(state) : null;
      this.settings = Object.assign(DEFAULT_SETTINGS(), settings || {});
      this.meta = Object.assign(DEFAULT_META(), meta || {});
    } catch (err) {
      console.warn('[store] IndexedDB unavailable, falling back to localStorage', err);
      this.backend = 'local';
      try {
        const s = JSON.parse(localStorage.getItem('unknown.save') || 'null');
        this.state = s ? migrate(s) : null;
        this.settings = Object.assign(DEFAULT_SETTINGS(), JSON.parse(localStorage.getItem('unknown.settings') || '{}'));
        this.meta = Object.assign(DEFAULT_META(), JSON.parse(localStorage.getItem('unknown.meta') || '{}'));
      } catch (e) { /* storage fully blocked: run in-memory */ this.backend = 'memory'; }
    }
    this.meta.lastPlayed = Date.now();
    return this;
  }

  /* --- low level --- */
  _idbGet(store, key) {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(store, 'readonly');
      const req = tx.objectStore(store).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => reject(req.error);
    });
  }
  _idbPut(store, key, value) {
    return new Promise((resolve, reject) => {
      const tx = this.db.transaction(store, 'readwrite');
      tx.objectStore(store).put(value, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    });
  }
  async _write(store, key, value, lsKey) {
    if (this.backend === 'idb' && this.db) {
      try { await this._idbPut(store, key, value); return; } catch (e) { console.warn('[store] write failed', e); }
    }
    if (this.backend === 'memory') return;
    try { localStorage.setItem(lsKey, JSON.stringify(value)); } catch (e) { /* quota */ }
  }

  /* --- public --- */
  hasSave() { return !!this.state; }

  newGame(config) {
    this.state = defaultState(config);
    this.commit('new-game', true);
    return this.state;
  }

  async wipe() {
    this.state = null;
    this._pending = false;
    clearTimeout(this._saveTimer);
    if (this.backend === 'idb' && this.db) {
      try { await this._idbPut('saves', SAVE_KEY, null); } catch (e) { /* ignore */ }
    }
    try { localStorage.removeItem('unknown.save'); } catch (e) { /* ignore */ }
    this.emit('wiped');
  }

  commit(reason = 'update', immediate = false) {
    if (!this.state) return;
    this.state.updatedAt = Date.now();
    this.emit(reason);
    this._pending = true;
    if (immediate) return this.flush();
    clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => this.flush(), 350);
  }

  async flush() {
    if (!this.state) return;
    clearTimeout(this._saveTimer);
    const snapshot = this.state;
    this._pending = false;
    this.lastSaved = Date.now();
    await this._write('saves', SAVE_KEY, snapshot, 'unknown.save');
    this.emit('saved');
  }

  async saveSettings(patch = {}) {
    Object.assign(this.settings, patch);
    this.applySettings();
    await this._write('settings', 'settings', this.settings, 'unknown.settings');
    this.emit('settings');
  }

  async saveMeta() {
    this.meta.lastPlayed = Date.now();
    await this._write('meta', 'meta', this.meta, 'unknown.meta');
  }

  applySettings() {
    const s = this.settings;
    const root = document.documentElement;
    root.style.setProperty('--fs', String(s.textScale));
    document.body.classList.toggle('reduced-motion', !!s.reducedMotion);
    document.body.classList.toggle('high-contrast', !!s.highContrast);
    document.body.classList.toggle('stream-mode', !!s.streamMode);
    document.body.classList.toggle('clean-ui', !!s.cleanUI);
  }

  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(type, detail) { for (const fn of this.listeners) { try { fn(type, detail, this.state); } catch (e) { console.error(e); } } }
}

function migrate(state) {
  if (!state || typeof state !== 'object') return null;
  const base = defaultState({ mode: state.mode, playerCount: state.playerCount, characters: state.characters });
  const merged = Object.assign(base, state);
  merged.fourthWall = Object.assign(base.fourthWall, state.fourthWall || {});
  merged.stats = Object.assign(base.stats, state.stats || {});
  merged.puzzles = state.puzzles || {};
  merged.found = state.found || [];
  merged.facts = state.facts || [];
  merged.journal = state.journal || [];
  merged.inventory = state.inventory || [];
  merged.endings = state.endings || [];
  merged.flags = state.flags || {};
  merged.version = 1;
  return merged;
}

export const store = new Store();
export { DEFAULT_SETTINGS, DEFAULT_META };
