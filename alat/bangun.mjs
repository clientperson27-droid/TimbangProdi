/* bangun.mjs — mencetak satu berkas HTML untuk setiap halaman, supaya bisa dibaca Google.
   Pakai:  node alat/bangun.mjs                 → memperbarui halaman di folder ini
           node alat/bangun.mjs --keluar _situs → menyalin situs lengkap ke _situs (dipakai GitHub Actions / Vercel)
   Alamat situs diambil dari SITUS_URL, lalu alamat produksi Vercel, lalu alat/situs.json. Tanpa pustaka tambahan. */
import { readFileSync, writeFileSync, mkdirSync, cpSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import * as H from '../js/hitung.js';
import * as T from '../js/tampilan.js';
import { SITUS } from '../js/situs.js';

const AKAR = join(dirname(fileURLToPath(import.meta.url)), '..'), iK = process.argv.indexOf('--keluar'), KELUAR = iK > 0 ? join(AKAR, process.argv[iK + 1]) : AKAR;
const env = process.env;
/* situs.json diedit tangan: BOM dari Notepad, tag meta utuh, dan kutip miring dimaklumi. Kalau tetap rusak, situs tetap terbit dan pesannya jelas. */
const situs = (() => {
  const t = readFileSync(join(AKAR, 'alat/situs.json'), 'utf8').replace(/^\uFEFF/, '').replace(/[\u201c\u201d]/g, '"');
  const kode = x => (String(x || '').match(/content\s*=\s*\\?["']([\w-]+)/i) || String(x || '').trim().match(/^([\w-]+)$/) || [])[1] || '';
  try { const o = JSON.parse(t); return { ...o, googleSiteVerification: kode(o.googleSiteVerification) }; }
  catch (g) {
    const ambil = k => (t.match(new RegExp('"' + k + '"\\s*:\\s*"([^"]*)"')) || [])[1] || '';
    console.warn('::warning file=alat/situs.json::Tulisan di alat/situs.json tidak rapi (' + g.message + '). Periksa tanda kutip dan komanya.');
    return { alamat: ambil('alamat'), kontak: ambil('kontak'), googleSiteVerification: kode(t) || kode(ambil('googleSiteVerification')) };
  }
})();
const alamat = (env.SITUS_URL || (env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + env.VERCEL_PROJECT_PRODUCTION_URL) || situs.alamat || '').replace(/^http:/, 'https:').replace(/\/+$/, '');
const dasar = alamat ? new URL(alamat).pathname.replace(/\/$/, '') + '/' : null;
const gas = (readFileSync(join(AKAR, 'js/config.js'), 'utf8').match(/https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/) || [env.GAS_URL || ''])[0];

/* ---------- data: Apps Script bila tersambung, kalau gagal pakai berkas terakhir ---------- */
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/, teks = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n), bil = v => v === null || v === '' || v === undefined ? null : Number.isInteger(+v) && +v >= 0 && +v < 1e6 ? +v : null;
function saring(J) { J = H.buka(J);
  const ptn = J.ptn.filter(t => SLUG.test(t.id) && t.nama).map(t => ({ id: t.id, nama: teks(t.nama, 120), singkat: teks(t.singkat, 40), prov: teks(t.prov, 40), jenis: teks(t.jenis, 20), situs: teks(t.situs, 200), contoh: !!t.contoh })), ada = new Set(ptn.map(t => t.id)), lihat = new Set();
  const prodi = J.prodi.filter(p => { const [a, b, c] = String(p.id).split('/'); if (c || !SLUG.test(a) || !SLUG.test(b || '') || !ada.has(p.ptn) || a !== p.ptn || lihat.has(p.id)) return false; lihat.add(p.id); return true; })
    .map(p => ({ id: p.id, ptn: p.ptn, nama: teks(p.nama, 140), jenjang: teks(p.jenjang, 12), prov: teks(p.prov, 40), porto: teks(p.porto, 80), th: (p.th || []).map(x => [bil(x[0]), bil(x[1]), bil(x[2])]).filter(x => x[0] >= 2015 && x[0] <= 2100).slice(0, 8), sumber: /^https:\/\/\S+$/.test(p.sumber || '') ? teks(p.sumber, 400) : '', tgl: teks(p.tgl, 10) }));
  return { versi: teks(J.versi, 40), ptn, prodi };
}
const tglSah = t => /^\d{4}-\d{2}-\d{2}$/.test(t || '') && !isNaN(Date.parse(t)), bulatDi = (v, a, b, lama) => Number.isInteger(+v) && +v >= a && +v <= b ? +v : lama;
/** Bawaan sebelum kuota diumumkan. Kalau panel masih menyimpannya, dipakai kalimat yang baru. */
const KET_LAMA = 'Angka resmi tiap sekolah diumumkan 29 Desember 2026, dan sekolah bisa menyanggah sampai 15 Januari 2027.';
/** Tulisan dari panel admin, menu Tampilan situs. Yang kosong atau salah bentuk memakai bawaan js/situs.js. */
function pakaiSitus(x) {
  const B = SITUS, t = (k, n) => teks(x[k], n) || B[k], q = x.kuota || {};
  const jadwal = Array.isArray(x.jadwal) ? x.jadwal.filter(j => j && teks(j.k, 80) && tglSah(j.a)).slice(0, 6).map(j => ({ k: teks(j.k, 80), a: j.a, b: tglSah(j.b) && j.b > j.a ? j.b : '', ...(j.s ? { s: 1 } : {}) })) : B.jadwal;
  const tanya = Array.isArray(x.tanya) ? x.tanya.filter(j => j && teks(j.t, 160) && teks(j.j, 800)).slice(0, 8).map(j => ({ t: teks(j.t, 160), j: teks(j.j, 800) })) : B.tanya;
  for (const k of ['A', 'B', 'C']) B.kuota[k] = bulatDi(q[k], 1, 100, B.kuota[k]);
  Object.assign(B, { tahun: bulatDi(x.tahun, 2020, 2100, B.tahun), judul: t('judul', 80), tebal: t('tebal', 80), kalimat: t('kalimat', 200), gJudul: t('gJudul', 80), gKet: t('gKet', 220), jadwal, tambah: bulatDi(x.tambah, 0, 50, B.tambah), ketKuota: x.ketKuota === KET_LAMA ? B.ketKuota : t('ketKuota', 300), tanya, sumber: /^https:\/\/[^\s"'<>]+$/.test(x.sumber || '') ? teks(x.sumber, 400) : B.sumber });
}
let J = JSON.parse(readFileSync(join(AKAR, 'data/prodi.json'))), asal = 'data/prodi.json';
if (gas && !env.TANPA_GAS) {
  try {
    const r = await fetch(gas + '?a=data', { redirect: 'follow', signal: AbortSignal.timeout(60000) }), x = await r.json();
    if (!x.success || !Array.isArray(x.data?.prodi) || !x.data.prodi.length) throw new Error(x.message || 'data kosong'); J = x.data; asal = 'Apps Script'; if (x.data.situs) pakaiSitus(x.data.situs);
  } catch (g) { console.warn('! Data Apps Script tidak terbaca (' + g.message + '). Memakai data/prodi.json.'); }
}
J = saring(J); const D = H.indeks(J), S = H.kosong();

/* ---------- keluaran ---------- */
if (KELUAR !== AKAR) { rmSync(KELUAR, { recursive: true, force: true }); mkdirSync(KELUAR, { recursive: true }); for (const f of ['css', 'js', 'img', 'font', 'admin', '.nojekyll', 'CNAME', 'vercel.json']) if (existsSync(join(AKAR, f))) cpSync(join(AKAR, f), join(KELUAR, f), { recursive: true }); }
else if (existsSync(join(AKAR, 'ptn'))) rmSync(join(AKAR, 'ptn'), { recursive: true });
mkdirSync(join(KELUAR, 'data'), { recursive: true }); cpSync(join(AKAR, 'img/favicon.ico'), join(KELUAR, 'favicon.ico')); writeFileSync(join(KELUAR, 'data/prodi.json'), JSON.stringify(H.rapatkan(J)));
const sidik = createHash('sha1'); for (const f of ['css/gaya.css', ...readdirSync(join(AKAR, 'js')).map(x => 'js/' + x)]) sidik.update(readFileSync(join(AKAR, f))); sidik.update(JSON.stringify(SITUS)); const V = sidik.digest('hex').slice(0, 8);
if (KELUAR !== AKAR || asal === 'Apps Script') writeFileSync(join(KELUAR, 'js/situs.js'), `/* Dicetak alat/bangun.mjs. Mengubahnya lewat panel admin, menu Tampilan situs. */\nexport const SITUS = ${JSON.stringify(SITUS)};\n`);
writeFileSync(join(KELUAR, 'data/situs.json'), JSON.stringify(SITUS));
/* Nomor versi di setiap berkas, supaya peramban tidak mencampur kode lama dan baru sesudah terbit. */
const adm = join(KELUAR, 'admin/index.html'); writeFileSync(adm, readFileSync(adm, 'utf8').replace(/((?:href|src)="\.\.\/(?:css|js)\/[\w-]+\.\w+)(?:\?v=\w+)?"/g, `$1?v=${V}"`));
if (KELUAR !== AKAR) for (const f of readdirSync(join(KELUAR, 'js'))) { const p = join(KELUAR, 'js', f); writeFileSync(p, readFileSync(p, 'utf8').replace(/((?:from |import\()'\.\/[\w-]+\.js)'/g, `$1?v=${V}'`)); }
const CSP = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://script.google.com https://script.googleusercontent.com; form-action 'self'; base-uri 'none'";
function cetak(h, akar, badan = '') {
  const kanon = alamat && !h.takAda ? alamat + h.jalur : '', judul = h.judul.includes('TimbangProdi') ? h.judul : `${h.judul} | TimbangProdi`;
  /* Beranda: nama situs untuk Google (kalau tidak ada, Google menebak sendiri dari alamatnya). */
  const situsLd = h.jalur === '/' && alamat ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: 'TimbangProdi', alternateName: ['Timbang Prodi', new URL(alamat).hostname.replace(/^www\./, '')], url: alamat + '/', inLanguage: 'id' }).replace(/</g, '\\u003c')}</script>\n` : '';
  const ld = h.remah && alamat ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: h.remah.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: alamat + u })) }).replace(/</g, '\\u003c')}</script>` : '';
  return T.tautkan(`<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${T.e(judul)}</title>
<meta name="description" content="${T.e(h.deskripsi)}">
<meta name="referrer" content="strict-origin-when-cross-origin">
${h.noindex ? '<meta name="robots" content="noindex, follow">\n' : ''}${situs.googleSiteVerification && h.jalur === '/' ? `<meta name="google-site-verification" content="${T.e(situs.googleSiteVerification)}">\n` : ''}${kanon ? `<link rel="canonical" href="${T.e(kanon)}">\n<meta property="og:url" content="${T.e(kanon)}">\n<meta property="og:image" content="${T.e(alamat)}/img/bagikan.png">\n` : ''}<meta property="og:type" content="website">
<meta property="og:locale" content="id_ID">
<meta property="og:site_name" content="TimbangProdi">
<meta property="og:title" content="${T.e(judul)}">
<meta property="og:description" content="${T.e(h.deskripsi)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0A5DA3">
<link rel="icon" href="/img/rm-ikon-96.png" type="image/png" sizes="96x96">
<link rel="icon" href="/img/rm-ikon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/img/rm-ikon-180.png">
<link rel="preload" href="/font/lexend-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/gaya.css?v=${V}">
<script src="/js/awal.js?v=${V}"></script>
<script src="/js/config.js?v=${V}"></script>
<script type="module" src="/js/app.js?v=${V}"></script>
${situsLd}${ld}</head>
<body${badan}>
${T.kepala(h.jalur)}
<main id="isi" tabindex="-1"${h.kelas ? ` class="${h.kelas}"` : ''}>${h.isi}</main>
${T.kakiSitus}
</body>
</html>
`, akar);
}
const jalur = [...Object.keys(T.TETAP), ...D.ptn.map(t => `/ptn/${t.id}/`), ...D.prodi.map(p => `/ptn/${p.id}/`)], peta = [];
for (const j of jalur) {
  const h = T.halaman(j, D, S, { kontak: situs.kontak }), dalam = j.split('/').length - 2, folder = join(KELUAR, j);
  mkdirSync(folder, { recursive: true }); writeFileSync(join(folder, 'index.html'), cetak(h, dalam ? '../'.repeat(dalam) : './')); if (!h.noindex) peta.push(j);
}
writeFileSync(join(KELUAR, '404.html'), cetak(T.halaman('/tidak-ada/', D, S), dasar || '/', ' data-hal="404"'));
writeFileSync(join(KELUAR, 'robots.txt'), `User-agent: *\nAllow: /\n${alamat ? `\nSitemap: ${alamat}/sitemap.xml\n` : ''}`);
if (alamat) writeFileSync(join(KELUAR, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${peta.map(j => `<url><loc>${T.e(alamat + j)}</loc></url>`).join('\n')}\n</urlset>\n`);
else rmSync(join(KELUAR, 'sitemap.xml'), { force: true });
console.log(`${jalur.length + 1} halaman dicetak ke ${KELUAR === AKAR ? 'folder ini' : KELUAR}. ${peta.length} boleh masuk Google. Data: ${asal}, ${D.ptn.length} PTN, ${D.prodi.length} prodi. Alamat: ${alamat || '(belum diisi, canonical dan sitemap dilewati)'}. Tahun SNBP: ${SITUS.tahun}. Verifikasi Google: ${situs.googleSiteVerification ? 'terpasang' : 'belum diisi'}.`);
