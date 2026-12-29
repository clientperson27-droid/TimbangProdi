/* hitung.js — semua rumus TimbangProdi. Murni: tanpa DOM, tanpa jaringan.
   Dipakai peramban, skrip pembangun halaman, dan uji Node. */
import { SITUS } from './situs.js';
export const KUOTA = SITUS.kuota;
export const MIN_ALUMNI = 3;
export const BATAS_SETARA = 1;
export const LABEL = [[5, 'Sangat ketat', 'sk'], [15, 'Ketat', 'kt'], [30, 'Sedang', 'sd'], [Infinity, 'Longgar', 'lg']];

export const bulat = (n, d = 2) => Math.round((n + Number.EPSILON) * 10 ** d) / 10 ** d;
export const fmt = (n, d = 2) => n.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d });
export const ribu = n => Number(n).toLocaleString('id-ID');
export const persen = n => { const b = bulat(n, 1); return b.toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%'; };

/** "88,5" / "88.5" → 88.5. Kosong atau di luar 0–100 → null. */
export function angka(v, maks = 100) {
  const s = String(v ?? '').trim().replace(',', '.');
  if (!/^\d{1,3}(\.\d{1,3})?$/.test(s)) return null;
  const n = Number(s);
  return n <= maks ? n : null;
}
export function bilangan(v, maks = 100000) {
  const s = String(v ?? '').trim().replace(/\./g, '');
  if (!/^\d{1,6}$/.test(s)) return null;
  const n = Number(s);
  return n >= 1 && n <= maks ? n : null;
}
const rerata = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;

/** Ringkasan rapor dari isian (cara cepat atau per mapel). */
export function rapor(S) {
  let perSem, rata, dukung = null, jumlahNilai = 0;
  if (S.cara === 'mapel') {
    const semua = [], dk = [];
    perSem = [0, 1, 2, 3, 4].map(i => rerata(S.mapel.map(m => angka(m.nilai[i])).filter(n => n !== null)));
    S.mapel.forEach(m => m.nilai.forEach(v => { const n = angka(v); if (n === null) return; semua.push(n); if (m.dukung) dk.push(n); }));
    rata = rerata(semua); dukung = rerata(dk); jumlahNilai = semua.length;
  } else {
    perSem = S.sem.map(v => angka(v));
    const ada = perSem.filter(n => n !== null);
    rata = rerata(ada); jumlahNilai = ada.length;
  }
  const isi = perSem.map((n, i) => [i, n]).filter(x => x[1] !== null);
  const tren = isi.length > 1 ? { dari: isi[0][0] + 1, ke: isi[isi.length - 1][0] + 1, beda: bulat(isi[isi.length - 1][1] - isi[0][1], 1) } : null;
  return { perSem, rata: rata === null ? null : bulat(rata), dukung: dukung === null ? null : bulat(dukung), terisi: isi.length, jumlahNilai, tren };
}

/** Perkiraan jumlah siswa eligible. Dibulatkan ke atas seperti snpmb.id (dicek 29 Des 2026: 41 x 30% = 13, 26 x 20% = 6, 426 x 40% = 171). */
export function kuota(sk) {
  const pct = (KUOTA[sk.akre] || 0) + (sk.erapor && KUOTA[sk.akre] ? SITUS.tambah : 0);
  const siswa = bilangan(sk.siswa, 5000), rank = bilangan(sk.rank, 5000);
  if (!pct || !siswa) return { pct, siswa, rank, jumlah: null, status: 'kurang' };
  const jumlah = Math.ceil(siswa * pct / 100);
  const status = rank === null ? 'tanpa-rank' : rank > siswa ? 'rank-salah' : rank <= jumlah ? 'masuk' : 'luar';
  return { pct, siswa, rank, jumlah, status };
}

/** Riwayat per tahun + keketatan. th = [[tahun, kursi, peminat]], urut terbaru dulu. */
export function riwayat(p) {
  const th = [...(p.th || [])].sort((a, b) => b[0] - a[0]);
  const peminat = Object.fromEntries(th.map(t => [t[0], t[2]]));
  return th.map(([tahun, kursi, minat]) => {
    const lalu = peminat[tahun - 1], a = minat > 0 ? [minat, tahun] : lalu > 0 ? [lalu, tahun - 1] : [null, null];      // peminat terbaru: tahun yang sama, kalau belum ada tahun sebelumnya
    return { tahun, kursi, minat, rasio: kursi > 0 && a[0] ? kursi / a[0] * 100 : null, dasar: a[0], tm: a[1] };
  });
}
const cap = rasio => { const l = rasio === null ? null : LABEL.find(x => bulat(rasio, 1) < x[0]); return { label: l ? l[1] : null, kode: l ? l[2] : null }; };
export function keketatan(p) {
  const semua = riwayat(p), r = semua.filter(x => x.kursi !== null && x.kursi !== undefined)[0], m = semua.find(x => x.minat > 0), akhir = m ? { tahun: m.tahun, minat: m.minat } : null;   // akhir = peminat terbaru yang ada, tahun berapa pun
  if (!r) return { tahun: null, kursi: null, minat: null, rasio: null, label: null, kode: null, tm: null, akhir };
  return { tahun: r.tahun, kursi: r.kursi, minat: r.dasar, tm: r.tm, rasio: r.rasio, ...cap(r.rasio), akhir };
}

/** Peluang rata-rata SEMUA pendaftar satu prodi: kursi dibagi peminat, dari pasangan tahun terbaru. Tidak memakai nilai siswa. */
export function peluang(p) {
  const x = riwayat(p).find(x => x.rasio !== null); if (!x) return null;
  const persen = Math.min(100, x.rasio); return { kursi: x.kursi, tk: x.tahun, minat: x.dasar, tm: x.tm, persen, seratus: Math.round(persen), rasio: x.rasio, ...cap(x.rasio) };
}
/** Kursi lebih banyak dari pendaftar tidak ditulis 3.600%, karena angkanya tidak bermakna. */
export const persenKursi = r => r > 100 ? 'Di atas 100%' : persen(r);
export function kalimatPeluang(c) { return c.persen >= 100 ? 'Kursinya cukup untuk semua pendaftar' : `${c.seratus < 1 ? 'Kurang dari 1' : 'Sekitar ' + c.seratus} dari 100 pendaftar dapat kursi`; }

export function median(a) {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y), t = s.length >> 1;
  return s.length % 2 ? s[t] : (s[t - 1] + s[t]) / 2;
}
/** Posisi rapor terhadap nilai tengah alumni satu pilihan. */
export function posisi(rata, alumni) {
  const n = alumni.map(a => angka(a.nilai)).filter(x => x !== null);
  const kurang = Math.max(0, MIN_ALUMNI - n.length);
  if (kurang || rata === null) return { status: 'kurang', jumlah: n.length, kurang, tengah: null, selisih: null };
  const tengah = bulat(median(n)), selisih = bulat(rata - tengah);
  return { status: Math.abs(selisih) <= BATAS_SETARA ? 'setara' : selisih > 0 ? 'atas' : 'bawah', jumlah: n.length, kurang: 0, tengah, selisih };
}
export function kalimatPosisi(q) {
  if (q.status === 'kurang') return 'Data alumni belum cukup';
  if (q.status === 'setara') return 'Rapormu setara dengan alumni';
  return `Rapormu ${fmt(Math.abs(q.selisih), 1)} poin di ${q.status === 'atas' ? 'atas' : 'bawah'} alumni`;
}

