/* Penyimpanan data demo di localStorage (fallback ke memori jika diblokir). */
(function (S) {
  const KEY = { products: 'sjm.products.v1', posts: 'sjm.posts.v1' };
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const P = (id, name, category, price, stock, description) => ({ id, name, category, price, stock, description });
  const seed = {
    products: [
      P('p1', 'Oli Mesin Matic 10W-30 0,8 L', 'Oli', 58000, 40, 'Pelumas semi-sintetis untuk skuter matic pemakaian harian.'),
      P('p2', 'Oli Mesin Bebek 20W-50 1 L', 'Oli', 52000, 32, 'Oli mineral untuk motor bebek dan sport kopling manual.'),
      P('p3', 'Kampas Rem Depan', 'Rem', 45000, 18, 'Kampas rem cakram depan, gigitan stabil dan tidak berisik.'),
      P('p4', 'Rantai Motor 428H-120L', 'Rantai', 135000, 9, 'Rantai kuat untuk motor 110-150 cc, panjang 120 mata.'),
      P('p5', 'Busi Iridium', 'Busi', 78000, 25, 'Pengapian lebih stabil dan hemat bahan bakar.'),
      P('p6', 'Filter Udara Standar', 'Filter', 35000, 0, 'Filter udara pengganti, ukuran sesuai pabrikan.'),
      P('p7', 'Aki Kering 12V 5Ah', 'Kelistrikan', 185000, 7, 'Aki bebas perawatan untuk motor injeksi dan karburator.'),
      P('p8', 'Filter Oli', 'Filter', 28000, 30, 'Menyaring kotoran logam agar oli tetap bersih lebih lama.')
    ],
    posts: [
      { id: 'n1', title: 'Kapan waktu yang tepat ganti oli?', date: '2026-12-08', body: 'Untuk motor matic, ganti oli setiap 2.000-3.000 km atau sesuai buku servis. Cek warna dan kekentalan oli secara berkala.' },
      { id: 'n2', title: 'Tanda kampas rem harus diganti', date: '2026-11-28', body: 'Bunyi berdecit, tuas rem terasa dalam, atau ketebalan kampas kurang dari 2 mm: saatnya ganti sebelum cakram ikut aus.' },
      { id: 'n3', title: 'Stok baru: aki kering dan busi iridium', date: '2026-11-15', body: 'Barang baru sudah tersedia. Kirim tipe motormu lewat WhatsApp dan kami cek kecocokannya.' }
    ]
  };
  let mem = {}, persistent = true;

  function write(t, list) {
    mem[t] = list;
    if (!persistent) return;
    try { localStorage.setItem(KEY[t], JSON.stringify(list)); } catch (e) { persistent = false; }
  }
  function read(t) {
    let raw = null;
    if (persistent) { try { raw = localStorage.getItem(KEY[t]); } catch (e) { persistent = false; } }
    if (!persistent) return mem[t] || (mem[t] = clone(seed[t]));
    if (raw === null) { write(t, clone(seed[t])); return clone(seed[t]); }
    try {
      const v = JSON.parse(raw);
      if (!Array.isArray(v)) throw new Error('bad');
      return v;
    } catch (e) { throw new Error('Data ' + t + ' di browser ini rusak dan tidak bisa dibaca.'); }
  }

  S.store = {
    list: (t) => read(t),
    save(t, item) {
      const l = read(t);
      if (item.id) {
        const i = l.findIndex((x) => x.id === item.id);
        if (i > -1) l[i] = item; else l.push(item);
      } else { item.id = uid(); l.unshift(item); }
      write(t, l);
      return item;
    },
    remove(t, id) { write(t, read(t).filter((x) => x.id !== id)); },
    reset() { Object.keys(KEY).forEach((t) => write(t, clone(seed[t]))); },
    get persistent() { return persistent; }
  };
})(window.SJM);
