# Panduan Pasang Sawit Ku

Aplikasi keluarga untuk mencatat perawatan, pemupukan, panen, biaya, dan untung-rugi kebun sawit (Hamparan M, Hamparan D, dan kebun yang Anda tambah sendiri).
Backend: Google Apps Script (gratis, di akun Google Anda). Frontend: GitHub Pages (gratis).

Waktu: sekitar 40–60 menit. Kerjakan di laptop. Versi bergambar dan interaktif ada di halaman "Panduan Pasang Sawit Ku" (artifact).

## Isi paket

| Berkas | Tujuan |
|---|---|
| `sawit-ku.zip` (folder ini) | Frontend. Folder `sawit-ku/` berisi `index.html`, `css/`, `js/` |
| `appsscript.json`, `Kode.gs`, `Db.gs`, `Auth.gs`, `Logika.gs`, `Sistem.gs` | Backend. Disalin satu per satu ke Apps Script. **Tidak ikut ZIP.** |

## A. Backend (Google Apps Script)

1. Masuk ke Google dengan akun yang akan menjadi pemilik aplikasi. Buka https://script.google.com/home/projects/create. Ganti judul proyek menjadi **Sawit Ku Backend**.
2. Buka **Setelan proyek** (ikon roda gigi) dan centang **Tampilkan file manifes "appsscript.json" di editor**.
3. Tempel 6 berkas. Ganti isi `appsscript.json` dan `Kode.gs` (bila bernama `Code.gs`, ganti nama menjadi `Kode`). Untuk `Db`, `Auth`, `Logika`, `Sistem`: klik **+** di samping **Berkas** → **Skrip**, ketik nama (tanpa `.gs`), tempel isinya, simpan dengan Ctrl+S.
4. Buka `Sistem.gs`, pilih fungsi **setupAppEnvironment**, klik **Jalankan**. Beri izin (**Tinjau izin** → akun Anda → **Lanjutan** → **Buka … (tidak aman)** → **Izinkan**). Peringatan ini wajar untuk aplikasi buatan sendiri.
5. Tunggu **Log eksekusi** menulis `Setup selesai`. Catat **PIN admin awal** (nama `Admin`). PIN hanya tampil sekali; bila hilang jalankan `resetPinAdmin`.
6. **Deploy** → **Deployment baru** → jenis **Aplikasi web** → Jalankan sebagai **Saya**, akses **Siapa saja** → **Deploy**. Salin URL yang berakhiran `/exec`.
7. Uji: buka `URL-exec?ping` di browser. Harus tampil tulisan berawalan `{"ok":true`.

Rahasia (kunci sesi, hash PIN, ID spreadsheet dan folder) tersimpan otomatis di **Script Properties**, bukan di kode, Sheets, atau browser. Jangan menambah editor proyek Apps Script sembarangan: editor bisa melihat Script Properties. Jangan membagikan spreadsheet database.

## B. Frontend (GitHub Pages)

1. Ekstrak `sawit-ku.zip`. Buka folder `sawit-ku`. Di dalamnya langsung ada `index.html`, `css`, `js`.
2. Buka `js/config.js` dengan Notepad. Ganti isinya menjadi:
   ```
   window.APP_CONFIG = { GAS_URL: 'URL_EXEC_ANDA' };
   ```
   Simpan.
3. Pasang Git dan buat akun GitHub. Jalankan sekali:
   ```
   git config --global user.name "Nama Anda"
   git config --global user.email "email-github-anda"
   ```
