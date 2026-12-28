# TimbangProdi

Web untuk menimbang pilihan prodi SNBP 2027. Dibuat oleh RM Digital Studio, tidak terhubung dengan panitia SNPMB.

- Folder ini adalah akar repository. `index.html` harus terlihat di halaman depan repo.
- Yang diisi hanya `js/config.js` (alamat Apps Script). Tidak ada rahasia di folder ini.
- Cara memasang: `PANDUAN-INSTALASI.md`.

| Folder | Isi |
|---|---|
| `js/hitung.js` | Semua rumus: rata-rata, kuota, keketatan, posisi alumni, aturan provinsi |
| `js/mapel.js` | Daftar mapel pendukung 59 kelompok prodi (Kepmendikdasmen 102/M/2025) dan aturan memasukkan prodi ke kelompoknya |
| `js/tampilan.js` | Semua halaman publik, dipakai peramban dan pencetak halaman |
| `js/bagikan.js` | Gambar hasil untuk dibagikan, dibuat di perangkat siswa |
| `js/guru.js` | Mode Guru BK (`/guru-bk/`). Data siswa hanya di peramban guru |
| `js/app.js` | Pindah halaman instan, isian, pencarian |
| `js/admin.js`, `admin/` | Panel admin |
| `alat/bangun.mjs` | Mencetak satu HTML per prodi dan PTN, sitemap, dan robots.txt |
| `alat/situs.json` | Email kontak dan kode verifikasi Google |
| `data/prodi.json` | Data cadangan, dipakai kalau Apps Script tidak terjangkau |
| `ptn/`, `rapor/`, dan lainnya | Hasil cetakan. Jangan diedit langsung, akan tertimpa |

Mencetak ulang di komputer sendiri: `node alat/bangun.mjs` (Node 20 ke atas, tanpa pustaka tambahan).
