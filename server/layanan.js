// Server SERA-KALTIM: akun, catatan terpusat, dan foto. Tanpa pustaka tambahan, cukup Node 22.13 ke atas.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), C = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const PERAN = ['petugas', 'pengawas', 'admin'], HARI = 864e5;
const HASIL = ['Kompos', 'Mulsa', 'Biochar', 'Ditahan'], BAHAN = ['daun', 'rumput', 'ranting', 'cabang'];
class Galat extends Error { constructor(kode, pesan) { super(pesan); this.kode = kode; } }
const tolak = (kode, pesan) => { throw new Galat(kode, pesan); };
const acak = (n) => C.randomBytes(n).toString('base64url'), sidik = (s) => C.createHash('sha256').update(s).digest('hex');
const scrypt = (sandi, garam) => new Promise((ya, tidak) => C.scrypt(sandi, garam, 64, { N: 32768, r: 8, p: 1, maxmem: 67108864 }, (e, k) => (e ? tidak(e) : ya(k))));
const kunci = async (sandi) => { const g = acak(16); return `${g}:${(await scrypt(sandi, g)).toString('base64url')}`; };
const cocok = async (sandi, simpan) => { const [g, k] = simpan.split(':'); return C.timingSafeEqual(await scrypt(sandi, g), Buffer.from(k, 'base64url')); };
const sandiSah = (s, nama) => typeof s === 'string' && s.length >= 10 && s.length <= 200 && !s.toLowerCase().includes(nama) && new Set(s).size >= 5;

