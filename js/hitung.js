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

/** Perkiraan jumlah siswa eligible. Pembulatan ke bawah = angka yang aman. */
export function kuota(sk) {
  const pct = (KUOTA[sk.akre] || 0) + (sk.erapor && KUOTA[sk.akre] ? SITUS.tambah : 0);
  const siswa = bilangan(sk.siswa, 5000), rank = bilangan(sk.rank, 5000);
  if (!pct || !siswa) return { pct, siswa, rank, jumlah: null, status: 'kurang' };
  const jumlah = Math.floor(siswa * pct / 100);
  const status = rank === null ? 'tanpa-rank' : rank > siswa ? 'rank-salah' : rank <= jumlah ? 'masuk' : 'luar';
  return { pct, siswa, rank, jumlah, status };
}

/** Riwayat per tahun + keketatan. th = [[tahun, kursi, peminat]], urut terbaru dulu. */
export function riwayat(p) {
  const th = [...(p.th || [])].sort((a, b) => b[0] - a[0]);
  const peminat = Object.fromEntries(th.map(t => [t[0], t[2]]));
  return th.map(([tahun, kursi, minat]) => {
    const lalu = peminat[tahun - 1], a = lalu > 0 ? [lalu, tahun - 1] : minat > 0 ? [minat, tahun] : [null, null];      // peminat tahun sebelumnya, kalau kosong tahun yang sama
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

/** Aturan dua prodi: salah satunya harus di PTN yang satu provinsi dengan sekolah. */
export function aturanProvinsi(prov, pilih) {
  const ada = pilih.filter(Boolean);
  if (ada.length === 0) return { status: 'kosong', teks: 'Pilih minimal satu prodi untuk ditimbang.' };
  if (ada.length === 1) return { status: 'ok', teks: 'Satu pilihan boleh berada di provinsi mana pun.' };
  if (ada[0].id === ada[1].id) return { status: 'salah', teks: 'Kedua pilihan sama. Ganti salah satunya.' };
  if (!prov) return { status: 'cek', teks: 'Isi provinsi sekolahmu di langkah Sekolah supaya aturan dua prodi bisa dicek.' };
  if (ada.some(p => p.prov === prov)) return { status: 'ok', teks: `Sesuai aturan: salah satu pilihanmu ada di ${prov}, provinsi sekolahmu.` };
  if (ada.some(p => p.provPtn === prov)) return { status: 'cek', teks: `PTN-nya berpusat di ${prov}, tetapi kampus prodi ini di provinsi lain. Cek dulu di snpmb.id apakah tetap memenuhi aturan.` };
  return { status: 'salah', teks: `Kalau memilih dua prodi, salah satunya harus di PTN yang berada di ${prov}. Ganti salah satu, atau pilih satu prodi saja.` };
}

/** Sudut timbangan: sisi yang lebih berat turun. Alumni belum ada = miring ke sisi siswa. */
export const sudut = q => !q || q.status === 'kurang' ? -7 : Math.max(-10, Math.min(10, -q.selisih * 4));

/* ---------- pencarian ---------- */
const PANJANG = [[/\bpgsd\b/g, 'pgsd pendidikan guru sekolah dasar sd'], [/\bpgpaud\b/g, 'pgpaud pendidikan guru anak usia dini paud'], [/\bdkv\b/g, 'desain komunikasi visual'], [/\bipa\b/g, 'ilmu pengetahuan alam'], [/\bips\b/g, 'ilmu pengetahuan sosial']];
export const rapi = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
export function kunciCari(p, t) {
  let s = rapi(`${p.nama} ${p.jenjang} ${t.nama} ${t.singkat || ''}`);
  PANJANG.forEach(([a, b]) => { s = s.replace(a, b); });
  if (/desain komunikasi visual/.test(s)) s += ' dkv';
  return ' ' + s;
}
export function cari(D, q, batas = 8, saring) {
  const kata = rapi(q).split(' ').filter(Boolean);
  if (!kata.length) return [];
  const hasil = [];
  for (const p of D.prodi) {
    if (saring && !saring(p)) continue;
    let skor = 0;
    for (const k of kata) { const i = p.kunci.indexOf(' ' + k); if (i < 0) { skor = -1; break; } skor += i === 0 ? 3 : 1; }
    if (skor > 0) hasil.push([skor - p.nama.length / 200, p]);
  }
  return hasil.sort((a, b) => b[0] - a[0]).slice(0, batas).map(x => x[1]);
}
const UMUM = new Set('pendidikan teknik ilmu dan upi kampus bumi siliwangi cibiru sumedang purwakarta tasikmalaya serang terapan teknologi industri'.split(' '));
const inti = n => rapi(n).split(' ').filter(k => !UMUM.has(k));
export function serumpun(D, p, batas = 5) {
  const a = inti(p.nama); if (!a.length) return [];
  return D.prodi.filter(x => x.id !== p.id).map(x => { const b = inti(x.nama), s = b.filter(k => a.includes(k)).length; return [s / (a.length + b.length - s || 1), x]; })
    .filter(x => x[0] > 0.3).sort((x, y) => y[0] - x[0]).slice(0, batas).map(x => x[1]);
}

/** Data mentah JSON → indeks siap pakai. Baris yang tidak punya PTN dibuang. */
/** Singkatan yang biasa diketik siswa. Dipakai kalau singkatan di panel admin kosong. */
const SINGKATAN = { 'universitas-pendidikan-indonesia': 'UPI', 'universitas-gadjah-mada': 'UGM', 'universitas-diponegoro': 'Undip', 'universitas-sultan-ageng-tirtayasa': 'Untirta', 'universitas-islam-negeri-sunan-gunung-djati': 'UIN Bandung', 'universitas-padjadjaran': 'Unpad', 'universitas-siliwangi': 'Unsil', 'institut-teknologi-bandung': 'ITB', 'institut-pertanian-bogor': 'IPB', 'ipb-university': 'IPB', 'universitas-singaperbangsa-karawang': 'Unsika', 'universitas-indonesia': 'UI', 'universitas-airlangga': 'Unair', 'universitas-brawijaya': 'UB', 'universitas-negeri-malang': 'UM', 'universitas-negeri-yogyakarta': 'UNY', 'universitas-negeri-semarang': 'Unnes', 'universitas-negeri-surabaya': 'Unesa', 'universitas-negeri-jakarta': 'UNJ', 'universitas-sebelas-maret': 'UNS', 'universitas-jenderal-soedirman': 'Unsoed', 'institut-teknologi-sepuluh-nopember': 'ITS', 'universitas-lampung': 'Unila', 'universitas-pembangunan-nasional-veteran-jakarta': 'UPNVJ' };
export function indeks(J) {
  const ptn = J.ptn.map(t => ({ ...t, singkat: t.singkat || SINGKATAN[t.id] || '' })).sort((a, b) => (a.contoh ? 1 : 0) - (b.contoh ? 1 : 0) || a.nama.localeCompare(b.nama, 'id'));
  const peta = Object.fromEntries(ptn.map(t => [t.id, { ...t, prodi: [] }]));
  const prodi = [], perId = {};
  J.prodi.forEach(x => { const t = peta[x.ptn]; if (!t || !Array.isArray(x.th)) return; const p = { ...x, provPtn: t.prov, namaPtn: t.nama, singkatPtn: t.singkat || t.nama, contoh: !!t.contoh }; p.kunci = kunciCari(p, t); prodi.push(p); perId[p.id] = p; t.prodi.push(p); });
  return { versi: J.versi || '', ptn: ptn.map(t => peta[t.id]), petaPtn: peta, prodi, perId };
}
export const kosong = () => ({ v: 1, cara: 'cepat', sem: ['', '', '', '', ''], semAktif: 0,
  mapel: ['Pendidikan Agama', 'Bahasa Indonesia', 'Matematika', 'Bahasa Inggris'].map(nama => ({ nama, nilai: ['', '', '', '', ''], dukung: false })),
  sekolah: { prov: '', akre: '', erapor: false, siswa: '', rank: '' }, pilih: ['', ''], tab: 0, punya: false, alumni: [[], []], cek: {} });
