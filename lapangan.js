// Data lapangan: titik acuan di Samarinda dan perkiraan berat dari takaran
(function (akar) {
  // Koordinat dari OpenStreetMap, dicek 23 Desember 2026
  const TAMAN = [
    { nama: 'Taman Samarendah', titik: [-0.49675, 117.14401] },
    { nama: 'Taman Cerdas', titik: [-0.476, 117.15009] },
    { nama: 'Taman Segiri', titik: [-0.48893, 117.14721] },
    { nama: 'Teras Samarinda', titik: [-0.50147, 117.13684] },
    { nama: 'Polder Air Hitam', titik: [-0.46883, 117.13569] },
    { nama: 'Kebun Raya Unmul', titik: [-0.44931, 117.21092] }
  ];
  const PUSAT = [-0.4885, 117.1465];

  // Berat jenis bahan lepas dalam kg per meter kubik (1 lb/yd3 = 0,5933 kg/m3).
  // Daun 200-250 dan rumput 350-450 lb/yd3: US EPA, Appendix D. Ranting 127 dan cabang 350 lb/yd3: Washington Ecology (2019) dan Seattle Public Utilities.
  const PADAT = { daun: 225 * 0.5933, rumput: 400 * 0.5933, ranting: 127 * 0.5933, cabang: 350 * 0.5933 };
  // Isi karung dan bak pikap adalah asumsi tim, perlu dicek dengan penimbangan di lapangan
  const SATUAN = {
    kg: { nama: 'Kg', teks: 'kg', langkah: 25, kg: () => 1 },
    ton: { nama: 'Ton', teks: 'ton', langkah: 0.5, kg: () => 1000 },
    karung: { nama: 'Karung', teks: 'karung', langkah: 1, kira: true, kg: (b) => PADAT[b] * 0.1 },
    pikap: { nama: 'Pikap', teks: 'pikap', langkah: 1, kira: true, kg: (b) => PADAT[b] * 1.5 }
  };
  const keKg = (n, satuan, bahan) => { const x = Number(n); return n === '' || !Number.isFinite(x) || x <= 0 ? 0 : Math.round(x * SATUAN[satuan].kg(bahan)); };
  const jarak = (a, b) => { const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos((a[0] + b[0]) / 2 * r), y = (b[0] - a[0]) * r; return Math.hypot(x, y) * 6371000; };
  const terdekat = (t) => TAMAN.map((p) => ({ ...p, meter: jarak(p.titik, t) })).sort((a, b) => a.meter - b.meter)[0];
  const diSamarinda = (t) => t[0] > -0.75 && t[0] < -0.28 && t[1] > 116.98 && t[1] < 117.36;
  const api = { TAMAN, PUSAT, SATUAN, keKg, jarak, terdekat, diSamarinda };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else akar.LAPANGAN = api;
})(typeof window !== 'undefined' ? window : globalThis);
