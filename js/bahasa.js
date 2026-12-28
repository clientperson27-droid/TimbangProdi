/* bahasa.js — bahasa Inggris dan mode terang gelap untuk situs publik.
   Halaman tetap dicetak dalam bahasa Indonesia, itu yang dibaca Google. Kalau pengunjung menekan bendera Inggris,
   tulisan di layar diganti memakai i18next dan js/kamus-en.js. Pengunjung bahasa Indonesia tidak ikut mengunduh keduanya. */
const akar = document.documentElement, simpan = (k, v) => { try { localStorage.setItem(k, v); } catch (x) { } }, baca = k => { try { return localStorage.getItem(k); } catch (x) { return null; } };
const tenang = matchMedia('(prefers-reduced-motion: reduce)'), gelapAlat = matchMedia('(prefers-color-scheme: dark)');

/* ---------- penerjemah ---------- */
let I = null, POLA = [], MAPEL = {}, PROV = {}, aktif = false, pengamat = null; const INGAT = new Map();
const BULAN = { Januari: 'January', Februari: 'February', Maret: 'March', Mei: 'May', Juni: 'June', Juli: 'July', Agustus: 'August', Oktober: 'October', Desember: 'December' };
const SAMBUNG = { ' dan/atau ': ' and/or ', ' dan/': ' and/', ' dan ': ' and ', ' atau ': ' or ', ', ': ', ', '/': '/' };
const polos = s => String(s).replace(/\u200b/g, '').replace(/\s+/g, ' ').trim(), lolos = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), punya = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
/** 1.762 → 1,762 dan 37,2% → 37.2% */
const angka = s => s.replace(/\d{1,3}(?:\.\d{3})+(?![\d.])|\d+,\d+/g, x => x.includes(',') ? x.replace(',', '.') : x.replace(/\./g, ','));
const tanggal = s => s.replace(/[A-Z][a-z]+/g, b => BULAN[b] || b).replace(/ sampai /g, ' to '), bentukTanggal = /^\d{1,2}(?: [A-Z][a-z]+)?(?: \d{4})?(?: sampai \d{1,2} [A-Z][a-z]+(?: \d{4})?)?$/;
/** Nama mapel dan kelompok prodi, termasuk gabungan seperti "Biologi dan/atau Kimia". */
function mapel(s) {
  if (punya(MAPEL, s)) return MAPEL[s]; const b = s.split(/( dan\/atau | dan\/|\/| dan | atau |, )/); if (b.length < 2) return s;
  return b.every((x, i) => i % 2 || punya(MAPEL, x)) ? b.map((x, i) => i % 2 ? SAMBUNG[x] : MAPEL[x]).join('') : s;
}
function siapkan(K) {
  const jenis = { n: '\\d[\\d.,]*', p: '(?:' + ['Aceh', 'Bali', 'Banten', 'Bengkulu', 'Gorontalo', 'Jambi', 'Lampung', 'Maluku', 'Papua', 'Riau', ...Object.keys(PROV)].sort((a, b) => b.length - a.length).join('|') + ')', d: '[SD]\\d(?: Terapan)?', t: '\\d{1,2} [A-Z][a-z]+(?: \\d{4})?', j: '(?:akademik|vokasi|ptkin)', c: '(?:sangat ketat|ketat|sedang|longgar)', h: '(?:dan|tetapi)', r: '(?:di atas|di bawah|setara)' };
  POLA = Object.keys(K).filter(k => k.includes('{')).map(k => {
    const nama = [], b = k.split(/\{(\w+)\}/); let pola = ''; b.forEach((x, i) => { if (i % 2) { nama.push(x); pola += `(${jenis[x[0]] || '.+?'})`; } else pola += lolos(x); });
    return { k, nama, awal: b[0], berat: b.filter((x, i) => !(i % 2)).join('').length + nama.filter(x => jenis[x[0]]).length * 2, re: new RegExp('^' + pola + '$') };
  }).sort((a, b) => b.berat - a.berat);
}
function nilai(jenis, v, dalam) {
  if (jenis === 'n') return angka(v); if (jenis === 'p') return PROV[v] || v; if (jenis === 't') return tanggal(v); if (jenis === 'm' || jenis === 'k') return mapel(v);
  return dalam > 2 ? angka(v) : cari(v, dalam + 1);
}
const satu = s => s.replace(/(^|[^\d.,])1 (program|seat|applicant|student|universit|campus|point)(s|ies|es)\b/g, (x, a, b, c) => `${a}1 ${b}${c === 'ies' ? 'y' : ''}`).replace(/(^|[^\d.,])1 alumni\b/g, '$11 alumnus');
function cari(s, dalam = 0) {
  if (I.exists(s)) return I.t(s); if (punya(PROV, s)) return PROV[s]; if (bentukTanggal.test(s)) return tanggal(s);
  for (const p of POLA) { if (p.awal && !s.startsWith(p.awal)) continue; const m = p.re.exec(s); if (m) return satu(I.t(p.k, Object.fromEntries(p.nama.map((n, i) => [n, nilai(n[0], m[i + 1], dalam)])))); }
  return angka(s);
}
/** Kalimat Indonesia → Inggris. Yang tidak ada di kamus dikembalikan apa adanya. */
export function T(s) { if (!aktif) return s; const p = polos(s); if (!/[A-Za-z\d]/.test(p)) return s; let r = INGAT.get(p); if (r === undefined) { r = cari(p); if (INGAT.size > 6000) INGAT.clear(); INGAT.set(p, r); } return r; }

