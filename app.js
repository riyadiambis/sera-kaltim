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
  const HASIL = [...Object.values(JALUR), 'Ditahan'], MAKS_KG = 5000, MAKS_CATATAN = 500;
  const pilih = (v, daftar) => (daftar.includes(v) ? v : null);
  const beratSah = (v) => /^\d{1,4}$/.test(String(v)) && +v >= 1 && +v <= MAKS_KG;
  // Hanya catatan yang bentuknya benar yang dipakai. Isinya dibangun ulang, tidak disalin mentah.
  const rapikan = (r) => {
    if (!r || typeof r !== 'object' || !/^SR-\d{3,6}$/.test(r.id) || !Object.hasOwn(BAHAN, r.bahan) || typeof r.kg !== 'number' || !beratSah(r.kg) || !HASIL.includes(r.hasil)) return null;
    const j = r.jawaban && typeof r.jawaban === 'object' ? r.jawaban : null, t = r.alat && typeof r.alat === 'object' ? r.alat : null;
    return {
      id: r.id, bahan: r.bahan, kg: r.kg, hasil: r.hasil, lokasi: typeof r.lokasi === 'string' ? r.lokasi.slice(0, 60) : '',
      kondisi: pilih(r.kondisi, ['kering', 'basah']), butuh: typeof r.butuh === 'string' && Object.hasOwn(BUTUH, r.butuh) ? r.butuh : null,
      waktu: typeof r.waktu === 'string' && !Number.isNaN(Date.parse(r.waktu)) ? r.waktu : null,
      stabil: typeof r.stabil === 'number' && r.stabil >= 0 && r.stabil <= 100 ? r.stabil : null,
      aturan: Array.isArray(r.aturan) ? r.aturan.filter((k) => /^R\d{1,2}$/.test(k)).slice(0, 12) : [],
      jawaban: j && Object.fromEntries(PERTANYAAN.map((k) => [k, pilih(j[k], ['ya', 'tidak', 'tt'])])),
      alat: t && { pencacah: t.pencacah === true, komposter: t.komposter === true, pirolisis: t.pirolisis === true }
    };
  };
  const baca = () => {
    try {
      const d = JSON.parse(localStorage.getItem(SIMPANAN));
      const sah = Array.isArray(d) ? d.slice(0, MAKS_CATATAN).map(rapikan).filter(Boolean) : [];
      return sah.length ? sah : null;
    } catch { return null; }
  };
  const CONTOH_SAH = CONTOH.map(rapikan);
  const muat = () => baca() || CONTOH_SAH;
  const tulis = (log) => { try { if (log) localStorage.setItem(SIMPANAN, JSON.stringify(log)); else localStorage.removeItem(SIMPANAN); return true; } catch { return false; } };

  const KOSONG = { lokasi: '', berat: 100, kondisi: 'kering', asal: null, campur: null, sakit: null, jalan: null, tanah: null, butuh: null };
  let S = { screen: 'beranda', bahan: 'ranting', ...KOSONG, pencacah: true, komposter: true, pirolisis: false, masuk: true, statButuh: 'pupuk', rinciId: null, yakin: false, gagalSimpan: false, log: muat() };
  let jeda;
  const set = (o) => () => ubah(o);
  const TANYA = {
    asal: { teks: 'Asal bahannya diketahui?', tahan: ['tidak'], pesan: { tidak: 'Bahan akan ditahan.' } },
    campur: { teks: 'Tercampur sampah, oli, atau bahan kimia?', tahan: ['ya', 'tt'], pesan: { ya: 'Bahan akan ditahan.', tt: 'Ditahan dulu sampai jelas.' } },
    sakit: { teks: 'Ada bercak, jamur, atau hama?', tahan: ['ya', 'tt'], pesan: { ya: 'Bahan akan ditahan.', tt: 'Ditahan dulu sampai jelas.' } },
    jalan: { teks: 'Diambil dari tepi jalan raya?', tahan: [], pesan: { ya: 'Lanjut, tapi perlu uji logam berat.', tt: 'Lanjut, tapi perlu uji logam berat.' } },
    tanah: { teks: 'Banyak tanah atau pasir menempel?', tahan: [], pesan: { ya: 'Jalur biochar akan dicoret.', tt: 'Jalur biochar akan dicoret.' } }
  };

  const nomorBaru = (log) => 'SR-' + String(Math.max(...log.map((r) => +r.id.slice(3))) + 1).padStart(3, '0');
  const persen = (v) => (v > 99 && v < 100 ? 'lebih dari 99' : Math.round(v)) + '%';
  const JAWAB = { ya: 'Ya', tidak: 'Tidak', tt: 'Tidak tahu' }, KOSONG_TEKS = 'Tidak tercatat';
  const NAMA_ALAT = { pencacah: 'Mesin pencacah', komposter: 'Tempat pengomposan', pirolisis: 'Alat pirolisis' };
  const waktuTeks = (w) => (w ? new Date(w).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : KOSONG_TEKS);
  const barisRiwayat = (log) => log.map((r, i) => {
    const tahan = r.hasil === 'Ditahan', nama = BAHAN[r.bahan].nama;
    return { ...r, nama, lokasi: r.lokasi || KOSONG_TEKS, icon: '#g-' + r.bahan, sudut: susun(i, log.length), cap: tahan ? '6px' : '99px', warna: tahan ? '#8F3407' : '#1F5A17', latar: tahan ? '#FDE3D2' : '#DFF0CC', buka: () => ubah({ screen: 'rinci', rinciId: r.id }) };
  });
  const rincian = (r) => {
    if (!r) return { id: 'Catatan', latar: '#A83A08', judul: '', hasil: 'Tidak ditemukan', ket: 'Catatan ini sudah dihapus.', kelompok: [] };
    const tahan = r.hasil === 'Ditahan', b = (k, v) => ({ k, v });
    return {
      id: r.id, latar: tahan ? '#A83A08' : '#1F5A17', judul: tahan ? 'Keputusan' : 'Rekomendasi', hasil: r.hasil,
      ket: [tahan ? 'Skor tidak dihitung.' : r.stabil === null ? '' : `Unggul di ${persen(r.stabil)} uji.`, r.aturan.includes('R4') ? 'Perlu uji logam berat.' : ''].filter(Boolean).join(' '),
      kelompok: [
        { nama: 'Bahan', isi: [b('Jenis', BAHAN[r.bahan].nama), b('Lokasi', r.lokasi || KOSONG_TEKS), b('Berat', `${r.kg} kg`), b('Kondisi', r.kondisi ? (r.kondisi === 'basah' ? 'Basah' : 'Kering') : KOSONG_TEKS), b('Dicatat', waktuTeks(r.waktu))] },
        { nama: 'Jawaban keamanan', isi: PERTANYAAN.map((k) => b(TANYA[k].teks, (r.jawaban && JAWAB[r.jawaban[k]]) || KOSONG_TEKS)) },
        { nama: 'Dasar keputusan', isi: [b('Kebutuhan taman', r.butuh ? BUTUH[r.butuh].nama : KOSONG_TEKS), b('Alat tersedia', r.alat ? Object.keys(NAMA_ALAT).filter((k) => r.alat[k]).map((k) => NAMA_ALAT[k]).join(', ') || 'Tidak ada' : KOSONG_TEKS), b('Aturan aktif', r.aturan.join(', ') || (r.jawaban ? 'Tidak ada' : KOSONG_TEKS))] }
      ]
    };
  };
  // Tanda kutip di depan mencegah isi sel dijalankan sebagai rumus di Excel
  const sel = (v) => { const s = String(v ?? ''); return '"' + (/^[\s]*[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""') + '"'; };
  const unduh = () => {
    const kolom = ['Nomor', 'Waktu', 'Bahan', 'Berat kg', 'Lokasi', 'Kondisi', 'Kebutuhan taman', ...PERTANYAAN.map((k) => TANYA[k].teks), ...Object.values(NAMA_ALAT), 'Hasil', 'Kestabilan persen', 'Aturan'];
    const baris = S.log.map((r) => [r.id, r.waktu, BAHAN[r.bahan].nama, r.kg, r.lokasi, r.kondisi, r.butuh && BUTUH[r.butuh].nama, ...PERTANYAAN.map((k) => r.jawaban && JAWAB[r.jawaban[k]]), ...Object.keys(NAMA_ALAT).map((k) => r.alat && (r.alat[k] ? 'Ada' : 'Tidak ada')), r.hasil, r.stabil, r.aturan.join(' ')]);
    const url = URL.createObjectURL(new Blob(['\ufeff' + [kolom, ...baris].map((x) => x.map(sel).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'riwayat-sera-kaltim.csv' });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  function data() {
    const B = BAHAN[S.bahan], kayu = S.bahan === 'ranting' || S.bahan === 'cabang';
    const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const h = putuskan(S), beratOk = beratSah(S.berat), lolos = h.status === 'lolos', j = h.pilihan;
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
    const nomor = nomorBaru(S.log);
    const lokasi = S.lokasi.trim(), beranda = S.screen === 'beranda', stat = S.screen === 'stat';
    const baru = { screen: 'bahan', ...KOSONG };

    return {
      isBeranda: beranda, isBahan: S.screen === 'bahan', isCek: S.screen === 'cek', isHasil: S.screen === 'hasil', isStat: stat, isRiwayat: S.screen === 'riwayat', isRinci: S.screen === 'rinci', kembali, adaNav: beranda || stat,
      navA: beranda ? TINTA : '#FFFFFF', navB: stat ? TINTA : '#FFFFFF', navALatar: beranda ? '#C9EB9C' : TINTA, navBLatar: stat ? '#C9EB9C' : TINTA,
      pegas: tenang ? 'none' : `border-radius 420ms ${PEGAS}, transform 420ms ${PEGAS}, background-color 180ms ease-out, color 180ms ease-out`,
      pegasLambat: tenang ? 'none' : `transform 750ms ${PEGAS}`, halus: tenang ? 'none' : 'width 450ms cubic-bezier(0.2, 0, 0, 1), flex-grow 450ms cubic-bezier(0.2, 0, 0, 1)',
      heroPutar: S.masuk ? 'none' : 'scale(0.35) rotate(-120deg)',
      keBeranda: set({ screen: 'beranda' }), keBahan: set({ screen: 'bahan' }), keCek: set({ screen: 'cek' }), keStat: set({ screen: 'stat' }), mulai: set(baru),
      lanjutCek: () => { if (lokasi && beratOk) ubah({ screen: 'cek' }); },
      keHasil: () => {
        if (belum) return;
        ubah({ screen: 'hasil', masuk: tenang });
        clearTimeout(jeda);
        if (!tenang) jeda = setTimeout(() => ubah({ masuk: true }), 60);
      },
      lokasi: S.lokasi, ketikLokasi: (e) => ubah({ lokasi: e.target.value }), belumBahan: !lokasi || !beratOk, ketikBerat: (e) => ubah({ berat: e.target.value }),
      teksLanjut: !lokasi ? 'Isi lokasinya dulu' : !beratOk ? `Berat harus 1 sampai ${MAKS_KG} kg` : 'Lanjut cek keamanan', latarLanjut: lokasi && beratOk ? HIJAU : '#C9D3BC', warnaLanjut: lokasi && beratOk ? '#FFFFFF' : '#3B4635',
      belumLengkap: belum, teksHasil: belum ? `Jawab semua dulu (${terjawab}/${wajib.length})` : 'Lihat hasil', latarHasil: belum ? '#C9D3BC' : HIJAU, warnaHasil: belum ? '#3B4635' : '#FFFFFF',
      total: total.toLocaleString('id-ID'), diolah: diolah.toLocaleString('id-ID'), persenTeks: Math.round(bagian * 100) + '%', gel: gelombang(3 + bagian * 300), gelTrack: Math.min(303, 3 + bagian * 300 + 14).toFixed(0),
      bahanList: Object.keys(BAHAN).map((k, i) => {
        const on = k === S.bahan;
        return { ...BAHAN[k], icon: '#g-' + k, aktif: on, pilih: set({ bahan: k }), cepat: set({ ...baru, bahan: k }),
          sudut: ['30px 10px 10px 10px', '10px 30px 10px 10px', '10px 10px 10px 30px', '10px 10px 30px 10px'][i],
          bentuk: on ? '56px' : '26px', latar: on ? '#1F5A17' : BAHAN[k].warna, teks: on ? '#FFFFFF' : TINTA, alas: on ? '#F6CB62' : BAHAN[k].warna, putar: on ? 'none' : 'scale(0.6) rotate(-60deg)',
          tabBentuk: sambung(i, 4, on), tabLatar: on ? HIJAU : DIAM, tabWarna: on ? '#FFFFFF' : TINTA };
      }),
      riwayat: barisRiwayat(S.log.slice(0, 3)), riwayatSemua: S.screen === 'riwayat' ? barisRiwayat(S.log) : [], jumlahRiwayat: S.log.length,
      keRiwayat: set({ screen: 'riwayat', yakin: false }), rinci: S.screen === 'rinci' ? rincian(S.log.find((r) => r.id === S.rinciId)) : { kelompok: [] },
      gagalSimpan: S.gagalSimpan, biasa: !S.yakin, yakinHapus: S.yakin, tanyaHapus: set({ yakin: true }), batalHapus: set({ yakin: false }), unduh,
      bisaReset: S.log !== CONTOH_SAH, reset: () => { tulis(null); ubah({ log: CONTOH_SAH, yakin: false, gagalSimpan: false }); },
      berat: S.berat, kurang: set({ berat: Math.max(1, (+S.berat || 0) - 25) }), tambah: set({ berat: Math.min(MAKS_KG, Math.max(0, +S.berat || 0) + 25) }),
      kondisiList: [['kering', 'Kering'], ['basah', 'Basah']].map(([k, nama], i) => ({ nama, bentuk: sambung(i, 2, S.kondisi === k), aktif: S.kondisi === k, pilih: set({ kondisi: k }), latar: S.kondisi === k ? HIJAU : DIAM, warna: S.kondisi === k ? '#FFFFFF' : TINTA })),
      ringkas: `${B.nama.toLowerCase()} ${S.berat} kg`, tanya, butuhList: pilihButuh(S.butuh, 'butuh'), statButuhList: pilihButuh(S.statButuh, 'statButuh'),
      alatList: [['pencacah', 'Mesin pencacah'], ['komposter', 'Tempat pengomposan'], ['pirolisis', 'Alat pirolisis']].map(([k, nama], i) => ({ nama, ada: S[k], ubah: set({ [k]: !S[k] }), sudut: susun(i, 3), sakelar: S[k] ? 'radial-gradient(circle at 41px 17px, #FFFFFF 0 12px, transparent 12.6px) #2A7420' : 'radial-gradient(circle at 17px 17px, #55614E 0 8px, transparent 8.6px) #DDE8CC' })),
      lolos, tahan: !lolos, nomor,
      juara: lolos ? { nama: JALUR[j], ukuran: j === 'mulsa' ? '58px' : '45px', icon: '#g-' + j, alasan: alasan[j], langkah: langkah[j] } : { nama: '', ukuran: '45px', icon: '#g-mulsa', alasan: '', langkah: [] },
      teksStabil: !lolos ? '' : h.layak.length === 1 ? 'Satu-satunya jalur yang memenuhi syarat' : `Kestabilan ${h.stabil >= 80 ? 'tinggi' : h.stabil >= 60 ? 'sedang' : 'rendah'}, unggul di ${persen(h.stabil)} uji`,
      skor, adaTanda: lolos && h.tanda.length > 0, tandaTeks: lolos && h.tanda[0] ? h.tanda[0].teks : '',
      adaCoret: lolos && h.coret.length > 0, coret: (h.coret || []).map((c) => ({ ...c, nama: JALUR[c.jalur] })),
      tahanJudul: h.status === 'tanpa-jalur' ? 'Belum ada jalur' : 'Ditahan dulu', tahanSebab: h.sebab || [], tahanLangkah: lolos || h.status === 'belum' ? [] : tahanLangkah,
      simpan: () => {
        clearTimeout(jeda);
        if (h.status === 'belum' || !lokasi || !beratOk) return;
        // Baca ulang dulu, supaya catatan dari tab lain tidak tertimpa
        const dasar = baca() || S.log;
        const log = [rapikan({
          id: nomorBaru(dasar), bahan: S.bahan, kg: +S.berat, lokasi, kondisi: S.kondisi, butuh: S.butuh, waktu: new Date().toISOString(),
          jawaban: Object.fromEntries(PERTANYAAN.map((k) => [k, S[k]])), alat: { pencacah: S.pencacah, komposter: S.komposter, pirolisis: S.pirolisis },
          hasil: lolos ? JALUR[j] : 'Ditahan', stabil: lolos && h.layak.length > 1 ? h.stabil : null, aturan: [...new Set([...(h.sebab || []), ...(h.coret || []), ...(h.tanda || [])].map((x) => x.kode))]
        }), ...dasar].slice(0, MAKS_CATATAN);
        ubah({ screen: 'beranda', gagalSimpan: !tulis(log), log, ...KOSONG });
      },
      stTop: { nama: JALUR[top], teks: pct[top] + '%' },
      stBar: semua.map((x, i) => ({ label: `${JALUR[x]} ${pct[x]}%`, persen: Math.max(pct[x], 1), sudut: sambung(i, 3, false).replaceAll('30px', '22px').replaceAll('10px', '6px'), warna: { ...WARNA, kompos: '#C48A4C', biochar: '#DDE8CC' }[x] })),
      stSken: KRITERIA.map((nama, i) => { const w = terbaik(tabelStat, semua, [0, 1, 2, 3].map((q) => (q === i ? 0.7 : 0.1))); return { nama, juara: JALUR[w], icon: '#g-' + w, sudut: susun(i, 4) }; })
    };
  }
  const cetakan = document.getElementById('cetakan'), wadah = document.getElementById('app');
  const gambarUlang = () => window.gambar(cetakan, wadah, data(), S.screen + (S.screen === 'rinci' ? S.rinciId : ''));
  // Setiap pindah layar masuk ke riwayat browser, jadi tombol kembali di HP tetap di dalam aplikasi
  let dalam = 0;
  function ubah(o) {
    const pindah = o.screen && o.screen !== S.screen;
    S = { ...S, ...o };
    if (pindah) { dalam += 1; history.pushState({ screen: S.screen, rinciId: S.rinciId, dalam }, ''); }
    gambarUlang();
  }
  function kembali() { if (dalam > 0) history.back(); else ubah({ screen: 'beranda' }); }
  addEventListener('popstate', (e) => {
    const t = e.state || { screen: 'beranda', dalam: 0 };
    dalam = t.dalam || 0;
    let layar = t.screen;
    if ((layar === 'cek' || layar === 'hasil') && (!S.lokasi.trim() || !beratSah(S.berat))) layar = 'beranda';
    if (layar === 'hasil' && putuskan(S).status === 'belum') layar = 'cek';
    S = { ...S, screen: layar, rinciId: t.rinciId ?? S.rinciId, masuk: true, yakin: false };
    gambarUlang();
  });
  addEventListener('storage', (e) => { if (e.key === SIMPANAN || e.key === null) { S = { ...S, log: muat() }; gambarUlang(); } });
  history.replaceState({ screen: 'beranda', dalam: 0 }, '');
  gambarUlang();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
