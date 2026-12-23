![Tiga layar SERA-KALTIM: memilih bahan, hasil rekomendasi mulsa, dan bahan yang ditahan](docs/sampul.png)

# SERA-KALTIM

[![Uji aturan](https://github.com/riyadiambis/sera-kaltim/actions/workflows/uji.yml/badge.svg)](https://github.com/riyadiambis/sera-kaltim/actions/workflows/uji.yml)

Aplikasi web untuk HP, tablet, dan laptop yang membantu petugas taman di Samarinda menentukan nasib daun, rumput, ranting, dan cabang hasil pemangkasan. Aplikasi memeriksa keamanan bahan lebih dulu, lalu membandingkan tiga pilihan olahan: kompos, mulsa, dan biochar.

**[Coba aplikasinya](https://riyadiambis.github.io/sera-kaltim/)** · [Lihat hasil uji aturan](https://riyadiambis.github.io/sera-kaltim/uji.html)

> **In English:** a responsive web decision-support prototype (phone, tablet, laptop) for urban green waste in Samarinda, Indonesia. Fixed safety rules screen each batch first. Only batches that pass are ranked between compost, mulch, and biochar with multi-criteria analysis and a 1,000-run sensitivity test. Every batch gets a map location and a QR passport that opens its full decision trail on any phone, with no server. Built with plain JavaScript, no runtime dependencies.

Status: purwarupa. Skor berasal dari literatur dan belum dikalibrasi dengan data lapangan Samarinda.

## Masalah yang diselesaikan

Residu taman bisa menjadi produk yang berguna, tetapi bahan yang tercampur oli, sampah, atau penyakit tanaman tidak boleh ikut diolah. Jika semua pertimbangan langsung dijumlahkan menjadi satu skor, biaya yang murah bisa menutupi bahan yang berbahaya.

SERA-KALTIM memisahkan keduanya. Bahan yang gagal pemeriksaan keamanan langsung ditahan dan tidak pernah diberi skor.

## Tampilan

| 1. Pilih bahan | 2. Cek keamanan | 3. Baca hasil |
| :---: | :---: | :---: |
| <img src="docs/2-bahan.png" alt="Layar memilih jenis bahan, lokasi, berat, dan kondisi" width="100%"> | <img src="docs/3-cek-keamanan.png" alt="Layar pertanyaan keamanan bahan" width="100%"> | <img src="docs/4-hasil.png" alt="Layar hasil dengan rekomendasi mulsa dan perbandingan skor" width="100%"> |

| 4. Tempel paspor | Peta residu | Statistik |
| :---: | :---: | :---: |
| <img src="docs/6-paspor.png" alt="Layar paspor residu dengan kode QR" width="100%"> | <img src="docs/9-peta.png" alt="Peta sebaran residu di Samarinda" width="100%"> | <img src="docs/7-statistik.png" alt="Layar statistik dengan grafik donat dan simulasi" width="100%"> |

| Tandai asal bahan | Bahan ditahan | Perkenalan |
| :---: | :---: | :---: |
| <img src="docs/10-lokasi.png" alt="Layar memilih titik asal bahan di peta" width="100%"> | <img src="docs/5-ditahan.png" alt="Layar bahan ditahan karena tercampur sampah" width="100%"> | <img src="docs/11-perkenalan.png" alt="Layar perkenalan dengan ilustrasi pesut Mahakam" width="100%"> |

<img src="docs/12-hewan.png" alt="Empat layar perkenalan: pesut Mahakam, komodo, bekantan, dan cenderawasih" width="100%">

| Mode malam | Laporan bulanan |
| :---: | :---: |
| <img src="docs/17-malam.png" alt="Beranda dalam mode malam" width="60%"> | <img src="docs/18-laporan.png" alt="Laporan bulanan dengan rekap berat" width="60%"> |

### Laptop dan tablet

<img src="docs/13-laptop.png" alt="Hasil di laptop dengan ringkasan langkah di sisi kanan" width="100%">

<img src="docs/16-laptop-cek.png" alt="Pertanyaan keamanan di laptop, satu baris untuk tiap pertanyaan" width="100%">

| Riwayat di laptop | Tablet berdiri |
| :---: | :---: |
| <img src="docs/14-riwayat.png" alt="Riwayat di laptop dengan pencarian dan saringan" width="100%"> | <img src="docs/15-tablet.png" alt="Beranda dua kolom di tablet" width="100%"> |

Susunan layar mengikuti ruang yang tersedia, bukan jenis perangkatnya. Fitur dan aturannya sama di semua ukuran.

Lokasi dan catatan pada gambar adalah data contoh.

## Fitur

- **Peta Samarinda dan koordinat**: asal bahan ditandai di peta atau lewat GPS, lalu semua catatan terlihat di satu peta sebaran.
- **Paspor residu**: setiap tumpukan punya kode QR berisi asal, jawaban keamanan, dan alasan keputusannya. Bisa dibuka di HP lain tanpa server.
- **Takaran lapangan**: kg, ton, karung, atau pikap, dengan perkiraan berat otomatis.
- **Tiga ukuran layar**: satu kolom di HP, dua kolom di tablet, dan satu langkah dengan ringkasan di sisi kanan untuk laptop.
- **Pertanyaan seperlunya**: empat untuk ranting dan cabang, lima untuk daun dan rumput, dan semua jawaban amannya "Tidak". Bahan yang sudah pasti ditahan langsung mendapat hasil tanpa mengisi sisanya.
- **Cek ulang**: bahan yang ditahan bisa diperiksa lagi setelah dibersihkan. Catatan lama tetap tersimpan dan saling terhubung.
- **Kelola catatan**: ubah, hapus, tandai tahap pengerjaan, cari, dan saring menurut bahan, status, atau waktu.
- **Simpan otomatis**: isian yang belum selesai tidak hilang saat aplikasi tertutup.
- **Penyaringan keamanan** dengan aturan tetap, sehingga setiap keputusan bisa diperiksa.
- **Rekomendasi beserta alasannya**, termasuk pilihan yang dicoret dan langkah berikutnya.
- **Tanda hampir setara**: kalau dua olahan nilainya terlalu dekat, aplikasi tidak memaksakan satu pemenang. Petugas yang memilih, dan pilihannya tercatat.
- **Cara mengolah yang rinci**: takaran campuran kompos, tebal mulsa, luas yang bisa ditutup, dan syarat kering untuk biochar, dihitung dari jenis, kondisi, dan berat bahan.
- **Kapasitas alat**: kalau kesanggupan alat per hari diisi, aplikasi menghitung lama pengerjaan. Saat dua pilihan hampir setara, yang lebih cepat selesai didahulukan.
- **Laporan bulanan** siap cetak satu halaman, lengkap dengan rekap menurut olahan, bahan, dan lokasi, serta berat untuk jenis Kayu, Ranting, dan Daun di SIPSN.
- **Foto bukti** sebelum dan sesudah diolah. Foto dikecilkan, dan data lokasi bawaan kamera dihapus.
- **Kata sehari-hari**: halaman petugas memakai kata yang mudah. Istilah kajian dan nomor aturan hanya ada di catatan, Statistik, dan halaman uji.
- **Mode malam** mengikuti pengaturan perangkat, dan bisa diganti kapan saja.
- **Data terpusat (opsional)**: petugas mencatat tanpa internet, lalu catatan terkirim sendiri saat online. Pengawas melihat semua catatan dan menyetujuinya, admin mengelola akun. Tanpa akun, aplikasi tetap bisa dipakai penuh di perangkat sendiri.
- **Cek akhir**: catatan baru bisa ditandai selesai setelah ciri hasilnya diperiksa. Bahan dari tepi jalan wajib lolos uji logam berat.
- **Uji kestabilan** 1.000 putaran yang mengacak bobot dan skor bersamaan.
- **Riwayat yang bisa ditelusuri** sampai jawaban, alat, dan aturan yang aktif, serta bisa diunduh sebagai tabel (CSV).
- **Bisa dipakai tanpa internet** setelah pernah dibuka sekali.

## Cara kerja

```mermaid
flowchart LR
    A[Catat bahan] --> B{Aman?}
    B -- Tidak --> T[Ditahan]
    B -- Ya --> C{Alat tersedia?}
    C -- Tidak ada pilihan --> T
    C -- Ada --> D[Bandingkan skor]
    D --> E[Uji 1.000 putaran]
    E --> F[Rekomendasi dan alasan]
```

| Kode | Kondisi | Keputusan |
| --- | --- | --- |
| R1 | Asal bahan tidak diketahui | Ditahan |
| R2 | Tercampur sampah, atau terkena oli, bahan kimia, atau racun rumput | Ditahan |
| R3 | Tanamannya mati, busuk, atau sakit | Ditahan |
| R4 | Diambil kurang dari 10 meter dari jalan ramai | Lanjut, dengan tanda uji logam berat |
| R5 | Banyak tanah atau pasir menempel | Biochar dicoret |
| R6 | Tidak ada alat pembuat biochar (pirolisis) | Biochar dicoret |
| R7 | Tidak ada tempat pengomposan | Kompos dicoret |
| R8 | Ranting atau cabang tanpa mesin pencacah | Kompos dan mulsa dicoret |
| R9 | Tidak ada pilihan yang tersisa | Ditahan |
| R10 | Jawaban "Tidak tahu" pada R2 atau R3 | Ditahan |
| R12 | Daun atau rumput banyak bercak atau jamur | Mulsa dicoret, dan kompos wajib panas |

R11, untuk produk yang gagal uji mutu, menyusul karena memerlukan hasil laboratorium.

<details>
<summary><strong>Cara skor dihitung dan sumber datanya</strong></summary>

Setiap jalur dinilai 1 sampai 5 pada empat kriteria. Biaya dan emisi dihitung lurus dari nilai terbaik (5) ke terburuk (1). Rekomendasi memakai titik tengah rentang dan bobot setara. Kestabilan dihitung dari 1.000 putaran yang mengacak bobot dan skor bersamaan.

| Data per ton bahan | Kompos | Mulsa | Biochar | Sumber |
| --- | --- | --- | --- | --- |
| Biaya (USD) | 11,2-32,3, ditambah biaya cacah untuk kayu | 10,2-19,5 | 32,5-78,8 | Pandyaswargo & Premakumara (2014); Gilanipoor et al. (2020); Saharudin et al. (2024); Samsudin et al. (2025) |
| Emisi (kg CO2e) | -41 sampai 150 | -200 sampai 100 | -454 sampai 0 | Nordahl et al. (2020); Adhikari et al. (2024); Lan et al. (2022); Paula et al. (2025); Smebye et al. (2017) |

Mutu hasil dan kebutuhan taman adalah penilaian ordinal rancangan tim. Batas atas emisi mulsa (100) adalah asumsi. Biaya biochar dihitung dari biaya per ton produk dikali rendemen 28% dan 20%.

TPA hanya pembanding. Biayanya dianggap paling baik, dan emisinya sekitar 400 kg CO2e per ton (Nordahl et al., 2020).

### Kapan dua pilihan disebut hampir setara

Tandanya muncul kalau selisih skor kurang dari 5 poin atau kestabilannya di bawah 65%. Batas ini berasal dari pembandingan internal: 48 kasus dihitung ulang dengan metode WPM, TOPSIS, dan min-max. Semua kasus yang pemenangnya berbeda mempunyai kestabilan paling tinggi 64%. Batasnya belum diuji dengan keputusan petugas di lapangan.

### Dasar pertanyaan keamanan

| Pertanyaan | Dasar |
| --- | --- |
| Racun rumput | [North Carolina Department of Agriculture](https://ncagr.gov/divisions/structural-pest-control-and-pesticides/pesticide/enforcement-trends/herbicide-carryover-in-manure-pdf/open): sebagian herbisida tetap aktif setelah dikomposkan. Batas tiga kali pangkas mengikuti [Iowa State University](https://yardandgarden.extension.iastate.edu/how-to/using-mulch-garden) |
| Jarak 10 meter dari jalan ramai | [Penelitian tanah pertanian tepi jalan di Thailand](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6427218/). Yang diukur tanah, bukan daun, jadi ini batas awal |
| Bercak daun dan penyakit | [University of Florida](https://sfyl.ifas.ufl.edu/sarasota/natural-resources/waste-reduction/composting/what-is-composting/what-can-be-composted/problem-materials): panas tiga hari membunuh sebagian besar penyakit, bukan semuanya |

Kata-kata pertanyaannya belum dicoba ke petugas taman.

### Dasar cara mengolah

| Petunjuk | Dasar |
| --- | --- |
| 100 kg rumput segar dicampur 35 sampai 70 kg daun kering | [Cornell Composting](https://www.css.cornell.edu/cwmi/compost/calc/cn_ratio.html): 3,5 kg daun per 10 kg rumput untuk C/N 30, atau 6,8 kg untuk kadar air 60% |
| Daun kering dicampur rumput segar yang beratnya hampir sama | Rumus Cornell yang sama, dengan sasaran C/N 40. Batas 20 sampai 40 dari [Oregon State University](https://extension.oregonstate.edu/es/node/99066/printable/print) |
| Uji genggam, keluar satu atau dua tetes | [University of Georgia](https://fieldreport.caes.uga.edu/?p=94406): beberapa tetes pada kadar air 40 sampai 60% |
| Tumpukan sekitar 1 x 1 x 1 meter | [Washington State University](https://www.piercecountywa.gov/DocumentCenter/View/158128/WSUExtension-BackyardComposting): sekitar 1 yard kubik |
| 55°C atau lebih selama minimal 3 hari | [Pemerintah British Columbia](https://www2.gov.bc.ca/assets/gov/farming-natural-resources-and-industry/agriculture-and-seafood/agricultural-land-and-environment/waste-management/compost-management/factsheet_3_the_composting_process.pdf) |
| Kompos matang: kehitaman, bau tanah, tidak panas | SNI 19-7030-2004 |
| Mulsa kayu 5 sampai 10 cm, 10 cm dari batang | [University of Illinois](https://extension.illinois.edu/sites/default/files/proper_mulching_techniques_infosheet.pdf) |
| Mulsa daun 5 sampai 8 cm, rumput 2 sampai 5 cm | [University of Maryland](https://www.extension.umd.edu/resource/mulching-trees-and-shrubs) |
| Mulsa kayu 30 cm dari bangunan | [University of Nebraska](https://extension.unl.edu/statewide/platte/Horticulture/23%20December%2018%20Recycled%20Wood%20Chip%20Safety.pdf) |
| Mulsa kayu di permukaan, tidak dicampur ke tanah | [Washington State University](https://pubs.extension.wsu.edu/?p=11205) |
| Bahan biochar di bawah 25% kadar air | [The Biochar Journal](https://www.biochar-journal.org/tbj/media/doc/Emission%20White%20Paper.pdf) |

Sebagian besar panduan ini disusun untuk daerah beriklim sedang. Takarannya adalah titik awal, bukan resep yang sudah diuji di Samarinda. Luas mulsa kayu memakai berat jenis serpihan 311 kg/m3 dari [tabel bahan Cornell](https://compost.css.cornell.edu/feas.study.tab6.html).

### Perkiraan berat dari takaran

| Bahan lepas | Berat jenis (kg/m3) | Dasar |
| --- | --- | --- |
| Daun | 133 | 200-250 lb/yd3, [US EPA, Appendix D](https://archive.epa.gov/epawaste/nonhaz/municipal/web/pdf/app-d.pdf) |
| Rumput | 237 | 350-450 lb/yd3, US EPA, Appendix D |
| Ranting | 75 | 127 lb/yd3, [Washington Department of Ecology (2019)](https://apps.ecology.wa.gov/publications/documents/1507004.pdf) |
| Cabang | 208 | 350 lb/yd3, [Seattle Public Utilities](https://seattle.gov/documents/Departments/SPU/Documents/AnnualRecyclingReports_GeneralMeasurementStandards-ReportingGuidelines.pdf) |

Isi karung 0,1 m3 dan bak pikap 1,5 m3 adalah asumsi tim. Angkanya perlu dicek dengan penimbangan di lapangan.

</details>

## Pengujian

- 13 skenario keputusan sesuai dengan hasil yang diharapkan.
- 419.904 kombinasi masukan diperiksa, tanpa pelanggaran aturan.
- 30 pemeriksaan server: izin tiap peran, tebakan sandi, catatan rusak, kiriman ganda, dan cadangan.
- Resep campuran dicocokkan dengan contoh hitungan Cornell, dan langkah kerja diperiksa untuk semua olahan, bahan, dan kondisi.
- Pengujian ini memeriksa aturan aplikasi, bukan mutu produk atau kinerja di lapangan.

![Halaman uji yang menunjukkan 13 dari 13 skenario sesuai](docs/8-halaman-uji.png)

## Teknologi

HTML, CSS, dan JavaScript tanpa framework dan tanpa proses build. Data disimpan di `localStorage` dan foto di IndexedDB, mode tanpa internet memakai service worker, dan aplikasi diterbitkan lewat GitHub Pages. Peta memakai [Leaflet](https://leafletjs.com) (BSD-2-Clause) dengan data OpenStreetMap, dan kode QR memakai [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT).

| Berkas | Isi |
| --- | --- |
| `aturan.js` | Aturan, rentang literatur, dan uji 1.000 putaran |
| `app.js`, `tampilan.js` | Alur layar dan mesin tampilan |
| `index.html`, `gaya.css` | Tampilan |
| `olah.js` | Resep campuran, langkah kerja, dan cek akhir |
| `lapangan.js`, `peta.js` | Titik acuan, takaran, dan peta |
| `laporan.js`, `foto.js`, `malam.js` | Rekap bulanan, foto bukti, dan mode malam |
| `kirim.js`, `server/` | Pengiriman otomatis dan server opsional (Node dan SQLite, tanpa pustaka tambahan) |
| `paspor.js` | Isi dan pembacaan kode QR |
| `sw.js` | Mode tanpa internet |
| `skenario.js`, `tests/uji.js`, `uji.html` | Skenario dan pengujian |

## Menjalankan di komputer sendiri

```bash
git clone https://github.com/riyadiambis/sera-kaltim.git
cd sera-kaltim
python3 -m http.server 8000   # buka http://localhost:8000
node tests/uji.js             # uji aturan
node --no-warnings server/uji.js   # uji server, butuh Node 22.13 ke atas
```

## Privasi dan batasan

- Tanpa akun, catatan dan foto hanya tersimpan di browser masing-masing, dan tidak ada yang dikirim ke server.
- Setelah masuk dengan akun, catatan, foto, dan nama petugas dikirim ke server uji coba milik pengembang. Jangan memakai data resmi sebelum ada persetujuan dinas. Sandi disimpan sebagai hash scrypt, dan setiap perubahan tercatat.
- Tanpa akun tidak ada login. Siapa pun yang memegang perangkatnya bisa membaca dan menghapus riwayat.
- Tidak ada skrip, font, atau pelacak dari situs lain. Gambar peta dan nama jalan diambil dari OpenStreetMap, dan titik yang dipilih dikirim ke layanan Nominatim untuk mencari nama jalannya. Karena itu, bagian peta yang belum pernah dibuka memerlukan internet.
- Nama petugas boleh dikosongkan. Kalau diisi, nama itu tersimpan di perangkat dan ikut di berkas CSV, tetapi tidak dimasukkan ke kode QR.
- Lokasi HP hanya dibaca saat tombol Lokasi saya ditekan. Koordinat ikut tersimpan di dalam kode QR, jadi siapa pun yang memindainya bisa melihat asal bahan.
- Isi kode QR tidak ditandatangani. Paspor memudahkan penelusuran, tetapi belum membuktikan keaslian catatan.
- Berat bahan memengaruhi takaran dan langkah kerja, tetapi belum memengaruhi pilihan olahannya. Kapasitas alat baru dipakai untuk menghitung lama kerja dan memilih di antara dua pilihan yang hampir setara. Jumlah tenaga belum dihitung.
- Hasilnya berarti lolos penyaringan awal, bukan jaminan bahwa bahan aman.

## Pengembang

Arah produk, aturan, dan pengujian aplikasi dipimpin oleh **Rahmat Riyadi** ([GitHub](https://github.com/riyadiambis), [LinkedIn](https://www.linkedin.com/in/riyadi-ofisharu)), mahasiswa Informatika Universitas Mulawarman. Konsep SERA-KALTIM disusun bersama tim. Kode ditulis dengan bantuan Claude, asisten AI dari Anthropic. Ilustrasi pesut dibuat dengan Gemini, sedangkan komodo, bekantan, dan cenderawasih digambar sebagai SVG bergerak dengan bantuan Claude.
