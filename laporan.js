// Rekap bulanan. Catatan yang sudah dicek ulang tidak dihitung dua kali.
(function (akar) {
  const bulanDari = (r) => (r.diperiksa || (r.waktu ? new Date(r.waktu).toLocaleDateString('sv-SE') : '')).slice(0, 7);
  const jumlah = (d) => Math.round(d.reduce((a, r) => a + r.kg, 0) * 10) / 10;
  const kelompok = (d, f) => { const m = new Map(); d.forEach((r) => { const k = f(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); }); return [...m].map(([nama, isi]) => ({ nama, n: isi.length, kg: jumlah(isi), selesai: jumlah(isi.filter((r) => r.tahap === 'selesai')) })).sort((a, b) => b.kg - a.kg); };
  const berlaku = (log) => log.filter((r) => !r.ganti && bulanDari(r));
  const daftarBulan = (log, ini) => [...new Set([ini, ...berlaku(log).map(bulanDari)])].sort().reverse();
  function susun(log, bulan) {
    const d = berlaku(log).filter((r) => bulanDari(r) === bulan), olah = d.filter((r) => r.hasil !== 'Ditahan'), tahan = d.filter((r) => r.hasil === 'Ditahan');
    return {
      n: d.length, kg: jumlah(d), olahKg: jumlah(olah), tahanKg: jumlah(tahan), tahanN: tahan.length, selesaiKg: jumlah(olah.filter((r) => r.tahap === 'selesai')),
      jalur: kelompok(olah, (r) => r.hasil), bahan: kelompok(d, (r) => r.bahan), lokasi: kelompok(d, (r) => r.lokasi || 'Tidak tercatat'),
      kira: d.filter((r) => r.takar && ['karung', 'pikap'].includes(r.takar.satuan)).length, uji: d.filter((r) => r.aturan.includes('R4') && r.hasil !== 'Ditahan').length, setuju: d.filter((r) => r.setuju).length, foto: d.filter((r) => r.foto && (r.foto.awal || r.foto.akhir)).length, isi: d
    };
  }
  const api = { bulanDari, daftarBulan, susun };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else akar.LAPORAN = api;
})(typeof window !== 'undefined' ? window : globalThis);