function buat({ data, asal, waktu = () => Date.now() }) {
  fs.mkdirSync(path.join(data, 'foto'), { recursive: true });
  const db = new DatabaseSync(path.join(data, 'sera.db'));
  db.exec(`PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS akun (id INTEGER PRIMARY KEY, pengguna TEXT UNIQUE NOT NULL, nama TEXT NOT NULL, peran TEXT NOT NULL, sandi TEXT NOT NULL, aktif INTEGER NOT NULL DEFAULT 1, ganti INTEGER NOT NULL DEFAULT 1);
    CREATE TABLE IF NOT EXISTS sesi (token TEXT PRIMARY KEY, akun INTEGER NOT NULL REFERENCES akun(id), habis INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS perangkat (blok INTEGER PRIMARY KEY AUTOINCREMENT, kode TEXT NOT NULL, akun INTEGER NOT NULL REFERENCES akun(id), UNIQUE (kode, akun));
    CREATE TABLE IF NOT EXISTS catatan (id TEXT PRIMARY KEY, akun INTEGER NOT NULL REFERENCES akun(id), isi TEXT NOT NULL, hapus INTEGER NOT NULL DEFAULT 0, setuju TEXT, urut INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS catatan_urut ON catatan (urut);
    CREATE TABLE IF NOT EXISTS jejak (no INTEGER PRIMARY KEY, waktu INTEGER NOT NULL, akun INTEGER, aksi TEXT NOT NULL, ket TEXT);`);
  const q = Object.fromEntries(Object.entries({
    akunNama: 'SELECT * FROM akun WHERE pengguna = ?', akunId: 'SELECT * FROM akun WHERE id = ?', akunSemua: 'SELECT id, pengguna, nama, peran, aktif, ganti FROM akun ORDER BY nama',
    akunBaru: 'INSERT INTO akun (pengguna, nama, peran, sandi) VALUES (?, ?, ?, ?)', akunSandi: 'UPDATE akun SET sandi = ?, ganti = ? WHERE id = ?', akunUbah: 'UPDATE akun SET nama = ?, peran = ?, aktif = ? WHERE id = ?',
    adminLain: "SELECT count(*) n FROM akun WHERE peran = 'admin' AND aktif = 1 AND id <> ?",
    sesiBaru: 'INSERT INTO sesi VALUES (?, ?, ?)', sesi: 'SELECT a.* FROM sesi s JOIN akun a ON a.id = s.akun WHERE s.token = ? AND s.habis > ? AND a.aktif = 1', sesiHapus: 'DELETE FROM sesi WHERE token = ?', sesiAkun: 'DELETE FROM sesi WHERE akun = ? AND token <> ?', sesiHabis: 'DELETE FROM sesi WHERE habis <= ?',
    blok: 'SELECT blok FROM perangkat WHERE kode = ? AND akun = ?', blokBaru: 'INSERT INTO perangkat (kode, akun) VALUES (?, ?)',
    catatan: 'SELECT * FROM catatan WHERE id = ?', urut: 'SELECT coalesce(max(urut), 0) + 1 n FROM catatan',
    simpan: 'INSERT INTO catatan (id, akun, isi, hapus, setuju, urut) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET isi = excluded.isi, hapus = excluded.hapus, setuju = excluded.setuju, urut = excluded.urut',
    setuju: 'UPDATE catatan SET setuju = ?, urut = ? WHERE id = ?',
    ambilSemua: 'SELECT c.*, a.nama FROM catatan c JOIN akun a ON a.id = c.akun WHERE c.urut > ? ORDER BY c.urut LIMIT 300', ambilSendiri: 'SELECT c.*, a.nama FROM catatan c JOIN akun a ON a.id = c.akun WHERE c.urut > ? AND c.akun = ? ORDER BY c.urut LIMIT 300',
    jejak: 'INSERT INTO jejak (waktu, akun, aksi, ket) VALUES (?, ?, ?, ?)', jejakLihat: 'SELECT j.waktu, j.aksi, j.ket, a.nama FROM jejak j LEFT JOIN akun a ON a.id = j.akun ORDER BY j.no DESC LIMIT 200'
  }).map(([k, v]) => [k, db.prepare(v)]));
  const catat = (akun, aksi, ket = '') => q.jejak.run(waktu(), akun, aksi, String(ket).slice(0, 200));
  const serentak = (f) => { db.exec('BEGIN IMMEDIATE'); try { const h = f(); db.exec('COMMIT'); return h; } catch (e) { db.exec('ROLLBACK'); throw e; } };

  // Pembatas: hitungan per kunci dalam satu jendela waktu
  const hitung = new Map();
  const batas = (k, maks, lama) => { const n = waktu(), x = hitung.get(k); if (!x || x.habis < n) { hitung.set(k, { n: 1, habis: n + lama }); return; } x.n += 1; if (x.n > maks) tolak(429, 'Terlalu banyak percobaan. Coba lagi nanti.'); };
  const bersih = setInterval(() => { const n = waktu(); for (const [k, x] of hitung) if (x.habis < n) hitung.delete(k); q.sesiHabis.run(n); }, 6e5); bersih.unref();
  const PALSU = kunci('tidak-ada-akun-ini');

  // Persetujuan gugur kalau isi keputusannya berubah, bukan saat status pengerjaan atau foto diperbarui
  const inti = (teks) => { const { tahap, mutu, foto, diubah, ganti, ...x } = JSON.parse(teks); return JSON.stringify(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))); };
  const idSah = (v) => typeof v === 'string' && /^SR-\d{5,8}$/.test(v);
  const isiSah = (r) => r && typeof r === 'object' && idSah(r.id) && BAHAN.includes(r.bahan) && HASIL.includes(r.hasil) && typeof r.kg === 'number' && r.kg >= 0.1 && r.kg <= 5000 && JSON.stringify(r).length <= 4000;
  const milik = (a, id) => { const r = q.catatan.get(id); if (!r || (a.peran === 'petugas' && r.akun !== a.id)) tolak(404, 'Catatan tidak ditemukan.'); return r; };
  const umum = (a) => ({ id: a.id, pengguna: a.pengguna, nama: a.nama, peran: a.peran, ganti: !!a.ganti });
  const hanya = (a, ...peran) => { if (!peran.includes(a.peran)) tolak(403, 'Akun ini tidak punya izin untuk itu.'); };
  const profil = (b) => {
    const nama = typeof b.nama === 'string' ? b.nama.trim() : '';
    if (!nama || nama.length > 40) tolak(400, 'Nama wajib diisi, paling panjang 40 huruf.');
    if (!PERAN.includes(b.peran)) tolak(400, 'Peran tidak dikenal.');
    return { nama, peran: b.peran };
  };

  const jalur = {
    'GET /sehat': { bebas: true, kerja: () => ({ sehat: true }) },
    'POST /masuk': { bebas: true, async kerja({ b, ip }) {
      const pengguna = String(b.pengguna || '').trim().toLowerCase().slice(0, 30), sandi = String(b.sandi || '').slice(0, 200), kode = String(b.perangkat || '');
      if (!/^[\w-]{16,64}$/.test(kode)) tolak(400, 'Perangkat tidak dikenal.');
      batas('ip' + ip, 60, 9e5); batas('akun' + pengguna, 10, 9e5);
      const a = q.akunNama.get(pengguna), sah = await cocok(sandi, a ? a.sandi : await PALSU);
      if (!a || !a.aktif || !sah) { catat(a ? a.id : null, 'gagal masuk', pengguna); tolak(401, 'Nama pengguna atau sandi salah.'); }
      hitung.delete('akun' + pengguna);
      const token = acak(32); q.sesiBaru.run(sidik(token), a.id, waktu() + 30 * HARI);
      if (!q.blok.get(kode, a.id)) q.blokBaru.run(kode, a.id);
      catat(a.id, 'masuk'); return { token, akun: umum(a), blok: q.blok.get(kode, a.id).blok };
    } },
    'POST /keluar': { kerja: ({ token }) => { q.sesiHapus.run(token); return {}; } },
    'GET /saya': { kerja: ({ a }) => ({ akun: umum(a) }) },
    'POST /sandi': { async kerja({ a, b, token }) {
      batas('sandi' + a.id, 10, 9e5);
      if (!await cocok(String(b.lama || '').slice(0, 200), a.sandi)) tolak(400, 'Sandi lama salah.');
      if (!sandiSah(b.baru, a.pengguna) || b.baru === b.lama) tolak(400, 'Sandi baru minimal 10 huruf, tidak memuat nama pengguna, dan tidak sama dengan yang lama.');
      q.akunSandi.run(await kunci(b.baru), 0, a.id); q.sesiAkun.run(a.id, token); catat(a.id, 'ganti sandi'); return {};
    } },
    'POST /kirim': { siap: true, kerja({ a, b }) {
      const daftar = Array.isArray(b.catatan) ? b.catatan : [];
      if (daftar.length > 100) tolak(400, 'Paling banyak 100 catatan sekali kirim.');
      const oke = [], gagal = [];
      serentak(() => daftar.forEach((r) => {
        const id = r && r.id, lama = idSah(id) ? q.catatan.get(id) : null;
        // Nomor baru harus berada di blok milik perangkat akun ini, supaya tidak bisa menimpa milik orang lain
        const blokSaya = idSah(id) && db.prepare('SELECT 1 FROM perangkat WHERE blok = ? AND akun = ?').get(Math.floor(+id.slice(3) / 10000), a.id);
        const boleh = lama ? lama.akun === a.id || a.peran !== 'petugas' : blokSaya;
        if (!boleh || !(r.hapus === true ? lama : isiSah(r))) { gagal.push(id); return; }
        if (lama && lama.hapus) { oke.push(id); return; }
        const pemilik = lama ? lama.akun : a.id; delete r.setuju; delete r.pengirim;
        q.simpan.run(id, pemilik, r.hapus ? lama.isi : JSON.stringify(r), r.hapus ? 1 : 0, lama && !r.hapus && inti(lama.isi) === inti(JSON.stringify(r)) ? lama.setuju : null, q.urut.get().n);
        catat(a.id, r.hapus ? 'hapus' : lama ? 'ubah' : 'tambah', id); oke.push(id);
      }));
      return { oke, gagal };
    } },
    'GET /ambil': { siap: true, kerja({ a, url }) {
      const sejak = Math.max(0, parseInt(url.searchParams.get('sejak'), 10) || 0), baris = a.peran === 'petugas' ? q.ambilSendiri.all(sejak, a.id) : q.ambilSemua.all(sejak);
      return { catatan: baris.map((r) => (r.hapus ? { id: r.id, hapus: true } : { ...JSON.parse(r.isi), id: r.id, setuju: r.setuju ? JSON.parse(r.setuju) : null, pengirim: r.nama })), sampai: baris.length ? baris[baris.length - 1].urut : sejak, lagi: baris.length === 300 };
    } },
    'POST /setujui': { siap: true, kerja({ a, b }) {
      hanya(a, 'pengawas', 'admin'); const r = milik(a, b.id); if (r.hapus) tolak(404, 'Catatan sudah dihapus.');
      const s = b.batal ? null : { oleh: a.nama, waktu: new Date(waktu()).toISOString() };
      q.setuju.run(s && JSON.stringify(s), q.urut.get().n, r.id); catat(a.id, s ? 'setujui' : 'batal setujui', r.id); return { setuju: s };
    } },
    'GET /akun': { siap: true, kerja({ a }) { hanya(a, 'admin'); return { akun: q.akunSemua.all() }; } },
    'POST /akun': { siap: true, async kerja({ a, b }) {
      hanya(a, 'admin'); const p = profil(b), pengguna = String(b.pengguna || '').trim().toLowerCase();
      if (!/^[a-z][a-z0-9._-]{2,29}$/.test(pengguna)) tolak(400, 'Nama pengguna 3 sampai 30 huruf kecil atau angka, tanpa spasi.');
      if (q.akunNama.get(pengguna)) tolak(409, 'Nama pengguna itu sudah dipakai.');
      const sandi = acak(9); q.akunBaru.run(pengguna, p.nama, p.peran, await kunci(sandi)); catat(a.id, 'buat akun', pengguna); return { pengguna, sandi };
    } },
    'POST /akun/ubah': { siap: true, async kerja({ a, b }) {
      hanya(a, 'admin'); const x = q.akunId.get(Number(b.id) || 0); if (!x) tolak(404, 'Akun tidak ditemukan.');
      if (b.reset) { if (x.id === a.id) tolak(400, 'Untuk akun sendiri, pakai ganti sandi.'); const sandi = acak(9); q.akunSandi.run(await kunci(sandi), 1, x.id); q.sesiAkun.run(x.id, ''); catat(a.id, 'reset sandi', x.pengguna); return { pengguna: x.pengguna, sandi }; }
      const p = profil({ nama: b.nama ?? x.nama, peran: b.peran ?? x.peran }), aktif = b.aktif === undefined ? x.aktif : b.aktif ? 1 : 0;
      if ((p.peran !== 'admin' || !aktif) && x.peran === 'admin' && !q.adminLain.get(x.id).n) tolak(400, 'Harus ada satu admin yang aktif.');
      q.akunUbah.run(p.nama, p.peran, aktif, x.id); if (!aktif) q.sesiAkun.run(x.id, ''); catat(a.id, 'ubah akun', `${x.pengguna} ${p.peran} ${aktif ? 'aktif' : 'mati'}`); return {};
    } },
    'GET /jejak': { siap: true, kerja({ a }) { hanya(a, 'admin'); return { jejak: q.jejakLihat.all() }; } }
  };

  const baca = (req, maks) => new Promise((ya, tidak) => { const p = []; let n = 0; req.on('data', (d) => { n += d.length; if (n > maks) { tidak(new Galat(413, 'Kiriman terlalu besar.')); req.pause(); } else p.push(d); }); req.on('end', () => ya(Buffer.concat(p))); req.on('error', tidak); });
  const berkas = (id, jenis) => path.join(data, 'foto', `${id}-${jenis}.jpg`);

  async function layani(req, res) {
    const url = new URL(req.url, 'http://x'), dari = req.headers.origin;
    const kepala = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'", 'Referrer-Policy': 'no-referrer', Vary: 'Origin' };
    if (dari && asal.includes(dari)) Object.assign(kepala, { 'Access-Control-Allow-Origin': dari, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Allow-Methods': 'GET, POST, PUT', 'Access-Control-Max-Age': '600' });
    const jawab = (kode, isi, tipe) => { res.writeHead(kode, tipe ? { ...kepala, 'Content-Type': tipe } : kepala); res.end(tipe ? isi : JSON.stringify(isi)); };
    try {
      if (req.method === 'OPTIONS') { res.writeHead(204, kepala); res.end(); return; }
      if (dari && !asal.includes(dari)) tolak(403, 'Asal tidak diizinkan.');
      const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress).split(',').pop().trim();
      batas('semua' + ip, 600, 6e4);
      const foto = url.pathname.match(/^\/foto\/(SR-\d{5,8})\/(awal|akhir)$/), j = jalur[`${req.method} ${url.pathname}`];
      if (!foto && !j) tolak(404, 'Tidak ada.');
      const token = sidik(String(req.headers.authorization || '').replace(/^Bearer /, '')), a = j && j.bebas ? null : q.sesi.get(token, waktu());
      if (!(j && j.bebas) && !a) tolak(401, 'Sesi habis. Masuk lagi.');
      if (a && a.ganti && (foto || j.siap)) tolak(403, 'Ganti sandi awal dulu.');
      if (foto) {
        const r = milik(a, foto[1]), f = berkas(foto[1], foto[2]);
        if (r.hapus) tolak(404, 'Catatan sudah dihapus.');
        if (req.method === 'GET') { if (!fs.existsSync(f)) tolak(404, 'Foto belum ada.'); jawab(200, fs.readFileSync(f), 'image/jpeg'); return; }
        if (req.method !== 'PUT') tolak(405, 'Tidak bisa.');
        batas('foto' + a.id, 200, 36e5);
        const isi = await baca(req, 800000);
        if (isi.length < 100 || isi[0] !== 0xff || isi[1] !== 0xd8 || isi[2] !== 0xff) tolak(400, 'Hanya foto JPEG yang diterima.');
        fs.writeFileSync(f + '.baru', isi); fs.renameSync(f + '.baru', f); catat(a.id, 'foto ' + foto[2], foto[1]); jawab(200, {}); return;
      }
      let b = {};
      if (req.method === 'POST') { try { b = JSON.parse((await baca(req, 600000)).toString('utf8') || '{}'); } catch (e) { if (e instanceof Galat) throw e; tolak(400, 'Isi kiriman rusak.'); } if (!b || typeof b !== 'object') tolak(400, 'Isi kiriman rusak.'); }
      jawab(200, await j.kerja({ a, b, url, ip, token }));
    } catch (e) {
      if (!(e instanceof Galat)) console.error(new Date().toISOString(), req.method, url.pathname, e);
      if (!res.headersSent) { if (e.kode === 413) kepala.Connection = 'close'; jawab(e instanceof Galat ? e.kode : 500, { pesan: e instanceof Galat ? e.message : 'Server bermasalah. Coba lagi.' }); }
    }
  }
  const server = http.createServer({ requestTimeout: 30000, headersTimeout: 10000 }, layani);
  const akunBaru = async (pengguna, nama, peran) => { const sandi = acak(9); q.akunBaru.run(pengguna, nama, peran, await kunci(sandi)); return sandi; };
  const cadangkan = (tujuan) => { fs.rmSync(tujuan, { force: true }); db.prepare('VACUUM INTO ?').run(tujuan); };
  return { server, db, akunBaru, cadangkan, tutup: () => new Promise((ya) => { clearInterval(bersih); server.closeAllConnections(); server.close(() => { db.close(); ya(); }); }) };
}

module.exports = { buat };
if (require.main === module) {
  const s = buat({ data: process.env.SERA_DATA || path.join(__dirname, 'data'), asal: (process.env.SERA_ASAL || 'https://riyadiambis.github.io').split(',') });
  const [perintah, ...x] = process.argv.slice(2);
  if (perintah === 'admin') s.akunBaru(x[0], x[1] || x[0], 'admin').then((sandi) => { console.log(`Admin dibuat. Pengguna: ${x[0]}  Sandi awal: ${sandi}  (wajib diganti saat masuk pertama)`); process.exit(0); }, (e) => { console.error('Gagal:', e.message); process.exit(1); });
  else if (perintah === 'cadangkan') { s.cadangkan(x[0]); process.exit(0); }
  else s.server.listen(+process.env.SERA_PORT || 8090, process.env.SERA_HOST || '127.0.0.1', () => console.log('Server SERA-KALTIM jalan'));
}
