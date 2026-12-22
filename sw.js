// Ambil versi terbaru dulu. Simpanan hanya dipakai saat tidak ada internet.
const SIMPANAN = 'sera-kaltim-v1';
const BERKAS = ['./', 'index.html', 'gaya.css', 'aturan.js', 'tampilan.js', 'app.js', 'skenario.js', 'halaman-uji.js', 'uji.html', 'qr.png', 'font/jakarta.woff2', 'font/font.css'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(SIMPANAN).then((c) => c.addAll(BERKAS))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('sera-kaltim-') && x !== SIMPANAN).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const s = r.clone(); e.waitUntil(caches.open(SIMPANAN).then((c) => c.put(e.request, s))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || Response.error())));
});
