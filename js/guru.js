/* guru.js — Mode Guru BK: pilihan SNBP satu angkatan dalam satu daftar.
   Semua data siswa hanya ada di peramban guru (localStorage). Tidak ada satu pun permintaan ke server dari berkas ini.
   Bagian atas murni hitungan (diuji di Node), bagian bawah tampilan. */
import * as H from './hitung.js';
import { SITUS } from './situs.js';
import { ik } from './seni.js';
import { e, PROVINSI } from './tampilan.js';

/* ==================== hitungan ==================== */
export const MAKS = 1500, kosong = () => ({ v: 1, sekolah: { prov: '', akre: '', erapor: false, siswa: '' }, siswa: [] });
const potong = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);
export const siswaBaru = o => ({ nama: potong(o.nama, 60), kelas: potong(o.kelas, 20), rapor: potong(o.rapor, 6), pilih: [0, 1].map(i => /^[a-z0-9-]+\/[a-z0-9-]+$/.test(o.pilih?.[i] || '') ? o.pilih[i] : ''), teks: [0, 1].map(i => potong(o.teks?.[i], 120)) });
/** Data tersimpan tidak dipercaya begitu saja. */
export function bersih(o) {
  const k = kosong(); if (!o || o.v !== 1) return k; const s = o.sekolah || {};
  k.sekolah = { prov: PROVINSI.includes(s.prov) ? s.prov : '', akre: H.KUOTA[s.akre] ? s.akre : '', erapor: !!s.erapor, siswa: potong(s.siswa, 5) };
  k.siswa = (Array.isArray(o.siswa) ? o.siswa : []).slice(0, MAKS).map(siswaBaru).filter(x => x.nama); if (o.contoh) k.contoh = true; return k;
}
const TANPA_RAPOR = { status: 'kurang' }, TANPA_KUOTA = { status: 'kurang' };
export const nilaiProdi = p => { const c = H.peluang(p), g = H.golongan(TANPA_KUOTA, c, TANPA_RAPOR); return { p, c, t: g.t }; };
/** Catatan tiap siswa dan daftar yang perlu dibicarakan. */
export function periksa(D, B) {
  const K = H.kuota({ ...B.sekolah, rank: '' }), prov = B.sekolah.prov, ingat = new Map(), nilai = id => { if (!ingat.has(id)) { const p = D.perId[id]; ingat.set(id, p ? nilaiProdi(p) : null); } return ingat.get(id); };
  const urut = B.siswa.map(s => H.angka(s.rapor)).filter(n => n !== null).sort((a, b) => b - a), peringkat = n => urut.findIndex(x => x <= n) + 1, pemilih = new Map();
  B.siswa.forEach((s, i) => new Set(s.pilih.filter(id => D.perId[id])).forEach(id => pemilih.set(id, [...(pemilih.get(id) || []), i])));
  const baris = B.siswa.map((s, i) => {
    const N = s.pilih.map(nilai), ada = N.filter(Boolean), n = H.angka(s.rapor), pos = n === null ? null : peringkat(n), a = H.aturanProvinsi(prov, N.map(x => x && x.p)), c = [];
    if (s.teks.some((t, x) => t && !N[x])) c.push(['cari', 'Pilihan belum ketemu di data']); else if (!ada.length) c.push(['kosong', 'Belum memilih prodi']);
    if (a.status === 'salah') c.push(['aturan', ada[0].p.id === ada[1].p.id ? 'Dua pilihannya sama' : 'Belum memenuhi aturan provinsi']); else if (a.status === 'cek' && prov) c.push(['aturan', 'Cek aturan provinsi di snpmb.id']);
    if (pos !== null && K.jumlah !== null && pos > K.jumlah) c.push(['kuota', 'Di luar perkiraan kuota']);
    if (ada.length && ada.every(x => x.t === 0)) c.push(['berani', ada.length > 1 ? 'Dua pilihannya Berani' : 'Satu pilihan, dan itu Berani']);
    if (ada.some(x => pemilih.get(x.p.id).length > 1)) c.push(['rebutan', 'Rebutan prodi']);
    return { i, s, N, n, pos, c };
  });
  const rebutan = [...pemilih].filter(x => x[1].length > 1).map(([id, a]) => ({ ...nilai(id), siswa: a.map(i => baris[i]).sort((x, y) => (y.n ?? -1) - (x.n ?? -1)) })).sort((x, y) => y.siswa.length - x.siswa.length || (x.c?.rasio ?? 999) - (y.c?.rasio ?? 999));
  return { K, baris, rebutan, punya: k => baris.filter(b => b.c.some(x => x[0] === k)) };
}

