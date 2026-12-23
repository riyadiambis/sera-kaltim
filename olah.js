// Cara mengolah: resep campuran, langkah kerja, dan pemeriksaan sebelum ditandai selesai. Sumber tiap angka ada di README.
(function (akar) {
  const L = typeof module !== 'undefined' && module.exports ? require('./lapangan.js') : akar.LAPANGAN;
  // Contoh hitungan Cornell: kadar air, karbon, dan nitrogen dalam persen
  const RUMPUT = { air: 77, c: 45, n: 2.4 }, DAUN = { air: 35, c: 50, n: 0.75 };
  const kering = (x) => (100 - x.air) / 100;
  // Berapa kg bahan B untuk 1 kg bahan A supaya perbandingan karbon dan nitrogennya sesuai sasaran
  const untukCN = (a, b, cn) => kering(a) * (a.c - cn * a.n) / (kering(b) * (cn * b.n - b.c));
  const untukAir = (a, b, air) => (a.air - air) / (air - b.air);
  const CACAHAN = 311; // kg per m3 untuk serpihan kayu, tabel bahan Cornell
  const GUNDUK = 0.76; // m3, yaitu 1 yard kubik, ukuran terkecil supaya tumpukan bisa panas

  const kayuKah = (b) => b === 'ranting' || b === 'cabang';
  const bulat = (x) => (x >= 20 ? Math.round(x / 5) * 5 : Math.max(1, Math.round(x)));
  const ang = (x) => x.toLocaleString('id-ID');
  const padat = (b) => L.SATUAN.karung.kg(b) * 10;
  const karung = (kg, b) => Math.max(1, Math.round(kg / L.SATUAN.karung.kg(b)));

  function campuran(bahan, kondisi, kg) {
    if (!(kg > 0)) return null;
    if (bahan === 'rumput' && kondisi === 'basah') {
      const dari = bulat(kg * untukCN(RUMPUT, DAUN, 30)), sampai = bulat(kg * untukAir(RUMPUT, DAUN, 60)), k = [karung(dari, 'daun'), karung(sampai, 'daun')];
      return { dengan: 'daun', kg: sampai, teks: `Campur dengan ${dari === sampai ? ang(dari) : `${ang(dari)} sampai ${ang(sampai)}`} kg daun kering, kira-kira ${k[0] === k[1] ? k[0] : `${k[0]} sampai ${k[1]}`} karung.` };
    }
    if (bahan === 'daun' && kondisi !== 'basah') {
      const n = bulat(kg * untukCN(DAUN, RUMPUT, 40));
      return { dengan: 'rumput', kg: n, teks: `Campur dengan sekitar ${ang(n)} kg rumput segar, kira-kira ${karung(n, 'rumput')} karung. Daun saja tetap jadi, tapi lebih lama.` };
    }
    if (bahan === 'rumput') return { dengan: 'daun', kg: bulat(kg), teks: `Campur dengan daun kering yang beratnya kira-kira sama, sekitar ${ang(bulat(kg))} kg.` };
    if (bahan === 'daun') return { dengan: null, kg: 0, teks: 'Tiriskan dulu, lalu campur dengan sedikit rumput supaya lebih cepat jadi.' };
    return { dengan: null, kg: 0, teks: 'Campur dengan rumput segar. Kayu saja sangat lambat menjadi kompos.' };
  }

  function langkah(jalur, bahan, kondisi, kg) {
    const kayu = kayuKah(bahan), basah = kondisi === 'basah';
    if (jalur === 'kompos') {
      const c = campuran(bahan, kondisi, kg), isi = kg / padat(bahan) + (c && c.dengan ? c.kg / padat(c.dengan) : 0);
      return [
        ...(kayu ? ['Cacah bahan sampai kecil.'] : []), ...(c ? [c.teks] : []),
        isi < GUNDUK ? 'Tumpukannya masih kecil. Kumpulkan sampai kira-kira 1 x 1 x 1 meter supaya bisa panas.' : 'Tumpuk sampai setinggi kira-kira 1 meter.',
        basah ? 'Genggam segenggam. Kalau airnya mengucur, tambah bahan kering.' : 'Siram sampai lembap. Pas kalau digenggam hanya keluar satu atau dua tetes air.',
        'Balik tumpukan secara berkala. Kalau ada termometer, jaga 55°C atau lebih selama minimal 3 hari.'
      ];
    }
    if (jalur === 'mulsa') {
      const m = kg / CACAHAN, luas = (t) => ang(Math.max(1, Math.round(m / t)));
      return [
        kayu ? 'Cacah bahan sampai kecil.' : bahan === 'rumput' ? (basah ? 'Jemur dulu. Rumput segar bisa menggumpal dan bau.' : 'Uraikan rumput yang menggumpal.') : basah ? 'Jemur sebentar, lalu cacah atau remas daunnya.' : 'Cacah atau remas daunnya supaya tidak mudah terbang.',
        kayu ? `Tebar setebal 5 sampai 10 cm.${kg >= 20 ? ` Cukup untuk sekitar ${luas(0.1)} sampai ${luas(0.05)} meter persegi.` : ''}` : bahan === 'rumput' ? 'Tebar tipis, 2 sampai 5 cm saja.' : 'Tebar setebal 5 sampai 8 cm.',
        'Beri jarak 10 cm dari batang pohon.',
        ...(kayu ? ['Tebar di permukaan saja, jangan dicampur ke tanah.', 'Jauhkan 30 cm dari bangunan supaya tidak menjadi jalan rayap.'] : [])
      ];
    }
    return [
      basah ? 'Keringkan dulu. Bahan basah tidak boleh langsung diolah.' : 'Pastikan bahannya benar-benar kering.', 'Samakan ukuran bahan.', 'Olah di alat pembuat biochar, jangan dibakar di tempat terbuka.',
      'Dinginkan sampai tidak ada bara.', 'Simpan dulu hasilnya. Jangan dipakai sebelum lolos uji mutu.'
    ];
  }

  // Syarat yang harus beres sebelum bahan boleh masuk alat
  const syarat = (jalur, kondisi) => (jalur === 'biochar' && kondisi === 'basah' ? 'Jemur sampai benar-benar kering (kadar air di bawah 25%). Bahan basah menghasilkan lebih banyak gas metana yang merusak udara.' : '');

  const cekSelesai = (jalur, aturan) => [
    ...({
      kompos: [...((aturan || []).includes('R12') ? ['Pernah panas 55°C atau lebih selama 3 hari'] : []), 'Warnanya kehitaman', 'Baunya seperti tanah', 'Sudah tidak panas'],
      mulsa: ['Tebalnya sesuai langkah kerja', 'Tidak menempel di batang pohon'],
      biochar: ['Sudah dingin, tidak ada bara', 'Hasil uji mutunya lolos']
    }[jalur] || []),
    ...((aturan || []).includes('R4') ? ['Hasil uji logam beratnya lolos'] : [])
  ];

  // Perkiraan hari kerja: berat dibagi kesanggupan alat yang paling lambat. Mulsa daun dan rumput tidak butuh alat.
  const hari = (jalur, bahan, kg, kap) => {
    const pakai = jalur === 'biochar' ? ['pirolisis'] : [...(kayuKah(bahan) ? ['pencacah'] : []), ...(jalur === 'kompos' ? ['komposter'] : [])];
    const batas = pakai.map((k) => kap[k]);
    return kg > 0 && batas.length && batas.every((x) => x > 0) ? Math.ceil(kg / Math.min(...batas)) : null;
  };
  // Pilihan yang paling cepat, hanya kalau semua waktunya diketahui dan memang ada yang lebih cepat
  const lebihCepat = (daftar, f) => { const w = daftar.map((j) => [j, f(j)]); if (w.length < 2 || w.some((x) => !x[1])) return null; w.sort((a, b) => a[1] - b[1]); return w[0][1] < w[1][1] ? w[0][0] : null; };

  const api = { RUMPUT, DAUN, untukCN, untukAir, campuran, langkah, syarat, cekSelesai, hari, lebihCepat };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else akar.OLAH = api;
})(typeof window !== 'undefined' ? window : globalThis);
