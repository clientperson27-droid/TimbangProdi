/* bagikan.js — hasil timbangan menjadi gambar 1080 × 1920. Digambar di perangkat siswa, tidak dikirim ke server.
   Yang ditulis hanya prodi, kursi, pendaftar, dan peluang rata-rata. Nilai rapor dan peringkat tidak pernah ikut. */
import * as H from './hitung.js';
import { SITUS } from './situs.js';
import { LOGO, ik } from './seni.js';
import { T as TJ } from './bahasa.js';

const L = 1080, T = 1920, WARNA = [['#F2994A', '#3B1D00'], ['#FFC83D', '#3A2B00'], ['#187A52', '#FFFFFF']], PERSAINGAN = { sk: ['#FDE0DC', '#8C1D18'], kt: ['#FDEBD3', '#7A4100'], sd: ['#FFF3C9', '#5F4700'], lg: ['#DDF1E8', '#14503B'] };
const muatGambar = u => new Promise((ok, tak) => { const g = new Image(); g.onload = () => ok(g); g.onerror = tak; g.src = u; });
function kotak(c, x, y, l, t, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + l, y, x + l, y + t, r); c.arcTo(x + l, y + t, x, y + t, r); c.arcTo(x, y + t, x, y, r); c.arcTo(x, y, x + l, y, r); c.closePath(); }
/** Tulisan panjang dikecilkan sedikit dulu, baru dipecah jadi paling banyak dua baris. */
function pecah(c, teks, lebar, ukuran, huruf, terkecil = .74) {
  for (let u = ukuran; ; u -= 2) {
    c.font = huruf(u); const b = ['']; for (const k of teks.split(' ')) { const s = b[b.length - 1] ? b[b.length - 1] + ' ' + k : k; if (c.measureText(s).width <= lebar || !b[b.length - 1]) b[b.length - 1] = s; else b.push(k); }
    if (b.length === 1 || b.length === 2 && u <= ukuran * .86 || u <= ukuran * terkecil) { if (b.length > 2) { b[1] = b.slice(1).join(' '); b.length = 2; while (c.measureText(b[1] + '…').width > lebar) b[1] = b[1].slice(0, -1); b[1] = b[1].trim() + '…'; } return { b, u }; }
  }
}
const judul = u => `700 ${u}px Lexend, Verdana, sans-serif`, teksBiasa = (u, t = 400) => `${t} ${u}px Figtree, Verdana, sans-serif`;

