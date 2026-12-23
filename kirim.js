// Mengirim catatan ke server saat ada internet. Tanpa alamat server, aplikasi tetap jalan sendiri di perangkat.
(function (akar) {
  const ALAMAT = (document.querySelector('meta[name="sera-server"]') || {}).content || '', KUNCI = 'sera-kaltim-kirim';
  const baca = () => { try { const d = JSON.parse(localStorage.getItem(KUNCI)); return d && typeof d === 'object' ? d : {}; } catch { return {}; } };
  let D = { perangkat: '', token: '', akun: null, blok: 0, sejak: 0, antre: {}, foto: {}, akhir: '', ...baca() }, kait = {}, jalan = false, ulang = false, tunda, pesan = '';
  const tulis = () => { try { localStorage.setItem(KUNCI, JSON.stringify(D)); } catch { /* penyimpanan penuh */ } };
  if (!D.perangkat) { D.perangkat = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join(''); if (ALAMAT) tulis(); }
  async function minta(cara, jalur, isi) {
    let r;
    try { r = await fetch(ALAMAT + jalur, { method: cara, headers: { ...(D.token ? { Authorization: 'Bearer ' + D.token } : {}), ...(isi && !(isi instanceof Blob) ? { 'Content-Type': 'application/json' } : {}) }, body: isi instanceof Blob ? isi : isi ? JSON.stringify(isi) : undefined, signal: AbortSignal.timeout(25000) }); } catch { throw Object.assign(new Error('Belum tersambung ke server. Catatan aman di perangkat ini.'), { luring: true }); }
    if (r.ok && (r.headers.get('content-type') || '').includes('image/')) return r.blob();
    const j = await r.json().catch(() => ({}));
    if (!r.ok) { if (r.status === 401 && D.token) { D.token = ''; tulis(); } throw Object.assign(new Error(j.pesan || 'Server bermasalah.'), { kode: r.status }); }
    return j;
  }
  async function kirimSemua() {
    const semua = Object.entries(D.antre); let ditolak = 0;
    for (let i = 0; i < semua.length; i += 50) {
      const bagian = semua.slice(i, i + 50), log = kait.log(), punya = new Map(log.map((r) => [r.id, r]));
      const h = await minta('POST', '/kirim', { catatan: bagian.map(([id]) => { const r = punya.get(id); if (!r) return { id, hapus: true }; const { setuju, pengirim, ...isi } = r; return isi; }) });
      const oke = new Set(h.oke); bagian.forEach(([id, n]) => { if (D.antre[id] !== n) return; if (oke.has(id) || !punya.has(id)) delete D.antre[id]; else ditolak += 1; }); tulis();
    }
    for (const k of Object.keys(D.foto)) { const [id, jenis] = k.split('|'); if (D.antre[id]) continue; const b = await akar.FOTO.ambil(id, jenis); if (b) { try { await minta('PUT', `/foto/${id}/${jenis}`, b); } catch (e) { if (e.kode !== 404) throw e; } } delete D.foto[k]; tulis(); }
    return ditolak;
  }
  async function ambilSemua() { for (let lagi = true; lagi;) { const h = await minta('GET', '/ambil?sejak=' + D.sejak); if (h.catatan.length) kait.gabung(h.catatan.filter((r) => !D.antre[r.id])); D.sejak = h.sampai; tulis(); lagi = h.lagi; } }
  async function sinkron() {
    if (!ALAMAT || !D.token || (D.akun && D.akun.ganti)) return;
    if (jalan) { ulang = true; return; }
    jalan = true; pesan = ''; kait.berubah();
    try { const t = await kirimSemua(); await ambilSemua(); D.akhir = new Date().toISOString(); tulis(); if (t) pesan = `${t} catatan ditolak server. Hubungi admin.`; } catch (e) { pesan = e.message; }
    jalan = false; kait.berubah(); if (ulang) { ulang = false; sinkron(); }
  }
  const segera = () => { clearTimeout(tunda); tunda = setTimeout(sinkron, 1200); };
  akar.KIRIM = {
    ada: !!ALAMAT, minta, sinkron,
    get akun() { return D.akun; }, get masukSah() { return !!D.token; }, get blok() { return D.akun ? D.blok : 0; }, get jumlahAntre() { return Object.keys(D.antre).length + Object.keys(D.foto).length; }, get jalan() { return jalan; }, get pesan() { return pesan; }, get akhir() { return D.akhir; },
    mulai(k) { kait = k; if (!ALAMAT) return; addEventListener('online', sinkron); document.addEventListener('visibilitychange', () => { if (!document.hidden) sinkron(); }); setInterval(() => { if (!document.hidden) sinkron(); }, 60000); sinkron(); },
    tandai(...id) { if (!ALAMAT || !D.akun) return; id.filter(Boolean).forEach((x) => { D.antre[x] = (D.antre[x] || 0) + 1; }); tulis(); segera(); },
    tandaiFoto(id, jenis) { if (!ALAMAT || !D.akun) return; D.foto[id + '|' + jenis] = 1; tulis(); segera(); },
    async masuk(pengguna, sandi) {
      const nama = pengguna.trim().toLowerCase();
      if (D.akun && D.akun.pengguna !== nama && this.jumlahAntre) throw new Error(`Masih ada catatan ${D.akun.nama} yang belum terkirim. Masuk sebagai ${D.akun.nama} dulu.`);
      const h = await minta('POST', '/masuk', { pengguna: nama, sandi, perangkat: D.perangkat }), gantiOrang = D.akun && D.akun.id !== h.akun.id;
      if (gantiOrang) kait.kosongkan();
      const pertama = !D.akun; Object.assign(D, { token: h.token, akun: h.akun, blok: h.blok, sejak: D.akun && !gantiOrang ? D.sejak : 0 }); tulis();
      if (pertama) await kait.nomoriUlang(h.blok);
      sinkron();
    },
    async gantiSandi(lama, baru) { await minta('POST', '/sandi', { lama, baru }); D.akun = { ...D.akun, ganti: false }; tulis(); sinkron(); },
    async keluar() {
      if (this.jumlahAntre) { await sinkron(); if (this.jumlahAntre) throw new Error('Masih ada catatan yang belum terkirim. Tunggu sampai ada internet.'); }
      try { await minta('POST', '/keluar', {}); } catch (e) { if (e.luring) throw e; }
      Object.assign(D, { token: '', akun: null, blok: 0, sejak: 0, antre: {}, foto: {}, akhir: '' }); tulis(); kait.kosongkan();
    }
  };
})(window);
