/* ui.js — ikon SVG (sprite), format angka/tanggal, toast, dialog */
(function (w) {
  'use strict';
  var IC = {
    home: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    'plus-circle': '<circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    chart: '<path d="M5 21V11M12 21V4M19 21v-8"/>',
    more: '<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/>',
    sprout: '<path d="M7 20h10M10 20c5.5-2.5.8-6.4 3-10M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8zM14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
    scale: '<path d="M12 3v18M3 7h18M6 7l-3 7a4 4 0 0 0 6 0L6 7zM18 7l-3 7a4 4 0 0 0 6 0l-3-7zM8 21h8"/>',
    truck: '<path d="M10 17h4V5H2v12h3M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5M14 17h1"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
    wallet: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
    up: '<path d="M22 7l-8.5 8.5-5-5L2 17M16 7h6v6"/>',
    down: '<path d="M22 17l-8.5-8.5-5 5L2 7M16 17h6v-6"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1ZM8 8h8M8 12h8M8 16h5"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
    right: '<path d="m9 18 6-6-6-6"/>',
    back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M3 3l18 18M10.6 10.6a3 3 0 0 0 4.2 4.2M9.9 5.2A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 4M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 4-.9"/>',
    backspace: '<path d="M21 4H8l-7 8 7 8h13a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1zM18 9l-6 6M12 9l6 6"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    check: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
    alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v5M12 16h.01"/>',
    cloudoff: '<path d="M2 2l20 20M5.8 5.8A7 7 0 0 0 7 19h10.5a4.5 4.5 0 0 0 1.9-.4M9.2 4.4A7 7 0 0 1 19 10a4.5 4.5 0 0 1 3 4.2"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    upload: '<path d="M12 15V3M7 8l5-5 5 5M5 21h14"/>',
    table: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 13h6M9 17h6"/>',
    tree: '<path d="M12 22v-5M12 17H6l4-5H7l5-9 5 9h-3l4 5z"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    users: '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="m10.85 12.15 8.65-8.65M18 5l3 3M15 8l2 2"/>',
    spin: '<path d="M21 12a9 9 0 1 1-6.2-8.55"/>'
  };
  function sprite() {
    if (document.getElementById('sprite')) return;
    var s = '<svg id="sprite" xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">';
    Object.keys(IC).forEach(function (k) { s += '<symbol id="i-' + k + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + IC[k] + '</symbol>'; });
    document.body.insertAdjacentHTML('afterbegin', s + '</svg>');
  }
  function ic(n, c) { return '<svg class="ic ' + (c || '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var NF = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });
  function angka(n) { return NF.format(+n || 0); }
  function rp(n) { n = Math.round(+n || 0); return (n < 0 ? '-Rp ' : 'Rp ') + NF.format(Math.abs(n)); }
  function rpTanda(n) { n = Math.round(+n || 0); return (n < 0 ? '-Rp ' : '+Rp ') + NF.format(Math.abs(n)); }
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var BLN_P = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function hariIni() { return ymd(new Date()); }
  function tgl(s) { if (!s) return ''; var p = String(s).slice(0, 10).split('-'); return p[2] + ' ' + BLN[+p[1] - 1] + ' ' + p[0]; }
  function tglRel(s) {
    var h = hariIni(); if (s === h) return 'Hari ini';
    var k = new Date(); k.setDate(k.getDate() - 1); if (s === ymd(k)) return 'Kemarin';
    var p = String(s).split('-'); return p[2] + ' ' + BLN[+p[1] - 1];
  }
  function tglPanjang() { var d = new Date(); return HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BLN_P[d.getMonth()] + ' ' + d.getFullYear(); }
  function salam() { var j = new Date().getHours(); return j < 11 ? 'Selamat Pagi' : j < 15 ? 'Selamat Siang' : j < 18 ? 'Selamat Sore' : 'Selamat Malam'; }
  function bulanLabel(k) { var p = String(k).split('-'); return BLN_P[+p[1] - 1] + ' ' + p[0]; }
  function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
  function el(id) { return document.getElementById(id); }

  var tt;
  function toast(msg, tipe) {
    var box = el('toasts'); if (!box) return;
    var d = document.createElement('div'); d.className = 'toast ' + (tipe || 'ok'); d.setAttribute('role', 'status');
    d.innerHTML = ic(tipe === 'err' ? 'alert' : tipe === 'info' ? 'cloudoff' : 'check') + '<span>' + esc(msg) + '</span>';
    box.appendChild(d); setTimeout(function () { d.classList.add('out'); setTimeout(function () { d.remove(); }, 250); }, 3200);
  }

  // Dialog konfirmasi → Promise<boolean>
  function konfirmasi(judul, pesan, labelOk, bahaya) {
    return new Promise(function (ok) {
      var d = document.createElement('div'); d.className = 'dlg';
      d.innerHTML = '<div class="box" role="dialog" aria-modal="true"><h3>' + esc(judul) + '</h3><p>' + esc(pesan) + '</p><div class="row2"><button class="btn btn-outline" data-x="0">Batal</button><button class="btn ' + (bahaya ? 'btn-danger' : 'btn-primary') + '" data-x="1">' + esc(labelOk || 'Ya') + '</button></div></div>';
      d.addEventListener('click', function (e) { var b = e.target.closest('[data-x]'); if (b || e.target === d) { d.remove(); ok(!!b && b.dataset.x === '1'); } });
      document.body.appendChild(d); var b0 = d.querySelector('[data-x="1"]'); if (b0) b0.focus();
    });
  }
  // Bottom sheet
  function sheet(html) {
    var d = document.createElement('div'); d.className = 'dlg sheetwrap';
    d.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + html + '</div>';
    var o = { el: d, tutup: function () { d.remove(); } };
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-tutup]')) o.tutup(); });
    document.body.appendChild(d); return o;
  }
  function busy(btn, on, teks) {
    if (!btn) return;
    if (on) { btn.disabled = true; btn.dataset.html = btn.innerHTML; btn.innerHTML = ic('spin', 'spin') + '<span>' + esc(teks || 'Menyimpan…') + '</span>'; }
    else { btn.disabled = false; if (btn.dataset.html) btn.innerHTML = btn.dataset.html; }
  }
  w.UI = { sprite: sprite, ic: ic, esc: esc, angka: angka, rp: rp, rpTanda: rpTanda, tgl: tgl, tglRel: tglRel, tglPanjang: tglPanjang, salam: salam, hariIni: hariIni, ymd: ymd, BLN: BLN, BLN_P: BLN_P, bulanLabel: bulanLabel, debounce: debounce, el: el, toast: toast, konfirmasi: konfirmasi, sheet: sheet, busy: busy };
})(window);
