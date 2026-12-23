(() => {
  const { JALUR, KRITERIA, BUTUH, TPA, RATA, PERTANYAAN, ditanya, tengah, nilai, terbaik, menang, putuskan } = window.SERA;
  const { TAMAN, PUSAT, SATUAN, keKg, geser, namaTempat, jarak, terdekat, diSamarinda } = window.LAPANGAN, { bungkus, bongkar, gambarQR } = window.PASPOR, PETA = window.PETA, OLAH = window.OLAH, FOTO = window.FOTO, LAPORAN = window.LAPORAN, KIRIM = window.KIRIM, MALAM = window.MALAM;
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
    { id: 'SR-003', bahan: 'ranting', kg: 200, lokasi: 'Taman Samarendah (contoh)', titik: TAMAN[0].titik, hasil: 'Mulsa' },
    { id: 'SR-002', bahan: 'daun', kg: 90, lokasi: 'Polder Air Hitam (contoh)', titik: TAMAN[4].titik, hasil: 'Ditahan' },
    { id: 'SR-001', bahan: 'rumput', kg: 125, lokasi: 'Taman Cerdas (contoh)', titik: TAMAN[1].titik, hasil: 'Kompos' }
  ];
  const TAHAP = { siap: 'Belum diolah', proses: 'Sedang diolah', selesai: 'Selesai' };
  const HASIL = [...Object.values(JALUR), 'Ditahan'], MAKS_KG = 5000, MAKS_CATATAN = 2000;
  const pilih = (v, daftar) => (daftar.includes(v) ? v : null);
  const beratSah = (v) => /^\d{1,4}(\.\d)?$/.test(String(v)) && +v >= 0.1 && +v <= MAKS_KG;
  const ang = (x) => x.toLocaleString('id-ID');
  const titikSah = (t) => (Array.isArray(t) && t.length === 2 && t.every((x) => typeof x === 'number' && Number.isFinite(x)) && Math.abs(t[0]) <= 85 && Math.abs(t[1]) <= 180 ? t.map((x) => +x.toFixed(5)) : null);
  const takarSah = (t) => (t && typeof t === 'object' && typeof t.n === 'number' && t.n > 0 && t.n <= 5000 && typeof t.satuan === 'string' && Object.hasOwn(SATUAN, t.satuan) ? { n: t.n, satuan: t.satuan } : null);
  // Hanya catatan yang bentuknya benar yang dipakai. Isinya dibangun ulang, tidak disalin mentah.
  const idSah = (v) => (/^SR-\d{3,8}$/.test(v) ? v : null);
  const hariIni = () => new Date().toLocaleDateString('sv-SE');
  const tanggalSah = (v) => (/^20\d\d-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) && v <= hariIni() ? v : null);
  const rapikan = (r) => {
    if (!r || typeof r !== 'object' || !idSah(r.id) || !Object.hasOwn(BAHAN, r.bahan) || typeof r.kg !== 'number' || !beratSah(r.kg) || !HASIL.includes(r.hasil)) return null;
    const j = r.jawaban && typeof r.jawaban === 'object' ? r.jawaban : null, t = r.alat && typeof r.alat === 'object' ? r.alat : null;
    return {
      id: r.id, bahan: r.bahan, kg: r.kg, hasil: r.hasil, lokasi: typeof r.lokasi === 'string' ? r.lokasi.slice(0, 60) : '', titik: titikSah(r.titik), takar: takarSah(r.takar),
      kondisi: pilih(r.kondisi, ['kering', 'basah']), butuh: typeof r.butuh === 'string' && Object.hasOwn(BUTUH, r.butuh) ? r.butuh : null,
      waktu: typeof r.waktu === 'string' && !Number.isNaN(Date.parse(r.waktu)) ? r.waktu : null,
      petugas: typeof r.petugas === 'string' ? r.petugas.slice(0, 40) : '', diperiksa: tanggalSah(r.diperiksa), diubah: typeof r.diubah === 'string' && !Number.isNaN(Date.parse(r.diubah)) ? r.diubah : null,
      tahap: r.hasil === 'Ditahan' ? null : pilih(r.tahap, Object.keys(TAHAP)) || 'siap', dari: idSah(r.dari), ganti: idSah(r.ganti),
      setara: r.hasil === 'Ditahan' ? null : pilih(r.setara, Object.values(JALUR)), mutu: r.tahap === 'selesai' ? tanggalSah(r.mutu) : null,
      hari: Number.isInteger(r.hari) && r.hari > 0 && r.hari < 1000 ? r.hari : null, foto: { awal: !!(r.foto && r.foto.awal === true), akhir: !!(r.foto && r.foto.akhir === true) },
      setuju: r.setuju && typeof r.setuju.oleh === 'string' && !Number.isNaN(Date.parse(r.setuju.waktu)) ? { oleh: r.setuju.oleh.slice(0, 40), waktu: r.setuju.waktu } : null, pengirim: typeof r.pengirim === 'string' ? r.pengirim.slice(0, 40) : '',
      stabil: typeof r.stabil === 'number' && r.stabil >= 0 && r.stabil <= 100 ? r.stabil : null,
      aturan: Array.isArray(r.aturan) ? r.aturan.filter((k) => /^R\d{1,2}$/.test(k)).slice(0, 12) : [],
      jawaban: j && Object.fromEntries(PERTANYAAN.map((k) => [k, pilih(j[k], ['ya', 'tidak', 'tt'])])),
      alat: t && { pencacah: t.pencacah === true, komposter: t.komposter === true, pirolisis: t.pirolisis === true }
    };
  };
  const baca = () => {
    try {
      const d = JSON.parse(localStorage.getItem(SIMPANAN));
      const sah = Array.isArray(d) ? d.slice(0, MAKS_CATATAN).map(rapikan).filter((x) => x && (x.waktu || !x.lokasi.endsWith('(contoh)'))) : [];
      return sah.length ? sah : null;
    } catch { return null; }
  };
  const CONTOH_SAH = CONTOH.map(rapikan);
  const muat = () => baca() || CONTOH_SAH;
  // Catatan yang sudah dicek ulang tetap disimpan, tapi tidak dihitung dua kali
  const berlaku = (log) => log.filter((r) => !r.ganti);
  const tulis = (log) => { try { if (log) localStorage.setItem(SIMPANAN, JSON.stringify(log)); else localStorage.removeItem(SIMPANAN); return true; } catch { return false; } };

  const KOSONG = { lokasi: '', titik: null, berat: '', satuan: 'kg', kondisi: 'kering', asal: 'ya', campur: null, kimia: null, sakit: null, bercak: null, jalan: null, tanah: null, butuh: null, tanggal: '', ubahId: null, ulangId: null, pilihan: '' };
  // Pilihan petugas saat dua olahan hampir setara. Hangus sendiri kalau bahan, kebutuhan, atau alatnya berubah.
  const kunciPilihan = (s, layak, j) => [s.bahan, s.butuh, layak.join('-'), j].join('|');
  const jalurDari = (s, h) => (h.setara && h.setara.find((j) => s.pilihan === kunciPilihan(s, h.layak, j))) || (h.setara && OLAH.lebihCepat(h.setara, (j) => hariDari(s, j))) || h.pilihan;
  const kgDari = (s) => keKg(s.berat, s.satuan, s.bahan), kgSah = (s) => beratSah(kgDari(s));

  // Isian yang belum disimpan ikut tersimpan otomatis, jadi tidak hilang kalau aplikasi tertutup
  const ISIAN = 'sera-kaltim-isian', KENAL = 'sera-kaltim-kenal', ALAT = ['pencacah', 'komposter', 'pirolisis'], KAPASITAS = ALAT.map((k) => 'kap_' + k);
  const kapDari = (s) => Object.fromEntries(ALAT.map((k) => [k, s[k] && +s['kap_' + k] > 0 ? +s['kap_' + k] : null]));
  const hariDari = (s, j) => OLAH.hari(j, s.bahan, keKg(s.berat, s.satuan, s.bahan), kapDari(s));
  const adaIsian = (s) => !!(s.ubahId || s.ulangId || s.lokasi.trim() || s.titik || s.butuh || s.asal === 'tidak' || PERTANYAAN.some((k) => k !== 'asal' && s[k]));
  const simpanIsian = (s) => { try { localStorage.setItem(ISIAN, JSON.stringify(Object.fromEntries(['bahan', 'petugas', ...Object.keys(KOSONG), ...ALAT, ...KAPASITAS].map((k) => [k, s[k]])))); } catch { /* penyimpanan penuh atau diblokir */ } };
  const muatIsian = () => {
    const o = {};
    try {
      const d = JSON.parse(localStorage.getItem(ISIAN));
      if (!d || typeof d !== 'object') return o;
      if (typeof d.bahan === 'string' && Object.hasOwn(BAHAN, d.bahan)) o.bahan = d.bahan;
      if (typeof d.lokasi === 'string') o.lokasi = d.lokasi.slice(0, 60);
      o.titik = titikSah(d.titik);
      if (typeof d.petugas === 'string') o.petugas = d.petugas.slice(0, 40);
      o.tanggal = tanggalSah(d.tanggal) || ''; o.ubahId = idSah(d.ubahId); o.ulangId = idSah(d.ulangId); o.pilihan = /^[a-z|-]{1,80}$/.test(d.pilihan) ? d.pilihan : '';
      if (typeof d.satuan === 'string' && Object.hasOwn(SATUAN, d.satuan)) o.satuan = d.satuan;
      if (/^\d{0,4}([.]\d{1,3})?$/.test(String(d.berat))) o.berat = d.berat;
      o.kondisi = pilih(d.kondisi, ['kering', 'basah']) || 'kering';
      PERTANYAAN.forEach((k) => { o[k] = pilih(d[k], ['ya', 'tidak', 'tt']); });
      o.asal = d.asal === 'tidak' ? 'tidak' : 'ya';
      o.butuh = pilih(d.butuh, Object.keys(BUTUH));
      ALAT.forEach((k) => { if (typeof d[k] === 'boolean') o[k] = d[k]; });
      KAPASITAS.forEach((k) => { if (/^\d{1,5}$/.test(String(d[k]))) o[k] = d[k]; });
    } catch { return {}; }
    return o;
  };
  const sudahKenal = () => { try { return localStorage.getItem(KENAL) === '1'; } catch { return true; } };
  const dariQR = location.hash.startsWith('#b=') ? { hasil: rapikan(bongkar(location.hash.slice(3))) } : null;
  let S = { screen: dariQR ? 'paspor' : 'beranda', bahan: 'ranting', ...KOSONG, petugas: '', pencacah: true, komposter: true, pirolisis: false, kap_pencacah: '', kap_komposter: '', kap_pirolisis: '', ...muatIsian(), masuk: true, statButuh: 'pupuk', rinciId: null, petaId: null, bidik: PUSAT, pesanGps: '', namaTitik: '', cariNama: false, menungguNama: false, lokasiOto: '', kenalan: !dariQR && !sudahKenal() ? 1 : 0, bagiTeks: '', yakin: false, akhir: null, bulan: '', unit: '', fotoUrl: {}, pesanFoto: '', akunIsi: {}, pesanAkun: '', sandiBaru: null, daftarAkun: null, sibuk: false, gagalSimpan: false, cari: '', saringBahan: '', saringStatus: '', saringWaktu: '', tampil: 60, log: muat() };
  // Tampilan lebar mengikuti ruang yang tersedia, bukan jenis perangkat. HP rebah tetap memakai tampilan HP karena pendek.
  const mLebar = matchMedia('(min-width: 52.5em) and (min-height: 30em)');
  const lebar = () => mLebar.matches, kerja = () => ['bahan', 'cek', 'alat', 'hasil'].includes(S.screen);
  let jeda, tunda = null;
  const set = (o) => () => ubah(o);
  // Semua jawaban yang aman adalah Tidak, supaya cepat diisi dan tidak membingungkan
  const TANYA = {
    asal: { teks: 'Asal bahannya diketahui?', tahan: [], pesan: {} },
    campur: { teks: 'Ada sampah plastik, kaca, atau logam?', tahan: ['ya', 'tt'], pesan: { ya: 'Ditahan dulu sampai sampahnya dipilah.', tt: 'Ditahan dulu sampai jelas.' } },
    kimia: { teks: 'Kena oli, bahan kimia, atau racun rumput?', bantu: { rumput: 'Racun rumput dihitung kalau belum 3 kali dipangkas sejak disemprot.' }, tahan: ['ya', 'tt'], pesan: { ya: 'Bahan akan ditahan.', tt: 'Ditahan dulu sampai jelas.' } },
    sakit: { teks: 'Tanamannya mati, busuk, atau sakit?', kayu: 'Pohonnya mati, busuk akar, atau ditebang karena sakit?', tahan: ['ya', 'tt'], pesan: { ya: 'Bahan akan ditahan.', tt: 'Ditahan dulu sampai jelas.' } },
    bercak: { teks: 'Banyak bercak atau jamur di daunnya?', tahan: [], pesan: { ya: 'Masih bisa jadi kompos, asal tumpukannya panas.', tt: 'Dianggap berbercak supaya aman.' } },
    jalan: { teks: 'Kurang dari 10 meter dari jalan ramai?', tahan: [], pesan: { ya: 'Lanjut, tapi nanti perlu uji laboratorium.', tt: 'Lanjut, tapi nanti perlu uji laboratorium.' } },
    tanah: { teks: 'Banyak tanah atau pasir menempel?', tahan: [], pesan: { ya: 'Tidak bisa dijadikan biochar.', tt: 'Tidak bisa dijadikan biochar.' } }
  };
  const teksTanya = (k, bahan) => ((bahan === 'ranting' || bahan === 'cabang') && TANYA[k].kayu) || TANYA[k].teks;

  // Setiap perangkat yang masuk akun punya blok nomor sendiri, supaya tidak ada nomor kembar saat digabung
  const nomorBaru = (log) => { const b = KIRIM.blok * 10000; return 'SR-' + String(Math.max(b, ...log.map((r) => +r.id.slice(3)).filter((n) => !b || (n > b && n < b + 10000))) + 1).padStart(3, '0'); };
  const persen = (v) => (v > 99 && v < 100 ? 'lebih dari 99' : Math.round(v)) + '%';
  const JAWAB = { ya: 'Ya', tidak: 'Tidak', tt: 'Tidak tahu' }, KOSONG_TEKS = 'Tidak tercatat';
  const NAMA_ALAT = { pencacah: 'Mesin pencacah', komposter: 'Tempat membuat kompos', pirolisis: 'Alat pembuat biochar' };
  const waktuTeks = (w) => (w ? new Date(w).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : KOSONG_TEKS);
  const barisRiwayat = (log) => log.map((r, i) => {
    const tahan = r.hasil === 'Ditahan', nama = BAHAN[r.bahan].nama;
    return { ...r, tgl: r.diperiksa || r.waktu ? new Date(r.diperiksa || r.waktu).toLocaleDateString('id-ID', { dateStyle: 'medium' }) : 'Contoh', status: r.ganti ? 'Sudah dicek ulang' : tahan ? 'Perlu cek ulang' : TAHAP[r.tahap], kg: ang(r.kg), nama, lokasi: r.lokasi || KOSONG_TEKS, icon: '#g-' + r.bahan, sudut: susun(i, log.length), cap: tahan ? '6px' : '99px', warna: tahan ? '#8F3407' : '#1F5A17', latar: tahan ? '#FDE3D2' : '#DFF0CC', buka: () => ubah({ screen: 'rinci', rinciId: r.id }) };
  });
  const rincian = (r) => {
    if (!r) return { id: 'Catatan', latar: '#A83A08', judul: '', hasil: 'Tidak ditemukan', ket: 'Catatan ini sudah dihapus.', kelompok: [] };
    const tahan = r.hasil === 'Ditahan', b = (k, v) => ({ k, v });
    return {
      langkah: tahan ? [] : OLAH.langkah(r.hasil.toLowerCase(), r.bahan, r.kondisi, r.kg),
      id: r.id, adaTitik: !!r.titik, tautPeta: r.titik ? `https://www.google.com/maps/search/?api=1&query=${r.titik.join(',')}` : '', latar: tahan ? '#A83A08' : '#1F5A17', judul: tahan ? 'Keputusan' : 'Rekomendasi', hasil: r.hasil,
      ket: [tahan ? 'Belum boleh diolah.' : r.stabil === null ? '' : `Terbaik di ${persen(r.stabil)} hitungan.`, r.aturan.includes('R4') ? 'Perlu uji laboratorium.' : '', r.aturan.includes('R12') && r.hasil === 'Kompos' ? 'Tumpukannya harus panas.' : ''].filter(Boolean).join(' '),
      kelompok: [
        { nama: 'Bahan', isi: [b('Jenis', BAHAN[r.bahan].nama), b('Lokasi', r.lokasi || KOSONG_TEKS), ...(r.titik ? [b('Koordinat', r.titik.join(', '))] : []), b('Berat', `${ang(r.kg)} kg`), ...(r.takar && r.takar.satuan !== 'kg' ? [b('Takaran', `${r.takar.n.toLocaleString('id-ID')} ${SATUAN[r.takar.satuan].teks}`)] : []), b('Kondisi', r.kondisi ? (r.kondisi === 'basah' ? 'Basah' : 'Kering') : KOSONG_TEKS), ...(r.hari ? [b('Lama pengerjaan', `${r.hari} hari kerja`)] : []), ...(r.pengirim ? [b('Dikirim oleh', r.pengirim)] : []), ...(r.setuju ? [b('Disetujui', `${r.setuju.oleh}, ${waktuTeks(r.setuju.waktu)}`)] : []), b('Diperiksa', [r.petugas, r.diperiksa && new Date(r.diperiksa).toLocaleDateString('id-ID', { dateStyle: 'medium' })].filter(Boolean).join(', ') || KOSONG_TEKS), b('Dicatat', waktuTeks(r.waktu)), ...(r.diubah ? [b('Diubah', waktuTeks(r.diubah))] : []), ...(r.dari ? [b('Cek ulang dari', r.dari)] : [])] },
        { nama: 'Jawaban keamanan', isi: PERTANYAAN.filter((k) => !r.jawaban || r.jawaban[k]).map((k) => b(teksTanya(k, r.bahan), r.jawaban ? JAWAB[r.jawaban[k]] : KOSONG_TEKS)) },
        { nama: 'Alasan hasilnya', isi: [b('Kebutuhan taman', r.butuh ? BUTUH[r.butuh].nama : KOSONG_TEKS), b('Alat tersedia', r.alat ? Object.keys(NAMA_ALAT).filter((k) => r.alat[k]).map((k) => NAMA_ALAT[k]).join(', ') || 'Tidak ada' : KOSONG_TEKS), ...(r.setara ? [b('Hampir sama baik dengan', r.setara)] : []), ...(r.mutu ? [b('Lolos cek akhir', new Date(r.mutu).toLocaleDateString('id-ID', { dateStyle: 'medium' }))] : []), b('Aturan yang berlaku', r.aturan.join(', ') || (r.jawaban ? 'Tidak ada' : KOSONG_TEKS))] }
      ]
    };
  };
  // Tanda kutip di depan mencegah isi sel dijalankan sebagai rumus di Excel
  const sel = (v) => { if (typeof v === 'number') return String(v); const s = String(v ?? ''); return '"' + (/^[\s]*[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""') + '"'; };
  const unduh = (daftar = S.log, nama = 'riwayat-sera-kaltim') => {
    const kolom = ['Nomor', 'Waktu', 'Bahan', 'Berat kg', 'Takaran', 'Lokasi', 'Lintang', 'Bujur', 'Kondisi', 'Kebutuhan taman', ...PERTANYAAN.map((k) => TANYA[k].teks), ...Object.values(NAMA_ALAT), 'Hasil', 'Menang simulasi persen', 'Aturan', 'Status', 'Petugas', 'Tanggal diperiksa', 'Cek ulang dari', 'Digantikan oleh', 'Hampir sama baik dengan', 'Lolos cek akhir', 'Perkiraan hari kerja', 'Disetujui oleh', 'Ada foto'];
    const baris = daftar.map((r) => [r.id, r.waktu, BAHAN[r.bahan].nama, r.kg, r.takar && `${r.takar.n} ${SATUAN[r.takar.satuan].teks}`, r.lokasi, r.titik && r.titik[0], r.titik && r.titik[1], r.kondisi, r.butuh && BUTUH[r.butuh].nama, ...PERTANYAAN.map((k) => r.jawaban && JAWAB[r.jawaban[k]]), ...Object.keys(NAMA_ALAT).map((k) => r.alat && (r.alat[k] ? 'Ada' : 'Tidak ada')), r.hasil, r.stabil, r.aturan.join(' '), r.ganti ? 'Sudah dicek ulang' : r.hasil === 'Ditahan' ? 'Perlu cek ulang' : TAHAP[r.tahap], r.petugas, r.diperiksa, r.dari, r.ganti, r.setara, r.mutu, r.hari, r.setuju && r.setuju.oleh, r.foto.awal || r.foto.akhir ? 'Ya' : 'Tidak']);
    const url = URL.createObjectURL(new Blob(['\ufeff' + [kolom, ...baris].map((x) => x.map(sel).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: nama + '.csv' });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // Selalu mulai dari isi penyimpanan terbaru, supaya perubahan dari tab lain tidak tertimpa
  const simpanLog = (log, o = {}) => { const ada = log.length > 0, oke = tulis(ada ? log : null); ubah({ ...o, log: ada ? log : CONTOH_SAH, gagalSimpan: !oke }); };
  const ubahCatatan = (id, o) => { simpanLog((baca() || S.log).map((r) => (r.id === id ? rapikan({ ...r, ...o }) : r))); KIRIM.tandai(id); };
  const hapusCatatan = (id) => { const d = baca() || [], lama = d.find((r) => r.ganti === id); simpanLog(d.filter((r) => r.id !== id).map((r) => (r === lama ? { ...r, ganti: null } : r)), { screen: 'riwayat', yakin: false }); FOTO.hapus(id).catch(() => {}); KIRIM.tandai(id, lama && lama.id); };
  // Foto dimuat dari perangkat ini dulu, lalu dari server kalau belum ada
  const muatFoto = async (r) => {
    const url = {};
    for (const j of FOTO.JENIS) {
      if (!r.foto[j]) continue;
      try { let b = await FOTO.ambil(r.id, j); if (!b && KIRIM.masukSah) { b = await KIRIM.minta('GET', `/foto/${r.id}/${j}`); await FOTO.simpan(r.id, j, b); } if (b) url[j] = URL.createObjectURL(b); } catch { /* foto menyusul saat ada internet */ }
    }
    Object.values(S.fotoUrl).forEach((u) => u.startsWith && URL.revokeObjectURL(u));
    if (S.rinciId === r.id) ubah({ fotoUrl: url });
  };
  const pilihFoto = (r, jenis) => async (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    ubah({ pesanFoto: 'Menyimpan foto...' });
    try { await FOTO.simpan(r.id, jenis, await FOTO.kecilkan(f)); const kini = (baca() || []).find((x) => x.id === r.id); if (!kini) return; ubahCatatan(r.id, { foto: { ...kini.foto, [jenis]: true } }); KIRIM.tandaiFoto(r.id, jenis); S = { ...S, pesanFoto: '' }; await muatFoto({ ...kini, foto: { ...kini.foto, [jenis]: true } }); } catch { ubah({ pesanFoto: 'Fotonya belum bisa disimpan. Coba foto lain.' }); }
  };
  const isiLama = () => (adaIsian(S) && !S.ubahId && !S.ulangId ? Object.fromEntries(['bahan', ...Object.keys(KOSONG)].map((k) => [k, S[k]])) : tunda);
  const bukaIsian = (r, ulang) => {
    tunda = isiLama();
    const j = r.jawaban || {}, ulangi = (k, aman) => (ulang && j[k] !== aman ? null : j[k] ?? null);
    ubah({ ...KOSONG, screen: 'bahan', bahan: r.bahan, lokasi: r.lokasi, lokasiOto: '', titik: r.titik, berat: r.takar ? r.takar.n : r.kg, satuan: r.takar ? r.takar.satuan : 'kg', kondisi: r.kondisi || 'kering', butuh: r.butuh,
      asal: j.asal === 'tidak' ? 'tidak' : 'ya', campur: ulangi('campur', 'tidak'), kimia: ulangi('kimia', 'tidak'), bercak: j.bercak ?? null, sakit: ulangi('sakit', 'tidak'), jalan: j.jalan ?? null, tanah: j.tanah ?? null, ...(r.alat || {}), pilihan: '', petugas: ulang ? S.petugas : r.petugas || S.petugas, tanggal: ulang ? '' : r.diperiksa || '', [ulang ? 'ulangId' : 'ubahId']: r.id });
    const h = putuskan(S);
    if (h.setara && !ulang) ubah({ pilihan: kunciPilihan(S, h.layak, r.hasil.toLowerCase()) });
  };
  const selesaiIsian = () => { const t = tunda; tunda = null; return { ...KOSONG, ...(t || {}) }; };

  const alamatPaspor = (r) => location.origin + location.pathname + '#b=' + bungkus(r);
  const bagikan = async (r) => {
    const url = alamatPaspor(r), teks = `${r.id}: ${BAHAN[r.bahan].nama} ${ang(r.kg)} kg, ${r.hasil}`;
    try {
      if (navigator.share) { await navigator.share({ title: 'Paspor ' + r.id, text: teks, url }); return; }
      await navigator.clipboard.writeText(url); ubah({ bagiTeks: 'Tautan sudah disalin.' });
    } catch (e) { if (e.name !== 'AbortError') ubah({ bagiTeks: 'Belum bisa dibagikan. Pindai kode QR-nya saja.' }); }
  };
  // Nama jalan dicari sekali setelah peta berhenti digeser, dan hasilnya diingat
  const ingatNama = new Map();
  let tundaNama;
  const cariNama = (t) => {
    clearTimeout(tundaNama);
    const kunci = t.map((x) => x.toFixed(4)).join();
    if (ingatNama.has(kunci)) { ubah({ namaTitik: ingatNama.get(kunci), cariNama: false }); return; }
    S = { ...S, namaTitik: '', cariNama: true };
    tundaNama = setTimeout(async () => {
      let nama = '';
      try {
        const j = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=17&accept-language=id&lat=${t[0]}&lon=${t[1]}`, { signal: AbortSignal.timeout(8000) });
        if (j.ok) { nama = namaTempat(await j.json()); ingatNama.set(kunci, nama); }
      } catch { /* tanpa sinyal: nama diketik sendiri */ }
      const titik = S.screen === 'lokasi' ? S.bidik : S.titik;
      if (!titik || titik.join() !== t.join()) return;
      const isi = S.menungguNama && nama && !S.lokasi.trim() ? { lokasi: nama, lokasiOto: nama } : {};
      ubah({ namaTitik: nama, cariNama: false, menungguNama: false, ...isi });
    }, 1100);
  };
  const lokasiSaya = () => {
    if (!navigator.geolocation) { ubah({ pesanGps: 'HP ini tidak mendukung lokasi. Geser petanya saja.' }); return; }
    ubah({ pesanGps: 'Mencari lokasi...' });
    navigator.geolocation.getCurrentPosition((g) => {
      const t = [+g.coords.latitude.toFixed(5), +g.coords.longitude.toFixed(5)];
      if (S.screen !== 'lokasi') return;
      cariNama(t); ubah({ bidik: t, pesanGps: `Ketemu, ketelitian sekitar ${Math.max(1, Math.round(g.coords.accuracy))} m.` }); PETA.terbang(t);
    }, (e) => ubah({ pesanGps: e.code === 1 ? 'Izin lokasi ditolak. Geser petanya saja.' : 'Lokasi belum ketemu. Coba di tempat terbuka atau geser petanya.' }), { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
  };
  const KAMUS = [
    ['Kompos', 'Pupuk dari daun dan rumput yang dibusukkan.'], ['Mulsa', 'Potongan bahan yang ditebar untuk menutup tanah.'],
    ['Biochar', 'Arang dari bahan kayu untuk memperbaiki tanah. Dibuat dengan memanaskan kayu di alat tertutup, bukan dibakar terbuka.'],
    ['Ditahan', 'Bahan dipisahkan dulu dan belum boleh diolah.'], ['Uji laboratorium', 'Pemeriksaan logam berat, karena bahan dekat jalan bisa tercemar asap kendaraan.'],
    ['Terbaik di 83% hitungan', 'Aplikasi menghitung 1.000 kali dengan angka yang diubah-ubah. Pilihan itu terbaik di 830 hitungan.'], ['Hampir sama baik', 'Nilai dua olahan terlalu dekat, jadi petugas yang memilih.'], ['Kode R1, R2, dan seterusnya', 'Nomor aturan di catatan, supaya pengawas bisa mengecek alasannya.']
  ].map(([k, v]) => ({ k, v }));
  const LANGKAH_KENAL = [
    { judul: 'Catat bahannya', isi: 'Pilih jenisnya, tandai tempatnya di peta, lalu isi takarannya. Boleh pakai karung atau pikap.', gambar: 'gambar/pesut-1.webp', hewan: 'Pesut Mahakam, Kalimantan Timur', alt: 'Pesut Mahakam membawa keranjang berisi daun dan ranting' },
    { judul: 'Jawab yang terlihat', isi: 'Hanya beberapa pertanyaan. Kalau ragu, pilih Tidak tahu. Bahan yang berisiko akan ditahan dulu.', gambar: 'gambar/komodo.svg', hewan: 'Komodo, Nusa Tenggara Timur', alt: 'Komodo memeriksa daun berbercak dengan kaca pembesar' },
    { judul: 'Lihat olahannya', isi: 'Kompos, mulsa, atau biochar. Alasannya juga bisa dilihat.', gambar: 'gambar/bekantan.svg', hewan: 'Bekantan, Kalimantan', alt: 'Bekantan memeluk karung berisi kompos yang bertunas' },
    { judul: 'Tempel paspornya', isi: 'Setiap catatan punya kode QR. Tempel di tumpukan, supaya siapa pun bisa mengecek asalnya.', gambar: 'gambar/cenderawasih.svg', hewan: 'Cenderawasih, Papua', alt: 'Cenderawasih di atas tumpukan ranting membawa kartu berkode QR' }
  ];
  const tutupKenalan = () => { try { localStorage.setItem(KENAL, '1'); } catch { /* tidak apa-apa */ } ubah({ kenalan: 0 }); };
  const sakelar = (on) => (on ? 'radial-gradient(circle at 41px 17px, #FFFFFF 0 12px, transparent 12.6px) #2A7420' : 'radial-gradient(circle at 17px 17px, #55614E 0 8px, transparent 8.6px) #DDE8CC');
  const jaring = (sk) => [[0, -1], [1, 0], [0, 1], [-1, 0]].map(([x, y], i) => `${(100 + x * sk[i] * 14).toFixed(1)},${(84 + y * sk[i] * 14).toFixed(1)}`).join(' ');

  function data() {
    const L = lebar(), catatan = berlaku(S.log), contoh = S.log === CONTOH_SAH;
    const B = BAHAN[S.bahan], kayu = S.bahan === 'ranting' || S.bahan === 'cabang';
    const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const h = putuskan(S), kg = kgDari(S), beratOk = beratSah(kg), lolos = h.status === 'lolos', j = jalurDari(S, h), lain = lolos && h.setara ? h.setara.find((x) => x !== j) : null;
    const hariJ = lolos ? hariDari(S, j) : null, cepat = hariJ > 1 ? OLAH.lebihCepat(h.layak, (x) => hariDari(S, x)) : null;
    const alasan = {
      kompos: `Pupuk dari bahan yang dibusukkan. ${B.nama} ini aman, dan tempatnya ada.`,
      mulsa: kayu ? `Penutup tanah taman. ${B.nama} ini tinggal dicacah lalu ditebar.` : `Penutup tanah taman. ${B.nama} ini tinggal ditebar.`,
      biochar: `Arang untuk memperbaiki tanah. ${B.nama} ini cocok, dan alatnya ada.`
    };
    const tahanLangkah = h.status === 'ditahan' ? ['Beri tanda "ditahan" dan pisahkan dari bahan lain', ...h.sebab.map((x) => x.langkah)] : ['Simpan di tempat kering dan terpisah', 'Pinjam alat atau kirim ke fasilitas lain', 'Cek ulang setelah alat tersedia'];
    const skor = lolos ? h.peringkat.map((x) => ({ nama: JALUR[x.jalur], nilai: x.nilai, warna: WARNA[x.jalur], tebal: x.jalur === j ? '20px' : '12px' }))
      .concat([{ nama: 'TPA', nilai: Math.round(nilai(TPA, RATA)), warna: '#A9B1A2', tebal: '12px' }]).map((x) => ({ ...x, lebar: S.masuk ? x.nilai + '%' : '0%' })) : [];

    const perlu = ditanya(S), soalAman = perlu.filter((k) => k !== 'asal' && k !== 'tanah'), aman = soalAman.filter((k) => S[k]).length;
    const buatTanya = (daftar) => daftar.map((k, i) => {
      const q = TANYA[k], v = S[k], tahan = q.tahan.includes(v), pesan = q.pesan[v], bantu = !pesan && q.bantu && q.bantu[S.bahan];
      const opsi = [['ya', 'Ya'], ['tidak', 'Tidak'], ['tt', 'Tidak tahu']];
      return { teks: teksTanya(k, S.bahan), awas: !!(pesan || bantu), pesan: pesan || bantu, pesanWarna: tahan ? '#8F3407' : pesan ? '#5B3E00' : '#465240', sudut: susun(i, daftar.length), latar: tahan ? '#FDE3D2' : pesan ? '#FFF3D0' : '#FFFFFF',
        pilihan: opsi.map(([nilaiJ, nama], n) => { const on = v === nilaiJ; return { nama, aktif: on, bentuk: sambung(n, opsi.length, on), latar: on ? (tahan ? '#B0400B' : pesan ? '#7A5200' : HIJAU) : DIAM, warna: on ? '#FFFFFF' : TINTA, pilih: set({ [k]: nilaiJ }) }; }) };
    });
    const pilihButuh = (v, kunci) => Object.keys(BUTUH).map((k, i) => { const on = v === k; return { nama: BUTUH[k].nama, aktif: on, bentuk: sambung(i, 3, on), latar: on ? HIJAU : DIAM, warna: on ? '#FFFFFF' : TINTA, pilih: set({ [kunci]: k }) }; });
    // Tahap keamanan selesai kalau semuanya dijawab. Kalau sudah pasti ditahan, langsung ke hasil.
    const amanLengkap = aman === soalAman.length, ditahan = h.status === 'ditahan', belum = h.status === 'belum', sahBahan = !!S.lokasi.trim() && beratOk;
    const urut = ['bahan', 'cek', 'alat', 'hasil'], ke = urut.indexOf(S.screen);
    const bukaHasil = () => { if (h.status === 'belum') return; ubah({ screen: 'hasil', masuk: tenang }); clearTimeout(jeda); if (!tenang) jeda = setTimeout(() => ubah({ masuk: true }), 60); };
    const alatAda = ALAT.filter((k) => S[k]).map((k) => ({ pencacah: 'pencacah', komposter: 'kompos', pirolisis: 'biochar' }[k]));
    const tahapan = [
      { nama: 'Bahan', ket: [B.nama + (kg ? ` ${ang(kg)} kg` : ''), S.kondisi, S.lokasi.trim()].filter(Boolean).join(', '), beres: sahBahan, bisa: true },
      { nama: 'Keamanan', ket: ditahan ? 'Bahan ditahan' : amanLengkap ? 'Lolos' : `${aman} dari ${soalAman.length} dijawab`, beres: amanLengkap, bisa: sahBahan },
      { nama: 'Kebutuhan dan alat', ket: ditahan ? 'Tidak perlu diisi' : [S.butuh ? BUTUH[S.butuh].nama : 'Belum dipilih', alatAda.length ? 'alat: ' + alatAda.join(', ') : 'tanpa alat'].join(', '), beres: !ditahan && h.status !== 'belum', bisa: sahBahan && amanLengkap && !ditahan },
      { nama: 'Hasil', ket: h.status === 'belum' ? 'Muncul setelah lengkap' : lolos ? JALUR[j] : ditahan ? 'Ditahan' : 'Belum ada pilihan', beres: false, bisa: sahBahan && h.status !== 'belum' }
    ].map((x, i) => { const on = i === ke; return { ...x, no: i === 1 && ditahan && !on ? '!' : x.beres && !on ? '✓' : String(i + 1), aktif: on ? 'step' : 'false', mati: !x.bisa && !on, latar: on ? '#FFFFFF' : 'transparent', bulat: on ? '#F6CB62' : i === 1 && ditahan ? '#B0400B' : x.beres ? HIJAU : '#C9D3BC', angka: on || !x.beres ? TINTA : '#FFFFFF', buka: () => { if (on || !x.bisa) return; if (i === 3) bukaHasil(); else ubah({ screen: urut[i] }); } }; });

    const semua = Object.keys(JALUR), n = menang(S.bahan, S.statButuh, semua), tabelStat = tengah(S.bahan, S.statButuh);
    const top = semua.reduce((a, x) => (n[x] > n[a] ? x : a), semua[0]);
    const pct = {};
    semua.forEach((x) => { pct[x] = Math.round(n[x] / 10); });
    pct[top] = 100 - semua.filter((x) => x !== top).reduce((a, x) => a + pct[x], 0);
    const total = catatan.reduce((a, r) => a + r.kg, 0), diolah = catatan.filter((r) => r.hasil !== 'Ditahan').reduce((a, r) => a + r.kg, 0);
    const bagian = total ? diolah / total : 0;
    const nomor = nomorBaru(contoh ? [] : S.log);
    const lokasi = S.lokasi.trim(), beranda = S.screen === 'beranda', stat = S.screen === 'stat', petaS = S.screen === 'peta';
    const baru = { screen: 'bahan', ...KOSONG };

    return {
      isBeranda: beranda && !S.kenalan, isBahan: S.screen === 'bahan', isCek: S.screen === 'cek', isAlat: S.screen === 'alat', isHasil: S.screen === 'hasil', isKerja: kerja(), isRingkas: L && kerja(), isPojok: L && !S.kenalan && !beranda && !stat, tahapan,
      titikLangkah: [0, 1, 2].map((i) => ({ lebar: i === ke ? '30px' : '10px', warna: i <= ke ? HIJAU : '#BBD0A4' })), langkahKe: `Langkah ${ke + 1} dari 3`, isSamping: L && !(beranda && S.kenalan),
      sampingList: L ? menuSamping() : [], contoh, isStat: stat, isRiwayat: S.screen === 'riwayat', isRinci: S.screen === 'rinci' || S.screen === 'paspor', isLokasi: S.screen === 'lokasi', isPeta: petaS, isBantuan: S.screen === 'bantuan', kembali, isLaporan: S.screen === 'laporan', isAkun: S.screen === 'akun', keLaporan: set({ screen: 'laporan' }), keAkun: set({ screen: 'akun' }), adaServer: KIRIM.ada, gantiTema: () => { MALAM.ganti(); gambarUlang(); }, temaTeks: MALAM.gelap ? 'Mode terang' : 'Mode malam', temaGambar: MALAM.gelap ? 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19' : 'M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z',
      statusKirim: statusKirim(), ...dataLaporan(), ...dataAkun(), adaNav: !L && ((beranda && !S.kenalan) || stat || petaS),
      navC: petaS ? TINTA : '#FFFFFF', navCLatar: petaS ? '#C9EB9C' : TINTA, kePeta: set({ screen: 'peta', petaId: null }), navA: beranda ? TINTA : '#FFFFFF', navB: stat ? TINTA : '#FFFFFF', navALatar: beranda ? '#C9EB9C' : TINTA, navBLatar: stat ? '#C9EB9C' : TINTA,
      pegas: tenang ? 'none' : `border-radius 420ms ${PEGAS}, transform 420ms ${PEGAS}, background-color 180ms ease-out, color 180ms ease-out`,
      pegasLambat: tenang ? 'none' : `transform 750ms ${PEGAS}`, halus: tenang ? 'none' : 'width 450ms cubic-bezier(0.2, 0, 0, 1), flex-grow 450ms cubic-bezier(0.2, 0, 0, 1)',
      heroPutar: S.masuk ? 'none' : 'scale(0.35) rotate(-120deg)',
      keBeranda: set({ screen: 'beranda' }), keBahan: set({ screen: 'bahan' }), keCek: set({ screen: 'cek' }), keStat: set({ screen: 'stat' }), mulai: () => { tunda = null; S = { ...S, ...KOSONG, rincian: false }; ubah(baru); },
      lanjutCek: () => { if (lokasi && beratOk) ubah({ screen: 'cek' }); },
      lanjutAlat: () => { if (ditahan) bukaHasil(); else if (amanLengkap) ubah({ screen: 'alat' }); }, belumAman: !amanLengkap, teksAlat: !amanLengkap ? `Jawab semua dulu (${aman}/${soalAman.length})` : ditahan ? 'Lihat hasil' : 'Lanjut', latarAlat: amanLengkap ? HIJAU : '#C9D3BC', warnaAlat: amanLengkap ? '#FFFFFF' : '#3B4635',
      keHasil: bukaHasil, asalGelap: S.asal === 'tidak', ubahAsal: set({ asal: S.asal === 'tidak' ? 'ya' : 'tidak' }), sakelarAsal: sakelar(S.asal === 'tidak'), labelLokasi1: S.asal === 'tidak' ? 'Ditemukan di mana?' : 'Diambil dari mana?',
      lokasi: S.lokasi, ketikLokasi: (e) => ubah({ lokasi: e.target.value, menungguNama: false }), petunjukLokasi: S.menungguNama ? 'Mencari nama jalan...' : 'Nama taman atau jalan', belumBahan: !lokasi || !beratOk, ketikBerat: (e) => ubah({ berat: e.target.value }), ...dataBaru(kg), ...dataRiwayat(),
      petugas: S.petugas, ketikPetugas: (e) => ubah({ petugas: e.target.value }), tanggal: S.tanggal || hariIni(), hariIni: hariIni(), ketikTanggal: (e) => ubah({ tanggal: tanggalSah(e.target.value) || '' }),
      adaMode: !!(S.ubahId || S.ulangId), modeTeks: S.ubahId ? `Mengubah ${S.ubahId}` : `Cek ulang ${S.ulangId}`, modeKet: S.ubahId ? 'Hasilnya dihitung ulang dari jawaban baru.' : 'Jawab lagi pertanyaan yang tadi bermasalah.', batalMode: () => { const id = S.ubahId || S.ulangId; ubah({ ...selesaiIsian(), screen: 'rinci', rinciId: id }); },
      takSimpan: !lokasi || !beratOk, teksSimpan: !lokasi ? 'Isi lokasinya dulu' : !kg ? 'Isi beratnya dulu' : !beratOk ? 'Berat paling banyak 5 ton' : S.ubahId ? 'Simpan perubahan' : 'Simpan catatan', latarSimpan: lokasi && beratOk ? HIJAU : '#C9D3BC', warnaSimpan: lokasi && beratOk ? '#FFFFFF' : '#3B4635',
      teksLanjut: !lokasi ? 'Isi lokasinya dulu' : !kg ? 'Isi beratnya dulu' : !beratOk ? 'Berat paling banyak 5 ton' : 'Lanjut cek keamanan', latarLanjut: lokasi && beratOk ? HIJAU : '#C9D3BC', warnaLanjut: lokasi && beratOk ? '#FFFFFF' : '#3B4635',
      belumLengkap: belum, teksHasil: belum ? (S.butuh ? 'Jawab soal tanahnya dulu' : 'Pilih kebutuhan tamannya dulu') : 'Lihat hasil', latarHasil: belum ? '#C9D3BC' : HIJAU, warnaHasil: belum ? '#3B4635' : '#FFFFFF',
      total: total.toLocaleString('id-ID'), diolah: diolah.toLocaleString('id-ID'), persenTeks: Math.round(bagian * 100) + '%', gel: gelombang(3 + bagian * 300), gelTrack: Math.min(303, 3 + bagian * 300 + 14).toFixed(0),
      bahanList: Object.keys(BAHAN).map((k, i) => {
        const on = k === S.bahan;
        return { ...BAHAN[k], icon: '#g-' + k, aktif: on, pilih: set({ bahan: k }), cepat: set({ ...baru, bahan: k }),
          sudut: ['30px 10px 10px 10px', '10px 30px 10px 10px', '10px 10px 10px 30px', '10px 10px 30px 10px'][i],
          bentuk: on ? '56px' : '26px', latar: on ? '#1F5A17' : BAHAN[k].warna, teks: on ? '#FFFFFF' : TINTA, alas: on ? '#F6CB62' : BAHAN[k].warna, putar: on ? 'none' : 'scale(0.6) rotate(-60deg)',
          tabBentuk: sambung(i, 4, on), tabLatar: on ? HIJAU : DIAM, tabWarna: on ? '#FFFFFF' : TINTA };
      }),
      riwayat: barisRiwayat(S.log.slice(0, 3)), jumlahRiwayat: S.log.length,
      keRiwayat: set({ screen: 'riwayat', yakin: false }), ...dataPaspor(),
      gagalSimpan: S.gagalSimpan, biasa: !S.yakin, yakinHapus: S.yakin, tanyaHapus: set({ yakin: true }), batalHapus: set({ yakin: false }), unduh: () => unduh(),
      bisaHapusSemua: !contoh && !KIRIM.akun && !S.yakin, reset: () => { tulis(null); FOTO.kosongkan().catch(() => {}); ubah({ log: CONTOH_SAH, yakin: false, gagalSimpan: false }); },
      berat: S.berat, kurang: set({ berat: geser(S.berat, S.satuan, -1) }), tambah: set({ berat: geser(S.berat, S.satuan, 1) }),
      kondisiList: [['kering', 'Kering'], ['basah', 'Basah']].map(([k, nama], i) => ({ nama, bentuk: sambung(i, 2, S.kondisi === k), aktif: S.kondisi === k, pilih: set({ kondisi: k }), latar: S.kondisi === k ? HIJAU : DIAM, warna: S.kondisi === k ? '#FFFFFF' : TINTA })),
      ringkas: `${B.nama.toLowerCase()}${kg ? ' ' + kg.toLocaleString('id-ID') + ' kg' : ''}`, tanya: buatTanya(soalAman), tanyaTanah: S.pirolisis ? buatTanya(['tanah']) : [], butuhList: pilihButuh(S.butuh, 'butuh'), statButuhList: pilihButuh(S.statButuh, 'statButuh'),
      alatList: Object.entries(NAMA_ALAT).map(([k, nama], i) => ({ nama, ket: k === 'pencacah' && kayu ? `Pastikan muat untuk ${B.nama.toLowerCase()} ini` : '', ada: S[k], ubah: set({ [k]: !S[k] }), sudut: susun(i, 3), kap: S['kap_' + k], tanyaKap: { pencacah: 'Sanggup mencacah', komposter: 'Sanggup menampung', pirolisis: 'Sanggup mengolah' }[k], ketikKap: (e) => { if (/^\d{0,5}$/.test(e.target.value)) ubah({ ['kap_' + k]: e.target.value }); else gambarUlang(); }, sakelar: sakelar(S[k]) })),
      lolos, tahan: !lolos, nomor: S.ubahId || nomor,
      juara: lolos ? { nama: JALUR[j], ukuran: j === 'mulsa' ? '3.625rem' : '2.8125rem', icon: '#g-' + j, alasan: alasan[j], langkah: OLAH.langkah(j, S.bahan, S.kondisi, kg) } : { nama: '', ukuran: '2.8125rem', icon: '#g-mulsa', alasan: '', langkah: [] },
      teksStabil: !lolos ? '' : h.layak.length === 1 ? 'Hanya ini yang bisa dikerjakan sekarang' : lain ? `Hampir sama baik dengan ${JALUR[lain]}` : `Terbaik di ${persen(h.stabil)} hitungan`,
      adaSetara: !!lain, setaraTeks: lain ? 'Pilih yang paling mungkin dikerjakan di lapangan.' : '', setaraRinci: lain ? `Dari 1.000 hitungan, ${h.setara.map((x) => `${JALUR[x]} terbaik di ${persen(h.persen[x])}`).join(' dan ')}.` : '', tutupRinci: lolos && !L && !S.rincian, adaRinci: lolos && (L || !!S.rincian), bukaRinci: set({ rincian: true }),
      setaraList: lain ? h.setara.map((x, i) => { const on = x === j; return { nama: JALUR[x], icon: '#g-' + x, aktif: on, bentuk: sambung(i, 2, on), latar: on ? HIJAU : DIAM, warna: on ? '#FFFFFF' : TINTA, pilih: set({ pilihan: kunciPilihan(S, h.layak, x) }) }; }) : [],
      hariTeks: hariJ ? `Perlu kira-kira ${hariJ} hari kerja dengan alat yang ada.` : '', antreTeks: hariJ > 1 ? (cepat ? `${JALUR[cepat]} lebih cepat, kira-kira ${hariDari(S, cepat)} hari.` : 'Olah bertahap, dan simpan sisanya di tempat kering dan teduh.') : '',
      syarat: lolos ? OLAH.syarat(j, S.kondisi) : '',
      skor, tandaList: lolos ? h.tanda : [],
      adaCoret: lolos && h.coret.length > 0, coret: (h.coret || []).map((c) => ({ ...c, nama: JALUR[c.jalur] })),
      tahanJudul: h.status === 'tanpa-jalur' ? 'Belum ada pilihan' : 'Ditahan dulu', tahanSebab: h.sebab || [], tahanLangkah: lolos || h.status === 'belum' ? [] : tahanLangkah,
      simpan: () => {
        clearTimeout(jeda);
        if (h.status === 'belum' || !lokasi || !beratOk) return;
        const dasar = baca() || [], lama = dasar.find((x) => x.id === S.ubahId), asalUlang = dasar.find((x) => x.id === S.ulangId), sama = lama && lama.hasil === (lolos ? JALUR[j] : 'Ditahan');
        const catat = rapikan({
          id: lama ? lama.id : nomorBaru(dasar), bahan: S.bahan, kg, takar: { n: +S.berat, satuan: S.satuan }, lokasi, titik: S.titik, kondisi: S.kondisi, butuh: S.butuh, waktu: lama ? lama.waktu : new Date().toISOString(), diubah: lama ? new Date().toISOString() : null,
          petugas: S.petugas.trim(), diperiksa: S.tanggal || hariIni(), tahap: sama ? lama.tahap : 'siap', dari: lama ? lama.dari : asalUlang ? asalUlang.id : null, ganti: lama ? lama.ganti : null,
          jawaban: Object.fromEntries(ditanya(S).map((k) => [k, S[k]])), alat: { pencacah: S.pencacah, komposter: S.komposter, pirolisis: S.pirolisis },
          hasil: lolos ? JALUR[j] : 'Ditahan', stabil: lolos && h.layak.length > 1 ? h.persen[j] : null, setara: lain ? JALUR[lain] : null, hari: hariJ, foto: lama ? lama.foto : null, mutu: sama ? lama.mutu : null, aturan: [...new Set([...(h.sebab || []), ...(h.coret || []), ...(h.tanda || [])].map((x) => x.kode))]
        });
        const log = lama ? dasar.map((x) => (x.id === lama.id ? catat : x)) : [catat, ...dasar.map((x) => (asalUlang && x.id === asalUlang.id ? { ...x, ganti: catat.id } : x))].slice(0, MAKS_CATATAN);
        S = { ...S, ...selesaiIsian() }; KIRIM.tandai(catat.id, !lama && asalUlang && asalUlang.id);
        ubah({ screen: 'rinci', rinciId: catat.id, bagiTeks: 'baru', gagalSimpan: !tulis(log), log });
        muatFoto(catat);
      },
      stTop: { nama: JALUR[top], teks: pct[top] + '%' },
      stBar: semua.map((x, i) => ({ label: `${JALUR[x]} ${pct[x]}%`, persen: Math.max(pct[x], 1), sudut: sambung(i, 3, false).replaceAll('30px', '22px').replaceAll('10px', '6px'), warna: { ...WARNA, kompos: '#C48A4C', biochar: '#EAF1DF' }[x] })),
      stSken: KRITERIA.map((nama, i) => { const w = terbaik(tabelStat, semua, [0, 1, 2, 3].map((q) => (q === i ? 0.7 : 0.1))); return { nama, juara: JALUR[w], icon: '#g-' + w, sudut: susun(i, 4) }; })
    };
  }
  // Catatan dalam jarak 60 m digabung jadi satu tanda, supaya tidak saling menutupi
  const kelompokPeta = () => {
    const g = [];
    berlaku(S.log).filter((r) => r.titik).forEach((r) => { const a = g.find((x) => jarak(x.titik, r.titik) < 60); if (a) a.isi.push(r); else g.push({ id: r.id, titik: r.titik, isi: [r] }); });
    return g.map((x) => ({ ...x, bahan: x.isi[0].bahan, jumlah: x.isi.length, tahan: x.isi.some((r) => r.hasil === 'Ditahan'), nama: `${x.isi[0].lokasi || x.id}, ${x.isi.length} catatan` }));
  };
  function dataBaru(kg) {
    const s = SATUAN[S.satuan], dekat = terdekat(S.bidik), namaPilih = dekat.meter < 100 ? dekat.nama : S.namaTitik, grup = S.screen === 'peta' ? kelompokPeta() : [], g = grup.find((x) => x.id === S.petaId);
    const catatan = berlaku(S.log), berTitik = catatan.filter((x) => x.titik), kgHasil = ['Kompos', 'Mulsa', 'Biochar', 'Ditahan'].map((n) => ({ nama: n, kg: catatan.filter((x) => x.hasil === n).reduce((a, x) => a + x.kg, 0) }));
    const total = kgHasil.reduce((a, x) => a + x.kg, 0) || 1, KEL = 2 * Math.PI * 40, W = { Kompos: '#8A5A33', Mulsa: '#E0A233', Biochar: '#3D443B', Ditahan: '#B0400B' };
    let mulai = 0;
    return {
      satuanTeks: s.teks, teksKurang: 'Kurangi berat', teksTambah: 'Tambah berat', labelBerat: `Berat dalam ${s.teks}`,
      satuanList: Object.entries(SATUAN).map(([k, x], i) => { const on = k === S.satuan; return { nama: x.nama, aktif: on, bentuk: sambung(i, 4, on), latar: on ? HIJAU : DIAM, warna: on ? '#FFFFFF' : TINTA, pilih: () => { if (k !== S.satuan) ubah({ satuan: k, berat: !kgDari(S) ? '' : k === 'kg' ? kgDari(S) : k === 'ton' ? Math.max(0.001, +(kgDari(S) / 1000).toFixed(3)) : 1 }); } }; }),
      adaKira: S.satuan !== 'kg' && kg > 0, kiraTeks: s.kira ? `Kira-kira ${kg.toLocaleString('id-ID')} kg. Timbang kalau bisa.` : `Sama dengan ${kg.toLocaleString('id-ID')} kg.`,
      adaTitik: !!S.titik, titikTeks: S.titik ? S.titik.join(', ') : '', tombolTitik: S.titik ? 'Ubah titik' : 'Tandai di peta',
      keLokasi: () => { const p = TAMAN.find((x) => x.nama === S.lokasi.trim()); ubah({ screen: 'lokasi', bidik: S.titik || (p ? p.titik : PUSAT), pesanGps: '' }); cariNama(S.bidik); gambarUlang(); }, lokasiSaya, pesanGps: S.pesanGps,
      bidikTeks: S.bidik.join(', '), bidikNama: namaPilih || (S.cariNama ? 'Mencari nama jalan...' : 'Nama jalan belum ketemu'), bidikKet: S.pesanGps || (!diSamarinda(S.bidik) ? 'Titik ini di luar Samarinda' : dekat.meter < 100 ? 'Tepat di taman ini' : `${dekat.meter < 1000 ? Math.round(dekat.meter / 10) * 10 + ' m' : (dekat.meter / 1000).toFixed(1).replace('.', ',') + ' km'} dari ${dekat.nama}`),
      tamanList: TAMAN.map((x) => ({ nama: x.nama, pilih: () => { cariNama(x.titik); ubah({ bidik: x.titik, pesanGps: '' }); PETA.terbang(x.titik); } })),
      // Nama yang diketik sendiri tidak ditimpa. Nama otomatis ikut berubah saat titiknya dipindah.
      pakaiTitik: () => { const luncur = PETA.berhenti(); if (luncur) { cariNama(luncur); S = { ...S, bidik: luncur }; } const d = terdekat(S.bidik), namaPilih = d.meter < 100 ? d.nama : S.namaTitik, ketik = S.lokasi.trim() && S.lokasi !== S.lokasiOto; S = { ...S, titik: S.bidik, ...(ketik ? {} : { lokasi: namaPilih, lokasiOto: namaPilih, menungguNama: !namaPilih && S.cariNama }) }; simpanIsian(S); gambarUlang(); kembali(); },
      adaIsian: S.screen === 'beranda' && adaIsian(S), isianTeks: `${S.ubahId ? 'Mengubah ' + S.ubahId + ', ' : S.ulangId ? 'Cek ulang ' + S.ulangId + ', ' : ''}${BAHAN[S.bahan].nama}${S.lokasi.trim() ? ' dari ' + S.lokasi.trim() : ''}`,
      lanjutkan: set({ screen: S.lokasi.trim() && kgSah(S) ? 'cek' : 'bahan' }), buangIsian: () => { tunda = null; ubah({ ...KOSONG }); },
      petaKet: berTitik.length ? `${berTitik.length} tumpukan tercatat` : 'Belum ada catatan bertitik', petaTanpa: catatan.length > berTitik.length ? `${catatan.length - berTitik.length} catatan belum punya titik.` : '',
      petaAda: !!g, petaKartu: g ? barisRiwayat(g.isi) : [], tutupKartu: set({ petaId: null }),
      donat: kgHasil.filter((x) => x.kg).map((x) => { const pj = x.kg / total * KEL, o = { warna: W[x.nama], garis: `${Math.max(pj - 3, 1).toFixed(1)} ${KEL.toFixed(1)}`, geser: (-mulai).toFixed(1), label: x.nama, teks: `${x.kg.toLocaleString('id-ID')} kg` }; mulai += pj; return o; }),
      radar: (() => { const t = tengah(S.bahan, S.statButuh); return Object.keys(JALUR).map((k) => ({ titik: jaring(t[k]), warna: WARNA[k], nama: JALUR[k] })); })(), radarGaris: [1, 3, 5].map((n) => ({ titik: jaring([n, n, n, n]) })),
      keBantuan: set({ screen: 'bantuan' }), kamus: KAMUS, langkahKenal: LANGKAH_KENAL.map((x, i) => ({ ...x, no: i + 1, sudut: susun(i, LANGKAH_KENAL.length) })), ulangKenalan: set({ screen: 'beranda', kenalan: 1 }),
      isKenalan: S.screen === 'beranda' && S.kenalan > 0, kenal: LANGKAH_KENAL[(S.kenalan || 1) - 1], kenalTombol: S.kenalan === LANGKAH_KENAL.length ? 'Mulai pakai' : 'Lanjut', kenalLanjut: () => (S.kenalan === LANGKAH_KENAL.length ? tutupKenalan() : ubah({ kenalan: S.kenalan + 1 })), tutupKenalan,
      kenalTitik: LANGKAH_KENAL.map((_, n) => n + 1).map((i) => ({ lebar: i === S.kenalan ? '30px' : '10px', warna: i === S.kenalan ? '#F6CB62' : '#4C8740' })), kenalKe: `Langkah ${S.kenalan} dari ${LANGKAH_KENAL.length}`
    };
  }
  const menuSamping = () => [['beranda', 'Beranda', 'M4 11l8-7 8 7v9h-5v-6H9v6H4z'], ['peta', 'Peta', 'M12 21c-4.500-4.700-7-8-7-11a7 7 0 0 1 14 0c0 3-2.500 6.300-7 11zM12 12.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z'], ['riwayat', 'Riwayat', 'M8 6h12M8 12h12M8 18h12M4 6v.1M4 12v.1M4 18v.1'], ['stat', 'Statistik', 'M5 20v-7M12 20V4M19 20v-11'], ['laporan', 'Laporan', 'M6 3h9l4 4v14H6zM9 12h7M9 16h7M9 8h3'], ...(KIRIM.ada ? [['akun', 'Akun', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.500-6.500 8-6.500s8 2.500 8 6.500']] : []), ['bantuan', 'Petunjuk', 'M8 9a4 4 0 1 1 5.500 3.700c-1 .5-1.500 1.200-1.500 2.300M12 19.500v.1']]
    .map(([k, nama, d]) => { const on = S.screen === k || (k === 'riwayat' && S.screen === 'rinci'); return { nama, d, aktif: on ? 'page' : 'false', latar: on ? '#C9EB9C' : 'transparent', warna: on ? TINTA : '#FFFFFF', buka: set({ screen: k, petaId: null, yakin: false }) }; });
  function dataRiwayat() {
    if (S.screen !== 'riwayat') return { riwayatSemua: [], adaSaring: false };
    const kata = S.cari.trim().toLowerCase(), batas = S.saringWaktu ? Date.now() - +S.saringWaktu * 864e5 : 0;
    const cocok = S.log.filter((r) => (!kata || [r.id, BAHAN[r.bahan].nama, r.lokasi, r.hasil, r.petugas].join(' ').toLowerCase().includes(kata)) && (!S.saringBahan || r.bahan === S.saringBahan)
      && (!S.saringStatus || (S.saringStatus === 'tahan' ? r.hasil === 'Ditahan' && !r.ganti : S.saringStatus === 'ganti' ? !!r.ganti : r.tahap === S.saringStatus && !r.ganti)) && (!batas || Date.parse(r.diperiksa || r.waktu) >= batas));
    const opsi = (daftar, v) => daftar.map(([k, nama]) => ({ k, nama, pilih: k === v })), aktif = !!(kata || S.saringBahan || S.saringStatus || S.saringWaktu);
    return {
      riwayatSemua: barisRiwayat(cocok.slice(0, S.tampil)), adaLagi: cocok.length > S.tampil, tampilLagi: set({ tampil: S.tampil + 60 }), kosongSaring: !cocok.length, adaSaring: lebar() || S.log.length > 5 || aktif, saringAktif: aktif, cocokTeks: aktif ? `${cocok.length} dari ${S.log.length} catatan cocok` : `${S.log.length} catatan`,
      cari: S.cari, ketikCari: (e) => ubah({ cari: e.target.value, tampil: 60 }), hapusSaring: set({ cari: '', saringBahan: '', saringStatus: '', saringWaktu: '', tampil: 60 }),
      saringan: [
        { nama: 'Bahan', ubah: (e) => ubah({ saringBahan: e.target.value }), opsi: opsi([['', 'Bahan'], ...Object.entries(BAHAN).map(([k, x]) => [k, x.nama])], S.saringBahan) },
        { nama: 'Status', ubah: (e) => ubah({ saringStatus: e.target.value }), opsi: opsi([['', 'Status'], ['tahan', 'Perlu cek ulang'], ...Object.entries(TAHAP), ['ganti', 'Sudah dicek ulang']], S.saringStatus) },
        { nama: 'Waktu', ubah: (e) => ubah({ saringWaktu: e.target.value }), opsi: opsi([['', 'Waktu'], ['7', '7 hari terakhir'], ['30', '30 hari terakhir'], ['365', 'Setahun terakhir']], S.saringWaktu) }
      ]
    };
  }
  const statusKirim = () => (!KIRIM.akun ? '' : KIRIM.jalan ? 'Mengirim...' : !KIRIM.masukSah ? 'Sesi habis, masuk lagi' : KIRIM.jumlahAntre ? `${KIRIM.jumlahAntre} belum terkirim` : 'Semua sudah terkirim');
  const namaBulan = (b) => new Date(b + '-15T00:00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  function dataLaporan() {
    if (S.screen !== 'laporan') return { lap: { kartu: [] } };
    const bulan = S.bulan || hariIni().slice(0, 7), L = LAPORAN.susun(S.log, bulan), kg = (x) => `${ang(x)} kg`, bagi = (x) => (L.kg ? Math.round(x / L.kg * 100) + '%' : '0%');
    const tabel = (judul, kolom, isi) => ({ judul, kolom, isi: isi.map((x) => ({ nama: x.nama, n: x.n, kg: ang(x.kg), selesai: ang(x.selesai) })) });
    return { lap: {
      bulan: namaBulan(bulan), ada: L.n > 0, kosong: !L.n, pilihan: LAPORAN.daftarBulan(S.log, hariIni().slice(0, 7)).map((k) => ({ k, nama: namaBulan(k), pilih: k === bulan })), ganti: (e) => ubah({ bulan: e.target.value }),
      kartu: [{ k: 'Residu tercatat', v: kg(L.kg), s: `${L.n} tumpukan` }, { k: 'Bisa diolah', v: kg(L.olahKg), s: bagi(L.olahKg) }, { k: 'Sudah selesai diolah', v: kg(L.selesaiKg), s: bagi(L.selesaiKg) }, { k: 'Ditahan', v: kg(L.tahanKg), s: `${L.tahanN} tumpukan` }],
      tabel: [tabel('Menurut olahan', 'Olahan', L.jalur), tabel('Menurut bahan', 'Bahan', L.bahan.map((x) => ({ ...x, nama: BAHAN[x.nama].nama }))), tabel('Menurut lokasi', 'Lokasi', L.lokasi.slice(0, 15))].filter((t) => t.isi.length),
      catatan: [`Untuk SIPSN, semua residu di laporan ini masuk jenis Kayu, Ranting, dan Daun: ${ang(L.kg / 1000)} ton.`, L.kira ? `${L.kira} dari ${L.n} tumpukan beratnya masih perkiraan dari karung atau pikap.` : 'Semua berat diisi dalam kg atau ton.', L.uji ? `${L.uji} tumpukan dari tepi jalan perlu uji logam berat.` : '', `${L.foto} tumpukan punya foto${KIRIM.akun ? `, dan ${L.setuju} sudah disetujui pengawas` : ''}.`, S.log === CONTOH_SAH ? 'Ini masih data contoh.' : ''].filter(Boolean),
      lebihLokasi: L.lokasi.length > 15 ? `Dan ${L.lokasi.length - 15} lokasi lain. Rinciannya ada di tabel unduhan.` : '', dibuat: `Dibuat ${waktuTeks(new Date().toISOString())} dengan SERA-KALTIM.`, unit: S.unit, ketikUnit: (e) => ubah({ unit: e.target.value.slice(0, 80) }), cetak: () => window.print(), unduh: () => unduh(L.isi, 'laporan-sera-kaltim-' + bulan)
    } };
  }
  const PERAN = { petugas: 'Petugas', pengawas: 'Pengawas', admin: 'Admin' };
  const coba = async (f) => { if (S.sibuk) return; ubah({ sibuk: true, pesanAkun: '' }); try { await f(); ubah({ sibuk: false }); } catch (e) { ubah({ sibuk: false, pesanAkun: e.message }); } };
  const muatAkun = async () => { const h = await KIRIM.minta('GET', '/akun'); ubah({ daftarAkun: h.akun }); };
  function dataAkun() {
    if (S.screen !== 'akun') return { akunMasuk: false };
    const a = KIRIM.akun, I = S.akunIsi, isi = (k) => (e) => { S = { ...S, akunIsi: { ...S.akunIsi, [k]: e.target.value } }; gambarUlang(); }, sah = KIRIM.masukSah, admin = sah && a && a.peran === 'admin' && !a.ganti;
    return {
      akunMasuk: !sah, akunGanti: !!(sah && a && a.ganti), akunSiap: !!(sah && a && !a.ganti), akunAdmin: admin, pesanAkun: S.pesanAkun || (sah ? KIRIM.pesan : ''), sibuk: S.sibuk, akunNama: a ? a.nama : '', akunPeran: a ? PERAN[a.peran] : '', akunAkhir: KIRIM.akhir ? 'Terakhir terhubung ' + waktuTeks(KIRIM.akhir) : 'Belum pernah terhubung',
      isiPengguna: I.pengguna ?? (a ? a.pengguna : ''), isiSandi: I.sandi || '', isiLama: I.lama || '', isiBaru: I.baru || '', isiNama: I.nama || '', isiPenggunaBaru: I.penggunaBaru || '', ketikPengguna: isi('pengguna'), ketikSandi: isi('sandi'), ketikLama: isi('lama'), ketikBaru: isi('baru'), ketikNama: isi('nama'), ketikPenggunaBaru: isi('penggunaBaru'), pilihPeran: isi('peran'),
      peranOpsi: Object.entries(PERAN).map(([k, nama]) => ({ k, nama, pilih: (I.peran || 'petugas') === k })),
      kirimMasuk: () => coba(async () => { await KIRIM.masuk(S.akunIsi.pengguna ?? (a ? a.pengguna : ''), S.akunIsi.sandi || ''); S = { ...S, akunIsi: {}, daftarAkun: null }; }),
      kirimSandi: () => coba(async () => { await KIRIM.gantiSandi(S.akunIsi.lama || '', S.akunIsi.baru || ''); S = { ...S, akunIsi: {}, pesanAkun: '' }; }),
      kirimSekarang: () => KIRIM.sinkron(), keluarAkun: () => coba(async () => { await KIRIM.keluar(); S = { ...S, akunIsi: {}, daftarAkun: null }; }),
      lihatAkun: () => coba(muatAkun), adaDaftar: !!(admin && S.daftarAkun), belumDaftar: !!(admin && !S.daftarAkun),
      daftarAkun: (S.daftarAkun || []).map((x) => ({ ...x, ket: `${x.pengguna}, ${PERAN[x.peran]}${x.aktif ? '' : ', dimatikan'}`, bukanSaya: a && x.id !== a.id, matiTeks: x.aktif ? 'Matikan' : 'Aktifkan', mati: () => coba(async () => { await KIRIM.minta('POST', '/akun/ubah', { id: x.id, aktif: !x.aktif }); await muatAkun(); }), reset: () => coba(async () => { const h = await KIRIM.minta('POST', '/akun/ubah', { id: x.id, reset: true }); ubah({ sandiBaru: h }); }) })),
      buatAkun: () => coba(async () => { const h = await KIRIM.minta('POST', '/akun', { pengguna: S.akunIsi.penggunaBaru || '', nama: S.akunIsi.nama || '', peran: S.akunIsi.peran || 'petugas' }); S = { ...S, akunIsi: {} }; ubah({ sandiBaru: h }); await muatAkun(); }),
      adaSandi: !!S.sandiBaru, sandiTeks: S.sandiBaru ? `Sandi awal ${S.sandiBaru.pengguna}: ${S.sandiBaru.sandi}` : ''
    };
  }
  let ingatQR = { id: '', gambar: null };
  function dataPaspor() {
    const luar = S.screen === 'paspor', r = luar ? dariQR.hasil : S.screen === 'rinci' ? S.log.find((x) => x.id === S.rinciId) : null;
    const rinci = luar || S.screen === 'rinci' ? rincian(r) : { kelompok: [] };
    if (luar && !r) Object.assign(rinci, { id: 'Paspor', ket: 'Kode QR ini rusak atau bukan dari SERA-KALTIM.' });
    if (r) { const url = alamatPaspor(r); if (ingatQR.id !== url) ingatQR = { id: url, gambar: gambarQR(url) }; }
    const milik = r && !luar && S.log !== CONTOH_SAH, tahan = r && r.hasil === 'Ditahan';
    const soal = milik && !tahan ? OLAH.cekSelesai(r.hasil.toLowerCase(), r.aturan) : [];
    const kelola = milik ? {
      bisaKelola: true, fotoList: [['awal', 'Sebelum diolah'], ['akhir', 'Sesudah diolah']].map(([j, nama]) => ({ nama, alt: `Foto ${nama.toLowerCase()} ${r.id}`, url: S.fotoUrl[j] || '', ada: !!S.fotoUrl[j], tunggu: r.foto[j] && !S.fotoUrl[j], teks: r.foto[j] ? 'Ganti foto' : 'Ambil foto', kelas: S.fotoUrl[j] ? 'foto-ganti' : 'foto-kosong', pilih: pilihFoto(r, j) })), pesanFoto: S.pesanFoto,
      bisaSetuju: !!(KIRIM.masukSah && KIRIM.akun.peran !== 'petugas' && !r.setuju), sudahSetuju: !!r.setuju, setujuTeks: r.setuju ? `Disetujui ${r.setuju.oleh}` : '', setujui: () => coba(async () => { await KIRIM.sinkron(); const h = await KIRIM.minta('POST', '/setujui', { id: r.id }); simpanLog((baca() || []).map((x) => (x.id === r.id ? { ...x, setuju: h.setuju } : x))); }), pesanSetuju: S.pesanAkun, bisaTahap: !tahan, bisaUlang: tahan && !r.ganti, sudahGanti: !!r.ganti, gantiTeks: `Sudah dicek ulang di ${r.ganti}`, bukaGanti: set({ screen: 'rinci', rinciId: r.ganti }), cekUlang: () => bukaIsian(r, true), ubahIni: () => bukaIsian(r, false), hapusIni: () => hapusCatatan(r.id),
      tahapList: Object.entries(TAHAP).map(([k, nama], i) => { const on = r.tahap === k; return { nama, aktif: on, bentuk: sambung(i, 3, on), latar: on ? HIJAU : DIAM, warna: on ? '#FFFFFF' : TINTA, pilih: () => (k !== 'selesai' ? (S = { ...S, akhir: null }, ubahCatatan(r.id, { tahap: k, mutu: null })) : on ? null : ubah({ akhir: S.akhir || [] })) }; }),
      cekAkhir: !!S.akhir && r.tahap !== 'selesai', akhirList: soal.map((teks, i) => ({ teks, ada: !!S.akhir && S.akhir.includes(i), ubah: () => { const a = S.akhir || []; ubah({ akhir: a.includes(i) ? a.filter((x) => x !== i) : [...a, i] }); } })), akhirBelum: !S.akhir || S.akhir.length < soal.length,
      tandaiSelesai: () => { if (!S.akhir || S.akhir.length < soal.length) return; S = { ...S, akhir: null }; ubahCatatan(r.id, { tahap: 'selesai', mutu: hariIni() }); }
    } : { bisaKelola: false };
    return { ...kelola, rinci, adaLangkah: !!(rinci.langkah && rinci.langkah.length), adaQR: !!r, qr: r ? ingatQR.gambar : {}, dariLuar: luar, bagikan: () => bagikan(r), cetak: () => window.print(), bagiTeks: S.bagiTeks === 'baru' ? '' : S.bagiTeks, baruSimpan: S.bagiTeks === 'baru', labelBahan: r ? `${BAHAN[r.bahan].nama}, ${r.kg.toLocaleString('id-ID')}\u00a0kg` : '', labelLokasi: r ? r.lokasi || KOSONG_TEKS : '' };
  }
  const opsiPeta = () => {
    if (S.screen === 'lokasi') return { jenis: 'pilih', tengah: S.bidik, zoom: S.titik || S.bidik !== PUSAT ? 17 : 14, tanda: [], geser: (t) => { if (S.screen === 'lokasi' && t.join() !== S.bidik.join()) { cariNama(t); ubah({ bidik: t }); } } };
    if (S.screen === 'peta') return { jenis: 'sebaran', tengah: PUSAT, zoom: 13, tanda: kelompokPeta(), buka: (id) => ubah({ petaId: id }) };
    const r = S.screen === 'rinci' ? S.log.find((x) => x.id === S.rinciId) : S.screen === 'paspor' ? dariQR.hasil : null;
    return r && r.titik ? { jenis: 'mini', tengah: r.titik, zoom: 16, tanda: [{ id: r.id, titik: r.titik, bahan: r.bahan, tahan: r.hasil === 'Ditahan', nama: r.id }] } : null;
  };
  const cetakan = document.getElementById('cetakan'), wadah = document.getElementById('app');
  const gambarUlang = () => { window.gambar(cetakan, wadah, data(), (lebar() ? 'L' : '') + S.screen + (S.screen === 'rinci' ? S.rinciId : S.kenalan && S.screen === 'beranda' ? 'kenal' + S.kenalan : '')); PETA.perbarui(wadah, opsiPeta()); };
  // Setiap pindah layar masuk ke riwayat browser, jadi tombol kembali di HP tetap di dalam aplikasi
  let dalam = 0;
  function ubah(o) {
    const pindah = o.screen && (o.screen !== S.screen || (o.rinciId && o.rinciId !== S.rinciId));
    S = { ...S, ...(pindah && !('bagiTeks' in o) ? { bagiTeks: '' } : {}), ...(pindah ? { akhir: null } : {}), ...o };
    simpanIsian(S);
    if (pindah) { S = { ...S, fotoUrl: {}, pesanFoto: '', pesanAkun: '', sandiBaru: null }; const c = S.screen === 'rinci' && S.log !== CONTOH_SAH && S.log.find((x) => x.id === S.rinciId); if (c && (c.foto.awal || c.foto.akhir)) muatFoto(c); }
    if (pindah) { dalam += 1; history.pushState({ screen: S.screen, rinciId: S.rinciId, dalam }, ''); }
    gambarUlang();
  }
  function kembali() { if (dalam > 0) history.back(); else ubah({ screen: 'beranda' }); }
  addEventListener('popstate', (e) => {
    const t = e.state || { screen: 'beranda', dalam: 0 };
    dalam = t.dalam || 0;
    let layar = t.screen;
    if (['cek', 'alat', 'hasil'].includes(layar) && (!S.lokasi.trim() || !kgSah(S))) layar = 'beranda';
    if (layar === 'hasil' && putuskan(S).status === 'belum') layar = 'cek';
    { const c = layar === 'rinci' && S.log !== CONTOH_SAH && S.log.find((x) => x.id === (t.rinciId ?? S.rinciId)); if (c && (c.foto.awal || c.foto.akhir)) setTimeout(() => muatFoto(c)); }
    S = { ...S, screen: layar, fotoUrl: {}, rinciId: t.rinciId ?? S.rinciId, masuk: true, yakin: false, akhir: null, bagiTeks: '' };
    gambarUlang();
  });
  addEventListener('storage', (e) => { if (e.key === SIMPANAN || e.key === null) { S = { ...S, log: muat() }; gambarUlang(); } });
  addEventListener('hashchange', () => { if (location.hash.startsWith('#b=')) location.reload(); });
  if (dariQR) { history.replaceState({ screen: 'beranda', dalam: 0 }, '', location.pathname); dalam = 1; history.pushState({ screen: 'paspor', dalam }, ''); } else history.replaceState({ screen: 'beranda', dalam: 0 }, '');
  // Layar diputar atau jendela diubah: susunan berganti, isian tetap
  mLebar.addEventListener('change', () => gambarUlang());
  gambarUlang();
  MALAM.saatBerubah(gambarUlang);
  KIRIM.mulai({
    log: () => baca() || [], berubah: () => gambarUlang(), kosongkan: () => { tulis(null); FOTO.kosongkan().catch(() => {}); S = { ...S, log: CONTOH_SAH }; },
    gabung: (daftar) => {
      const m = new Map((baca() || []).map((r) => [r.id, r]));
      daftar.forEach((x) => { if (x.hapus) { m.delete(x.id); FOTO.hapus(x.id).catch(() => {}); } else { const r = rapikan(x); if (r) m.set(r.id, r); } });
      const log = [...m.values()].sort((a, b) => (b.waktu || '').localeCompare(a.waktu || '')).slice(0, MAKS_CATATAN); const oke = tulis(log.length ? log : null); S = { ...S, log: log.length ? log : CONTOH_SAH, gagalSimpan: !oke }; gambarUlang();
    },
    // Catatan yang dibuat sebelum punya akun diberi nomor dari blok perangkat ini
    nomoriUlang: async (blok) => {
      const d = baca() || [], peta = new Map(); let n = blok * 10000;
      [...d].reverse().forEach((r) => { peta.set(r.id, 'SR-' + (n += 1)); });
      for (const [a, b] of peta) await FOTO.pindah(a, b).catch(() => {});
      const log = d.map((r) => ({ ...r, id: peta.get(r.id), dari: peta.get(r.dari) || null, ganti: peta.get(r.ganti) || null }));
      if (log.length) { tulis(log); S = { ...S, log, rinciId: peta.get(S.rinciId) || null, ubahId: peta.get(S.ubahId) || null, ulangId: peta.get(S.ulangId) || null }; }
      log.forEach((r) => { KIRIM.tandai(r.id); FOTO.JENIS.forEach((j) => { if (r.foto[j]) KIRIM.tandaiFoto(r.id, j); }); });
    }
  });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