/** Golongan pilihan untuk satu siswa. Batas dan naik turunnya dibuat TimbangProdi dan ditulis terbuka di halaman Metode.
    Mulai dari persaingan, lalu geser satu tingkat menurut posisi rapor terhadap alumni. K = kuota(), c = peluang(), q = posisi(). */
export const GOLONGAN = ['Berani', 'Sepadan', 'Lebih longgar'];
export function golongan(K, c, q) {
  if (K.status === 'luar') return { t: null, sebab: 'kuota' };
  if (!c) return { t: null, sebab: 'data' };
  const dasar = c.persen < 15 ? 0 : c.persen < 30 ? 1 : 2, geser = q.status === 'atas' ? 1 : q.status === 'bawah' ? -1 : 0;
  return { t: c.persen < 5 ? 0 : Math.max(0, Math.min(2, dasar + geser)), dasar, sangat: c.persen < 5 };
}

/** Aturan dua prodi: salah satunya harus di PTN yang satu provinsi dengan sekolah. */
export function aturanProvinsi(prov, pilih) {
  const ada = pilih.filter(Boolean);
  if (ada.length === 0) return { status: 'kosong', teks: 'Pilih minimal satu prodi untuk ditimbang.' };
  if (ada.length === 1) return { status: 'ok', teks: 'Satu pilihan boleh berada di provinsi mana pun.' };
  if (ada[0].id === ada[1].id) return { status: 'salah', teks: 'Kedua pilihan sama. Ganti salah satunya.' };
  if (!prov) return { status: 'cek', teks: 'Isi provinsi sekolahmu di langkah Sekolah supaya aturan dua prodi bisa dicek.' };
  if (ada.some(p => seprovinsi(p, prov))) return { status: 'ok', teks: `Sesuai aturan: salah satu pilihanmu ada di ${prov}, provinsi sekolahmu.` };
  if (ada.some(p => p.provPtn === prov)) return { status: 'cek', teks: `PTN-nya berpusat di ${prov}, tetapi kampus prodi ini di provinsi lain. Cek dulu di snpmb.id apakah tetap memenuhi aturan.` };
  return { status: 'salah', teks: `Kalau memilih dua prodi, salah satunya harus di PTN yang berada di ${prov}. Ganti salah satu, atau pilih satu prodi saja.` };
}

