// Mesin tampilan kecil: {{ nilai }}, <sc-if>, <sc-for>, dan onclick/onchange/oninput
(function () {
  const lihat = (s, jalur) => jalur.trim().split('.').reduce((a, k) => (a == null ? a : a[k]), s);
  const isi = (s, teks) => {
    const satu = teks.match(/^\s*\{\{([^}]+)\}\}\s*$/);
    if (satu) return lihat(s, satu[1]);
    return teks.replace(/\{\{([^}]+)\}\}/g, (_, j) => { const v = lihat(s, j); return v == null ? '' : v; });
  };
  function buat(sumber, s, wadah) {
    sumber.childNodes.forEach((n) => {
      if (n.nodeType === 3) { wadah.appendChild(document.createTextNode(n.data.includes('{{') ? n.data.replace(/\{\{([^}]+)\}\}/g, (_, j) => lihat(s, j) ?? '') : n.data)); return; }
      if (n.nodeType !== 1) return;
      const tag = n.localName;
      if (tag === 'sc-if') { if (isi(s, n.getAttribute('value'))) buat(n, s, wadah); return; }
      if (tag === 'sc-for') { (isi(s, n.getAttribute('list')) || []).forEach((x) => buat(n, { ...s, [n.getAttribute('as')]: x }, wadah)); return; }
      const e = n.cloneNode(false);
      e._aksi = {};
      for (const a of [...n.attributes]) {
        if (!a.value.includes('{{')) { if (window.MALAM.gelap) { const w = window.MALAM.warna(a.name, a.value); if (w !== a.value) e.setAttribute(a.name, w); } continue; }
        const v = isi(s, a.value);
        if (a.name.startsWith('on')) { e.removeAttribute(a.name); e._aksi[a.name.slice(2)] = v; }
        else if (a.name === 'checked' || a.name === 'disabled' || a.name === 'selected') { v ? e.setAttribute(a.name, '') : e.removeAttribute(a.name); }
        else if (a.name === 'src' && !v) e.removeAttribute('src');
        else e.setAttribute(a.name, v == null ? '' : window.MALAM.warna(a.name, v));
      }
      buat(n, s, e);
      wadah.appendChild(e);
    });
  }
  const JENIS = ['click', 'change', 'input'];
  const pasang = (e) => {
    if (e.nodeType !== 1) return;
    JENIS.forEach((j) => { if (e._aksi && e._aksi[j]) e.addEventListener(j, (ev) => e._aksi[j] && e._aksi[j](ev)); });
    e.childNodes.forEach(pasang);
  };
  // Ubah hanya bagian yang berbeda, supaya animasi dan fokus tidak terputus
  function cocokkan(lama, baru) {
    const a = [...lama.childNodes], b = [...baru.childNodes];
    b.forEach((n, i) => {
      const o = a[i];
      if (!o) { lama.appendChild(n); pasang(n); return; }
      const punya = (x) => JENIS.filter((j) => x._aksi && x._aksi[j]).join();
      if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName || punya(o) !== punya(n)) { lama.replaceChild(n, o); pasang(n); return; }
      if (o.nodeType === 3) { if (o.data !== n.data) o.data = n.data; return; }
      if (o.hasAttribute('data-peta')) return; // isinya diurus peta.js
      for (const t of [...o.attributes]) if (!n.hasAttribute(t.name)) o.removeAttribute(t.name);
      for (const t of [...n.attributes]) if (o.getAttribute(t.name) !== t.value) o.setAttribute(t.name, t.value);
      if (o.localName === 'input') {
        if (o.type === 'checkbox') o.checked = n.hasAttribute('checked');
        else if (o.value !== n.value) o.value = n.value;
      }
      o._aksi = n._aksi;
      cocokkan(o, n);
      if (o.localName === 'select') { const p = [...o.options].findIndex((x) => x.hasAttribute('selected')); if (p >= 0 && o.selectedIndex !== p) o.selectedIndex = p; }
    });
    a.slice(b.length).forEach((x) => x.remove());
  }
  window.gambar = function (cetakan, wadah, data, kunci) {
    const baru = document.createElement('div');
    buat(cetakan.content, data, baru);
    if (wadah.dataset.kunci !== kunci) {
      const pertama = wadah.dataset.kunci === undefined;
      wadah.dataset.kunci = kunci;
      wadah.replaceChildren(...baru.childNodes);
      wadah.childNodes.forEach(pasang);
      const h = wadah.querySelector('h1');
      if (h && !pertama) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    } else cocokkan(wadah, baru);
  };
})();
