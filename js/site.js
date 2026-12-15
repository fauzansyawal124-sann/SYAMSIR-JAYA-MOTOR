/* Halaman publik: produk, kabar, dan isi dinamis. */
(function (S) {
  const { store, ui, config: c } = S;
  const $ = (s) => document.querySelector(s);
  let products = [], cat = 'Semua';
  const skel = (n) => Array.from({ length: n }, () => '<div class="card skel" aria-hidden="true"></div>').join('');

  function fillStatic() {
    document.querySelectorAll('[data-wa]').forEach((a) => { a.href = ui.wa('Halo Syamsir Jaya Motor, saya mau tanya produk.'); a.target = '_blank'; a.rel = 'noopener'; });
    document.querySelectorAll('[data-cfg]').forEach((n) => { n.textContent = c[n.dataset.cfg]; });
    const y = $('#year'); if (y) y.textContent = new Date().getFullYear();
  }
  function chips() {
    const cats = ['Semua'].concat(Array.from(new Set(products.map((p) => p.category).filter(Boolean))));
    $('#chips').innerHTML = cats.map((k) => '<button class="chip" type="button" aria-pressed="' + (k === cat) + '" data-cat="' + ui.esc(k) + '">' + ui.esc(k) + '</button>').join('');
  }
  function renderProducts() {
    const grid = $('#productGrid');
    const list = products.filter((p) => cat === 'Semua' || p.category === cat);
    if (!list.length) { ui.stateBlock(grid, 'empty', 'Belum ada produk di sini. Tanya stok langsung lewat WhatsApp.'); return; }
    grid.innerHTML = list.map((p) => ui.productCard(p)).join('');
  }
  function mock() {
    const p = products.find((x) => x.stock > 0) || products[0], m = $('#heroMock');
    if (!p) return;
    m.innerHTML = '<img src="' + ui.esc(ui.productImg(p)) + '" alt="' + ui.esc(p.name) + '" width="320" height="240"><p class="tag">' + ui.esc(p.category) + '</p><h2>' + ui.esc(p.name) + '</h2>' +
      '<div class="row"><strong class="price">' + ui.rupiah(p.price) + '</strong><a class="btn small" data-wa-item href="' + ui.esc(ui.wa('Halo, saya mau pesan: ' + p.name)) + '" target="_blank" rel="noopener">Pesan</a></div>';
  }
  function load() {
    const grid = $('#productGrid'), posts = $('#postGrid');
    grid.setAttribute('aria-busy', 'true'); posts.setAttribute('aria-busy', 'true');
    grid.innerHTML = skel(4); posts.innerHTML = skel(3);
    setTimeout(function () {
      try { products = store.list('products'); chips(); renderProducts(); mock(); }
      catch (e) { ui.stateBlock(grid, 'error', e.message, 'Atur ulang data demo', () => { store.reset(); load(); }); }
      try {
        const ps = store.list('posts').sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 3);
        if (ps.length) posts.innerHTML = ps.map((p) => ui.postCard(p)).join(''); else ui.stateBlock(posts, 'empty', 'Belum ada kabar terbaru.');
      } catch (e) { ui.stateBlock(posts, 'error', e.message, 'Atur ulang data demo', () => { store.reset(); load(); }); }
      grid.removeAttribute('aria-busy'); posts.removeAttribute('aria-busy');
    }, 300);
  }
  $('#chips').addEventListener('click', (e) => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    cat = b.dataset.cat; chips(); renderProducts();
  });
  fillStatic(); load();
})(window.SJM);
