(() => {
  const { JALUR, KRITERIA, BUTUH, TPA, RATA, PERTANYAAN, tengah, nilai, terbaik, menang, putuskan } = window.SERA;
  const BAHAN = {
    daun: { nama: 'Daun', warna: '#FBE6AE' }, rumput: { nama: 'Rumput', warna: '#D3EBB4' },
    ranting: { nama: 'Ranting', warna: '#F5D9BF' }, cabang: { nama: 'Cabang', warna: '#E9DDCB' }
  };
  const WARNA = { kompos: '#8A5A33', mulsa: '#E0A233', biochar: '#3D443B' };
  const PEGAS = 'linear(0, 0.3 8%, 0.76 19%, 1.02 28%, 1.09 36%, 1.08 44%, 1 60%, 0.985 70%, 1)';
  const HIJAU = '#2A7420', DIAM = '#DDE8CC', TINTA = '#16210F';
  const susun = (i, n) => `${i ? 8 : 26}px ${i ? 8 : 26}px ${i < n - 1 ? 8 : 26}px ${i < n - 1 ? 8 : 26}px`;
  const sambung = (i, n, on) => (on ? '30px 30px 30px 30px' : `${i ? 10 : 30}px ${i < n - 1 ? 10 : 30}px ${i < n - 1 ? 10 : 30}px ${i ? 10 : 30}px`);
  const gelombang = (x) => { let d = 'M3 10'; for (let q = 4; q <= x; q += 2) d += `L${q} ${(10 + 4.5 * Math.sin((q - 3) / 5.2)).toFixed(1)}`; return d; };

  // Riwayat hanya tersimpan di browser yang dipakai
  const SIMPANAN = 'sera-kaltim-riwayat';
  const CONTOH = [
    { id: 'SR-003', bahan: 'ranting', kg: 200, lokasi: 'Taman contoh A', hasil: 'Mulsa' },
    { id: 'SR-002', bahan: 'daun', kg: 90, lokasi: 'Jalan contoh B', hasil: 'Ditahan' },
    { id: 'SR-001', bahan: 'rumput', kg: 125, lokasi: 'Taman contoh A', hasil: 'Kompos' }
  ];
  const muat = () => {
    try {
      const d = JSON.parse(localStorage.getItem(SIMPANAN));
      if (Array.isArray(d) && d.length && d.every((r) => r && BAHAN[r.bahan] && r.kg > 0 && /^SR-\d+$/.test(r.id))) return d;
    } catch { /* penyimpanan tidak tersedia */ }
    return CONTOH;
  };
  const tulis = (log) => { try { log ? localStorage.setItem(SIMPANAN, JSON.stringify(log)) : localStorage.removeItem(SIMPANAN); } catch { /* abaikan */ } };

  const KOSONG = { lokasi: '', berat: 100, kondisi: 'kering', asal: null, campur: null, sakit: null, jalan: null, tanah: null, butuh: null };
  let S = { screen: 'beranda', bahan: 'ranting', ...KOSONG, pencacah: true, komposter: true, pirolisis: false, masuk: true, statButuh: 'pupuk', log: muat() };
  let jeda;
  const set = (o) => () => ubah(o);
  const TANYA = {
    asal: { teks: 'Asal bahannya diketahui?', tahan: ['tidak'], pesan: { tidak: 'Bahan akan ditahan.' } },
    campur: { teks: 'Tercampur sampah, oli, atau bahan kimia?', tahan: ['ya', 'tt'], pesan: { ya: 'Bahan akan ditahan.', tt: 'Ditahan dulu sampai jelas.' } },
    sakit: { teks: 'Ada bercak, jamur, atau hama?', tahan: ['ya', 'tt'], pesan: { ya: 'Bahan akan ditahan.', tt: 'Ditahan dulu sampai jelas.' } },
    jalan: { teks: 'Diambil dari tepi jalan raya?', tahan: [], pesan: { ya: 'Lanjut, tapi perlu uji logam berat.', tt: 'Lanjut, tapi perlu uji logam berat.' } },
    tanah: { teks: 'Banyak tanah atau pasir menempel?', tahan: [], pesan: { ya: 'Jalur biochar akan dicoret.', tt: 'Jalur biochar akan dicoret.' } }
  };

  function data() {
    const B = BAHAN[S.bahan], kayu = S.bahan === 'ranting' || S.bahan === 'cabang';
    const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const h = putuskan(S), lolos = h.status === 'lolos', j = h.pilihan;
    const alasan = {
      kompos: `${B.nama} ini lolos penyaringan, dan tempat pengomposan tersedia.`,
      mulsa: kayu ? `${B.nama} bisa dicacah, lalu dipakai menutup tanah taman.` : `${B.nama} bisa ditebar untuk menutup tanah taman.`,
      biochar: `${B.nama} cocok untuk pirolisis, dan alatnya tersedia.`
    };
    const langkah = {
      kompos: [kayu ? 'Cacah bahan sampai kecil' : 'Tumpuk bahan di tempat pengomposan', S.kondisi === 'kering' ? 'Basahi sampai lembap' : 'Campur dengan bahan kering', 'Balik tumpukan secara berkala'],
      mulsa: [kayu ? 'Cacah bahan sampai kecil' : S.kondisi === 'basah' ? 'Jemur sebentar' : 'Ratakan ukuran bahan', 'Tebar di sekitar tanaman', 'Beri jarak dari pangkal batang'],
      biochar: [S.kondisi === 'basah' ? 'Keringkan bahan dulu' : 'Samakan ukuran bahan', 'Olah di alat pirolisis', 'Tahan hasilnya sampai lolos uji mutu']
    };
    const tahanLangkah = h.status === 'ditahan' ? ['Beri tanda "ditahan" dan pisahkan dari bahan lain', ...h.sebab.map((x) => x.langkah)] : ['Simpan di tempat kering dan terpisah', 'Pinjam alat atau kirim ke fasilitas lain', 'Cek ulang setelah alat tersedia'];
    const skor = lolos ? h.peringkat.map((x) => ({ nama: JALUR[x.jalur], nilai: x.nilai, warna: WARNA[x.jalur], tebal: x.jalur === j ? '20px' : '12px' }))
      .concat([{ nama: 'TPA', nilai: Math.round(nilai(TPA, RATA)), warna: '#A9B1A2', tebal: '12px' }]).map((x) => ({ ...x, lebar: S.masuk ? x.nilai + '%' : '0%' })) : [];

    const tanya = PERTANYAAN.map((k, i) => {
      const q = TANYA[k], v = S[k], tahan = q.tahan.includes(v), pesan = q.pesan[v];
      const opsi = [['ya', 'Ya'], ['tidak', 'Tidak']].concat(k === 'asal' ? [] : [['tt', 'Tidak tahu']]);
      return { teks: q.teks, awas: !!pesan, pesan, pesanWarna: tahan ? '#8F3407' : '#5B3E00', sudut: susun(i, PERTANYAAN.length), latar: tahan ? '#FDE3D2' : pesan ? '#FFF3D0' : '#FFFFFF',
        kolom: opsi.length === 2 ? 'repeat(2, minmax(0, 1fr))' : 'minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.35fr)',
        pilihan: opsi.map(([nilaiJ, nama], n) => { const on = v === nilaiJ; return { nama, aktif: on, bentuk: sambung(n, opsi.length, on), latar: on ? (tahan ? '#B0400B' : pesan ? '#7A5200' : HIJAU) : DIAM, warna: on ? '#FFFFFF' : TINTA, pilih: set({ [k]: nilaiJ }) }; }) };
    });
    const pilihButuh = (v, kunci) => Object.keys(BUTUH).map((k, i) => { const on = v === k; return { nama: BUTUH[k].nama, aktif: on, bentuk: sambung(i, 3, on), latar: on ? HIJAU : DIAM, warna: on ? '#FFFFFF' : TINTA, pilih: set({ [kunci]: k }) }; });
    const wajib = [...PERTANYAAN, 'butuh'], terjawab = wajib.filter((k) => S[k]).length, belum = terjawab < wajib.length;

    const semua = Object.keys(JALUR), n = menang(S.bahan, S.statButuh, semua), tabelStat = tengah(S.bahan, S.statButuh);
    const top = semua.reduce((a, x) => (n[x] > n[a] ? x : a), semua[0]);
    const pct = {};
    semua.forEach((x) => { pct[x] = Math.round(n[x] / 10); });
    pct[top] = 100 - semua.filter((x) => x !== top).reduce((a, x) => a + pct[x], 0);
    const total = S.log.reduce((a, r) => a + r.kg, 0), diolah = S.log.filter((r) => r.hasil !== 'Ditahan').reduce((a, r) => a + r.kg, 0);
    const bagian = total ? diolah / total : 0;
    const nomor = 'SR-' + String(Math.max(...S.log.map((r) => +r.id.slice(3))) + 1).padStart(3, '0');
    const lokasi = S.lokasi.trim(), beranda = S.screen === 'beranda', stat = S.screen === 'stat';
    const baru = { screen: 'bahan', ...KOSONG };

    return {
      isBeranda: beranda, isBahan: S.screen === 'bahan', isCek: S.screen === 'cek', isHasil: S.screen === 'hasil', isStat: stat, adaNav: beranda || stat,
      navA: beranda ? TINTA : '#FFFFFF', navB: stat ? TINTA : '#FFFFFF', navALatar: beranda ? '#C9EB9C' : TINTA, navBLatar: stat ? '#C9EB9C' : TINTA,
      pegas: tenang ? 'none' : `border-radius 420ms ${PEGAS}, transform 420ms ${PEGAS}, background-color 180ms ease-out, color 180ms ease-out`,
      pegasLambat: tenang ? 'none' : `transform 750ms ${PEGAS}`, halus: tenang ? 'none' : 'width 450ms cubic-bezier(0.2, 0, 0, 1), flex-grow 450ms cubic-bezier(0.2, 0, 0, 1)',
      heroPutar: S.masuk ? 'none' : 'scale(0.35) rotate(-120deg)',
      keBeranda: set({ screen: 'beranda' }), keBahan: set({ screen: 'bahan' }), keCek: set({ screen: 'cek' }), keStat: set({ screen: 'stat' }), mulai: set(baru),
      lanjutCek: () => { if (lokasi) ubah({ screen: 'cek' }); },
      keHasil: () => {
        if (belum) return;
        ubah({ screen: 'hasil', masuk: tenang });
        clearTimeout(jeda);
        if (!tenang) jeda = setTimeout(() => ubah({ masuk: true }), 60);
      },
      lokasi: S.lokasi, ketikLokasi: (e) => ubah({ lokasi: e.target.value }), kosongLokasi: !lokasi,
      teksLanjut: lokasi ? 'Lanjut cek keamanan' : 'Isi lokasinya dulu', latarLanjut: lokasi ? HIJAU : '#C9D3BC', warnaLanjut: lokasi ? '#FFFFFF' : '#3B4635',
      belumLengkap: belum, teksHasil: belum ? `Jawab semua dulu (${terjawab}/${wajib.length})` : 'Lihat hasil', latarHasil: belum ? '#C9D3BC' : HIJAU, warnaHasil: belum ? '#3B4635' : '#FFFFFF',
      total: total.toLocaleString('id-ID'), diolah: diolah.toLocaleString('id-ID'), persenTeks: Math.round(bagian * 100) + '%', gel: gelombang(3 + bagian * 300), gelTrack: Math.min(303, 3 + bagian * 300 + 14).toFixed(0),
      bahanList: Object.keys(BAHAN).map((k, i) => {
        const on = k === S.bahan;
        return { ...BAHAN[k], icon: '#g-' + k, aktif: on, pilih: set({ bahan: k }), cepat: set({ ...baru, bahan: k }),
          sudut: ['30px 10px 10px 10px', '10px 30px 10px 10px', '10px 10px 10px 30px', '10px 10px 30px 10px'][i],
          bentuk: on ? '56px' : '26px', latar: on ? '#1F5A17' : BAHAN[k].warna, teks: on ? '#FFFFFF' : TINTA, alas: on ? '#F6CB62' : BAHAN[k].warna, putar: on ? 'none' : 'scale(0.6) rotate(-60deg)',
          tabBentuk: sambung(i, 4, on), tabLatar: on ? HIJAU : DIAM, tabWarna: on ? '#FFFFFF' : TINTA };
      }),
      riwayat: S.log.slice(0, 5).map((r, i) => ({ ...r, nama: BAHAN[r.bahan].nama, icon: '#g-' + r.bahan, sudut: susun(i, Math.min(5, S.log.length)), cap: r.hasil === 'Ditahan' ? '6px' : '99px', warna: r.hasil === 'Ditahan' ? '#8F3407' : '#1F5A17', latar: r.hasil === 'Ditahan' ? '#FDE3D2' : '#DFF0CC' })),
      bisaReset: S.log !== CONTOH, reset: () => { tulis(null); ubah({ log: CONTOH }); },
      berat: S.berat, kurang: set({ berat: Math.max(25, S.berat - 25) }), tambah: set({ berat: Math.min(5000, S.berat + 25) }),
      kondisiList: [['kering', 'Kering'], ['basah', 'Basah']].map(([k, nama], i) => ({ nama, bentuk: sambung(i, 2, S.kondisi === k), aktif: S.kondisi === k, pilih: set({ kondisi: k }), latar: S.kondisi === k ? HIJAU : DIAM, warna: S.kondisi === k ? '#FFFFFF' : TINTA })),
      ringkas: `${B.nama.toLowerCase()} ${S.berat} kg`, tanya, butuhList: pilihButuh(S.butuh, 'butuh'), statButuhList: pilihButuh(S.statButuh, 'statButuh'),
      alatList: [['pencacah', 'Mesin pencacah'], ['komposter', 'Tempat pengomposan'], ['pirolisis', 'Alat pirolisis']].map(([k, nama], i) => ({ nama, ada: S[k], ubah: set({ [k]: !S[k] }), sudut: susun(i, 3), sakelar: S[k] ? 'radial-gradient(circle at 41px 17px, #FFFFFF 0 12px, transparent 12.6px) #2A7420' : 'radial-gradient(circle at 17px 17px, #55614E 0 8px, transparent 8.6px) #DDE8CC' })),
      lolos, tahan: !lolos, nomor,
      juara: lolos ? { nama: JALUR[j], ukuran: j === 'mulsa' ? '58px' : '45px', icon: '#g-' + j, alasan: alasan[j], langkah: langkah[j] } : { nama: '', ukuran: '45px', icon: '#g-mulsa', alasan: '', langkah: [] },
      teksStabil: !lolos ? '' : h.layak.length === 1 ? 'Satu-satunya jalur yang memenuhi syarat' : `Kestabilan ${h.stabil >= 80 ? 'tinggi' : h.stabil >= 60 ? 'sedang' : 'rendah'}, unggul di ${h.stabil > 99 && h.stabil < 100 ? 'lebih dari 99' : Math.round(h.stabil)}% uji`,
      skor, adaTanda: lolos && h.tanda.length > 0, tandaTeks: lolos && h.tanda[0] ? h.tanda[0].teks : '',
      adaCoret: lolos && h.coret.length > 0, coret: (h.coret || []).map((c) => ({ ...c, nama: JALUR[c.jalur] })),
      tahanJudul: h.status === 'tanpa-jalur' ? 'Belum ada jalur' : 'Ditahan dulu', tahanSebab: h.sebab || [], tahanLangkah: lolos || h.status === 'belum' ? [] : tahanLangkah,
      simpan: () => {
        clearTimeout(jeda);
        const log = [{ id: nomor, bahan: S.bahan, kg: S.berat, lokasi, hasil: lolos ? JALUR[j] : 'Ditahan', aturan: [...(h.sebab || []), ...(h.coret || []), ...(h.tanda || [])].map((x) => x.kode), waktu: new Date().toISOString() }, ...S.log];
        tulis(log);
        ubah({ screen: 'beranda', log, ...KOSONG });
      },
      stTop: { nama: JALUR[top], teks: pct[top] + '%' },
      stBar: semua.map((x, i) => ({ label: `${JALUR[x]} ${pct[x]}%`, persen: Math.max(pct[x], 1), sudut: sambung(i, 3, false).replaceAll('30px', '22px').replaceAll('10px', '6px'), warna: { ...WARNA, kompos: '#C48A4C', biochar: '#DDE8CC' }[x] })),
      stSken: KRITERIA.map((nama, i) => { const w = terbaik(tabelStat, semua, [0, 1, 2, 3].map((q) => (q === i ? 0.7 : 0.1))); return { nama, juara: JALUR[w], icon: '#g-' + w, sudut: susun(i, 4) }; })
    };
  }
  const cetakan = document.getElementById('cetakan'), wadah = document.getElementById('app');
  function ubah(o) { S = { ...S, ...o }; window.gambar(cetakan, wadah, data(), S.screen); }
  ubah({});
})();
