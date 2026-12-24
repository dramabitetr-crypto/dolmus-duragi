/* Dolmuş Durağı – 3B sahne
   Otopark, yol, peronlar ve yolcu kuyruğu burada çizilir ve hareket eder. Oyunun kuralları oyun.js'tedir;
   sahne yalnızca "şu aracı şu perona götür", "yolcuyu bindir" gibi istekleri canlandırır. */
window.Sahne = (function () {
  "use strict";
  const M = window.Model, V3 = THREE.Vector3, D2 = Math.PI / 2;
  const ACI = { U: 0, L: D2, D: Math.PI, R: -D2 }, YON = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
  const PARK = 0.78; // peronda araçlar biraz küçülür, böylece 7 peron sığar

  /* ---------- TEMALAR: her 10 durakta bir çevre değişir ---------- */
  const TEMA = [
    { ad: "kasaba", gok: "#aee3ff", yer: "#93d36c", yer2: "#86c860", yol: "#6b7391", cizgi: "#ffffff", lot: "#7d86a6", lot2: "#858eae", kal: "#f6e7c9", kal2: "#ecd9b4", bordur: "#ffffff", gunes: ["#fff0d2", 0.74, -4, 9, 5], hem: ["#ffffff", "#b5a58c", 0.64], agac: [["agac", "#5cbc4c"], ["agac", "#7ccb52"], ["cicek", "#ff6b9d", "#ffd34d"]], ev: ["#ffd9a0,#e5674a,#7cc4e8", "#ffb7a1,#c8504a,#8fd0ee", "#fff0cf,#e08a3c,#7cc4e8", "#bfe3d0,#d9604c,#7cc4e8"] },
    { ad: "sahil", gok: "#7fdcf0", yer: "#ffe3a3", yer2: "#ffdb92", yol: "#66708f", cizgi: "#ffffff", lot: "#7b88a8", lot2: "#8390b0", kal: "#fff3da", kal2: "#f7e4bd", bordur: "#ffffff", gunes: ["#fff4da", 0.78, -4, 10, 4], hem: ["#ffffff", "#d6bd90", 0.64], agac: [["palmiye", "#45b85c"], ["palmiye", "#5cc45a"], ["cicek", "#ff7a59", "#ffffff"]], ev: ["#ffffff,duz,#4aa8d8", "#ffe08a,duz,#4aa8d8", "#9fe0e0,duz,#3f8fc0", "#ffc0b0,duz,#4aa8d8"], deniz: "#39c0dc" },
    { ad: "bahar", gok: "#cdeaff", yer: "#a5dc82", yer2: "#99d274", yol: "#737a98", cizgi: "#ffffff", lot: "#858db0", lot2: "#8d95b8", kal: "#f7e9ec", kal2: "#eed8de", bordur: "#ffffff", gunes: ["#fff0e4", 0.74, 4, 9, 5], hem: ["#ffffff", "#b9a99c", 0.65], agac: [["agac", "#ff9ec4"], ["agac", "#ffb8d4"], ["cicek", "#b98cff", "#ffd34d"]], ev: ["#fff4f0,#e58aa8,#9fd4ee", "#f3e4ff,#a878d8,#9fd4ee", "#ffeccf,#e58aa8,#9fd4ee", "#e2f4ff,#7a9ed8,#9fd4ee"] },
    { ad: "gunbatimi", gok: "#ffb27a", yer: "#e3a25f", yer2: "#d99654", yol: "#6c6488", cizgi: "#fff0d6", lot: "#7f7aa0", lot2: "#8883a8", kal: "#ffdcb2", kal2: "#f5ca98", bordur: "#fff0dc", gunes: ["#ffe6c4", 0.76, -6, 8, 4], hem: ["#fff4ea", "#a88a94", 0.64], agac: [["agac", "#e8843c"], ["agac", "#d9663a"], ["agac", "#f0a63e"]], ev: ["#ffcf96,#b8484a,#ffe9a0", "#f7a878,#8e3f56,#ffe9a0", "#ffe0b4,#b8484a,#ffe9a0", "#e8b090,#7a4668,#ffe9a0"] },
    { ad: "kar", gok: "#cfe6fb", yer: "#f4f9ff", yer2: "#e6f0fb", yol: "#7c8bab", cizgi: "#ffffff", lot: "#8f9dbd", lot2: "#98a6c5", kal: "#ffffff", kal2: "#e9f1fb", bordur: "#ffffff", gunes: ["#f3f6ff", 0.7, 5, 9, 5], hem: ["#ffffff", "#a8b8d4", 0.68], agac: [["cam", "#3f9d7d", "#ffffff"], ["cam", "#4aa886", "#ffffff"], ["cam", "#3a8f78", "#ffffff"]], ev: ["#d9695c,#ffffff,#ffe08a", "#7a9cc8,#ffffff,#ffe08a", "#e0a86a,#ffffff,#ffe08a", "#8fb89a,#ffffff,#ffe08a"], kar: true },
    { ad: "gece", gok: "#232a5e", yer: "#33566a", yer2: "#2d4e62", yol: "#3f4774", cizgi: "#dbe2ff", lot: "#525b8c", lot2: "#5a6396", kal: "#8a90c4", kal2: "#7d83b6", bordur: "#a9b2e8", gunes: ["#f2efff", 0.7, 4, 9, 5], hem: ["#e6e8ff", "#7a78a8", 0.66], agac: [["agac", "#3f8a6a"], ["lamba", "#ffe58a"], ["agac", "#357a60"]], ev: ["#4f5a94,duz,#ffd95e", "#6a4f8e,duz,#ffd95e", "#3f6a94,duz,#ffd95e", "#5a4a80,duz,#ffb35e"], gece: true },
    { ad: "peri", gok: "#ffd3a6", yer: "#ecc08c", yer2: "#e3b47e", yol: "#7d7088", cizgi: "#fff3dc", lot: "#8d8098", lot2: "#9689a1", kal: "#ffe6c4", kal2: "#f5d5aa", bordur: "#fff6e6", gunes: ["#ffe2b4", 0.8, -6, 8, 4], hem: ["#fff0e0", "#a8846e", 0.62], agac: [["peri", "#e9bd90", "#a8623e"], ["peri", "#f0c8a0", "#9a5a3c"], ["kaktus", "#6ab06a"]], ev: ["#f0cba0,duz,#7a4e38", "#e6b98a,duz,#7a4e38", "#f5d6b0,duz,#7a4e38", "#ddb08a,duz,#7a4e38"], balon: true }
  ];

  let R, sahne, kam, tuval, hazir = false, G = 660, Y = 1200, guv = { ust: 60, alt: 120 };
  let mAr, mCev, mGovde, mZemin, gunes, hem, cevreKok, oyunKok, kuyG, kuyB = [], toz, zeminM = null, halka = null, el = null;
  let B = null; // bölüm durumu
  const anim = []; let zaman = 0, once = 0, sarsinti = 0, bosta = 0, dokunCb = null, hizCarpan = 1;
  const kareCb = [];

  /* ---------- yumuşatma ---------- */
  const yum = { dur: (t) => 1 - (1 - t) * (1 - t), gir: (t) => t * t, iki: (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2), geri: (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; }, duz: (t) => t };
  function oynat(sure, fn, bitti, e, gecikme) { const a = { t: -(gecikme || 0), s: Math.max(0.001, sure), fn, bitti, e: yum[e || "duz"] }; anim.push(a); return a; }
  function bekle(sn, fn) { oynat(sn, () => {}, fn); }

  function baslat(c) {
    tuval = c;
    R = new THREE.WebGLRenderer({ canvas: c, antialias: true, powerPreference: "high-performance" });
    R.outputEncoding = THREE.sRGBEncoding; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
    sahne = new THREE.Scene(); kam = new THREE.PerspectiveCamera(24, 1, 1, 120);
    mAr = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 55, specular: 0x2c2c2c });
    mCev = new THREE.MeshLambertMaterial({ vertexColors: true });
    hem = new THREE.HemisphereLight(0xffffff, 0xb5a58c, 0.64); gunes = new THREE.DirectionalLight(0xfff0d2, 0.74);
    gunes.castShadow = true; gunes.shadow.mapSize.set(1536, 1536); gunes.shadow.radius = 3; gunes.shadow.bias = -0.0007; gunes.shadow.normalBias = 0.02; sahne.add(hem, gunes, gunes.target);
    const Yo = M.yolcu(); kuyG = new THREE.InstancedMesh(Yo.govde, new THREE.MeshLambertMaterial({ vertexColors: true }), 34); kuyG.castShadow = true; kuyG.frustumCulled = false; kuyG.setColorAt(0, new THREE.Color(1, 1, 1)); sahne.add(kuyG);
    kuyB = Yo.baslar.map((g) => { const m = new THREE.InstancedMesh(g, mCev, 34); m.castShadow = true; m.frustumCulled = false; sahne.add(m); return m; });
    toz = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.16, 1), new THREE.MeshLambertMaterial({ color: 0xffffff }), 90); toz.setColorAt(0, new THREE.Color(1, 1, 1)); toz.count = 0; toz.frustumCulled = false; toz.L = []; sahne.add(toz);
    halka = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.66, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false })); halka.rotation.x = -D2; halka.visible = false; sahne.add(halka);
    c.addEventListener("pointerdown", dokunuldu);
    hazir = true; once = performance.now(); requestAnimationFrame(dongu);
  }
  function boyutla(g, y, guvenli) {
    G = g; Y = y; if (guvenli) guv = guvenli; if (!hazir) return;
    R.setPixelRatio(pikselOrani()); R.setSize(g, y, false); tuval.style.width = g + "px"; tuval.style.height = y + "px"; kam.aspect = g / y; kadraj(); uyan();
  }

  /* ---------- KADRAJ: içerik, üst çubuk ile alt düğmeler arasına tam sığar ---------- */
  function kadraj() {
    if (!B) return; if (B.demo) { kadrajHesap(52); return; }
    for (const a of [60, 63, 66, 69]) if (kadrajHesap(a) > 0.97) break;
  }
  function kadrajHesap(derece) { // döndürdüğü: yüksekliğin ne kadarı doldu
    const yk = derece * Math.PI / 180, dir = new V3(0, Math.sin(yk), Math.cos(yk)), k = B.kutu, P = [];
    for (const x of [k.x1, k.x2]) for (const z of [k.z1, k.z2]) P.push(new V3(x, 0, z));
    P.push(new V3(k.x1, 0.9, k.z1), new V3(k.x2, 0.9, k.z1));
    const ust = 1 - 2 * guv.ust / Y, alt = -1 + 2 * guv.alt / Y, yan = 1 - 2 * 5 / G; let hedef = new V3((k.x1 + k.x2) / 2, 0, (k.z1 + k.z2) / 2), u = 30; const v = new V3();
    let dolu = 1; for (let i = 0; i < 14; i++) {
      kam.position.copy(hedef).addScaledVector(dir, u); kam.lookAt(hedef); kam.updateMatrixWorld(); kam.updateProjectionMatrix();
      let a = 9, b = -9, c = 9, d = -9; for (const p of P) { v.copy(p).project(kam); a = Math.min(a, v.x); b = Math.max(b, v.x); c = Math.min(c, v.y); d = Math.max(d, v.y); }
      dolu = (d - c) / (ust - alt); u *= Math.max((b - a) / (2 * yan), dolu) * 0.7 + 0.3;
      const dk = (c + d) / 2 - (ust + alt) / 2; hedef.z -= dk * u * Math.tan(kam.fov * Math.PI / 360) / Math.sin(yk);
    }
    B.kamYer = kam.position.clone(); B.kamHedef = hedef; return dolu;
  }

  /* ---------- BÖLÜM KUR ---------- */
  function kur(o) {
    temizle();
    const T = TEMA[o.tema % TEMA.length], sat = o.sat, sut = o.sut, x = sut / 2, z = sat / 2;
    B = { T, sat, sut, demo: !!o.demo, araclar: new Map(), peron: [], kuyruk: [], kuyX: 0, gidiyor: 0,
      yolZ: -z - 0.62, yolX: x + 0.56, altZ: z + 0.52, peronZ: -z - 2.28, cikisZ: -z - 3.72, kuyZ: -z - 4.35 };
    B.yari = Math.max(x + 1.0, o.peron * 0.5 + 0.35, 2.75);
    B.kutu = { x1: -B.yari, x2: B.yari, z1: B.kuyZ - 0.32, z2: B.altZ + 0.36 };
    sahne.background = M.renk(T.gok).clone(); sahne.fog = new THREE.Fog(M.renk(T.gok).clone(), 48, 95);
    hem.color.copy(M.renk(T.hem[0])); hem.groundColor.copy(M.renk(T.hem[1])); hem.intensity = T.hem[2];
    gunes.color.copy(M.renk(T.gunes[0])); gunes.intensity = T.gunes[1]; const oz = -2; gunes.position.set(T.gunes[2] * 2, T.gunes[3] * 2, oz + T.gunes[4] * 2); gunes.target.position.set(0, 0, oz);
    const s = gunes.shadow.camera, q = Math.max(B.yari + 1.5, (sat + 7) / 2 + 0.5); s.left = -q; s.right = q; s.top = q; s.bottom = -q; s.near = 1; s.far = 60; s.updateProjectionMatrix();
    oyunKok = new THREE.Group(); cevreKok = new THREE.Group(); sahne.add(oyunKok, cevreKok);
    zeminKur(T); cevreKur(T, o.tohum || 1);
    for (let i = 0; i < o.peron; i++) B.peron.push({ arac: null, kapali: false });
    if (o.reklamliPeron) B.peron.push({ arac: null, kapali: true });
    peronYerles(false);
    for (const a of o.araclar) { const ar = aracKur(a); if (!o.demo) { ar.g.scale.setScalar(0.01); oynat(0.34, (t) => ar.g.scale.setScalar(Math.max(0.01, t)), null, "geri", 0.05 + (a.hucreler[0][0] + a.hucreler[0][1]) * 0.028); } }
    kadraj(); golge(); uyan();
  }
  function temizle() {
    anim.length = 0; toz.L.length = 0; halka.visible = false; if (el) el.visible = false; sarsinti = 0;
    if (oyunKok) sahne.remove(oyunKok); if (cevreKok) { sahne.remove(cevreKok); cevreKok.traverse((m) => { if (m.isPoints) { m.geometry.dispose(); m.material.dispose(); } else if (m.tekKullanim) { m.geometry.dispose(); if (m.material.map) m.material.map.dispose(); m.material.dispose(); } }); }
    kuyG.count = 0; kuyB.forEach((b) => (b.count = 0));
  }

  /* ---------- zemin: tek tuvalde boyanır ---------- */
  function zeminKur(T) {
    const px = 56, gx = 26, z1 = B.kuyZ - 9, z2 = B.altZ + 9, w = gx * px, h = Math.round((z2 - z1) * px), c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
    const X = (v) => (v + gx / 2) * px, Z = (v) => (v - z1) * px, dik = (x1, a, x2, b, r, f) => { g.fillStyle = f; g.beginPath(); yuv(g, X(x1), Z(a), (x2 - x1) * px, (b - a) * px, r * px); g.fill(); };
    g.fillStyle = T.yer; g.fillRect(0, 0, w, h); let r = tohumlu(B.sat * 31 + B.sut);
    for (let i = 0; i < 420; i++) { g.fillStyle = i % 2 ? T.yer2 : M.acik(T.yer, 0.12); g.globalAlpha = 0.5; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 26, 4 + r() * 12, r() * 3, 0, 7); g.fill(); } g.globalAlpha = 1;
    if (T.deniz) { const d = g.createLinearGradient(0, 0, 0, Z(B.kuyZ - 1.9)); d.addColorStop(0, M.koyu(T.deniz, 0.12)); d.addColorStop(1, T.deniz); g.fillStyle = d; g.fillRect(0, 0, w, Z(B.kuyZ - 2.1)); g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= w; i += 14) g[i ? "lineTo" : "moveTo"](i, Z(B.kuyZ - 2.06) + Math.sin(i / 38) * 6); g.stroke(); g.lineWidth = 3; g.globalAlpha = 0.5; for (let k = 0; k < 40; k++) { const a = r() * w, b = r() * Z(B.kuyZ - 2.7); g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a + 14, b - 7, a + 28, b); g.stroke(); } g.globalAlpha = 1; }
    const yX = B.yolX + 0.46, sx = 13;
    // kaldırım (yolcular)
    dik(-sx, B.kuyZ - 0.62, sx, B.cikisZ + 0.1, 0, T.kal); g.strokeStyle = T.kal2; g.lineWidth = 2.5; for (let i = -sx; i < sx; i += 0.5) { g.beginPath(); g.moveTo(X(i), Z(B.kuyZ - 0.62)); g.lineTo(X(i), Z(B.kuyZ + 0.32)); g.stroke(); } g.beginPath(); g.moveTo(0, Z(B.kuyZ - 0.15)); g.lineTo(w, Z(B.kuyZ - 0.15)); g.stroke();
    // çıkış yolu + peron alanı + çevre yolu
    dik(-sx, B.cikisZ - 0.36, sx, B.cikisZ + 0.46, 0, T.yol); g.strokeStyle = T.cizgi; g.globalAlpha = 0.75; g.lineWidth = 4; g.setLineDash([22, 20]); g.beginPath(); g.moveTo(0, Z(B.cikisZ + 0.05)); g.lineTo(w, Z(B.cikisZ + 0.05)); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    dik(-Math.max(yX, B.yari + 0.1), B.cikisZ, Math.max(yX, B.yari + 0.1), B.yolZ + 0.7, 0.16, M.koyu(T.yol, 0.1));
    dik(-yX, B.yolZ - 0.46, yX, B.altZ + 0.42, 0.62, T.yol);
    g.strokeStyle = T.cizgi; g.globalAlpha = 0.55; g.lineWidth = 3.5; g.setLineDash([16, 16]); g.beginPath(); yuv(g, X(-B.yolX - 0.02), Z(B.yolZ), (B.yolX * 2 + 0.04) * px, (B.altZ - B.yolZ) * px, 0.42 * px); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    // otopark
    const a = B.sut / 2 + 0.07, b = B.sat / 2 + 0.07; g.fillStyle = "rgba(20,24,50,.22)"; g.beginPath(); yuv(g, X(-a - 0.02), Z(-b + 0.05), (a * 2 + 0.04) * px, b * 2 * px, 0.3 * px); g.fill();
    dik(-a, -b, a, b, 0.26, T.lot); g.save(); g.beginPath(); yuv(g, X(-a), Z(-b), a * 2 * px, b * 2 * px, 0.26 * px); g.clip();
    for (let i = 0; i < B.sat; i++) for (let j = 0; j < B.sut; j++) if ((i + j) % 2) { g.fillStyle = T.lot2; g.fillRect(X(j - B.sut / 2), Z(i - B.sat / 2), px, px); } g.restore();
    g.strokeStyle = T.bordur; g.lineWidth = 5; g.beginPath(); yuv(g, X(-a), Z(-b), a * 2 * px, b * 2 * px, 0.26 * px); g.stroke();
    const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    zeminM = new THREE.Mesh(new THREE.PlaneGeometry(gx, z2 - z1), new THREE.MeshLambertMaterial({ map: t })); zeminM.rotation.x = -D2; zeminM.position.set(0, 0, (z1 + z2) / 2); zeminM.receiveShadow = true; zeminM.tekKullanim = true; cevreKok.add(zeminM);
    const uz = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshLambertMaterial({ color: M.renk(T.deniz && B.demo ? T.yer : T.yer) })); uz.rotation.x = -D2; uz.position.y = -0.02; uz.tekKullanim = true; cevreKok.add(uz);
  }
  function yuv(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function tohumlu(a) { a >>>= 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- çevre: evler, ağaçlar (hepsi tek parça) ---------- */
  function cevreKur(T, th) {
    const L = [], r = tohumlu(th * 977 + 5), ek = (geo, x, z, d, s) => L.push({ geo, x, z, d: d || 0, s: s || 1 });
    const ez = B.kuyZ - 1.35, sx = 9.5; let x = -sx;
    if (!T.deniz) while (x < sx) { const w = 1.05 + r() * 0.75, h = 0.95 + r() * 0.95; if (r() < 0.78) ek(M.cevre("ev", T.ev[Math.floor(r() * T.ev.length)], `${w.toFixed(1)},${h.toFixed(1)},0.8`), x + w / 2, ez - 0.35); else { const a = T.agac[0]; ek(M.cevre(...a), x + w / 2, ez, r() * 6, 1.05 + r() * 0.3); } x += w + 0.16 + r() * 0.25; }
    else { for (let i = -9; i < 9; i += 1.7) ek(M.cevre(...T.agac[Math.floor(r() * 2)]), i + r() * 0.8, ez + 0.35, r() * 6, 0.95 + r() * 0.3); for (const [a, b] of [[-3.4, -2.6], [2.2, -3.4], [5.5, -2.5]]) L.push({ geo: yelkenli(), x: a, z: ez + b, d: r() * 1.2 - 0.6, s: 1 }); }
    for (let i = 0; i < 26; i++) { const yan = i % 2 ? 1 : -1, a = B.yolX + 1.05 + r() * 6, b = B.yolZ + r() * (B.altZ - B.yolZ + 6) + 0.2; ek(M.cevre(...T.agac[Math.floor(r() * T.agac.length)]), yan * a, b, r() * 6, 0.85 + r() * 0.5); }
    for (let i = 0; i < 12; i++) ek(M.cevre(...T.agac[Math.floor(r() * T.agac.length)]), (r() - 0.5) * (B.yolX * 2 + 1), B.altZ + 1.15 + r() * 3.2, r() * 6, 0.75 + r() * 0.4);
    ek(M.cevre("levha", "#2f9e62"), -B.yari + 0.18, B.kuyZ - 0.42, 0, 0.82);
    ek(M.cevre("bank"), B.yari - 0.55, B.kuyZ - 0.45, 0, 0.85); ek(M.cevre("kedi", ["#f2a24a", "#8a8fa6", "#ffffff", "#3b3f58"][th % 4]), B.yari - 1.15, B.kuyZ - 0.46, 2.4, 1.05);
    ek(M.cevre("lamba", T.gece ? "#ffe58a" : "#fff6d0"), -B.yolX - 0.7, B.altZ - 0.4); ek(M.cevre("lamba", T.gece ? "#ffe58a" : "#fff6d0"), B.yolX + 0.7, B.yolZ + 0.9);
    const P = L.map((o) => { const g = o.geo.clone(); g.applyMatrix4(new THREE.Matrix4().compose(new V3(o.x, 0, o.z), new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), o.d), new V3(o.s, o.s, o.s))); return g; });
    let n = 0; P.forEach((g) => (n += g.attributes.position.count)); const bg = new THREE.BufferGeometry(); for (const ad of ["position", "normal", "color"]) { const A = new Float32Array(n * 3); let o = 0; for (const g of P) { A.set(g.attributes[ad].array, o); o += g.attributes[ad].array.length; } bg.setAttribute(ad, new THREE.BufferAttribute(A, 3)); }
    P.forEach((g) => g.dispose()); const m = new THREE.Mesh(bg, mCev.clone()); m.castShadow = true; m.receiveShadow = true; m.tekKullanim = true; cevreKok.add(m);
    if (T.balon) for (const [a, h, zz, r1, r2] of [[-2.6, 3.2, ez - 1.6, "#ff5a5f", "#ffd34d"], [2.4, 4.1, ez - 2.4, "#3a7bff", "#ffffff"]]) { const b = new THREE.Mesh(M.cevre("balon", r1, r2), mCev); b.position.set(a, h, zz); b.suzul = a; cevreKok.add(b); }
    if (T.kar || T.gece || T.ad === "bahar") { const n2 = 90, a = new Float32Array(n2 * 3); for (let i = 0; i < n2; i++) { a[i * 3] = (r() - 0.5) * 16; a[i * 3 + 1] = r() * 8; a[i * 3 + 2] = (r() - 0.5) * (B.sat + 12); } const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color: T.kar ? 0xffffff : T.gece ? 0xffef9e : 0xff9ec4, size: T.gece ? 0.09 : 0.13, transparent: true, opacity: 0.9, map: nokta(), depthWrite: false })); p.hava = T.gece ? 0.12 : T.kar ? 0.9 : 0.7; p.tekKullanim = false; cevreKok.add(p); }
  }
  let _nokta = null; function nokta() { return _nokta || (_nokta = M.doku(32, 32, (g) => { const q = g.createRadialGradient(16, 16, 0, 16, 16, 15); q.addColorStop(0, "#fff"); q.addColorStop(0.55, "#fff"); q.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = q; g.fillRect(0, 0, 32, 32); })); }
  let _yelken = null; function yelkenli() { if (_yelken) return _yelken; const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, 0.95); s.lineTo(0.55, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }); return (_yelken = M.birlestir([{ g: M.yKutu(0.95, 0.2, 0.36, 0.09, 2), r: "#e5533d", k: [0, 0.1, 0] }, { g: M.yKutu(0.8, 0.05, 0.28, 0.02, 1), r: "#f7e2bd", k: [0, 0.21, 0] }, { g: M.silindir(0.02, 0.02, 1.1, 6), r: "#7a5138", k: [0, 0.72, 0] }, { g, r: "#ffffff", k: [0.04, 0.3, 0] }, { g, r: "#ffd34d", k: [-0.04, 0.3, 0], s: [-0.7, 0.85, 1] }])); }

  /* ---------- araçlar ---------- */
  const hucreX = (c) => c - (B.sut - 1) / 2, hucreZ = (r) => r - (B.sat - 1) / 2;
  function aracKur(a) {
    const g = new THREE.Group(), m = new THREE.Mesh(M.arac(a.hucreler.length, a.renk, a.gizli), mAr); m.castShadow = true; m.receiveShadow = true; g.add(m);
    let x = 0, z = 0; a.hucreler.forEach(([r, c]) => { x += hucreX(c); z += hucreZ(r); }); x /= a.hucreler.length; z /= a.hucreler.length;
    g.position.set(x, 0, z); g.rotation.y = ACI[a.yon]; const v = { id: a.id, boy: a.hucreler.length, renk: a.renk, yon: a.yon, gizli: !!a.gizli, g, m, x, z, hucreler: a.hucreler, oturan: [] };
    if (a.gizli) v.soru = soruEkle(v); oyunKok.add(g); B.araclar.set(a.id, v); return v;
  }
  let _soru = null; function soruEkle(v) { if (!_soru) _soru = M.doku(96, 96, (g) => { g.font = "900 88px 'Baloo 2',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 14; g.lineJoin = "round"; g.strokeStyle = "#20263f"; g.strokeText("?", 48, 54); g.fillStyle = "#fff"; g.fillText("?", 48, 54); }); const s = duzlem(_soru, 0.62, 0.62); s.position.set(0, v.boy === 3 ? 1.0 : v.boy === 2 ? 0.86 : 0.8, v.boy === 2 ? 0.12 : 0); s.rotation.set(-D2, 0, 0); s.rotation.z = -v.g.rotation.y; v.g.add(s); const o = okKucuk(); o.position.set(0, v.boy === 3 ? 1.0 : 0.62, v.boy === 1 ? -0.36 : -v.boy / 2 + 0.34); v.g.add(o); v.okK = o; return s; }
  let _okG = null; function okKucuk() { if (!_okG) _okG = M.birlestir([{ g: M.yassi(M.okNokta(0.2), 0.012), r: "#20263f" }, { g: M.yassi(M.okNokta(0.15), 0.024), r: "#ffffff" }]); return new THREE.Mesh(_okG, mCev); }
  function ac(id) { // gizli aracın rengi ortaya çıkar
    const v = B.araclar.get(id); if (!v || !v.gizli) return; v.gizli = false; v.g.remove(v.soru, v.okK); v.m.geometry = M.arac(v.boy, v.renk);
    oynat(0.36, (t) => { v.g.scale.setScalar(1 + Math.sin(t * Math.PI) * 0.22); }, () => v.g.scale.setScalar(1)); for (let i = 0; i < 6; i++) duman(v.g.position.x + (Math.random() - 0.5) * 0.7, 0.7, v.g.position.z + (Math.random() - 0.5) * 0.7, "#ffffff"); uyan();
  }
  function carp(id, engelId, mesafe, vurdu) {
    const v = B.araclar.get(id), e = B.araclar.get(engelId); if (!v || v.mesgul) return; v.mesgul = true; const [dx, dz] = YON[v.yon], yol = mesafe + 0.16;
    oynat(0.1 + yol * 0.035, (t) => v.g.position.set(v.x + dx * yol * t, 0, v.z + dz * yol * t), () => {
      vurdu && vurdu(); sarsinti = 0.16; const ux = v.x + dx * (yol + v.boy / 2), uz = v.z + dz * (yol + v.boy / 2); for (let i = 0; i < 7; i++) duman(ux + (Math.random() - 0.5) * 0.5, 0.4 + Math.random() * 0.4, uz + (Math.random() - 0.5) * 0.5, i % 2 ? "#ffd34d" : "#ffffff");
      if (e && !e.mesgul) oynat(0.3, (t) => { const s = Math.sin(t * Math.PI * 4) * (1 - t) * 0.07; e.g.position.set(e.x + dx * Math.abs(s) * 1.4, 0, e.z + dz * Math.abs(s) * 1.4); e.g.rotation.z = s * 1.1; }, () => { e.g.position.set(e.x, 0, e.z); e.g.rotation.z = 0; });
      oynat(0.24, (t) => v.g.position.set(v.x + dx * yol * (1 - t), 0, v.z + dz * yol * (1 - t)), () => { v.g.position.set(v.x, 0, v.z); v.mesgul = false; }, "dur");
    }, "gir"); uyan();
  }
  function sarsil(id) { const v = B.araclar.get(id); if (!v || v.mesgul) return; oynat(0.32, (t) => { v.g.position.x = v.x + Math.sin(t * Math.PI * 6) * 0.06 * (1 - t); }, () => (v.g.position.x = v.x)); uyan(); }

  /* ---------- peronlar ---------- */
  const peronX = (i) => { const n = B.peron.length, a = Math.min(1.12, (B.yari * 2 - 0.16) / n); return (i - (n - 1) / 2) * a; };
  function peronYerles(canli) {
    if (B.peronKok) oyunKok.remove(B.peronKok); const k = new THREE.Group(); B.peronKok = k; oyunKok.add(k); const T = B.T, n = B.peron.length, a = Math.min(1.12, (B.yari * 2 - 0.16) / n);
    B.peron.forEach((p, i) => {
      const x = peronX(i), w = a - 0.1; if (!_perDoku[p.kapali ? "k" : "a"]) _perDoku[p.kapali ? "k" : "a"] = M.doku(128, 300, (g, W, H) => { g.lineWidth = 9; g.strokeStyle = p.kapali ? "#ffd34d" : "rgba(255,255,255,.95)"; g.fillStyle = p.kapali ? "rgba(255,211,77,.2)" : "rgba(255,255,255,.13)"; if (p.kapali) g.setLineDash([22, 13]); g.beginPath(); yuv(g, 8, 8, W - 16, H - 16, 20); g.fill(); g.stroke(); });
      const m = duzlem(_perDoku[p.kapali ? "k" : "a"], w, 2.36); m.rotation.x = -D2; m.position.set(x, 0.012, B.peronZ); k.add(m); p.m = m;
      const b = new THREE.Mesh(_takoz || (_takoz = M.birlestir([{ g: M.yKutu(0.62, 0.09, 0.12, 0.04, 1), r: "#ffd34d" }, { g: M.yKutu(0.14, 0.094, 0.124, 0.02, 1), r: "#20263f", k: [-0.15, 0, 0] }, { g: M.yKutu(0.14, 0.094, 0.124, 0.02, 1), r: "#20263f", k: [0.15, 0, 0] }])), mCev); b.position.set(x, 0.05, B.peronZ + 1.12); b.scale.x = w / 0.95; k.add(b);
      if (p.kapali) { const s = duzlem(videoDoku(), w * 0.86, w * 0.86); s.rotation.x = -0.52; s.position.set(x, 0.42, B.peronZ + 0.1); k.add(s); p.simge = s; }
      if (p.arac) { const v = p.arac; if (canli) { const x0 = v.g.position.x; oynat(0.25, (t) => (v.g.position.x = x0 + (x - x0) * t), null, "dur"); } else v.g.position.x = x; }
    });
  }
  const _duz = new Map(); let _birim = null; // resimli düzlemler: tek geometri, resim başına tek malzeme
  function duzlem(doku, g, y) { if (!_birim) _birim = new THREE.PlaneGeometry(1, 1); if (!_duz.has(doku)) _duz.set(doku, new THREE.MeshBasicMaterial({ map: doku, transparent: true, depthWrite: false })); const m = new THREE.Mesh(_birim, _duz.get(doku)); m.scale.set(g, y, 1); m.olcu = [g, y]; return m; }
  const _perDoku = {}; let _takoz = null, _video = null, videoYazi = "+1";
  function videoDoku() { return _video || (_video = M.doku(160, 160, (g) => { g.fillStyle = "#2bb25c"; g.beginPath(); yuv(g, 8, 22, 144, 116, 30); g.fill(); g.lineWidth = 8; g.strokeStyle = "#fff"; g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(34, 54); g.lineTo(34, 106); g.lineTo(76, 80); g.closePath(); g.fill(); g.font = "800 58px 'Baloo 2',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(videoYazi, 110, 84); })); }
  function peronEkle() { // önce reklamlı peron açılır, yoksa yeni peron eklenir
    const k = B.peron.findIndex((p) => p.kapali); if (k >= 0) B.peron[k].kapali = false; else B.peron.push({ arac: null, kapali: false });
    peronYerles(true); const i = k >= 0 ? k : B.peron.length - 1, m = B.peron[i].m; oynat(0.4, (t) => m.scale.set(m.olcu[0] * Math.max(0.01, t), m.olcu[1] * Math.max(0.01, t), 1), null, "geri"); for (let j = 0; j < 10; j++) duman(peronX(i) + (Math.random() - 0.5) * 0.9, 0.3, B.peronZ + (Math.random() - 0.5) * 2, "#ffe9a0"); uyan(); return i;
  }
  function kilitli() { B.peron.forEach((p, i) => { if (!p.arac) return; const v = p.arac; oynat(0.5, (t) => { v.g.position.x = peronX(i) + Math.sin(t * Math.PI * 7) * 0.05 * (1 - t); }, () => (v.g.position.x = peronX(i))); }); uyan(); }

  /* ---------- otoparktan perona ---------- */
  function yolCiz(v, i) {
    const [dx, dz] = YON[v.yon], y = [[v.g.position.x, v.g.position.z]], yX = B.yolX, px = peronX(i);
    if (v.yon === "U") y.push([v.x, B.yolZ]);
    else if (v.yon === "L" || v.yon === "R") { y.push([dx * yX, v.z]); y.push([dx * yX, B.yolZ]); }
    else { const s = v.x + (px > 0 ? 0.01 : -0.01) >= 0 ? 1 : -1; y.push([v.x, B.altZ]); y.push([s * yX, B.altZ]); y.push([s * yX, B.yolZ]); }
    y.push([px, B.yolZ]); y.push([px, B.peronZ + 0.04]);
    return yumusat(y, 0.42);
  }
  function yumusat(n, r) { // köşeleri yuvarlat, eşit aralıklı noktalara böl
    const c = [n[0]]; for (let i = 1; i < n.length - 1; i++) { const a = n[i - 1], b = n[i], d = n[i + 1], u1 = Math.hypot(b[0] - a[0], b[1] - a[1]), u2 = Math.hypot(d[0] - b[0], d[1] - b[1]); if (u1 < 0.02 || u2 < 0.02) { if (u1 >= 0.02) c.push(b); continue; } const q = Math.min(r, u1 / 2, u2 / 2), p1 = [b[0] + (a[0] - b[0]) / u1 * q, b[1] + (a[1] - b[1]) / u1 * q], p2 = [b[0] + (d[0] - b[0]) / u2 * q, b[1] + (d[1] - b[1]) / u2 * q]; for (let t = 0; t <= 1.001; t += 0.2) c.push([(1 - t) ** 2 * p1[0] + 2 * t * (1 - t) * b[0] + t * t * p2[0], (1 - t) ** 2 * p1[1] + 2 * t * (1 - t) * b[1] + t * t * p2[1]]); } c.push(n[n.length - 1]);
    const u = [0]; for (let i = 1; i < c.length; i++) u.push(u[i - 1] + Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1])); return { c, u, L: u[u.length - 1] };
  }
  function yolda(y, d) { let i = 1; while (i < y.u.length - 1 && y.u[i] < d) i++; const a = y.c[i - 1], b = y.c[i], k = (d - y.u[i - 1]) / Math.max(1e-6, y.u[i] - y.u[i - 1]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; }
  const aciFark = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
  function sur(v, yol, sure, kare, bitti, e) { // aracı yol boyunca sürer; burnu gidiş yönünü izler
    let aci = v.g.rotation.y, sonDuman = 0; v.mesgul = true;
    oynat(sure, (t) => { const d = t * yol.L, p = yolda(yol, d), n = yolda(yol, Math.min(yol.L, d + 0.22)), o = yolda(yol, Math.max(0, d - 0.22)), hx = n[0] - o[0], hz = n[1] - o[1]; v.g.position.set(p[0], 0, p[1]);
      if (Math.hypot(hx, hz) > 0.03) { const h = Math.atan2(-hx, -hz), f = aciFark(aci, h); aci += f * 0.45; v.g.rotation.y = aci; v.g.rotation.z = Math.max(-0.1, Math.min(0.1, -f * 0.35)); }
      if (d - sonDuman > 0.75) { sonDuman = d; duman(p[0] - Math.sign(hx) * v.boy * 0.4 * (Math.abs(hx) > Math.abs(hz) ? 1 : 0), 0.12, p[1] - Math.sign(hz) * v.boy * 0.4 * (Math.abs(hz) >= Math.abs(hx) ? 1 : 0), "#ffffff", 0.7); } kare && kare(t, d); }, () => { v.g.rotation.z = 0; v.mesgul = false; bitti && bitti(); }, e || "iki");
  }
  function cikar(id, i, bitti) {
    const v = B.araclar.get(id); if (!v) return; B.araclar.delete(id); B.peron[i].arac = v; ipucuSil(); const yol = yolCiz(v, i), sure = Math.max(0.5, Math.min(1.0, yol.L / 15));
    sur(v, yol, sure, (t, d) => { const k = Math.max(0, Math.min(1, (d - (yol.L - 2.6)) / 2.2)); v.g.scale.setScalar(1 - (1 - PARK) * k); }, () => park(v, i, bitti)); uyan();
  }
  function park(v, i, bitti) { v.g.position.set(peronX(i), 0, B.peronZ + 0.04); v.g.rotation.set(0, 0, 0); v.m.geometry = M.arac(v.boy, v.renk, false, true); oynat(0.24, (t) => { const s = Math.sin(t * Math.PI); v.g.scale.set(PARK * (1 + s * 0.09), PARK * (1 - s * 0.14), PARK * (1 + s * 0.05)); }, () => v.g.scale.setScalar(PARK)); bitti && bitti(); }
  function cekici(id, i, bitti) { // çekici: araç havalanıp perona uçar
    const v = B.araclar.get(id); if (!v) return; B.araclar.delete(id); B.peron[i].arac = v; if (v.gizli) ac0(v); const a = v.g.position.clone(), r0 = v.g.rotation.y, f = aciFark(r0, 0), bx = peronX(i), bz = B.peronZ + 0.04; v.mesgul = true; for (let k = 0; k < 8; k++) duman(a.x + (Math.random() - 0.5), 0.2, a.z + (Math.random() - 0.5), "#ffffff");
    oynat(0.75, (t) => { v.g.position.set(a.x + (bx - a.x) * t, Math.sin(t * Math.PI) * 2.6, a.z + (bz - a.z) * t); v.g.rotation.y = r0 + f * t; v.g.scale.setScalar(1 - (1 - PARK) * t); }, () => { v.mesgul = false; sarsinti = 0.12; for (let k = 0; k < 8; k++) duman(bx + (Math.random() - 0.5), 0.15, bz + (Math.random() - 0.5) * 1.6, "#ffffff"); park(v, i, bitti); }, "iki"); uyan();
  }
  function ac0(v) { v.gizli = false; v.g.remove(v.soru, v.okK); v.m.geometry = M.arac(v.boy, v.renk); }

  /* ---------- yolcular ---------- */
  function kuyrukKur(L) { B.kuyruk = L.map((r, i) => ({ r, b: (i * 7 + r * 3) % 4, f: Math.random() * 6 })); B.kuyX = 0; kuyrukCiz(); uyan(); }
  const kuyX0 = () => -B.yari + 0.62, ARA = 0.335, _o = new THREE.Object3D();
  function kuyrukCiz() {
    const L = B.kuyruk, n = Math.min(34, L.length, Math.ceil((B.yari * 2 + 1.4) / ARA) + 1), say = [0, 0, 0, 0], yur = B.kuyX > 0.004;
    for (let i = 0; i < n; i++) { const y = L[i], x = kuyX0() + i * ARA + B.kuyX, zip = yur ? Math.abs(Math.sin(zaman * 15 + y.f)) * 0.06 : i === 0 ? Math.max(0, Math.sin(zaman * 5)) * 0.07 : Math.max(0, Math.sin(zaman * 2.2 + y.f) - 0.75) * 0.07;
      _o.position.set(x, zip, B.kuyZ + (i % 2) * 0.05); _o.rotation.set(0, Math.PI + 0.42 + Math.sin(zaman * 1.3 + y.f) * 0.14, yur ? Math.sin(zaman * 15 + y.f) * 0.08 : 0); _o.scale.setScalar(i === 0 ? 1.18 : 1); _o.updateMatrix(); kuyG.setMatrixAt(i, _o.matrix); kuyG.setColorAt(i, M.renk(M.BOYA[y.r].govde)); kuyB[y.b].setMatrixAt(say[y.b]++, _o.matrix); }
    kuyG.count = n; kuyG.instanceMatrix.needsUpdate = true; if (kuyG.instanceColor) kuyG.instanceColor.needsUpdate = true; kuyB.forEach((b, i) => { b.count = say[i]; b.instanceMatrix.needsUpdate = true; });
  }
  const _govM = {}; function govMat(r) { return _govM[r] || (_govM[r] = new THREE.MeshLambertMaterial({ vertexColors: true, color: M.renk(M.BOYA[r].govde) })); }
  function bindir(i, bitti) { // kuyruğun başındaki yolcu, i. perondaki araca atlar
    const y = B.kuyruk.shift(), p = B.peron[i], v = p.arac; if (!y || !v) return; B.kuyX += ARA; const Yo = M.yolcu(), g = new THREE.Group(), a = new THREE.Mesh(Yo.govde, govMat(y.r)), b = new THREE.Mesh(Yo.baslar[y.b], mCev); a.castShadow = b.castShadow = true; g.add(a, b); oyunKok.add(g);
    const k = M.koltuklar(v.boy)[v.oturan.length] || [0, 0.5, 0]; v.oturan.push(g); const x0 = kuyX0(), z0 = B.kuyZ, hx = v.g.position.x + k[0] * PARK, hz = v.g.position.z + k[2] * PARK, hy = (k[1] - 0.12) * PARK;
    oynat(0.27, (t) => { g.position.set(x0 + (hx - x0) * t, Math.sin(t * Math.PI) * 1.15 + hy * t, z0 + (hz - z0) * t); g.rotation.y = Math.PI * (1 - t) + 0.4; g.scale.setScalar(1.1 - 0.36 * t); }, () => { oyunKok.remove(g); g.position.set(k[0], k[1] - 0.12, k[2]); g.rotation.set(0, 0, 0); g.scale.setScalar(0.92); v.g.add(g); oynat(0.13, (t) => { v.g.scale.y = PARK * (1 - Math.sin(t * Math.PI) * 0.09); }, () => (v.g.scale.y = PARK)); bitti && bitti(); }, "duz"); uyan();
  }
  function kalkis(i, bitti) { // dolan araç kalkar
    const p = B.peron[i], v = p.arac; if (!v) return; p.arac = null; const px = peronX(i), s = px >= 0 ? 1 : -1, yol = yumusat([[px, v.g.position.z], [px, B.cikisZ + 0.05], [s * (B.yari + 4.5), B.cikisZ + 0.05]], 0.5); B.gidiyor++;
    oynat(0.16, (t) => { v.g.scale.set(PARK * (1 + Math.sin(t * Math.PI) * 0.06), PARK * (1 - Math.sin(t * Math.PI) * 0.1), PARK); }, () => { sur(v, yol, Math.max(0.55, yol.L / 10), null, () => { oyunKok.remove(v.g); B.gidiyor--; }, "gir"); bekle(0.2, bitti); }); uyan();
  }

  /* ---------- ipucu, çekici kipi, öğretici el ---------- */
  function ipucu(id, elGoster) { const v = B.araclar.get(id); if (!v) return; B.ipucu = v; halka.visible = true; halka.material.color.set(0xffffff); halka.position.set(v.x, 0.02, v.z); if (elGoster) elKur(v); uyan(); }
  function ipucuSil() { if (B) { if (B.ipucu) { B.ipucu.g.position.y = 0; } B.ipucu = null; } halka.visible = false; if (el) el.visible = false; }
  function elKur(v) { if (!el) { const t = M.doku(128, 160, (g) => { g.lineJoin = "round"; g.lineCap = "round"; g.fillStyle = "#fff"; g.strokeStyle = "#20263f"; g.lineWidth = 9; g.beginPath(); g.moveTo(52, 14); g.bezierCurveTo(64, 14, 68, 24, 68, 34); g.lineTo(68, 72); g.bezierCurveTo(74, 64, 86, 66, 88, 76); g.bezierCurveTo(96, 70, 106, 74, 107, 84); g.bezierCurveTo(116, 82, 120, 90, 119, 100); g.bezierCurveTo(118, 126, 108, 146, 84, 148); g.lineTo(60, 148); g.bezierCurveTo(44, 144, 28, 112, 16, 98); g.bezierCurveTo(12, 88, 24, 80, 36, 92); g.lineTo(38, 34); g.bezierCurveTo(38, 22, 42, 14, 52, 14); g.closePath(); g.fill(); g.stroke(); }); el = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, transparent: true })); el.scale.set(1.0, 1.25, 1); el.center.set(0.42, 0.92); el.renderOrder = 9; sahne.add(el); } el.visible = true; el.v = v; }
  function cekiciKipi(on) { if (B) { B.cekici = on; if (!on) for (const v of B.araclar.values()) if (!v.mesgul) { v.g.position.y = 0; v.g.rotation.z = 0; } } uyan(); }

  /* ---------- duman / parıltı ---------- */
  function duman(x, y, z, r, b) { if (toz.L.length > 86) toz.L.shift(); toz.L.push({ x, y, z, r: r || "#ffffff", b: b || 1, t: 0, s: 0.32 + Math.random() * 0.25, vx: (Math.random() - 0.5) * 1.1, vy: 0.5 + Math.random() * 0.9, vz: (Math.random() - 0.5) * 1.1 }); }
  function tozGuncelle(dt) { let n = 0; for (let i = toz.L.length - 1; i >= 0; i--) { const p = toz.L[i]; p.t += dt; if (p.t >= p.s) { toz.L.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } for (const p of toz.L) { const k = p.t / p.s; _o.position.set(p.x, p.y, p.z); _o.rotation.set(0, p.t * 5, 0); _o.scale.setScalar(p.b * Math.sin(Math.min(1, k * 1.25 + 0.12) * Math.PI) * 1.05 + 0.001); _o.updateMatrix(); toz.setMatrixAt(n, _o.matrix); toz.setColorAt(n, M.renk(p.r)); n++; } toz.count = n; toz.instanceMatrix.needsUpdate = true; if (toz.instanceColor) toz.instanceColor.needsUpdate = true; }

  /* ---------- dokunma ---------- */
  const _v = new V3(); function zemineIz(ex, ey, y) { const r = tuval.getBoundingClientRect(); _v.set(((ex - r.left) / r.width) * 2 - 1, -((ey - r.top) / r.height) * 2 + 1, 0.5).unproject(kam).sub(kam.position).normalize(); const t = (y - kam.position.y) / _v.y; return [kam.position.x + _v.x * t, kam.position.z + _v.z * t]; }
  function aracBul(ex, ey) { let en = null, eu = 0.78; for (const v of B.araclar.values()) { const [x, z] = zemineIz(ex, ey, v.boy === 3 ? 0.62 : 0.5); for (const [r, c] of v.hucreler) { const dx = Math.abs(x - hucreX(c)), dz = Math.abs(z - hucreZ(r)), u = Math.max(dx, dz); if (u < eu) { eu = u; en = v; } } } return en; }
  function dokunuldu(e) { if (!B || B.demo || !dokunCb) return; e.preventDefault(); const v = aracBul(e.clientX, e.clientY); if (v) { dokunCb("arac", v.id); return; } const [x, z] = zemineIz(e.clientX, e.clientY, 0.2); const i = B.peron.findIndex((p, j) => p.kapali && Math.abs(x - peronX(j)) < 0.62 && Math.abs(z - B.peronZ) < 1.3); if (i >= 0) dokunCb("reklamliPeron", i); }
  function ekranYeri(tur, i) { const p = tur === "arac" ? B.araclar.get(i).g.position.clone() : tur === "kuyruk" ? new V3(kuyX0(), 0.3, B.kuyZ) : new V3(peronX(i), 0.3, B.peronZ); p.project(kam); const r = tuval.getBoundingClientRect(); return [r.left + (p.x + 1) / 2 * r.width, r.top + (1 - p.y) / 2 * r.height]; }

  /* ---------- döngü ---------- */
  function uyan() { bosta = 0; }
  function golge() { R.shadowMap.needsUpdate = true; }
  function adim(dt) {
    zaman += dt; for (let i = 0; i < anim.length; i++) { const a = anim[i]; a.t += dt * hizCarpan; if (a.t < 0) continue; const k = Math.min(1, a.t / a.s); a.fn(a.e(k)); if (k >= 1) { a.sil = true; a.bitti && a.bitti(); } } for (let i = anim.length - 1; i >= 0; i--) if (anim[i] && anim[i].sil) anim.splice(i, 1);
    if (!B) return; if (B.kuyX > 0) { B.kuyX = Math.max(0, B.kuyX - dt * hizCarpan * Math.max(2.6, B.kuyX * 9)); }
    if (B.ipucu) { const v = B.ipucu, k = Math.sin(zaman * 6); if (!v.mesgul) v.g.position.y = Math.max(0, k) * 0.13; halka.scale.setScalar(v.boy * 0.62 + 0.45 + k * 0.07); halka.material.opacity = 0.65 + k * 0.3; if (el && el.visible) { el.position.set(v.x + 0.12, 0.8, v.z + 0.15 + Math.max(0, k) * 0.28); if (!B.araclar.has(v.id)) el.visible = false; } }
    if (B.cekici) for (const v of B.araclar.values()) if (!v.mesgul) { v.g.position.y = 0.05 + Math.sin(zaman * 6 + v.x) * 0.05; v.g.rotation.z = Math.sin(zaman * 9 + v.z) * 0.03; }
    for (const p of B.peron) if (p.simge) p.simge.position.y = 0.42 + Math.sin(zaman * 3) * 0.05;
    cevreKok.children.forEach((c) => { if (c.suzul !== undefined) { c.position.y += Math.sin(zaman * 0.8 + c.suzul) * dt * 0.12; } if (c.hava) { const a = c.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * c.hava, x = a.getX(i) + Math.sin(zaman + i) * dt * 0.35; if (y < 0) y = 8; a.setXYZ(i, x, y, a.getZ(i)); } a.needsUpdate = true; } });
    if (toz.L.length || toz.count) tozGuncelle(dt); kuyrukCiz();
  }
  function ciz() {
    if (!B || !B.kamYer || !cizilsin) return; kam.position.copy(B.kamYer); if (sarsinti > 0) { kam.position.x += (Math.random() - 0.5) * sarsinti; kam.position.z += (Math.random() - 0.5) * sarsinti; } if (B.demo) kam.position.x += Math.sin(zaman * 0.25) * 1.2; kam.lookAt(B.kamHedef);
    if (hareketli || kareNo++ % 3 === 0) golge(); R.render(sahne, kam);
  }
  /* Yavaş telefonlarda görüntü çözünürlüğü kendiliğinden düşer, oyun akıcı kalır */
  let hareketli = true, kareNo = 0, kalite = 2, olcT = 0, olcN = 0;
  const oranlar = [1, 1.4, 2], pikselOrani = () => Math.min(window.devicePixelRatio || 1, oranlar[kalite]);
  function kaliteOlc(ham) { if (ham > 0.3) return; olcT += ham; if (++olcN < 50) return; const o = olcT / olcN; olcT = olcN = 0; if (o < 0.027 || !kalite) return; kalite--; R.setPixelRatio(pikselOrani()); R.setSize(G, Y, false); }
  let dur = false, birikim = 0, cizilsin = true;
  function dongu(t) {
    requestAnimationFrame(dongu); const ham = Math.max(0, (t - once) / 1000), dt = Math.min(0.05, ham); once = t; if (dur || document.hidden) return;
    // hareket yokken pil harcamamak için kare hızı düşer
    bosta += dt; birikim += dt; const canli = anim.length || toz.L.length || sarsinti > 0 || (B && (B.kuyX > 0 || B.cekici || B.ipucu)); hareketli = !!canli; if (canli) { bosta = 0; kaliteOlc(ham); } if (bosta > 1.5 && birikim < 1 / 30) return; const d = Math.min(0.05, birikim); birikim = 0; sarsinti = Math.max(0, sarsinti - d * 0.6); adim(d); ciz(); kareCb.forEach((f) => f(d));
  }

  return { TEMA, baslat, boyutla, kur, ac, carp, sarsil, cikar, cekici, cekiciKipi, bindir, kalkis, kuyrukKur, peronEkle, kilitli, ipucu, ipucuSil, duman, ekranYeri, bekle, dokunma: (f) => (dokunCb = f), duraklat: (b) => { dur = b; once = performance.now(); }, hareketVar: () => anim.length > 0, adim, ciz, hiz: (h) => (hizCarpan = h), videoYazisi: (y) => { videoYazi = y; _video = null; }, get B() { return B; }, get hazir() { return hazir; }, cizim: (b) => (cizilsin = b), bilgi: () => ({ ucgen: R.info.render.triangles, cagri: R.info.render.calls, doku: R.info.memory.textures, geo: R.info.memory.geometries }) };
})();