const PENDEK = { pend: 'pendidikan', pendd: 'pendidikan', bhs: 'bahasa', kesmas: 'kesehatan masyarakat', kesos: 'kesejahteraan sosial', mtk: 'matematika', hi: 'hubungan internasional', bk: 'bimbingan dan konseling', tek: 'teknik', adm: 'administrasi', mgmt: 'manajemen', pwk: 'perencanaan wilayah dan kota', dkv: 'desain komunikasi visual', ti: 'teknik informatika', si: 'sistem informasi' };
/** "Psikologi Unpad" → prodi. Kampusnya dicari dulu, lalu nama prodinya di kampus itu. pasti = keduanya jelas. */
export function cocokkan(D, teks, prov) {
  const t = H.rapi(teks); if (!t) return null;
  if (!D.petaTulis) {
    D.petaTulis = new Map(D.prodi.map(p => [H.rapi(`${p.nama} ${p.jenjang} ${p.namaPtn}`), p]));
    D.sebutPtn = D.ptn.flatMap(x => [...new Set([H.rapi(x.singkat), H.rapi(x.nama)])].filter(Boolean).map(n => [n, x])).sort((a, b) => b[0].length - a[0].length);
  }
  const tepat = D.petaTulis.get(t); if (tepat) return { p: tepat, pasti: true };
  const u = ` ${t.replace(/\buniv\b/g, 'universitas').replace(/\bpoltek\b/g, 'politeknik')} `, k = D.sebutPtn.find(x => u.includes(` ${x[0]} `));
  if (k) {
    let q = u.replace(` ${k[0]} `, ' '), j = (/ (s1|d3|d4|s 1|d 3|d 4) /.exec(q) || [])[1]; if (j) { q = q.replace(` ${j} `, ' '); j = j.replace(' ', '').toUpperCase(); }
    q = q.replace(/ (prodi|program studi|jurusan|fakultas) /g, ' ').trim().split(/\s+/).map(x => PENDEK[x] || x).join(' '); if (!q) return null;
    const n = H.namaInti(q), sama = k[1].prodi.filter(p => H.namaInti(p.nama) === n && (!j || p.jenjang === j)), s1 = sama.filter(p => p.jenjang === 'S1');
    if (sama.length) return { p: (s1[0] || sama[0]), pasti: sama.length === 1 || s1.length === 1 };
    const a = H.cari(D, q, 5, p => p.ptn === k[1].id && (!j || p.jenjang === j)); return a.length ? { p: a[0], pasti: false } : null;
  }
  const a = H.cari(D, teks, 40).filter(p => t.split(' ').some(x => x.length > 3 && p.cariPtn.includes(' ' + x) && !p.cariNama.includes(' ' + x))); if (!a.length) return null;
  return { p: a.find(p => H.seprovinsi(p, prov)) || a[0], pasti: false };
}
export const tulisProdi = p => `${p.nama} (${p.jenjang}), ${p.namaPtn}`;
/** Tempelan dari Excel atau Google Sheets. Baris judul dikenali kalau ada, kalau tidak urutannya: Nama, Kelas, Rapor, Pilihan 1, Pilihan 2. */
export function bacaTempel(D, teks, prov) {
  const R = teks.split(/\r?\n/).filter(x => x.trim()).slice(0, MAKS + 1), pisah = R.some(x => x.includes('\t')) ? '\t' : ';', sel = R.map(x => x.split(pisah).map(y => y.trim().replace(/^"(.*)"$/, '$1').replace(/""/g, '"')));
  if (!sel.length) return []; let kol = { nama: 0, kelas: 1, rapor: 2, a: [3], b: [4] };
  const J = sel[0].map(H.rapi), cari = r => J.findIndex(x => r.test(x)), semua = r => J.map((x, i) => r.test(x) ? i : -1).filter(i => i >= 0);
  if (cari(/^nama( siswa| lengkap)?$/) >= 0 || cari(/^(pilihan|prodi|jurusan) ?1$/) >= 0) {
    sel.shift(); const k = n => { const t = semua(new RegExp(`^(pilihan( prodi)?|prodi( pilihan)?|program studi|jurusan) ?${n}$`)), u = semua(new RegExp(`^(ptn|universitas|kampus|perguruan tinggi)( pilihan)? ?${n}$`)); return [...t, ...u]; };
    kol = { nama: Math.max(0, cari(/^nama/)), kelas: cari(/^kelas|^rombel/), rapor: cari(/rapor|rapot|rata|^nilai/), a: k(1), b: k(2) };
  } else if (sel.every(x => /^\d{1,4}\.?$/.test(x[0])) && sel.some(x => /[a-z]/i.test(x[1] || ''))) kol = { nama: 1, kelas: 2, rapor: 3, a: [4], b: [5] };
  return sel.map(x => {
    const ambil = i => i >= 0 ? x[i] || '' : '', pil = [kol.a, kol.b].map(k => k.map(ambil).filter(Boolean).join(' ')).map(t => /^[-–—]?$/.test(t) ? '' : t), C = pil.map(t => cocokkan(D, t, prov)), r = ambil(kol.rapor), n = H.angka(r) ?? (/^\d{1,3}[.,]\d{4,}$/.test(r) ? H.bulat(+r.replace(',', '.')) : null);
    return { siswa: siswaBaru({ nama: ambil(kol.nama), kelas: ambil(kol.kelas), rapor: n === null ? '' : String(n).replace('.', ','), pilih: C.map(c => c ? c.p.id : ''), teks: pil.map((t, i) => C[i] ? '' : t) }), asli: pil, C, raporAneh: !!r && n === null };
  }).filter(x => x.siswa.nama);
}
export const kunci = s => H.rapi(s.nama) + '|' + H.rapi(s.kelas);
/** Siswa dengan nama dan kelas yang sama diperbarui, sisanya ditambahkan. */
export function gabung(lama, baru) { const m = new Map(lama.map(s => [kunci(s), s])); let tambah = 0, ganti = 0; baru.forEach(s => { m.has(kunci(s)) ? ganti++ : tambah++; m.set(kunci(s), s); }); return { siswa: [...m.values()].slice(0, MAKS), tambah, ganti }; }

