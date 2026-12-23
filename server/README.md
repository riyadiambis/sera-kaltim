# Server SERA-KALTIM

Server opsional untuk mengumpulkan catatan dari banyak petugas. Satu berkas Node dengan SQLite bawaan, tanpa pustaka tambahan.

| Peran | Bisa apa |
| --- | --- |
| Petugas | Mengirim, mengubah, dan menghapus catatannya sendiri |
| Pengawas | Melihat semua catatan dan foto, mengubah, dan menyetujui |
| Admin | Semua di atas, ditambah mengelola akun dan melihat jejak perubahan |

## Memasang

1. Siapkan Ubuntu 24.04 yang khusus untuk server ini, lalu jalankan `sh pasang.sh`.
2. Buat admin pertama dengan perintah yang muncul di akhir pemasangan. Sandi awal hanya tampil sekali dan wajib diganti.
3. Sambungkan alamat HTTPS ke port 8090. Jangan membuka port itu langsung ke internet.
4. Isi alamatnya di `index.html`: `<meta name="sera-server" content="https://...">`, dan tambahkan asalnya ke `connect-src`.

## Keamanan

- Sandi disimpan sebagai hash scrypt, dan token sesi hanya disimpan sidiknya. Sesi habis setelah 30 hari.
- Tebakan sandi dibatasi 10 kali per 15 menit untuk setiap akun.
- Setiap perangkat memakai blok nomor sendiri, jadi catatan petugas lain tidak bisa tertimpa.
- Hanya situs yang terdaftar di `SERA_ASAL` yang diterima.
- Cadangan harian disimpan 14 hari di mesin yang sama. Salin juga ke tempat lain.

Belum ada: masuk dua langkah, pemeriksaan keamanan oleh pihak luar, dan pengujian dengan banyak pengguna sungguhan.
