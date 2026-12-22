// Otak keputusan SERA-KALTIM. Kode R1-R10 mengikuti PRD.
(function (akar) {
  const JALUR = { kompos: 'Kompos', mulsa: 'Mulsa', biochar: 'Biochar' };
  const KRITERIA = ['Biaya murah', 'Lingkungan', 'Mutu hasil', 'Kebutuhan taman'];

  // SKOR CONTOH 1-5, urut sesuai KRITERIA. Belum bersumber, jangan dikutip.
  const SKOR = {
    daun: { kompos: [3, 4, 4, 4], mulsa: [5, 3, 3, 3], biochar: [2, 4, 2, 2] },
    rumput: { kompos: [4, 4, 4, 4], mulsa: [5, 3, 2, 3], biochar: [1, 3, 1, 2] },
    ranting: { kompos: [2, 3, 2, 4], mulsa: [5, 4, 4, 3], biochar: [2, 5, 4, 3] },
    cabang: { kompos: [1, 2, 2, 3], mulsa: [4, 3, 3, 3], biochar: [3, 5, 4, 2] }
  };
  const PSEL = [2, 2, 2, 2];
  const RATA = [0.25, 0.25, 0.25, 0.25];

  // 1.000 kombinasi bobot acak, benihnya tetap supaya hasilnya selalu sama
  const BOBOT = (() => {
    let s = 20261222;
    const acak = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    return Array.from({ length: 1000 }, () => {
      const g = [0, 1, 2, 3].map(() => -Math.log(acak()));
      const t = g.reduce((a, b) => a + b, 0);
      return g.map((x) => x / t);
    });
  })();

  const nilai = (sk, w) => sk.reduce((a, x, i) => a + x * w[i], 0) * 20;
  const terbaik = (tabel, jalur, w) => jalur.reduce((a, j) => (nilai(tabel[j], w) > nilai(tabel[a], w) ? j : a), jalur[0]);
  const menang = (tabel, jalur) => {
    const n = {};
    jalur.forEach((j) => { n[j] = 0; });
    BOBOT.forEach((w) => { n[terbaik(tabel, jalur, w)] += 1; });
    return n;
  };

  // Jawaban keamanan: 'ya', 'tidak', atau 'tt' (tidak tahu)
  const PERTANYAAN = ['asal', 'campur', 'sakit', 'jalan', 'tanah'];

  function putuskan(d) {
    const kayu = d.bahan === 'ranting' || d.bahan === 'cabang';
    const belum = PERTANYAAN.filter((k) => !['ya', 'tidak', 'tt'].includes(d[k]));
    if (belum.length) return { status: 'belum', belum };

    // Tahap 1: keamanan. Satu saja gagal, bahan ditahan dan skor tidak dihitung.
    const sebab = [];
    if (d.asal !== 'ya') sebab.push({ kode: 'R1', teks: 'Asal bahan tidak diketahui.', langkah: 'Telusuri dan catat asal bahannya' });
    if (d.campur === 'ya') sebab.push({ kode: 'R2', teks: 'Bahan tercampur sampah, oli, atau bahan kimia.', langkah: 'Pisahkan, lalu lapor ke pengawas' });
    if (d.campur === 'tt') sebab.push({ kode: 'R10', teks: 'Belum pasti apakah bahan tercampur sampah atau bahan kimia.', langkah: 'Periksa isi tumpukan, lalu cek ulang' });
    if (d.sakit === 'ya') sebab.push({ kode: 'R3', teks: 'Ada gejala penyakit atau hama.', langkah: 'Jauhkan dari tanaman sehat dan minta pemeriksaan' });
    if (d.sakit === 'tt') sebab.push({ kode: 'R10', teks: 'Belum pasti apakah bahan membawa penyakit atau hama.', langkah: 'Minta bantuan memeriksa gejala tanaman, lalu cek ulang' });
    if (sebab.length) return { status: 'ditahan', sebab, coret: [], tanda: [] };

    // Tahap 2: kelayakan teknis. Jalur yang tidak cocok dikeluarkan.
    const coret = [];
    if (!d.komposter) coret.push({ jalur: 'kompos', kode: 'R7', sebab: 'tidak ada tempat pengomposan' });
    else if (kayu && !d.pencacah) coret.push({ jalur: 'kompos', kode: 'R8', sebab: 'kayu perlu dicacah dulu' });
    if (kayu && !d.pencacah) coret.push({ jalur: 'mulsa', kode: 'R8', sebab: 'kayu perlu dicacah dulu' });
    if (!d.pirolisis) coret.push({ jalur: 'biochar', kode: 'R6', sebab: 'tidak ada alat pirolisis' });
    else if (d.tanah !== 'tidak') coret.push({ jalur: 'biochar', kode: 'R5', sebab: d.tanah === 'tt' ? 'kebersihan dari tanah belum pasti' : 'terlalu banyak tanah atau pasir' });
    const layak = Object.keys(JALUR).filter((j) => !coret.some((c) => c.jalur === j));
    const tanda = d.jalan !== 'tidak' ? [{ kode: 'R4', teks: d.jalan === 'tt' ? 'Lokasinya belum pasti jauh dari jalan raya.' : 'Bahan berasal dari tepi jalan.' }] : [];
    if (!layak.length) return { status: 'tanpa-jalur', sebab: [{ kode: 'R9', teks: 'Alat yang tersedia belum bisa mengolah bahan ini.' }], coret, tanda };

    // Tahap 3: pemeringkatan dan uji 1.000 bobot
    const tabel = { ...SKOR[d.bahan] };
    if (d.kondisi === 'basah') tabel.biochar = [Math.max(1, tabel.biochar[0] - 1), ...tabel.biochar.slice(1)];
    const pilihan = terbaik(tabel, layak, RATA);
    const peringkat = layak.map((j) => ({ jalur: j, nilai: Math.round(nilai(tabel[j], RATA)) })).sort((a, b) => b.nilai - a.nilai);
    return { status: 'lolos', pilihan, stabil: Math.round(menang(tabel, layak)[pilihan] / 10), peringkat, layak, coret, tanda };
  }

  const api = { JALUR, KRITERIA, SKOR, PSEL, RATA, BOBOT, PERTANYAAN, nilai, terbaik, menang, putuskan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else akar.SERA = api;
})(typeof window !== 'undefined' ? window : globalThis);