/* ---------- berkas Excel (.xlsx) tanpa pustaka ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ c >>> 1 : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = b => { let c = 0xFFFFFFFF; for (const x of b) c = CRC[(c ^ x) & 255] ^ c >>> 8; return (c ^ 0xFFFFFFFF) >>> 0; };
export function xlsx(baris, lebar) {
  const x = s => String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), kol = i => String.fromCharCode(65 + i), K = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = 'http://schemas.openxmlformats.org/';
  const lembar = `${K}<worksheet xmlns="${NS}spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${lebar.map((l, i) => `<col min="${i + 1}" max="${i + 1}" width="${l}" customWidth="1"/>`).join('')}</cols><sheetData>${baris.map((r, y) => `<row r="${y + 1}">${r.map((v, i) => v === '' || v === null ? '' : typeof v === 'number' ? `<c r="${kol(i)}${y + 1}" s="${y ? 2 : 1}"><v>${v}</v></c>` : `<c r="${kol(i)}${y + 1}" s="${y ? 0 : 1}" t="inlineStr"><is><t xml:space="preserve">${x(v)}</t></is></c>`).join('')}</row>`).join('')}</sheetData><autoFilter ref="A1:${kol(lebar.length - 1)}${baris.length}"/></worksheet>`;
  const isi = { '[Content_Types].xml': `${K}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    '_rels/.rels': `${K}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${K}<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><sheets><sheet name="Pilihan SNBP" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${K}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${NS}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': `${K}<styleSheet xmlns="${NS}spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0B5798"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf fontId="0" fillId="0" borderId="0" xfId="0"/><xf fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    'xl/worksheets/sheet1.xml': lembar };
  const tx = new TextEncoder(), bag = [], pusat = []; let geser = 0; const le = (n, b) => { const a = new Uint8Array(b); for (let i = 0; i < b; i++) a[i] = n / 2 ** (8 * i) & 255; return a; };
  for (const [nama, s] of Object.entries(isi)) { const n = tx.encode(nama), d = tx.encode(s), umum = [le(20, 2), le(0x0800, 2), le(0, 2), le(0, 2), le(0x5A21, 2), le(crc(d), 4), le(d.length, 4), le(d.length, 4), le(n.length, 2), le(0, 2)], kepala = [le(0x04034b50, 4), ...umum, n, d]; bag.push(...kepala); pusat.push(le(0x02014b50, 4), le(20, 2), ...umum, le(0, 2), le(0, 2), le(0, 2), le(0, 4), le(geser, 4), n); geser += kepala.reduce((a, b) => a + b.length, 0); }
  const pj = pusat.reduce((a, b) => a + b.length, 0), jumlah = Object.keys(isi).length; return new Blob([...bag, ...pusat, le(0x06054b50, 4), le(0, 4), le(jumlah, 2), le(jumlah, 2), le(pj, 4), le(geser, 4), le(0, 2)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
/** Lima kolom pertama sama dengan urutan tempel, jadi berkasnya bisa disalin balik di komputer lain. */
export function tabelUnduh(X) {
  const pel = n => !n ? '' : n.c ? H.persenKursi(n.c.rasio) : 'belum ada data', lab = n => !n ? '' : n.t === null ? '' : H.GOLONGAN[n.t];
  return [['Nama', 'Kelas', 'Rata-rata rapor', 'Pilihan 1', 'Pilihan 2', 'Peluang rata-rata 1', 'Label 1', 'Peluang rata-rata 2', 'Label 2', 'Catatan'], ...X.baris.map(b => [b.s.nama, b.s.kelas, b.n ?? '', ...[0, 1].map(i => b.N[i] ? tulisProdi(b.N[i].p) : b.s.teks[i]), pel(b.N[0]), lab(b.N[0]), pel(b.N[1]), lab(b.N[1]), b.c.map(x => x[1]).join('. ')])];
}
/** Contoh untuk dicoba. Bukan siswa sungguhan. */
export const contoh = () => ({ v: 1, contoh: true, sekolah: { prov: 'Jawa Barat', akre: 'A', erapor: true, siswa: '18' }, siswa: [
  ['Siswa 01', 'XII-1', '91,4', 'universitas-padjadjaran/psikologi', 'universitas-islam-negeri-sunan-gunung-djati/psikologi'], ['Siswa 02', 'XII-1', '90,2', 'universitas-padjadjaran/psikologi', 'universitas-trunojoyo-madura/psikologi'], ['Siswa 03', 'XII-1', '89,7', 'universitas-padjadjaran/farmasi', 'universitas-pendidikan-indonesia/keperawatan-upi-kampus-sumedang'],
  ['Siswa 04', 'XII-2', '88,9', 'universitas-diponegoro/hukum', 'universitas-khairun/ilmu-hukum'], ['Siswa 05', 'XII-2', '88,1', 'universitas-islam-negeri-sunan-gunung-djati/psikologi', ''], ['Siswa 06', 'XII-2', '87,5', '', ''], ['Siswa 07', 'XII-2', '86,8', 'universitas-siliwangi/agribisnis', 'universitas-siliwangi/agroteknologi'],
  ['Siswa 08', 'XII-3', '86,0', 'universitas-padjadjaran/fisika', 'universitas-islam-negeri-sunan-gunung-djati/fisika'], ['Siswa 09', 'XII-3', '85,3', 'universitas-siliwangi/agribisnis', ''], ['Siswa 10', 'XII-3', '82,6', 'universitas-siliwangi/ekonomi-pembangunan', 'universitas-singaperbangsa-karawang/manajemen']
].map(([nama, kelas, rapor, a, b]) => ({ nama, kelas, rapor, pilih: [a, b], teks: ['', ''] })) });

/* ==================== tampilan ==================== */
const $ = (s, r = document) => r.querySelector(s), SIMPAN = 'tpbk';
let C = null, akar = null, B = kosong(), X = null, U = null, bisaSimpan = true, tHitung;
const awal = () => ({ form: null, sekolah: false, isi: siswaBaru({}), ubah: null, tempel: '', baca: null, kelas: '', lihat: '', urut: 'rapor', n: 40, luas: false, galat: {} });
const simpan = () => { if (B.contoh) return; try { B.siswa.length || JSON.stringify(B.sekolah) !== JSON.stringify(kosong().sekolah) ? localStorage.setItem(SIMPAN, JSON.stringify(B)) : localStorage.removeItem(SIMPAN); bisaSimpan = true; } catch (x) { bisaSimpan = false; } };
const kartu = (isi, k = '') => `<section class="kartu ${k}"><div class="kartu-isi">${isi}</div><i class="lipat" aria-hidden="true"></i></section>`;
const opsi = (a, cur) => a.map(([v, t]) => `<option value="${e(v)}"${v === cur ? ' selected' : ''}>${e(t)}</option>`).join('');
const JENIS = { cari: ['sk', 'Pilihan belum ketemu'], aturan: ['sk', 'Aturan provinsi'], kuota: ['sk', 'Di luar kuota'], berani: ['kt', 'Belum punya cadangan'], kosong: ['kt', 'Belum memilih'], rebutan: ['rb', 'Rebutan prodi'] };
const sebut = (a, n = 6) => a.slice(0, n).map(b => e(b.s.nama)).join(', ') + (a.length > n ? `, dan ${H.ribu(a.length - n)} siswa lain` : '');

