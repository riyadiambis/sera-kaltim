// Menempelkan peta Leaflet ke elemen [data-peta]. Isinya diurus di sini, bukan oleh mesin tampilan.
(() => {
  let aktif = null;
  const pin = (m) => L.divIcon({ className: '', iconSize: [46, 46], iconAnchor: [23, 23], html: `<span class="pin ${m.tahan ? 'pin-tahan' : 'pin-olah'}"><svg width="32" height="24" aria-hidden="true"><use href="#g-${m.bahan}"></use></svg>${m.jumlah > 1 ? `<b>${m.jumlah}</b>` : ''}</span>` });
  const buang = () => { if (aktif) { aktif.peta.remove(); aktif = null; } };
  function buatPeta(el, o) {
    const mini = o.jenis === 'mini';
    const peta = L.map(el, { zoomControl: false, attributionControl: true, minZoom: 10, maxZoom: 19, ...(mini ? { dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false } : {}) });
    peta.attributionControl.setPrefix(false);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, crossOrigin: true, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' }).addTo(peta)
      .on('tileerror', () => el.classList.add('peta-kosong')).on('tileload', () => el.classList.remove('peta-kosong'));
    peta.setView(o.tengah, o.zoom);
    return peta;
  }
  // o: { jenis: 'pilih' | 'sebaran' | 'mini', tengah, zoom, tanda, geser(titik), buka(id) }
  window.PETA = {
    perbarui(wadah, o) {
      const el = wadah.querySelector('[data-peta]');
      if (!el || !o) { buang(); return; }
      if (!aktif || aktif.el !== el) {
        buang();
        aktif = { el, o, peta: buatPeta(el, o), lapis: null, kunci: '' };
        const p = aktif.peta;
        p.on('dragend', () => { if (aktif) aktif.meluncur = true; });
        p.on('moveend', () => { if (aktif) aktif.meluncur = false; const c = p.getCenter(); if (aktif && aktif.o.geser) aktif.o.geser([+c.lat.toFixed(5), +c.lng.toFixed(5)]); });
        if (o.jenis === 'sebaran' && o.tanda.length > 1) p.fitBounds(o.tanda.map((m) => m.titik), { paddingTopLeft: [40, 150], paddingBottomRight: [40, 130], maxZoom: 15, animate: false });
      }
      aktif.o = o;
      const kunci = (o.tanda || []).map((m) => m.id + m.titik + m.jumlah + m.tahan).join();
      if (kunci === aktif.kunci && aktif.lapis) return;
      aktif.kunci = kunci;
      if (aktif.lapis) aktif.lapis.remove();
      aktif.lapis = L.layerGroup((o.tanda || []).map((m) => {
        const t = L.marker(m.titik, { icon: pin(m), title: m.nama, alt: m.nama, interactive: o.jenis === 'sebaran', keyboard: o.jenis === 'sebaran' });
        return o.jenis === 'sebaran' ? t.on('click', () => aktif.o.buka(m.id)) : t;
      })).addTo(aktif.peta);
    },
    // Peta masih meluncur setelah digeser: hentikan dan pakai titik yang sedang terlihat
    berhenti() { if (!aktif || !aktif.meluncur) return null; aktif.peta.stop(); if (aktif) aktif.meluncur = false; const c = aktif.peta.getCenter(); return [+c.lat.toFixed(5), +c.lng.toFixed(5)]; },
    terbang(titik, zoom = 17) { if (aktif) aktif.peta.setView(titik, zoom, { animate: !matchMedia('(prefers-reduced-motion: reduce)').matches }); }
  };
})();
