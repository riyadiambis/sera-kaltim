// Jalankan: node tests/uji.js
const S = require('../aturan.js'), U = require('../skenario.js');
let gagal = 0;
const lapor = (ok, teks) => { if (!ok) gagal++; console.log((ok ? 'SESUAI ' : 'GAGAL  ') + teks); };
U.jalankan(S.putuskan).forEach((s, i) => lapor(s.sesuai, `${i + 1}. ${s.nama} -> ${s.hasil.status}${s.hasil.pilihan ? ' ' + s.hasil.pilihan : ''} [${s.muncul}]`));

// Periksa SEMUA kombinasi masukan terhadap aturan pokok
let n = 0, langgar = 0;
const J = ['ya', 'tidak', 'tt'], B = [true, false];
for (const bahan of Object.keys(S.COCOK)) for (const butuh of Object.keys(S.BUTUH)) for (const kondisi of ['kering', 'basah'])
for (const asal of J) for (const campur of J) for (const sakit of J) for (const jalan of J) for (const tanah of J)
for (const pencacah of B) for (const komposter of B) for (const pirolisis of B) {
  const d = { bahan, butuh, kondisi, asal, campur, sakit, jalan, tanah, pencacah, komposter, pirolisis };
  const h = S.putuskan(d); n++;
  const amanDasar = asal === 'ya' && campur === 'tidak' && sakit === 'tidak';
  const kayu = bahan === 'ranting' || bahan === 'cabang';
  const layak = [komposter && (!kayu || pencacah) && 'kompos', (!kayu || pencacah) && 'mulsa', pirolisis && tanah === 'tidak' && 'biochar'].filter(Boolean);
  const harus = !amanDasar ? 'ditahan' : layak.length ? 'lolos' : 'tanpa-jalur';
  let ok = h.status === harus;
  if (h.status === 'lolos') ok = ok && h.layak.join() === layak.join() && layak.includes(h.pilihan) && h.peringkat[0].nilai >= h.peringkat[h.peringkat.length - 1].nilai && (h.tanda.length === 1) === (jalan !== 'tidak');
  if (h.status !== 'lolos') ok = ok && h.pilihan === undefined && h.stabil === undefined;
  if (JSON.stringify(h) !== JSON.stringify(S.putuskan(d))) ok = false;
  if (!ok) langgar++;
}
lapor(langgar === 0, `${n} kombinasi masukan diperiksa, ${langgar} melanggar aturan`);
lapor(S.PUTARAN.length === 1000 && S.PUTARAN.every((p) => Math.abs(p.bobot.reduce((a, b) => a + b) - 1) < 1e-9), '1.000 putaran, bobot masing-masing berjumlah 100%');
lapor(S.putuskan({ ...U.aman, sakit: null }).status === 'belum', 'Pertanyaan kosong tidak menghasilkan rekomendasi');
lapor(S.putuskan({ ...U.aman, butuh: null }).status === 'belum', 'Kebutuhan taman yang kosong tidak menghasilkan rekomendasi');
const L = require('../lapangan.js');
lapor(L.geser(1.2, 'kg', 1) === 2 && L.geser('', 'kg', 1) === 1 && L.geser(10, 'kg', 1) === 15 && L.geser(10, 'kg', -1) === 9 && L.geser(100, 'kg', 1) === 110 && L.geser(100, 'kg', -1) === 95 && L.geser(0.5, 'ton', 1) === 0.6 && L.geser(1, 'karung', -1) === 1, 'Tombol tambah dan kurang melompat sesuai besarnya berat');
lapor(L.namaTempat({ address: { road: 'Jalan Pahlawan', village: 'Dadi Mulya' } }) === 'Jl. Pahlawan, Dadi Mulya' && L.namaTempat(null) === '' && L.namaTempat({ address: { road: 5 } }) === '', 'Nama jalan disusun dari jawaban peta');
lapor(L.keKg(10, 'karung', 'ranting') === 75 && L.keKg(1.5, 'ton', 'daun') === 1500 && L.keKg('', 'kg', 'daun') === 0 && L.keKg(-3, 'kg', 'daun') === 0, 'Takaran diubah ke kg dengan benar, isian kosong dan minus menjadi 0');
lapor(L.TAMAN.every((t) => L.diSamarinda(t.titik)) && L.terdekat([-0.4968, 117.1441]).nama === 'Taman Samarendah', 'Semua titik acuan berada di Samarinda');
process.exit(gagal ? 1 : 0);
