import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

// Emits a versioned service worker that precaches every built asset.
function offlinePlugin() {
  return {
    name: 'unknown-offline',
    apply: 'build',
    closeBundle() {
      const dist = path.resolve(path.dirname(new URL(import.meta.url).pathname), 'dist');
      const files = [];
      const walk = (dir) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) walk(full);
          else if (entry.name !== 'sw.js') files.push('/' + path.relative(dist, full).split(path.sep).join('/'));
        }
      };
      walk(dist);
      const precache = files.filter((f) => !f.endsWith('.map'));
      const precacheRel = precache.map((f) => f.replace(/^\//, ''));
      const swTemplate = `/* UNKNOWN service worker - generated build __VERSION__ */
const VERSION = '__VERSION__';
const CACHE = 'unknown-' + VERSION;
// Resolved against the worker's own location so the build also installs when
// it is served from a subdirectory (project pages, /game/, a CDN folder).
const BASE = new URL('./', self.location.href).href;
const ASSETS = ${JSON.stringify(precacheRel, null, 0)};
const PRECACHE = ASSETS.map((u) => new URL(u, BASE).href);
const INDEX = new URL('index.html', BASE).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(PRECACHE.map((u) => new Request(u, { cache: 'reload' })));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('unknown-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
  if (event.data && event.data.type === 'PING') {
    event.source && event.source.postMessage({ type: 'PONG', version: VERSION });
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      const shell = (await cache.match(INDEX, { ignoreVary: true })) || (await cache.match(BASE, { ignoreVary: true }));
      if (shell) return shell;
      try { return await fetch(req); } catch (err) { return new Response('Offline', { status: 503, statusText: 'Offline' }); }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true, ignoreVary: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res && res.ok && res.type === 'basic') cache.put(req, res.clone());
      return res;
    } catch (err) {
      return new Response('Offline', { status: 503, statusText: 'Offline' });
    }
  })());
});
`;
      // The version covers both the cached files and the worker's own logic,
      // so a change to the offline strategy also ships as a new version.
      const hash = crypto.createHash('sha256');
      hash.update(swTemplate);
      for (const f of files.sort()) hash.update(f).update(fs.readFileSync(path.join(dist, f)));
      const version = hash.digest('hex').slice(0, 12);
      const sw = swTemplate.split('__VERSION__').join(version);
      fs.writeFileSync(path.join(dist, 'sw.js'), sw);
      const manifestPath = path.join(dist, 'manifest.webmanifest');
      if (fs.existsSync(manifestPath)) {
        const m = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
        m.version = version;
        fs.writeFileSync(manifestPath, JSON.stringify(m, null, 2));
      }
      console.log(`\n  offline: service worker v${version} with ${precache.length} precached files`);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [offlinePlugin()],
  build: {
    target: 'es2019',
    cssCodeSplit: false,
    assetsInlineLimit: 4096,
    reportCompressedSize: false,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/app-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
        manualChunks: undefined,
      },
    },
  },
  // The runtime exposes these hosts as the public HTTPS entry point.
  server: { host: '0.0.0.0', port: 12000, strictPort: true, allowedHosts: ['.prod-runtime.all-hands.dev', 'localhost', '127.0.0.1'] },
  preview: { host: '0.0.0.0', port: 12000, strictPort: true, allowedHosts: ['.prod-runtime.all-hands.dev', 'localhost', '127.0.0.1'] },
});
