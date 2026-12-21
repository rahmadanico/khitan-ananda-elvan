/* =============================================================
   Logika bersama semua desain. Tidak perlu diubah.
   ============================================================= */
(function () {
  "use strict";
  var C = window.UNDANGAN;
  if (!C) { console.error("config.js belum dimuat"); return; }

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };

  // ---------- Format tanggal ----------
  var TZ = C.zonaWaktu || "Asia/Jakarta";
  var fmt = function (d, opt) { opt.timeZone = TZ; return d.toLocaleString("id-ID", opt); };
  var tanggalPanjang = function (d) { return fmt(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" }); };
  var jam = function (d) { return fmt(d, { hour: "2-digit", minute: "2-digit", hour12: false }).replace(":", "."); };
  var rentangJam = function (a) {
    var s = jam(new Date(a.mulai));
    var e = a.selesai ? jam(new Date(a.selesai)) + " " + (C.labelZona || "") : null;
    return e ? s + " – " + e : s + " " + (C.labelZona || "") + " – Selesai";
  };
  var hijriah = function (d) {
    if (C.tanggalHijriah) return C.tanggalHijriah;
    try {
      var t = new Intl.DateTimeFormat("id-ID-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric", timeZone: TZ }).format(d);
      return /H$/.test(t) ? t : t + " H";
    } catch (e) { return ""; }
  };

  var utama = C.acara[0];
  var tglUtama = new Date(utama.mulai);

  // ---------- Nama tamu dari URL (?to=Nama) ----------
  var q = new URLSearchParams(location.search);
  var tamu = (q.get("to") || q.get("kepada") || "").trim();

  // ---------- Isi field teks ----------
  var field = {
    namaPanggilan: C.namaPanggilan,
    namaLengkap: C.namaLengkap,
    inisial: (C.namaPanggilan || C.namaLengkap || "?").trim().charAt(0).toUpperCase(),
    anakKe: C.anakKe,
    ayah: C.ayah,
    ibu: C.ibu,
    orangTua: C.ayah + " & " + C.ibu,
    tanggal: tanggalPanjang(tglUtama),
    hari: fmt(tglUtama, { weekday: "long" }),
    tgl: fmt(tglUtama, { day: "2-digit" }),
    bulan: fmt(tglUtama, { month: "long" }),
    tahun: fmt(tglUtama, { year: "numeric" }),
    tanggalAngka: fmt(tglUtama, { day: "2-digit", month: "2-digit", year: "numeric" }).replace(/\//g, " . "),
    tanggalHijriah: hijriah(tglUtama),
    jam: rentangJam(utama),
    tempat: utama.tempat,
    alamat: utama.alamat,
    tamu: tamu || "Bapak/Ibu/Saudara/i",
    kutipan: C.kutipan && C.kutipan.teks,
    kutipanSumber: C.kutipan && C.kutipan.sumber,
    doa: C.doa
  };
  $$("[data-field]").forEach(function (el) {
    var k = el.getAttribute("data-field");
    if (field[k] != null) el.textContent = field[k];
  });
  document.title = "Undangan Tasyakuran Khitanan " + C.namaPanggilan + (tamu ? " — untuk " + tamu : "");

  // ---------- Foto ----------
  $$("[data-foto]").forEach(function (img) {
    var wrap = img.closest(".foto-wrap");
    if (C.foto) {
      img.src = (img.getAttribute("data-foto") || "") + C.foto;
      img.alt = C.namaLengkap;
      if (wrap) wrap.classList.add("ada-foto");
    } else {
      img.remove();
    }
  });

  // ---------- Daftar acara ----------
  $$("[data-list='acara']").forEach(function (box) {
    box.innerHTML = C.acara.map(function (a) {
      var d = new Date(a.mulai);
      return '<div class="acara-item reveal">' +
        '<h3 class="acara-judul">' + esc(a.judul) + "</h3>" +
        '<p class="acara-tanggal">' + esc(tanggalPanjang(d)) + "</p>" +
        '<p class="acara-jam">' + esc(rentangJam(a)) + "</p>" +
        '<p class="acara-tempat"><strong>' + esc(a.tempat) + "</strong><br>" + esc(a.alamat) + "</p>" +
        (a.maps ? '<a class="btn acara-maps" href="' + esc(a.maps) + '" target="_blank" rel="noopener">Lihat Lokasi</a>' : "") +
        "</div>";
    }).join("");
  });

  // ---------- Link Maps & Kalender ----------
  var gcalTime = function (d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); };
  var selesaiUtama = utama.selesai ? new Date(utama.selesai) : new Date(tglUtama.getTime() + 3 * 3600e3);
  var gcal = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=" + encodeURIComponent(utama.judul + " " + C.namaPanggilan) +
    "&dates=" + gcalTime(tglUtama) + "/" + gcalTime(selesaiUtama) +
    "&details=" + encodeURIComponent("Tasyakuran khitanan " + C.namaLengkap + ". " + location.href.split("?")[0]) +
    "&location=" + encodeURIComponent(utama.tempat + ", " + utama.alamat);
  $$("[data-link='kalender']").forEach(function (a) { a.href = gcal; a.target = "_blank"; a.rel = "noopener"; });
  $$("[data-link='maps']").forEach(function (a) {
    if (utama.maps) { a.href = utama.maps; a.target = "_blank"; a.rel = "noopener"; } else a.remove();
  });

  // ---------- Hitung mundur ----------
  var cdBox = $$("[data-countdown]");
  var cd = function () {
    var diff = Math.max(0, tglUtama - Date.now());
    var v = {
      hari: Math.floor(diff / 864e5),
      jam: Math.floor(diff / 36e5) % 24,
      menit: Math.floor(diff / 6e4) % 60,
      detik: Math.floor(diff / 1e3) % 60
    };
    $$("[data-cd]").forEach(function (el) {
      var n = v[el.getAttribute("data-cd")];
      el.textContent = n < 10 ? "0" + n : n;
    });
    if (diff === 0) cdBox.forEach(function (b) { b.classList.add("cd-selesai"); });
  };
  if (cdBox.length) { cd(); setInterval(cd, 1000); }

  // ---------- Amplop digital ----------
  var rek = C.rekening || [];
  if (!rek.length && !C.alamatKado) $$("[data-section='hadiah']").forEach(function (s) { s.remove(); });
  $$("[data-list='rekening']").forEach(function (box) {
    box.innerHTML = rek.map(function (r) {
      return '<div class="rek-item reveal">' +
        '<p class="rek-bank">' + esc(r.bank) + "</p>" +
        '<p class="rek-nomor">' + esc(r.nomor) + "</p>" +
        '<p class="rek-nama">a.n. ' + esc(r.nama) + "</p>" +
        '<button type="button" class="btn btn-kecil rek-salin" data-salin="' + esc(r.nomor) + '">Salin Nomor</button>' +
        "</div>";
    }).join("") + (C.alamatKado ?
      '<div class="rek-item reveal">' +
        '<p class="rek-bank">Kirim Kado</p>' +
        '<p class="rek-alamat">' + esc(C.alamatKado) + "</p>" +
        (C.penerimaKado ? '<p class="rek-nama">Penerima: ' + esc(C.penerimaKado) + "</p>" : "") +
        '<button type="button" class="btn btn-kecil rek-salin" data-salin="' + esc((C.penerimaKado ? C.penerimaKado + " - " : "") + C.alamatKado) + '">Salin Alamat</button>' +
      "</div>" : "");
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-salin]");
    if (!b) return;
    var t = b.getAttribute("data-salin");
    var ok = function () { var o = b.textContent; b.textContent = "Tersalin ✓"; setTimeout(function () { b.textContent = o; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { prompt("Salin:", t); });
    else prompt("Salin:", t);
  });

  // ---------- RSVP via WhatsApp ----------
  if (!C.whatsapp) $$("[data-section='rsvp']").forEach(function (s) { s.remove(); });
  var form = $("#rsvp");
  if (form) {
    if (tamu && form.nama) form.nama.value = tamu;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nama = form.nama.value.trim();
      if (!nama) { form.nama.focus(); return; }
      var msg = "Assalamu'alaikum, saya *" + nama + "*\n" +
        "Konfirmasi kehadiran tasyakuran khitanan " + C.namaPanggilan + ":\n" +
        "• Kehadiran: " + form.hadir.value + "\n" +
        (form.hadir.value === "Hadir" ? "• Jumlah tamu: " + form.jumlah.value + " orang\n" : "") +
        (form.ucapan.value.trim() ? "\nUcapan & doa:\n" + form.ucapan.value.trim() : "");
      window.open("https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(msg), "_blank");
    });
    var toggleJumlah = function () {
      var j = $("[data-jumlah]", form);
      if (j) j.style.display = form.hadir.value === "Hadir" ? "" : "none";
    };
    form.hadir.addEventListener("change", toggleJumlah); toggleJumlah();
  }

  // ---------- Musik ----------
  // config.musik bisa berupa teks (berlaku untuk semua desain) atau objek per desain:
  //   "otomatis" = instrumental bawaan (musik.js), "assets/x.mp3" = file sendiri, "" = tanpa musik
  var desain = document.body.getAttribute("data-desain") || "";
  var mc = C.musik;
  var src = typeof mc === "string" ? mc : (mc && (mc[desain] != null ? mc[desain] : mc.semua)) || "";
  var btnMusik = $$("[data-musik]");
  var pemutar = null;
  var ui = function (on) { btnMusik.forEach(function (b) { b.classList.toggle("main", on); }); };
  if (src === "otomatis") {
    if (window.MusikSintetis) pemutar = window.MusikSintetis(document.body.getAttribute("data-gaya") || "");
  } else if (src) {
    var audio = new Audio((btnMusik[0] ? btnMusik[0].getAttribute("data-musik") || "" : "") + src);
    audio.loop = true;
    pemutar = {
      play: function () { return audio.play(); },
      pause: function () { audio.pause(); },
      get paused() { return audio.paused; }
    };
  }
  var putar = function () {
    if (!pemutar) return;
    ui(true);
    Promise.resolve(pemutar.play()).catch(function () { ui(false); });
  };
  var jeda = function () { if (pemutar) { pemutar.pause(); ui(false); } };
  if (pemutar) {
    btnMusik.forEach(function (b) {
      b.addEventListener("click", function () { if (pemutar.paused) putar(); else jeda(); });
    });
    // jeda otomatis saat tamu pindah aplikasi/tab, lanjut saat kembali
    var dijedaOtomatis = false;
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && !pemutar.paused) { dijedaOtomatis = true; jeda(); }
      else if (!document.hidden && dijedaOtomatis) { dijedaOtomatis = false; putar(); }
    });
  } else {
    btnMusik.forEach(function (b) { b.remove(); });
  }
  window.__pemutarMusik = pemutar;

  // ---------- Buka undangan ----------
  $$("[data-buka]").forEach(function (b) {
    b.addEventListener("click", function () {
      document.body.classList.add("terbuka");
      window.scrollTo(0, 0);
      putar();
    });
  });

  // ---------- Animasi muncul saat scroll ----------
  var reveal = function () {
    var els = $$(".reveal:not(.tampil)");
    if (!("IntersectionObserver" in window)) { els.forEach(function (el) { el.classList.add("tampil"); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("tampil"); io.unobserve(x.target); } });
    }, { threshold: 0.15 });
    els.forEach(function (el) { io.observe(el); });
  };
  reveal();
})();