4. Buat repository **Public** bernama `sawit-ku` di https://github.com/new. Jangan centang README.
5. **Folder yang di-`git init` adalah folder `sawit-ku` (yang berisi `index.html`), bukan folder di atasnya.** Buka PowerShell di folder itu (ketik `powershell` di kolom alamat File Explorer). Pastikan `dir` menampilkan `index.html`. Lalu jalankan satu per satu:
   ```
   git init
   git add .
   git commit -m "Sawit Ku v1.0.0"
   git branch -M main
   git remote add origin https://github.com/USERNAME/sawit-ku.git
   git push -u origin main
   ```
   Bila diminta password, GitHub meminta **Personal Access Token** (https://github.com/settings/tokens/new?scopes=repo). Layar kosong saat token ditempel itu normal.
6. Di repository: **Settings → Pages → Deploy from a branch → main → / (root) → Save**. Setelah 1–2 menit situs aktif di `https://USERNAME.github.io/sawit-ku/`. Centang **Enforce HTTPS**.
7. Untuk memperbarui: `git add .`, `git commit -m "pesan"`, `git push`. Tekan Ctrl+Shift+R bila tampilan lama masih muncul.

## C. Masuk pertama

1. Buka alamat situs. Pilih **Admin**, ketuk PIN dari log.
2. **Lainnya → Ganti PIN** (wajib, karena PIN awal tercatat di log eksekusi).
3. **Lainnya → Pengguna → Tambah Anggota** untuk keluarga (peran Anggota: tambah catatan, lihat, unduh; Admin: semuanya).
4. **Lainnya → Kebun**: isi luas, jumlah pokok, tahun tanam (luas dipakai untuk laporan per hektare).
5. **Catat → Hasil panen** untuk catatan pertama.
6. **Lainnya → Pengaturan**: isi email pengingat dan interval pemupukan/panen.

Salah PIN 5 kali mengunci akun 15 menit.

## D. Impor data lama (opsional)

Menu **Lainnya → Impor data lama** (admin). Tempel alamat spreadsheet lama (akun Google yang sama), klik **Pindai** untuk melihat hasil tanpa menyimpan, lalu **Jalankan**. Spreadsheet lama hanya dibaca. Mengulang impor tidak menggandakan data. Tab yang dibaca: `Kebun`, `Perawatan`, `Pemupukan`, `Panen` (kolom dicocokkan lewat nama header; tanggal `yyyy-mm-dd`). Lakukan Pindai, Jalankan, cek hasil, lalu Jalankan sekali lagi tepat sebelum pindah penuh (menangkap data baru). Sesi login lama tidak ikut pindah.

## E. Pasang di HP (tanpa Play Store)

- **Android (Chrome)**: buka alamat situs → menu ⋮ → **Instal aplikasi** (atau **Tambahkan ke layar utama**). Bisa juga lewat **Lainnya → Pasang aplikasi** di dalam aplikasi. Ikon daun hijau muncul di layar HP dan aplikasi terbuka layar penuh.
- **iPhone (Safari)**: buka alamat situs di **Safari** → tombol **Bagikan** → **Tambahkan ke Layar Utama** → **Tambah**.
- Setelah dipasang, tampilan aplikasi tetap bisa dibuka tanpa sinyal (data diambil saat online). Saat Anda merilis versi baru, naikkan `VERSI` di `sw.js` agar HP mengambil berkas terbaru.

## F. Catatan penting

- **Edit langsung di Google Sheets**: aplikasi menyimpan salinan data agar cepat. Perubahan langsung di Sheets terlihat setelah ±1 jam, atau segera setelah menjalankan fungsi `bersihkanCache`. Sebaiknya ubah data lewat aplikasi.
- **Pemicu**: setup memasang pemicu harian (email pengingat, rekap bulanan) dan pemicu 5 menit (menjaga cache hangat). Akun Google gratis punya kuota waktu pemicu harian; pemakaian ini kecil.
- **Mengubah kode backend**: Deploy → Kelola deployment → ikon pensil → Versi baru → Deploy. URL `/exec` tidak berubah.
- **Offline**: catatan baru disimpan di HP bila tidak ada sinyal dan terkirim otomatis saat aplikasi dibuka dengan internet. Jangan hapus data browser sebelum terkirim.
- **Keterbatasan**: PDF dibuat lewat dialog cetak (pilih "Simpan sebagai PDF"). Excel berupa berkas `.xls` berisi tabel (terbuka di Excel dan Google Sheets). Tidak ada login Google. Pemasangan di HP butuh alamat `https://` (GitHub Pages sudah https).

## Masalah umum

| Gejala | Solusi |
|---|---|
| "Konfigurasi belum lengkap" | `js/config.js` masih berisi alamat contoh. Isi URL `/exec`, lalu push ulang. |
| "Respons server tidak valid" | URL harus berakhiran `/exec` dan akses deployment **Siapa saja**. |
| Error "… is not defined" saat Jalankan | Ada berkas backend yang belum ditempel/disimpan. |
| Situs 404 di GitHub Pages | `index.html` tidak di root repository (folder yang salah di-push). Dorong ulang dari folder `sawit-ku` dengan `git push -u origin main --force`. |
| Lupa PIN admin | Jalankan `resetPinAdmin` di Apps Script. |
