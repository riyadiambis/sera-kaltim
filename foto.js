// Foto bukti disimpan di perangkat (IndexedDB). Dikecilkan dulu, dan keterangan lokasi bawaan kamera ikut hilang.
(function (akar) {
  const SISI = 1280, JENIS = ['awal', 'akhir'];
  let db;
  const buka = () => (db ||= new Promise((ya, tidak) => { const r = indexedDB.open('sera-kaltim', 1); r.onupgradeneeded = () => r.result.createObjectStore('foto'); r.onsuccess = () => ya(r.result); r.onerror = () => tidak(r.error); }));
  const jalan = async (cara, f) => { const d = await buka(); return new Promise((ya, tidak) => { const t = d.transaction('foto', cara), r = f(t.objectStore('foto')); t.oncomplete = () => ya(r && r.result); t.onerror = t.onabort = () => tidak(t.error); }); };
  const kunci = (id, jenis) => id + '|' + jenis;
  async function kecilkan(berkas) {
    const g = await createImageBitmap(berkas, { imageOrientation: 'from-image' }), k = Math.min(1, SISI / Math.max(g.width, g.height));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(g.width * k), height: Math.round(g.height * k) });
    c.getContext('2d').drawImage(g, 0, 0, c.width, c.height); g.close();
    for (const mutu of [0.72, 0.5, 0.3]) { const b = await new Promise((ya) => c.toBlob(ya, 'image/jpeg', mutu)); if (b && b.size < 700000) return b; }
    throw new Error('Foto terlalu besar');
  }
  akar.FOTO = {
    JENIS, kecilkan,
    simpan: (id, jenis, blob) => jalan('readwrite', (s) => s.put(blob, kunci(id, jenis))),
    ambil: (id, jenis) => jalan('readonly', (s) => s.get(kunci(id, jenis))),
    hapus: (id) => jalan('readwrite', (s) => { JENIS.forEach((j) => s.delete(kunci(id, j))); }),
    kosongkan: () => jalan('readwrite', (s) => { s.clear(); }),
    async pindah(lama, baru) { for (const j of JENIS) { const b = await this.ambil(lama, j); if (b) await this.simpan(baru, j, b); } await this.hapus(lama); }
  };
})(window);
