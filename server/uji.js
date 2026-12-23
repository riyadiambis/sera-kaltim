// Jalankan: node server/uji.js
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { buat } = require('./layanan.js');
(async () => {
  const data = fs.mkdtempSync(path.join(os.tmpdir(), 'sera-')), ASAL = 'https://riyadiambis.github.io';
  let geser = 0; const s = buat({ data, asal: [ASAL], waktu: () => Date.now() + geser });
  const sandiAdmin = await s.akunBaru('admin1', 'Admin', 'admin');
  await new Promise((r) => s.server.listen(0, '127.0.0.1', r));
  const U = `http://127.0.0.1:${s.server.address().port}`; let gagal = 0;
  const lapor = (ok, t) => { if (!ok) gagal++; console.log((ok ? 'SESUAI ' : 'GAGAL  ') + t); };
  const minta = async (cara, jalur, token, isi, kepala = {}) => { const r = await fetch(U + jalur, { method: cara, headers: { Origin: ASAL, ...(token ? { Authorization: 'Bearer ' + token } : {}), ...kepala }, body: isi === undefined ? undefined : Buffer.isBuffer(isi) || typeof isi === 'string' ? isi : JSON.stringify(isi) }); const t = r.headers.get('content-type'); return { kode: r.status, asal: r.headers.get('access-control-allow-origin'), b: t && t.includes('json') ? await r.json() : Buffer.from(await r.arrayBuffer()) }; };
  const masuk = (pengguna, sandi, hp) => minta('POST', '/masuk', null, { pengguna, sandi, perangkat: hp.padEnd(20, 'x') });
  const siap = async (pengguna, sandi, hp) => { const m = await masuk(pengguna, sandi, hp), baru = 'rahasia-' + hp + '-9Z'; await minta('POST', '/sandi', m.b.token, { lama: sandi, baru }); return { t: m.b.token, blok: m.b.blok, sandi: baru }; };
  const R = (id, x = {}) => ({ id, bahan: 'ranting', kg: 100, hasil: 'Mulsa', lokasi: 'Taman', ...x }), no = (b, n) => 'SR-' + (b * 10000 + n);

  lapor((await minta('GET', '/ambil')).kode === 401, 'Tanpa masuk ditolak');
  lapor((await masuk('admin1', 'salah-sekali', 'hpA')).kode === 401 && (await masuk('tidakada', 'salah-sekali', 'hpA')).b.pesan === (await masuk('admin1', 'x', 'hpA')).b.pesan, 'Sandi salah dan akun tidak ada dijawab sama');
  const awal = await masuk('admin1', sandiAdmin, 'hpA'); lapor(awal.kode === 200 && awal.b.akun.ganti && (await minta('GET', '/ambil', awal.b.token)).kode === 403, 'Sandi awal wajib diganti sebelum memakai data');
  lapor((await minta('POST', '/sandi', awal.b.token, { lama: sandiAdmin, baru: 'pendek' })).kode === 400 && (await minta('POST', '/sandi', awal.b.token, { lama: sandiAdmin, baru: 'admin1admin1' })).kode === 400, 'Sandi lemah ditolak');
  const A = await siap('admin1', sandiAdmin, 'hpA');
  lapor((await minta('GET', '/saya', awal.b.token)).kode === 401, 'Ganti sandi mengeluarkan perangkat lain');
  const akun = async (pengguna, nama, peran, hp) => { const r = await minta('POST', '/akun', A.t, { pengguna, nama, peran }); return siap(pengguna, r.b.sandi, hp); };
  const B = await akun('budi', 'Budi', 'petugas', 'hpB'), D = await akun('siti', 'Siti', 'petugas', 'hpC'), P = await akun('pak.was', 'Pengawas', 'pengawas', 'hpD');
  lapor(new Set([A.blok, B.blok, D.blok, P.blok]).size === 4, 'Setiap perangkat mendapat blok nomor sendiri');
  lapor((await minta('POST', '/akun', B.t, { pengguna: 'jahat', nama: 'x', peran: 'admin' })).kode === 403 && (await minta('GET', '/akun', P.t)).kode === 403 && (await minta('GET', '/jejak', P.t)).kode === 403, 'Hanya admin yang mengelola akun');

  const b1 = no(B.blok, 1), d1 = no(D.blok, 1);
  lapor((await minta('POST', '/kirim', B.t, { catatan: [R(b1)] })).b.oke[0] === b1 && (await minta('POST', '/kirim', D.t, { catatan: [R(d1, { kg: 50 })] })).b.oke.length === 1, 'Petugas mengirim catatan');
  await minta('POST', '/kirim', B.t, { catatan: [R(b1)] });
  lapor(s.db.prepare('SELECT count(*) n FROM catatan').get().n === 2, 'Kiriman ulang tidak menjadi dobel');
  lapor((await minta('POST', '/kirim', B.t, { catatan: [R(d1, { kg: 1 }), R(no(D.blok, 2)), R('SR-001'), { id: d1, hapus: true }] })).b.gagal.length === 4, 'Petugas tidak bisa mengubah, menghapus, atau memakai nomor milik orang lain');
  lapor((await minta('POST', '/kirim', B.t, { catatan: [R(no(B.blok, 3), { kg: 1e9 }), R(no(B.blok, 4), { hasil: 'Emas' }), R(no(B.blok, 5), { lokasi: 'x'.repeat(5000) }), null, 5] })).b.gagal.length === 5, 'Catatan rusak ditolak');
  const lihat = async (t, n = 0) => (await minta('GET', '/ambil?sejak=' + n, t)).b;
  lapor((await lihat(B.t)).catatan.length === 1 && (await lihat(P.t)).catatan.length === 2, 'Petugas melihat miliknya, pengawas melihat semua');
  lapor((await minta('POST', '/setujui', B.t, { id: b1 })).kode === 403 && (await minta('POST', '/setujui', P.t, { id: b1 })).b.setuju.oleh === 'Pengawas', 'Hanya pengawas yang menyetujui');
  lapor((await lihat(B.t)).catatan[0].setuju.oleh === 'Pengawas', 'Persetujuan sampai ke petugas');
  await minta('POST', '/kirim', B.t, { catatan: [R(b1, { tahap: 'proses' })] }); lapor((await lihat(B.t)).catatan[0].setuju !== null, 'Mengubah status pengerjaan tidak menggugurkan persetujuan');
  await minta('POST', '/kirim', B.t, { catatan: [R(b1, { kg: 200, setuju: { oleh: 'Palsu' } })] });
  lapor((await lihat(B.t)).catatan[0].setuju === null, 'Catatan yang diubah harus disetujui lagi, dan persetujuan palsu diabaikan');
  const sampai = (await lihat(P.t)).sampai; await minta('POST', '/kirim', D.t, { catatan: [{ id: d1, hapus: true }] }); const x = await lihat(P.t, sampai);
  lapor(x.catatan.length === 1 && x.catatan[0].hapus === true, 'Hanya perubahan baru yang diambil, termasuk penghapusan');

  const jpg = Buffer.concat([Buffer.from([255, 216, 255, 224]), Buffer.alloc(500)]);
  lapor((await minta('PUT', `/foto/${b1}/awal`, B.t, jpg)).kode === 200 && (await minta('GET', `/foto/${b1}/awal`, P.t)).b.equals(jpg) && (await minta('GET', `/foto/${b1}/awal`, D.t)).kode === 404, 'Foto tersimpan, dan petugas lain tidak bisa melihatnya');
  lapor((await minta('PUT', `/foto/${b1}/awal`, B.t, Buffer.from('<script>alert(1)</script>'.repeat(9)))).kode === 400 && (await minta('PUT', '/foto/..%2f..%2fx/awal', B.t, jpg)).kode === 404, 'Berkas bukan foto dan jalur aneh ditolak');
  lapor((await minta('PUT', `/foto/${b1}/awal`, B.t, Buffer.alloc(900000, 255)).catch(() => ({ kode: 413 }))).kode === 413, 'Foto terlalu besar ditolak');

  const luar = await fetch(U + '/sehat', { headers: { Origin: 'https://jahat.example' } }); lapor(luar.status === 403 && !luar.headers.get('access-control-allow-origin'), 'Situs lain ditolak');
  lapor((await minta('POST', '/akun/ubah', A.t, { id: 1, peran: 'petugas' })).kode === 400, 'Admin terakhir tidak bisa dicabut');
  const budi = (await minta('GET', '/akun', A.t)).b.akun.find((q) => q.pengguna === 'budi'); lapor(!('sandi' in budi), 'Daftar akun tidak memuat sandi');
  await minta('POST', '/akun/ubah', A.t, { id: budi.id, aktif: false }); lapor((await minta('GET', '/ambil', B.t)).kode === 401 && (await masuk('budi', B.sandi, 'hpB')).kode === 401, 'Akun yang dimatikan langsung keluar');
  for (let i = 0; i < 11; i++) await masuk('siti', 'tebakan' + i, 'hpX'); lapor((await masuk('siti', D.sandi, 'hpC')).kode === 429, 'Tebakan sandi dibatasi');
  geser = 16 * 6e4; lapor((await masuk('siti', D.sandi, 'hpC')).kode === 200, 'Batasnya lepas sendiri setelah 15 menit');
  geser = 31 * 864e5; lapor((await minta('GET', '/saya', A.t)).kode === 401, 'Sesi habis setelah 30 hari');
  lapor((await minta('POST', '/masuk', null, '{rusak')).kode === 400, 'JSON rusak ditolak');
  const isi = fs.readFileSync(path.join(data, 'sera.db')).toString('latin1') + (fs.existsSync(path.join(data, 'sera.db-wal')) ? fs.readFileSync(path.join(data, 'sera.db-wal')).toString('latin1') : ''); lapor(!isi.includes(P.t) && !isi.includes(P.sandi), 'Token dan sandi asli tidak tersimpan di database');
  const salin = path.join(data, 'salinan.db'); s.cadangkan(salin); const { DatabaseSync } = require('node:sqlite'); const z = new DatabaseSync(salin, { readOnly: true }); lapor(z.prepare('SELECT count(*) n FROM catatan').get().n === 2, 'Cadangan bisa dibuka'); z.close();
  await s.tutup(); fs.rmSync(data, { recursive: true }); console.log(gagal ? `${gagal} GAGAL` : 'Semua sesuai'); process.exit(gagal ? 1 : 0);
})();
