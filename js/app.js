/* app.js — menghidupkan halaman statis: pindah halaman tanpa memuat ulang, hitung saat mengetik.
   Pengunjung tidak pernah menunggu Apps Script: semua data ada di data/prodi.json pada situs yang sama. */
import * as H from './hitung.js';
import * as T from './tampilan.js';
import { posisiTimbangan } from './seni.js';
import { SITUS } from './situs.js';
import { gantiBahasa, gantiMode, mulaiRagam } from './bahasa.js';

if (self !== top) { try { top.location = self.location.href; } catch (x) { document.documentElement.hidden = true; } }
const AKAR = new URL('../', import.meta.url).pathname, CFG = window.APP_CONFIG || {}, GAS = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$|^http:\/\/localhost:\d+\//.test(CFG.GAS_URL || '') ? CFG.GAS_URL : '';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const isi = $('#isi'), tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
let D = H.indeks({ ptn: [], prodi: [] }), kini = '', L = {}, S = muat();
const siap = fetch(AKAR + 'data/prodi.json').then(r => r.json()).then(J => { D = H.indeks(J); return true; }).catch(() => false);

/* ---------- isian siswa: hanya di perangkat ini ---------- */
function bersih(o) {                                    // data tersimpan tidak dipercaya begitu saja
  const k = H.kosong(), t = (v, n) => String(v ?? '').slice(0, n); if (!o || o.v !== 1) return k;
  k.cara = o.cara === 'mapel' ? 'mapel' : 'cepat'; k.sem = k.sem.map((_, i) => t(o.sem?.[i], 6)); k.semAktif = [0, 1, 2, 3, 4].includes(+o.semAktif) ? +o.semAktif : 0; k.tab = +o.tab === 1 ? 1 : 0;
  if (Array.isArray(o.mapel) && o.mapel.length) k.mapel = o.mapel.slice(0, 20).map(m => ({ nama: t(m.nama, 60), nilai: [0, 1, 2, 3, 4].map(i => t(m.nilai?.[i], 6)), dukung: !!m.dukung }));
  const s = o.sekolah || {}; k.sekolah = { prov: T.PROVINSI.includes(s.prov) ? s.prov : '', akre: H.KUOTA[s.akre] ? s.akre : '', erapor: !!s.erapor, siswa: t(s.siswa, 5), rank: t(s.rank, 5) };
  k.pilih = [0, 1].map(i => /^[a-z0-9-]+\/[a-z0-9-]+$/.test(o.pilih?.[i] || '') ? o.pilih[i] : ''); k.alumni = [0, 1].map(i => (Array.isArray(o.alumni?.[i]) ? o.alumni[i] : []).slice(0, 15).map(a => ({ th: t(a.th, 4), nilai: t(a.nilai, 6), jenis: a.jenis === 'rumpun' ? 'rumpun' : 'sama' })));
  k.luar = [0, 1].map(i => o.luar?.[i] === true); k.punya = typeof o.punya === 'boolean' ? o.punya : k.alumni.some(a => a.length > 0);
  Object.keys(o.cek || {}).slice(0, 20).forEach(x => { if (/^[a-z0-9]{1,12}$/.test(x)) k.cek[x] = !!o.cek[x]; }); return k;
}
function muat() { for (const g of [sessionStorage, localStorage]) { try { const x = JSON.parse(g.getItem('tp')); if (x) return bersih(x); } catch (x) { } } return H.kosong(); }
let tSimpan; const ingat = () => { clearTimeout(tSimpan); tSimpan = setTimeout(() => { try { sessionStorage.setItem('tp', JSON.stringify(S)); if (localStorage.getItem('tp')) localStorage.setItem('tp', JSON.stringify(S)); } catch (x) { } }, 150); };
addEventListener('pagehide', () => { try { if (JSON.stringify(S) !== JSON.stringify(H.kosong())) sessionStorage.setItem('tp', JSON.stringify(S)); } catch (x) { } });
function setel(jalur, nilai) { const k = jalur.split('.'), z = k.pop(); let o = S; for (const x of k) { o = Object.prototype.hasOwnProperty.call(o, x) ? o[x] : null; if (!o) return; } if (['__proto__', 'constructor', 'prototype'].includes(z)) return; o[z] = nilai; ingat(); }

