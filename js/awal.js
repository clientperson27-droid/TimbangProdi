/* awal.js — jalan sebelum halaman digambar, supaya mode gelap dan bahasa Inggris tidak berkedip. */
(function () {
  var d = document.documentElement, b, m; try { b = localStorage.getItem('tp-bahasa'); m = localStorage.getItem('tp-mode'); } catch (x) { }
  if (m !== 'gelap' && m !== 'terang') m = window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang';
  d.setAttribute('data-tema', m); if (m === 'gelap') { var t = document.querySelector('meta[name=theme-color]'); if (t) t.content = '#040C18'; }
  if (b === 'en') { d.lang = 'en'; d.classList.add('tunggu'); setTimeout(function () { d.classList.remove('tunggu'); }, 2500); }
})();
