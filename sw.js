/* sw.js — hanya menyimpan berkas aplikasi (HTML/CSS/JS/ikon). Panggilan ke server (GAS) TIDAK pernah lewat sini.
   Naikkan VERSI setiap rilis. */
var VERSI = 'sawitku-v1.0.0';
var ASET = ['./', 'index.html', 'css/style.css', 'js/ui.js', 'js/api.js', 'js/pages.js', 'js/app.js', 'js/config.js', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return Promise.all(ASET.map(function (u) { return c.add(u).catch(function () { }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== self.location.origin) return;          // server GAS & font: langsung ke jaringan
  var config = /\/js\/config\.js$/.test(u.pathname);
  if (config) {                                                                  // alamat server: jaringan dulu agar perubahan langsung terpakai
    e.respondWith(fetch(r).then(function (res) { var cp = res.clone(); caches.open(VERSI).then(function (c) { c.put(r, cp); }); return res; }).catch(function () { return caches.match(r); }));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(function (hit) {   // aset: cache dulu, segarkan di latar
    var net = fetch(r).then(function (res) { if (res && res.ok) { var cp = res.clone(); caches.open(VERSI).then(function (c) { c.put(r, cp); }); } return res; }).catch(function () { return hit || (r.mode === 'navigate' ? caches.match('index.html') : undefined); });
    return hit || net;
  }));
});