/** Sudut timbangan: sisi yang lebih berat turun. Alumni belum ada = miring ke sisi siswa. */
export const sudut = q => !q || q.status === 'kurang' ? -7 : Math.max(-10, Math.min(10, -q.selisih * 4));

/* ---------- pencarian ---------- */
const PANJANG = [[/\bpgsd\b/g, 'pgsd pendidikan guru sekolah dasar sd'], [/\bpgpaud\b/g, 'pgpaud pendidikan guru anak usia dini paud'], [/\bdkv\b/g, 'desain komunikasi visual'], [/\bipa\b/g, 'ilmu pengetahuan alam'], [/\bips\b/g, 'ilmu pengetahuan sosial']];
export const rapi = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
/** Sebutan lain yang biasa diketik siswa. Kiri: tulisan di nama prodi. Kanan: kata yang ikut bisa dicari. */
const SEBUTAN = [[/guru sekolah dasar/, 'pgsd'], [/anak usia dini/, 'pgpaud paud'], [/komunikasi visual/, 'dkv'], [/pendidikan ilmu pengetahuan alam/, 'ipa'], [/pendidikan ilmu pengetahuan sosial/, 'ips'], [/bimbingan (dan )?konseling/, 'bk'], [/wilayah dan kota/, 'pwk planologi'], [/kewarganegaraan/, 'ppkn pkn'], [/pendidikan (jasmani|kesehatan jasmani)/, 'pjok penjas pjkr'], [/hubungan internasional/, 'hi'], [/keselamatan dan kesehatan kerja/, 'k3'], [/pendidikan dokter/, 'kedokteran'], [/kedokteran/, 'dokter'], [/pendidikan luar sekolah|pendidikan non ?formal/, 'pls'], [/(administrasi|manajemen) rumah sakit/, 'ars mrs']];
function panjangkan(n) {
  let s = rapi(n); PANJANG.forEach(([a, b]) => { s = s.replace(a, b); });
  const x = SEBUTAN.filter(([a, b]) => a.test(s)).map(a => a[1]).join(' '); return x ? s + ' ' + x : s;
}
export const kunciCari = (p, t) => ' ' + panjangkan(`${p.nama} ${p.jenjang}`) + ' ' + rapi(`${t.nama} ${t.singkat || ''}`);
/** Nama prodi dinilai lebih tinggi daripada nama kampus, dan kalimat utuh lebih tinggi daripada kata terpisah. */
export function cari(D, q, batas = 8, saring) {
  const utuh = rapi(q), kata = utuh.split(' ').filter(Boolean);
  if (!kata.length) return [];
  const hasil = [];
  for (const p of D.prodi) {
    if (saring && !saring(p)) continue;
    let skor = p.cariNama.startsWith(' ' + utuh) ? 12 : p.cariNama.includes(' ' + utuh) ? 8 : 0;
    for (const k of kata) {
      if (p.cariNama.includes(' ' + k)) skor += 4; else if (p.kunci.includes(' ' + k)) skor += p.cariPtn.includes(' ' + k + ' ') ? 3 : 1; else { skor = -1; break; }
    }
    if (skor > 0) hasil.push([skor - p.nama.length / 200, p]);
  }
  return hasil.sort((a, b) => b[0] - a[0]).slice(0, batas).map(x => x[1]);
}
/** Kampus yang memenuhi syarat "satu provinsi dengan sekolah". */
export const seprovinsi = (p, prov) => !!prov && (p.prov === prov || p.prov2 === prov);
const UMUM = new Set('pendidikan teknik ilmu dan upi kampus bumi siliwangi cibiru sumedang purwakarta tasikmalaya serang terapan teknologi industri'.split(' '));
const INTI = new Map(), inti = n => { let a = INTI.get(n); if (!a) INTI.set(n, a = rapi(n).split(' ').filter(k => !UMUM.has(k))); return a; };
export function serumpun(D, p, batas = 5) {
  const a = inti(p.nama); if (!a.length) return [];
  return D.prodi.filter(x => x.id !== p.id).map(x => { const b = inti(x.nama), s = b.filter(k => a.includes(k)).length; return [s / (a.length + b.length - s || 1), x]; })
    .filter(x => x[0] > 0.3).sort((x, y) => y[0] - x[0]).slice(0, batas).map(x => x[1]);
}

