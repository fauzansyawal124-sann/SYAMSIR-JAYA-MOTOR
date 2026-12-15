/* Komponen UI yang dipakai ulang di halaman publik dan admin. */
(function (S) {
  const c = S.config;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const rupiah = (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID');
  const fmtDate = (d) => { const x = new Date(d); return isNaN(x) ? '' : x.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); };
  const wa = (text) => 'https://wa.me/' + c.whatsapp + '?text=' + encodeURIComponent(text);

  const glyph = {
    Oli: '<path d="M20 30h28v30a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4zM28 30v-8h12v8M40 25l13-6"/><circle cx="34" cy="48" r="5" fill="#D87355"/>',
    Rem: '<circle cx="35" cy="38" r="24"/><circle cx="35" cy="38" r="8" fill="#D87355"/><circle cx="35" cy="22" r="2"/><circle cx="35" cy="54" r="2"/><circle cx="19" cy="38" r="2"/><circle cx="51" cy="38" r="2"/>',
    Rantai: '<rect x="8" y="28" width="26" height="14" rx="7"/><rect x="28" y="38" width="26" height="14" rx="7" fill="#D87355"/><rect x="42" y="22" width="22" height="14" rx="7"/>',
    Busi: '<path d="M29 10h12v14H29zM26 24h18v10H26z"/><path d="M31 34h8v20l-4 8-4-8z" fill="#D87355"/>',
    Filter: '<rect x="20" y="14" width="30" height="46" rx="6"/><path d="M20 26h30M20 38h30M20 50h30" stroke="#D87355"/>',
    Kelistrikan: '<rect x="10" y="26" width="50" height="32" rx="4"/><path d="M22 20v6M48 20v6M28 42h14M35 35v14" stroke="#D87355"/>'
  };
  function icon(cat) {
    const g = glyph[cat] || '<circle cx="35" cy="38" r="22"/><circle cx="35" cy="38" r="9" fill="#D87355"/>';
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 70 70"><rect width="70" height="70" fill="#D3BBA3"/><g fill="none" stroke="#0F1B36" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">' + g + '</g></svg>';
    return 'data:image/svg+xml,' + encodeURIComponent(svg);
  }
  const productImg = (p) => (/^https?:\/\//i.test(p.image || '') ? p.image : icon(p.category));

  function productCard(p) {
    const out = Number(p.stock) <= 0;
    const cta = out
      ? '<span class="btn small off" aria-disabled="true">Stok habis</span>'
      : '<a class="btn small" target="_blank" rel="noopener" href="' + esc(wa('Halo, saya mau pesan: ' + p.name + ' (' + rupiah(p.price) + ')')) + '">Pesan</a>';
    return '<article class="card"><img src="' + esc(productImg(p)) + '" alt="' + esc(p.name) + '" width="280" height="210" loading="lazy">' +
      '<div class="card-body"><p class="tag">' + esc(p.category) + '</p><h3>' + esc(p.name) + '</h3><p class="desc">' + esc(p.description) + '</p>' +
      '<div class="row"><div><strong class="price">' + rupiah(p.price) + '</strong><small>' + (out ? 'Stok kosong' : 'Stok ' + Number(p.stock)) + '</small></div>' + cta + '</div></div></article>';
  }
  function postCard(p) {
    const body = String(p.body || '');
    return '<article class="card post"><div class="card-body"><time datetime="' + esc(p.date) + '">' + esc(fmtDate(p.date)) + '</time><h3>' + esc(p.title) + '</h3><p class="desc">' + esc(body.length > 150 ? body.slice(0, 150) + '...' : body) + '</p></div></article>';
  }
  function stateBlock(host, kind, msg, label, fn) {
    host.innerHTML = '<div class="state ' + kind + '" role="' + (kind === 'error' ? 'alert' : 'status') + '"><p>' + esc(msg) + '</p>' + (label ? '<button class="btn small" type="button">' + esc(label) + '</button>' : '') + '</div>';
    if (label) host.querySelector('button').addEventListener('click', fn);
  }
  let timer;
  function toast(msg) {
    let t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on');
    clearTimeout(timer); timer = setTimeout(() => t.classList.remove('on'), 2600);
  }
  S.ui = { esc, rupiah, fmtDate, wa, icon, productImg, productCard, postCard, stateBlock, toast };
})(window.SJM);
