/* api.js — klien REST (text/plain, tanpa preflight), lapisan data (SWR, dedupe, batch,
   prefetch), sesi, dan outbox draf offline. Halaman hanya memakai Q() dan T(). */
(function (w) {
  'use strict';
  var CFG = w.APP_CONFIG || {};
  var BACA = {};
  'auth.daftarNama auth.boot dash.data riwayat.list laporan.data catat.detail kebun.list pengguna.list pengaturan.get'.split(' ').forEach(function (a) { BACA[a] = 1; });
  function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }
  function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function ApiError(code, message, fields, extra) { this.code = code || 'SERVER'; this.message = message || 'Terjadi kesalahan.'; this.fields = fields || null; this.extra = extra || null; }
  ApiError.prototype = Object.create(Error.prototype);
  function urlOk() { return CFG.GAS_URL && !/GANTI|XXXX/.test(CFG.GAS_URL); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } return null; }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { } return null; }
  function hashData(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }

  /* ---------- Sesi ---------- */
  var Sesi = {
    token: ls('sk_tok') || '', me: null, uid: '',
    init: function () { try { this.me = JSON.parse(ls('sk_me') || 'null'); } catch (e) { } this.uid = this.me ? this.me.id : ''; },
    ada: function () { return !!(this.token && this.me); },
    simpan: function (token, me) { this.token = token; this.me = me; this.uid = me.id; API.token = token; ls('sk_tok', token); ls('sk_me', JSON.stringify(me)); },
    simpanToken: function (t) { this.token = t; ls('sk_tok', t); },
    admin: function () { return this.me && this.me.peran === 'admin'; },
    bootTersimpan: function () { try { return JSON.parse(ss('sk_boot_' + this.uid) || 'null'); } catch (e) { return null; } },
    terapkanBoot: function (b) { this.boot = b; if (b.me) { this.me = b.me; ls('sk_me', JSON.stringify(b.me)); } ss('sk_boot_' + this.uid, JSON.stringify(b)); },
    boot: null,
    hapus: function () { Data.hapusSemua(); ss('sk_boot_' + this.uid, null); this.token = ''; this.me = null; this.uid = ''; this.boot = null; API.token = ''; ls('sk_tok', null); ls('sk_me', null); },
    berakhir: function (pesan) { if (!this.token) return; this.hapus(); if (w.App) w.App.keLogin(pesan || 'Sesi berakhir. Silakan masuk lagi.'); }
  };

  /* ---------- API ---------- */
  var API = {
    token: Sesi.token, putus: false, lastMs: 0,
    panggil: function (action, payload, o) {
      o = o || {};
      var self = this, req = { action: action, token: this.token, payload: payload || {} };
      if (o.sesudah) req.payload._sesudah = o.sesudah;
      return this._kirim(req, o, 0).then(function (res) {
        if (res.tokenBaru) { self.token = res.tokenBaru; Sesi.simpanToken(res.tokenBaru); }
        if (res.ms != null) self.lastMs = res.ms;
        if (!res.ok) {
          var er = res.error || {};
          if (er.code === 'AUTH_REQUIRED' && action !== 'auth.login') Sesi.berakhir(er.message);
          throw new ApiError(er.code, er.message, er.fields, er);
        }
        if (!BACA[action] && action !== 'batch') Data.setelahTulis(o.sesudah, res.sesudah);
        return o.lengkap ? res : res.data;
      }, function (err) { throw err instanceof ApiError ? err : new ApiError('JARINGAN', (err && err.message) || 'Koneksi gagal.'); });
    },
    _kirim: function (req, o, coba) {
      var self = this, ctrl = w.AbortController ? new AbortController() : null;
      if (!urlOk()) return Promise.reject(new ApiError('KONFIG', 'Konfigurasi belum lengkap: alamat server belum diisi di js/config.js.'));
      var batas = setTimeout(function () { if (ctrl) ctrl.abort(); }, o.batasMs || 45000);
      var bolehUlang = BACA[req.action] || req.action === 'batch';
      return fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: ctrl ? ctrl.signal : undefined })
        .then(function (r) { clearTimeout(batas); if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function (t) { try { return JSON.parse(t); } catch (e) { throw new Error('Respons server tidak valid. Periksa URL /exec dan akses "Siapa saja".'); } })
        .then(function (res) {
          self.putus = false; Outbox.status();
          if (!res.ok && res.error && res.error.code === 'SERVER_BUSY' && coba < 2) return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
          return res;
        }, function (err) {
          clearTimeout(batas);
          if (bolehUlang && coba < 2) return jeda(600 * (coba + 1)).then(function () { return self._kirim(req, o, coba + 1); });
          self.putus = true; Outbox.status();
          throw new ApiError('JARINGAN', err && err.name === 'AbortError' ? 'Server tidak merespons. Coba lagi.' : 'Tidak dapat terhubung ke server.');
        });
    },
    hangatkan: function () {
      try { if (!urlOk()) return; var t = +ss('sk_warm') || 0; if (Date.now() - t < 240000) return; ss('sk_warm', Date.now()); fetch(CFG.GAS_URL + '?w=app', { mode: 'no-cors' }).catch(function () { }); } catch (e) { }
    }
  };

  /* ---------- Data: SWR + dedupe + epoch + batcher + prefetch ---------- */
  var Data = {
    c: {}, inflight: {}, fresh: false, epoch: 0, dipakai: {}, antre: null, SEGAR: 30000,
    kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    punya: function (a, p) { return !!this.c[this.kunci(a, p)]; },
    ambil: function (a, p, o) {
      o = o || {}; var k = this.kunci(a, p), e = this.c[k], segar = o.ttl == null ? this.SEGAR : o.ttl;
      this.dipakai[k] = 1;
      var luring = API.putus || (typeof navigator !== 'undefined' && navigator.onLine === false);
      if (e && !o.paksa && (!e.tulis || luring)) {       // offline: tampilkan cache walau basi
        if (!luring && (e.basi || Date.now() - e.t > segar)) this._jaringan(a, p, k, true);
        return Promise.resolve(e.d);
      }
      return this._jaringan(a, p, k, false);
    },
    _jaringan: function (a, p, k, latar) {
      var self = this, ep = this.epoch;
      if (this.inflight[k]) return this.inflight[k];
      var pr = this._antre(a, p, latar).then(function (d) {
        delete self.inflight[k];
        if (ep !== self.epoch && latar) return d;
        var lama = self.c[k], h = hashData(d);
        self.c[k] = { d: d, t: Date.now(), h: h };
        self.simpanSesi();
        if (latar && lama && lama.h !== h && self.dipakai[k] && w.Router) w.Router.segarkanDiam();
        return d;
      }, function (er) { delete self.inflight[k]; if (latar) return null; throw er; });
      this.inflight[k] = pr; return pr;
    },
    _antre: function (a, p, diam) {
      var self = this;
      return new Promise(function (ok, gagal) {
        if (!self.antre) { self.antre = []; setTimeout(function () { self._kirimAntre(); }, 0); }
        self.antre.push({ a: a, p: p, ok: ok, gagal: gagal, diam: diam });
      });
    },
    _kirimAntre: function () {
      var q = this.antre; this.antre = null;
      while (q && q.length) {
        var paket = q.splice(0, 10);
        var pl = function (j) { return Data.fresh ? Object.assign({}, j.p, { _fresh: true }) : j.p; };
        if (paket.length === 1) { var j = paket[0]; API.panggil(j.a, pl(j), { diam: j.diam }).then(j.ok, j.gagal); continue; }
        (function (paket) {
          API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: pl(j) }; }) }).then(function (hasil) {
            paket.forEach(function (j, i) {
              var r = hasil[i] || {};
              if (r.tokenBaru) { API.token = r.tokenBaru; Sesi.simpanToken(r.tokenBaru); }
              if (r.ok) j.ok(r.data);
              else { if (r.error && r.error.code === 'AUTH_REQUIRED') Sesi.berakhir(r.error.message); j.gagal(new ApiError((r.error || {}).code, (r.error || {}).message)); }
            });
          }, function (er) { paket.forEach(function (j) { j.gagal(er); }); });
        })(paket);
      }
    },
    setelahTulis: function (minta, hasil) {
      this.epoch++; var c = this.c, self = this;
      Object.keys(c).forEach(function (k) { c[k].basi = true; c[k].tulis = true; });
      (hasil || []).forEach(function (r, i) { var q = minta && minta[i]; if (r && r.ok && q) self.c[self.kunci(q[0], q[1])] = { d: r.data, t: Date.now(), h: hashData(r.data) }; });
      this.simpanSesi();
    },
    hapusSemua: function () { this.c = {}; this.inflight = {}; this.epoch++; this.dipakai = {}; ss('swr_' + Sesi.uid, null); },
    prefetch: function (daftar, segera) {
      var self = this, f = function () { daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]); if (!self.c[k] && !self.inflight[k]) self._jaringan(x[0], x[1] || {}, k, true); }); };
      if (segera) f(); else if (w.requestIdleCallback) requestIdleCallback(f, { timeout: 2500 }); else setTimeout(f, 900);
    },
    simpanSesi: debounce(function () { try { var o = {}; Object.keys(Data.c).sort(function (a, b) { return Data.c[b].t - Data.c[a].t; }).slice(0, 30).forEach(function (k) { o[k] = Data.c[k]; }); ss('swr_' + Sesi.uid, JSON.stringify(o)); } catch (e) { } }, 1200),
    pulihkanSesi: function () { try { var o = JSON.parse(ss('swr_' + Sesi.uid) || '{}'); Object.keys(o).forEach(function (k) { o[k].basi = true; delete o[k].tulis; Data.c[k] = o[k]; }); } catch (e) { } }
  };
  function Q(a, p, o) { return Data.ambil(a, p, o); }
  function T(a, p, o) { return API.panggil(a, p, o); }

  /* ---------- Outbox: draf catatan saat offline ---------- */
  var Outbox = {
    KEY: 'sk_outbox', jalan: false,
    daftar: function () { try { return JSON.parse(ls(this.KEY) || '[]'); } catch (e) { return []; } },
    tulis: function (a) { ls(this.KEY, JSON.stringify(a)); this.status(); },
    tambah: function (item) {
      var a = this.daftar(); a.push(item);
      try { localStorage.setItem(this.KEY, JSON.stringify(a)); } catch (e) {
        if (item.foto) { delete item.foto; a[a.length - 1] = item; try { localStorage.setItem(this.KEY, JSON.stringify(a)); } catch (e2) { return false; } item.tanpaFoto = true; } else return false;
      }
      this.status(); return true;
    },
    status: function () {
      var n = this.daftar().length, b = document.getElementById('banner'); if (!b) return;
      if (!n && !API.putus) { b.hidden = true; return; }
      b.hidden = false;
      b.innerHTML = UI.ic('cloudoff', 'sm') + '<span>' + (n ? n + ' catatan menunggu dikirim' + (API.putus ? ' (offline)' : '') : 'Tidak ada koneksi') + '</span>' + (n ? '<button class="linkbtn" id="btnKirimUlang" style="margin-left:auto">Kirim</button>' : '');
      var kb = document.getElementById('btnKirimUlang'); if (kb) kb.onclick = function () { Outbox.kirim(true); };
    },
    kirim: function (manual) {
      var self = this; if (this.jalan || !Sesi.ada()) return Promise.resolve();
      var a = this.daftar(); if (!a.length) return Promise.resolve();
      this.jalan = true;
      var lanjut = function () {
        var it = self.daftar()[0];
        if (!it) { self.jalan = false; return; }
        return T('catat.simpan', { jenis: it.jenis, id: it.id, data: it.data, foto: it.foto }).then(function () {
          self.tulis(self.daftar().slice(1)); return lanjut();
        }, function (er) {
          if (er.code === 'JARINGAN' || er.code === 'SERVER_BUSY') { self.jalan = false; if (manual) UI.toast('Masih offline. Akan dicoba lagi.', 'info'); return; }
          // galat validasi/izin: buang draf agar antrean tidak macet
          self.tulis(self.daftar().slice(1)); UI.toast('Satu draf ditolak server: ' + er.message, 'err'); return lanjut();
        });
      };
      return Promise.resolve(lanjut()).then(function () { self.jalan = false; if (!self.daftar().length) { if (manual || a.length) UI.toast(a.length + ' catatan terkirim'); if (w.Router) w.Router.muatUlang(); } });
    }
  };
  w.addEventListener('online', function () { Outbox.kirim(false); });
  w.addEventListener('offline', function () { API.putus = true; Outbox.status(); });

  Sesi.init();
  w.Sesi = Sesi; w.API = API; w.Data = Data; w.Q = Q; w.T = T; w.Outbox = Outbox; w.ApiError = ApiError; w.hashData = hashData; w.urlOk = urlOk;
})(window);