/* ---------- prodi yang sama di kampus lain ---------- */
const PULAU = ['Aceh|Sumatera Utara|Sumatera Barat|Riau|Kepulauan Riau|Jambi|Bengkulu|Sumatera Selatan|Kepulauan Bangka Belitung|Lampung', 'Banten|DKI Jakarta|Jawa Barat|Jawa Tengah|DI Yogyakarta|Jawa Timur', 'Bali|Nusa Tenggara Barat|Nusa Tenggara Timur', 'Kalimantan Barat|Kalimantan Tengah|Kalimantan Selatan|Kalimantan Timur|Kalimantan Utara', 'Sulawesi Utara|Gorontalo|Sulawesi Tengah|Sulawesi Barat|Sulawesi Selatan|Sulawesi Tenggara', 'Maluku|Maluku Utara|Papua|Papua Barat|Papua Barat Daya|Papua Tengah|Papua Pegunungan|Papua Selatan'].map(x => x.split('|'));
const sepulau = (a, b) => PULAU.some(x => x.includes(a) && x.includes(b));
/** Sebutan berbeda untuk prodi yang sama. Selain ini, namanya harus sama persis. */
const SEBUTSAMA = { 'pendidikan dokter': 'kedokteran', 'pendidikan dokter gigi': 'kedokteran gigi', 'pendidikan dokter hewan': 'kedokteran hewan', 'teknik informatika': 'informatika', pgsd: 'pendidikan guru sekolah dasar', pgpaud: 'pendidikan guru pendidikan anak usia dini', 'pendidikan guru anak usia dini': 'pendidikan guru pendidikan anak usia dini' };
export const namaInti = n => { const s = rapi(String(n).replace(/\([^)]*\)/g, ' ')).replace(/ (psdku|kampus|upi)( .*)?$/, '').replace(/^ilmu (?=\S)/, ''); return SEBUTSAMA[s] || s; };
/** Prodi bernama sama dan jenjang sama yang peluang rata-ratanya lebih besar. Provinsi sekolah dulu, lalu satu pulau, lalu yang paling longgar. */
export function kampusLain(D, p, prov) {
  const n = namaInti(p.nama), dasar = peluang(p), urut = x => !prov ? 0 : seprovinsi(x, prov) ? 2 : sepulau(x.prov, prov) ? 1 : 0;
  return D.prodi.filter(x => x.id !== p.id && x.jenjang === p.jenjang && namaInti(x.nama) === n).map(x => ({ p: x, c: peluang(x), dekat: urut(x) }))
    .filter(x => x.c && (!dasar || bulat(x.c.rasio, 1) > bulat(dasar.rasio, 1))).sort((a, b) => b.dekat - a.dekat || b.c.rasio - a.c.rasio);
}