/* ---------- potongan halaman ---------- */
function isianSekolah() {
  const s = B.sekolah, K = X.K;
  return `<div class="dua">${kartu(`<h2>Data sekolah</h2><div class="berdua"><div class="bidang"><label for="bk-prov">Provinsi sekolah</label><select id="bk-prov" class="isian" data-bks="prov">${opsi([['', 'Pilih provinsi'], ...PROVINSI.map(p => [p, p])], s.prov)}</select></div><div class="bidang"><label for="bk-siswa">Siswa kelas 12</label><input id="bk-siswa" class="isian" type="text" inputmode="numeric" maxlength="5" autocomplete="off" data-bks="siswa" value="${e(s.siswa)}" aria-describedby="bk-b-siswa"><p class="bantu" id="bk-b-siswa">Semua kelas 12 di sekolah, bukan satu kelas.</p></div></div><fieldset class="bidang"><legend>Akreditasi sekolah</legend><div class="ruas penuh" role="group" aria-label="Akreditasi sekolah">${[['A', 'A'], ['B', 'B'], ['C', 'C atau lainnya']].map(([k, t]) => `<button type="button" data-bk="akre" data-v="${k}" aria-pressed="${s.akre === k}">${t} <small>${SITUS.kuota[k]}%</small></button>`).join('')}</div></fieldset><label class="cek"><input type="checkbox" data-bks="erapor" ${s.erapor ? 'checked' : ''}><span>PDSS diisi lengkap lewat e-Rapor, kuota tambah ${SITUS.tambah}%</span></label>${B.siswa.length ? '<button type="button" class="tombol" data-bk="tutup-sekolah">Selesai</button>' : ''}`)}<aside class="samping"><div class="panel-biru" id="bk-kuota" aria-live="polite">${kotakKuota(K)}</div></aside></div>`;
}
const kotakKuota = K => K.jumlah === null ? '<p class="besar">?</p><p class="k-label">Perkiraan siswa eligible</p><p class="k-pesan">Pilih akreditasi dan isi jumlah siswa kelas 12 untuk melihat perkiraannya.</p>' : `<p class="besar">${H.ribu(K.jumlah)}</p><p class="k-label">Perkiraan siswa eligible, ${K.pct}% dari ${H.ribu(K.siswa)} siswa</p><p class="k-pesan">Pakai angka resmi kalau sudah diumumkan ke sekolah.</p>`;
function atas() {
  const s = B.sekolah, K = X.K, ket = [s.prov || 'Provinsi belum diisi', s.akre ? `akreditasi ${s.akre === 'C' ? 'C atau lainnya' : s.akre}${s.erapor ? ' dengan e-Rapor' : ''}` : 'akreditasi belum diisi', K.jumlah === null ? 'kuota belum bisa dihitung' : `perkiraan kuota ${H.ribu(K.jumlah)} dari ${H.ribu(K.siswa)} siswa`];
  if (!B.siswa.length) return isianSekolah();
  return `${B.contoh ? `<div class="pesan cek bk-contoh">${ik('info')}<span>Ini data contoh, bukan siswa sungguhan, dan tidak disimpan.</span><button type="button" class="tombol kecil" data-bk="kosongkan">Hapus contoh, mulai isi</button></div>` : ''}<div class="bk-ringkas"><div><h2>${H.ribu(B.siswa.length)} siswa</h2><p>${ket.map(e).join(', ')}. <button type="button" class="tautan" data-bk="buka-sekolah" aria-expanded="${U.sekolah}">Ubah data sekolah</button></p></div>${B.contoh ? '' : `<div class="bk-tombol"><button type="button" class="cta" data-bk="buka-satu">${ik('tambah')} Tambah siswa</button><button type="button" class="tombol" data-bk="buka-tempel">${ik('salin')} Tempel dari Excel</button></div>`}</div>${U.sekolah ? isianSekolah() : ''}`;
}
const pilihProdi = i => { const o = U.isi, p = C.D.perId[o.pilih[i]], g = U.galat['p' + i]; return `<div class="bidang cari-prodi"><label for="bk-p${i}">Pilihan ${i + 1}${i ? ' <small>(boleh kosong)</small>' : ''}</label><div class="kotak-cari">${ik('cari')}<input id="bk-p${i}" class="isian" type="text" autocomplete="off" maxlength="160" role="combobox" aria-expanded="false" aria-controls="bk-s${i}" aria-autocomplete="list" data-bkp="${i}" value="${e(p ? tulisProdi(p) : o.teks[i])}" placeholder="contoh: psikologi unpad" ${g ? 'aria-invalid="true"' : ''} aria-describedby="bk-g${i}"></div><ul class="saran" id="bk-s${i}" role="listbox" aria-label="Hasil pencarian pilihan ${i + 1}" hidden></ul><p class="galat" id="bk-g${i}" ${g ? '' : 'hidden'}>${e(g || '')}</p></div>`; };
const bidang = (id, label, nilai, o = {}) => `<div class="bidang"><label for="bk-${id}">${label}</label><input id="bk-${id}" class="isian" type="text" autocomplete="off" maxlength="${o.maks}" ${o.mode ? `inputmode="${o.mode}"` : ''} ${o.list ? `list="${o.list}"` : ''} data-bki="${id}" value="${e(nilai)}" ${U.galat[id] ? 'aria-invalid="true"' : ''} aria-describedby="bk-g${id}"><p class="galat" id="bk-g${id}" ${U.galat[id] ? '' : 'hidden'}>${e(U.galat[id] || '')}</p></div>`;
const daftarKelas = () => [...new Set(B.siswa.map(s => s.kelas).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'id', { numeric: true }));
function form() {
  const kosongan = !B.siswa.length, f = U.form || (kosongan ? 'satu' : null); if (!f || B.contoh) return ''; const ubah = U.ubah !== null, o = U.isi;
  const kepala = `<div class="kepala-kartu"><h2>${ubah ? 'Ubah data siswa' : 'Tambah siswa'}</h2>${ubah ? '' : `<div class="ruas" role="group" aria-label="Cara menambah">${[['satu', 'Satu per satu'], ['tempel', 'Tempel dari Excel']].map(([v, t]) => `<button type="button" data-bk="buka-${v}" aria-pressed="${f === v}">${t}</button>`).join('')}</div>`}</div>`;
  const tutup = kosongan ? '' : '<button type="button" class="tombol polos" data-bk="tutup-form">Tutup</button>';
  if (f === 'satu') return kartu(`${kepala}<form data-bk-form novalidate><div class="bk-tiga">${bidang('nama', 'Nama atau inisial', o.nama, { maks: 60 })}${bidang('kelas', 'Kelas', o.kelas, { maks: 20, list: 'bk-kls' })}${bidang('rapor', 'Rata-rata rapor', o.rapor, { maks: 6, mode: 'decimal' })}</div><datalist id="bk-kls">${daftarKelas().map(k => `<option value="${e(k)}"></option>`).join('')}</datalist><div class="berdua bk-pilihan">${pilihProdi(0)}${pilihProdi(1)}</div><div class="bk-tombol"><button type="submit" class="cta">${ubah ? 'Simpan perubahan' : 'Tambah ke daftar'}</button>${tutup}</div></form>${kosongan ? ajakContoh() : ''}`, 'melimpah');
  return kartu(`${kepala}<ol class="bk-cara"><li>Buka daftar siswamu di Excel atau Google Sheets. Belum punya? <button type="button" class="tautan" data-bk="unduh-format">Unduh format Excel</button></li><li>Pastikan urutan kolomnya seperti ini:<div class="bk-gulir"><table class="bk-kolom"><thead><tr>${['Nama', 'Kelas', 'Rata-rata rapor', 'Pilihan 1', 'Pilihan 2'].map(t => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody><tr><td>Siswa 01</td><td>XII-1</td><td>91,4</td><td>Psikologi Unpad</td><td>Agribisnis Unsil</td></tr></tbody></table></div></li><li>Blok kolomnya, salin, lalu tempel di kotak ini.</li></ol><div class="bidang"><label for="bk-tempel">Tempel di sini</label><textarea id="bk-tempel" class="isian" rows="6" data-bkt spellcheck="false">${e(U.tempel)}</textarea></div><div id="bk-baca" aria-live="polite">${hasilBaca()}</div>${tutup}${kosongan ? ajakContoh() : ''}`);
}
const ajakContoh = () => '<p class="bk-ajak">Mau lihat hasilnya dulu? <button type="button" class="tautan" data-bk="contoh">Coba dengan data contoh</button></p>';
function hasilBaca() {
  const a = U.baca; if (!a) return ''; if (!a.length) return `<p class="pesan salah">${ik('awas')}<span>Belum ada nama siswa yang terbaca. Pastikan kolom pertama berisi nama.</span></p>`;
  const M = a.flatMap((x, y) => [...(x.raporAneh ? [[2, `${e(x.siswa.nama)}: rata-rata rapornya tidak terbaca, jadi dikosongkan.`]] : []), ...x.C.flatMap((c, i) => !x.asli[i] ? [] : !c ? [[2, `${e(x.siswa.nama)}: <strong>${e(x.asli[i])}</strong> tidak ketemu. Tulis nama prodi dan kampusnya, atau pilih nanti lewat tombol Ubah.`]] : c.pasti ? [] : [[1, `${e(x.siswa.nama)}: <strong>${e(x.asli[i])}</strong> dibaca sebagai ${e(tulisProdi(c.p))}. Ubah nanti kalau bukan ini.`]])]).sort((x, y) => y[0] - x[0]);
  return `<p class="pesan ok">${ik('centang')}<span>${H.ribu(a.length)} siswa terbaca${M.length ? `, ${H.ribu(M.length)} hal perlu dicek` : ' dan semua prodinya ketemu'}.</span></p>${M.length ? `<ul class="bk-cek">${M.slice(0, 30).map(m => `<li>${m[1]}</li>`).join('')}</ul>${M.length > 30 ? `<p class="redup">dan ${H.ribu(M.length - 30)} lainnya.</p>` : ''}` : ''}<button type="button" class="cta" data-bk="masukkan">Masukkan ${H.ribu(a.length)} siswa</button>`;
}
function temuan() {
  if (!B.siswa.length) return ''; const t = [], prov = B.sekolah.prov, k = (j, judul, isi) => { const a = X.punya(j); if (a.length) t.push([judul(H.ribu(a.length)), isi(a), j]); }, n = U.luas ? 99 : 4;
  if (!prov) t.push(['Provinsi sekolah belum diisi', 'Isi dulu supaya aturan provinsi bisa dicek.', '']);
  X.rebutan.slice(0, n).forEach(r => t.push([`${H.ribu(r.siswa.length)} siswa memilih ${e(r.p.nama)}, ${e(r.p.singkatPtn)}`, `${r.siswa.slice(0, 6).map(b => e(b.s.nama) + (b.n === null ? '' : ` (${H.fmt(b.n, 1)})`)).join(', ')}${r.siswa.length > 6 ? `, dan ${H.ribu(r.siswa.length - 6)} siswa lain` : ''}. ${r.c ? `${H.ribu(r.c.kursi)} kursi untuk ${H.ribu(r.c.minat)} pendaftar dari seluruh Indonesia.` : ''}`, 'p:' + r.p.id]));
  if (X.rebutan.length > n) t.push([`${H.ribu(X.rebutan.length - n)} prodi lain juga dipilih lebih dari satu siswa`, '<button type="button" class="tautan" data-bk="luas">Tampilkan semua</button>', '']);
  k('aturan', x => `${x} siswa belum memenuhi aturan provinsi`, a => `${sebut(a)}. Kalau memilih dua prodi, salah satunya harus di ${e(prov)}.`);
  k('kuota', x => `${x} siswa di luar perkiraan kuota`, a => `${sebut(a)}. Dihitung dari urutan rapor di daftar ini, dengan perkiraan kuota ${H.ribu(X.K.jumlah)} siswa.`);
  k('berani', x => `${x} siswa belum punya cadangan`, a => `${sebut(a)}. Semua pilihannya tergolong Berani.`);
  k('cari', x => `${x} siswa pilihannya belum ketemu`, a => `${sebut(a)}. Tekan Ubah, lalu pilih prodinya dari daftar.`);
  k('kosong', x => `${x} siswa belum memilih prodi`, a => `${sebut(a)}.`);
  return `<section class="panel-biru bk-temuan"><h2>Yang perlu dibicarakan</h2>${t.length ? `<ul>${t.map(([a, b, j]) => `<li><div><strong>${a}</strong><p>${b}</p></div>${j ? `<button type="button" data-bk="lihat" data-v="${e(j)}" aria-label="Lihat siswanya: ${a}">Lihat</button>` : ''}</li>`).join('')}</ul>` : '<p>Belum ada. Semua pilihan memenuhi aturan provinsi, tidak ada yang rebutan, dan semua siswa punya cadangan.</p>'}</section>`;
}
const satuPilihan = (b, i) => { const n = b.N[i]; return `<div class="bk-pil"><small>Pilihan ${i + 1}</small>${n ? `<a href="/ptn/${n.p.id}/"><strong>${e(n.p.nama)}</strong></a><span>${e(n.p.namaPtn)}${n.p.jenjang === 'S1' ? '' : ', ' + e(n.p.jenjang)}</span><span class="bk-nilai">${n.c ? `<b>${H.persenKursi(n.c.rasio)}</b> <span class="pil lp-pil${n.t}">${H.GOLONGAN[n.t]}</span>` : '<span class="pil nol">peminat belum ada datanya</span>'}</span>` : b.s.teks[i] ? `<strong class="bk-tak">${e(b.s.teks[i])}</strong><span>Belum ketemu di data</span>` : '<span class="redup">Belum diisi</span>'}</div>`; };
function saring() {
  const v = U.lihat, a = X.baris.filter(b => (!U.kelas || b.s.kelas === U.kelas) && (!v || (v === 'perlu' ? b.c.length : v.startsWith('p:') ? b.s.pilih.includes(v.slice(2)) : b.c.some(c => c[0] === v))));
  const nm = (x, y) => x.s.nama.localeCompare(y.s.nama, 'id', { numeric: true }); return a.sort(U.urut === 'nama' ? nm : U.urut === 'kelas' ? (x, y) => x.s.kelas.localeCompare(y.s.kelas, 'id', { numeric: true }) || nm(x, y) : (x, y) => (y.n ?? -1) - (x.n ?? -1) || nm(x, y));
}
function daftar() {
  if (!B.siswa.length) return ''; const a = saring(), p = U.lihat.startsWith('p:') && C.D.perId[U.lihat.slice(2)], K = daftarKelas();
  const L = [['', 'Semua siswa'], ['perlu', 'Yang perlu dibicarakan'], ...Object.entries(JENIS).filter(([k]) => X.punya(k).length || U.lihat === k).map(([k, x]) => [k, x[1]]), ...(p ? [[U.lihat, `${p.nama}, ${p.singkatPtn}`]] : [])];
  return kartu(`<div class="kepala-kartu"><h2 tabindex="-1" id="bk-judul">Daftar siswa</h2><p class="redup" aria-live="polite">${a.length === B.siswa.length ? `${H.ribu(a.length)} siswa` : `${H.ribu(a.length)} dari ${H.ribu(B.siswa.length)} siswa`}</p></div><div class="bk-saring"><div class="bidang"><label for="bk-lihat">Tampilkan</label><select id="bk-lihat" class="isian" data-bku="lihat">${opsi(L, U.lihat)}</select></div>${K.length > 1 ? `<div class="bidang"><label for="bk-kelas2">Kelas</label><select id="bk-kelas2" class="isian" data-bku="kelas">${opsi([['', 'Semua kelas'], ...K.map(k => [k, k])], U.kelas)}</select></div>` : ''}<div class="bidang"><label for="bk-urut">Urutkan</label><select id="bk-urut" class="isian" data-bku="urut">${opsi([['rapor', 'Rapor tertinggi'], ['nama', 'Nama'], ['kelas', 'Kelas']], U.urut)}</select></div></div>
${a.length ? `<ol class="bk-daftar">${a.slice(0, U.n).map(b => `<li><div class="bk-siapa"><strong>${e(b.s.nama)}</strong><span>${[b.s.kelas && e(b.s.kelas), b.n === null ? 'Rapor belum diisi' : `Rapor ${H.fmt(b.n, 2)}, urutan ${H.ribu(b.pos)}`].filter(Boolean).join('. ')}</span></div>${satuPilihan(b, 0)}${satuPilihan(b, 1)}<div class="bk-cat">${b.c.length ? `<ul>${b.c.map(([k, t]) => `<li class="pil ${JENIS[k][0]}">${e(t)}</li>`).join('')}</ul>` : ''}${B.contoh ? '' : `<div class="bk-aksi"><button type="button" class="tombol kecil" data-bk="ubah" data-i="${b.i}" aria-label="Ubah ${e(b.s.nama)}">${ik('ubah')} Ubah</button><button type="button" class="tombol-ikon" data-bk="hapus" data-i="${b.i}" aria-label="Hapus ${e(b.s.nama)}">${ik('hapus')}</button></div>`}</div></li>`).join('')}</ol>${a.length > U.n ? `<button type="button" class="tombol" data-bk="lagi">Tampilkan ${H.ribu(Math.min(100, a.length - U.n))} siswa lagi</button>` : ''}` : '<p class="redup">Tidak ada siswa di pilihan ini.</p>'}
<div class="bk-tombol bk-bawah"><button type="button" class="tombol" data-bk="unduh">${ik('unduh')} Unduh Excel</button><button type="button" class="tombol" data-bk="cetak">${ik('cetak')} Cetak daftar</button>${B.contoh ? '' : `<button type="button" class="tombol bahaya" data-bk="kosongkan">${ik('hapus')} Hapus semua data</button>`}</div><p class="kaki-data">Peluang adalah kursi dibagi peminat, sama untuk semua pendaftar. Label Berani, Sepadan, dan Lebih longgar di sini hanya melihat persaingan prodinya. <a href="/metode/#label">Arti label</a></p>`);
}
const BAGIAN = { atas, form, temuan, daftar };
function lukis(...nama) { X = periksa(C.D, B); (nama.length ? nama : Object.keys(BAGIAN)).forEach(n => { const el = $('#bk-' + n, akar); if (el) C.pasang(el, BAGIAN[n]()); }); }
const fokus = s => $(s, akar)?.focus(), keAtas = s => $(s, akar)?.scrollIntoView({ block: 'start', behavior: C.tenang ? 'auto' : 'smooth' });
function unduh(blob, nama) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nama; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); }
const LEBAR = [26, 10, 16, 46, 46, 18, 15, 18, 15, 54];
function yakin(b, teks) { if (b.dataset.yakin === '1') return true; b.dataset.yakin = '1'; const t = b.innerHTML; b.classList.add('yakin'); b.innerHTML = teks; setTimeout(() => { if (b.isConnected) { b.dataset.yakin = ''; b.classList.remove('yakin'); b.innerHTML = t; } }, 4000); return false; }
const bukaForm = f => { U.form = f; U.ubah = null; U.galat = {}; if (U.isi.nama === undefined || f === 'satu') U.isi = siswaBaru({ kelas: U.isi.kelas }); lukis('form'); fokus(f === 'satu' ? '#bk-nama' : '#bk-tempel'); };

