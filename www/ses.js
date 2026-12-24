/* Dolmuş Durağı – ses ve müzik (tamamı kodla üretilir, telifsiz) */
window.Ses = (function () {
  "use strict";
  let AC = null, ana = null, muzikG = null, ayar = () => ({ ses: true, muzik: true }), sonraki = 0, vurus = 0, saat = null, sus = false;
  function hazirla() {
    try {
      if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); const s = AC.createDynamicsCompressor(); ana = AC.createGain(); ana.gain.value = 0.9; ana.connect(s); s.connect(AC.destination); muzikG = AC.createGain(); muzikG.gain.value = 0.0001; muzikG.connect(ana); }
      if (AC.state === "suspended" && !sus) AC.resume();
      if (!saat) saat = setInterval(muzikTik, 90);
    } catch (e) {}
  }
  function nota(f, b, s, tip, v, f2, hedef, atak) {
    const t = AC.currentTime + b, o = AC.createOscillator(), g = AC.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + s);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (atak || 0.008)); g.gain.exponentialRampToValueAtTime(0.0001, t + s); o.connect(g); g.connect(hedef || ana); o.start(t); o.stop(t + s + 0.03);
  }
  let gur = null;
  function hisirti(b, s, v, f1, f2, tip) { if (!gur) { gur = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = gur.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const t = AC.currentTime + b, k = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); k.buffer = gur; f.type = tip || "bandpass"; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + s); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + s); k.connect(f); f.connect(g); g.connect(ana); k.start(t, Math.random() * 0.5); k.stop(t + s + 0.02); }
  const S = {
    dokun: () => { nota(620, 0, 0.07, "sine", 0.16, 880); },
    cik: () => { nota(120, 0, 0.32, "sawtooth", 0.05, 260); nota(170, 0.02, 0.3, "triangle", 0.13, 420); hisirti(0, 0.28, 0.05, 700, 2400); },
    bin: (i) => { nota(523 * Math.pow(2, [0, 2, 4, 7, 9, 12][(i || 0) % 6] / 12), 0, 0.12, "triangle", 0.17); nota(1046 * Math.pow(2, [0, 2, 4, 7, 9, 12][(i || 0) % 6] / 12), 0, 0.08, "sine", 0.05); },
    kalk: () => { nota(392, 0, 0.1, "square", 0.045); nota(494, 0, 0.1, "square", 0.035); nota(392, 0.13, 0.17, "square", 0.045); nota(494, 0.13, 0.17, "square", 0.035); nota(140, 0.18, 0.5, "sawtooth", 0.04, 320); },
    carp: () => { nota(170, 0, 0.2, "square", 0.1, 60); hisirti(0, 0.16, 0.28, 1800, 300, "lowpass"); nota(330, 0.05, 0.12, "square", 0.04, 250); },
    dolu: () => { nota(220, 0, 0.1, "square", 0.05); nota(196, 0.11, 0.16, "square", 0.05); },
    ac: () => { [660, 880, 1175].forEach((f, i) => nota(f, i * 0.05, 0.16, "triangle", 0.12)); },
    kazan: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => { nota(f, i * 0.09, 0.34, "triangle", 0.2); nota(f / 2, i * 0.09, 0.3, "sine", 0.12); }); hisirti(0.35, 0.5, 0.05, 5000, 9000, "highpass"); },
    kaybet: () => { [392, 349, 311, 262].forEach((f, i) => nota(f, i * 0.16, 0.28, "triangle", 0.17)); },
    yildiz: (i) => { nota([784, 988, 1319][i] || 784, 0, 0.35, "triangle", 0.2); nota(([784, 988, 1319][i] || 784) * 2, 0, 0.22, "sine", 0.07); },
    jeton: () => { nota(1319, 0, 0.07, "square", 0.05); nota(1760, 0.07, 0.2, "square", 0.05); }
  };
  // Neşeli, hafif bir fon müziği: akor + çınlayan ezgi
  const AKOR = [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], EZGI = [12, null, 16, 14, 12, null, 7, null, 9, null, 12, 9, 7, null, null, null, 5, null, 9, 7, 5, null, 4, null, 2, null, 7, 11, 14, null, 11, null];
  function muzikTik() {
    if (!AC || AC.state !== "running") return; const ac = ayar().muzik && !sus; muzikG.gain.setTargetAtTime(ac ? 0.5 : 0.0001, AC.currentTime, 0.25); if (!ac) { sonraki = 0; return; }
    const v = 60 / 112 / 2; if (sonraki < AC.currentTime) sonraki = AC.currentTime + 0.06;
    while (sonraki < AC.currentTime + 0.3) { const b = sonraki - AC.currentTime, i = vurus % 32, a = AKOR[Math.floor(i / 8)], hz = (y) => 261.6 * Math.pow(2, y / 12);
      if (i % 8 === 0) nota(hz(a[0] - 12), b, 0.5, "triangle", 0.16, 0, muzikG); if (i % 8 === 4) nota(hz(a[0] - 5), b, 0.3, "triangle", 0.1, 0, muzikG); if (i % 4 === 2) a.forEach((y) => nota(hz(y), b, 0.16, "sine", 0.05, 0, muzikG));
      const e = EZGI[i]; if (e !== null && !(vurus % 128 >= 96 && i % 2)) { nota(hz(e), b, 0.32, "sine", 0.13, 0, muzikG); nota(hz(e + 12), b, 0.14, "sine", 0.03, 0, muzikG); } vurus++; sonraki += v; }
  }
  return { hazirla, ayarla: (f) => (ayar = f), sustur(b) { sus = b; if (!AC) return; if (b) AC.suspend(); else AC.resume(); }, cal(ad, x) { if (!ayar().ses || sus) return; hazirla(); if (!AC) return; try { S[ad](x); } catch (e) {} } };
})();