/** Satu kartu pilihan. Dengan gambar = false hanya menghitung tingginya. */
function pilihan(c, x, y, l, o, gambar) {
  const d = 46, lb = l - d * 2, n = pecah(c, o.nama, lb, 60, judul), q = pecah(c, o.ptn, lb, 37, u => teksBiasa(u)); let t = 52 + 44 + 18 + n.b.length * n.u * 1.14 + 8 + q.b.length * q.u * 1.3 + 22 + 96 + (o.persen === null ? 0 : 44) + 36;
  if (!gambar) return t;
  c.save(); c.shadowColor = 'rgba(10,47,82,.2)'; c.shadowBlur = 44; c.shadowOffsetY = 20; c.fillStyle = '#fff'; kotak(c, x, y, l, t, 42); c.fill(); c.restore();
  let b = y + 52 + 30; c.textBaseline = 'alphabetic'; c.fillStyle = '#48627C'; c.font = teksBiasa(33, 600); c.fillText(o.ke, x + d, b);
  if (o.label) { c.font = teksBiasa(31, 700); const w = c.measureText(o.label).width + 48; c.fillStyle = o.warna[0]; kotak(c, x + l - d - w, b - 40, w, 56, 28); c.fill(); c.fillStyle = o.warna[1]; c.fillText(o.label, x + l - d - w + 24, b - 1); }
  b += 32; c.fillStyle = '#12304D'; for (const s of n.b) { b += n.u * 1.14; c.font = judul(n.u); c.fillText(s, x + d, b - n.u * .16); }
  b += 8; for (const s of q.b) { b += q.u * 1.3; c.font = teksBiasa(q.u); c.fillText(s, x + d, b - q.u * .28); }
  b += 22; c.font = judul(o.persen === null ? 58 : o.besar.length > 6 ? 58 : 88); c.fillText(o.besar, x + d, b + 74); const w = c.measureText(o.besar).width + 34;
  c.fillStyle = '#48627C'; c.font = teksBiasa(34); c.fillText(o.baris[0], x + d + w, b + 36); c.fillText(o.baris[1], x + d + w, b + 78); b += 96;
  if (o.persen !== null) { c.fillStyle = '#DCE9F2'; kotak(c, x + d, b + 18, lb, 24, 12); c.fill(); c.save(); kotak(c, x + d, b + 18, lb, 24, 12); c.clip(); c.fillStyle = '#FFC83D'; kotak(c, x + d, b + 18, Math.max(24, lb * Math.min(100, o.persen) / 100), 24, 12); c.fill(); c.restore(); }
  return t;
}
/** Isi kartu dari pilihan siswa. Labelnya sama dengan yang tampil di halaman hasil. */
export function isiKartu(D, S) {
  const K = H.kuota(S.sekolah), rata = H.rapor(S).rata;
  return [0, 1].map(i => { const p = D.perId[S.pilih[i]]; if (!p) return null; const c = H.peluang(p), k = H.keketatan(p), g = H.golongan(K, c, H.posisi(rata, S.punya ? S.alumni[i] : []));
    const o = { nama: p.nama + (p.jenjang === 'S1' ? '' : ` (${p.jenjang})`), ptn: p.namaPtn };
    if (!c) return { ...o, persen: null, label: '', warna: null, besar: k.kursi === null ? '-' : `${H.ribu(k.kursi)} kursi`, baris: k.kursi === null ? ['Kursi dan pendaftar', 'belum ada datanya'] : [`Tahun ${k.tahun}`, 'Pendaftar belum ada datanya'] };
    return { ...o, persen: c.rasio, label: g.t === null ? c.label : H.GOLONGAN[g.t], warna: g.t === null ? PERSAINGAN[c.kode] : WARNA[g.t], besar: H.persenKursi(c.rasio), baris: [`${H.ribu(c.kursi)} kursi (${c.tk})`, `${H.ribu(c.minat)} pendaftar (${c.tm})`] };
  }).filter(Boolean).map((o, i, a) => ({ ...o, ke: TJ(a.length > 1 ? `Pilihan ${i + 1}` : 'Pilihanku'), label: TJ(o.label), besar: TJ(o.besar), baris: o.baris.map(TJ) }));
}
export async function gambarHasil(daftar, akar, alamat) {
  const cv = document.createElement('canvas'); cv.width = L; cv.height = T; const c = cv.getContext('2d');
  const [awan, gunung] = await Promise.all([muatGambar(akar + 'img/awan.webp'), muatGambar(akar + 'img/gunung.webp'), document.fonts.load('700 60px Lexend'), document.fonts.load('400 36px Figtree'), document.fonts.load('700 36px Figtree')]);
  const g = c.createLinearGradient(0, 0, 0, T); [[0, '#0A5DA3'], [.52, '#1470B9'], [.8, '#6DBBE6'], [1, '#FCEBCB']].forEach(x => g.addColorStop(...x)); c.fillStyle = g; c.fillRect(0, 0, L, T);
  c.drawImage(awan, 742, 178, 420, 198); c.drawImage(gunung, -560, T - 136 - 372, 2300, 372);
  const s = 92 / 38; c.save(); c.translate(72, 72); c.scale(s, s); for (const m of LOGO.matchAll(/<path d="([^"]+)" fill="([^"]+)"/g)) { c.fillStyle = m[2]; c.fill(new Path2D(m[1])); } c.restore();
  c.textBaseline = 'alphabetic'; c.fillStyle = '#fff'; c.font = judul(47); c.fillText('TimbangProdi', 184, 130); c.font = judul(92); c.fillText(TJ('Pilihanku di'), 72, 292); c.fillText(`SNBP ${SITUS.tahun}`, 72, 396);
  const tinggi = daftar.map(o => pilihan(c, 0, 0, 936, o, false)); let y = 462 + (daftar.length === 1 ? 60 : 0); daftar.forEach((o, i) => { pilihan(c, 72, y, 936, o, true); y += tinggi[i] + 32; });
  c.fillStyle = '#fff'; c.font = teksBiasa(32, 500); c.fillText(TJ('Persen adalah peluang rata-rata semua pendaftar,'), 72, y + 34); c.fillText(TJ('bukan jaminan diterima.'), 72, y + 78);
  c.fillStyle = '#0A2F52'; c.fillRect(0, T - 136, L, 136); c.fillStyle = '#DCECF8'; c.font = teksBiasa(35); c.fillText(TJ('Timbang pilihanmu di').trim(), 72, T - 56); c.fillStyle = '#FFC83D'; c.font = judul(46); c.textAlign = 'right'; c.fillText(alamat, L - 72, T - 53);
  return cv;
}
/** Jendela pratinjau. Berbagi dan menyimpan baru terjadi setelah tombolnya ditekan. */
export async function bukaBagikan(D, S, akar, roti) {
  const daftar = isiKartu(D, S); if (!daftar.length) return; const h = location.hostname.replace(/^www\./, ''), cv = await gambarHasil(daftar, akar, /\.(site|com|id|app)$/.test(h) ? h : 'timbangprodi.site');
  const blob = await new Promise(ok => cv.toBlob(ok, 'image/png')), nama = `pilihan-snbp-${SITUS.tahun}.png`, berkas = new File([blob], nama, { type: 'image/png' }), bisa = !!(navigator.canShare && navigator.canShare({ files: [berkas] }));
  const d = document.createElement('dialog'); d.className = 'lembar'; d.setAttribute('aria-labelledby', 'j-bagi');
  d.innerHTML = `<div class="lembar-atas"><h2 id="j-bagi">Bagikan hasil</h2><button type="button" class="tombol-ikon" data-d="tutup" aria-label="Tutup">${ik('tutup')}</button></div><div class="lembar-gbr"></div><p class="kecil-teks">Nilai rapor dan peringkatmu tidak ada di gambar ini.</p><div class="lembar-aksi">${bisa ? `<button type="button" class="cta" data-d="bagi">${ik('bagikan')} Bagikan</button>` : ''}<button type="button" class="${bisa ? 'tombol' : 'cta'}" data-d="unduh">${ik('unduh')} Simpan gambar</button></div>`;
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', daftar.map(o => `${o.ke}: ${o.nama}, ${o.ptn}, ${TJ(o.persen === null ? 'peluang belum ada datanya' : 'peluang rata-rata ' + o.besar)}`).join('. ')); d.querySelector('.lembar-gbr').append(cv);
  d.addEventListener('click', async ev => {
    const a = ev.target === d ? 'tutup' : ev.target.closest('[data-d]')?.dataset.d; if (!a) return;
    if (a === 'tutup') d.close();
    else if (a === 'unduh') { const u = URL.createObjectURL(blob), t = document.createElement('a'); t.href = u; t.download = nama; document.body.append(t); t.click(); t.remove(); setTimeout(() => URL.revokeObjectURL(u), 9000); d.close(); roti('Gambar tersimpan di perangkatmu.'); }
    else try { await navigator.share({ files: [berkas], title: TJ('Pilihanku di SNBP ' + SITUS.tahun) }); d.close(); } catch (x) { if (x.name !== 'AbortError') roti('Belum bisa dibagikan. Coba simpan gambarnya dulu.'); }
  });
  d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
}
