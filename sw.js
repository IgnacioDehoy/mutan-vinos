// © 2026 Ignacio Dehoy Muñoz · Mútán · Vinos
try { importScripts('https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.sw.js'); } catch (e) {}
const C = 'mutan-01a70bcb38', A = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(A))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // La página: primero internet (versión más nueva); si no hay o tarda más de 3 s, la guardada
  if (e.request.mode === 'navigate' || /\/(index\.html)?$/.test(u.pathname)) {
    e.respondWith(caches.open(C).then(c => new Promise(res => {
      let hecho = false; const fin = r => { if (!hecho && r) { hecho = true; res(r); } };
      const t = setTimeout(() => c.match('./index.html').then(fin), 3000);
      fetch(e.request, { cache: 'no-store' }).then(x => { clearTimeout(t); if (x.ok) c.put('./index.html', x.clone()); fin(x); })
        .catch(() => { clearTimeout(t); c.match('./index.html').then(r => fin(r || Response.error())); });
    })));
    return;
  }
  e.respondWith(caches.open(C).then(c => c.match(e.request, { ignoreSearch: true }).then(r => {
    const red = fetch(e.request).then(x => { if (x.ok) c.put(e.request, x.clone()); return x; }).catch(() => r);
    return r || red;
  })));
});
