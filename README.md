# SERA-KALTIM

Purwarupa web untuk membantu petugas memilih pemanfaatan residu vegetasi taman di Samarinda: kompos, mulsa, atau biochar.

Status: **menunggu pengecekan tim**. Skor berasal dari rentang literatur, belum data lapangan Samarinda. Tiga catatan awal di riwayat adalah data contoh.

## Isi berkas

| Berkas | Isi |
| --- | --- |
| `aturan.js` | Aturan R1-R10, rentang literatur, dan uji 1.000 putaran |
| `skenario.js`, `uji.html` | Sepuluh skenario uji dan halaman hasilnya |
| `index.html`, `gaya.css` | Tampilan |
| `app.js`, `tampilan.js` | Alur layar dan mesin tampilan |

Riwayat hanya tersimpan di browser masing-masing, tidak dikirim ke server. Unduh CSV dari layar Semua riwayat untuk membagikannya.

## Keamanan dan batasnya

- Tidak memuat apa pun dari situs lain. Font disimpan di `font/`, dan aturan CSP menolak skrip dari luar.
- Catatan yang rusak atau bentuknya salah dibuang saat dibaca. Isian ditampilkan sebagai teks biasa.
- `sw.js` membuat aplikasi bisa dibuka tanpa internet setelah pernah dibuka sekali. Versi terbaru tetap didahulukan.
- Belum ada login dan penyimpanan bersama. Siapa pun yang memegang HP-nya bisa membaca dan menghapus riwayat.
- R11 (gagal uji mutu) belum diterapkan, menyusul saat uji berdampingan.

## Mencoba dan menguji

Buka `index.html` di browser. Untuk uji otomatis: `node tests/uji.js`.

## Cara skor dihitung

Setiap jalur dinilai 1 sampai 5 pada empat kriteria. Biaya dan emisi dihitung lurus dari nilai terbaik (5) ke terburuk (1). Rekomendasi memakai titik tengah rentang dan bobot setara. Kestabilan dihitung dari 1.000 putaran yang mengacak bobot dan skor bersamaan.

| Data per ton bahan | Kompos | Mulsa | Biochar | Sumber |
| --- | --- | --- | --- | --- |
| Biaya (USD) | 11,2-32,3, ditambah biaya cacah untuk kayu | 10,2-19,5 | 32,5-78,8 | Pandyaswargo & Premakumara (2014); Gilanipoor et al. (2020); Saharudin et al. (2024); Samsudin et al. (2025) |
| Emisi (kg CO2e) | -41 sampai 150 | -200 sampai 100 | -454 sampai 0 | Nordahl et al. (2020); Adhikari et al. (2024); Lan et al. (2022); Paula et al. (2025); Smebye et al. (2017) |

Mutu hasil dan kebutuhan taman adalah penilaian ordinal rancangan tim. Batas atas emisi mulsa (100) adalah asumsi. Biaya biochar dihitung dari biaya per ton produk dikali rendemen 28% dan 20%.

TPA hanya pembanding. Biayanya dianggap paling baik, dan emisinya sekitar 400 kg CO2e per ton (Nordahl et al., 2020).
