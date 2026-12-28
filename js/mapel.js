/* mapel.js — mapel pendukung prodi, disalin dari lampiran Kepmendikdasmen Nomor 102/M/2025 (kolom Kurikulum Merdeka).
   Daftar 59 kelompoknya resmi. Memasukkan nama prodi ke kelompok dikerjakan di sini dari namanya, karena dokumen itu tidak memuat daftar prodi.
   Prodi yang namanya tidak jelas masuk kelompok mana dibiarkan 0 (belum pasti), tidak ditebak. */
export const DOKUMEN = 'https://admissions.ugm.ac.id/v26/wp-content/uploads/sites/3/2026/01/Salinan-Kepmendikdasmen-Nomor-102_M_2025-Mata-Pelajaran-Pendukung-Program-Studi-SNBP.pdf';
const ML = 'Matematika Tingkat Lanjut', BI = 'Bahasa Indonesia Tingkat Lanjut', PP = 'Pendidikan Pancasila', EN = 'Bahasa Inggris Tingkat Lanjut', ASING = 'Bahasa asing lain';
/** Mapel yang bisa dipilih. Mapel umum dipelajari semua siswa, mapel pilihan tidak. */
export const PILIHAN = ['Biologi', 'Kimia', 'Fisika', ML, 'Ekonomi', 'Sosiologi', 'Geografi', 'Antropologi', BI, EN, ASING], UMUM = ['Matematika', 'Bahasa Inggris', PP, 'Sejarah', 'Seni Budaya', 'PJOK'];
/** [nomor, kelompok prodi, mapel, tulisan di dokumen kalau tidak sekadar "A dan/atau B"] */
const R = (nama, ...k) => ({ nama, k });
export const RUMPUN = [
  R('Humaniora', [1, 'Seni', ['Seni Budaya']], [2, 'Sejarah', ['Sejarah']], [3, 'Linguistik', [BI, 'Bahasa Inggris']], [4, 'Susastra atau Sastra', [BI, EN, 'Bahasa Inggris', ASING], BI + ' dan/atau bahasa asing yang relevan'], [5, 'Filsafat', ['Sosiologi']]),
  R('Ilmu Sosial', [6, 'Sosial', ['Sosiologi']], [7, 'Ekonomi', ['Ekonomi', 'Matematika']], [8, 'Pertahanan', [PP]], [9, 'Psikologi', ['Sosiologi', 'Matematika']]),
  R('Ilmu Alam', [10, 'Kimia', ['Kimia']], [11, 'Ilmu atau Sains Kebumian', ['Fisika', ML]], [12, 'Ilmu atau Sains Kelautan', ['Biologi']], [13, 'Biologi', ['Biologi']], [14, 'Biofisika', ['Fisika']], [15, 'Fisika', ['Fisika']], [16, 'Astronomi', ['Fisika', ML]]),
  R('Ilmu Formal', [17, 'Komputer', [ML]], [18, 'Logika', [ML]], [19, 'Matematika', [ML]]),
  R('Ilmu Terapan', [20, 'Ilmu dan Sains Pertanian', ['Biologi']], [21, 'Peternakan', ['Biologi']], [22, 'Ilmu atau Sains Perikanan', ['Biologi']], [23, 'Arsitektur', ['Matematika', 'Fisika']], [24, 'Perencanaan Wilayah', ['Ekonomi', 'Matematika']], [25, 'Desain', ['Seni Budaya', 'Matematika']],
    [26, 'Ilmu atau Sains Akuntansi', ['Ekonomi']], [27, 'Ilmu atau Sains Manajemen', ['Ekonomi']], [28, 'Logistik', ['Ekonomi']], [29, 'Administrasi Bisnis', ['Ekonomi']], [30, 'Bisnis', ['Ekonomi']], [31, 'Ilmu atau Sains Komunikasi', ['Sosiologi', 'Antropologi']],
    [32, 'Pendidikan', [], 'Paling banyak satu mapel yang sesuai dengan prodi kependidikannya'], [33, 'Teknik atau Rekayasa', ['Fisika', 'Kimia', ML], 'Fisika/Kimia dan/atau ' + ML], [34, 'Ilmu atau Sains Lingkungan', ['Biologi']], [35, 'Kehutanan', ['Biologi']],
    [36, 'Ilmu atau Sains Kedokteran', ['Biologi', 'Kimia']], [37, 'Ilmu atau Sains Kedokteran Gigi', ['Biologi', 'Kimia']], [38, 'Ilmu atau Sains Veteriner', ['Biologi', 'Kimia']], [39, 'Ilmu Farmasi', ['Biologi', 'Kimia']], [40, 'Ilmu atau Sains Gizi', ['Biologi', 'Kimia']],
    [41, 'Kesehatan Masyarakat', ['Biologi']], [42, 'Kebidanan', ['Biologi']], [43, 'Keperawatan', ['Biologi']], [44, 'Kesehatan', ['Biologi']], [45, 'Ilmu atau Sains Informasi', [ML]], [46, 'Hukum', ['Sosiologi', PP]], [47, 'Ilmu atau Sains Militer', ['Sosiologi']], [48, 'Urusan Publik', ['Sosiologi']],
    [49, 'Ilmu atau Sains Keolahragaan', ['PJOK', 'Biologi']], [50, 'Pariwisata', ['Ekonomi', EN, ASING], 'Ekonomi dan/atau Bahasa Inggris Tingkat Lanjut/bahasa asing lainnya'], [51, 'Transportasi', [ML]], [52, 'Bioteknologi, Biokewirausahaan, Bioinformatika', ['Biologi', 'Matematika']],
    [53, 'Geografi, Geografi Lingkungan, Sains Informasi Geografi', ['Geografi', 'Matematika']], [54, 'Informatika Medis atau Informatika Kesehatan', ['Biologi', ML]], [55, 'Konservasi Biologi, Hewan Liar, Hutan, dan Sumber Daya Alam', ['Biologi']],
    [56, 'Teknologi Pangan, Teknologi Hasil Pertanian/Peternakan/Perikanan', ['Kimia', 'Biologi']], [57, 'Sains Data', [ML]], [58, 'Sains Perkopian', ['Biologi']], [59, 'Studi Humanitas', ['Antropologi', 'Sosiologi']])
];
export const KELOMPOK = Object.fromEntries(RUMPUN.flatMap(r => r.k).map(([no, nama, mapel, teks]) => [no, { no, nama, mapel, teks: teks || mapel.join(' dan/atau ') }]));

