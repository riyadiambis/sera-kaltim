const hasil = SERA_UJI.jalankan(SERA.putuskan);
document.getElementById('ringkas').textContent = hasil.filter((h) => h.sesuai).length + ' dari ' + hasil.length + ' skenario sesuai. Dihitung langsung saat halaman ini dibuka.';
hasil.forEach((h, i) => {
  const tr = document.createElement('tr');
  [i + 1, h.nama, h.harus, h.muncul.join(', ') || 'Tidak ada', h.sesuai ? 'Sesuai' : 'Tidak sesuai'].forEach((x, n) => { const td = document.createElement('td'); td.textContent = x; if (n === 4) td.className = h.sesuai ? 'ok' : 'no'; tr.append(td); });
  document.getElementById('baris').append(tr);
});