/* ---------- mengganti tulisan di layar ---------- */
const asliTeks = new WeakMap(), asliSifat = new WeakMap(), SIFAT = ['aria-label', 'placeholder', 'title', 'data-l'], DILEWATI = 'script, style, textarea, [translate=no]', KONTEKS = '[data-mapel], .m-map, .tabel-mapel, [data-kel]';
function terjemahkan(s, el) {
  if (el.tagName === 'TITLE') return s.split(' | ').map(T).join(' | ');
  const p = polos(s); if (el.closest(KONTEKS)) { const m = mapel(p); if (m !== p) return m; } return T(p);
}
function teks(n) {
  const el = n.parentElement, v = n.nodeValue; if (!el || !v.trim() || el.closest(DILEWATI)) return;
  let a = asliTeks.get(n); if (!a || a.kini !== v) asliTeks.set(n, a = { id: v, kini: v });
  if (aktif && el.tagName === 'OPTION' && !el.hasAttribute('value')) el.setAttribute('value', polos(a.id));          // nilai pilihan tetap Indonesia
  let b = a.id; if (aktif) { const t = terjemahkan(a.id, el); if (t !== polos(a.id)) b = (/^\s/.test(a.id) ? ' ' : '') + t + (/\s$/.test(a.id) ? ' ' : ''); }
  a.kini = b; if (b !== v) n.nodeValue = b;
}
function sifat(el, k) {
  if (!el.hasAttribute(k) || el.closest(DILEWATI)) return; const v = el.getAttribute(k);
  if (k === 'data-l') { aktif ? el.setAttribute('data-le', T(v)) : el.removeAttribute('data-le'); return; }                // data-l dipakai css, jadi tidak diubah
  let o = asliSifat.get(el); if (!o) asliSifat.set(el, o = {}); if (!o[k] || o[k].kini !== v) o[k] = { id: v, kini: v };
  const b = aktif ? T(o[k].id) : o[k].id; o[k].kini = b; if (b !== v) el.setAttribute(k, b);
}
function telusuri(x) {
  if (x.nodeType === 3) return teks(x); if (x.nodeType !== 1) return;
  const w = document.createTreeWalker(x, NodeFilter.SHOW_TEXT), n = []; while (w.nextNode()) n.push(w.currentNode); n.forEach(teks);
  for (const k of SIFAT) { sifat(x, k); x.querySelectorAll(`[${k}]`).forEach(e => sifat(e, k)); }
}
const amati = () => { pengamat = pengamat || new MutationObserver(r => { for (const m of r) { if (m.type === 'childList') m.addedNodes.forEach(x => x.isConnected && telusuri(x)); else if (m.type === 'characterData') teks(m.target); else sifat(m.target, m.attributeName); } }); pengamat.observe(akar, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: SIFAT }); };

async function muatInggris() {
  if (I) return; const [K] = await Promise.all([import('./kamus-en.js'), import('./i18next.js')]); MAPEL = K.MAPEL; PROV = K.PROV;
  const i = globalThis.i18next.createInstance(); await i.init({ lng: 'en', fallbackLng: false, keySeparator: false, nsSeparator: false, contextSeparator: '\u0001', pluralSeparator: '\u0002', interpolation: { prefix: '{', suffix: '}', escapeValue: false }, resources: { en: { translation: K.KAMUS } } }); siapkan(K.KAMUS); I = i;
}
const tandai = l => document.querySelectorAll('[data-aksi=bahasa]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.nilai === l)));
export const bahasaKini = () => aktif ? 'en' : 'id';
/** Hasilnya false kalau kamusnya belum bisa dimuat. */
export async function gantiBahasa(l, o = {}) {
  if (l === bahasaKini()) { akar.classList.remove('tunggu'); return true; }
  if (l === 'en') { try { await muatInggris(); } catch (x) { akar.lang = 'id'; akar.classList.remove('tunggu'); tandai('id'); return false; } }
  aktif = l === 'en'; akar.lang = l; if (!o.diam) simpan('tp-bahasa', l); tandai(l);
  if (pengamat) { pengamat.disconnect(); } telusuri(akar); if (aktif) amati(); akar.classList.remove('tunggu');
  const isi = document.getElementById('isi'); if (!o.diam && isi && !tenang.matches) isi.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' }); return true;
}

/* ---------- mode terang dan gelap ---------- */
function pasangMode(m) {
  akar.dataset.tema = m; const b = document.getElementById('mode'), t = document.querySelector('meta[name=theme-color]'); if (t) t.content = m === 'gelap' ? '#040C18' : '#0A5DA3';
  if (b) b.setAttribute('aria-label', aktif ? T(m === 'gelap' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap') : m === 'gelap' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap');
}
/** Warna baru menyebar dari tombolnya. Peramban lama dan pengguna "kurangi gerak" langsung berganti. */
export function gantiMode(b) {
  const m = akar.dataset.tema === 'gelap' ? 'terang' : 'gelap'; simpan('tp-mode', m); if (!document.startViewTransition || tenang.matches) return pasangMode(m);
  const r = b.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, jari = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => pasangMode(m)).ready.then(() => akar.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${jari}px at ${x}px ${y}px)`] }, { duration: 440, easing: 'cubic-bezier(.4,0,.2,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => { });
}
export function mulaiRagam() {
  pasangMode(akar.dataset.tema === 'gelap' ? 'gelap' : 'terang'); gelapAlat.addEventListener?.('change', () => { if (!baca('tp-mode')) pasangMode(gelapAlat.matches ? 'gelap' : 'terang'); });          // selama belum memilih sendiri, ikut setelan HP
  if (baca('tp-bahasa') === 'en') gantiBahasa('en', { diam: true }); else akar.classList.remove('tunggu');
}
