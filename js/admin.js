/* Dashboard admin demo: login sederhana + CRUD produk dan kabar. */
(function (S) {
  const { store, ui, config: c } = S;
  const $ = (s) => document.querySelector(s);
  let tab = 'products', editing = null, session = false;
  try { session = sessionStorage.getItem('sjm.admin') === '1'; } catch (e) {}

  const schema = {
    products: {
      label: 'produk', title: 'Produk',
      cols: [['name', 'Nama'], ['category', 'Kategori'], ['price', 'Harga', ui.rupiah], ['stock', 'Stok']],
      fields: [['name', 'Nama produk', 'text', 1], ['category', 'Kategori', 'text', 1], ['price', 'Harga (Rp)', 'number', 1], ['stock', 'Stok', 'number', 1], ['description', 'Deskripsi', 'textarea', 0], ['image', 'URL gambar (opsional, https)', 'url', 0]]
    },
    posts: {
      label: 'kabar', title: 'Kabar terbaru',
      cols: [['title', 'Judul'], ['date', 'Tanggal', ui.fmtDate]],
      fields: [['title', 'Judul', 'text', 1], ['date', 'Tanggal', 'date', 1], ['body', 'Isi', 'textarea', 1]]
    }
  };
  const login = $('#login'), app = $('#app'), dlg = $('#dlg'), form = $('#form');

  function show() { login.hidden = session; app.hidden = !session; if (session) render(); }

  $('#loginForm').addEventListener('submit', function (e) {
    e.preventDefault();
    const f = new FormData(e.target);
    if (f.get('user') === c.adminUser && f.get('pass') === c.adminPass) {
      session = true; try { sessionStorage.setItem('sjm.admin', '1'); } catch (x) {}
      $('#loginError').textContent = ''; show();
    } else { $('#loginError').textContent = 'Nama pengguna atau kata sandi salah.'; }
  });
  $('#logout').addEventListener('click', function () {
    session = false; try { sessionStorage.removeItem('sjm.admin'); } catch (e) {} show();
  });
  document.querySelectorAll('[data-tab]').forEach(function (b) { b.addEventListener('click', function () { tab = b.dataset.tab; render(); }); });
  $('#addBtn').addEventListener('click', function () { openForm(); });
  $('#resetBtn').addEventListener('click', function () {
    if (confirm('Kembalikan data contoh? Semua perubahan akan hilang.')) { store.reset(); ui.toast('Data contoh dipulihkan'); render(); }
  });
  $('#cancel').addEventListener('click', function () { dlg.close(); });

  function render() {
    const s = schema[tab], host = $('#list');
    document.querySelectorAll('[data-tab]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.tab === tab); });
    $('#addBtn').textContent = 'Tambah ' + s.label;
    $('#panelTitle').textContent = s.title;
    $('#memWarn').hidden = store.persistent;
    try {
      const list = store.list(tab);
      if (!list.length) { ui.stateBlock(host, 'empty', 'Belum ada ' + s.label + '.', 'Tambah ' + s.label, function () { openForm(); }); return; }
      host.innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr>' + s.cols.map(function (k) { return '<th scope="col">' + k[1] + '</th>'; }).join('') + '<th scope="col">Aksi</th></tr></thead><tbody>' +
        list.map(function (it) {
          return '<tr>' + s.cols.map(function (k) { return '<td>' + ui.esc(k[2] ? k[2](it[k[0]]) : it[k[0]]) + '</td>'; }).join('') +
            '<td class="acts"><button type="button" class="link" data-act="edit" data-id="' + ui.esc(it.id) + '">Ubah</button><button type="button" class="link danger" data-act="del" data-id="' + ui.esc(it.id) + '">Hapus</button></td></tr>';
        }).join('') + '</tbody></table></div>';
    } catch (e) { ui.stateBlock(host, 'error', e.message, 'Atur ulang data demo', function () { store.reset(); render(); }); }
  }
  $('#list').addEventListener('click', function (e) {
    const b = e.target.closest('[data-act]'); if (!b) return;
    let item; try { item = store.list(tab).find(function (x) { return x.id === b.dataset.id; }); } catch (x) { return; }
    if (!item) return;
    if (b.dataset.act === 'edit') openForm(item);
    else if (confirm('Hapus "' + (item.name || item.title) + '"?')) { store.remove(tab, item.id); ui.toast('Dihapus'); render(); }
  });

  function field(f, v) {
    const k = f[0], id = 'f_' + k, req = f[3] ? 'required' : '', val = ui.esc(v == null ? '' : v);
    const input = f[2] === 'textarea'
      ? '<textarea id="' + id + '" name="' + k + '" rows="4" ' + req + '>' + val + '</textarea>'
      : '<input id="' + id + '" name="' + k + '" type="' + f[2] + '" ' + req + (f[2] === 'number' ? ' min="0" step="1"' : '') + (k === 'category' ? ' list="cats"' : '') + ' value="' + val + '">';
    return '<div class="field"><label for="' + id + '">' + f[1] + '</label>' + input + '</div>';
  }
  function openForm(item) {
    editing = item || null;
    const s = schema[tab];
    $('#dlgTitle').textContent = (item ? 'Ubah ' : 'Tambah ') + s.label;
    $('#fields').innerHTML = s.fields.map(function (f) { return field(f, item ? item[f[0]] : (f[0] === 'date' ? new Date().toISOString().slice(0, 10) : '')); }).join('');
    $('#formError').textContent = '';
    dlg.showModal();
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    schema[tab].fields.forEach(function (f) {
      const k = f[0];
      data[k] = f[2] === 'number' ? Math.max(0, Number(data[k]) || 0) : String(data[k] || '').trim();
    });
    try {
      store.save(tab, Object.assign({}, editing || {}, data));
      dlg.close(); ui.toast(editing ? 'Perubahan disimpan' : 'Berhasil ditambahkan'); render();
    } catch (err) { $('#formError').textContent = 'Gagal menyimpan: ' + err.message; }
  });
  show();
})(window.SJM);