/** Data mentah JSON → indeks siap pakai. Baris yang tidak punya PTN dibuang. */
/** Singkatan yang biasa diketik siswa. Dipakai kalau singkatan di panel admin kosong. */
const SINGKATAN = { 'universitas-syiah-kuala': 'USK', 'universitas-malikussaleh': 'Unimal', 'universitas-teuku-umar': 'UTU', 'universitas-samudra': 'Unsam', 'universitas-sumatera-utara': 'USU', 'universitas-negeri-medan': 'Unimed', 'universitas-riau': 'Unri', 'universitas-maritim-raja-ali-haji': 'UMRAH', 'universitas-andalas': 'Unand', 'universitas-negeri-padang': 'UNP', 'universitas-jambi': 'Unja', 'universitas-bengkulu': 'Unib', 'universitas-sriwijaya': 'Unsri', 'universitas-bangka-belitung': 'UBB', 'universitas-lampung': 'Unila', 'universitas-sultan-ageng-tirtayasa': 'Untirta', 'universitas-indonesia': 'UI', 'universitas-negeri-jakarta': 'UNJ', 'universitas-terbuka': 'UT', 'universitas-singaperbangsa-karawang': 'Unsika', 'universitas-padjadjaran': 'Unpad', 'universitas-pendidikan-indonesia': 'UPI', 'universitas-siliwangi': 'Unsil', 'universitas-jenderal-soedirman': 'Unsoed', 'universitas-tidar': 'Untidar', 'universitas-sebelas-maret': 'UNS', 'universitas-diponegoro': 'Undip', 'universitas-negeri-semarang': 'Unnes', 'universitas-gadjah-mada': 'UGM', 'universitas-negeri-yogyakarta': 'UNY', 'universitas-jember': 'Unej', 'universitas-brawijaya': 'UB', 'universitas-negeri-malang': 'UM', 'universitas-airlangga': 'Unair', 'universitas-negeri-surabaya': 'Unesa', 'universitas-trunojoyo-madura': 'UTM', 'universitas-tanjungpura': 'Untan', 'universitas-palangka-raya': 'UPR', 'universitas-lambung-mangkurat': 'ULM', 'universitas-mulawarman': 'Unmul', 'universitas-borneo-tarakan': 'UBT', 'universitas-udayana': 'Unud', 'universitas-pendidikan-ganesha': 'Undiksha', 'universitas-mataram': 'Unram', 'universitas-nusa-cendana': 'Undana', 'universitas-timor': 'Unimor', 'universitas-hasanuddin': 'Unhas', 'universitas-negeri-makassar': 'UNM', 'universitas-sam-ratulangi': 'Unsrat', 'universitas-negeri-manado': 'Unima', 'universitas-tadulako': 'Untad', 'universitas-sulawesi-barat': 'Unsulbar', 'universitas-halu-oleo': 'UHO', 'universitas-negeri-gorontalo': 'UNG', 'universitas-sembilan-belas-november-kolaka': 'USN Kolaka', 'universitas-pattimura': 'Unpatti', 'universitas-khairun': 'Unkhair', 'universitas-cenderawasih': 'Uncen', 'universitas-musamus-merauke': 'Unmus', 'universitas-papua': 'Unipa', 'universitas-islam-negeri-sunan-gunung-djati': 'UIN Bandung', 'institut-teknologi-bandung': 'ITB', 'institut-pertanian-bogor': 'IPB', 'ipb-university': 'IPB', 'institut-teknologi-sepuluh-nopember': 'ITS', 'institut-teknologi-sumatera': 'Itera', 'institut-teknologi-kalimantan': 'ITK', 'institut-teknologi-bacharuddin-jusuf-habibie': 'ITH', 'upn-veteran-jakarta': 'UPNVJ', 'upn-veteran-yogyakarta': 'UPNVY', 'upn-veteran-jawa-timur': 'UPNVJT', 'institut-seni-budaya-indonesia-aceh': 'ISBI Aceh', 'institut-seni-budaya-indonesia-bandung': 'ISBI Bandung', 'institut-seni-budaya-indonesia-tanah-papua': 'ISBI Tanah Papua', 'institut-seni-indonesia-padang-panjang': 'ISI Padang Panjang', 'institut-seni-indonesia-surakarta': 'ISI Surakarta', 'institut-seni-indonesia-yogyakarta': 'ISI Yogyakarta', 'institut-seni-indonesia-bali': 'ISI Bali', 'politeknik-negeri-lhokseumawe': 'PNL', 'politeknik-negeri-medan': 'Polmed', 'politeknik-negeri-batam': 'Polibatam', 'politeknik-negeri-bengkalis': 'Polbeng', 'politeknik-negeri-padang': 'PNP', 'politeknik-negeri-sriwijaya': 'Polsri', 'politeknik-negeri-lampung': 'Polinela', 'politeknik-negeri-jakarta': 'PNJ', 'politeknik-negeri-media-kreatif': 'Polimedia', 'politeknik-negeri-bandung': 'Polban', 'politeknik-negeri-indramayu': 'Polindra', 'politeknik-negeri-subang': 'Polsub', 'politeknik-negeri-semarang': 'Polines', 'politeknik-negeri-cilacap': 'PNC', 'politeknik-negeri-banyuwangi': 'Poliwangi', 'politeknik-negeri-jember': 'Polije', 'politeknik-negeri-madiun': 'PNM', 'politeknik-negeri-malang': 'Polinema', 'politeknik-negeri-madura': 'Poltera', 'politeknik-negeri-pontianak': 'Polnep', 'politeknik-negeri-ketapang': 'Politap', 'politeknik-negeri-sambas': 'Poltesa', 'politeknik-negeri-banjarmasin': 'Poliban', 'politeknik-negeri-tanah-laut': 'Politala', 'politeknik-negeri-nunukan': 'PNN', 'politeknik-negeri-samarinda': 'Polnes', 'politeknik-negeri-balikpapan': 'Poltekba', 'politeknik-negeri-bali': 'PNB', 'politeknik-negeri-kupang': 'PNK', 'politeknik-negeri-ujung-pandang': 'PNUP', 'politeknik-negeri-manado': 'Polimdo', 'politeknik-negeri-nusa-utara': 'Polnustar', 'politeknik-negeri-ambon': 'Polnam', 'politeknik-negeri-fakfak': 'Polinef', 'politeknik-pertanian-negeri-payakumbuh': 'Politani Payakumbuh', 'politeknik-manufaktur-negeri-bangka-belitung': 'Polman Babel', 'politeknik-manufaktur-bandung': 'Polman Bandung', 'politeknik-maritim-negeri-indonesia': 'Polimarin', 'politeknik-perkapalan-negeri-surabaya': 'PPNS', 'politeknik-elektronika-negeri-surabaya': 'PENS', 'politeknik-pertanian-negeri-samarinda': 'Politani Samarinda', 'politeknik-pertanian-negeri-kupang': 'Politani Kupang', 'politeknik-pertanian-negeri-pangkajene-kepulauan': 'Politani Pangkep', 'politeknik-perikanan-negeri-tual': 'Polikant', 'uin-syarif-hidayatullah-jakarta': 'UIN Jakarta', 'uin-maulana-malik-ibrahim-malang': 'UIN Malang', 'uin-alauddin-makassar': 'UIN Makassar', 'uin-ar-raniry-banda-aceh': 'UIN Ar-Raniry', 'uin-raden-fatah-palembang': 'UIN Palembang', 'uin-sultan-syarif-kasim-riau': 'UIN Suska Riau', 'uin-sunan-kalijaga-yogyakarta': 'UIN Jogja', 'uin-walisongo-semarang': 'UIN Walisongo', 'uin-prof-k-h-saifuddin-zuhri-purwokerto': 'UIN Saizu Purwokerto', 'uin-sultan-aji-muhammad-idris-samarinda': 'UIN Samarinda', 'uin-sunan-ampel-surabaya': 'UINSA Surabaya', 'uin-sumatera-utara': 'UINSU Medan', 'uin-k-h-abdurrahman-wahid-pekalongan': 'UIN Gus Dur Pekalongan', 'uin-raden-mas-said-surakarta': 'UIN Surakarta', 'uin-sultan-maulana-hasanuddin-banten': 'UIN Banten', 'uin-sultan-thaha-saifuddin-jambi': 'UIN Jambi', 'uin-raden-intan-lampung': 'UIN Lampung', 'uin-mahmud-yunus-batusangkar': 'UIN Batusangkar', 'uin-sjech-m-djamil-djambek-bukittinggi': 'UIN Bukittinggi', 'uin-syekh-ali-hasan-ahmad-addary-padangsidimpuan': 'UIN Padangsidimpuan', 'uin-datokarama-palu': 'UIN Palu', 'uin-antasari-banjarmasin': 'UIN Antasari', 'uin-imam-bonjol-padang': 'UIN Padang' };
/** PTN yang dicatat SNPMB di dua provinsi. Dipakai untuk aturan dua prodi. */
const PROV2 = { 'universitas-indonesia': 'Jawa Barat', 'universitas-papua': 'Papua Barat Daya' };
/** Bentuk ringkas untuk dikirim ke peramban (ukuran berkas kira-kira sepertiga) dan kebalikannya. */
export function rapatkan(J) {
  const sb = [''], tg = [''], ke = (a, v) => { v = v || ''; let i = a.indexOf(v); if (i < 0) i = a.push(v) - 1; return i; }, no = Object.fromEntries(J.ptn.map((t, i) => [t.id, i]));
  return { rapat: 1, versi: J.versi, ptn: J.ptn, prodi: J.prodi.map(p => [p.id.slice(p.ptn.length + 1), no[p.ptn], p.nama, p.jenjang, p.prov === J.ptn[no[p.ptn]].prov ? 0 : p.prov, /^tidak ada$/i.test(p.porto) ? 0 : p.porto || '', p.th, ke(sb, p.sumber), ke(tg, p.tgl)]), sumber: sb, tgl: tg };
}
export function buka(J) {
  if (!J.rapat) return J;
  return { versi: J.versi, ptn: J.ptn, prodi: J.prodi.map(([s, i, nama, jenjang, prov, porto, th, a, b]) => ({ id: J.ptn[i].id + '/' + s, ptn: J.ptn[i].id, nama, jenjang, prov: prov || J.ptn[i].prov, porto: porto === 0 ? 'Tidak ada' : porto, th, sumber: J.sumber[a], tgl: J.tgl[b] })) };
}
export function indeks(J) {
  J = buka(J);
  const ptn = J.ptn.map(t => ({ ...t, singkat: t.singkat || SINGKATAN[t.id] || '' })).sort((a, b) => (a.contoh ? 1 : 0) - (b.contoh ? 1 : 0) || a.nama.localeCompare(b.nama, 'id'));
  const peta = Object.fromEntries(ptn.map(t => [t.id, { ...t, prodi: [] }]));
  const prodi = [], perId = {};
  J.prodi.forEach(x => { const t = peta[x.ptn]; if (!t || !Array.isArray(x.th)) return; const p = { ...x, provPtn: t.prov, prov2: PROV2[t.id] || '', namaPtn: t.nama, singkatPtn: t.singkat || t.nama, contoh: !!t.contoh }; p.kunci = kunciCari(p, t); p.cariNama = ' ' + panjangkan(`${p.nama} ${p.jenjang}`); p.cariPtn = ' ' + rapi(`${t.nama} ${t.singkat || ''}`) + ' '; prodi.push(p); perId[p.id] = p; t.prodi.push(p); });
  return { versi: J.versi || '', ptn: ptn.map(t => peta[t.id]), petaPtn: peta, prodi, perId };
}
export const kosong = () => ({ v: 1, cara: 'cepat', sem: ['', '', '', '', ''], semAktif: 0,
  mapel: ['Pendidikan Agama', 'Bahasa Indonesia', 'Matematika', 'Bahasa Inggris'].map(nama => ({ nama, nilai: ['', '', '', '', ''], dukung: false })),
  sekolah: { prov: '', akre: '', erapor: false, siswa: '', rank: '' }, pilih: ['', ''], tab: 0, punya: false, luar: [false, false], alumni: [[], []], cek: {} });
