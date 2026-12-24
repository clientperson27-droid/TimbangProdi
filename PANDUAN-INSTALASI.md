# Panduan memasang TimbangProdi

Kerjakan di laptop. Waktunya sekitar 45 sampai 60 menit. Yang dibutuhkan: akun Google, akun GitHub, dan folder `timbangprodi` hasil ekstrak.

## A. Backend di Google Apps Script

1. Buka https://script.google.com/home/projects/create dengan akun Google yang akan menjadi pemilik aplikasi. Ganti nama proyeknya menjadi **TimbangProdi Backend**.
2. Klik ikon roda gigi **Setelan proyek**, centang **Tampilkan file manifes "appsscript.json" di editor**, lalu kembali ke **Editor**.
3. Ganti isi `appsscript.json` dan `Kode.gs` dengan berkas yang diberikan. Lalu buat berkas **Skrip** baru untuk `Inti`, `Keamanan`, `Data`, `Impor`, `Dokumen`, `AI`, `Setup`, dan `DataAwal`, dan tempel isinya satu per satu. Simpan dengan Ctrl+S.
4. Buka `Setup.gs`, pilih fungsi `setupAppEnvironment`, klik **Jalankan**, dan beri izin. Google menampilkan peringatan karena aplikasinya buatan sendiri: klik **Lanjutan**, lalu **Buka TimbangProdi Backend**.
5. Di Log eksekusi muncul **AKUN ADMIN**. Catat kata sandinya sekarang, karena hanya tampil sekali.
6. Klik **Deploy → Deployment baru → Aplikasi web**. Jalankan sebagai: **Saya**. Yang memiliki akses: **Siapa saja**. Salin URL yang berakhiran `/exec`.
7. Buka URL itu di tab baru. Harus muncul tulisan yang diawali `{"success":true`.

## B. Situs di GitHub Pages

1. Buka folder `timbangprodi`. `index.html` harus langsung terlihat di situ. **Folder inilah yang dikirim ke GitHub.** Jangan naik atau turun satu tingkat.
2. Buka `js/config.js` dengan Notepad, ganti isinya menjadi:
   ```js
   window.APP_CONFIG = { GAS_URL: 'https://script.google.com/macros/s/XXXX/exec' };
   ```
3. Pasang Git dari https://git-scm.com lalu jalankan sekali:
   ```
   git config --global user.name "Nama Anda"
   git config --global user.email "email-github@contoh.com"
   ```
4. Buat repository baru di https://github.com/new dengan nama `timbangprodi`, pilih **Public**, dan jangan centang README.
5. Di folder `timbangprodi`, ketik `powershell` di kolom alamat File Explorer, lalu jalankan satu per satu:
   ```
   git init
   git add .
   git commit -m "TimbangProdi v1.0.0"
   git branch -M main
   git remote add origin https://github.com/USERNAME/timbangprodi.git
   git push -u origin main
   ```
   Kalau diminta kata sandi, pakai Personal Access Token dengan izin **repo** dan **workflow**. Layar memang tidak menampilkan apa pun saat token ditempel.
   Selalu kirim lewat terminal. Tombol **Upload files** di web GitHub bisa melewatkan folder tersembunyi `.github`.
6. Di repository: **Settings → Pages → Source: GitHub Actions**. Lalu tab **Actions → Terbitkan situs → Run workflow**. Proses pertama yang merah itu wajar, karena Pages belum aktif saat push.
7. Setelah hijau, situs terbuka di `https://USERNAME.github.io/timbangprodi/`.

## C. Masuk pertama

1. Buka alamat situs ditambah `/admin/`, masuk dengan `admin` dan kata sandi dari langkah A5.
2. Menu **Keamanan**: ganti kata sandi.
3. Supaya tombol **Terbitkan ke situs** aktif: buat token di https://github.com/settings/personal-access-tokens/new, pilih hanya repository ini, izin **Actions: Read and write**. Simpan token, nama repo, dan alamat situs di menu Keamanan.
4. Menu **Impor data**: masukkan daya tampung dan peminat PTN lain dari snpmb.id atau situs PTN. Klik **Pindai** dulu, baru **Jalankan impor**.
5. Menu **Ringkasan**: klik **Hapus data contoh**, lalu **Terbitkan ke situs**.
6. Opsional, menu **Penyedia AI**: isi kunci Gemini, Groq, OpenRouter, atau Mistral.

## D. Muncul di Google

1. Tambahkan situs di https://search.google.com/search-console dengan jenis **Awalan URL**.
2. Pilih verifikasi **Tag HTML**, salin teks di dalam `content="..."`, tempel ke `googleSiteVerification` di `alat/situs.json`, lalu push lagi.
3. Kirim `sitemap.xml` di menu **Peta situs**.

Google butuh beberapa hari sampai beberapa minggu untuk menampilkan situs baru.

## E. Domain sendiri

**Settings → Pages → Custom domain**, isi domainnya, ikuti petunjuk DNS, lalu centang **Enforce HTTPS**. Setelah aktif, jalankan **Terbitkan situs** sekali supaya semua alamat halaman memakai domain baru.

## Rahasia disimpan di mana

| Isi | Tempat |
|---|---|
| Kunci sesi, hash kata sandi, kunci AI, token GitHub, ID spreadsheet | Script Properties, tidak pernah masuk kode, spreadsheet, atau situs |
| Alamat `/exec` | `js/config.js`, memang boleh terlihat |
| Nilai rapor siswa | Hanya di perangkat siswa |

Siapa pun yang diberi akses **edit** ke proyek Apps Script bisa melihat Script Properties. Jangan menambah editor sembarangan.

## Kalau ada masalah

| Yang terlihat | Yang dilakukan |
|---|---|
| Lupa kata sandi atau terkunci | Jalankan `resetSandiAdmin` dari `Setup.gs` |
| Kode backend diubah tetapi tidak berpengaruh | **Deploy → Kelola deployment → pensil → Versi baru → Deploy** |
| Mengubah langsung di Google Sheets, panel masih lama | Jalankan `bersihkanCache` dari `Inti.gs` |
| Push ditolak karena `workflow` | Buat token baru dengan izin **repo** dan **workflow** |
| Actions merah "Get Pages site failed" | Ulangi langkah B6 |
| Pembaruan harian berhenti | Tab **Actions → Terbitkan situs → Enable workflow**. GitHub mematikan jadwal pada repository publik yang tidak ada kegiatan 60 hari |