/* ---------- tombol ---------- */
const TOMBOL = {
  akre(b) { B.sekolah.akre = B.sekolah.akre === b.dataset.v ? '' : b.dataset.v; simpan(); akar.querySelectorAll('[data-bk=akre]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === B.sekolah.akre)); sekolahBerubah(); },
  'buka-sekolah'() { U.sekolah = !U.sekolah; lukis('atas'); fokus(U.sekolah ? '#bk-prov' : '[data-bk=buka-sekolah]'); }, 'tutup-sekolah'() { U.sekolah = false; lukis('atas'); fokus('[data-bk=buka-sekolah]'); },
  'buka-satu'() { bukaForm('satu'); }, 'buka-tempel'() { bukaForm('tempel'); }, 'tutup-form'() { U.form = null; U.ubah = null; U.isi = siswaBaru({ kelas: U.isi.kelas }); U.galat = {}; lukis('form'); fokus('[data-bk=buka-satu]'); },
  contoh() { B = contoh(); U = awal(); lukis(); scrollTo(0, 0); fokus('[data-bk=kosongkan]'); C.roti('Data contoh sudah ditampilkan.'); },
  kosongkan(b) { if (!B.contoh && !yakin(b, 'Tekan sekali lagi untuk menghapus')) return; const c = B.contoh; B = c ? muat() : kosong(); U = awal(); simpan(); lukis(); scrollTo(0, 0); $('h1')?.focus({ preventScroll: true }); C.roti(c ? 'Contoh dihapus. Silakan mulai isi.' : 'Semua data siswa sudah dihapus dari perangkat ini.'); },
  luas() { U.luas = true; lukis('temuan'); fokus('.bk-temuan button'); },
  lihat(b) { U.lihat = b.dataset.v; U.kelas = ''; U.n = 40; lukis('daftar'); keAtas('#bk-daftar'); $('#bk-judul', akar)?.focus({ preventScroll: true }); },
  lagi() { const n = U.n; U.n += 100; lukis('daftar'); akar.querySelectorAll('.bk-daftar > li')[n]?.querySelector('a, button')?.focus({ preventScroll: true }); },
  ubah(b) { const s = B.siswa[b.dataset.i]; if (!s) return; U.form = 'satu'; U.ubah = +b.dataset.i; U.isi = siswaBaru(s); U.galat = {}; lukis('form'); keAtas('#bk-form'); $('#bk-nama', akar)?.focus({ preventScroll: true }); },
  hapus(b) { const i = +b.dataset.i, s = B.siswa[i]; if (!s || !yakin(b, 'Yakin?')) return; B.siswa.splice(i, 1); if (U.ubah !== null) { U.ubah = null; U.form = null; U.isi = siswaBaru({}); } simpan(); lukis(); C.roti(`${s.nama} dihapus dari daftar.`); fokus('#bk-judul'); },
  masukkan() { if (!U.baca?.length) return; const g = gabung(B.siswa, U.baca.map(x => x.siswa)); B.siswa = g.siswa; simpan(); U = { ...awal(), sekolah: !B.sekolah.prov }; lukis(); scrollTo(0, 0); $('h1')?.focus({ preventScroll: true }); C.roti(`${H.ribu(g.tambah)} siswa ditambahkan${g.ganti ? `, ${H.ribu(g.ganti)} diperbarui` : ''}.`); },
  'unduh-format'() { unduh(xlsx([['Nama', 'Kelas', 'Rata-rata rapor', 'Pilihan 1', 'Pilihan 2'], ['Siswa 01 (contoh, hapus baris ini)', 'XII-1', 91.4, 'Psikologi Unpad', 'Agribisnis Unsil']], LEBAR.slice(0, 5)), 'format-pilihan-snbp.xlsx'); C.roti('Format Excel tersimpan di perangkatmu.'); },
  unduh() { unduh(xlsx(tabelUnduh({ ...X, baris: saring() }), LEBAR), `pilihan-snbp-${SITUS.tahun}.xlsx`); C.roti('Daftar tersimpan sebagai berkas Excel.'); },
  cetak() { const n = U.n; U.n = MAKS; lukis('daftar'); print(); U.n = n; lukis('daftar'); }
};
function sekolahBerubah() { X = periksa(C.D, B); const k = $('#bk-kuota', akar); if (k) k.innerHTML = kotakKuota(X.K); clearTimeout(tHitung); tHitung = setTimeout(() => lukis('temuan', 'daftar'), 120); }

/* ---------- kolom cari prodi ---------- */
let aktif = -1;
function saran(inp) {
  const i = +inp.dataset.bkp, ul = $('#bk-s' + i, akar), q = inp.value.trim(), pv = B.sekolah.prov; aktif = -1; inp.removeAttribute('aria-activedescendant'); if (q.length < 2) { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); return; }
  const c = cocokkan(C.D, q, pv), a = H.cari(C.D, q, 30), u = [...new Set([...(c ? [c.p] : []), ...a.filter(p => H.seprovinsi(p, pv)), ...a])].slice(0, 14);
  if (!u.length) { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); tandai('p' + i, 'Tidak ketemu. Coba kata yang lebih pendek.'); return; }      // daftar kosong tidak boleh menutupi tombol
  ul.innerHTML = u.map((p, n) => { const k = H.peluang(p); return `<li role="option" id="bk-o${i}-${n}" aria-selected="false" data-bko="${e(p.id)}">${e(p.nama)} (${e(p.jenjang)})<span>${e(p.namaPtn)}, ${e(p.prov)}${k ? `, peluang rata-rata ${H.persenKursi(k.rasio)}` : ''}</span></li>`; }).join(''); ul.hidden = false; inp.setAttribute('aria-expanded', 'true');
}
const tutupSaran = () => akar?.querySelectorAll('.saran').forEach(u => { u.hidden = true; $(`[aria-controls="${u.id}"]`, akar)?.setAttribute('aria-expanded', 'false'); });
function ambil(ul, id) { const i = +ul.id.slice(4), p = C.D.perId[id], inp = $('#bk-p' + i, akar); if (!p) return; U.isi.pilih[i] = id; U.isi.teks[i] = ''; inp.value = tulisProdi(p); tandai('p' + i, ''); tutupSaran(); inp.focus(); }
function tandai(k, t) { const id = /^p\d$/.test(k) ? k.slice(1) : k, g = $('#bk-g' + id, akar), el = $('#bk-' + k, akar); U.galat[k] = t; if (g) { g.textContent = t; g.hidden = !t; } if (el) t ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid'); return !t; }
function kirim() {
  const o = U.isi; tutupSaran(); [0, 1].forEach(i => { if (!o.pilih[i] && o.teks[i]) { const c = cocokkan(C.D, o.teks[i], B.sekolah.prov); if (c?.pasti) { o.pilih[i] = c.p.id; o.teks[i] = ''; } } });
  const s = siswaBaru(o), kembar = B.siswa.findIndex(x => kunci(x) === kunci(s)), ok = [tandai('nama', !s.nama ? 'Tulis nama atau inisialnya' : kembar >= 0 && kembar !== U.ubah ? 'Sudah ada siswa dengan nama dan kelas ini' : ''), tandai('rapor', s.rapor && H.angka(s.rapor) === null ? 'Isi 0 sampai 100, contoh 88,5' : ''), ...[0, 1].map(i => tandai('p' + i, s.teks[i] ? 'Pilih prodinya dari daftar yang muncul' : ''))];
  if (ok.includes(false)) { $('[data-bk-form] [aria-invalid=true]', akar)?.focus(); return; }
  if (!s.pilih[0] && s.pilih[1]) s.pilih = [s.pilih[1], ''];
  const ubah = U.ubah !== null; if (ubah) B.siswa[U.ubah] = s; else B.siswa.push(s); simpan(); U.isi = siswaBaru({ kelas: s.kelas }); U.ubah = null; U.form = ubah ? null : 'satu'; if (B.siswa.length === 1 && !ubah && !B.sekolah.prov) U.sekolah = true; lukis();
  C.roti(ubah ? `Data ${s.nama} diperbarui.` : `${s.nama} masuk ke daftar.`); fokus(ubah ? '#bk-judul' : '#bk-nama');
}

/* ---------- pendengar, dipasang sekali ---------- */
const milik = t => akar && akar.isConnected && akar.contains(t);
document.addEventListener('click', ev => { if (!milik(ev.target)) return; const o = ev.target.closest('[data-bko]'); if (o) return ambil(o.parentElement, o.dataset.bko); const b = ev.target.closest('[data-bk]'); if (b) return TOMBOL[b.dataset.bk]?.(b); if (!ev.target.closest('.cari-prodi')) tutupSaran(); });
document.addEventListener('submit', ev => { if (milik(ev.target) && 'bkForm' in ev.target.dataset) { ev.preventDefault(); kirim(); } });
document.addEventListener('input', ev => {
  const el = ev.target, d = el.dataset; if (!milik(el)) return;
  if (d.bki) { U.isi[d.bki] = el.value; if (U.galat[d.bki]) tandai(d.bki, ''); }
  else if (d.bkp) { U.isi.pilih[d.bkp] = ''; U.isi.teks[d.bkp] = el.value.trim(); if (U.galat['p' + d.bkp]) tandai('p' + d.bkp, ''); saran(el); }
  else if (d.bks === 'siswa') { B.sekolah.siswa = potong(el.value, 5); simpan(); sekolahBerubah(); }
  else if ('bkt' in d) { U.tempel = el.value.slice(0, 400000); clearTimeout(tHitung); tHitung = setTimeout(() => { U.baca = U.tempel.trim() ? bacaTempel(C.D, U.tempel, B.sekolah.prov) : null; const w = $('#bk-baca', akar); if (w) w.innerHTML = hasilBaca(); }, 180); }
});
document.addEventListener('change', ev => {
  const el = ev.target, d = el.dataset; if (!milik(el)) return;
  if (d.bks === 'prov') { B.sekolah.prov = el.value; simpan(); sekolahBerubah(); } else if (d.bks === 'erapor') { B.sekolah.erapor = el.checked; simpan(); sekolahBerubah(); }
  else if (d.bku) { U[d.bku] = el.value; U.n = 40; lukis('daftar'); fokus('#' + el.id); }
});
document.addEventListener('keydown', ev => {
  const el = ev.target; if (!milik(el)) return; if (ev.key === 'Escape') return tutupSaran(); if (!el.dataset.bkp) return; const ul = $('#bk-s' + el.dataset.bkp, akar), o = [...ul.querySelectorAll('[role=option]')]; if (ul.hidden || !o.length) return;
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); aktif = (aktif + (ev.key === 'ArrowDown' ? 1 : -1) + o.length) % o.length; o.forEach((x, i) => x.setAttribute('aria-selected', i === aktif)); o[aktif].scrollIntoView({ block: 'nearest' }); el.setAttribute('aria-activedescendant', o[aktif].id); }
  else if (ev.key === 'Enter') { ev.preventDefault(); ambil(ul, o[Math.max(0, aktif)].dataset.bko); }
});
document.addEventListener('mousedown', ev => { if (milik(ev.target) && ev.target.closest('.saran')) ev.preventDefault(); });
document.addEventListener('focusout', ev => { if (milik(ev.target) && ev.target.dataset.bkp) { const k = ev.target.closest('.cari-prodi'); setTimeout(() => { if (!k.contains(document.activeElement)) { const u = $('.saran', k); if (u) u.hidden = true; ev.target.setAttribute('aria-expanded', 'false'); } }, 120); } });

const muat = () => { try { return bersih(JSON.parse(localStorage.getItem(SIMPAN))); } catch (x) { return kosong(); } };
/** Dipanggil app.js setiap kali halaman Mode Guru BK dibuka. */
export function mulai(ctx) { C = ctx; akar = $('[data-guru]', ctx.isi); if (!akar) return; if (!B.contoh) B = muat(); U = awal(); akar.innerHTML = ['atas', 'form', 'temuan', 'daftar'].map(n => `<div id="bk-${n}"></div>`).join(''); lukis(); if (!bisaSimpan) C.roti('Peramban ini tidak mengizinkan penyimpanan.'); }
