/* Dolmuş Durağı – 3B modeller
   Bütün araçlar, yolcular ve çevre kodla yapılır: dışarıdan indirilen model ya da görsel yoktur.
   Her model tek parça geometriye birleştirilir (köşe renkli), böylece eski telefonlarda da akıcı çalışır. */
(function () {
  "use strict";
  const V3 = THREE.Vector3;
  const _renk = {};
  // sRGB renk yazısını çizimde kullanılan doğrusal renge çevirir
  function renk(h) { return _renk[h] || (_renk[h] = new THREE.Color(h).convertSRGBToLinear()); }
  function karistir(a, b, t) { const c = new THREE.Color(a).lerp(new THREE.Color(b), t); return "#" + c.getHexString(); }
  function acik(h, t) { return karistir(h, "#ffffff", t); }
  function koyu(h, t) { return karistir(h, "#10142a", t); }

  /* ---------- temel şekiller ---------- */
  // Köşeleri yuvarlak kutu
  function yKutu(w, h, d, r, k) {
    k = k || 2; r = Math.min(r, w / 2, h / 2, d / 2);
    const n = 2 * k + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, nr = g.attributes.normal;
    const yari = [w / 2, h / 2, d / 2], ic = yari.map((v) => v - r);
    const es = (t, e) => { const i = Math.round((t + 0.5) * n); return i <= k ? -yari[e] + r * (i / k) : yari[e] - r * ((n - i) / k); };
    const q = new V3(), c = new V3();
    for (let i = 0; i < p.count; i++) {
      q.set(es(p.getX(i), 0), es(p.getY(i), 1), es(p.getZ(i), 2));
      c.set(Math.max(-ic[0], Math.min(ic[0], q.x)), Math.max(-ic[1], Math.min(ic[1], q.y)), Math.max(-ic[2], Math.min(ic[2], q.z)));
      q.sub(c); if (q.lengthSq() < 1e-9) q.set(nr.getX(i), nr.getY(i), nr.getZ(i)); q.normalize();
      nr.setXYZ(i, q.x, q.y, q.z); p.setXYZ(i, c.x + q.x * r, c.y + q.y * r, c.z + q.z * r);
    }
    return g;
  }
  const kutu = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const silindir = (r1, r2, h, s) => new THREE.CylinderGeometry(r1, r2, h, s || 14);
  const kure = (r, a, b) => new THREE.SphereGeometry(r, a || 14, b || 10);
  const koni = (r, h, s) => new THREE.ConeGeometry(r, h, s || 10);
  function yassi(noktalar, kalin) { // xz düzleminde duran, yukarı bakan düz şekil
    const s = new THREE.Shape(); noktalar.forEach(([x, z], i) => (i ? s.lineTo(x, -z) : s.moveTo(x, -z)));
    const g = new THREE.ExtrudeGeometry(s, { depth: kalin, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g;
  }

  /* ---------- parçaları tek geometriye birleştir ---------- */
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _n3 = new THREE.Matrix3();
  function birlestir(parcalar) {
    let n = 0; const L = parcalar.map((p) => { const g = p.g.index ? p.g.toNonIndexed() : p.g; n += g.attributes.position.count; return g; });
    const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), v = new V3(); let o = 0;
    parcalar.forEach((p, i) => {
      const g = L[i], a = g.attributes.position, b = g.attributes.normal, c = renk(p.r || "#ffffff"), s = p.s || [1, 1, 1], d = p.d || [0, 0, 0], k = p.k || [0, 0, 0];
      _m.compose(new V3(...k), _q.setFromEuler(_e.set(d[0], d[1], d[2])), new V3(...s)); _n3.getNormalMatrix(_m);
      const golge = p.golge; // altı koyu, üstü açık yumuşak geçiş (sahte ortam gölgesi)
      for (let j = 0; j < a.count; j++, o++) {
        v.fromBufferAttribute(a, j).applyMatrix4(_m); P[o * 3] = v.x; P[o * 3 + 1] = v.y; P[o * 3 + 2] = v.z;
        let t = 1; if (golge) t = golge[2] + (1 - golge[2]) * Math.max(0, Math.min(1, (v.y - golge[0]) / (golge[1] - golge[0])));
        v.fromBufferAttribute(b, j).applyMatrix3(_n3).normalize(); N[o * 3] = v.x; N[o * 3 + 1] = v.y; N[o * 3 + 2] = v.z;
        C[o * 3] = c.r * t; C[o * 3 + 1] = c.g * t; C[o * 3 + 2] = c.b * t;
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 3)); g.setAttribute("color", new THREE.BufferAttribute(C, 3));
    return g;
  }

  /* ---------- renkler: gövde ve yolcu aynı rengi paylaşır ---------- */
  const BOYA = [
    { govde: "#FFC21A", tavan: "#FFD45E", ad: "sari" },
    { govde: "#19C3BE", tavan: "#4AD9D4", ad: "turkuaz" },
    { govde: "#F2404B", tavan: "#FF6B73", ad: "kirmizi" },
    { govde: "#4CC24A", tavan: "#76D873", ad: "yesil" },
    { govde: "#3A7BFF", tavan: "#6A9DFF", ad: "mavi" },
    { govde: "#A65BEA", tavan: "#C084F5", ad: "mor" }
  ];
  const GIZLI = { govde: "#8b93a8", tavan: "#c9cfdd" };
  const CAM = "#28405f", TEKER = "#23263a", GRI = "#dfe4ee";

  /* ---------- ok: çatıdaki yön işareti ---------- */
  function okNokta(r) { const b = r * 0.92, s = r * 0.36; return [[0, -r], [b, -r + b], [s, -r + b], [s, r * 0.95], [-s, r * 0.95], [-s, -r + b], [-b, -r + b]]; }
  function okParca(L, r, y, z, renkI) {
    L.push({ g: yassi(okNokta(r * 1.2).map(([x, zz]) => [x * 1.06, zz * 1.02 + r * 0.02]), 0.012), r: "#20263f", k: [0, y, z] });
    L.push({ g: yassi(okNokta(r), 0.026), r: renkI || "#ffffff", k: [0, y, z] });
  }
  function teker(L, x, z, r, g) { L.push({ g: silindir(r, r, g, 16), r: TEKER, d: [0, 0, Math.PI / 2], k: [x, r, z] }, { g: silindir(r * 0.52, r * 0.52, g + 0.02, 10), r: "#e9edf5", d: [0, 0, Math.PI / 2], k: [x, r, z] }); }
  function dama(L, x, y, z1, z2, b) { const n = Math.max(2, Math.round((z2 - z1) / b)), a = (z2 - z1) / n; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) L.push({ g: kutu(0.012, b * 0.92, a), r: (i + j) % 2 ? "#ffffff" : "#20263f", k: [x, y + j * b * 0.92, z1 + a * (i + 0.5)] }); }

  /* ---------- araçlar: ön taraf -z (ekranda yukarı) ---------- */
  function aracGeo(boy, b, gizli, acikTavan) {
    const L = [], G = 0.82, U = boy - 0.14, alt = 0.13;
    const gv = b.govde, acikG = acik(gv, 0.22), koyuG = koyu(gv, 0.28), golge = (y1, y2) => [y1, y2, 0.72];
    const on = -U / 2, ark = U / 2;
    if (boy === 3) { // minibüs
      for (const z of [on + 0.5, ark - 0.52]) for (const x of [-G / 2 + 0.06, G / 2 - 0.06]) teker(L, x, z, 0.155, 0.13);
      L.push({ g: yKutu(G, 0.42, U, 0.13), r: gv, k: [0, alt + 0.21, 0], golge: golge(0.1, 0.5) });
      if (acikTavan) { icHazne(L, G, U - 0.12, 0.01, alt + 0.42, boy, b); L.push({ g: yKutu(G + 0.02, 0.07, U + 0.02, 0.035, 1), r: "#ffffff", k: [0, alt + 0.27, 0] }); farlar(L, G, on, ark, 0.27); return birlestir(L); }
      L.push({ g: yKutu(G - 0.05, 0.36, U - 0.1, 0.12), r: CAM, k: [0, alt + 0.5, 0.01] });
      L.push({ g: yKutu(G - 0.02, 0.15, U - 0.1, 0.07), r: b.tavan, k: [0, alt + 0.715, 0.01] });
      for (let i = 0; i < 4; i++) { const z = on + 0.62 + i * ((U - 1.0) / 3); L.push({ g: yKutu(G + 0.005, 0.32, 0.075, 0.03, 1), r: gv, k: [0, alt + 0.5, z] }); }
      L.push({ g: yKutu(G + 0.02, 0.07, U + 0.02, 0.035, 1), r: "#ffffff", k: [0, alt + 0.27, 0] });
      L.push({ g: yKutu(0.5, 0.1, 0.05, 0.02, 1), r: "#20263f", k: [0, alt + 0.66, on + 0.04] }, { g: kutu(0.36, 0.045, 0.02), r: "#ffd34d", k: [0, alt + 0.66, on + 0.012] });
      farlar(L, G, on, ark, 0.27);
      if (!gizli) { okParca(L, 0.33, alt + 0.79, on + 0.72); okParca(L, 0.2, alt + 0.79, ark - 0.62, "#e9eefb"); }
    } else if (boy === 2) { // klasik dolmuş
      for (const z of [on + 0.42, ark - 0.44]) for (const x of [-G / 2 + 0.05, G / 2 - 0.05]) teker(L, x, z, 0.15, 0.13);
      L.push({ g: yKutu(G, 0.31, U, 0.13), r: gv, k: [0, alt + 0.185, 0], golge: golge(0.1, 0.42) });
      L.push({ g: yKutu(G - 0.16, 0.05, 0.42, 0.025, 1), r: acikG, k: [0, alt + 0.335, on + 0.3] });
      if (acikTavan) { icHazne(L, G - 0.04, 1.2, 0.13, alt + 0.34, boy, b); for (const x of [-G / 2 - 0.002, G / 2 + 0.002]) dama(L, x, alt + 0.15, on + 0.24, ark - 0.24, 0.062); farlar(L, G, on, ark, 0.2); return birlestir(L); }
      L.push({ g: yKutu(G - 0.08, 0.3, 1.12, 0.12), r: CAM, k: [0, alt + 0.42, 0.13] });
      L.push({ g: yKutu(G - 0.11, 0.11, 0.98, 0.05), r: b.tavan, k: [0, alt + 0.575, 0.13] });
      for (const x of [-G / 2 + 0.045, G / 2 - 0.045]) for (const z of [-0.18, 0.2]) L.push({ g: yKutu(0.03, 0.24, 0.07, 0.012, 1), r: gv, k: [x, alt + 0.42, z] });
      if (!gizli) for (const x of [-G / 2 - 0.002, G / 2 + 0.002]) dama(L, x, alt + 0.15, on + 0.24, ark - 0.24, 0.062);
      L.push({ g: yKutu(0.34, 0.09, 0.12, 0.03, 1), r: "#20263f", k: [0, alt + 0.665, 0.52] }, { g: kutu(0.24, 0.04, 0.13), r: "#ffd34d", k: [0, alt + 0.668, 0.52] });
      farlar(L, G, on, ark, 0.2);
      if (!gizli) okParca(L, 0.33, alt + 0.632, 0.05);
    } else { // minik
      for (const z of [on + 0.2, ark - 0.2]) for (const x of [-G / 2 + 0.09, G / 2 - 0.09]) teker(L, x, z, 0.135, 0.12);
      L.push({ g: yKutu(G - 0.08, 0.3, U, 0.14), r: gv, k: [0, alt + 0.18, 0], golge: golge(0.1, 0.42) });
      if (acikTavan) { icHazne(L, G - 0.12, 0.62, 0.05, alt + 0.33, boy, b); farlar(L, G - 0.08, on, ark, 0.19); return birlestir(L); }
      L.push({ g: yKutu(G - 0.17, 0.27, 0.62, 0.12), r: CAM, k: [0, alt + 0.4, 0.05] });
      L.push({ g: yKutu(G - 0.2, 0.11, 0.54, 0.05), r: b.tavan, k: [0, alt + 0.545, 0.05] });
      farlar(L, G - 0.08, on, ark, 0.19);
      if (!gizli) okParca(L, 0.225, alt + 0.602, 0.04);
    }
    return birlestir(L);
  }
  // Üstü açık aracın içi: koyu taban, kenar, ön cam ve boş koltuklar
  function icHazne(L, w, d, z, y, boy, b) {
    L.push({ g: yKutu(w, 0.12, d, 0.05), r: b.tavan, k: [0, y, z] }, { g: yKutu(w - 0.13, 0.06, d - 0.13, 0.03), r: "#2a3352", k: [0, y + 0.045, z] });
    L.push({ g: yKutu(w - 0.06, 0.17, 0.035, 0.015, 1), r: "#a9dcf5", k: [0, y + 0.12, z - d / 2 + 0.03], d: [0.35, 0, 0] });
    for (const [x, , kz] of koltuklar(boy)) L.push({ g: yKutu(0.25, 0.07, 0.25, 0.03, 1), r: "#f4f6ff", k: [x, y + 0.085, kz] }, { g: yKutu(0.25, 0.14, 0.05, 0.02, 1), r: "#dfe5f7", k: [x, y + 0.14, kz + 0.13] });
  }
  function farlar(L, G, on, ark, y) {
    for (const x of [-G / 2 + 0.15, G / 2 - 0.15]) { L.push({ g: kure(0.062, 10, 8), r: "#fff6c4", s: [1, 1, 0.5], k: [x, 0.13 + y, on + 0.008] }); L.push({ g: yKutu(0.12, 0.06, 0.03, 0.014, 1), r: "#ff4052", k: [x, 0.13 + y, ark - 0.004] }); }
    L.push({ g: yKutu(G - 0.06, 0.07, 0.07, 0.03, 1), r: GRI, k: [0, 0.19, on + 0.005] }, { g: yKutu(G - 0.06, 0.07, 0.07, 0.03, 1), r: GRI, k: [0, 0.19, ark - 0.005] });
    L.push({ g: yKutu(0.26, 0.06, 0.02, 0.01, 1), r: "#20263f", k: [0, 0.13 + y, on + 0.002] });
  }
  const _arac = {};
  function arac(boy, r, gizli, acikTavan) { const k = boy + "_" + (gizli ? "g" : r) + (acikTavan ? "a" : ""); return _arac[k] || (_arac[k] = aracGeo(boy, gizli ? GIZLI : BOYA[r], gizli, acikTavan)); }
  const KAPASITE = { 1: 2, 2: 4, 3: 6 };
  // Peronda çatıya oturan yolcuların yerleri (araç uzayında)
  function koltuklar(boy) {
    const y = boy === 3 ? 0.56 : boy === 2 ? 0.48 : 0.47, L = [];
    const sat = boy, a = boy === 3 ? 0.78 : boy === 2 ? 0.5 : 0, z0 = boy === 3 ? 0.12 : boy === 2 ? 0.16 : 0.07;
    for (let i = 0; i < sat; i++) for (const x of [-0.18, 0.18]) L.push([x, y, z0 + (i - (sat - 1) / 2) * a]);
    return L;
  }

  /* ---------- yolcu: gövde kendi rengini giyer, baş ve saç ayrı ---------- */
  let _yolcu = null;
  function yolcu() {
    if (_yolcu) return _yolcu;
    const govde = birlestir([
      { g: silindir(0.085, 0.135, 0.3, 14), r: "#ffffff", k: [0, 0.25, 0], golge: [0.05, 0.4, 0.75] },
      { g: kure(0.088, 14, 8), r: "#ffffff", k: [0, 0.4, 0], s: [1, 0.75, 1] },
      { g: silindir(0.03, 0.034, 0.2, 8), r: "#f1f1f1", k: [-0.125, 0.29, 0], d: [0, 0, -0.35] },
      { g: silindir(0.03, 0.034, 0.2, 8), r: "#f1f1f1", k: [0.125, 0.29, 0], d: [0, 0, 0.35] }
    ]);
    const TEN = ["#ffd9b8", "#e8b088", "#c98d62", "#9a6440"], SAC = ["#3a2a22", "#6b4423", "#1f1c26", "#d9a441", "#8f3b2a", "#e9e4da"];
    const bas = (i) => { const t = TEN[i % 4], s = SAC[(i * 5 + 1) % 6], L = [
      { g: kure(0.125, 16, 12), r: t, k: [0, 0.56, 0] },
      { g: kure(0.131, 16, 10), r: s, k: [0, 0.585, 0.018], s: [1, 0.88, 1] },
      { g: kure(0.115, 12, 10), r: t, k: [0, 0.545, -0.04] },
      { g: kure(0.016, 6, 5), r: "#20263f", k: [-0.045, 0.56, -0.15] }, { g: kure(0.016, 6, 5), r: "#20263f", k: [0.045, 0.56, -0.15] },
      { g: kure(0.04, 8, 6), r: "#2b3150", k: [-0.055, 0.06, -0.02], s: [1, 0.8, 1.5] }, { g: kure(0.04, 8, 6), r: "#2b3150", k: [0.055, 0.06, -0.02], s: [1, 0.8, 1.5] }];
      if (i === 1) L.push({ g: kure(0.055, 10, 8), r: s, k: [0, 0.71, 0.03] }); // topuz
      if (i === 2) L.push({ g: silindir(0.135, 0.135, 0.05, 16), r: "#f5f7ff", k: [0, 0.64, 0] }, { g: kure(0.12, 14, 8), r: "#f5f7ff", k: [0, 0.655, 0], s: [1, 0.6, 1] }, { g: yKutu(0.16, 0.02, 0.1, 0.01, 1), r: "#d5daea", k: [0, 0.63, -0.15] }); // kasket
      return birlestir(L); };
    return (_yolcu = { govde, baslar: [bas(0), bas(1), bas(2), bas(3)] });
  }

  /* ---------- çevre: ağaç, ev, durak, lamba ---------- */
  const _cevre = {};
  function cevre(ad, a, b) {
    const k = ad + "|" + (a || "") + "|" + (b || ""); if (_cevre[k]) return _cevre[k];
    const L = [], ev = (w, h, d, duvar, cati, pencere) => {
      L.push({ g: yKutu(w, h, d, 0.05, 1), r: duvar, k: [0, h / 2, 0], golge: [0, h, 0.82] });
      const n = Math.max(2, Math.round(w / 0.42)), ks = Math.max(1, Math.round(h / 0.62));
      for (let j = 0; j < ks; j++) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (w / n), y = 0.36 + j * 0.58; if (y + 0.14 > h) continue; L.push({ g: yKutu(0.22, 0.27, 0.03, 0.02, 1), r: "#ffffff", k: [x, y, d / 2 + 0.005] }, { g: kutu(0.165, 0.21, 0.03), r: pencere, k: [x, y, d / 2 + 0.014] }); }
      if (cati === "duz") L.push({ g: yKutu(w + 0.1, 0.1, d + 0.1, 0.03, 1), r: "#f7f3ea", k: [0, h + 0.03, 0] });
      else { const s = new THREE.Shape(); s.moveTo(-w / 2 - 0.1, 0); s.lineTo(0, 0.42); s.lineTo(w / 2 + 0.1, 0); const g = new THREE.ExtrudeGeometry(s, { depth: d + 0.18, bevelEnabled: false }); L.push({ g, r: cati, k: [0, h - 0.01, -d / 2 - 0.09] }); }
    };
    if (ad === "agac") { L.push({ g: silindir(0.06, 0.09, 0.4, 8), r: "#8a5a3a", k: [0, 0.2, 0] }); for (const [x, y, z, r, t] of [[0, 0.62, 0, 0.36, 0], [0.16, 0.84, 0.05, 0.26, 0.14], [-0.17, 0.8, -0.05, 0.25, 0.08], [0.02, 1.0, 0, 0.21, 0.24]]) L.push({ g: new THREE.IcosahedronGeometry(r, 1), r: acik(a, t), k: [x, y, z] }); }
    else if (ad === "cam") { L.push({ g: silindir(0.06, 0.08, 0.3, 8), r: "#7a5138", k: [0, 0.15, 0] }); for (let i = 0; i < 3; i++) { L.push({ g: koni(0.4 - i * 0.09, 0.5, 9), r: acik(a, i * 0.08), k: [0, 0.48 + i * 0.29, 0] }); if (b) L.push({ g: koni(0.3 - i * 0.075, 0.27, 9), r: b, k: [0, 0.61 + i * 0.29, 0] }); } }
    else if (ad === "palmiye") { for (let i = 0; i < 6; i++) L.push({ g: silindir(0.055, 0.075, 0.22, 7), r: i % 2 ? "#b98a56" : "#a87848", k: [Math.sin(i * 0.22) * 0.14, 0.1 + i * 0.19, 0] }); for (let i = 0; i < 7; i++) { const t = i / 7 * Math.PI * 2; L.push({ g: yKutu(0.15, 0.035, 0.62, 0.016, 1), r: acik(a, (i % 2) * 0.12), d: [0.42, t, 0], k: [0.14 + Math.sin(t) * 0.27, 1.17, Math.cos(t) * 0.27] }); } for (const [x, z] of [[0.08, 0.1], [0.22, -0.02], [0.1, -0.1]]) L.push({ g: kure(0.06, 8, 6), r: "#8a5a34", k: [x, 1.1, z] }); }
    else if (ad === "kaktus") { L.push({ g: yKutu(0.22, 0.9, 0.22, 0.1, 2), r: a, k: [0, 0.45, 0] }, { g: yKutu(0.34, 0.14, 0.14, 0.06, 1), r: a, k: [0.2, 0.5, 0] }, { g: yKutu(0.14, 0.34, 0.14, 0.06, 1), r: acik(a, 0.1), k: [0.33, 0.64, 0] }, { g: yKutu(0.3, 0.13, 0.13, 0.06, 1), r: a, k: [-0.19, 0.36, 0] }, { g: yKutu(0.13, 0.28, 0.13, 0.06, 1), r: acik(a, 0.1), k: [-0.3, 0.46, 0] }, { g: kure(0.06, 8, 6), r: "#ff7aa8", k: [0, 0.93, 0] }); }
    else if (ad === "peri") { L.push({ g: silindir(0.13, 0.34, 1.0, 9), r: a, k: [0, 0.5, 0] }, { g: koni(0.27, 0.36, 9), r: b, k: [0, 1.12, 0] }, { g: yKutu(0.12, 0.2, 0.05, 0.03, 1), r: "#5a3c2c", k: [0, 0.26, 0.27] }); }
    else if (ad === "balon") { L.push({ g: kure(0.46, 18, 14), r: a, k: [0, 0.8, 0], s: [1, 1.1, 1] }); for (let i = 0; i < 6; i++) L.push({ g: new THREE.SphereGeometry(0.468, 4, 14, i * Math.PI / 3, Math.PI / 6), r: b, k: [0, 0.8, 0], s: [1, 1.1, 1] }); L.push({ g: yKutu(0.2, 0.15, 0.2, 0.03, 1), r: "#a06a3c", k: [0, 0, 0] }); for (const [x, z] of [[-0.08, -0.08], [0.08, -0.08], [-0.08, 0.08], [0.08, 0.08]]) L.push({ g: silindir(0.008, 0.008, 0.32, 4), r: "#5a4636", k: [x * 1.3, 0.2, z * 1.3] }); }
    else if (ad === "lamba") { L.push({ g: silindir(0.025, 0.035, 1.05, 8), r: "#3b4466", k: [0, 0.52, 0] }, { g: silindir(0.07, 0.08, 0.06, 10), r: "#3b4466", k: [0, 0.03, 0] }, { g: kure(0.1, 12, 10), r: a || "#fff3c2", k: [0, 1.12, 0] }, { g: silindir(0.02, 0.085, 0.06, 10), r: "#3b4466", k: [0, 1.22, 0] }); }
    else if (ad === "cicek") { L.push({ g: yKutu(0.7, 0.16, 0.24, 0.04, 1), r: "#c98a5a", k: [0, 0.08, 0] }); for (let i = 0; i < 6; i++) L.push({ g: kure(0.075, 8, 6), r: [a, b, "#ffffff"][i % 3], k: [-0.27 + i * 0.108, 0.2 + (i % 2) * 0.04, (i % 2) * 0.06 - 0.03] }); }
    else if (ad === "bank") { L.push({ g: yKutu(0.7, 0.05, 0.2, 0.02, 1), r: "#c98a4a", k: [0, 0.2, 0] }, { g: yKutu(0.7, 0.16, 0.04, 0.02, 1), r: "#d99a58", k: [0, 0.34, -0.1] }, { g: kutu(0.05, 0.2, 0.18), r: "#3b4466", k: [-0.27, 0.1, 0] }, { g: kutu(0.05, 0.2, 0.18), r: "#3b4466", k: [0.27, 0.1, 0] }); }
    else if (ad === "durak") { L.push({ g: yKutu(1.9, 0.08, 0.72, 0.035, 1), r: a, k: [0, 1.08, 0] }, { g: yKutu(1.94, 0.03, 0.76, 0.014, 1), r: "#ffffff", k: [0, 1.03, 0] }); for (const x of [-0.88, 0.88]) L.push({ g: silindir(0.028, 0.028, 1.05, 8), r: "#e8ecf5", k: [x, 0.52, -0.28] }, { g: silindir(0.028, 0.028, 1.05, 8), r: "#e8ecf5", k: [x, 0.52, 0.28] }); L.push({ g: kutu(1.72, 0.62, 0.02), r: "#bfe6f7", k: [0, 0.58, -0.28] }); }
    else if (ad === "levha") { L.push({ g: silindir(0.028, 0.028, 1.15, 8), r: "#e8ecf5", k: [0, 0.57, 0] }, { g: yKutu(0.44, 0.44, 0.05, 0.05, 1), r: "#ffffff", k: [0, 1.28, 0] }, { g: yKutu(0.38, 0.38, 0.06, 0.04, 1), r: a, k: [0, 1.28, 0.004] }, { g: yKutu(0.24, 0.17, 0.07, 0.03, 1), r: "#ffffff", k: [0, 1.31, 0.006] }, { g: kutu(0.18, 0.06, 0.08), r: a, k: [0, 1.33, 0.006] }, { g: kure(0.025, 8, 6), r: "#ffffff", k: [-0.07, 1.2, 0.03] }, { g: kure(0.025, 8, 6), r: "#ffffff", k: [0.07, 1.2, 0.03] }); }
    else if (ad === "koni") { L.push({ g: yKutu(0.2, 0.03, 0.2, 0.012, 1), r: "#ff7a2f", k: [0, 0.015, 0] }, { g: koni(0.075, 0.28, 12), r: "#ff7a2f", k: [0, 0.16, 0] }, { g: silindir(0.04, 0.052, 0.06, 12), r: "#ffffff", k: [0, 0.16, 0] }); }
    else if (ad === "kedi") { L.push({ g: yKutu(0.12, 0.12, 0.2, 0.055, 2), r: a, k: [0, 0.11, 0.02] }, { g: kure(0.075, 12, 9), r: a, k: [0, 0.21, -0.09] }, { g: koni(0.026, 0.05, 6), r: a, k: [-0.04, 0.285, -0.09] }, { g: koni(0.026, 0.05, 6), r: a, k: [0.04, 0.285, -0.09] }, { g: silindir(0.015, 0.02, 0.18, 6), r: a, k: [0, 0.2, 0.13], d: [0.5, 0, 0] }, { g: kure(0.03, 8, 6), r: "#ffffff", k: [0, 0.195, -0.155] }); }
    else if (ad === "ev") { const [w, h, d] = b.split(",").map(Number), [duvar, cati, pen] = a.split(","); ev(w, h, d, duvar, cati, pen); }
    else if (ad === "bulut") { for (const [x, y, z, r] of [[0, 0, 0, 0.4], [0.42, -0.05, 0.05, 0.3], [-0.42, -0.06, 0, 0.29], [0.16, 0.18, -0.05, 0.28]]) L.push({ g: new THREE.IcosahedronGeometry(r, 2), r: "#ffffff", k: [x, y, z] }); }
    return (_cevre[k] = birlestir(L));
  }

  /* ---------- görünüm: yazı ve simge dokuları ---------- */
  function doku(w, h, ciz) { const c = document.createElement("canvas"); c.width = w; c.height = h; ciz(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; }

  window.Model = { renk, acik, koyu, karistir, yKutu, kutu, silindir, kure, koni, yassi, birlestir, BOYA, GIZLI, arac, koltuklar, KAPASITE, yolcu, cevre, doku, okNokta };
})();
