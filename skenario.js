// Skenario uji: sepuluh dari PRD, tiga tambahan dari perbaikan pertanyaan
(function (akar) {
  const aman = { bahan: 'ranting', butuh: 'penutup', kondisi: 'kering', asal: 'ya', campur: 'tidak', kimia: 'tidak', bercak: 'tidak', sakit: 'tidak', jalan: 'tidak', tanah: 'tidak', pencacah: true, komposter: true, pirolisis: true };
  const kode = (h) => [...new Set([...(h.sebab || []), ...(h.coret || []), ...(h.tanda || [])].map((x) => x.kode))].sort((a, b) => a.slice(1) - b.slice(1));
  const ada = (h, j) => (h.layak || []).includes(j);
  const SKENARIO = [
    { nama: 'Ranting bersih, asal jelas, semua alat ada', harus: 'Ketiga jalur dibandingkan', aturan: [], ubah: {}, cek: (h) => h.status === 'lolos' && h.layak.length === 3 },
    { nama: 'Asal tidak diketahui', harus: 'Bahan ditahan', aturan: ['R1'], ubah: { asal: 'tidak' }, cek: (h) => h.status === 'ditahan' },
    { nama: 'Tercampur sampah', harus: 'Bahan ditahan', aturan: ['R2'], ubah: { campur: 'ya' }, cek: (h) => h.status === 'ditahan' },
    { nama: 'Ada gejala penyakit', harus: 'Bahan ditahan', aturan: ['R3'], ubah: { sakit: 'ya' }, cek: (h) => h.status === 'ditahan' },
    { nama: 'Ranting dari tepi jalan', harus: 'Lanjut dengan tanda uji logam berat', aturan: ['R4'], ubah: { jalan: 'ya' }, cek: (h) => h.status === 'lolos' && h.tanda.length === 1 },
    { nama: 'Cabang bertanah, alat pirolisis ada', harus: 'Biochar dikeluarkan', aturan: ['R5'], ubah: { bahan: 'cabang', tanah: 'ya' }, cek: (h) => h.status === 'lolos' && !ada(h, 'biochar') },
    { nama: 'Daun tanpa alat pirolisis', harus: 'Biochar dikeluarkan', aturan: ['R6'], ubah: { bahan: 'daun', pirolisis: false }, cek: (h) => h.status === 'lolos' && !ada(h, 'biochar') },
    { nama: 'Daun tanpa tempat pengomposan', harus: 'Kompos dikeluarkan', aturan: ['R7'], ubah: { bahan: 'daun', komposter: false }, cek: (h) => h.status === 'lolos' && !ada(h, 'kompos') },
    { nama: 'Ranting tanpa alat apa pun', harus: 'Bahan ditahan, belum ada jalur', aturan: ['R6', 'R7', 'R8', 'R9'], ubah: { pencacah: false, komposter: false, pirolisis: false }, cek: (h) => h.status === 'tanpa-jalur' },
    { nama: 'Jawaban "Tidak tahu" soal penyakit', harus: 'Bahan ditahan', aturan: ['R10'], ubah: { sakit: 'tt' }, cek: (h) => h.status === 'ditahan' },
    { nama: 'Rumput kena racun rumput', harus: 'Bahan ditahan', aturan: ['R2'], ubah: { bahan: 'rumput', kimia: 'ya' }, cek: (h) => h.status === 'ditahan' },
    { nama: 'Daun berbercak, semua alat ada', harus: 'Mulsa dikeluarkan, kompos wajib panas', aturan: ['R12'], ubah: { bahan: 'daun', bercak: 'ya' }, cek: (h) => h.status === 'lolos' && !ada(h, 'mulsa') && ada(h, 'kompos') },
    { nama: 'Sudah pasti ditahan, kebutuhan belum diisi', harus: 'Langsung ditahan tanpa pertanyaan lain', aturan: ['R3'], ubah: { sakit: 'ya', butuh: null, tanah: null }, cek: (h) => h.status === 'ditahan' }
  ];
  const jalankan = (putuskan) => SKENARIO.map((s) => {
    const h = putuskan({ ...aman, ...s.ubah });
    const muncul = kode(h);
    return { ...s, hasil: h, muncul, sesuai: s.cek(h) && muncul.join() === s.aturan.join() };
  });
  const api = { SKENARIO, aman, jalankan };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else akar.SERA_UJI = api;
})(typeof window !== 'undefined' ? window : globalThis);
