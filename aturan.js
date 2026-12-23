// Otak keputusan SERA-KALTIM. Kode R1-R10 mengikuti PRD.
(function (akar) {
  const JALUR = { kompos: 'Kompos', mulsa: 'Mulsa', biochar: 'Biochar' };
  const KRITERIA = ['Biaya murah', 'Lingkungan', 'Mutu hasil', 'Kebutuhan taman'];

  // RENTANG LITERATUR per ton bahan masuk, urut [terendah, tertinggi]. Sumber tiap angka ada di README.
  const KOMPOS = [3700 / 365 + 3700 / 3650, 10705 / 365 + 10859 / 3650];
  const CACAH = [10.18, 19.46];
  const BIOCHAR = [116 * 0.28, 394 * 0.20];
  const EMISI = { kompos: [-41, 150], mulsa: [-200, 100], biochar: [-1620 * 0.28, 0] };
  const sesuai = [3, 5], sedang = [2, 4], kurang = [1, 3];
  const COCOK = {
    daun: { kompos: sesuai, mulsa: sesuai, biochar: kurang },
    rumput: { kompos: sesuai, mulsa: sedang, biochar: kurang },
    ranting: { kompos: kurang, mulsa: sesuai, biochar: sesuai },
    cabang: { kompos: kurang, mulsa: sesuai, biochar: sesuai }
  };
  const utama = [4, 5], pendukung = [2, 4], bukan = [1, 2];
  const BUTUH = {
    pupuk: { nama: 'Pupuk', kompos: utama, mulsa: pendukung, biochar: pendukung },
    penutup: { nama: 'Penutup tanah', kompos: pendukung, mulsa: utama, biochar: bukan },
    perbaikan: { nama: 'Perbaikan tanah', kompos: utama, mulsa: pendukung, biochar: utama }
  };
  const RATA = [0.25, 0.25, 0.25, 0.25];
  const SEMUA = Object.keys(JALUR);
  // Batas "hampir setara". Di bawah batas ini, metode WPM, TOPSIS, dan min-max mulai memilih pemenang yang berbeda.
  const BATAS_SELISIH = 5, BATAS_STABIL = 65;
  const kayuKah = (b) => b === 'ranting' || b === 'cabang';

  // Rubrik tetap: nilai terbaik = 5, terburuk = 1, sisanya dihitung lurus di antaranya
  const rubrik = (x, baik, buruk) => Math.min(5, Math.max(1, 5 - 4 * (x - baik) / (buruk - baik)));
  const skorBiaya = (x) => rubrik(x, CACAH[0], BIOCHAR[1]);
  const skorEmisi = (x) => rubrik(x, EMISI.biochar[0], EMISI.kompos[1]);
  const rentang = (bahan, butuh, j) => {
    const biaya = { kompos: kayuKah(bahan) ? [KOMPOS[0] + CACAH[0], KOMPOS[1] + CACAH[1]] : KOMPOS, mulsa: CACAH, biochar: BIOCHAR };
    return [biaya[j], EMISI[j], COCOK[bahan][j], BUTUH[butuh][j]];
  };
  const skor = (r, u) => { const x = r.map((q, i) => q[0] + u[i] * (q[1] - q[0])); return [skorBiaya(x[0]), skorEmisi(x[1]), x[2], x[3]]; };
  const tengah = (bahan, butuh) => Object.fromEntries(SEMUA.map((j) => [j, skor(rentang(bahan, butuh, j), [0.5, 0.5, 0.5, 0.5])]));

  // Pembanding: dibuang ke TPA. Biaya dianggap terbaik (5), emisi sekitar 400 kg (1), tanpa produk (1, 1).
  const TPA = [5, skorEmisi(400), 1, 1];

  // 1.000 putaran: bobot dan skor diacak bersamaan. Benih tetap supaya hasilnya selalu sama.
  const PUTARAN = (() => {
    let s = 20261222;
    const acak = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    return Array.from({ length: 1000 }, () => {
      const g = [0, 1, 2, 3].map(() => -Math.log(acak())), t = g.reduce((a, b) => a + b, 0);
      return { bobot: g.map((x) => x / t), acak: SEMUA.map(() => [acak(), acak(), acak(), acak()]) };
    });
  })();

  const nilai = (sk, w) => sk.reduce((a, x, i) => a + x * w[i], 0) * 20;
  const terbaik = (tabel, jalur, w) => jalur.reduce((a, j) => (nilai(tabel[j], w) > nilai(tabel[a], w) ? j : a), jalur[0]);
  const ingat = new Map();
  const menang = (bahan, butuh, jalur) => {
    const kunci = [bahan, butuh, ...jalur].join();
    if (ingat.has(kunci)) return ingat.get(kunci);
    const n = Object.fromEntries(jalur.map((j) => [j, 0])), r = Object.fromEntries(jalur.map((j) => [j, rentang(bahan, butuh, j)]));
    PUTARAN.forEach((p) => { n[terbaik(Object.fromEntries(jalur.map((j) => [j, skor(r[j], p.acak[SEMUA.indexOf(j)])])), jalur, p.bobot)] += 1; });
    ingat.set(kunci, n);
    return n;
  };

  // Jawaban keamanan: 'ya', 'tidak', atau 'tt' (tidak tahu)
  const PERTANYAAN = ['asal', 'campur', 'kimia', 'sakit', 'bercak', 'jalan', 'tanah'];
  // Hanya yang berpengaruh yang ditanyakan: bercak untuk daun dan rumput, tanah kalau ada alat pirolisis
  const ditanya = (d) => PERTANYAAN.filter((k) => (k === 'bercak' ? !kayuKah(d.bahan) : k === 'tanah' ? !!d.pirolisis : true));

  function putuskan(d) {
    const kayu = d.bahan === 'ranting' || d.bahan === 'cabang';
    const kosong = (daftar) => daftar.filter((k) => !['ya', 'tidak', 'tt'].includes(d[k])), perlu = ditanya(d);
    const belumAman = kosong(perlu.filter((k) => k !== 'tanah'));
    if (belumAman.length) return { status: 'belum', belum: [...kosong(perlu), ...(BUTUH[d.butuh] ? [] : ['butuh'])] };

    // Tahap 1: keamanan. Satu saja gagal, bahan ditahan dan skor tidak dihitung.
    const sebab = [];
    if (d.asal !== 'ya') sebab.push({ kode: 'R1', teks: 'Asal bahan tidak diketahui.', langkah: 'Telusuri dan catat asal bahannya' });
    if (d.campur === 'ya') sebab.push({ kode: 'R2', teks: 'Bahan tercampur sampah.', langkah: 'Pilah sampahnya sampai bersih, lalu cek ulang' });
    if (d.kimia === 'ya') sebab.push({ kode: 'R2', teks: 'Bahan terkena oli, bahan kimia, atau racun rumput.', langkah: 'Jangan diolah. Pisahkan dan lapor ke pengawas' });
    if (d.campur === 'tt') sebab.push({ kode: 'R10', teks: 'Belum pasti apakah bahan tercampur sampah.', langkah: 'Periksa isi tumpukan, lalu cek ulang' });
    if (d.kimia === 'tt') sebab.push({ kode: 'R10', teks: 'Belum pasti apakah bahan terkena oli, bahan kimia, atau racun rumput.', langkah: 'Tanyakan ke petugas yang merawat taman itu, lalu cek ulang' });
    if (d.sakit === 'ya') sebab.push({ kode: 'R3', teks: 'Tanamannya sakit, busuk, atau diserang hama.', langkah: 'Jauhkan dari tanaman sehat dan minta pemeriksaan' });
    if (d.sakit === 'tt') sebab.push({ kode: 'R10', teks: 'Belum pasti apakah bahan membawa penyakit atau hama.', langkah: 'Minta bantuan memeriksa gejala tanaman, lalu cek ulang' });
    if (sebab.length) return { status: 'ditahan', sebab, coret: [], tanda: [] };
    const belumOlah = [...kosong(perlu), ...(BUTUH[d.butuh] ? [] : ['butuh'])];
    if (belumOlah.length) return { status: 'belum', aman: true, belum: belumOlah };

    // Tahap 2: kelayakan teknis. Jalur yang tidak cocok dikeluarkan.
    const coret = [];
    if (!d.komposter) coret.push({ jalur: 'kompos', kode: 'R7', sebab: 'tidak ada tempat membuat kompos' });
    else if (kayu && !d.pencacah) coret.push({ jalur: 'kompos', kode: 'R8', sebab: 'kayu perlu dicacah dulu' });
    if (kayu && !d.pencacah) coret.push({ jalur: 'mulsa', kode: 'R8', sebab: 'kayu perlu dicacah dulu' });
    const bercak = !kayu && d.bercak !== 'tidak';
    if (bercak) coret.push({ jalur: 'mulsa', kode: 'R12', sebab: 'bercaknya bisa menular kalau ditebar' });
    if (!d.pirolisis) coret.push({ jalur: 'biochar', kode: 'R6', sebab: 'tidak ada alat pembuat biochar' });
    else if (d.tanah !== 'tidak') coret.push({ jalur: 'biochar', kode: 'R5', sebab: d.tanah === 'tt' ? 'belum pasti bersih dari tanah' : 'terlalu banyak tanah atau pasir' });
    const layak = Object.keys(JALUR).filter((j) => !coret.some((c) => c.jalur === j));
    const tanda = [];
    if (d.jalan !== 'tidak') tanda.push({ kode: 'R4', judul: 'Perlu uji laboratorium', teks: `${d.jalan === 'tt' ? 'Jaraknya dari jalan ramai belum pasti, jadi mungkin tercemar asap kendaraan.' : 'Bahan dekat jalan ramai bisa tercemar asap kendaraan.'} Uji logam berat dulu sebelum hasilnya dibagikan.` });
    if (bercak && layak.includes('kompos')) tanda.push({ kode: 'R12', judul: 'Kalau jadi kompos, harus panas', teks: 'Bahannya berbercak. Tumpukannya perlu mencapai 55°C selama minimal 3 hari supaya penyakitnya mati.' });
    if (!layak.length) return { status: 'tanpa-jalur', sebab: [{ kode: 'R9', teks: 'Alat yang tersedia belum bisa mengolah bahan ini.' }], coret, tanda };

    // Tahap 3: pemeringkatan dengan bobot setara, lalu uji kestabilan 1.000 putaran
    const tabel = tengah(d.bahan, d.butuh);
    const pilihan = terbaik(tabel, layak, RATA);
    const peringkat = layak.map((j) => ({ jalur: j, nilai: Math.round(nilai(tabel[j], RATA)) })).sort((a, b) => b.nilai - a.nilai);
    const kali = menang(d.bahan, d.butuh, layak), persen = Object.fromEntries(layak.map((j) => [j, kali[j] / 10])), stabil = persen[pilihan];
    // Selisih tipis tidak pantas disebut satu pemenang. Keputusan akhirnya diserahkan ke petugas.
    const kedua = layak.length > 1 ? terbaik(tabel, layak.filter((j) => j !== pilihan), RATA) : null;
    const setara = kedua && (nilai(tabel[pilihan], RATA) - nilai(tabel[kedua], RATA) < BATAS_SELISIH || stabil < BATAS_STABIL) ? [pilihan, kedua] : null;
    return { status: 'lolos', pilihan, stabil, persen, setara, peringkat, layak, coret, tanda };
  }

  const api = { JALUR, KRITERIA, BUTUH, COCOK, TPA, RATA, PUTARAN, PERTANYAAN, ditanya, tengah, nilai, terbaik, menang, putuskan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else akar.SERA = api;
})(typeof window !== 'undefined' ? window : globalThis);
