// Mode malam untuk tim yang bekerja setelah gelap. Warna latar dan warna teks dipetakan terpisah.
(function (akar) {
  const LATAR = { EFF4E3: '12180F', FFFFFF: '1F281A', DDE8CC: '2E3B27', E3ECD3: '1A2215', C9D3BC: '3A4534', BBD0A4: '4A5B3E', FBE6AE: '43350F', FFF3D0: '3A2F10', FDE3D2: '4A2313', DFF0CC: '24401C', D3EBB4: '2C4120', F5D9BF: '47311F', E9DDCB: '3B342A', '16210F': '070A05', '3D443B': '93A08E', '8A5A33': 'B57B4A', A9B1A2: '7E8A76' };
  const TEKS = { '16210F': 'EAF1DF', 465240: 'B4C2A6', '3B4635': 'C3CEB8', '33402C': 'C3CEB8', '5B6754': 'A3B195', '1F5A17': '9AD67F', '2A7420': '9AD67F', '8F3407': 'FFB48F', A83A08: 'FFB48F', '5B3E00': 'F6CB62', '4A3300': 'F3DFA8', '2E2000': 'F3DFA8' };
  const GARIS = { EFF4E3: '2E3B27', C9D3BC: '4A5B3E', '3D443B': '93A08E', '8A5A33': 'B57B4A' };
  // Di atas kuning dan hijau muda, teksnya tetap gelap
  const TERANG = /background: #(F6CB62|C9EB9C|FFEFC4)/;
  const KUNCI = 'sera-kaltim-tema', sistem = akar.matchMedia('(prefers-color-scheme: dark)');
  let gelap = false, cetak = false;
  const simpan = () => { try { return localStorage.getItem(KUNCI); } catch { return null; } };
  const terapkan = () => {
    const p = simpan(); gelap = !cetak && (p ? p === 'gelap' : sistem.matches);
    document.documentElement.classList.toggle('malam', gelap);
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = gelap ? '#12180F' : '#EFF4E3';
  };
  const kelas = Object.entries(LATAR).map(([k, v]) => `--b-${k}: #${v}`).concat(Object.entries(TEKS).map(([k, v]) => `--t-${k}: #${v}`)).join('; ');
  document.head.append(Object.assign(document.createElement('style'), { textContent: `:root.malam { color-scheme: dark; ${kelas} }` }));
  terapkan();
  akar.MALAM = {
    get gelap() { return gelap; },
    warna(nama, v) {
      if (!gelap || !v) return v;
      if (nama === 'stroke') return GARIS[v.slice(1)] ? '#' + GARIS[v.slice(1)] : v;
      if (nama !== 'style') return v;
      const terang = TERANG.test(v);
      return v.replace(/(background|color): #([0-9A-F]{6})/g, (m, p, h) => { const g = p === 'color' ? !terang && TEKS[h] : LATAR[h]; return g ? `${p}: #${g}` : m; });
    },
    ganti() { try { localStorage.setItem(KUNCI, gelap ? 'terang' : 'gelap'); } catch { /* tidak apa-apa */ } terapkan(); },
    saatBerubah(f) {
      sistem.addEventListener('change', () => { terapkan(); f(); });
      addEventListener('beforeprint', () => { cetak = true; terapkan(); f(); }); addEventListener('afterprint', () => { cetak = false; terapkan(); f(); });
    }
  };
})(window);
