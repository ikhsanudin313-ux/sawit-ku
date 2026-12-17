# Sawit Ku (frontend)

Aplikasi web statis (HTML/CSS/JS murni) untuk catatan kebun sawit keluarga. Backend: Google Apps Script sebagai REST API (dipasang terpisah).

- `index.html`, `css/style.css`, `js/*.js`: seluruh aplikasi, tanpa pustaka luar dan tanpa langkah build.
- `js/config.js`: satu-satunya nilai yang harus diisi, yaitu URL Web App `/exec`.
- Tidak ada rahasia di sini. Semua rahasia ada di Script Properties backend.

Cara memasang: lihat `PANDUAN-INSTALASI.md`. Folder ini (yang berisi `index.html`) adalah folder yang di-`git init` untuk GitHub Pages.

- `manifest.json`, `sw.js`, `icons/`: agar bisa dipasang di HP (PWA). `sw.js` hanya menyimpan berkas aplikasi, tidak pernah data server. Naikkan `VERSI` di `sw.js` tiap rilis.
