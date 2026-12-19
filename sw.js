// Bump the version when publishing changed app files.
const VERSION = 'sailu-profile-v3';
const APP = VERSION + '-app';
const REMOTE = VERSION + '-remote';
const API = VERSION + '-api';
const base = self.registration.scope;
const page = new URL('index.html', base).href;
const local = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']
  .map(path => new URL(path, base).href);
const portrait = 'https://chittalasailu.github.io/assets/img/sailu-chittala.webp';
const fonts = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=IBM+Plex+Mono:wght@400;500;600&display=swap';
async function optionalFetch(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try { return await fetch(url, { ...options, signal: controller.signal }); }
  finally { clearTimeout(timer); }
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP);
    await cache.addAll(local);
    // Remote assets are optional. Runtime caching also covers font files
    // referenced by the stylesheet on subsequent visits.
    const remote = await caches.open(REMOTE);
    await Promise.allSettled([
      (async () => {
        const response = await optionalFetch(fonts, { mode: 'cors' });
        if (!response.ok) return;
        const css = await response.clone().text();
        await remote.put(fonts, response);
        // Cache Latin font files on the first install when available.
        const blocks = [...css.matchAll(/\/\* latin \*\/([\s\S]*?)(?=\/\*|$)/g)];
        const urls = new Set(blocks.flatMap(block =>
          [...block[1].matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(m => m[1])));
        await Promise.allSettled([...urls].map(async url => {
          const font = await optionalFetch(url, { mode: 'cors' });
          if (font.ok) await remote.put(url, font);
        }));
      })(),
      (async () => {
        const response = await optionalFetch(portrait, { mode: 'no-cors' });
        if (response.ok || response.type === 'opaque') await remote.put(portrait, response);
      })()
    ]);
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keep = new Set([APP, REMOTE, API]);
    await Promise.all((await caches.keys())
      .filter(key => key.startsWith('sailu-profile-') && !keep.has(key))
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Model files and the optional Transformers module use their own browser cache.
  if (url.hostname === 'huggingface.co' || url.hostname.endsWith('.huggingface.co') ||
      url.hostname.endsWith('.hf.co') || url.hostname === 'cdn.jsdelivr.net') return;
  if (url.origin === 'https://api.github.com') {
    event.respondWith((async () => {
      const cache = await caches.open(API);
      try {
        const response = await fetch(request);
        if (response.ok) {
          try { await cache.put(request, response.clone()); } catch (_) {}
        }
        if (!response.ok) return (await cache.match(request)) || response;
        return response;
      } catch (_) {
        return (await cache.match(request)) || Response.error();
      }
    })());
    return;
  }
  if (request.mode === 'navigate' && url.origin === new URL(base).origin &&
      (url.pathname === new URL(base).pathname || url.pathname === new URL(page).pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(APP);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      try {
        const response = await fetch(request, { cache: 'no-cache', signal: controller.signal });
        if (response.ok) {
          try { await cache.put(page, response.clone()); } catch (_) {}
        }
        return response;
      } catch (_) {
        return (await cache.match(page)) || Response.error();
      } finally {
        clearTimeout(timer);
      }
    })());
    return;
  }
  const isLocal = local.includes(url.href);
  const isRemote = url.href === portrait || url.hostname === 'fonts.googleapis.com' ||
    url.hostname === 'fonts.gstatic.com';
  if (!isLocal && !isRemote) return;
  if (isLocal && url.href !== page) {
    // Return the cached asset immediately while refreshing it in the background.
    const cachePromise = caches.open(APP);
    const refresh = cachePromise.then(async cache => {
      try {
        const response = await fetch(request, { cache: 'no-cache' });
        if (response.ok) {
          try { await cache.put(request, response.clone()); } catch (_) {}
        }
        return response;
      } catch (_) { return null; }
    });
    event.waitUntil(refresh.then(() => {}));
    event.respondWith((async () => {
      const cache = await cachePromise;
      return (await cache.match(request)) || (await refresh) || Response.error();
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(isLocal ? APP : REMOTE);
    const cached = await cache.match(request);
    if (cached) return cached;
    const response = await fetch(request);
    if (response.ok || response.type === 'opaque') {
      try { await cache.put(request, response.clone()); } catch (_) {}
    }
    return response;
  })());
});