/* ---------- menggambar ---------- */
const pasang = (el, html) => { el.innerHTML = T.tautkan(html, AKAR); };
const jalurDari = u => { let p = u.pathname.startsWith(AKAR) ? '/' + u.pathname.slice(AKAR.length) : u.pathname; p = p.replace(/index\.html$/, ''); return p.endsWith('/') ? p : p + '/'; };
function gambar(jalur, o = {}) {
  const h = T.halaman(jalur, D, S, L); pasang(isi, h.isi); isi.className = h.kelas || ''; kini = jalur; document.title = h.judul.includes('TimbangProdi') ? h.judul : h.judul + ' | TimbangProdi';
  $$('#menu a').forEach(a => { const on = T.menuAktif(jalur, T.ikutAlumni(S)) === jalurDari(new URL(a.href)); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  tandaiJadwal(); if (!o.diam) validasiSemua(); if (jalur === '/guru-bk/') bukaGuru();
  return h;
}
/** Mode Guru BK dimuat terpisah, supaya siswa tidak ikut mengunduhnya. */
async function bukaGuru() { try { const G = await import('./guru.js'); await siap; if (kini === '/guru-bk/') G.mulai({ D, isi, pasang, roti, tenang }); } catch (x) { const g = $('[data-guru]', isi); if (g) g.textContent = 'Halaman ini belum bisa dibuka. Periksa koneksi, lalu muat ulang.'; } }
function gambarUlang(fokus) { gambar(kini); if (fokus) { const x = $(fokus, isi); x && x.focus(); } }
function segarkan(...nama) { $$('[data-wadah]', isi).forEach(w => { if (nama.length && !nama.includes(w.dataset.wadah)) return; const f = T.WADAH[w.dataset.wadah]; if (f) pasang(w, f(D, S, L)); }); }
/** Timbang Mapel: isian dan hasil digambar ulang, fokus dikembalikan ke tombol yang ditekan. */
const mL = () => T.isianMapel(L);          // halaman yang dibuka langsung belum lewat gambar()
const mapelBaru = fokus => siap.then(() => { segarkan('mapel-isian', 'mapel-hasil'); if (fokus) $(fokus, isi)?.focus(); });
const tabelPtn = () => siap.then(() => { if (D.petaPtn[L.ptn]) segarkan('tabel-ptn'); });          // menunggu data kalau diketik sebelum selesai dimuat
function tandaiJadwal() { const t = new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10); $$('[data-sampai]', isi).forEach(l => l.classList.toggle('lampau', l.dataset.sampai < t)); }
function miringkan(svg, dari, ke) {
  const set = a => { const p = posisiTimbangan(a); for (const b of ['palang', 'kiri', 'kanan']) $(`[data-bag=${b}]`, svg).setAttribute('transform', p[b]); };
  if (tenang || dari === ke) return set(ke); const t0 = performance.now(), n = 420;
  (function f(t) { const x = Math.min(1, (t - t0) / n), y = 1 - (1 - x) ** 3; if (!svg.isConnected) return; set(dari + (ke - dari) * y); if (x < 1) requestAnimationFrame(f); })(t0);
}
let tRoti; function roti(t) { let r = $('.roti'); if (!r) { r = document.createElement('p'); r.className = 'roti'; r.setAttribute('role', 'status'); document.body.append(r); } r.textContent = t; r.hidden = false; clearTimeout(tRoti); tRoti = setTimeout(() => { r.hidden = true; }, 3200); }

/* ---------- pindah halaman ---------- */
const butuhData = j => /^\/(mapel|ptn|prodi|alumni|hasil|cetak)\//.test(j);
async function pergi(url, o = {}) {
  const u = new URL(url, location.href), j = jalurDari(u); tutupMenu();
  if (butuhData(j) && !D.prodi.length && !await siap) { location.href = u.href; return; }
  if (j !== kini) { if (!j.startsWith('/ptn/')) L = { f: L.f, m: L.m }; else L = { f: L.f, m: L.m, qp: '', urut: '' }; }
  L.gas = !!GAS; L.p = namaLapor(u.searchParams.get('p'));
  if (!o.mundur) { history.replaceState({ y: scrollY }, ''); history.pushState({ y: 0 }, '', u.href); }
  const h = gambar(j); if (h.takAda && !o.mundur) { location.href = u.href; return; }
  scrollTo(0, o.y || 0); const t = u.hash ? document.getElementById(u.hash.slice(1)) : null; if (t) t.scrollIntoView(); else $('h1', isi)?.focus({ preventScroll: true });
  if (!tenang) isi.animate([{ opacity: .4 }, { opacity: 1 }], { duration: 130, easing: 'ease-out' });
}
const namaLapor = p => { if (!p) return ''; const x = D.perId[p], t = D.petaPtn[p]; return x ? `${x.nama}, ${x.namaPtn}` : t ? t.nama : ''; };
addEventListener('popstate', ev => { if (jalurDari(location) !== kini || !location.hash) pergi(location.href, { mundur: true, y: ev.state?.y || 0 }); });
history.scrollRestoration = 'manual';
const tutupMenu = () => { $('#menu').classList.remove('buka'); $('.buka-menu').setAttribute('aria-expanded', 'false'); };

/* ---------- pemeriksaan isian ---------- */
function periksa(el) {
  const j = el.dataset.isi || '', v = el.value.trim(); let g = '';
  if (el.inputMode === 'decimal' && v && H.angka(v) === null) g = 'Isi 0 sampai 100, contoh 88,5';
  if (el.inputMode === 'numeric' && v && H.bilangan(v, 5000) === null) g = 'Isi angka 1 sampai 5000';
  if (j) { const p = document.getElementById('g-' + el.id); if (p) { p.hidden = !g; p.textContent = g; } g ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid'); }
  return !g;
}
const validasiSemua = () => $$('input[data-isi][inputmode]', isi).forEach(el => el.value && el.inputMode !== 'text' && periksa(el));

/* ---------- pencarian prodi (combobox) ---------- */
let saranAktif = -1;
function bukaSaran(inp) {
  const ul = document.getElementById('saran-' + inp.dataset.cari), lain = S.pilih[1 - inp.dataset.cari], q = inp.value.trim(); saranAktif = -1; inp.removeAttribute('aria-activedescendant');
  if (q.length < 2) { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); return; }
  /* Provinsi sekolah didahulukan. Provinsi lain hanya muncul kalau dipilih, atau kalau di provinsi sekolah tidak ada. */
  const pv = S.sekolah.prov, dalam = pv ? H.cari(D, q, 12, p => p.id !== lain && H.seprovinsi(p, pv)) : [], luar = pv && dalam.length && !S.luar[inp.dataset.cari] ? [] : H.cari(D, q, pv && dalam.length ? 12 : 20, p => p.id !== lain && !H.seprovinsi(p, pv)), a = [...dalam, ...luar];
  const judul = i => !pv ? '' : i === 0 && dalam.length ? `<li class="kelompok" role="presentation">Di ${T.e(pv)}</li>` : i === dalam.length ? `<li class="kelompok" role="presentation">${dalam.length ? '' : `Tidak ada di ${T.e(pv)}. `}Di provinsi lain</li>` : '';
  ul.innerHTML = a.length ? a.map((p, i) => { const k = H.keketatan(p); return `${judul(i)}<li role="option" id="op${inp.dataset.cari}-${i}" aria-selected="false" data-aksi="pilih-saran" data-i="${inp.dataset.cari}" data-id="${T.e(p.id)}">${T.e(p.nama)} (${T.e(p.jenjang)})<span>${T.e(p.namaPtn)}, ${T.e(p.prov)}${p.contoh ? ', data contoh' : ''}${k.kursi === null ? '' : `, ${H.ribu(k.kursi)} kursi`}</span></li>`; }).join('') : '<li class="tak">Tidak ketemu. Coba kata yang lebih pendek.</li>';
  ul.hidden = false; inp.setAttribute('aria-expanded', 'true');
}
function gerakSaran(inp, d) { const o = $$('[role=option]', document.getElementById('saran-' + inp.dataset.cari)); if (!o.length) return; saranAktif = (saranAktif + d + o.length) % o.length; o.forEach((x, i) => x.setAttribute('aria-selected', i === saranAktif)); o[saranAktif].scrollIntoView({ block: 'nearest' }); inp.setAttribute('aria-activedescendant', o[saranAktif].id); }
/** Nilai alumni berlaku untuk satu prodi. Kalau prodinya diganti, nilai lama tidak boleh ikut dipakai. */
const lamaPilih = ['', ''];
function isiPilihan(i, id) { const lama = S.pilih[i] || lamaPilih[i], ganti = lama && lama !== id && S.alumni[i].some(a => a.nilai); if (ganti) S.alumni[i] = []; lamaPilih[i] = ''; S.pilih[i] = id; S.cek = {}; ingat(); return ganti; }
function pilihProdi(i, id) { if (isiPilihan(i, id)) roti('Prodinya berganti, jadi data alumninya dikosongkan.'); segarkan('terpilih-' + i, 'aturan'); $(`[data-aksi=ganti-prodi][data-i="${i}"]`, isi)?.focus(); }

/* ---------- aksi tombol ---------- */
const AKSI = {
  async bahasa(b) { if (!await gantiBahasa(b.dataset.nilai)) roti('Bahasa Inggris belum bisa dimuat. Periksa koneksi, lalu coba lagi.'); },
  mode(b) { gantiMode(b); },
  menu(b) { const m = $('#menu').classList.toggle('buka'); b.setAttribute('aria-expanded', m); },
  setel(b) { const j = b.dataset.jalur, v = b.dataset.nilai, lama = $('.timbangan', isi)?.dataset.sudut; setel(j, /^(semAktif|tab)$/.test(j) ? +v : j === 'sekolah.akre' && S.sekolah.akre === v ? '' : v); if (j === 'sekolah.akre') { $$('[data-jalur="sekolah.akre"]', isi).forEach(x => x.setAttribute('aria-pressed', S.sekolah.akre === x.dataset.nilai)); segarkan('kuota'); return; } gambarUlang(`[data-jalur="${j}"][data-nilai="${v}"]`); if (j === 'tab' && lama !== undefined) { const s = $('.timbangan', isi); s && miringkan(s, +lama, +s.dataset.sudut); } },
  dukung(b) { const m = S.mapel[b.dataset.i]; m.dukung = !m.dukung; ingat(); gambarUlang(`[data-aksi=dukung][data-i="${b.dataset.i}"]`); },
  'tambah-mapel'() { S.mapel.push({ nama: '', nilai: ['', '', '', '', ''], dukung: false }); ingat(); gambarUlang('#mn' + (S.mapel.length - 1)); },
  'hapus-mapel'(b) { S.mapel.splice(b.dataset.i, 1); if (!S.mapel.length) S.mapel = [{ nama: '', nilai: ['', '', '', '', ''], dukung: false }]; ingat(); gambarUlang('[data-aksi=tambah-mapel]'); },
  'punya-alumni'() { if (!S.pilih[S.tab] && S.pilih[1 - S.tab]) S.tab = 1 - S.tab; const a = S.alumni[S.tab]; S.punya = true; while (a.length < 3) a.push({ th: String(SITUS.tahun - 1), nilai: '', jenis: 'sama' }); ingat(); if (kini === '/alumni/') gambarUlang('#av0'); else pergi(AKAR + (kini === '/hasil/' ? 'alumni/' : 'rapor/')); },
  'tanpa-alumni'() { S.punya = false; ingat(); pergi(AKAR + (kini === '/alumni/' && S.pilih.some(Boolean) ? 'hasil/' : 'sekolah/')); },          // nilai alumni yang sudah diisi tetap diingat
  'tambah-alumni'() { const a = S.alumni[S.tab]; a.push({ th: String(SITUS.tahun - 1), nilai: '', jenis: 'sama' }); ingat(); gambarUlang('#av' + (a.length - 1)); },
  'hapus-alumni'(b) { S.alumni[S.tab].splice(b.dataset.i, 1); ingat(); gambarUlang('[data-aksi=tambah-alumni]'); },
  'pilih-saran'(b) { pilihProdi(+b.dataset.i, b.dataset.id); },
  cakupan(b) { const i = +b.dataset.i; S.luar[i] = b.dataset.nilai === '1'; ingat(); $$(`[data-aksi=cakupan][data-i="${i}"]`, isi).forEach(x => x.setAttribute('aria-pressed', x === b)); const inp = $('#cari-' + i); inp.focus(); bukaSaran(inp); },
  'ganti-prodi'(b) { const i = +b.dataset.i; lamaPilih[i] = S.pilih[i]; S.pilih[i] = ''; ingat(); segarkan('terpilih-' + i, 'aturan'); $('#cari-' + i)?.focus(); },
  pilih(b) { const id = b.dataset.id; if (!S.pilih.includes(id)) { const i = !S.pilih[0] ? 0 : 1; const ganti = S.pilih[i]; isiPilihan(i, id); roti(ganti ? 'Pilihan 2 diganti.' : `Masuk ke pilihan ${i + 1}.`); } pergi(AKAR + 'prodi/'); },
  'pakai-kampus'(b) { const i = +b.dataset.i, ada = S.pilih[i], a = isiPilihan(i, b.dataset.id); S.tab = i; ingat(); L.lain = 0; gambar(kini); scrollTo(0, 0); $('h1', isi)?.focus({ preventScroll: true }); roti((ada ? `Pilihan ${i + 1} diganti.` : `Masuk ke pilihan ${i + 1}.`) + (a ? ' Data alumninya dikosongkan.' : '')); },
  'lain-lagi'() { const n = $$('.kl a', isi).length; L.lain = 60; segarkan('kampus-lain'); $$('.kl a', isi)[Math.min(3, n - 1)]?.focus({ preventScroll: true }); },
  async bagikan(b) { b.disabled = true; try { const m = await import('./bagikan.js'); await siap; await m.bukaBagikan(D, S, AKAR, roti); } catch (x) { roti('Gambarnya belum bisa dibuat. Coba muat ulang halaman.'); } b.disabled = false; },
  cetak() { print(); },
  simpan() { try { localStorage.setItem('tp', JSON.stringify(S)); roti('Isianmu tersimpan di perangkat ini.'); } catch (x) { roti('Peramban ini tidak mengizinkan penyimpanan.'); } },
  'hapus-semua'(b) { if (b.dataset.yakin !== '1') { b.dataset.yakin = '1'; b.lastChild.textContent = ' Tekan sekali lagi untuk menghapus'; setTimeout(() => { if (b.isConnected) { b.dataset.yakin = ''; b.lastChild.textContent = ' Hapus semua isian'; } }, 4000); return; } clearTimeout(tSimpan); try { sessionStorage.removeItem('tp'); localStorage.removeItem('tp'); } catch (x) { } S = H.kosong(); gambarUlang(); roti('Semua isian sudah dihapus dari perangkat ini.'); },
  'mapel-arah'(b) { mL().arah = b.dataset.nilai; mapelBaru(`[data-aksi=mapel-arah][data-nilai=${b.dataset.nilai}]`); },
  'mapel-pilih'(b) { const x = b.dataset.mapel, a = mL().pilih; mL().pilih = a.includes(x) ? a.filter(y => y !== x) : [...a, x].slice(0, 2); mL().semua = false; mL().buka = {}; mapelBaru(`[data-mapel="${CSS.escape(x)}"]`); },
  'mapel-lagi'(b) { const k = b.dataset.kunci; mL().buka[k] = (mL().buka[k] || 3) + 20; const i = $$('.m-kel', isi).indexOf(b.closest('.m-kel')), n = $$('li a', b.parentElement).length; segarkan('mapel-hasil'); $$('.daftar-ptn a', $$('.m-kel', isi)[i])[n]?.focus(); },
  'mapel-semua'() { const n = $$('.m-kel', isi).length; mL().semua = true; segarkan('mapel-hasil'); $('a', $$('.m-kel', isi)[n])?.focus(); },
  'reset-saring'() { L.f = {}; gambarUlang('#q'); },
  'lebih-banyak'() { L.f.n = (L.f.n || 30) + 60; segarkan('direktori'); }
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-aksi]'); if (b && !b.disabled) { AKSI[b.dataset.aksi]?.(b); return; }
  if (!ev.target.closest('.cari-prodi')) $$('.saran', isi).forEach(u => { u.hidden = true; });
  const a = ev.target.closest('a[href]'); if (!a || ev.defaultPrevented || ev.button || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || a.target || a.origin !== location.origin || !a.pathname.startsWith(AKAR) || a.pathname.startsWith(AKAR + 'admin')) return;
  if (a.hash && a.pathname === location.pathname) return; ev.preventDefault(); pergi(a.href);
});
/* Kolom cari tetap aktif saat daftar disentuh. Kalau tidak, kartu di bawahnya naik ke atas daftar dan sentuhannya hilang. */
document.addEventListener('mousedown', ev => { if (ev.target.closest('.saran')) ev.preventDefault(); });
document.addEventListener('input', ev => {
  const el = ev.target;
  if (el.dataset.isi && el.type !== 'checkbox' && el.tagName !== 'SELECT') { setel(el.dataset.isi, el.value); if (el.getAttribute('aria-invalid')) periksa(el); segarkan('ringkas-rapor', 'kuota', 'ringkas-alumni'); }
  else if (el.dataset.cari) bukaSaran(el);
  else if (el.dataset.saring === 'q') { (L.f = L.f || {}).q = el.value; L.f.n = 30; const w4 = $('[data-wadah-404]', isi); if (w4) siap.then(() => pasang(w4, el.value.trim() ? T.WADAH.direktori(D, S, L) : '')); else segarkan('direktori'); }
  else if (el.dataset.tabel === 'qp') { L.qp = el.value; tabelPtn(); }
  else if ('mapelQ' in el.dataset) { mL().q = el.value; mL().buka = {}; siap.then(() => segarkan('mapel-hasil')); }
});
document.addEventListener('change', ev => {
  const el = ev.target;
  if (el.dataset.isi) { if (el.type === 'checkbox') setel(el.dataset.isi, el.checked); else if (el.tagName === 'SELECT') setel(el.dataset.isi, el.value); else periksa(el); if (!el.dataset.isi.startsWith('cek.')) segarkan('kuota', 'ringkas-alumni'); }
  else if (el.dataset.saring && el.dataset.saring !== 'q') { (L.f = L.f || {})[el.dataset.saring] = el.value; L.f.n = 30; segarkan('direktori'); }
  else if (el.dataset.tabel === 'urut') { L.urut = el.value; tabelPtn(); }
  else if ('mapelProv' in el.dataset) { mL().prov = el.value; mL().buka = {}; siap.then(() => segarkan('mapel-hasil')); }
});
document.addEventListener('keydown', ev => {
  const el = ev.target; if (ev.key === 'Escape') { $$('.saran', isi).forEach(u => { u.hidden = true; }); tutupMenu(); }
  if (!el.dataset || !el.dataset.cari) return;
  if (ev.key === 'ArrowDown') { ev.preventDefault(); gerakSaran(el, 1); } else if (ev.key === 'ArrowUp') { ev.preventDefault(); gerakSaran(el, -1); }
  else if (ev.key === 'Enter') { const o = $$('[role=option]', document.getElementById('saran-' + el.dataset.cari)); if (o.length) { ev.preventDefault(); pilihProdi(+el.dataset.cari, o[Math.max(0, saranAktif)].dataset.id); } }
});

