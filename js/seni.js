/* seni.js — ilustrasi kertas lipat dan ikon garis, digambar khusus untuk TimbangProdi. */
const INK = '#12304D';
const P = { menu: 'M4 7h16M4 12h16M4 17h16', tutup: 'M6 6l12 12M18 6L6 18', kanan: 'M5 12h14M13 6l6 6-6 6', kiri: 'M19 12H5M11 6l-6 6 6 6', cari: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4', gembok: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 017 0v3', centang: 'M5 12.5l4.5 4.5L19 7.5', info: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 11v5M12 7.6v.2', awas: 'M12 4l9 16H3zM12 10v4.5M12 17.2v.2', cetak: 'M7 9V4h10v5M7 17H4v-7h16v7h-3M7 14h10v6H7z', simpan: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6', hapus: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5', tambah: 'M12 5v14M5 12h14', salin: 'M9 9h11v11H9zM5 15H4V4h11v1', bintang: 'M12 4l2.4 5 5.6.7-4.1 3.8 1.1 5.5L12 16.3 7 19l1.1-5.5L4 9.7 9.6 9z', ubah: 'M5 19l1-4L16 5l3 3L9 18z', bagikan: 'M12 15V4M8 8l4-4 4 4M5 13v7h14v-7', unduh: 'M12 4v11M8 11l4 4 4-4M5 17v3h14v-3', luar: 'M14 5h5v5M19 5l-8 8M17 14v5H5V7h5' };
export const ik = (n, k = '') => `<svg class="ik ${k}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"></path></svg>`;
export const LOGO = '<svg class="logo" viewBox="0 0 38 34" aria-hidden="true"><path d="M0 4a4 4 0 014-4h30a4 4 0 014 4v26a4 4 0 01-4 4H4a4 4 0 01-4-4z" fill="#0F69B0"></path><path d="M19 6L16 28L19 29.500Z" fill="#FFFFFF"></path><path d="M19 6L22 28L19 29.500Z" fill="#B9DAEE"></path><path d="M6 11.500L19 7.500L32 6.500L19 11Z" fill="#FFFFFF"></path><path d="M3.5 16.500H13.500L11 21.500H6Z" fill="#FFC83D"></path><path d="M8.5 16.500H13.500L11 21.500Z" fill="#E9A51F"></path><path d="M25 11.500H34.500L32 16.500H27.500Z" fill="#FFFFFF"></path><path d="M29.7 11.500H34.500L32 16.500Z" fill="#B9DAEE"></path></svg>';

export function posisiTimbangan(a) {
  const L = 134, r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), p = (x, y) => [200 + x * c - y * s, 64 + x * s + y * c];
  const l = p(-L, -4), q = p(L, -4), t = v => `translate(${v[0].toFixed(1)} ${v[1].toFixed(1)})`;
  return { palang: `rotate(${a.toFixed(2)} 200 64)`, kiri: t(l), kanan: t(q) };
}
/** Timbangan origami. kiri = angka rapor (teks), kanan = nilai tengah alumni atau null. */
/** Grafik lingkaran peluang: bagian kuning = pendaftar yang dapat kursi. persen null = belum ada datanya. */
export function cincin(persen, teks, alt, ket = ['rata-rata', 'semua pendaftar']) {
  const lingkar = (k, x = '') => `<circle class="${k}" cx="130" cy="130" r="104" fill="none" stroke-width="30" ${x}></circle>`;
  return `<svg class="cincin" viewBox="0 0 260 260" role="img" aria-label="${alt}">${persen === null ? lingkar('c-kosong', 'pathLength="100" stroke-dasharray="1.6 1.4"') : lingkar('c-dasar') + lingkar('c-isi', `pathLength="100" stroke-dasharray="${Math.max(0.6, persen).toFixed(2)} 100" transform="rotate(-90 130 130)"`)}<text x="130" y="${persen === null ? 150 : 130}" text-anchor="middle" class="t-berat c-angka" font-size="${persen === null ? 64 : /[a-z]/i.test(teks) ? 42 : 52}">${teks}</text>${persen === null ? '' : `<text x="130" y="157" text-anchor="middle" class="c-ket" font-size="16.5">${ket[0]}</text><text x="130" y="178" text-anchor="middle" class="c-ket" font-size="16.5">${ket[1]}</text>`}</svg>`;
}
export function timbangan(kiri, kanan, a, alt) {
  const p = posisiTimbangan(a), tali = '<path d="M0 0L-52 84M0 0L52 84" stroke="#FFFFFF" stroke-width="2" fill="none"></path>';
  const teks = (y, uk, isi, w = INK) => `<text x="0" y="${y}" text-anchor="middle" class="t-berat" font-size="${uk}" fill="${w}">${isi}</text>`;
  const mangkuk = t => `<path d="M-60 84L-34 120L-14 84Z" fill="#FFFFFF"></path><path d="M-14 84L-34 120H34L14 84Z" fill="#EAF4FA"></path><path d="M14 84L34 120L60 84Z" fill="#BCD9EC"></path><text x="0" y="107" text-anchor="middle" class="t-label" font-size="15" fill="${INK}">${t}</text>`;
  const beratR = kanan === null
    ? `<path d="M-31 84L-25 45H25L31 84Z" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-dasharray="5 5"></path>${teks(73, 22, '?', '#FFFFFF')}`
    : `<path d="M-8 45L-5 33H5L8 45Z" fill="#CFE3F1"></path><path d="M-25 45H25L32 84H-32Z" fill="#FFFFFF"></path><path d="M-25 45L-32 84H-16Z" fill="#E1EEF7"></path><path d="M25 45L32 84H14Z" fill="#B5D3E8"></path>${teks(72, 18, kanan)}`;
  return `<svg class="timbangan" viewBox="0 0 400 300" role="img" aria-label="${alt}" data-sudut="${a}">
<ellipse cx="206" cy="289" rx="92" ry="9" fill="#2C6E9E" opacity=".28"></ellipse>
<path d="M200 70L185 262L200 270Z" fill="#FFFFFF"></path><path d="M200 70L215 262L200 270Z" fill="#A5CBE4"></path>
<path d="M200 238L136 284L200 294Z" fill="#FFFFFF"></path><path d="M200 238L264 284L200 294Z" fill="#8FBEDC"></path><path d="M200 238L172 289L200 294Z" fill="#E1EFF8"></path>
<g data-bag="palang" transform="${p.palang}"><path d="M66 60L200 48L334 60L200 64Z" fill="#FFFFFF"></path><path d="M66 60L200 64L334 60L200 78Z" fill="#B5D5EA"></path></g>
<path d="M200 48L186 64L200 80Z" fill="#FFDF85"></path><path d="M200 48L214 64L200 80Z" fill="#EDAA22"></path>
<g data-bag="kiri" transform="${p.kiri}">${tali}<path d="M-8 45L-5 33H5L8 45Z" fill="#E9A51F"></path><path d="M-25 45H25L32 84H-32Z" fill="#FFC83D"></path><path d="M-25 45L-32 84H-16Z" fill="#FFE08F"></path><path d="M25 45L32 84H14Z" fill="#E9A51F"></path>${teks(72, 18, kiri)}${mangkuk('Rapormu')}</g>
<g data-bag="kanan" transform="${p.kanan}">${tali}${beratR}${mangkuk('Alumni')}</g></svg>`;
}
export const IL = {
  rapor: '<svg class="il" viewBox="0 0 120 104" aria-hidden="true"><path d="M22 8H76L98 30V98H22Z" fill="#FFFFFF"></path><path d="M60 8H76L98 30V98Z" fill="#E4F0F8"></path><path d="M76 8V30H98Z" fill="#A9CDE4"></path><path d="M34 78V60L44 56V78Z" fill="#FFC83D"></path><path d="M50 78V50L60 46V78Z" fill="#F5B32B"></path><path d="M66 78V42L76 38V78Z" fill="#E9A51F"></path><path d="M34 86H78" stroke="#0B5CA0" stroke-width="3"></path><path d="M34 24H58M34 33H52" stroke="#8FBEDC" stroke-width="4"></path></svg>',
  sekolah: '<svg class="il" viewBox="0 0 120 104" aria-hidden="true"><path d="M10 96V56H60V96Z" fill="#FFFFFF"></path><path d="M60 96V56H110V96Z" fill="#DCEAF5"></path><path d="M2 58L26 32H94L118 58Z" fill="#F2873E"></path><path d="M60 32H94L118 58H60Z" fill="#D96B24"></path><path d="M38 58L60 28V58Z" fill="#FFFFFF"></path><path d="M60 28L82 58H60Z" fill="#CFE2F0"></path><path d="M50 96V74L60 68V96Z" fill="#1B6BA8"></path><path d="M60 96V68L70 74V96Z" fill="#0E4C7D"></path><path d="M20 66H28V80H20ZM34 66H42V80H34ZM78 66H86V80H78ZM92 66H100V80H92Z" fill="#7DB3D8"></path><path d="M60 28V10" stroke="#0E4C7D" stroke-width="2.5"></path><path d="M60 8L82 14L60 20Z" fill="#FFC83D"></path></svg>',
  timbang: '<svg class="il" viewBox="0 0 120 104" aria-hidden="true"><path d="M60 14L53 88L60 92Z" fill="#FFFFFF"></path><path d="M60 14L67 88L60 92Z" fill="#A5CBE4"></path><path d="M60 80L32 96L60 101Z" fill="#FFFFFF"></path><path d="M60 80L88 96L60 101Z" fill="#8FBEDC"></path><path d="M12 28L60 14L108 12L60 24Z" fill="#7DB3D8"></path><path d="M24 25L8 54M24 25L40 54M96 13L80 42M96 13L112 42" stroke="#5E93B8" stroke-width="1.6"></path><path d="M4 54H44L34 68H14Z" fill="#FFFFFF"></path><path d="M26 54H44L34 68Z" fill="#CFE2F0"></path><path d="M76 42H116L106 56H86Z" fill="#FFFFFF"></path><path d="M98 42H116L106 56Z" fill="#CFE2F0"></path><path d="M14 54L18 36H30L34 54Z" fill="#FFC83D"></path><path d="M30 36L34 54H26Z" fill="#E9A51F"></path><path d="M89 42L92 30H100L103 42Z" fill="#F2873E"></path></svg>'
};
export const bendera = kuat => `<svg class="bendera" viewBox="0 0 34 54" aria-hidden="true"><path d="M4 2V52" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"></path><path d="M5 4L32 13L5 22Z" fill="${kuat ? '#FFC83D' : '#9CCDEA'}"></path><path d="M5 13L32 13L5 22Z" fill="${kuat ? '#E9A51F' : '#6FB2DA'}"></path></svg>`;
