/* =============================================================
   Musik latar instrumental orisinal, dimainkan langsung oleh browser
   (Web Audio API) — tanpa file mp3, bebas hak cipta.
   Gaya: "islami", "minimalis", "ceria". Tidak perlu diubah.
   ============================================================= */
(function () {
  "use strict";
  var AC = window.AudioContext || window.webkitAudioContext;
  var mtof = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };

  function impuls(ctx, dur) {
    var r = ctx.sampleRate, n = Math.floor(r * dur), b = ctx.createBuffer(2, n, r);
    for (var c = 0; c < 2; c++) {
      var d = b.getChannelData(c);
      for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    }
    return b;
  }

  // ---------- Alat musik ----------
  function buatAlat(ctx, out) {
    var waves = {};
    var wave = function (nama, harm) {
      if (!waves[nama]) waves[nama] = ctx.createPeriodicWave(new Float32Array(harm.length), new Float32Array(harm));
      return waves[nama];
    };
    var noiseBuf = (function () {
      var b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = b.getChannelData(0);
      for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return b;
    })();

    function nada(t, freq, o) {
      var osc = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      if (o.wave) osc.setPeriodicWave(o.wave); else osc.type = o.type || "sine";
      osc.frequency.setValueAtTime(freq, t);
      if (o.detune) osc.detune.value = o.detune;
      f.type = "lowpass"; f.frequency.value = o.cutoff || 6000;
      var a = o.attack || 0.005, d = o.decay || 1, v = o.vel || 0.2;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + a);
      g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
      osc.connect(f); f.connect(g); g.connect(out);
      osc.start(t); osc.stop(t + a + d + 0.05);
    }
    function derau(t, o) {
      var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), d = o.decay || 0.1;
      s.buffer = noiseBuf; f.type = o.filter || "bandpass"; f.frequency.value = o.freq || 2000; f.Q.value = o.q || 1;
      g.gain.setValueAtTime(o.vel || 0.1, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      s.connect(f); f.connect(g); g.connect(out);
      s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02);
    }

    return {
      oud: function (t, m, v) {
        nada(t, mtof(m), { wave: wave("oud", [0, 1, 0.7, 0.45, 0.3, 0.18, 0.1, 0.06]), vel: v || 0.2, decay: 1.4, cutoff: 3000 });
        nada(t, mtof(m), { type: "sine", vel: (v || 0.2) * 0.35, decay: 1.8, detune: 6 });
      },
      piano: function (t, m, v, d) {
        nada(t, mtof(m), { wave: wave("piano", [0, 1, 0.35, 0.12, 0.06, 0.03]), vel: v || 0.15, decay: d || 2.6, cutoff: 2600 });
        nada(t, mtof(m), { type: "sine", vel: (v || 0.15) * 0.3, decay: (d || 2.6) * 1.2, detune: 4 });
      },
      marimba: function (t, m, v) {
        nada(t, mtof(m), { type: "sine", vel: v || 0.25, decay: 0.55 });
        nada(t, mtof(m) * 4, { type: "sine", vel: (v || 0.25) * 0.18, decay: 0.08 });
      },
      uke: function (t, ms, v) {
        ms.forEach(function (m, i) { nada(t + i * 0.018, mtof(m), { type: "triangle", vel: v || 0.06, decay: 0.45, cutoff: 2400 }); });
      },
      bass: function (t, m, v) { nada(t, mtof(m), { type: "sine", vel: v || 0.25, decay: 0.5, attack: 0.01 }); },
      dum: function (t, v) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(55, t + 0.18);
        g.gain.setValueAtTime(v || 0.3, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.4);
      },
      tek: function (t, v) { derau(t, { freq: 3200, q: 1.5, vel: v || 0.08, decay: 0.07 }); },
      shaker: function (t, v) { derau(t, { filter: "highpass", freq: 7000, vel: v || 0.04, decay: 0.05 }); },
      pad: function (ms, v) {
        ms.forEach(function (m, i) {
          var o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
          o.type = "triangle"; o.frequency.value = mtof(m); o.detune.value = i % 2 ? 5 : -5;
          f.type = "lowpass"; f.frequency.value = 700; g.gain.value = v || 0.04;
          o.connect(f); f.connect(g); g.connect(out); o.start();
        });
      }
    };
  }

  // ---------- Komposisi ----------
  var GAYA = {
    // Maqam Hijaz pada D, petikan ala oud + rebana lembut
    islami: {
      bpm: 72, bars: 8, wet: 0.35, pad: [50, 57], padVel: 0.035,
      susun: function (I, add) {
        var skala = [0, 1, 4, 5, 7, 8, 10, 12], akar = 62;
        var A = [[4, 1], [5, .5], [4, .5], [3, 1], [2, .5], [1, .5], [2, 1.5], [1, .5], [0, 2]];
        var B = [[0, .5], [1, .5], [2, 1], [3, 1], [4, 1], [5, 1], [4, .5], [3, .5], [2, 1], [1, 1]];
        var C = [[4, 1], [6, .5], [5, .5], [4, 1], [3, 1], [2, .5], [3, .5], [2, .5], [1, .5], [0, 2]];
        var b = 0;
        [A, B, C, A].forEach(function (frasa) {
          frasa.forEach(function (n) { var m = akar + skala[n[0]]; add(b, function (t) { I.oud(t, m); }); b += n[1]; });
        });
        for (var bar = 0; bar < 8; bar++) {
          var o = bar * 4;
          add(o, function (t) { I.dum(t, 0.3); });
          add(o + 0.5, function (t) { I.tek(t, 0.05); });
          add(o + 1.5, function (t) { I.tek(t, 0.07); });
          add(o + 2, function (t) { I.dum(t, 0.22); });
          add(o + 3, function (t) { I.tek(t, 0.07); });
          if (bar % 2 === 0) add(o, function (t) { I.oud(t, 50, 0.12); });
        }
      }
    },
    // Arpeggio piano tenang: Cmaj7 – Am7 – Fmaj7 – Gsus
    minimalis: {
      bpm: 62, bars: 4, wet: 0.5,
      susun: function (I, add) {
        var ch = [[48, 55, 59, 64, 67], [45, 52, 55, 60, 64], [41, 48, 57, 64, 69], [43, 50, 55, 60, 62]];
        var pola = [0, 1, 2, 3, 4, 3, 2, 1];
        var mel = [[[76, 2], [74, 2]], [[72, 4]], [[69, 2], [72, 2]], [[74, 4]]];
        ch.forEach(function (c, bar) {
          pola.forEach(function (p, i) { var m = c[p]; add(bar * 4 + i * 0.5, function (t) { I.piano(t, m, i === 0 ? 0.15 : 0.09, 2.4); }); });
          var b = bar * 4;
          mel[bar].forEach(function (n) { var m = n[0]; add(b, function (t) { I.piano(t, m, 0.12, 3.5); }); b += n[1]; });
        });
      }
    },
    // Marimba riang + ukulele + shaker: C – G – Am – F – C – F – G – C
    ceria: {
      bpm: 108, bars: 8, wet: 0.15,
      susun: function (I, add) {
        var CH = { C: [60, 64, 67, 72], G: [59, 62, 67, 71], Am: [57, 60, 64, 69], F: [57, 60, 65, 69] };
        var BS = { C: 48, G: 43, Am: 45, F: 41 };
        var prog = ["C", "G", "Am", "F", "C", "F", "G", "C"];
        var mel = [
          [[72, .5], [76, .5], [79, 1], [76, .5], [79, .5], [81, 1]],
          [[79, 1], [76, .5], [74, .5], [74, 1], [0, 1]],
          [[72, .5], [74, .5], [76, 1], [79, .5], [76, .5], [72, 1]],
          [[74, 1.5], [72, .5], [69, 1], [0, 1]],
          [[72, .5], [76, .5], [79, 1], [84, 1], [81, 1]],
          [[81, .5], [79, .5], [77, 1], [76, 1], [74, 1]],
          [[74, .5], [76, .5], [79, 1], [76, .5], [74, .5], [71, 1]],
          [[72, 2], [0, 2]]
        ];
        prog.forEach(function (k, bar) {
          var o = bar * 4, c = CH[k], bs = BS[k];
          [0, 1.5, 2, 3].forEach(function (x, i) { add(o + x, function (t) { I.uke(t, c, i % 2 ? 0.045 : 0.06); }); });
          add(o, function (t) { I.bass(t, bs, 0.28); });
          add(o + 2, function (t) { I.bass(t, bs + 7, 0.2); });
          for (var s = 0.5; s < 4; s += 1) add(o + s, function (t) { I.shaker(t, 0.035); });
          var b = o;
          mel[bar].forEach(function (n) { var m = n[0]; if (m) add(b, function (t) { I.marimba(t, m, 0.24); }); b += n[1]; });
        });
      }
    }
  };

  // ---------- Pemutar ----------
  window.MusikSintetis = function (nama) {
    if (!AC) return null;
    var S = GAYA[nama] || GAYA.minimalis;
    var ctx, master, ev = [], idx = 0, putaran = 0, t0 = 0, timer = null, jalan = false;

    function init() {
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0.0001; master.connect(ctx.destination);
      var comp = ctx.createDynamicsCompressor(); comp.connect(master);
      var bus = ctx.createGain(); bus.connect(comp);
      var conv = ctx.createConvolver(), wet = ctx.createGain();
      conv.buffer = impuls(ctx, 2.8); wet.gain.value = S.wet;
      bus.connect(conv); conv.connect(wet); wet.connect(comp);
      var I = buatAlat(ctx, bus);
      S.susun(I, function (b, f) { ev.push({ b: b, f: f }); });
      ev.sort(function (a, b) { return a.b - b.b; });
      if (S.pad) I.pad(S.pad, S.padVel);
      t0 = ctx.currentTime + 0.15;
    }
    function jadwal() {
      var spb = 60 / S.bpm, len = S.bars * 4 * spb, batas = ctx.currentTime + 0.5;
      for (;;) {
        var e = ev[idx], t = t0 + putaran * len + e.b * spb;
        if (t > batas) break;
        if (t > ctx.currentTime - 0.02) e.f(t);
        if (++idx >= ev.length) { idx = 0; putaran++; }
      }
    }
    function fade(ke, dur) {
      var n = ctx.currentTime;
      master.gain.cancelScheduledValues(n);
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), n);
      master.gain.exponentialRampToValueAtTime(ke, n + dur);
    }

    return {
      get paused() { return !jalan; },
      get konteks() { return ctx; },
      play: function () {
        if (!ctx) init();
        jalan = true;
        var p = ctx.resume();
        fade(0.85, 1.5);
        clearInterval(timer); timer = setInterval(jadwal, 100); jadwal();
        return p;
      },
      pause: function () {
        if (!ctx || !jalan) return;
        jalan = false; clearInterval(timer);
        fade(0.0001, 0.4);
        setTimeout(function () { if (!jalan) ctx.suspend(); }, 450);
      }
    };
  };
})();
