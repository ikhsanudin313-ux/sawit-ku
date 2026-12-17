/* pages.js — semua halaman. Setiap halaman: { judul, nav, back?, statis?, muat(q) → [[aksi,payload]], render(ctx, hasil) → html, bind(ctx, hasil) }
   Kunci data di muat() SAMA dengan yang dipakai render, supaya prefetch dan cache kena. */
(function (w) {
  'use strict';
  var U = w.UI, esc = U.esc, ic = U.ic;
  var HST = { kebun: '', riw: { jenis: '', dari: '', sampai: '', limit: 30 }, lap: { tahun: new Date().getFullYear(), bulan: 0, mode: 'total' } };
  var JN = { panen: ['Panen', 'scale'], pemupukan: ['Pemupukan', 'sprout'], perawatan: ['Perawatan', 'scissors'] };

  // payload bersama (urutan kunci harus tetap agar cache cocok)
  function PDash(k) { return { kebun: k || '' }; }
  function PRiw(k, f) { f = f || HST.riw; return { kebun: k || '', jenis: f.jenis || '', dari: f.dari || '', sampai: f.sampai || '', offset: 0, limit: f.limit || 30 }; }
  function PLap(k) { var l = HST.lap; return { tahun: +l.tahun, bulan: +l.bulan, kebun: k || '' }; }
  w.PDash = PDash; w.PRiw = PRiw;

  function kebunList() { return (Sesi.boot && Sesi.boot.kebun) || []; }
  function chips() {
    var h = '<div class="chips" role="tablist"><button class="chip' + (!HST.kebun ? ' on' : '') + '" data-keb="">Semua Kebun</button>';
    kebunList().forEach(function (k) { h += '<button class="chip' + (HST.kebun === k.id ? ' on' : '') + '" data-keb="' + esc(k.id) + '">' + esc(k.nama) + '</button>'; });
    return h + '</div>';
  }
  function bindChips(ctx) { ctx.on('click', '[data-keb]', function (e, b) { HST.kebun = b.dataset.keb; Router.muatUlang(); }); }
  function skel(n) { var h = ''; for (var i = 0; i < (n || 3); i++) h += '<div class="sk sk-card"></div>'; return h; }
  function empty(ikon, teks) { return '<div class="empty">' + ic(ikon) + '<p>' + esc(teks) + '</p></div>'; }
  function rpC(n) { return '<span class="' + (n < 0 ? 'neg' : '') + '">' + U.rp(n) + '</span>'; }

  function itemHtml(a) {
    var j = JN[a.jenis] || JN.panen;
    return '<a class="item" href="#/detail/' + a.jenis + '/' + encodeURIComponent(a.id) + '"><span class="ico i-' + a.jenis + '">' + ic(j[1]) + '</span><span class="mid"><div class="t">' + esc(a.judul) + '</div><div class="s"><span class="badge b-' + a.jenis + '">' + j[0] + '</span>' + U.tglRel(a.tanggal) + (a.sub ? ' · ' + esc(a.sub) : '') + '</div></span><span class="r ' + (a.nominal < 0 ? 'neg' : 'pos') + '">' + U.rpTanda(a.nominal) + '</span></a>';
  }
  function bars(vals, labels, satuan, cur) {
    var mx = Math.max.apply(null, vals.concat([1])), h = '<div class="bars">';
    vals.forEach(function (v, i) {
      h += '<div class="bar' + (i === cur ? ' cur' : '') + '"><em>' + (v ? U.angka(Math.round(v)) : '') + '</em><i style="height:' + Math.max(2, Math.round(v / mx * 100)) + '%"></i><small>' + esc(labels[i]) + '</small></div>';
    });
    return h + '</div>';
  }

  var P = {};

  /* ---------------- Beranda ---------------- */
  P.beranda = {
    judul: 'Sawit Ku', nav: 'beranda',
    muat: function () { return [['dash.data', PDash(HST.kebun)]]; },
    render: function (ctx, h) {
      var d = h[0], me = Sesi.me || {};
      var out = '<div class="hello card flat"><h2>' + U.salam() + ', ' + esc(me.nama || '') + '</h2><p>' + U.tglPanjang() + '</p></div>' + chips();
      out += '<div class="stats">' +
        '<div class="stat"><div class="k">' + ic('scale', 'sm') + 'Panen bulan ini</div><div class="v">' + U.angka(d.panenKg) + ' kg</div></div>' +
        '<div class="stat"><div class="k">' + ic('wallet', 'sm') + 'Pendapatan</div><div class="v">' + U.rp(d.pendapatan) + '</div></div>' +
        '<div class="stat"><div class="k">' + ic('receipt', 'sm') + 'Biaya</div><div class="v">' + U.rp(d.biaya) + '</div></div>' +
        '<div class="stat' + (d.untung < 0 ? ' neg' : '') + '"><div class="k">' + ic(d.untung < 0 ? 'down' : 'up', 'sm') + (d.untung < 0 ? 'Rugi' : 'Untung') + '</div><div class="v">' + U.rp(d.untung) + '</div></div></div>';
      if (d.pengingat && d.pengingat.length) {
        out += '<div class="card"><h2>' + ic('bell') + 'Pengingat</h2>';
        d.pengingat.forEach(function (r) { out += '<div class="rem' + (r.sisa < 0 ? ' late' : '') + '">' + ic(r.tipe === 'panen' ? 'scale' : 'sprout') + '<span>' + esc(r.teks) + '</span></div>'; });
        out += '</div>';
      }
      var lab = d.grafik.map(function (g) { return U.BLN[+g.bulan.slice(5) - 1]; });
      out += '<div class="card"><h2>' + ic('chart') + 'Panen 6 bulan (kg)</h2>' + bars(d.grafik.map(function (g) { return g.kg; }), lab, 'kg', d.grafik.length - 1) + '</div>';
      out += '<div class="card"><h2>' + ic('history') + 'Catatan terbaru</h2>' + (d.terbaru.length ? '<div class="list">' + d.terbaru.map(itemHtml).join('') + '</div>' : empty('leaf', 'Belum ada catatan. Mulai dari tab Catat.')) + '</div>';
      return out;
    },
    bind: function (ctx) { bindChips(ctx); }
  };

  /* ---------------- Catat ---------------- */
  P.catat = {
    judul: 'Catat', nav: 'catat',
    render: function () {
      var h = '<div class="pgh"><h2>Mau catat apa?</h2></div>';
      [['panen', 'Hasil panen', 'Janjang, berat, harga, ongkos'], ['pemupukan', 'Pemupukan', 'Jenis dan jumlah pupuk, biaya'], ['perawatan', 'Perawatan', 'Pruning, penyiangan, dll']].forEach(function (x) {
        h += '<a class="big" href="#/form/' + x[0] + '"><span class="ico i-' + x[0] + '">' + ic(JN[x[0]][1], 'lg') + '</span><span><b>' + x[1] + '</b><span>' + x[2] + '</span></span></a>';
      });
      var n = Outbox.daftar().length;
      if (n) h += '<div class="warn">' + n + ' catatan masih menunggu dikirim (offline). Akan terkirim otomatis saat online.</div>';
      return h;
    }
  };

  /* ---------------- Form catatan ---------------- */
  var SARAN = { jenis_pupuk: ['NPK', 'Urea', 'KCl', 'Dolomit', 'SP-36', 'Kieserit', 'Organik'], jenis: ['Pruning', 'Penyiangan', 'Semprot gulma', 'Perbaikan jalan', 'Parit / drainase', 'Lainnya'] };
  var FIELD = {
    panen: [['janjang', 'Jumlah janjang', 'number', 'janjang'], ['berat_kg', 'Berat (kg)', 'number'], ['harga_per_kg', 'Harga per kg (Rp)', 'number'], ['ongkos', 'Ongkos panen/angkut (Rp, opsional)', 'number']],
    pemupukan: [['jenis_pupuk', 'Jenis pupuk', 'text'], ['dosis_per_pokok', 'Dosis per pokok (kg)', 'number'], ['jumlah_kg', 'Jumlah total (kg)', 'number'], ['biaya', 'Biaya (Rp)', 'number']],
    perawatan: [['jenis', 'Jenis perawatan', 'text'], ['pelaksana', 'Pelaksana', 'text'], ['biaya', 'Biaya (Rp)', 'number']]
  };
  function uid() { var s = ''; for (var i = 0; i < 4; i++) s += Math.random().toString(36).slice(2, 6); return 'c' + s.slice(0, 15); }
  function kompres(file) {
    return new Promise(function (ok, gagal) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var sk = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * sk); c.height = Math.round(img.height * sk);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
        var q = 0.75, d; do { d = c.toDataURL('image/jpeg', q); q -= 0.1; } while (d.length > 400000 && q > 0.25);
        if (d.length > 440000) return gagal(new Error('Foto terlalu besar'));
        ok({ b64: d.split(',')[1], mime: 'image/jpeg', url: d });
      };
      img.onerror = function () { URL.revokeObjectURL(url); gagal(new Error('Foto tidak bisa dibaca')); };
      img.src = url;
    });
  }
  P.form = {
    judul: function (q) { return (q.edit ? 'Ubah ' : 'Catat ') + (JN[q.jenis] ? JN[q.jenis][0] : ''); },
    nav: 'catat', back: true, statis: true,
    muat: function (q) { return q.id ? [['catat.detail', { jenis: q.jenis, id: q.id }]] : []; },
    render: function (ctx, h) {
      var jenis = ctx.q.jenis; if (!JN[jenis]) return empty('alert', 'Jenis catatan tidak dikenal.');
      var d = h[0] || {}, edit = !!ctx.q.id, kb = kebunList();
      if (edit && !Sesi.admin()) return empty('lock', 'Hanya admin yang boleh mengubah catatan.');
      var out = '<form id="frm" novalidate>';
      out += '<div class="field"><label>Kebun</label><select class="in" name="id_kebun">' + kb.map(function (k) { var s = (d.id_kebun || HST.kebun || kb[0].id) === k.id; return '<option value="' + esc(k.id) + '"' + (s ? ' selected' : '') + '>' + esc(k.nama) + '</option>'; }).join('') + '</select><div class="err" data-f="id_kebun"></div></div>';
      out += '<div class="field"><label>Tanggal</label><input class="in" type="date" name="tanggal" value="' + esc((d.tanggal || U.hariIni()).slice(0, 10)) + '" max="' + U.hariIni() + '"><div class="err" data-f="tanggal"></div></div>';
      FIELD[jenis].forEach(function (f) {
        var v = d[f[0]] == null ? '' : d[f[0]], dl = SARAN[f[0]] ? ' list="dl_' + f[0] + '"' : '';
        out += '<div class="field"><label>' + f[1] + '</label><input class="in" name="' + f[0] + '" type="' + (f[2] === 'number' ? 'number' : 'text') + '"' + (f[2] === 'number' ? ' inputmode="decimal" min="0" step="any"' : ' autocomplete="off" maxlength="60"') + dl + ' value="' + esc(v) + '"><div class="err" data-f="' + f[0] + '"></div></div>';
        if (SARAN[f[0]]) out += '<datalist id="dl_' + f[0] + '">' + SARAN[f[0]].map(function (s) { return '<option value="' + esc(s) + '">'; }).join('') + '</datalist>';
      });
      if (jenis === 'panen') out += '<div class="calc"><span>Pendapatan kotor</span><b id="kotor">Rp 0</b></div><div class="calc"><span>Setelah ongkos</span><b id="bersih">Rp 0</b></div>';
      out += '<div class="field"><label>Catatan (opsional)</label><textarea class="in" name="catatan" maxlength="500">' + esc(d.catatan || '') + '</textarea></div>';
      out += '<div class="field"><label>Foto (opsional)</label><div class="photoin"><button type="button" class="btn btn-outline" id="fKamera">' + ic('camera') + 'Kamera</button><button type="button" class="btn btn-outline" id="fGaleri">' + ic('image') + 'Galeri</button></div><input type="file" id="fileK" accept="image/*" capture="environment" hidden><input type="file" id="fileG" accept="image/*" hidden><div id="prev">' + (d.url_foto ? '<div class="prev"><img src="' + esc(d.url_foto) + '" alt="Foto"><button type="button" id="hapusFoto" aria-label="Hapus foto">' + ic('x', 'sm') + '</button></div>' : '') + '</div><div class="err" data-f="foto"></div></div>';
      out += '<div class="err" id="errUmum"></div><button class="btn btn-primary btn-block" id="btnSimpan" type="submit">' + ic('check') + (edit ? 'Simpan Perubahan' : 'Simpan') + '</button></form>';
      return out;
    },
    bind: function (ctx, h) {
      var jenis = ctx.q.jenis, edit = !!ctx.q.id, frm = U.el('frm'); if (!frm) return;
      var foto = null, hapusFoto = false, id = ctx.q.id || uid();
      function hitung() {
        if (jenis !== 'panen') return;
        var k = (+frm.berat_kg.value || 0) * (+frm.harga_per_kg.value || 0);
        U.el('kotor').textContent = U.rp(k); U.el('bersih').textContent = U.rp(k - (+frm.ongkos.value || 0));
      }
      frm.addEventListener('input', hitung); hitung();
      function ambil(f) { if (!f) return; kompres(f).then(function (r) { foto = r; hapusFoto = false; U.el('prev').innerHTML = '<div class="prev"><img src="' + r.url + '" alt="Foto"><button type="button" id="hapusFoto" aria-label="Hapus foto">' + ic('x', 'sm') + '</button></div>'; }, function (e) { U.toast(e.message, 'err'); }); }
      U.el('fKamera').onclick = function () { U.el('fileK').click(); };
      U.el('fGaleri').onclick = function () { U.el('fileG').click(); };
      U.el('fileK').onchange = function () { ambil(this.files[0]); };
      U.el('fileG').onchange = function () { ambil(this.files[0]); };
      U.el('prev').addEventListener('click', function (e) { if (e.target.closest('#hapusFoto')) { foto = null; hapusFoto = true; U.el('prev').innerHTML = ''; } });
      frm.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = U.el('btnSimpan'), data = {};
        Array.prototype.forEach.call(frm.elements, function (el) { if (el.name) data[el.name] = el.value; });
        frm.querySelectorAll('.err').forEach(function (x) { x.textContent = ''; });
        U.busy(btn, true);
        var payload = { jenis: jenis, id: id, data: data };
        if (foto) payload.foto = { b64: foto.b64, mime: foto.mime };
        if (edit) { payload.edit = true; if (hapusFoto) payload.hapusFoto = true; }
        T('catat.simpan', payload, { sesudah: [['dash.data', PDash('')], ['riwayat.list', PRiw('', { jenis: '', dari: '', sampai: '', limit: 30 })]] }).then(function (r) {
          U.toast(edit ? 'Perubahan tersimpan' : r && r.duplikat ? 'Catatan sudah tersimpan' : 'Catatan tersimpan');
          Router.ke(edit ? '#/detail/' + jenis + '/' + encodeURIComponent(id) : '#/beranda');
        }, function (er) {
          U.busy(btn, false);
          if (er.code === 'JARINGAN' && !edit) {
            var ok = Outbox.tambah({ id: id, jenis: jenis, data: data, foto: foto ? { b64: foto.b64, mime: foto.mime } : undefined, ts: Date.now() });
            if (ok) { U.toast('Offline: disimpan di HP, dikirim saat online', 'info'); Router.ke('#/beranda'); return; }
            U.el('errUmum').textContent = 'Memori HP penuh. Sambungkan internet lalu coba lagi.'; return;
          }
          if (er.fields) Object.keys(er.fields).forEach(function (k) { var t = frm.querySelector('[data-f="' + k + '"]'); if (t) t.textContent = er.fields[k]; });
          U.el('errUmum').textContent = er.message;
        });
      });
    }
  };

  /* ---------------- Detail ---------------- */
  P.detail = {
    judul: 'Detail Catatan', nav: 'riwayat', back: true,
    muat: function (q) { return [['catat.detail', { jenis: q.jenis, id: q.id }]]; },
    render: function (ctx, h) {
      var d = h[0], j = ctx.q.jenis, out = '<div class="card"><h2><span class="badge b-' + j + '">' + JN[j][0] + '</span>' + esc(d.kebun) + '</h2>';
      var kv = function (k, v) { return '<div class="kv"><span>' + k + '</span><b>' + v + '</b></div>'; };
      out += kv('Tanggal', U.tgl(d.tanggal));
      if (j === 'panen') out += kv('Janjang', U.angka(d.janjang)) + kv('Berat', U.angka(d.berat_kg) + ' kg') + kv('Harga per kg', U.rp(d.harga_per_kg)) + kv('Pendapatan kotor', U.rp(d.pendapatan_kotor)) + kv('Ongkos', U.rp(d.ongkos)) + kv('Setelah ongkos', U.rp(d.pendapatan_bersih));
      if (j === 'pemupukan') out += kv('Jenis pupuk', esc(d.jenis_pupuk)) + kv('Dosis per pokok', U.angka(d.dosis_per_pokok) + ' kg') + kv('Jumlah total', U.angka(d.jumlah_kg) + ' kg') + kv('Biaya', U.rp(d.biaya));
      if (j === 'perawatan') out += kv('Jenis', esc(d.jenis)) + kv('Pelaksana', esc(d.pelaksana)) + kv('Biaya', U.rp(d.biaya));
      if (d.catatan) out += kv('Catatan', esc(d.catatan));
      out += kv('Dicatat oleh', esc(d.dibuat_oleh || '-')) + kv('Waktu input', esc(d.waktu_input || '-')) + '</div>';
      if (d.url_foto) out += '<img class="photo" loading="lazy" src="' + esc(d.url_foto) + '" alt="Foto catatan">';
      if (Sesi.admin()) out += '<div class="row2" style="margin-top:14px"><a class="btn btn-outline" href="#/form/' + j + '?id=' + encodeURIComponent(d.id) + '">' + ic('edit') + 'Ubah</a><button class="btn btn-danger" id="btnHapus">' + ic('trash') + 'Hapus</button></div>';
      return out;
    },
    bind: function (ctx) {
      var b = U.el('btnHapus'); if (!b) return;
      b.onclick = function () {
        U.konfirmasi('Hapus catatan ini?', 'Catatan yang dihapus tidak bisa dikembalikan.', 'Hapus', true).then(function (y) {
          if (!y) return; U.busy(b, true, 'Menghapus…');
          T('catat.hapus', { jenis: ctx.q.jenis, id: ctx.q.id }, { sesudah: [['dash.data', PDash('')], ['riwayat.list', PRiw('', { jenis: '', dari: '', sampai: '', limit: 30 })]] }).then(function () { U.toast('Catatan dihapus'); Router.ke('#/riwayat'); }, function (er) { U.busy(b, false); U.toast(er.message, 'err'); });
        });
      };
    }
  };

  /* ---------------- Riwayat ---------------- */
  P.riwayat = {
    judul: 'Riwayat', nav: 'riwayat',
    muat: function () { return [['riwayat.list', PRiw(HST.kebun)]]; },
    render: function (ctx, h) {
      var d = h[0], f = HST.riw, out = chips();
      out += '<div class="seg" role="tablist">' + [['', 'Semua'], ['panen', 'Panen'], ['pemupukan', 'Pupuk'], ['perawatan', 'Rawat']].map(function (x) { return '<button data-jn="' + x[0] + '" class="' + (f.jenis === x[0] ? 'on' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>';
      out += '<div class="filters"><div><label class="lbl">Dari</label><input class="in" type="date" id="fDari" value="' + esc(f.dari) + '"></div><div><label class="lbl">Sampai</label><input class="in" type="date" id="fSampai" value="' + esc(f.sampai) + '"></div></div>';
      out += '<div class="pgh"><span class="hint">' + U.angka(d.total) + ' catatan</span><span class="no-print"><button class="btn btn-ghost btn-sm" id="xXls">' + ic('table', 'sm') + 'Excel</button><button class="btn btn-ghost btn-sm" id="xPdf">' + ic('file', 'sm') + 'PDF</button></span></div>';
      out += '<div class="card">' + (d.items.length ? '<div class="list">' + d.items.map(itemHtml).join('') + '</div>' : empty('search', 'Tidak ada catatan untuk filter ini.')) + '</div>';
      if (d.items.length < d.total) out += '<button class="btn btn-outline btn-block" id="btnMore">Muat lebih banyak</button>';
      return out;
    },
    bind: function (ctx) {
      bindChips(ctx);
      ctx.on('click', '[data-jn]', function (e, b) { HST.riw.jenis = b.dataset.jn; HST.riw.limit = 30; Router.muatUlang(); });
      var dr = U.el('fDari'), sp = U.el('fSampai');
      dr.onchange = function () { HST.riw.dari = dr.value; HST.riw.limit = 30; Router.muatUlang(); };
      sp.onchange = function () { HST.riw.sampai = sp.value; HST.riw.limit = 30; Router.muatUlang(); };
      var m = U.el('btnMore'); if (m) m.onclick = function () { HST.riw.limit += 30; Router.muatUlang(); };
      function ambilSemua() {
        var p = PRiw(HST.kebun); p.limit = 5000; p._fresh = true;
        return API.panggil('riwayat.list', p).then(function (d) { return d.items; });
      }
      var kol = ['Tanggal', 'Jenis', 'Kebun', 'Keterangan', 'Nominal (Rp)', 'Dicatat oleh'];
      function baris(it) { return [it.tanggal, JN[it.jenis][0], it.kebun, it.judul + (it.sub ? ' - ' + it.sub : ''), Math.round(it.nominal), it.oleh]; }
      U.el('xXls').onclick = function () { var b = this; U.busy(b, true, 'Menyiapkan…'); ambilSemua().then(function (it) { U.busy(b, false); w.Ekspor.xls('Riwayat-Sawit-Ku', kol, it.map(baris)); }, function (e) { U.busy(b, false); U.toast(e.message, 'err'); }); };
      U.el('xPdf').onclick = function () { var b = this; U.busy(b, true, 'Menyiapkan…'); ambilSemua().then(function (it) { U.busy(b, false); w.Ekspor.pdf('Riwayat Sawit Ku', kol, it.map(baris), ''); }, function (e) { U.busy(b, false); U.toast(e.message, 'err'); }); };
    }
  };

  /* ---------------- Laporan ---------------- */
  P.laporan = {
    judul: 'Laporan', nav: 'laporan',
    muat: function () { return [['laporan.data', PLap(HST.kebun)]]; },
    render: function (ctx, h) {
      var d = h[0], l = HST.lap, r = d.ringkasan, th = new Date().getFullYear(), out = chips();
      out += '<div class="filters"><select class="in" id="lTahun">' + [0, 1, 2, 3, 4].map(function (i) { var y = th - i; return '<option' + (y === +l.tahun ? ' selected' : '') + '>' + y + '</option>'; }).join('') + '</select><select class="in" id="lBulan"><option value="0">Setahun penuh</option>' + U.BLN_P.map(function (b, i) { return '<option value="' + (i + 1) + '"' + (+l.bulan === i + 1 ? ' selected' : '') + '>' + b + '</option>'; }).join('') + '</select></div>';
      out += '<div class="stats"><div class="stat"><div class="k">Panen</div><div class="v">' + U.angka(r.kg) + ' kg</div></div><div class="stat"><div class="k">Pendapatan kotor</div><div class="v">' + U.rp(r.pendapatanKotor) + '</div></div><div class="stat"><div class="k">Total biaya</div><div class="v">' + U.rp(r.ongkosPanen + r.biayaPerawatan + r.biayaPupuk) + '</div></div><div class="stat' + (r.untung < 0 ? ' neg' : '') + '"><div class="k">' + (r.untung < 0 ? 'Rugi' : 'Untung') + '</div><div class="v">' + U.rp(r.untung) + '</div></div></div>';
      out += '<div class="card"><h2>' + ic('chart') + 'Panen per bulan ' + l.tahun + ' (kg)</h2>' + bars(d.grafikBulanan, U.BLN.map(function (b) { return b.slice(0, 1); }), 'kg', -1) + '</div>';
      out += '<div class="card"><h2>' + ic('tree') + 'Perbandingan kebun</h2><div class="seg"><button data-mode="total" class="' + (l.mode === 'total' ? 'on' : '') + '">Total</button><button data-mode="ha" class="' + (l.mode === 'ha' ? 'on' : '') + '">Per Hektare</button></div><div class="tbw"><table class="tb"><tr><th>Kebun</th><th>Panen (kg)</th><th>Untung</th></tr>';
      d.perKebun.forEach(function (k) {
        var ha = l.mode === 'ha', kg = ha ? k.kgPerHa : k.kg, un = ha ? k.untungPerHa : k.untung;
        out += '<tr><td>' + esc(k.nama) + (ha && !k.luas_ha ? ' <small>(luas?)</small>' : '') + '</td><td>' + (kg == null ? '-' : U.angka(Math.round(kg))) + '</td><td>' + (un == null ? '-' : rpC(un)) + '</td></tr>';
      });
      out += '</table></div></div>';
      out += '<div class="card"><h2>' + ic('calc') + 'Untung-rugi</h2>' + [['Pendapatan kotor', r.pendapatanKotor], ['Ongkos panen', -r.ongkosPanen], ['Biaya perawatan', -r.biayaPerawatan], ['Biaya pupuk', -r.biayaPupuk]].map(function (x) { return '<div class="kv"><span>' + x[0] + '</span><b>' + rpC(x[1]) + '</b></div>'; }).join('') + '<div class="kv"><span><b>' + (r.untung < 0 ? 'Rugi bersih' : 'Untung bersih') + '</b></span><b>' + rpC(r.untung) + '</b></div></div>';
      out += '<div class="row2 no-print"><button class="btn btn-outline" id="lXls">' + ic('table') + 'Excel</button><button class="btn btn-outline" id="lPdf">' + ic('file') + 'PDF</button></div>';
      return out;
    },
    bind: function (ctx, h) {
      bindChips(ctx);
      var d = h[0], l = HST.lap;
      U.el('lTahun').onchange = function () { l.tahun = +this.value; Router.muatUlang(); };
      U.el('lBulan').onchange = function () { l.bulan = +this.value; Router.muatUlang(); };
      ctx.on('click', '[data-mode]', function (e, b) { l.mode = b.dataset.mode; Router.segarkanDiam(true); });
      var judul = 'Laporan ' + (l.bulan ? U.BLN_P[l.bulan - 1] + ' ' : '') + l.tahun;
      var kol = ['Kebun', 'Luas (ha)', 'Panen (kg)', 'Pendapatan kotor', 'Biaya', 'Untung', 'Panen kg/ha', 'Untung/ha'];
      var rows = d.perKebun.map(function (k) { return [k.nama, k.luas_ha, Math.round(k.kg), Math.round(k.pendapatan), Math.round(k.biaya), Math.round(k.untung), k.kgPerHa == null ? '' : Math.round(k.kgPerHa), k.untungPerHa == null ? '' : Math.round(k.untungPerHa)]; });
      var r = d.ringkasan;
      var ring = '<p><b>Pendapatan kotor:</b> ' + esc(U.rp(r.pendapatanKotor)) + ' · <b>Ongkos panen:</b> ' + esc(U.rp(r.ongkosPanen)) + ' · <b>Perawatan:</b> ' + esc(U.rp(r.biayaPerawatan)) + ' · <b>Pupuk:</b> ' + esc(U.rp(r.biayaPupuk)) + ' · <b>' + (r.untung < 0 ? 'Rugi' : 'Untung') + ':</b> ' + esc(U.rp(r.untung)) + '</p>';
      U.el('lXls').onclick = function () { w.Ekspor.xls('Laporan-Sawit-Ku', kol, rows.concat([['TOTAL', '', Math.round(r.kg), Math.round(r.pendapatanKotor), Math.round(r.ongkosPanen + r.biayaPerawatan + r.biayaPupuk), Math.round(r.untung), '', '']])); };
      U.el('lPdf').onclick = function () { w.Ekspor.pdf(judul, kol, rows, ring); };
    }
  };

  /* ---------------- Lainnya ---------------- */
  P.lainnya = {
    judul: 'Lainnya', nav: 'lainnya',
    render: function () {
      var me = Sesi.me || {}, h = '<div class="card flat hello"><h2>' + esc(me.nama) + '</h2><p>' + (me.peran === 'admin' ? 'Admin' : 'Anggota') + '</p></div>';
      var m = function (href, ikon, t, s) { return '<a class="big" href="' + href + '"><span class="ico i-perawatan">' + ic(ikon, 'lg') + '</span><span><b>' + t + '</b><span>' + s + '</span></span></a>'; };
      h += m('#/kebun', 'tree', 'Kebun', Sesi.admin() ? 'Lihat dan tambah kebun' : 'Daftar kebun');
      if (Sesi.admin()) h += m('#/pengguna', 'users', 'Pengguna', 'Anggota keluarga dan PIN') + m('#/pengaturan', 'sliders', 'Pengaturan', 'Interval pengingat dan email') + m('#/impor', 'upload', 'Impor data lama', 'Dari spreadsheet lama');
      h += m('#/pin', 'key', 'Ganti PIN', 'Ubah PIN Anda');
      if (!(w.matchMedia && w.matchMedia('(display-mode: standalone)').matches) && !w.navigator.standalone) {
        var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
        h += '<div class="card flat"><h2>' + ic('download') + 'Pasang di HP</h2><p class="hint" style="margin-bottom:10px">' + (ios ? 'Di Safari: ketuk tombol Bagikan, lalu "Tambahkan ke Layar Utama".' : 'Pasang agar terbuka layar penuh dari ikon di layar HP.') + '</p>' + (ios ? '' : '<button class="btn btn-primary btn-block" id="btnPasang">' + ic('download') + 'Pasang aplikasi</button><p class="hint" id="pasangInfo" style="margin-top:8px"></p>') + '</div>';
      }
      h += '<button class="btn btn-outline btn-block" id="btnKeluar">' + ic('logout') + 'Keluar</button><p class="hint" style="text-align:center;margin-top:12px">Sawit Ku v' + esc((Sesi.boot && Sesi.boot.versi) || '') + '</p>';
      return h;
    },
    bind: function () {
      var bp = U.el('btnPasang');
      if (bp) bp.onclick = function () {
        if (w.App.promptPasang) { var pr = w.App.promptPasang; w.App.promptPasang = null; pr.prompt(); pr.userChoice.then(function (c) { if (c.outcome === 'accepted') U.toast('Aplikasi dipasang'); }); }
        else U.el('pasangInfo').textContent = 'Buka menu ⋮ di Chrome, lalu pilih "Instal aplikasi" atau "Tambahkan ke layar utama".';
      };
      U.el('btnKeluar').onclick = function () { U.konfirmasi('Keluar dari aplikasi?', 'Anda perlu memasukkan PIN lagi untuk masuk.', 'Keluar').then(function (y) { if (y) { Sesi.hapus(); w.App.keLogin(); } }); }; }
  };

  /* ---------------- Kebun ---------------- */
  function sinkronBoot() { return Q('auth.boot', {}).then(function (b) { Sesi.terapkanBoot(b); }); }
  P.kebun = {
    judul: 'Kebun', nav: 'lainnya', back: true,
    muat: function () { return [['kebun.list', {}]]; },
    render: function (ctx, h) {
      var out = Sesi.admin() ? '<button class="btn btn-primary btn-block" id="btnTambah" style="margin-bottom:14px">' + ic('plus') + 'Tambah Kebun</button>' : '';
      out += '<div class="card"><div class="list">' + h[0].map(function (k) {
        return '<button class="item" data-kid="' + esc(k.id) + '"><span class="ico i-perawatan">' + ic('tree') + '</span><span class="mid"><div class="t">' + esc(k.nama) + '</div><div class="s">' + (k.luas_ha ? U.angka(k.luas_ha) + ' ha' : 'Luas belum diisi') + (k.jumlah_pokok ? ' · ' + U.angka(k.jumlah_pokok) + ' pokok' : '') + (k.tahun_tanam ? ' · tanam ' + k.tahun_tanam : '') + '</div></span><span class="st ' + (k.status === 'Nonaktif' ? 'off' : 'on') + '">' + esc(k.status) + '</span></button>';
      }).join('') + '</div></div>';
      return out;
    },
    bind: function (ctx, h) {
      if (!Sesi.admin()) return;
      function form(k) {
        k = k || {};
        var s = U.sheet('<h3>' + (k.id ? 'Ubah Kebun' : 'Tambah Kebun') + '</h3><form id="fKb" novalidate>' +
          [['nama', 'Nama kebun', 'text', k.nama], ['luas_ha', 'Luas (hektare)', 'number', k.luas_ha], ['jumlah_pokok', 'Jumlah pokok', 'number', k.jumlah_pokok], ['tahun_tanam', 'Tahun tanam', 'number', k.tahun_tanam]].map(function (f) { return '<div class="field"><label>' + f[1] + '</label><input class="in" name="' + f[0] + '" type="' + f[2] + '"' + (f[2] === 'number' ? ' inputmode="decimal" step="any"' : '') + ' value="' + esc(f[3] == null ? '' : f[3]) + '"><div class="err" data-f="' + f[0] + '"></div></div>'; }).join('') +
          '<div class="field"><label>Status</label><select class="in" name="status"><option>Aktif</option><option' + (k.status === 'Nonaktif' ? ' selected' : '') + '>Nonaktif</option></select></div><div class="err" id="eu"></div><div class="row2"><button type="button" class="btn btn-outline" data-tutup>Batal</button><button class="btn btn-primary" id="bs">Simpan</button></div></form>');
        s.el.querySelector('#fKb').onsubmit = function (e) {
          e.preventDefault(); var f = e.target, p = { id: k.id || '' }, b = s.el.querySelector('#bs');
          Array.prototype.forEach.call(f.elements, function (x) { if (x.name) p[x.name] = x.value; });
          s.el.querySelectorAll('.err').forEach(function (x) { x.textContent = ''; }); U.busy(b, true);
          T('kebun.simpan', p, { sesudah: [['auth.boot', {}], ['kebun.list', {}]] }).then(function () { s.tutup(); U.toast('Kebun tersimpan'); sinkronBoot().then(function () { Router.muatUlang(); }); }, function (er) { U.busy(b, false); if (er.fields) Object.keys(er.fields).forEach(function (n) { var t = s.el.querySelector('[data-f="' + n + '"]'); if (t) t.textContent = er.fields[n]; }); s.el.querySelector('#eu').textContent = er.message; });
        };
      }
      var t = U.el('btnTambah'); if (t) t.onclick = function () { form(); };
      ctx.on('click', '[data-kid]', function (e, b) { form(h[0].filter(function (k) { return k.id === b.dataset.kid; })[0]); });
    }
  };

  /* ---------------- Pengguna ---------------- */
  P.pengguna = {
    judul: 'Pengguna', nav: 'lainnya', back: true,
    muat: function () { return Sesi.admin() ? [['pengguna.list', {}]] : []; },
    render: function (ctx, h) {
      if (!Sesi.admin()) return empty('lock', 'Hanya admin.');
      return '<button class="btn btn-primary btn-block" id="btnTambah" style="margin-bottom:14px">' + ic('plus') + 'Tambah Anggota</button><div class="card"><div class="list">' + h[0].map(function (u) {
        return '<button class="item" data-uid="' + esc(u.id) + '"><span class="ico i-perawatan">' + ic('user') + '</span><span class="mid"><div class="t">' + esc(u.nama) + '</div><div class="s">' + (u.peran === 'admin' ? 'Admin' : 'Anggota') + '</div></span><span class="st ' + (u.terkunci ? 'lk' : u.status === 'Aktif' ? 'on' : 'off') + '">' + (u.terkunci ? 'Terkunci' : esc(u.status)) + '</span></button>';
      }).join('') + '</div></div>';
    },
    bind: function (ctx, h) {
      if (!Sesi.admin()) return;
      function form(u) {
        u = u || {};
        var s = U.sheet('<h3>' + (u.id ? 'Ubah Pengguna' : 'Tambah Anggota') + '</h3><form id="fU" novalidate><div class="field"><label>Nama</label><input class="in" name="nama" maxlength="30" value="' + esc(u.nama || '') + '"><div class="err" data-f="nama"></div></div><div class="field"><label>Peran</label><select class="in" name="peran"><option value="anggota">Anggota</option><option value="admin"' + (u.peran === 'admin' ? ' selected' : '') + '>Admin</option></select></div><div class="field"><label>Status</label><select class="in" name="status"><option>Aktif</option><option' + (u.status === 'Nonaktif' ? ' selected' : '') + '>Nonaktif</option></select></div><div class="field"><label>' + (u.id ? 'PIN baru (kosongkan jika tidak diubah)' : 'PIN (6 digit)') + '</label><input class="in" name="pin" inputmode="numeric" maxlength="6" autocomplete="off"><div class="err" data-f="pin"></div></div><div class="err" id="eu"></div><div class="row2"><button type="button" class="btn btn-outline" data-tutup>Batal</button><button class="btn btn-primary" id="bs">Simpan</button></div></form>');
        s.el.querySelector('#fU').onsubmit = function (e) {
          e.preventDefault(); var f = e.target, p = { id: u.id || '' }, b = s.el.querySelector('#bs');
          Array.prototype.forEach.call(f.elements, function (x) { if (x.name) p[x.name] = x.value; });
          s.el.querySelectorAll('.err').forEach(function (x) { x.textContent = ''; }); U.busy(b, true);
          T('pengguna.simpan', p, { sesudah: [['pengguna.list', {}]] }).then(function () { s.tutup(); U.toast('Pengguna tersimpan'); Router.muatUlang(); try { localStorage.removeItem('sk_names'); } catch (x) { } }, function (er) { U.busy(b, false); if (er.fields) Object.keys(er.fields).forEach(function (n) { var t = s.el.querySelector('[data-f="' + n + '"]'); if (t) t.textContent = er.fields[n]; }); s.el.querySelector('#eu').textContent = er.message; });
        };
      }
      U.el('btnTambah').onclick = function () { form(); };
      ctx.on('click', '[data-uid]', function (e, b) { form(h[0].filter(function (x) { return x.id === b.dataset.uid; })[0]); });
    }
  };

  /* ---------------- Pengaturan ---------------- */
  P.pengaturan = {
    judul: 'Pengaturan', nav: 'lainnya', back: true, statis: true,
    muat: function () { return Sesi.admin() ? [['pengaturan.get', {}]] : []; },
    render: function (ctx, h) {
      if (!Sesi.admin()) return empty('lock', 'Hanya admin.');
      var d = h[0];
      return '<form id="fP" novalidate><div class="field"><label>Email untuk pengingat</label><input class="in" name="email_pengingat" type="email" value="' + esc(d.email_pengingat) + '" placeholder="nama@email.com"><div class="err" data-f="email_pengingat"></div><div class="hint">Pengingat pupuk/panen dan rekap bulanan dikirim ke email ini.</div></div><div class="field"><label>Interval pemupukan (hari)</label><input class="in" name="interval_pupuk_hari" type="number" inputmode="numeric" value="' + esc(d.interval_pupuk_hari) + '"><div class="err" data-f="interval_pupuk_hari"></div></div><div class="field"><label>Interval panen (hari)</label><input class="in" name="interval_panen_hari" type="number" inputmode="numeric" value="' + esc(d.interval_panen_hari) + '"><div class="err" data-f="interval_panen_hari"></div></div><div class="field"><label>Rekap bulanan lewat email</label><select class="in" name="rekap_bulanan"><option value="ya">Ya</option><option value="tidak"' + (d.rekap_bulanan === 'tidak' ? ' selected' : '') + '>Tidak</option></select></div><div class="err" id="eu"></div><button class="btn btn-primary btn-block" id="bs">Simpan</button></form>';
    },
    bind: function () {
      var f = U.el('fP'); if (!f) return;
      f.onsubmit = function (e) {
        e.preventDefault(); var p = {}, b = U.el('bs');
        Array.prototype.forEach.call(f.elements, function (x) { if (x.name) p[x.name] = x.value; });
        f.querySelectorAll('.err').forEach(function (x) { x.textContent = ''; }); U.busy(b, true);
        T('pengaturan.simpan', p, { sesudah: [['auth.boot', {}]] }).then(function () { U.busy(b, false); U.toast('Pengaturan tersimpan'); sinkronBoot(); }, function (er) { U.busy(b, false); if (er.fields) Object.keys(er.fields).forEach(function (n) { var t = f.querySelector('[data-f="' + n + '"]'); if (t) t.textContent = er.fields[n]; }); U.el('eu').textContent = er.message; });
      };
    }
  };

  /* ---------------- Impor ---------------- */
  P.impor = {
    judul: 'Impor Data Lama', nav: 'lainnya', back: true, statis: true,
    render: function () {
      if (!Sesi.admin()) return empty('lock', 'Hanya admin.');
      return '<div class="warn">Spreadsheet lama hanya dibaca, tidak diubah. Jalankan "Pindai" dulu untuk melihat hasilnya tanpa menyimpan. Pemilik akun Google harus sama.</div><div class="field"><label>Alamat atau ID spreadsheet lama</label><input class="in" id="iSrc" placeholder="https://docs.google.com/spreadsheets/d/…" autocomplete="off"></div><div class="row2"><button class="btn btn-outline" id="iScan">' + ic('search') + 'Pindai</button><button class="btn btn-primary" id="iRun">' + ic('upload') + 'Jalankan</button></div><div id="iOut" style="margin-top:14px"></div>';
    },
    bind: function () {
      if (!Sesi.admin()) return;
      function jalan(dry, btn) {
        var src = U.el('iSrc').value.trim(); if (!src) { U.toast('Isi alamat spreadsheet dulu', 'err'); return; }
        U.busy(btn, true, dry ? 'Memindai…' : 'Mengimpor…');
        T('impor.jalankan', { sumber: src, dryRun: dry }, { batasMs: 120000 }).then(function (r) {
          U.busy(btn, false);
          var h = '<div class="card"><h2>' + (r.dryRun ? 'Hasil pindai (belum disimpan)' : 'Impor selesai') + '</h2><p class="hint">Sumber: ' + esc(r.sumber.nama) + '</p><div class="tbw"><table class="tb"><tr><th>Data</th><th>Sumber</th><th>Tambah</th><th>Lewati</th></tr>';
          Object.keys(r.laporan).forEach(function (k) { var x = r.laporan[k]; h += '<tr><td>' + esc(k) + '</td><td>' + x.sumber + '</td><td>' + x.ditambah + '</td><td>' + x.dilewati + '</td></tr>'; });
          h += '</table></div>' + (r.peringatan || []).map(function (p) { return '<div class="warn" style="margin-top:8px">' + esc(p) + '</div>'; }).join('') + '</div>';
          U.el('iOut').innerHTML = h; if (!r.dryRun) { U.toast('Impor selesai'); sinkronBoot(); }
        }, function (er) { U.busy(btn, false); U.el('iOut').innerHTML = '<div class="warn">' + esc(er.message) + '</div>'; });
      }
      U.el('iScan').onclick = function () { jalan(true, this); };
      U.el('iRun').onclick = function () { var b = this; U.konfirmasi('Jalankan impor?', 'Data baru dari spreadsheet lama akan ditambahkan. Data yang sudah ada tidak digandakan.', 'Impor').then(function (y) { if (y) jalan(false, b); }); };
    }
  };

  /* ---------------- Ganti PIN ---------------- */
  P.pin = {
    judul: 'Ganti PIN', nav: 'lainnya', back: true, statis: true,
    render: function () {
      return '<form id="fG" novalidate>' + [['pinLama', 'PIN lama'], ['pinBaru', 'PIN baru (6 digit)'], ['pinUlang', 'Ulangi PIN baru']].map(function (f) { return '<div class="field"><label>' + f[1] + '</label><input class="in" name="' + f[0] + '" type="password" inputmode="numeric" maxlength="6" autocomplete="off"><div class="err" data-f="' + f[0] + '"></div></div>'; }).join('') + '<div class="hint" style="margin-bottom:12px">Setelah PIN diganti, perangkat lain perlu masuk ulang.</div><div class="err" id="eu"></div><button class="btn btn-primary btn-block" id="bs">Simpan PIN</button></form>';
    },
    bind: function () {
      var f = U.el('fG');
      f.onsubmit = function (e) {
        e.preventDefault(); f.querySelectorAll('.err').forEach(function (x) { x.textContent = ''; });
        if (f.pinBaru.value !== f.pinUlang.value) { f.querySelector('[data-f="pinUlang"]').textContent = 'PIN tidak sama'; return; }
        var b = U.el('bs'); U.busy(b, true);
        T('auth.gantiPin', { pinLama: f.pinLama.value, pinBaru: f.pinBaru.value }, { lengkap: true }).then(function (r) { Sesi.simpanToken(r.data.token); API.token = r.data.token; U.busy(b, false); f.reset(); U.toast('PIN berhasil diganti'); Router.ke('#/lainnya'); }, function (er) { U.busy(b, false); if (er.fields) Object.keys(er.fields).forEach(function (n) { var t = f.querySelector('[data-f="' + n + '"]'); if (t) t.textContent = er.fields[n]; }); U.el('eu').textContent = er.message; });
      };
    }
  };

  /* ---------------- Ekspor ---------------- */
  var Ekspor = {
    sel: function (v) { if (typeof v === 'string' && /^[=+\-@]/.test(v)) v = ' ' + v; return esc(v); },
    tabel: function (kol, baris) {
      return '<table border="1"><tr>' + kol.map(function (k) { return '<th>' + esc(k) + '</th>'; }).join('') + '</tr>' + baris.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + Ekspor.sel(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    },
    xls: function (nama, kol, baris) {
      var html = '<html xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body>' + this.tabel(kol, baris) + '</body></html>';
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel' }));
      a.download = nama + '-' + U.hariIni() + '.xls'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    },
    pdf: function (judul, kol, baris, ringkas) {
      var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
      document.body.appendChild(f);
      var d = f.contentWindow.document; d.open();
      d.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + esc(judul) + '</title><style>body{font:12px sans-serif;color:#111;padding:16px}h1{font-size:18px;color:#00450d}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:4px 6px;text-align:left}th{background:#e5f2e0}</style></head><body><h1>' + esc(judul) + '</h1><p>Dicetak ' + U.tgl(U.hariIni()) + '</p>' + ringkas + this.tabel(kol, baris) + '</body></html>');
      d.close();
      setTimeout(function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { U.toast('Gagal membuka dialog cetak', 'err'); } setTimeout(function () { f.remove(); }, 60000); }, 300);
    }
  };
  w.Ekspor = Ekspor;
  w.Pages = P; w.HST = HST; w.skelHtml = skel; w.sinkronBoot = sinkronBoot;
})(window);