/* ---------- laporan data salah: satu-satunya tulisan pengunjung yang dikirim ke server ---------- */
const dibuka = Date.now();
document.addEventListener('submit', async ev => {
  if (ev.target.dataset.form !== 'lapor') return; ev.preventDefault();
  const f = ev.target, v = i => $('#' + i, f).value.trim(), g = (i, t) => { const p = $('#g-' + i, f); p.textContent = t; p.hidden = !t; $('#' + i, f).setAttribute('aria-invalid', !!t); return !t; };
  const ok = [g('l-hal', v('l-hal') ? '' : 'Tulis nama PTN atau prodinya'), g('l-isi', v('l-isi').length >= 10 ? '' : 'Jelaskan minimal 10 huruf'), g('l-src', !v('l-src') || /^https:\/\/\S+\.\S+$/.test(v('l-src')) ? '' : 'Tautan harus diawali https://')];
  if (ok.includes(false)) { $('[aria-invalid=true]', f)?.focus(); return; }
  const b = $('button[type=submit]', f), h = $('[data-hasil-form]', f), t = 'Kirim laporan'; b.disabled = true; b.textContent = 'Mengirim...'; let r;
  try { r = await (await fetch(GAS, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'lapor.kirim', payload: { halaman: v('l-hal'), isi: v('l-isi'), sumber: v('l-src'), web: v('l-web'), lama: Date.now() - dibuka } }) })).json(); } catch (x) { r = { success: false, message: 'Laporan belum terkirim. Periksa koneksi, lalu coba lagi.' }; }
  b.disabled = false; b.textContent = t; h.hidden = false; h.className = 'pesan ' + (r.success ? 'ok' : 'salah'); h.textContent = r.message; if (r.success) $('#l-isi', f).value = '';
});