/* ---------- nama prodi → kelompok. Yang pertama cocok dipakai, jadi yang khusus ditulis lebih dulu. ---------- */
const ATURAN = [
  [37, /(kedokteran|dokter) gigi/], [38, /(kedokteran|dokter|kesehatan) hewan|veteriner/], [36, /^(kedokteran|pendidikan dokter)$/],
  [0, /^(administrasi (rumah sakit|kesehatan)|manajemen informasi kesehatan|seni kuliner|manajemen industri jasa makanan|rekayasa keolahragaan|manajemen olahraga|rekayasa kosmetik|pendidikan multimedia)/],
  [32, /^(pendidi?kaan|pendidkan|pendidikan|pgsd|pgpaud|penjas\w*|ilmu pendidikan|bimbingan)\b|^(administrasi|manajemen|teknologi|kebijakan) pendidikan/],
  [33, /^(teknik|teknologi) (rekayasa |rekasaya )?(kimia|industri(?! (pertanian|pangan|hasil|hortikultura|cetak)))|^teknik pertanian/],
  [56, /(teknologi|teknik|ilmu)( rekayasa)?( dan teknologi)? pangan|teknologi (pengolahan )?(industri )?hasil (pertanian|peternakan|ternak|perikanan|perairan|perkebunan)|teknologi industri pangan/],
  [24, /perencanaan (wilayah|tata ruang|perumahan)/], [23, /^(teknik )?arsitektur/],
  [35, /hasil hutan|^(rekayasa )?kehutanan|silvikultur|^(manajemen|pengelolaan) (sumber daya )?hutan/], [55, /^konservasi (sumberdaya )?hutan/],
  [20, /^teknik produksi (benih|tanaman)/], [22, /^rekayasa budidaya laut/],
  [54, /informatika (medis|kesehatan)/], [57, /sains data/], [19, /^statisti|^(ilmu |sains )?aktuaria/], [52, /bioteknologi|bioinformatika/],
  [17, /informatika|ilmu komputer|sistem komputer|teknik komputer|rekayasa komputer|perangkat lunak|kecerdasan (artifisial|buatan)|teknologi informasi|sistem informasi(?! geografis)|keamanan siber|keamanan sistem|teknologi (game|permainan)/],
  [53, /^(pendidikan )?(ilmu )?geografi|informasi geografi|kartografi/],
  [33, /^(teknik|rekayasa|keteknikan|teknologi rekayasa|fakultas teknik|sekolah teknik|fakultas teknologi industri)\b/],
  [33, /^(mesin otomotif|elektronika|konstruksi|alat berat|pemeliharaan (mesin|alat berat)|perawatan (alat berat|dan perbaikan mesin)|metalurgi|perancangan (bangunan|jalan|manufaktur)|proses manufaktur|sistem (kelistrikan|telekomunikasi|pembangkit)|telekomunikasi|manajemen (rekayasa )?konstruksi|manajemen proyek konstruksi|manajemen rekayasa konstruksi)/],
  [33, /^teknologi (listrik|mesin|elektronika|otomotif|manufaktur|konstruksi|konversi|sipil|geomatika|telekomunikasi|metalurgi|pemeliharaan pesawat|pembangkit|pengecoran|pertambangan|pembuatan perkakas|perancangan perkakas)/],
  [39, /farmasi/], [40, /^(ilmu )?gizi/], [44, /kesehatan (lingkungan|kerja)|terapi|fisoterapi|gigi|laboratorium medi|pengobat|radiologi/], [41, /kesehatan masyarakat|promosi kesehatan/], [42, /kebidanan/], [43, /keperawatan/],
  [46, /\bhukum\b/], [9, /^(ilmu )?psikologi/], [49, /olahraga/],
  [50, /wisata|perhotelan|konvensi|exhibition|rekreasi|resort/], [28, /logistik/],
  [21, /ternak|unggas/], [22, /perikanan|akuakultur|akuatik|perairan|budi ?daya (ikan|laut)|(pembenihan|penangkapan) ikan/], [58, /kopi/],
  [20, /agribisnis|agrobisnis|agronomi|agroekoteknologi|agroteknologi|tanaman|hortikultura|perkebunan|ilmu tanah|(ilmu|penyuluhan|manajemen|mikrobiologi|pembangunan|teknologi|ekonomi|sosial ekonomi|komunikasi|smart|sumberdaya) ?(pertanian|agriculture|lahan)|pertanian presisi|(teknologi|perbenihan) ?(benih|perbenihan)/],
  [25, /desain/], [1, /^(seni|musik|tari|teater|karawitan|kriya|fotografi|penciptaan musik|penyajian musik|etno ?musikologi|koreografi|konservasi seni|tata kelola seni|angklung)\b|(film|televisi)/],
  [3, /linguistik|^bahasa inggris/], [4, /sastra|^bahasa/], [2, /sejarah/], [5, /filsafat/], [59, /humanitas/],
  [26, /akuntansi|akutansi|pajak/], [7, /ekonomi/], [31, /\bkomunikasi|hubungan masyarakat|humas|jurnalistik|penyiaran|periklanan/],
  [48, /administrasi (publik|negara|pemerintahan)|pemerintahan|kebijakan publik/], [6, /sosiologi|politik|hubungan internasional|kesejahteraan sosial|pembangunan sosial|kriminologi|antropologi/],
  [29, /administrasi (bisnis|niaga)/], [27, /^manaje?a?men( (keuangan|perusahaan|aset|industri|administrasi)$|$)/], [30, /bisnis|kewirau?sahaan|kewirusahaan|ent(er|re)preneur|pemasaran|perdagangan|perbankan|keuangan/],
  [45, /perpustakaan|sains informasi/], [34, /^(ilmu|sains|pengelolaan) lingkung/], [11, /geofisika|geologi|meteorologi|kebumian|atmosfir/], [12, /kelautan|oseanografi/],
  [19, /^(ilmu )?matematika|^fakultas matematika .* matematika/], [15, /^(ilmu )?fisika/], [10, /^(ilmu )?kimia|anali(s|sis) kimia/], [13, /^(ilmu )?biologi|^mikrobiologi|hayati sains/], [51, /^transportasi/]
];
/** Prodi kependidikan: dokumen hanya menulis "mapel yang sesuai". Mapelnya dibaca dari nama prodi, kalau jelas. */
const GURU = [[/matematika/, [ML, 'Matematika']], [/biologi/, ['Biologi']], [/kimia/, ['Kimia']], [/fisika/, ['Fisika']], [/geografi/, ['Geografi']], [/sejarah/, ['Sejarah']], [/ekonomi|akuntansi/, ['Ekonomi']], [/sosiologi.*antropologi/, ['Sosiologi', 'Antropologi']], [/sosiologi/, ['Sosiologi']], [/antropologi/, ['Antropologi']], [/pancas|kewarganegaraan/, [PP]], [/bahasa inggris/, [EN, 'Bahasa Inggris']], [/bahasa (dan sastra |sastra )?indonesia/, [BI]], [/bahasa (arab|jepang|jerman|korea|mandarin|p(e?)rancis)/, [ASING]], [/seni|musik|tari|kriya/, ['Seni Budaya']], [/jasmani|olahraga|penjas/, ['PJOK']]];
const INGAT = new Map(), polos = n => n.toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/\b(psdku|kampus|upi|unesa|kelas internasional)\b.*$/, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
export function mapelProdi(nama) {
  let x = INGAT.get(nama); if (x) return x;
  const s = polos(nama), a = ATURAN.find(r => r[1].test(s)), no = a ? a[0] : 0, k = KELOMPOK[no]; x = { no, nama: k ? k.nama : '', mapel: [], teks: '', kira: false };
  if (no === 32) { const g = GURU.find(r => r[0].test(s)); x.mapel = g ? g[1] : []; x.kira = !!g; x.teks = g ? g[1].slice(0, 2).join(' atau ') : ''; }
  else if (no === 4) { const b = /inggris/.test(s) ? [EN, 'Bahasa Inggris'] : /arab|jepang|jerman|korea|mandarin|cina|tiongkok|p(e?)rancis|rusia|belanda|asing/.test(s) ? [ASING] : null; x.mapel = b ? [BI, ...b] : [BI]; x.teks = b ? k.teks : BI; }
  else if (k) { x.mapel = k.mapel; x.teks = k.teks; }
  INGAT.set(nama, x); return x;
}
/** Kelompok yang memuat mapel pilihan siswa, yang paling banyak cocok dan paling banyak prodinya lebih dulu. */
const cocok = g => g.no === 32 ? 1 : g.kena.length;   // kependidikan hanya memakai satu mapel per prodi
export function dariMapel(prodi, pilih) {
  const G = {}; for (const p of prodi) { const m = mapelProdi(p.nama), kena = m.mapel.filter(x => pilih.includes(x)); if (!kena.length) continue; const g = G[m.no] = G[m.no] || { ...KELOMPOK[m.no], kena: new Set(), prodi: [] }; kena.forEach(x => g.kena.add(x)); g.prodi.push(p); }
  return Object.values(G).map(g => ({ ...g, kena: pilih.filter(x => g.kena.has(x)) })).sort((a, b) => cocok(b) - cocok(a) || b.prodi.length - a.prodi.length);
}
