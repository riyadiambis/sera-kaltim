// Jalankan: node tests/uji.js
const S = require('../aturan.js'), U = require('../skenario.js');
let gagal = 0;
const lapor = (ok, teks) => { if (!ok) gagal++; console.log((ok ? 'SESUAI ' : 'GAGAL  ') + teks); };
U.jalankan(S.putuskan).forEach((s, i) => lapor(s.sesuai, `${i + 1}. ${s.nama} -> ${s.hasil.status}${s.hasil.pilihan ? ' ' + s.hasil.pilihan : ''} [${s.muncul}]`));

// Periksa SEMUA kombinasi masukan terhadap aturan pokok
let n = 0, langgar = 0;
const J = ['ya', 'tidak', 'tt'], B = [true, false];
for (const bahan of Object.keys(S.COCOK)) for (const butuh of Object.keys(S.BUTUH)) for (const kondisi of ['kering', 'basah'])
for (const asal of J) for (const campur of J) for (const kimia of J) for (const sakit of J) for (const bercak of J) for (const jalan of J) for (const tanah of J)
for (const pencacah of B) for (const komposter of B) for (const pirolisis of B) {
  const d = { bahan, butuh, kondisi, asal, campur, kimia, sakit, bercak, jalan, tanah, pencacah, komposter, pirolisis };
  const h = S.putuskan(d); n++;
  const amanDasar = asal === 'ya' && [campur, kimia, sakit].every((x) => x === 'tidak');
  const kayu = bahan === 'ranting' || bahan === 'cabang', berbercak = !kayu && bercak !== 'tidak';
  const layak = [komposter && (!kayu || pencacah) && 'kompos', (!kayu || pencacah) && !berbercak && 'mulsa', pirolisis && tanah === 'tidak' && 'biochar'].filter(Boolean);
  const harus = !amanDasar ? 'ditahan' : layak.length ? 'lolos' : 'tanpa-jalur';
  let ok = h.status === harus;
  if (h.status === 'lolos') ok = ok && h.layak.join() === layak.join() && layak.includes(h.pilihan) && h.peringkat[0].nilai >= h.peringkat[h.peringkat.length - 1].nilai && h.tanda.some((x) => x.kode === 'R4') === (jalan !== 'tidak') && h.tanda.some((x) => x.kode === 'R12') === (berbercak && layak.includes('kompos'));
  if (h.status !== 'lolos') ok = ok && h.pilihan === undefined && h.stabil === undefined;
  if (!ok) langgar++;
}
lapor(langgar === 0, `${n} kombinasi masukan diperiksa, ${langgar} melanggar aturan`);
lapor(S.PUTARAN.length === 1000 && S.PUTARAN.every((p) => Math.abs(p.bobot.reduce((a, b) => a + b) - 1) < 1e-9), '1.000 putaran, bobot masing-masing berjumlah 100%');
lapor(S.putuskan({ ...U.aman, sakit: null }).status === 'belum', 'Pertanyaan kosong tidak menghasilkan rekomendasi');
lapor(S.ditanya({ bahan: 'ranting', pirolisis: false }).length === 5 && S.ditanya({ bahan: 'daun', pirolisis: true }).length === 7 && S.putuskan({ ...U.aman, tanah: null, bercak: null, pirolisis: false }).status === 'lolos', 'Pertanyaan yang tidak berpengaruh tidak diwajibkan');
lapor(S.putuskan({ ...U.aman, butuh: null }).status === 'belum', 'Kebutuhan taman yang kosong tidak menghasilkan rekomendasi');
const L = require('../lapangan.js');
lapor(L.geser(1.2, 'kg', 1) === 2 && L.geser('', 'kg', 1) === 1 && L.geser(10, 'kg', 1) === 15 && L.geser(10, 'kg', -1) === 9 && L.geser(100, 'kg', 1) === 110 && L.geser(100, 'kg', -1) === 95 && L.geser(0.5, 'ton', 1) === 0.6 && L.geser(1, 'karung', -1) === 1, 'Tombol tambah dan kurang melompat sesuai besarnya berat');
lapor(L.namaTempat({ address: { road: 'Jalan Pahlawan', village: 'Dadi Mulya' } }) === 'Jl. Pahlawan, Dadi Mulya' && L.namaTempat(null) === '' && L.namaTempat({ address: { road: 5 } }) === '', 'Nama jalan disusun dari jawaban peta');
lapor(L.keKg(10, 'karung', 'ranting') === 75 && L.keKg(1.5, 'ton', 'daun') === 1500 && L.keKg('', 'kg', 'daun') === 0 && L.keKg(-3, 'kg', 'daun') === 0, 'Takaran diubah ke kg dengan benar, isian kosong dan minus menjadi 0');
lapor(L.TAMAN.every((t) => L.diSamarinda(t.titik)) && L.terdekat([-0.4968, 117.1441]).nama === 'Taman Samarendah', 'Semua titik acuan berada di Samarinda');
const O = require('../olah.js'), dekat = (a, b) => Math.abs(a - b) < 0.05;
lapor(dekat(O.untukCN(O.RUMPUT, O.DAUN, 30), 0.35) && dekat(O.untukAir(O.RUMPUT, O.DAUN, 60), 0.68), 'Resep rumput dan daun sama dengan contoh Cornell: 3,5 dan 6,8 kg daun untuk 10 kg rumput');
let salah = 0, setara = 0, lolos = 0;
for (const bahan of Object.keys(S.COCOK)) for (const butuh of Object.keys(S.BUTUH)) for (const pencacah of B) for (const komposter of B) for (const pirolisis of B) {
  const h = S.putuskan({ ...U.aman, bahan, butuh, pencacah, komposter, pirolisis });
  if (h.status !== 'lolos') continue;
  lolos++; if (h.setara) setara++;
  const t = S.tengah(bahan, butuh), v = h.layak.map((j) => S.nilai(t[j], S.RATA)).sort((a, b) => b - a), tipis = v.length > 1 && (v[0] - v[1] < 5 || h.stabil < 65);
  if (tipis !== !!h.setara || (h.setara && (h.setara[0] !== h.pilihan || h.setara[1] === h.pilihan || !h.layak.includes(h.setara[1])))) salah++;
}
lapor(salah === 0 && setara > 0, `Tanda hampir setara muncul tepat pada hasil yang tipis (${setara} dari ${lolos} hasil)`);
let rusak = 0;
for (const j of Object.keys(S.JALUR)) for (const bahan of Object.keys(S.COCOK)) for (const kondisi of ['kering', 'basah', null]) for (const kg of [0.1, 7, 100, 5000]) {
  const l = O.langkah(j, bahan, kondisi, kg);
  if (l.length < 3 || l.some((x) => typeof x !== 'string' || /undefined|NaN|Infinity/.test(x)) || new Set(l).size !== l.length) rusak++;
}
lapor(rusak === 0, 'Langkah kerja lengkap untuk semua olahan, bahan, kondisi, dan berat');
lapor(!!O.syarat('biochar', 'basah') && !O.syarat('biochar', 'kering') && !O.syarat('mulsa', 'basah') && O.cekSelesai('kompos', ['R4']).length === 4 && O.cekSelesai('mulsa', []).length === 2, 'Bahan basah diberi syarat kering sebelum biochar, dan bahan tepi jalan wajib lolos uji logam berat');
const kap = { pencacah: 500, komposter: 100, pirolisis: 200 };
lapor(O.hari('mulsa', 'ranting', 2000, kap) === 4 && O.hari('kompos', 'ranting', 2000, kap) === 20 && O.hari('mulsa', 'daun', 2000, kap) === null && O.hari('biochar', 'cabang', 1, kap) === 1 && O.hari('mulsa', 'ranting', 2000, { pencacah: null }) === null, 'Hari kerja dihitung dari alat yang paling lambat, dan kosong kalau kapasitasnya tidak diisi');
lapor(O.lebihCepat(['mulsa', 'biochar'], (j) => ({ mulsa: 4, biochar: 10 }[j])) === 'mulsa' && O.lebihCepat(['mulsa', 'biochar'], () => 3) === null && O.lebihCepat(['mulsa', 'biochar'], (j) => (j === 'mulsa' ? null : 2)) === null, 'Yang lebih cepat hanya dipilih kalau semua waktunya diketahui');
const P = require('../laporan.js'), R = (o) => ({ kg: 100, bahan: 'daun', hasil: 'Kompos', tahap: 'siap', diperiksa: '2026-12-05', aturan: [], ...o });
const lap = P.susun([R({}), R({ kg: 50, hasil: 'Ditahan', tahap: null, ganti: 'SR-009' }), R({ kg: 50, tahap: 'selesai', aturan: ['R4'], takar: { n: 2, satuan: 'karung' } }), R({ kg: 30, hasil: 'Ditahan', tahap: null }), R({ kg: 999, diperiksa: '2026-11-30' })], '2026-12');
lapor(lap.kg === 180 && lap.n === 3 && lap.olahKg === 150 && lap.selesaiKg === 50 && lap.tahanKg === 30 && lap.kira === 1 && lap.uji === 1, 'Rekap bulanan benar, dan catatan yang sudah dicek ulang tidak dihitung dua kali');
process.exit(gagal ? 1 : 0);