/* ---------- penghitung pengunjung: yang dikirim hanya "ada satu kunjungan", sekali sehari per peramban ---------- */
function pengunjung() {
  const el = $('#pengunjung'); if (!el || !GAS) return;
  const hari = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10), bulat = n => Number.isSafeInteger(n) && n >= 0;
  let x = {}, bisa = true; try { x = JSON.parse(localStorage.getItem('tpk')) || {}; localStorage.setItem('tpk', JSON.stringify(x)); } catch (g) { bisa = false; }      // tanpa ingatan, kunjungan tidak dihitung
  const lukis = d => {
    if (!d || !bulat(d.total) || !d.total) return;
    const [total, kini] = el.children, ada = x.t === hari() && bulat(d.hari); total.querySelector('b').textContent = H.ribu(d.total); total.title = /^\d{4}-\d{2}-\d{2}$/.test(d.mulai) ? 'Dihitung sejak ' + T.tanggal(d.mulai) : '';
    if (ada) kini.querySelector('b').textContent = H.ribu(d.hari); kini.hidden = !ada; el.hidden = false;
  };
  lukis(x.d); const robot = navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent);
  const kirim = async () => {
    const h = hari(), baru = bisa && !robot && x.h !== h; if (!baru && x.w > Date.now() - 6e5 && x.t === h) return;                // angka 10 menit terakhir dipakai ulang
    try {
      const r = await (await fetch(GAS, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'kunjung', payload: { baru, pertama: baru && !x.h } }) })).json(); if (!r.success) return;
      x = { h: r.data.dihitung ? h : x.h, t: h, w: Date.now(), d: { hari: r.data.hari, total: r.data.total, mulai: String(r.data.mulai || '') } }; lukis(x.d); if (bisa) localStorage.setItem('tpk', JSON.stringify(x));
    } catch (g) { }                                                          // server tidak terjangkau: web tetap jalan, dicoba lagi di kunjungan berikutnya
  };
  setTimeout(() => { if (document.visibilityState === 'visible') kirim(); else document.addEventListener('visibilitychange', kirim, { once: true }); }, 2500);
}

