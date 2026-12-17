/* app.js — login, router hash instan, shell, boot tersimpan (F5 tanpa menunggu). */
(function (w) {
  'use strict';
  var U = w.UI, esc = U.esc, ic = U.ic, P = w.Pages;
  var $ = U.el;
  var NAV = [['beranda', 'home', 'Beranda'], ['catat', 'plus-circle', 'Catat'], ['riwayat', 'history', 'Riwayat'], ['laporan', 'chart', 'Laporan'], ['lainnya', 'more', 'Lainnya']];

  /* ---------------- Router ---------------- */
  var Router = {
    seq: 0, cur: null, tm: null,
    parse: function () {
      var h = (location.hash || '#/beranda').slice(2), qi = h.indexOf('?'), q = {}, path = qi < 0 ? h : h.slice(0, qi);
      if (qi >= 0) h.slice(qi + 1).split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
      var seg = path.split('/'), id = seg[0] || 'beranda';
      if (id === 'form') { q.jenis = seg[1]; if (q.id) q.edit = 1; }
      if (id === 'detail') { q.jenis = seg[1]; q.id = decodeURIComponent(seg[2] || ''); }
      return { id: P[id] ? id : 'beranda', q: q };
    },
    ke: function (hash) { if (location.hash === hash) this.tampil(); else location.hash = hash; },
    ctxBaru: function (seq, el, q) {
      var ctx = { el: el, q: q, basi: function () { return seq !== Router.seq; }, subs: [] };
      ctx.on = function (ev, sel, fn) { el.addEventListener(ev, function (e) { var t = e.target.closest(sel); if (t && el.contains(t)) fn(e, t); }); };
      return ctx;
    },
    /* mode: 'nav' (skeleton tertunda + animasi) | 'ulang' (isi lama meredup) | 'diam' (tanpa kedip, gulir tetap) */
    tampil: function (mode) {
      mode = mode || 'nav';
      var r = this.parse(), pg = P[r.id], seq = ++this.seq, isi = $('isi');
      this.cur = r;
      var judul = typeof pg.judul === 'function' ? pg.judul(r.q) : pg.judul;
      $('judul').textContent = judul; document.title = judul + ' · Sawit Ku';
      $('btnBack').hidden = !pg.back;
      document.querySelectorAll('#nav a').forEach(function (a) { a.classList.toggle('on', a.dataset.n === pg.nav); });
      var daftar = pg.muat ? pg.muat(r.q) : [], y = w.scrollY;
      if (mode === 'ulang') isi.classList.add('muat');
      var skelT = null;
      if (mode === 'nav') skelT = setTimeout(function () { if (seq === Router.seq) isi.innerHTML = w.skelHtml(3); }, 90);
      Promise.all(daftar.map(function (x) { return Q(x[0], x[1]); })).then(function (hasil) {
        clearTimeout(skelT); if (seq !== Router.seq) return;
        var el = document.createElement('div'), ctx = Router.ctxBaru(seq, el, r.q);
        if (mode === 'nav') el.className = 'page-in';
        try { el.innerHTML = pg.render(ctx, hasil); } catch (e) { el.innerHTML = '<div class="warn">Gagal menampilkan halaman: ' + esc(e.message) + '</div>'; }
        isi.classList.remove('muat'); isi.innerHTML = ''; isi.appendChild(el);
        if (pg.bind) { try { pg.bind(ctx, hasil); } catch (e) { console.error(e); } }
        if (mode === 'nav') w.scrollTo(0, 0); else w.scrollTo(0, y);
        Router.prefetchTetangga();
      }, function (er) {
        clearTimeout(skelT); if (seq !== Router.seq) return; isi.classList.remove('muat');
        isi.innerHTML = '<div class="empty">' + ic('alert') + '<p>' + esc(er.message) + '</p><button class="btn btn-outline" id="btnCoba" style="margin-top:12px">' + ic('refresh') + 'Coba lagi</button></div>';
        $('btnCoba').onclick = function () { Router.tampil('nav'); };
      });
    },
    muatUlang: function () { this.tampil('ulang'); },
    segarkanDiam: function (langsung) {
      var self = this; clearTimeout(this.tm);
      this.tm = setTimeout(function () { var pg = P[self.cur && self.cur.id]; if (!pg || (pg.statis && !langsung)) return; self.tampil('diam'); }, langsung ? 0 : 120);
    },
    segarkanPaksa: function () {
      Data.fresh = true; Data.setelahTulis(); this.tampil('ulang');
      setTimeout(function () { Data.fresh = false; }, 4000); API.hangatkan();
    },
    /* prefetch menu tetangga saat idle (pola per peran) */
    prefetchTetangga: function () {
      var jenis = ['beranda', 'riwayat', 'laporan'], d = [];
      jenis.forEach(function (id) { var pg = P[id]; if (pg && pg.muat) d = d.concat(pg.muat({})); });
      Data.prefetch(d);
    }
  };
  w.Router = Router;

  /* ---------------- Shell ---------------- */
  var App = {
    gambarShell: function () {
      $('nav').innerHTML = NAV.map(function (n) { return '<a href="#/' + n[0] + '" data-n="' + n[0] + '"><span class="pill">' + ic(n[1]) + '</span>' + n[2] + '</a>'; }).join('');
      $('btnBack').innerHTML = ic('back'); $('btnSegar').innerHTML = ic('refresh');
    },
    tampilkanApp: function () {
      $('login').hidden = true; $('app').hidden = false; this.gambarShell(); Outbox.status();
      Router.tampil('nav'); Outbox.kirim(false);
    },
    keLogin: function (pesan) { $('app').hidden = true; $('login').hidden = false; Login.tampil(pesan); },
    mulai: function () {
      U.sprite();
      $('btnBack').onclick = function () { if (history.length > 1 && !/^#\/(beranda)?$/.test(location.hash)) history.back(); else location.hash = '#/beranda'; };
      $('btnSegar').onclick = function () { Router.segarkanPaksa(); };
      w.addEventListener('hashchange', function () { if ($('app').hidden) return; Router.tampil('nav'); });
      var olahTinggal = function (t) { document.addEventListener('mouseover', t, { passive: true }); document.addEventListener('touchstart', t, { passive: true }); document.addEventListener('focusin', t, { passive: true }); };
      var niat = {};
      olahTinggal(function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#/"]'); if (!a || $('app').hidden) return;
        var id = a.getAttribute('href').slice(2).split(/[?\/]/)[0], pg = P[id];
        if (!pg || !pg.muat || Date.now() - (niat[id] || 0) < 30000) return;
        niat[id] = Date.now(); Data.prefetch(pg.muat({}), true);
      });
      API.hangatkan();
      if (!w.urlOk()) { this.keLogin(); return; }
      if (Sesi.ada()) {
        var b = Sesi.bootTersimpan();
        if (b) {   // 0 menunggu: gambar dari boot & cache tersimpan, segarkan diam-diam
          Sesi.boot = b; Data.pulihkanSesi(); this.tampilkanApp();
          API.panggil('auth.boot', {}, { diam: true }).then(function (nb) {
            if (w.hashData(nb) !== w.hashData(b)) { Sesi.terapkanBoot(nb); Router.segarkanDiam(true); }
          }, function () { });
        } else {
          $('login').hidden = false; $('login').innerHTML = '<div class="empty" style="margin-top:30vh">' + ic('spin', 'spin lg') + '<p>Memuat…</p></div>';
          API.panggil('auth.boot', {}).then(function (nb) { Sesi.terapkanBoot(nb); App.tampilkanApp(); }, function (er) { if (er.code === 'AUTH_REQUIRED') return; App.keLogin(er.message); });
        }
      } else this.keLogin();
    }
  };
  w.App = App;
  w.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); App.promptPasang = e; });

  /* ---------------- Login ---------------- */
  var Login = {
    pin: '', lihat: false, nama: [], sibuk: false, terkunci: false,
    tampil: function (pesan) {
      this.pin = ''; this.lihat = false; this.sibuk = false;
      var cache = null; try { cache = JSON.parse(localStorage.getItem('sk_names') || 'null'); } catch (e) { }
      this.nama = cache || [];
      this.gambar(pesan);
      if (!w.urlOk()) { $('login').insertAdjacentHTML('afterbegin', '<div class="lock">' + ic('alert') + '<span>Konfigurasi belum lengkap: alamat server belum diisi di js/config.js.</span></div>'); return; }
      API.panggil('auth.daftarNama', {}, { diam: true }).then(function (d) {
        try { localStorage.setItem('sk_names', JSON.stringify(d)); } catch (e) { }
        if (JSON.stringify(d) !== JSON.stringify(Login.nama)) { Login.nama = d; Login.isiNama(); }
      }, function (er) { var e = $('lgErr'); if (e && !Login.nama.length) e.textContent = er.message; });
    },
    isiNama: function () {
      var s = $('lgNama'); if (!s) return; var v = s.value;
      s.innerHTML = this.nama.map(function (n) { return '<option value="' + esc(n.id) + '">' + esc(n.nama) + '</option>'; }).join('') || '<option value="">Memuat nama…</option>';
      if (v) s.value = v;
    },
    gambar: function (pesan) {
      var h = '<div class="logo">' + ic('leaf') + '</div><h1>Sawit Ku</h1><p class="sub">Catatan kebun sawit keluarga</p>';
      h += '<div class="lock" id="lgKunci" hidden>' + ic('lock') + '<span id="lgKunciT"></span></div>';
      h += '<div class="field"><label>Nama</label><select class="in" id="lgNama"></select></div><label class="lbl" style="align-self:flex-start">PIN (6 digit)</label>';
      h += '<div class="pinwrap" id="lgPinWrap"><div class="pinrow" id="lgPin"></div></div><div class="err" id="lgErr" style="min-height:20px;text-align:center">' + esc(pesan || '') + '</div>';
      h += '<button class="linkbtn" id="lgLihat">' + ic('eye', 'sm') + '<span>Lihat</span></button>';
      h += '<div class="keypad" id="lgKeys">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'x'].map(function (k) { return k === '' ? '<span></span>' : '<button class="key" data-k="' + k + '" type="button" aria-label="' + (k === 'x' ? 'Hapus' : k) + '">' + (k === 'x' ? ic('backspace') : k) + '</button>'; }).join('') + '</div>';
      $('login').innerHTML = h; this.isiNama(); this.gambarPin();
      $('lgKeys').onclick = function (e) { var b = e.target.closest('[data-k]'); if (b) Login.tekan(b.dataset.k); };
      $('lgLihat').onclick = function () { Login.lihat = !Login.lihat; this.querySelector('span').textContent = Login.lihat ? 'Sembunyikan' : 'Lihat'; Login.gambarPin(); };
    },
    gambarPin: function () {
      var h = ''; for (var i = 0; i < 6; i++) h += '<span class="pinbox' + (i === this.pin.length ? ' on' : '') + '">' + (this.pin[i] ? (this.lihat ? this.pin[i] : '•') : '') + '</span>';
      var e = $('lgPin'); if (e) e.innerHTML = h;
    },
    tekan: function (k) {
      if (this.sibuk || this.terkunci) return;
      if (k === 'x') this.pin = this.pin.slice(0, -1); else if (this.pin.length < 6) this.pin += k;
      var e = $('lgErr'); if (e) e.textContent = '';
      this.gambarPin(); if (this.pin.length === 6) this.kirim();
    },
    kirim: function () {
      var id = $('lgNama').value; if (!id) { $('lgErr').textContent = 'Pilih nama dulu.'; this.pin = ''; this.gambarPin(); return; }
      this.sibuk = true; var pin = this.pin;
      Data.hapusSemua();
      T('auth.login', { id: id, pin: pin }, { lengkap: true, sesudah: [['auth.boot', {}], ['dash.data', w.PDash('')]] }).then(function (res) {
        Sesi.simpan(res.data.token, res.data.me);
        var boot = res.sesudah && res.sesudah[0];
        var fin = function (b) { Sesi.terapkanBoot(b); Login.sibuk = false; location.hash = '#/beranda'; App.tampilkanApp(); };
        if (boot && boot.ok) fin(boot.data); else Q('auth.boot', {}).then(fin);
      }, function (er) {
        Login.sibuk = false; Login.pin = ''; Login.gambarPin();
        $('lgErr').textContent = er.message;
        var wp = $('lgPinWrap'); wp.classList.remove('shake'); void wp.offsetWidth; wp.classList.add('shake');
        if (er.code === 'LOCKED') {
          Login.terkunci = true; $('lgKunci').hidden = false; $('lgKunciT').textContent = er.message; $('lgErr').textContent = '';
          var sampai = er.extra && er.extra.sampai ? er.extra.sampai : Date.now() + 60000;
          setTimeout(function () { Login.terkunci = false; var k = $('lgKunci'); if (k) k.hidden = true; }, Math.max(1000, Math.min(sampai - Date.now(), 900000)));
        }
      });
    }
  };
  // papan ketik fisik
  document.addEventListener('keydown', function (e) {
    if ($('login').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^\d$/.test(e.key)) Login.tekan(e.key); else if (e.key === 'Backspace') Login.tekan('x');
  });
  w.Login = Login;

  document.addEventListener('DOMContentLoaded', function () { App.mulai(); });
})(window);
