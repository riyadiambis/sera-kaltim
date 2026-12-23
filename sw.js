// Ambil versi terbaru dulu. Simpanan hanya dipakai saat tidak ada internet.
const SIMPANAN = 'sera-kaltim-v10';
const UBIN = 'sera-kaltim-ubin', MAKS_UBIN = 300;
const BERKAS = ['./', 'index.html', 'gaya.css', 'aturan.js', 'tampilan.js', 'app.js', 'lapangan.js', 'olah.js', 'malam.js', 'foto.js', 'laporan.js', 'kirim.js', 'paspor.js', 'peta.js', 'pustaka/leaflet.js', 'pustaka/leaflet.css', 'pustaka/qrcode.js', 'manifest.webmanifest', 'ikon-192.png', 'ikon-512.png', 'gambar/pesut-1.webp', 'gambar/komodo.svg', 'gambar/bekantan.svg', 'gambar/cenderawasih.svg', 'skenario.js', 'halaman-uji.js', 'uji.html', 'qr.png', 'font/jakarta.woff2', 'font/font.css'];
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(SIMPANAN).then((c) => c.addAll(BERKAS))); });
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('sera-kaltim-') && x !== SIMPANAN && x !== UBIN).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
// Potongan peta yang pernah dilihat disimpan, supaya tetap tampil saat sinyal hilang
const ubin = async (e) => {
  try {
    const r = await fetch(e.request);
    if (r.ok) { const s = r.clone(); e.waitUntil(caches.open(UBIN).then(async (c) => { await c.put(e.request, s); const k = await c.keys(); for (const x of k.slice(0, Math.max(0, k.length - MAKS_UBIN))) await c.delete(x); })); }
    return r;
  } catch { return (await caches.match(e.request)) || Response.error(); }
};
self.addEventListener('fetch', (e) => {
  if (new URL(e.request.url).hostname === 'tile.openstreetmap.org') { e.respondWith(ubin(e)); return; }
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const s = r.clone(); e.waitUntil(caches.open(SIMPANAN).then((c) => c.put(e.request, s))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || Response.error())));
});
