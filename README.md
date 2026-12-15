# Syamsir Jaya Motor: website toko suku cadang dan oli motor

Situs statis: HTML5, CSS3, dan JavaScript vanilla. Tanpa framework, tanpa build, tanpa npm.
Three.js dimuat dari CDN (jsDelivr) lewat `js/scene.js`: WebGPU jika didukung, lalu WebGL, lalu tanpa 3D.
Jika animasi 3D gagal dimuat, seluruh situs tetap berfungsi.

## Struktur

```
index.html        halaman publik (hero, fitur, produk, tentang, testimoni, kabar, footer)
admin.html        login dan dashboard admin (CRUD produk dan kabar)
css/style.css     semua gaya
js/config.js      nomor WhatsApp, alamat, jam buka, akun admin demo
js/store.js       penyimpanan localStorage + data contoh
js/ui.js          komponen yang dipakai ulang (kartu, state kosong/error, toast)
js/site.js        logika halaman publik
js/admin.js       logika dashboard admin
js/scene.js       latar 3D mengikuti scroll
vercel.json  netlify.toml  .nojekyll
```

## Sebelum dipakai

Buka `js/config.js` dan ganti nomor WhatsApp (format `62812...`), alamat, jam buka, dan email.
Tombol "Pesan" membuka WhatsApp ke nomor tersebut dengan pesan otomatis.

## Jalankan lokal

Buka `index.html` langsung di browser, atau jalankan server statis apa pun, misalnya:

```
python3 -m http.server 8000
```

Lalu buka http://localhost:8000. Dashboard ada di `admin.html`.

## Deploy

### Vercel
1. Push folder ini ke repositori GitHub.
2. Di vercel.com pilih Add New > Project, impor repositori.
3. Framework Preset: Other. Kosongkan Build Command dan Output Directory. Klik Deploy.
   `vercel.json` mengaktifkan `cleanUrls` (`/admin` membuka `admin.html`).

### Netlify
1. Push ke GitHub, lalu di app.netlify.com pilih Add new site > Import an existing project.
2. Build command kosong, Publish directory `.` (sudah diatur di `netlify.toml`). Klik Deploy.
   Atau tarik-lepas folder ini ke halaman Netlify Drop.

### GitHub Pages
1. Push semua file (termasuk `.nojekyll`) ke repositori.
2. Buka Settings > Pages.
3. Source: Deploy from a branch. Branch: `main`, folder `/ (root)`. Klik Save.
4. Situs aktif di `https://username.github.io/nama-repo/`. Semua path memakai alamat relatif, jadi aman untuk project site.

## Batasan penting (demo)

- Login admin hanya untuk demonstrasi. Akun `admin` / `syamsir123` tertulis di `js/config.js`, sehingga siapa pun bisa membacanya. Ini bukan autentikasi yang aman.
- Data produk dan kabar disimpan di localStorage browser masing-masing. Perubahan admin tidak terlihat oleh pengunjung lain dan hilang jika data browser dihapus.
- Untuk toko sungguhan, tambahkan backend (database + login di server) dan ganti `js/store.js`.
- Testimoni di halaman publik adalah contoh tampilan, bukan ulasan asli. Ganti dengan ulasan pelanggan nyata.
- Gambar produk memakai ikon SVG bawaan. Admin bisa mengisi URL gambar https per produk.
