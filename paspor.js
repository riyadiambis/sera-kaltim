// Paspor batch: seluruh catatan disimpan di dalam kode QR, jadi bisa dibuka di HP lain tanpa server.
// Bagian setelah tanda # tidak pernah dikirim browser ke server mana pun.
(function (akar) {
  // Isinya dipadatkan jadi kode pendek dipisah titik koma, supaya kotak QR tetap besar dan mudah dipindai
  const T = ['asal', 'campur', 'sakit', 'jalan', 'tanah', 'kimia', 'bercak'], A = ['pencacah', 'komposter', 'pirolisis'];
  const BAHAN = ['daun', 'rumput', 'ranting', 'cabang'], HASIL = ['Kompos', 'Mulsa', 'Biochar', 'Ditahan'], SATUAN = ['kg', 'ton', 'karung', 'pikap'], KONDISI = ['kering', 'basah'], BUTUH = ['pupuk', 'penutup', 'perbaikan'], JAWAB = ['ya', 'tidak', 'tt'];
  const no = (daftar, v) => (daftar.includes(v) ? daftar.indexOf(v) : '');
  const ke = (daftar, x) => (/^\d$/.test(x) ? daftar[+x] : null);
  const angka = (x) => (/^-?\d+(\.\d+)?$/.test(x) ? +x : null);
  const bungkus = (r) => [1, r.id.slice(3), no(BAHAN, r.bahan), r.kg, no(HASIL, r.hasil), ...(r.titik || ['', '']), ...(r.takar ? [r.takar.n, no(SATUAN, r.takar.satuan)] : ['', '']), no(KONDISI, r.kondisi), no(BUTUH, r.butuh),
    r.waktu ? Math.round(Date.parse(r.waktu) / 60000) : '', r.stabil ?? '', r.aturan.map((k) => k.slice(1)).join('.'), r.jawaban ? T.map((k) => (r.jawaban[k] ? no(JAWAB, r.jawaban[k]) : '-')).join('') : '', r.alat ? A.map((k) => +r.alat[k]).join('') : '', encodeURIComponent(r.lokasi)].join(';');
  // Mengembalikan objek mentah. Pemakainya wajib memeriksa bentuknya lagi.
  const bongkar = (s) => {
    try {
      const x = typeof s === 'string' && s.length < 800 ? s.split(';') : [];
      // Paspor lama hanya berisi lima jawaban
      if (x.length !== 17 || x[0] !== '1') return null;
      return { id: 'SR-' + x[1], bahan: ke(BAHAN, x[2]), kg: angka(x[3]), hasil: ke(HASIL, x[4]), titik: [angka(x[5]), angka(x[6])], takar: { n: angka(x[7]), satuan: ke(SATUAN, x[8]) }, kondisi: ke(KONDISI, x[9]), butuh: ke(BUTUH, x[10]),
        waktu: angka(x[11]) ? new Date(+x[11] * 60000).toISOString() : null, stabil: angka(x[12]), aturan: x[13].split('.').map((k) => 'R' + k),
        jawaban: x[14].length === 5 || x[14].length === T.length ? Object.fromEntries(T.map((k, i) => [k, ke(JAWAB, x[14][i])])) : null, alat: x[15].length === 3 ? Object.fromEntries(A.map((k, i) => [k, x[15][i] === '1'])) : null, lokasi: decodeURIComponent(x[16]) };
    } catch { return null; }
  };
  const gambarQR = (teks) => {
    const q = akar.qrcode(0, 'M'); q.addData(teks); q.make();
    const n = q.getModuleCount(); let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 4} ${y + 4}h1v1h-1z`;
    return { d, kotak: `0 0 ${n + 8} ${n + 8}` };
  };
  akar.PASPOR = { bungkus, bongkar, gambarQR };
})(window);
