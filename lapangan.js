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
    kg: { nama: 'Kg', teks: 'kg', kg: () => 1 },
    ton: { nama: 'Ton', teks: 'ton', kg: () => 1000 },
    karung: { nama: 'Karung', teks: 'karung', kira: true, kg: (b) => PADAT[b] * 0.1 },
    pikap: { nama: 'Pikap', teks: 'pikap', kira: true, kg: (b) => PADAT[b] * 1.5 }
  };
  const keKg = (n, satuan, bahan) => { const x = Number(n); if (n === '' || !Number.isFinite(x) || x <= 0) return 0; const kg = x * SATUAN[satuan].kg(bahan); return kg < 10 ? Math.round(kg * 10) / 10 : Math.round(kg); };
  // Lompatan tombol mengikuti besarnya angka, dan selalu mendarat di angka bulat
  const langkah = (n, satuan) => (satuan === 'ton' ? 0.1 : satuan !== 'kg' ? 1 : n < 10 ? 1 : n < 100 ? 5 : n < 500 ? 10 : 50);
  const geser = (n, satuan, arah) => {
    const x = Number(n) > 0 ? Number(n) : 0, L = langkah(arah > 0 ? x : x - 0.001, satuan), k = x / L;
    return Math.max(L, +((arah > 0 ? Math.floor(k + 1e-6) + 1 : Math.ceil(k - 1e-6) - 1) * L).toFixed(1));
  };
  // Nama tempat dari jawaban OpenStreetMap, misalnya "Jl. Pahlawan, Dadi Mulya"
  const namaTempat = (j) => {
    const a = (j && j.address) || {}, teks = (v) => (typeof v === 'string' ? v : '');
    const utama = teks(a.leisure) || teks(a.road) || teks(a.neighbourhood), daerah = teks(a.village) || teks(a.suburb) || teks(a.city_district);
    return [utama.replace(/^Jalan /, 'Jl. ').replace(/K[iy]a[iy] Haji /, 'KH. '), daerah].filter((v, i, d) => v && d.indexOf(v) === i).join(', ').slice(0, 60);
  };
  const jarak = (a, b) => { const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos((a[0] + b[0]) / 2 * r), y = (b[0] - a[0]) * r; return Math.hypot(x, y) * 6371000; };
  const terdekat = (t) => TAMAN.map((p) => ({ ...p, meter: jarak(p.titik, t) })).sort((a, b) => a.meter - b.meter)[0];
  const diSamarinda = (t) => t[0] > -0.75 && t[0] < -0.28 && t[1] > 116.98 && t[1] < 117.36;
  const api = { TAMAN, PUSAT, SATUAN, keKg, geser, namaTempat, jarak, terdekat, diSamarinda };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else akar.LAPANGAN = api;
})(typeof window !== 'undefined' ? window : globalThis);