/* ---------- mulai ---------- */
mulaiRagam();
$$('a[href]').forEach(a => { if (a.origin === location.origin && !a.getAttribute('href').startsWith('#')) a.setAttribute('href', a.pathname + a.search + a.hash); });   // tautan relatif → tetap, sebelum alamat berubah
(async function () {
  const j = jalurDari(location), adaIsian = JSON.stringify(S) !== JSON.stringify(H.kosong()), tak = document.body.dataset.hal === '404'; kini = j; L.gas = !!GAS; L.ptn = (/^\/ptn\/([a-z0-9-]+)\/$/.exec(j) || [])[1]; tandaiJadwal();   // halaman PTN yang dibuka langsung tidak lewat gambar()
  if (T.PAKAI_ISIAN.has(j) && adaIsian && !butuhData(j)) gambar(j);
  $$('[data-tabel]', isi).forEach(el => { const k = el.dataset.tabel; L[k] = el.value; if (k === 'qp' ? el.value : el.value !== 'nama') tabelPtn(); });   // isian yang dikembalikan peramban
  await siap; L.p = namaLapor(new URLSearchParams(location.search).get('p'));
  if (j === '/guru-bk/' && !tak) await bukaGuru();
  if (tak) { if (!T.halaman(j, D, S, L).takAda) gambar(j); }               // prodi baru yang halamannya belum dicetak
  else if (butuhData(j) && T.PAKAI_ISIAN.has(j) && adaIsian || j === '/lapor/') gambar(j);
  document.documentElement.dataset.siap = '1'; pengunjung();
})();
