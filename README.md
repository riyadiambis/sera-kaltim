# SERA-KALTIM

Purwarupa web untuk membantu petugas memilih pemanfaatan residu vegetasi taman di Samarinda: kompos, mulsa, atau biochar.

Status: **menunggu pengecekan tim**. Skor pemeringkatan dan riwayat masih data contoh, jadi angkanya jangan dikutip.

## Isi berkas

| Berkas | Isi |
| --- | --- |
| `aturan.js` | Aturan R1-R10, skor contoh, dan uji 1.000 bobot |
| `skenario.js`, `uji.html` | Sepuluh skenario uji dan halaman hasilnya |
| `index.html`, `gaya.css` | Tampilan |
| `app.js`, `tampilan.js` | Alur layar dan mesin tampilan |

Riwayat hanya tersimpan di browser masing-masing, tidak dikirim ke server.

## Mencoba dan menguji

Buka `index.html` di browser. Untuk uji otomatis: `node tests/uji.js`.
