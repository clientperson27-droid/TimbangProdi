/* situs.js — tulisan yang bisa diganti sendiri dari panel admin, menu "Tampilan situs".
   Isi di bawah hanya bawaan. Setiap kali terbit, alat/bangun.mjs menggantinya dengan yang disimpan di panel. */
export const SITUS = {
  tahun: 2027,
  judul: 'Rasionalisasi SNBP 2027',
  tebal: 'Timbang dulu, baru pilih prodi.',
  kalimat: 'Pakai rapormu, keketatan prodi, dan alumni sekolahmu sendiri.',
  gJudul: 'Rasionalisasi SNBP 2027 Gratis Tanpa Login',
  gKet: 'Rasionalisasi SNBP 2027 gratis tanpa login. Hitung rata-rata rapor, perkirakan kuota eligible sekolah, lalu bandingkan dua prodi dengan alumni sekolahmu.',
  jadwal: [
    { k: 'Kuota sekolah diumumkan', a: '2026-12-29', b: '' },
    { k: 'Sekolah mengisi PDSS', a: '2027-01-04', b: '2027-02-01' },
    { k: 'Siswa registrasi akun SNPMB', a: '2027-01-13', b: '2027-02-16' },
    { k: 'Siswa mendaftar SNBP', a: '2027-02-02', b: '2027-02-16', s: 1 },
    { k: 'Hasil SNBP diumumkan', a: '2027-03-30', b: '' }
  ],
  kuota: { A: 40, B: 30, C: 20 },
  tambah: 5,
  ketKuota: 'SNPMB mengumumkan kuota tiap sekolah pada 29 Desember 2026. Kalau angkanya tidak cocok, sekolah bisa menyanggah sampai 15 Januari 2027.',
  tanya: [
    { t: 'Apa saja yang dinilai di SNBP 2027?', j: 'Rata-rata rapor semua mapel berbobot paling sedikit 50%. Sisanya, paling banyak 50%, dari nilai rapor maksimal dua mapel pendukung prodi, portofolio, dan/atau prestasi. Pembagian persisnya ditentukan tiap PTN.' },
    { t: 'Apakah TKA wajib untuk SNBP 2027?', j: 'Ya. Pendaftar SNBP 2027 harus punya nilai lengkap Tes Kemampuan Akademik (TKA). Dokumen resmi SNPMB menyebut TKA sebagai syarat, dan tidak mencantumkan bobotnya dalam penilaian.' },
    { t: 'Berapa prodi yang boleh dipilih?', j: 'Paling banyak dua, di satu atau dua PTN. Kalau memilih dua, salah satunya harus di PTN yang satu provinsi dengan sekolahmu. Kalau memilih satu, provinsinya bebas.' },
    { t: 'Apakah web ini menghitung peluang lolos?', j: 'Yang ditampilkan peluang rata-rata semua pendaftar, yaitu kursi dibagi peminat. Peluang khusus satu siswa tidak bisa dihitung, karena PTN tidak membuka nilai pendaftar yang diterima.' },
    { t: 'Kalau sudah lolos SNBP, masih boleh ikut SNBT?', j: 'Tidak. Siswa yang lolos SNBP 2027 tidak bisa mendaftar UTBK-SNBT maupun jalur mandiri di PTN mana pun. Pilih prodi yang memang mau kamu ambil.' }
  ],
  sumber: 'https://files.snpmb.id/web2027/Informasi%20SNPMB%202027.pdf'
};
